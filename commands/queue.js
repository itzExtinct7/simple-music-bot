"use strict";

module.exports = {
  name: "queue",
  description: "Show the current music queue",
  execute: async (interaction, music) => {
    await interaction.deferReply();
    return interaction.editReply({ embeds: [music.queueEmbed(interaction.guildId)] });
  }
};
