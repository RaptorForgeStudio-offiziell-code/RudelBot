'use strict';

// Optional: Slash-Befehle von Hand registrieren mit: npm run deploy
// Normalerweise macht der Bot das beim Start automatisch (src/index.js).

require('dotenv').config();

const { REST, Routes } = require('discord.js');
const { loadCommands } = require('./loadCommands');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
  console.error('❌ Fuer npm run deploy brauchst du DISCORD_TOKEN und CLIENT_ID in der .env-Datei.');
  console.error('   Die CLIENT_ID ist die Application ID aus dem Discord Developer Portal.');
  process.exit(1);
}

(async () => {
  const commands = loadCommands();
  const body = commands.map((command) => command.data.toJSON());
  const rest = new REST({ version: '10' }).setToken(token);
  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);
  await rest.put(route, { body });
  console.log(`✅ ${body.length} Slash-Befehle registriert${guildId ? ` auf Server ${guildId}` : ' (global)'}.`);
})().catch((error) => {
  console.error('❌ Registrierung fehlgeschlagen:', error.message);
  process.exit(1);
});
