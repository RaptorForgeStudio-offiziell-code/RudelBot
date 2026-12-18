'use strict';

// Allgemeine Befehle: Hilfe, Infos und Avatar.

const { SlashCommandBuilder } = require('discord.js');
const { embed, config } = require('../utils');

module.exports = [
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('ping')
      .setDescription('Zeigt, wie schnell der Bot antwortet.'),
    async execute(interaction) {
      const sent = await interaction.reply({ content: 'Ping wird gemessen …', fetchReply: true });
      const ms = sent.createdTimestamp - interaction.createdTimestamp;
      await interaction.editReply(`🏓 Pong! Antwortzeit: ${ms} ms · Discord-Verbindung: ${interaction.client.ws.ping} ms`);
    },
  },
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('hilfe')
      .setDescription('Zeigt alle Befehle des Bots.'),
    async execute(interaction) {
      const categories = new Map();
      for (const command of interaction.client.commands.values()) {
        if (!categories.has(command.category)) categories.set(command.category, []);
        categories.get(command.category).push(`/${command.data.name}`);
      }
      const description = [...categories.entries()]
        .map(([category, names]) => `${category}\n${names.join(' · ')}`)
        .join('\n\n');
      await interaction.reply({ embeds: [embed(`🐺 ${config.botName} – Hilfe`, description)], ephemeral: true });
    },
  },
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('botinfo')
      .setDescription('Zeigt Informationen ueber diesen Bot.'),
    async execute(interaction) {
      const client = interaction.client;
      const info = embed(`🤖 ${config.botName}`)
        .addFields(
          { name: 'Version', value: config.version, inline: true },
          { name: 'Server', value: String(client.guilds.cache.size), inline: true },
          { name: 'Befehle', value: String(client.commands.size), inline: true },
          { name: 'Erstellt von', value: 'RaptorForge Studio', inline: true },
          { name: 'Lizenz', value: 'MIT – frei verwendbar und veraenderbar', inline: true },
        );
      await interaction.reply({ embeds: [info] });
    },
  },
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('serverinfo')
      .setDescription('Zeigt Informationen ueber diesen Server.'),
    async execute(interaction) {
      const guild = interaction.guild;
      const owner = await guild.fetchOwner().catch(() => null);
      const info = embed(`🏰 ${guild.name}`)
        .setThumbnail(guild.iconURL({ size: 256 }))
        .addFields(
          { name: 'Mitglieder', value: String(guild.memberCount), inline: true },
          { name: 'Kanaele', value: String(guild.channels.cache.size), inline: true },
          { name: 'Rollen', value: String(guild.roles.cache.size), inline: true },
          { name: 'Inhaber', value: owner ? owner.user.tag : 'Unbekannt', inline: true },
          { name: 'Erstellt am', value: guild.createdAt.toLocaleDateString('de-DE'), inline: true },
        );
      await interaction.reply({ embeds: [info] });
    },
  },
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('userinfo')
      .setDescription('Zeigt Informationen ueber einen User.')
      .addUserOption((option) => option.setName('user').setDescription('Der User (leer = du selbst)')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      const info = embed(`👤 ${user.tag}`)
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .addFields(
          { name: 'User-ID', value: user.id, inline: true },
          { name: 'Account erstellt', value: user.createdAt.toLocaleDateString('de-DE'), inline: true },
          {
            name: 'Auf dem Server seit',
            value: member && member.joinedAt ? member.joinedAt.toLocaleDateString('de-DE') : 'Unbekannt',
            inline: true,
          },
        );
      await interaction.reply({ embeds: [info] });
    },
  },
  {
    category: 'Allgemein',
    data: new SlashCommandBuilder()
      .setName('avatar')
      .setDescription('Zeigt das Profilbild eines Users gross an.')
      .addUserOption((option) => option.setName('user').setDescription('Der User (leer = du selbst)')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const info = embed(`🖼️ Avatar von ${user.username}`)
        .setImage(user.displayAvatarURL({ size: 1024 }));
      await interaction.reply({ embeds: [info] });
    },
  },
];
