"use strict";

module.exports = {
  name: "play",
  description: "Play a song or playlist from a name or URL",
  options: [{ name: "query", type: 3, description: "Song name or supported URL", required: true }],
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const result = await music.add(interaction, interaction.options.getString("query", true));
    if (result.added === 0) return interaction.editReply(`🎶 Now playing: **${result.first.info.title}**`);
    return interaction.editReply(`✅ Added **${result.added}** track(s) to the queue.${result.playlistName ? ` Playlist: **${result.playlistName}**` : ""}`);
  }
};
