const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'guilds.json');

function readAll() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { return {}; }
}
function writeAll(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}
function getGuild(id) {
  const all = readAll();
  return all[id] || { antiSpam: false, antiLink: false, antiRaid: false, welcomeChannel: null, welcomeMessage: 'Welcome {user}!', goodbyeChannel: null, goodbyeMessage: 'Goodbye {user}!', autoRole: null };
}
function setGuild(id, patch) {
  const all = readAll();
  all[id] = { ...getGuild(id), ...patch };
  writeAll(all);
  return all[id];
}
module.exports = { getGuild, setGuild };