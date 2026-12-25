"use strict";

module.exports = {
  name: "loop",
  description: "Set the playback loop mode",
  options: [{
    name: "mode",
    type: 3,
    description: "Loop mode",
    required: true,
    choices: [
      { name: "Off", value: "off" },
      { name: "Current track", value: "track" },
      { name: "Queue", value: "queue" }
    ]
  }],
  execute: async (interaction, music) => {
    await interaction.deferReply();
    const mode = interaction.options.getString("mode", true);
    music.state(interaction.guildId).loop = mode;
    return interaction.editReply(`🔁 Loop mode set to **${mode}**.`);
  }
};
