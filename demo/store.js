/* --------------------------------------------------------------------------
   Demo store
   A small in-memory stand-in for MongoDB, used only when DEMO_MODE=true.
   It keeps the same shape the routes already expect, so the whole interface
   can be explored (and edited) without Mongo or Discord credentials.
   Everything resets when the process restarts.
   -------------------------------------------------------------------------- */

const crypto = require('crypto');

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

function id(n) {
  return crypto.createHash('sha1').update('deauth-demo-' + n).digest('hex').slice(0, 24);
}

function daysAgo(n) {
  return new Date(now - n * DAY);
}

const SEED = [
  {
    username: 'samar',
    fullName: 'Samar Jit',
    email: 'samar@tree.local',
    role: 'engineering',
    tags: ['verified', 'whitelisted'],
    isAdmin: true,
    location: 'Kolhapur, India',
    timezone: 'Asia/Kolkata',
    website: 'https://samar.dev',
    bio: 'Keeps the register in order. Mostly writes backend code and fixes things that were not broken until last Tuesday.',
    joined: 386
  },
  {
    username: 'ananya',
    fullName: 'Ananya Rao',
    email: 'ananya@tree.local',
    role: 'arts',
    tags: ['verified'],
    location: 'Bengaluru, India',
    timezone: 'Asia/Kolkata',
    website: 'https://ananyarao.studio',
    bio: 'Illustration, type, and the occasional print zine. Drawn to quiet colours and loud margins.',
    joined: 352
  },
  {
    username: 'devansh',
    fullName: 'Devansh Kulkarni',
    email: 'devansh@tree.local',
    role: 'coding',
    tags: [],
    location: 'Pune, India',
    timezone: 'Asia/Kolkata',
    website: 'https://devansh.dev',
    bio: 'Distributed systems by day, mechanical keyboards by night. Will happily argue about naming.',
    joined: 331
  },
  {
    username: 'meera',
    fullName: 'Meera Iyer',
    email: 'meera@tree.local',
    role: 'literature',
    tags: ['whitelisted'],
    location: 'Chennai, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Essays, translations, and a long-running newsletter about small presses.',
    joined: 318
  },
  {
    username: 'arjun',
    fullName: 'Arjun Nair',
    email: 'arjun@tree.local',
    role: 'engineering',
    tags: ['blacklisted'],
    location: 'Kochi, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Former member.',
    joined: 302,
    status: 'banned',
    banReason: 'Repeated attempts to use service credentials outside the agreed scope.',
    bannedDaysAgo: 41
  },
  {
    username: 'kabir',
    fullName: 'Kabir Shah',
    email: 'kabir@tree.local',
    role: 'coding',
    tags: ['verified'],
    location: 'Ahmedabad, India',
    timezone: 'Asia/Kolkata',
    website: 'https://kabir.sh',
    bio: 'Builds developer tools. Believes the best interface is the one you forget about.',
    joined: 287
  },
  {
    username: 'ishita',
    fullName: 'Ishita Bose',
    email: 'ishita@tree.local',
    role: 'arts',
    tags: [],
    location: 'Kolkata, India',
    timezone: 'Asia/Kolkata',
    website: 'https://ishitabose.art',
    bio: 'Ceramics and installation work. Currently obsessed with glazes that look like weather.',
    joined: 265
  },
  {
    username: 'rehan',
    fullName: 'Rehan Qureshi',
    email: 'rehan@tree.local',
    role: 'engineering',
    tags: [],
    location: 'Hyderabad, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Former member.',
    joined: 249,
    status: 'banned',
    banReason: 'Shared API credentials with an unregistered service.',
    bannedDaysAgo: 88
  },
  {
    username: 'tara',
    fullName: 'Tara Menon',
    email: 'tara@tree.local',
    role: 'literature',
    tags: ['verified', 'whitelisted'],
    location: 'Thiruvananthapuram, India',
    timezone: 'Asia/Kolkata',
    website: 'https://taramenon.in',
    bio: 'Poetry, editing, and a stubborn preference for paper over screens.',
    joined: 233
  },
  {
    username: 'vivaan',
    fullName: 'Vivaan Deshmukh',
    email: 'vivaan@tree.local',
    role: 'coding',
    tags: [],
    location: 'Nagpur, India',
    timezone: 'Asia/Kolkata',
    website: 'https://vivaan.dev',
    bio: 'Front of the front end. Accessibility, motion, and performance budgets.',
    joined: 214
  },
  {
    username: 'zoya',
    fullName: 'Zoya Khan',
    email: 'zoya@tree.local',
    role: 'arts',
    tags: [],
    location: 'Lucknow, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Photographer working in long-form documentary projects.',
    joined: 201,
    status: 'suspended'
  },
  {
    username: 'aarav',
    fullName: 'Aarav Sharma',
    email: 'aarav@tree.local',
    role: 'engineering',
    tags: ['verified'],
    location: 'Delhi, India',
    timezone: 'Asia/Kolkata',
    website: 'https://aarav.works',
    bio: 'Infrastructure and observability. Likes dashboards that fit on one screen.',
    joined: 188
  },
  {
    username: 'nisha',
    fullName: 'Nisha Patel',
    email: 'nisha@tree.local',
    role: 'literature',
    tags: [],
    location: 'Surat, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Short fiction and book design. Collects opening lines.',
    joined: 172
  },
  {
    username: 'rohan',
    fullName: 'Rohan Pillai',
    email: 'rohan@tree.local',
    role: 'coding',
    tags: ['blacklisted'],
    location: 'Mumbai, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Former member.',
    joined: 160,
    status: 'active'
  },
  {
    username: 'leela',
    fullName: 'Leela Krishnan',
    email: 'leela@tree.local',
    role: 'arts',
    tags: ['verified'],
    location: 'Kozhikode, India',
    timezone: 'Asia/Kolkata',
    website: 'https://leela.gallery',
    bio: 'Muralist. Paints large, works small, drinks too much tea.',
    joined: 148
  },
  {
    username: 'yash',
    fullName: 'Yash Joshi',
    email: 'yash@tree.local',
    role: 'engineering',
    tags: [],
    location: 'Indore, India',
    timezone: 'Asia/Kolkata',
    website: 'https://yashjoshi.dev',
    bio: 'Compilers, parsers, and a growing pile of unfinished language designs.',
    joined: 136
  },
  {
    username: 'sara',
    fullName: 'Sara Fernandes',
    email: 'sara@tree.local',
    role: 'literature',
    tags: ['whitelisted'],
    location: 'Goa, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Literary translation from Konkani and Portuguese. Slow reader, fast editor.',
    joined: 121
  },
  {
    username: 'imran',
    fullName: 'Imran Sheikh',
    email: 'imran@tree.local',
    role: 'coding',
    tags: ['verified'],
    location: 'Bhopal, India',
    timezone: 'Asia/Kolkata',
    website: 'https://imran.codes',
    bio: 'Backend engineer. Writes tests first, apologises later.',
    joined: 108
  },
  {
    username: 'diya',
    fullName: 'Diya Banerjee',
    email: 'diya@tree.local',
    role: 'arts',
    tags: [],
    location: 'Guwahati, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Textile design and natural dyeing. Mostly indigo, always stained hands.',
    joined: 96
  },
  {
    username: 'kunal',
    fullName: 'Kunal Bhat',
    email: 'kunal@tree.local',
    role: 'engineering',
    tags: [],
    location: 'Srinagar, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Former member.',
    joined: 84,
    status: 'banned',
    banReason: 'Harassment reported by multiple members.',
    bannedDaysAgo: 19
  },
  {
    username: 'aditi',
    fullName: 'Aditi Joshi',
    email: 'aditi@tree.local',
    role: 'literature',
    tags: ['verified'],
    location: 'Nashik, India',
    timezone: 'Asia/Kolkata',
    website: 'https://aditijosji.substack.com',
    bio: 'Writes about place, memory, and the small politics of everyday life.',
    joined: 72
  },
  {
    username: 'farah',
    fullName: 'Farah Ansari',
    email: 'farah@tree.local',
    role: 'arts',
    tags: [],
    location: 'Bhopal, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Sound artist. Field recordings, quiet rooms, damaged tape.',
    joined: 61
  },
  {
    username: 'nikhil',
    fullName: 'Nikhil Menon',
    email: 'nikhil@tree.local',
    role: 'coding',
    tags: [],
    location: 'Mangaluru, India',
    timezone: 'Asia/Kolkata',
    website: 'https://nikhilmenon.in',
    bio: 'Data pipelines and the unglamorous parts of machine learning.',
    joined: 49
  },
  {
    username: 'priya',
    fullName: 'Priya Rane',
    email: 'priya@tree.local',
    role: 'engineering',
    tags: ['whitelisted'],
    location: 'Kolhapur, India',
    timezone: 'Asia/Kolkata',
    website: 'https://priyarane.dev',
    bio: 'Platform engineering. Automates anything done twice.',
    joined: 34
  },
  {
    username: 'omchavan',
    fullName: 'Om Chavan',
    email: 'om@tree.local',
    role: 'other',
    tags: [],
    location: 'Satara, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Student, generalist, currently learning in public.',
    joined: 21,
    completed: false
  },
  {
    username: 'tanvi',
    fullName: 'Tanvi Sethi',
    email: 'tanvi@tree.local',
    role: 'literature',
    tags: ['verified'],
    location: 'Jaipur, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'Editor at a small independent press. Reads submissions on Sundays.',
    joined: 12
  },
  {
    username: 'aryan',
    fullName: 'Aryan Kapoor',
    email: 'aryan@tree.local',
    role: 'coding',
    tags: ['blacklisted'],
    location: 'Chandigarh, India',
    timezone: 'Asia/Kolkata',
    website: '',
    bio: 'New member.',
    joined: 3
  }
];

