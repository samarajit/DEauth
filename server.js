require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const flash = require('connect-flash');
const mongoose = require('mongoose');

const connectDB = require('./config/database');
const User = require('./models/User');
const { avatarSvg } = require('./lib/avatar');

const DEMO = process.env.DEMO_MODE === 'true';
const demoStore = DEMO ? require('./demo/store') : null;

const app = express();
/* Run behind the platform/Docker proxy so req.protocol, req.secure and
   generated URLs reflect the public https origin. */
app.set('trust proxy', 1);

/* ─── Database ───────────────────────────────────────────────────────────── */

if (!DEMO) {
  connectDB();
} else {
  console.log('  · Demo mode — MongoDB and Discord are not required');
}

/* ─── View engine & static files ────────────────────────────────────────── */

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: 0,
  etag: false,
  setHeaders(res, filePath) {
    if (/\.(css|js)$/.test(filePath)) res.setHeader('Cache-Control', 'no-store');
  }
}));

/* Demo deployments sit behind a preview proxy; never let it pin stale HTML. */
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ─── Session ───────────────────────────────────────────────────────────── */

const sessionSecret = process.env.SESSION_SECRET || (DEMO ? 'deauth-demo-session' : '');
if (!sessionSecret && process.env.NODE_ENV === 'production') {
  console.warn('  ! SESSION_SECRET is not set. Sessions are using an empty secret.');
}

const sessionConfig = {
  secret: sessionSecret || 'deauth-development-session',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && !DEMO,
    sameSite: 'lax'
  }
};

if (!DEMO) {
  sessionConfig.store = MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions',
    ttl: 7 * 24 * 60 * 60 // 7 days
  });
}

app.use(session(sessionConfig));
app.use(flash());

/* ─── Passport (Discord OAuth2) ─────────────────────────────────────────── */

if (!DEMO) {
  const adminIds = (process.env.ADMIN_DISCORD_IDS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  passport.use(new DiscordStrategy({
    clientID: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    callbackURL: process.env.DISCORD_CALLBACK_URL,
    scope: ['identify', 'email']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ discordId: profile.id });

      if (user) {
        user.discordUsername = profile.username;
        user.discordGlobalName = profile.global_name || profile.username;
        user.discordAvatar = profile.avatar;
        user.discordEmail = profile.email;
        user.lastLogin = Date.now();

        if (adminIds.includes(profile.id) && !user.isAdmin) {
          user.isAdmin = true;
        }

        await user.save();
        return done(null, user);
      }

      const newUser = new User({
        discordId: profile.id,
        discordUsername: profile.username,
        discordGlobalName: profile.global_name || profile.username,
        discordAvatar: profile.avatar,
        discordEmail: profile.email,
        isAdmin: adminIds.includes(profile.id),
        lastLogin: Date.now()
      });

      newUser.generateApiKey();
      await newUser.save();
      return done(null, newUser);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  app.use(passport.initialize());
  app.use(passport.session());
} else {
  /* A tiny stand-in for Passport: a demo member id kept in the session. */
  app.use((req, res, next) => {
    req.user = req.session.demoUserId ? demoStore.findBySession(req.session.demoUserId) : undefined;
    req.isAuthenticated = () => Boolean(req.user);
    req.login = (user, done) => {
      req.session.demoUserId = user._id.toString();
      req.user = user;
      if (done) done();
    };
    req.logout = (done) => {
      delete req.session.demoUserId;
      req.user = undefined;
      if (done) done();
    };
    next();
  });
}

/* ─── Global locals ─────────────────────────────────────────────────────── */

const ROLE_LABELS = {
  engineering: 'Engineering',
  coding: 'Coding',
  arts: 'Arts',
  literature: 'Literature',
  other: 'Unclassified'
};

function fmtDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function fmtDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function timeAgo(value) {
  if (!value) return 'never';
  const diff = Date.now() - new Date(value).getTime();
  if (diff < 60 * 1000) return 'just now';
  const minutes = Math.floor(diff / (60 * 1000));
  if (minutes < 60) return minutes + ' min ago';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? ' hr ago' : ' hrs ago');
  const days = Math.floor(hours / 24);
  if (days < 7) return days + (days === 1 ? ' day ago' : ' days ago');
  return fmtDate(value);
}

app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.locals.currentPath = req.path;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.info = req.flash('info');
  res.locals.demoMode = DEMO;
  res.locals.roleLabel = (role) => ROLE_LABELS[role] || 'Unclassified';
  res.locals.fmtDate = fmtDate;
  res.locals.fmtDateTime = fmtDateTime;
  res.locals.timeAgo = timeAgo;
  res.locals.memberNo = (value) => (value ? String(value).slice(-6).toUpperCase() : '—');
  res.locals.safeUrl = (value) => (/^https?:\/\//i.test(value || '') ? value : null);
  res.locals.appUrl = process.env.APP_URL || (req.protocol + '://' + req.get('host'));
  next();
});

