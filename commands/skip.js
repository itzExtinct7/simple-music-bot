"use strict";

module.exports = {
  name: "skip",
  description: "Skip the current track",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const next = await music.skip(interaction.guildId);
    return interaction.editReply(next ? `⏭️ Skipped. Now playing **${next.info.title}**` : "⏭️ Skipped. The queue is now empty.");
  }
};
