'use strict';

// RudelBot – Startdatei.
// Starte den Bot mit: npm start

require('dotenv').config();

const { Client, GatewayIntentBits, Events, REST, Routes } = require('discord.js');
const { loadCommands } = require('./loadCommands');
const { getGuild, getUser, save, levelFromXp } = require('./database');
const { embed, randomBetween, config } = require('./utils');

const token = process.env.DISCORD_TOKEN;
if (!token || token === 'DEIN_BOT_TOKEN_HIER') {
  console.error('❌ Kein Bot-Token gefunden.');
  console.error('   Kopiere .env.example zu .env und trage dort deinen DISCORD_TOKEN ein.');
  console.error('   Den Token bekommst du im Discord Developer Portal: https://discord.com/developers/applications');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // fuer Willkommensnachrichten (im Developer Portal aktivieren)
    GatewayIntentBits.GuildMessages, // fuer XP durch Nachrichten
  ],
});

client.commands = loadCommands();
const xpCooldowns = new Map();

async function registerSlashCommands() {
  const rest = new REST({ version: '10' }).setToken(token);
  const body = client.commands.map((command) => command.data.toJSON());
  const guildId = process.env.GUILD_ID;
  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body });
    console.log(`✅ ${body.length} Slash-Befehle auf Server ${guildId} registriert.`);
  } else {
    await rest.put(Routes.applicationCommands(client.user.id), { body });
    console.log(`✅ ${body.length} Slash-Befehle global registriert (kann bis zu einer Stunde dauern, bis sie ueberall sichtbar sind).`);
  }
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`🐺 ${config.botName} v${config.version} ist online als ${readyClient.user.tag}`);
  console.log(`   Auf ${readyClient.guilds.cache.size} Server(n) aktiv.`);
  try {
    await registerSlashCommands();
  } catch (error) {
    console.error('❌ Slash-Befehle konnten nicht registriert werden:', error.message);
  }
});

// Willkommensnachricht fuer neue Mitglieder
client.on(Events.GuildMemberAdd, async (member) => {
  const guildData = getGuild(member.guild.id);
  if (!guildData.welcomeChannelId) return;
  const channel = member.guild.channels.cache.get(guildData.welcomeChannelId);
  if (!channel || !channel.isTextBased()) return;
  const text = guildData.welcomeMessage.replaceAll('{user}', `${member}`);
  await channel
    .send({ embeds: [embed(`👋 Willkommen auf ${member.guild.name}!`, text).setThumbnail(member.user.displayAvatarURL())] })
    .catch(() => null);
});

// XP fuer Nachrichten (mit Wartezeit, damit niemand spammen kann)
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;
  const cooldownKey = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();
  if (now - (xpCooldowns.get(cooldownKey) || 0) < config.xpCooldownSeconds * 1000) return;
  xpCooldowns.set(cooldownKey, now);

  const data = getUser(message.guild.id, message.author.id);
  const oldLevel = levelFromXp(data.xp);
  data.xp += randomBetween(config.xpPerMessageMin, config.xpPerMessageMax);
  const newLevel = levelFromXp(data.xp);
  save();

  if (newLevel > oldLevel) {
    await message.channel
      .send(`⭐ Glückwunsch ${message.author}! Du bist jetzt Level ${newLevel}.`)
      .catch(() => null);
  }
});

// Slash-Befehle ausfuehren
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Fehler bei /${interaction.commandName}:`, error);
    const reply = { content: '❌ Da ist etwas schiefgelaufen. Bitte versuche es noch einmal.', ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(reply).catch(() => null);
    } else {
      await interaction.reply(reply).catch(() => null);
    }
  }
});

client.login(token).catch((error) => {
  console.error('❌ Login fehlgeschlagen. Pruefe deinen DISCORD_TOKEN in der .env-Datei.');
  console.error(`   Discord meldet: ${error.message}`);
  process.exit(1);
});
