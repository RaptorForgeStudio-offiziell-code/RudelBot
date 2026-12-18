# 🐺 RudelBot

Ein kompletter, kostenloser Discord-Bot von RaptorForge Studio, den du frei verwenden, bearbeiten und auf deinem eigenen Server laufen lassen kannst.

Dein Rudel. Dein Revier. Deine Rückendeckung.

## ✨ Was der Bot kann

- 🛡️ Moderation: Kick, Ban, Timeout, Verwarnungen, Nachrichten löschen, Slowmode, Kanal sperren und öffnen
- 👋 Willkommensnachrichten für neue Mitglieder, mit eigener Nachricht
- ⭐ Level-System: XP durch Nachrichten, Rang und Rangliste
- 🪙 Coins-System: Arbeiten, tägliche Belohnung, Coins geben, Coin-Rangliste
- 🎫 Support-Tickets: privater Kanal nur für das Mitglied und das Team
- 📣 Ankündigungen als schöne Nachricht in einen Kanal senden
- 🎲 Spaß: Würfel, Münzwurf, magische Kugel und Umfragen
- ℹ️ Infos: Hilfe, Bot-Info, Server-Info, User-Info und Avatar
- 💾 Keine extra Datenbank nötig, alles wird in einer einfachen JSON-Datei gespeichert
- 🔧 Leicht anzupassen: Bot-Name, Farbe, Belohnungen und Wartezeiten stehen in config.json

## 📋 Alle Befehle

Allgemein
- /ping – Antwortzeit des Bots
- /hilfe – alle Befehle im Überblick
- /botinfo – Informationen über den Bot
- /serverinfo – Informationen über den Server
- /userinfo – Informationen über einen User
- /avatar – Profilbild groß anzeigen

Moderation (nur mit passender Berechtigung)
- /kick – User vom Server werfen
- /ban – User bannen
- /timeout – User für eine Zeit stumm stellen
- /warn – User verwarnen
- /warnungen – Verwarnungen eines Users ansehen
- /clear – Nachrichten löschen
- /slowmode – Slowmode einstellen
- /lock und /unlock – Kanal sperren und öffnen

Coins und Level
- /coins – Coin-Stand ansehen
- /arbeiten – Coins verdienen (mit Wartezeit)
- /taeglich – tägliche Belohnung abholen
- /coins-geben – Coins an andere geben
- /coin-rangliste – reichste Mitglieder
- /rang – eigenes Level und XP
- /rangliste – höchste Level

Server und Spaß
- /willkommen – Willkommens-Kanal und Nachricht einstellen
- /ankuendigung – Ankündigung senden
- /ticket – Support-Ticket öffnen
- /ticket-schliessen – Ticket schließen
- /wuerfel, /muenze, /achtball, /umfrage

## 🚀 So startest du deinen eigenen Bot

Du brauchst Node.js Version 18 oder neuer: https://nodejs.org

### 1. Bot bei Discord erstellen

1. Gehe auf https://discord.com/developers/applications und melde dich an.
2. Klicke auf New Application und gib deinem Bot einen Namen.
3. Gehe links auf Bot und klicke auf Reset Token. Kopiere den Token und bewahre ihn sicher auf. Er wird nur einmal angezeigt.
4. Aktiviere auf derselben Seite unter Privileged Gateway Intents den Schalter Server Members Intent. Den braucht der Bot für Willkommensnachrichten.
5. Gehe links auf OAuth2 und dann auf URL Generator. Wähle bei Scopes: bot und applications.commands. Wähle bei Bot Permissions: Administrator (am einfachsten) oder die Rechte, die du brauchst. Kopiere die erzeugte URL, öffne sie im Browser und lade den Bot auf deinen Server ein.

### 2. Code herunterladen und einrichten

```bash
git clone https://github.com/RaptorForgeStudio-offiziell-code/RudelBot.git
cd RudelBot
npm install
```

Kopiere die Datei .env.example zu .env und trage deinen Token ein:

```text
DISCORD_TOKEN=DEIN_BOT_TOKEN_HIER
GUILD_ID=
OWNER_ID=
```

- DISCORD_TOKEN ist Pflicht. Das ist der Token aus Schritt 1.
- GUILD_ID ist optional. Wenn du hier deine Server-ID einträgst, erscheinen die Slash-Befehle auf diesem Server fast sofort. Ohne GUILD_ID werden sie global registriert, das kann bis zu einer Stunde dauern. Die Server-ID bekommst du mit Rechtsklick auf deinen Server, wenn du in Discord unter Einstellungen, Erweitert, den Entwicklermodus aktiviert hast.
- OWNER_ID ist optional, für deine eigenen späteren Owner-Befehle.

### 3. Bot starten

```bash
npm start
```

Wenn im Fenster steht, dass der Bot online ist und die Slash-Befehle registriert wurden, läuft alles. Teste auf deinem Server mit /ping und /hilfe.

## 🔒 Sicherheit

- Teile deinen Bot-Token niemals mit anderen und lade die echte .env-Datei niemals auf GitHub hoch. Wer den Token hat, kann deinen Bot komplett steuern.
- Die .gitignore in diesem Projekt sorgt dafür, dass .env und die Datenbank nicht mit hochgeladen werden.
- Wenn dein Token doch einmal öffentlich wurde: Gehe sofort ins Discord Developer Portal und klicke bei deinem Bot auf Reset Token. Der alte Token ist dann ungültig.

## 🛠️ Bot anpassen und eigene Befehle bauen

- config.json: Bot-Name, Farbe, Fußzeile, Start-Coins, Belohnungen und Wartezeiten ändern.
- src/commands/: Hier liegen alle Befehle, nach Themen sortiert. Kopiere einen Befehl als Vorlage und passe ihn an. Neue Dateien in diesem Ordner werden automatisch geladen.
- src/index.js: Startdatei mit Willkommensnachrichten und XP-System.
- src/database.js: Die einfache JSON-Datenbank.

Ein eigener Befehl sieht so aus:

```js
{
  category: 'Spass',
  data: new SlashCommandBuilder()
    .setName('hallo')
    .setDescription('Der Bot grüßt dich.'),
  async execute(interaction) {
    await interaction.reply(`Hallo ${interaction.user}! 🐺`);
  },
}
```

## ❓ Hilfe bei Problemen

- Slash-Befehle erscheinen nicht: Warte bei globaler Registrierung bis zu einer Stunde oder trage deine GUILD_ID in die .env ein und starte den Bot neu.
- Login fehlgeschlagen: Prüfe, ob der Token in der .env richtig und ohne Leerzeichen eingetragen ist.
- Willkommensnachricht kommt nicht: Prüfe, ob der Server Members Intent im Developer Portal aktiviert ist und ob du mit /willkommen einen Kanal eingestellt hast.
- Moderation geht nicht: Die Rolle des Bots muss in den Server-Einstellungen über den Rollen der Mitglieder stehen, die er moderieren soll.

## 📄 Lizenz

MIT-Lizenz. Du darfst den Bot frei verwenden, verändern und weitergeben. Der Lizenztext steht in der Datei LICENSE.

## 🦖 Über RaptorForge Studio

RaptorForge Studio ist ein Entwicklungsstudio und Gaming Club. Wir bauen Discord- und Telegram-Bots, Web-Tools und Community-Projekte.

Dein Rudel. Dein Revier. Deine Rückendeckung.
