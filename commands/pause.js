"use strict";

module.exports = {
  name: "pause",
  description: "Pause the current track",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const player = music.getPlayer(interaction.guildId);
    if (!player?.track) throw new Error("Nothing is playing.");
    await player.setPaused(true);
    return interaction.editReply("⏸️ Playback paused.");
  }
};
