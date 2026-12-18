'use strict';

// Level-System: Mitglieder sammeln XP durch Nachrichten (siehe src/index.js).

const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../utils');
const { getGuild, getUser, levelFromXp } = require('../database');

module.exports = [
  {
    category: 'Level',
    data: new SlashCommandBuilder()
      .setName('rang')
      .setDescription('Zeigt dein Level und deine XP.')
      .addUserOption((o) => o.setName('user').setDescription('Der User (leer = du selbst)')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const data = getUser(interaction.guild.id, user.id);
      const level = levelFromXp(data.xp);
      const nextLevelXp = level * level * 100;
      await interaction.reply({
        embeds: [
          embed(
            `⭐ Rang von ${user.username}`,
            `Level: ${level}\nXP: ${data.xp} / ${nextLevelXp} bis zum naechsten Level\nCoins: ${data.coins}`,
          ),
        ],
      });
    },
  },
  {
    category: 'Level',
    data: new SlashCommandBuilder()
      .setName('rangliste')
      .setDescription('Zeigt die Mitglieder mit dem hoechsten Level.'),
    async execute(interaction) {
      const guild = getGuild(interaction.guild.id);
      const sorted = Object.entries(guild.users)
        .sort((a, b) => b[1].xp - a[1].xp)
        .slice(0, 10);
      if (sorted.length === 0) {
        return interaction.reply({ content: 'Noch niemand hat XP. Schreib einfach im Chat mit!', ephemeral: true });
      }
      const medals = ['🥇', '🥈', '🥉'];
      const list = sorted
        .map(
          ([userId, data], i) =>
            `${medals[i] || `${i + 1}.`} <@${userId}> – Level ${levelFromXp(data.xp)} (${data.xp} XP)`,
        )
        .join('\n');
      await interaction.reply({ embeds: [embed('🏆 Level-Rangliste', list)] });
    },
  },
];
