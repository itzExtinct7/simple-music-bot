"use strict";

module.exports = {
  name: "nowplaying",
  description: "Show the currently playing track",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const track = music.state(interaction.guildId).current;
    if (!track) throw new Error("Nothing is currently playing.");
    const length = track.info.length || 0;
    const duration = length ? `${Math.floor(length / 60000)}:${String(Math.floor(length / 1000) % 60).padStart(2, "0")}` : "Live";
    return interaction.editReply(`🎧 **${track.info.title}**\nArtist: **${track.info.author || "Unknown"}**\nDuration: ${duration}\nRequested by: ${track.requester || "Unknown"}`);
  }
};
