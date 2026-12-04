/* Exports the in-memory model when DEMO_MODE is enabled. */
const store = require('./store');

module.exports = store.DemoModel;
module.exports.store = store;
