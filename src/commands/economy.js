'use strict';

// Coins-System: arbeiten, taegliche Belohnung, Coins geben und Rangliste.

const { SlashCommandBuilder } = require('discord.js');
const { embed, formatDuration, randomBetween, config } = require('../utils');
const { getGuild, getUser, save } = require('../database');

module.exports = [
  {
    category: 'Coins',
    data: new SlashCommandBuilder()
      .setName('coins')
      .setDescription('Zeigt deinen Coin-Stand (oder den eines anderen Users).')
      .addUserOption((o) => o.setName('user').setDescription('Der User (leer = du selbst)')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const data = getUser(interaction.guild.id, user.id);
      await interaction.reply({ embeds: [embed('🪙 Coin-Stand', `${user} hat ${data.coins} Coins.`)] });
    },
  },
  {
    category: 'Coins',
    data: new SlashCommandBuilder()
      .setName('arbeiten')
      .setDescription('Arbeite und verdiene Coins. Danach musst du warten.'),
    async execute(interaction) {
      const data = getUser(interaction.guild.id, interaction.user.id);
      const cooldown = config.workCooldownMinutes * 60000;
      const remaining = data.lastWork + cooldown - Date.now();
      if (remaining > 0) {
        return interaction.reply({
          content: `⏳ Du bist noch muede vom Arbeiten. Warte noch ${formatDuration(remaining)}.`,
          ephemeral: true,
        });
      }
      const jobs = [
        'Du hast im Revier Patrouille gelaufen',
        'Du hast dem Rudel beim Bauen geholfen',
        'Du hast Pakete durch die Stadt gebracht',
        'Du hast im Studio aufgeraeumt',
        'Du hast einem neuen Mitglied den Server gezeigt',
      ];
      const job = jobs[Math.floor(Math.random() * jobs.length)];
      const reward = randomBetween(config.workRewardMin, config.workRewardMax);
      data.coins += reward;
      data.lastWork = Date.now();
      save();
      await interaction.reply({
        embeds: [embed('💼 Arbeit erledigt', `${job} und ${reward} Coins verdient.\nNeuer Stand: ${data.coins} Coins.`)],
      });
    },
  },
  {
    category: 'Coins',
    data: new SlashCommandBuilder()
      .setName('taeglich')
      .setDescription('Hole deine taegliche Coin-Belohnung ab.'),
    async execute(interaction) {
      const data = getUser(interaction.guild.id, interaction.user.id);
      const remaining = data.lastDaily + 24 * 60 * 60000 - Date.now();
      if (remaining > 0) {
        return interaction.reply({
          content: `⏳ Deine taegliche Belohnung ist in ${formatDuration(remaining)} wieder bereit.`,
          ephemeral: true,
        });
      }
      data.coins += config.dailyReward;
      data.lastDaily = Date.now();
      save();
      await interaction.reply({
        embeds: [
          embed('🎁 Taegliche Belohnung', `Du hast ${config.dailyReward} Coins bekommen.\nNeuer Stand: ${data.coins} Coins.`),
        ],
      });
    },
  },
  {
    category: 'Coins',
    data: new SlashCommandBuilder()
      .setName('coins-geben')
      .setDescription('Gib einem anderen User Coins von deinem Stand.')
      .addUserOption((o) => o.setName('user').setDescription('Wer die Coins bekommt').setRequired(true))
      .addIntegerOption((o) => o.setName('anzahl').setDescription('Wie viele Coins').setMinValue(1).setRequired(true)),
    async execute(interaction) {
      const target = interaction.options.getUser('user', true);
      const amount = interaction.options.getInteger('anzahl', true);
      if (target.id === interaction.user.id) {
        return interaction.reply({ content: '❌ Du kannst dir selbst keine Coins geben.', ephemeral: true });
      }
      if (target.bot) {
        return interaction.reply({ content: '❌ Bots brauchen keine Coins.', ephemeral: true });
      }
      const sender = getUser(interaction.guild.id, interaction.user.id);
      if (sender.coins < amount) {
        return interaction.reply({
          content: `❌ Du hast nur ${sender.coins} Coins, das reicht nicht fuer ${amount}.`,
          ephemeral: true,
        });
      }
      const receiver = getUser(interaction.guild.id, target.id);
      sender.coins -= amount;
      receiver.coins += amount;
      save();
      await interaction.reply(`🪙 ${interaction.user} hat ${target} ${amount} Coins gegeben. Starkes Rudel!`);
    },
  },
  {
    category: 'Coins',
    data: new SlashCommandBuilder()
      .setName('coin-rangliste')
      .setDescription('Zeigt die reichsten Mitglieder des Servers.'),
    async execute(interaction) {
      const guild = getGuild(interaction.guild.id);
      const sorted = Object.entries(guild.users)
        .sort((a, b) => b[1].coins - a[1].coins)
        .slice(0, 10);
      if (sorted.length === 0) {
        return interaction.reply({ content: 'Noch niemand hat Coins. Nutze /arbeiten oder /taeglich!', ephemeral: true });
      }
      const medals = ['🥇', '🥈', '🥉'];
      const list = sorted
        .map(([userId, data], i) => `${medals[i] || `${i + 1}.`} <@${userId}> – ${data.coins} Coins`)
        .join('\n');
      await interaction.reply({ embeds: [embed('🏆 Coin-Rangliste', list)] });
    },
  },
];
