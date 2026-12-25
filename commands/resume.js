"use strict";

module.exports = {
  name: "resume",
  description: "Resume the current track",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const player = music.getPlayer(interaction.guildId);
    if (!player?.track) throw new Error("Nothing is playing.");
    await player.setPaused(false);
    return interaction.editReply("▶️ Playback resumed.");
  }
};