/* ─── Routes ────────────────────────────────────────────────────────────── */

app.use('/auth', require('./routes/auth'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/admin', require('./routes/admin'));
app.use('/api', require('./routes/api'));

/* ─── Public avatars (demo / offline records) ───────────────────────────── */

app.get('/avatar/:seed.svg', (req, res) => {
  const seed = String(req.params.seed).slice(0, 80);
  const demoUser = DEMO ? demoStore.findByUsername(seed) : null;
  res.type('image/svg+xml');
  res.set('Cache-Control', 'public, max-age=86400');
  res.send(avatarSvg(seed, demoUser ? demoUser.fullName : seed));
});

/* ─── Landing ───────────────────────────────────────────────────────────── */

async function landingData() {
  if (DEMO) {
    const members = demoStore.publicUsers();
    return {
      featured: members.filter((member) => member.tags.includes('verified')).slice(0, 6),
      stats: demoStore.stats()
    };
  }

  if (mongoose.connection.readyState !== 1) {
    return { featured: [], stats: null };
  }

  try {
    const [verified, recent, members, verifiedCount] = await Promise.all([
      User.find({ profileCompleted: true, tags: 'verified' }).sort({ createdAt: 1 }).limit(6),
      User.find({ profileCompleted: true }).sort({ createdAt: -1 }).limit(6),
      User.countDocuments({ profileCompleted: true }),
      User.countDocuments({ profileCompleted: true, tags: 'verified' })
    ]);

    return {
      featured: verified.length ? verified : recent,
      stats: { members, verified: verifiedCount }
    };
  } catch (err) {
    console.error('Landing data error:', err.message);
    return { featured: [], stats: null };
  }
}

app.get('/', async (req, res) => {
  if (req.isAuthenticated()) {
    if (req.user.status === 'banned') return res.redirect('/banned');
    if (!req.user.profileCompleted) return res.redirect('/auth/complete-profile');
    return res.redirect('/dashboard');
  }

  const data = await landingData();
  res.render('landing', data);
});

/* ─── Demo index (demo mode only) ──────────────────────────────────────── */

if (DEMO) {
  app.get('/demo', (req, res) => {
    res.render('demo', { members: demoStore.allUsers() });
  });
}

/* ─── Public member record ──────────────────────────────────────────────── */

app.get('/u/:username', async (req, res, next) => {
  try {
    const username = String(req.params.username).toLowerCase();
    let profileUser = null;

    if (DEMO) {
      profileUser = demoStore.findByUsername(username);
    } else if (mongoose.connection.readyState === 1) {
      profileUser = await User.findOne({ username, profileCompleted: true });
    }

    if (!profileUser || !profileUser.profileCompleted) {
      return res.status(404).render('error', {
        title: '404',
        message: 'No record at this address',
        description: 'The register has no completed member record under that handle.'
      });
    }

    res.render('public-profile', { profileUser });
  } catch (err) {
    next(err);
  }
});

/* ─── Banned ────────────────────────────────────────────────────────────── */

app.get('/banned', (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/');
  if (req.user.status !== 'banned') return res.redirect('/dashboard');
  res.render('banned', { user: req.user });
});

/* ─── 404 ───────────────────────────────────────────────────────────────── */

app.use((req, res) => {
  res.status(404).render('error', {
    title: '404',
    message: 'Page not found',
    description: 'The page you are looking for does not exist, or has been removed from the register.'
  });
});

/* ─── Error handler ─────────────────────────────────────────────────────── */

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err.stack);
  res.status(500).render('error', {
    title: '500',
    message: 'Server error',
    description: 'Something went wrong on our side. The record is safe; try again in a moment.'
  });
});

/* ─── Start ─────────────────────────────────────────────────────────────── */

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  DEAUTH / identity register');
  console.log('  ──────────────────────────────────────');
  console.log('  server    port ' + PORT);
  console.log('  mode      ' + (DEMO ? 'demo (in-memory)' : (process.env.NODE_ENV || 'development')));
  console.log('  url       ' + (process.env.APP_URL || ('http://localhost:' + PORT)));
  console.log('');
});
