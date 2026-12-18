'use strict';

// Spass-Befehle: Wuerfel, Muenzwurf, magische Kugel und Umfragen.

const { SlashCommandBuilder } = require('discord.js');
const { embed, randomBetween } = require('../utils');

module.exports = [
  {
    category: 'Spass',
    data: new SlashCommandBuilder()
      .setName('wuerfel')
      .setDescription('Wirf einen Wuerfel.')
      .addIntegerOption((o) =>
        o.setName('seiten').setDescription('Wie viele Seiten der Wuerfel hat (Standard: 6)').setMinValue(2).setMaxValue(1000),
      ),
    async execute(interaction) {
      const sides = interaction.options.getInteger('seiten') || 6;
      const result = randomBetween(1, sides);
      await interaction.reply(`🎲 ${interaction.user} wuerfelt eine ${result} (Wuerfel mit ${sides} Seiten).`);
    },
  },
  {
    category: 'Spass',
    data: new SlashCommandBuilder()
      .setName('muenze')
      .setDescription('Wirf eine Muenze: Kopf oder Zahl.'),
    async execute(interaction) {
      const result = Math.random() < 0.5 ? 'Kopf' : 'Zahl';
      await interaction.reply(`🪙 Die Muenze zeigt: ${result}!`);
    },
  },
  {
    category: 'Spass',
    data: new SlashCommandBuilder()
      .setName('achtball')
      .setDescription('Stelle der magischen Kugel eine Ja/Nein-Frage.')
      .addStringOption((o) => o.setName('frage').setDescription('Deine Frage').setRequired(true)),
    async execute(interaction) {
      const question = interaction.options.getString('frage', true);
      const answers = [
        'Ja, ganz sicher.',
        'Sieht gut aus.',
        'Das Rudel sagt ja.',
        'Frag spaeter noch einmal.',
        'Kann ich noch nicht sagen.',
        'Eher nicht.',
        'Nein.',
        'Auf keinen Fall.',
      ];
      const answer = answers[Math.floor(Math.random() * answers.length)];
      await interaction.reply({ embeds: [embed('🎱 Magische Kugel', `Frage: ${question}\nAntwort: ${answer}`)] });
    },
  },
  {
    category: 'Spass',
    data: new SlashCommandBuilder()
      .setName('umfrage')
      .setDescription('Startet eine Ja/Nein-Umfrage in diesem Kanal.')
      .addStringOption((o) => o.setName('frage').setDescription('Die Umfrage-Frage').setRequired(true)),
    async execute(interaction) {
      const question = interaction.options.getString('frage', true);
      const message = await interaction.reply({
        embeds: [embed('📊 Umfrage', `${question}\n\nStimme mit 👍 fuer Ja oder 👎 fuer Nein ab!`)],
        fetchReply: true,
      });
      await message.react('👍').catch(() => null);
      await message.react('👎').catch(() => null);
    },
  },
];
