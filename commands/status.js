"use strict";

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "status",
  description: "Show Lavalink node status",
  execute: async (interaction, music, shoukaku) => {
    await interaction.deferReply();
    const embed = new EmbedBuilder().setTitle("Lavalink Status").setColor(0x5865F2);
    for (const node of shoukaku.nodes.values()) {
      const stats = node.stats;
      const memory = stats?.memory;
      embed.addFields({
        name: node.name,
        value: [
          `Connection: ${node.connected ? "🟢 Connected" : "🔴 Disconnected"}`,
          `Ping: ${node.ping ?? "N/A"} ms`,
          `Players: ${stats?.playingPlayers ?? 0}/${stats?.players ?? 0}`,
          memory ? `Memory: ${(memory.used / 1048576).toFixed(0)} / ${(memory.reservable / 1048576).toFixed(0)} MB` : "Memory: N/A"
        ].join("\n"),
        inline: false
      });
    }
    return interaction.editReply({ embeds: [embed] });
  }
};
