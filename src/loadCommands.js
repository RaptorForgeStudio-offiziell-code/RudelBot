'use strict';

// Laedt alle Befehle aus src/commands/. Jede Datei dort gibt eine Liste von
// Befehlen zurueck. So kannst du leicht eigene Dateien hinzufuegen.

const fs = require('node:fs');
const path = require('node:path');
const { Collection } = require('discord.js');

function loadCommands() {
  const commands = new Collection();
  const commandsDir = path.join(__dirname, 'commands');
  for (const file of fs.readdirSync(commandsDir).filter((name) => name.endsWith('.js'))) {
    const exported = require(path.join(commandsDir, file));
    const list = Array.isArray(exported) ? exported : [exported];
    for (const command of list) {
      if (!command.data || !command.execute) {
        console.warn(`Befehl in ${file} uebersprungen: data oder execute fehlt.`);
        continue;
      }
      commands.set(command.data.name, command);
    }
  }
  return commands;
}

module.exports = { loadCommands };