const ROLE_WORDS = {
  engineering: 'Engineering',
  coding: 'Coding',
  arts: 'Arts',
  literature: 'Literature',
  other: 'Unclassified'
};

class DemoId {
  constructor(value) { this.value = String(value); }
  toString() { return this.value; }
  toJSON() { return this.value; }
  equals(other) { return String(other) === this.value; }
  valueOf() { return this.value; }
}

class DemoUser {
  constructor(data, index) {
    Object.assign(this, data);
    this._id = data._id instanceof DemoId ? data._id : new DemoId(data._id);
    this.discordId = data.discordId || String(100000000000000000 + index);
    this.discordUsername = data.discordUsername || data.username;
    this.discordGlobalName = data.discordGlobalName || data.fullName;
    this.discordEmail = data.discordEmail || data.email;
    this.discordAvatar = null;
    this.password = data.password || 'demo1234';
    this.tags = Array.isArray(data.tags) ? data.tags : [];
    this.status = data.status || 'active';
    this.profileCompleted = data.profileCompleted !== false;
    this.isAdmin = data.isAdmin === true;
    this.role = data.role || 'other';
    this.apiKey = data.apiKey || ('tree_' + crypto.createHash('sha1').update('api-' + this.username).digest('hex'));
    this.createdAt = data.createdAt instanceof Date ? data.createdAt : new Date(data.createdAt || Date.now());
    this.updatedAt = data.updatedAt instanceof Date ? data.updatedAt : new Date(data.updatedAt || Date.now());
    this.lastLogin = data.lastLogin instanceof Date ? data.lastLogin : (data.lastLogin || daysAgo(index % 9));
    this.bannedAt = data.bannedAt || null;
    this.bannedBy = data.bannedBy || null;
    this.banReason = data.banReason || null;
  }

