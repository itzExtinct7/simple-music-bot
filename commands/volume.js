"use strict";

module.exports = {
  name: "volume",
  description: "Set the music volume (0-100)",
  options: [{
    name: "amount",
    type: 4,
    description: "Volume percentage",
    required: true,
    min_value: 0,
    max_value: 100
  }],
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const volume = await music.setVolume(interaction.guildId, interaction.options.getInteger("amount", true));
    return interaction.editReply(`🔊 Volume set to **${volume}%**.`);
  }
};
