"use strict";

module.exports = {
  name: "stop",
  description: "Stop playback, clear the queue and leave voice",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    await music.stop(interaction.guildId);
    return interaction.editReply("⏹️ Playback stopped, queue cleared and disconnected.");
  }
};