  comparePassword(candidate) {
    return Boolean(candidate) && candidate === this.password;
  }

  generateApiKey() {
    this.apiKey = 'tree_' + crypto.randomBytes(16).toString('hex');
    return this.apiKey;
  }

  getAvatarURL() {
    return '/avatar/' + encodeURIComponent(this.username || this.discordId) + '.svg';
  }

  hasTag(tag) { return this.tags.includes(tag); }
  isBanned() { return this.status === 'banned'; }
  isBlacklisted() { return this.tags.includes('blacklisted'); }
  canAccessServices() { return this.status === 'active' && !this.isBlacklisted(); }

  toPublicJSON() {
    return {
      id: this._id.toString(),
      username: this.username,
      fullName: this.fullName,
      bio: this.bio,
      role: this.role,
      roleLabel: ROLE_WORDS[this.role] || this.role,
      tags: this.tags,
      status: this.status,
      avatar: this.getAvatarURL(),
      website: this.website,
      location: this.location,
      createdAt: this.createdAt
    };
  }

  toServiceJSON() {
    return {
      id: this._id.toString(),
      username: this.username,
      email: this.email,
      fullName: this.fullName,
      role: this.role,
      tags: this.tags,
      status: this.status,
      canAccess: this.canAccessServices(),
      avatar: this.getAvatarURL(),
      createdAt: this.createdAt
    };
  }

  save() {
    this.updatedAt = new Date();
    const idx = users.findIndex((u) => u._id.toString() === this._id.toString());
    if (idx === -1) users.push(this);
    return Promise.resolve(this);
  }
}

const users = SEED.map((seed, index) => new DemoUser({
  _id: id(seed.username),
  username: seed.username,
  fullName: seed.fullName,
  email: seed.email,
  role: seed.role,
  tags: seed.tags,
  status: seed.status || 'active',
  location: seed.location,
  website: seed.website,
  timezone: seed.timezone,
  bio: seed.bio,
  isAdmin: seed.isAdmin,
  createdAt: daysAgo(seed.joined),
  lastLogin: daysAgo(seed.bannedDaysAgo != null ? seed.bannedDaysAgo + 2 : index % 9),
  bannedAt: seed.bannedDaysAgo != null ? daysAgo(seed.bannedDaysAgo) : null,
  banReason: seed.banReason || null,
  profileCompleted: seed.completed !== false
}, index));

