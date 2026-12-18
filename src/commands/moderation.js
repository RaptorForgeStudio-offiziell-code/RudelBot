'use strict';

// Moderations-Befehle. Jeder Befehl braucht die passende Discord-Berechtigung,
// die Discord automatisch prueft (setDefaultMemberPermissions).

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { embed } = require('../utils');
const { getUser, save } = require('../database');

async function getTargetMember(interaction) {
  const user = interaction.options.getUser('user', true);
  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  return { user, member };
}

function checkHierarchy(interaction, member) {
  if (!member) return 'Dieser User ist nicht auf dem Server.';
  if (member.id === interaction.user.id) return 'Du kannst das nicht bei dir selbst machen.';
  if (member.id === interaction.guild.ownerId) return 'Der Server-Inhaber kann nicht moderiert werden.';
  if (
    interaction.member.id !== interaction.guild.ownerId &&
    member.roles.highest.position >= interaction.member.roles.highest.position
  ) {
    return 'Dieser User hat eine gleich hohe oder hoehere Rolle als du.';
  }
  if (!member.moderatable && !member.kickable && !member.bannable) {
    return 'Der Bot kann diesen User nicht moderieren. Pruefe, ob die Bot-Rolle weit genug oben steht.';
  }
  return null;
}

module.exports = [
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('kick')
      .setDescription('Wirft einen User vom Server.')
      .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
      .addUserOption((o) => o.setName('user').setDescription('Der User').setRequired(true))
      .addStringOption((o) => o.setName('grund').setDescription('Grund fuer den Kick')),
    async execute(interaction) {
      const { user, member } = await getTargetMember(interaction);
      const problem = checkHierarchy(interaction, member);
      if (problem) return interaction.reply({ content: `❌ ${problem}`, ephemeral: true });
      const reason = interaction.options.getString('grund') || 'Kein Grund angegeben';
      await member.kick(reason);
      await interaction.reply({ embeds: [embed('👢 User gekickt', `${user.tag} wurde gekickt.\nGrund: ${reason}`)] });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('ban')
      .setDescription('Bannt einen User vom Server.')
      .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
      .addUserOption((o) => o.setName('user').setDescription('Der User').setRequired(true))
      .addStringOption((o) => o.setName('grund').setDescription('Grund fuer den Ban')),
    async execute(interaction) {
      const { user, member } = await getTargetMember(interaction);
      const problem = checkHierarchy(interaction, member);
      if (problem) return interaction.reply({ content: `❌ ${problem}`, ephemeral: true });
      const reason = interaction.options.getString('grund') || 'Kein Grund angegeben';
      await member.ban({ reason });
      await interaction.reply({ embeds: [embed('🔨 User gebannt', `${user.tag} wurde gebannt.\nGrund: ${reason}`)] });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('timeout')
      .setDescription('Stellt einen User fuer eine Zeit stumm.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
      .addUserOption((o) => o.setName('user').setDescription('Der User').setRequired(true))
      .addIntegerOption((o) =>
        o.setName('minuten').setDescription('Dauer in Minuten (1 bis 40320)').setMinValue(1).setMaxValue(40320).setRequired(true),
      )
      .addStringOption((o) => o.setName('grund').setDescription('Grund fuer den Timeout')),
    async execute(interaction) {
      const { user, member } = await getTargetMember(interaction);
      const problem = checkHierarchy(interaction, member);
      if (problem) return interaction.reply({ content: `❌ ${problem}`, ephemeral: true });
      const minutes = interaction.options.getInteger('minuten', true);
      const reason = interaction.options.getString('grund') || 'Kein Grund angegeben';
      await member.timeout(minutes * 60000, reason);
      await interaction.reply({
        embeds: [embed('🔇 Timeout', `${user.tag} ist fuer ${minutes} Minuten stumm.\nGrund: ${reason}`)],
      });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('warn')
      .setDescription('Verwarnt einen User und speichert die Verwarnung.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
      .addUserOption((o) => o.setName('user').setDescription('Der User').setRequired(true))
      .addStringOption((o) => o.setName('grund').setDescription('Grund fuer die Verwarnung').setRequired(true)),
    async execute(interaction) {
      const user = interaction.options.getUser('user', true);
      const reason = interaction.options.getString('grund', true);
      const data = getUser(interaction.guild.id, user.id);
      data.warnings.push({ reason, by: interaction.user.tag, at: new Date().toISOString() });
      save();
      await interaction.reply({
        embeds: [
          embed(
            '⚠️ Verwarnung',
            `${user} wurde verwarnt.\nGrund: ${reason}\nVerwarnungen gesamt: ${data.warnings.length}`,
          ),
        ],
      });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('warnungen')
      .setDescription('Zeigt alle Verwarnungen eines Users.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
      .addUserOption((o) => o.setName('user').setDescription('Der User').setRequired(true)),
    async execute(interaction) {
      const user = interaction.options.getUser('user', true);
      const data = getUser(interaction.guild.id, user.id);
      if (data.warnings.length === 0) {
        return interaction.reply({ content: `✅ ${user.tag} hat keine Verwarnungen.`, ephemeral: true });
      }
      const list = data.warnings
        .map((w, i) => `${i + 1}. ${w.reason} (von ${w.by}, ${new Date(w.at).toLocaleDateString('de-DE')})`)
        .join('\n');
      await interaction.reply({ embeds: [embed(`⚠️ Verwarnungen von ${user.tag}`, list)], ephemeral: true });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('clear')
      .setDescription('Loescht mehrere Nachrichten in diesem Kanal.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addIntegerOption((o) =>
        o.setName('anzahl').setDescription('Wie viele Nachrichten (1 bis 100)').setMinValue(1).setMaxValue(100).setRequired(true),
      ),
    async execute(interaction) {
      const amount = interaction.options.getInteger('anzahl', true);
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await interaction.reply({
        content: `🧹 ${deleted.size} Nachrichten geloescht. (Nachrichten aelter als 14 Tage kann Discord nicht massenweise loeschen.)`,
        ephemeral: true,
      });
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('slowmode')
      .setDescription('Stellt den Slowmode in diesem Kanal ein (0 = aus).')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
      .addIntegerOption((o) =>
        o.setName('sekunden').setDescription('Wartezeit in Sekunden (0 bis 21600)').setMinValue(0).setMaxValue(21600).setRequired(true),
      ),
    async execute(interaction) {
      const seconds = interaction.options.getInteger('sekunden', true);
      await interaction.channel.setRateLimitPerUser(seconds);
      await interaction.reply(
        seconds === 0 ? '🐇 Slowmode ist jetzt aus.' : `🐢 Slowmode: ${seconds} Sekunden Wartezeit pro Nachricht.`,
      );
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('lock')
      .setDescription('Sperrt diesen Kanal fuer normale Mitglieder.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
    async execute(interaction) {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
      await interaction.reply('🔒 Kanal gesperrt. Normale Mitglieder koennen hier nicht mehr schreiben.');
    },
  },
  {
    category: 'Moderation',
    data: new SlashCommandBuilder()
      .setName('unlock')
      .setDescription('Oeffnet diesen Kanal wieder fuer normale Mitglieder.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
    async execute(interaction) {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
      await interaction.reply('🔓 Kanal wieder geoeffnet.');
    },
  },
];
