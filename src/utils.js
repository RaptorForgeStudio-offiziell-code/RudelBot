'use strict';

const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

function embed(title, description) {
  const builder = new EmbedBuilder()
    .setColor(config.color)
    .setTitle(title)
    .setFooter({ text: `${config.botName} v${config.version} · ${config.footer}` })
    .setTimestamp();
  if (description) builder.setDescription(description);
  return builder;
}

function formatDuration(ms) {
  const totalMinutes = Math.ceil(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours} Stunde${hours === 1 ? '' : 'n'} und ${minutes} Minute${minutes === 1 ? '' : 'n'}`;
  return `${minutes} Minute${minutes === 1 ? '' : 'n'}`;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports = { embed, formatDuration, randomBetween, config };