/* --------------------------------------------------------------------------
   Minimal query engine
   -------------------------------------------------------------------------- */

function valueOf(user, key) {
  if (key === '_id') return user._id.toString();
  return user[key];
}

function matches(user, query) {
  if (!query || Object.keys(query).length === 0) return true;
  return Object.entries(query).every(([key, condition]) => {
    if (key === '$or') {
      return Array.isArray(condition) && condition.some((q) => matches(user, q));
    }
    const value = valueOf(user, key);

    if (condition && typeof condition === 'object' && !(condition instanceof DemoId) && !(condition instanceof Date)) {
      if ('$regex' in condition) {
        return new RegExp(condition.$regex, condition.$options || '').test(String(value == null ? '' : value));
      }
      if ('$ne' in condition) {
        return String(value) !== String(condition.$ne);
      }
      if ('$in' in condition) {
        return condition.$in.some((entry) =>
          Array.isArray(value) ? value.map(String).includes(String(entry)) : String(value) === String(entry)
        );
      }
      if ('$exists' in condition) {
        return condition.$exists ? value != null : value == null;
      }
    }

    if (Array.isArray(value)) return value.map(String).includes(String(condition));
    if (value instanceof Date && condition instanceof Date) return value.getTime() === condition.getTime();
    return String(value) === String(condition);
  });
}

function compareValue(a, b) {
  if (a instanceof Date) a = a.getTime();
  if (b instanceof Date) b = b.getTime();
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

class DemoQuery {
  constructor(items) {
    this.items = items.slice();
    this.skipCount = 0;
    this.limitCount = Infinity;
  }
  sort(spec) {
    if (!spec) return this;
    const keys = typeof spec === 'string'
      ? [[spec, 1]]
      : Object.entries(spec);
    this.items.sort((a, b) => {
      for (const [key, direction] of keys) {
        const result = compareValue(a[key], b[key]);
        if (result !== 0) return result * (Number(direction) < 0 ? -1 : 1);
      }
      return 0;
    });
    return this;
  }
  skip(n) { this.skipCount = Number(n) || 0; return this; }
  limit(n) { this.limitCount = n == null ? Infinity : Number(n); return this; }
  then(resolve, reject) {
    const result = this.items.slice(this.skipCount, this.skipCount + this.limitCount);
    return Promise.resolve(result).then(resolve, reject);
  }
  catch(reject) { return this.then(undefined, reject); }
}

const DemoModel = {
  find(query = {}) {
    return new DemoQuery(users.filter((user) => matches(user, query)));
  },
  findOne(query = {}) {
    const found = users.find((user) => matches(user, query)) || null;
    return new DemoQuery(found ? [found] : []).then((items) => items[0] || null);
  },
  findById(identifier) {
    if (!identifier) return new DemoQuery([]).then(() => null);
    const found = users.find((user) => user._id.toString() === String(identifier)) || null;
    return new DemoQuery(found ? [found] : []).then((items) => items[0] || null);
  },
  countDocuments(query = {}) {
    return Promise.resolve(users.filter((user) => matches(user, query)).length);
  },
  aggregate(pipeline = []) {
    const groupStage = pipeline.find((stage) => stage.$group);
    if (!groupStage) return Promise.resolve([]);
    const field = String(groupStage.$group._id || '').replace('$', '');
    const counts = new Map();
    users.forEach((user) => {
      const key = user[field];
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Promise.resolve([...counts.entries()].map(([key, count]) => ({ _id: key, count })));
  }
};

function primaryUser() {
  return users[0];
}

function findByUsername(username) {
  if (!username) return null;
  return users.find((user) => user.username === String(username).toLowerCase()) || null;
}

function findBySession(idValue) {
  if (!idValue) return null;
  return users.find((user) => user._id.toString() === String(idValue)) || null;
}

function allUsers() {
  return users;
}

function publicUsers() {
  return users.filter((user) => user.profileCompleted);
}

function stats() {
  return {
    members: users.length,
    active: users.filter((user) => user.status === 'active').length,
    verified: users.filter((user) => user.hasTag('verified')).length,
    roles: users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {})
  };
}

module.exports = {
  DemoUser,
  DemoId,
  DemoModel,
  ROLE_WORDS,
  primaryUser,
  findByUsername,
  findBySession,
  allUsers,
  publicUsers,
  stats
};
