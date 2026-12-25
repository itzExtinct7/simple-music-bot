"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { Client, Collection, GatewayIntentBits, REST, Routes, MessageFlags } = require("discord.js");
const { Shoukaku, Connectors } = require("shoukaku");
const config = require("./config");
const MusicManager = require("./music");

if (!config.token || !config.clientId) {
  console.error("[Config] Set DISCORD_TOKEN and CLIENT_ID in your hosting panel.");
  process.exit(1);
}
if (!config.nodes.length || config.nodes.some(node => !node.auth || node.auth === "CHANGE_ME")) {
  console.error("[Config] Set LAVALINK_PASSWORD in your hosting panel.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});
client.commands = new Collection();

const commandDirectory = path.join(__dirname, "commands");
const commandFiles = fs.readdirSync(commandDirectory).filter(file => file.endsWith(".js"));
const commandData = [];

for (const file of commandFiles) {
  const command = require(path.join(commandDirectory, file));
  if (!command.name || typeof command.execute !== "function") continue;
  client.commands.set(command.name, command);
  commandData.push({ name: command.name, description: command.description, options: command.options || [] });
}

const shoukaku = new Shoukaku(new Connectors.DiscordJS(client), config.nodes, {
  resume: true,
  resumeTimeout: 60,
  reconnectTries: 10,
  reconnectInterval: 5,
  moveOnDisconnect: true,
  nodeResolver: nodes => {
    const available = [...nodes.values()].filter(node => node.connected);
    return available[0] || [...nodes.values()][0];
  }
});
const music = new MusicManager(client, shoukaku);

shoukaku.on("ready", name => console.log(`[Lavalink] Node ready: ${name}`));
shoukaku.on("error", (name, error) => console.error(`[Lavalink] ${name} error:`, error));
shoukaku.on("close", (name, code, reason) => console.warn(`[Lavalink] ${name} closed (${code}): ${reason || "No reason supplied"}`));
shoukaku.on("disconnect", (name, players, moved) => console.warn(`[Lavalink] ${name} disconnected; players: ${players?.length || 0}; moved: ${moved}`));

client.once("clientReady", async readyClient => {
  console.log(`[Discord] Logged in as ${readyClient.user.tag}`);
  try {
    const rest = new REST({ version: "10" }).setToken(config.token);
    await rest.put(Routes.applicationCommands(config.clientId), { body: commandData });
    console.log(`[Discord] Registered ${commandData.length} slash commands`);
  } catch (error) {
    console.error("[Discord] Slash-command registration failed:", error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction, music, shoukaku);
  } catch (error) {
    console.error(`[Command] /${interaction.commandName} failed:`, error);
    const message = error.message || "Something went wrong. Please try again.";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `⚠️ ${message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `⚠️ ${message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
});

client.on("error", error => console.error("[Discord] Client error:", error));
process.on("unhandledRejection", error => console.error("[Process] Unhandled rejection:", error));

client.login(config.token).catch(error => {
  console.error("[Discord] Login failed:", error);
  process.exit(1);
});
