'use strict';

// Einfache JSON-Datenbank, damit der Bot ohne extra Datenbank-Server laeuft.
// Alle Daten landen in data/database.json (wird nicht auf GitHub hochgeladen).

const fs = require('node:fs');
const path = require('node:path');
const config = require('../config.json');

const dataDir = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDir, 'database.json');

let db = { guilds: {} };

function load() {
  try {
    if (fs.existsSync(dataFile)) {
      db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      if (!db.guilds) db.guilds = {};
    }
  } catch (error) {
    console.error('Datenbank konnte nicht gelesen werden, starte mit leerer Datenbank:', error.message);
    db = { guilds: {} };
  }
}

function save() {
  fs.mkdirSync(dataDir, { recursive: true });
  const tmpFile = `${dataFile}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2));
  fs.renameSync(tmpFile, dataFile);
}

function getGuild(guildId) {
  if (!db.guilds[guildId]) {
    db.guilds[guildId] = {
      welcomeChannelId: null,
      welcomeMessage: 'Willkommen im Rudel, {user}! 🐺',
      users: {},
    };
  }
  return db.guilds[guildId];
}

function getUser(guildId, userId) {
  const guild = getGuild(guildId);
  if (!guild.users[userId]) {
    guild.users[userId] = {
      coins: config.startCoins,
      xp: 0,
      lastWork: 0,
      lastDaily: 0,
      warnings: [],
    };
  }
  return guild.users[userId];
}

function levelFromXp(xp) {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

load();

module.exports = { db, save, getGuild, getUser, levelFromXp };
