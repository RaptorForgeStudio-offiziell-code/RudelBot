'use strict';

// Server-Einrichtung: Willkommensnachricht, Ankuendigungen und Tickets.

const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { embed } = require('../utils');
const { getGuild, save } = require('../database');

module.exports = [
  {
    category: 'Server',
    data: new SlashCommandBuilder()
      .setName('willkommen')
      .setDescription('Stellt den Willkommens-Kanal und die Nachricht ein.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addChannelOption((o) =>
        o
          .setName('kanal')
          .setDescription('Kanal fuer Willkommensnachrichten')
          .addChannelTypes(ChannelType.GuildText)
          .setRequired(true),
      )
      .addStringOption((o) =>
        o.setName('nachricht').setDescription('Nachricht, {user} wird durch das neue Mitglied ersetzt'),
      ),
    async execute(interaction) {
      const channel = interaction.options.getChannel('kanal', true);
      const message = interaction.options.getString('nachricht');
      const guild = getGuild(interaction.guild.id);
      guild.welcomeChannelId = channel.id;
      if (message) guild.welcomeMessage = message;
      save();
      await interaction.reply({
        content: `✅ Willkommensnachrichten gehen jetzt in ${channel}.\nNachricht: ${guild.welcomeMessage}`,
        ephemeral: true,
      });
    },
  },
  {
    category: 'Server',
    data: new SlashCommandBuilder()
      .setName('ankuendigung')
      .setDescription('Sendet eine schoene Ankuendigung in einen Kanal.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addChannelOption((o) =>
        o.setName('kanal').setDescription('Ziel-Kanal').addChannelTypes(ChannelType.GuildText).setRequired(true),
      )
      .addStringOption((o) => o.setName('titel').setDescription('Titel der Ankuendigung').setRequired(true))
      .addStringOption((o) => o.setName('text').setDescription('Text der Ankuendigung').setRequired(true)),
    async execute(interaction) {
      const channel = interaction.options.getChannel('kanal', true);
      const title = interaction.options.getString('titel', true);
      const text = interaction.options.getString('text', true);
      await channel.send({ embeds: [embed(`📣 ${title}`, text)] });
      await interaction.reply({ content: `✅ Ankuendigung wurde in ${channel} gesendet.`, ephemeral: true });
    },
  },
  {
    category: 'Server',
    data: new SlashCommandBuilder()
      .setName('ticket')
      .setDescription('Oeffnet ein privates Support-Ticket nur fuer dich und das Team.'),
    async execute(interaction) {
      const existing = interaction.guild.channels.cache.find(
        (channel) => channel.topic === `ticket:${interaction.user.id}`,
      );
      if (existing) {
        return interaction.reply({ content: `🎫 Du hast schon ein offenes Ticket: ${existing}`, ephemeral: true });
      }
      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, ''),
        type: ChannelType.GuildText,
        topic: `ticket:${interaction.user.id}`,
        permissionOverwrites: [
          { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
            ],
          },
          {
            id: interaction.client.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ManageChannels,
            ],
          },
        ],
      });
      await channel.send({
        content: `${interaction.user}`,
        embeds: [
          embed(
            '🎫 Support-Ticket',
            'Hallo! Beschreibe hier dein Anliegen. Das Team meldet sich so schnell wie moeglich.\nMit /ticket-schliessen kannst du das Ticket wieder schliessen.',
          ),
        ],
      });
      await interaction.reply({ content: `🎫 Dein Ticket wurde erstellt: ${channel}`, ephemeral: true });
    },
  },
  {
    category: 'Server',
    data: new SlashCommandBuilder()
      .setName('ticket-schliessen')
      .setDescription('Schliesst dieses Ticket (nur im Ticket-Kanal).'),
    async execute(interaction) {
      const topic = interaction.channel.topic || '';
      if (!topic.startsWith('ticket:')) {
        return interaction.reply({ content: '❌ Das ist kein Ticket-Kanal.', ephemeral: true });
      }
      const ticketOwnerId = topic.slice('ticket:'.length);
      const isTeam = interaction.member.permissions.has(PermissionFlagsBits.ManageChannels);
      if (interaction.user.id !== ticketOwnerId && !isTeam) {
        return interaction.reply({ content: '❌ Nur der Ticket-Ersteller oder das Team kann das Ticket schliessen.', ephemeral: true });
      }
      await interaction.reply('🎫 Ticket wird in 5 Sekunden geschlossen. Danke fuer deine Nachricht!');
      setTimeout(() => {
        interaction.channel.delete().catch(() => null);
      }, 5000);
    },
  },
];
