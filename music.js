"use strict";

const { EmbedBuilder } = require("discord.js");

class MusicManager {
  constructor(client, shoukaku) {
    this.client = client;
    this.shoukaku = shoukaku;
    this.guilds = new Map();
    this.boundPlayers = new WeakSet();
  }

  state(guildId) {
    if (!this.guilds.has(guildId)) {
      this.guilds.set(guildId, {
        queue: [],
        current: null,
        loop: "off",
        volume: 100,
        textChannelId: null,
        generation: 0
      });
    }
    return this.guilds.get(guildId);
  }

  getPlayer(guildId) {
    return this.shoukaku.players.get(guildId) ?? null;
  }

  async ensurePlayer(interaction, voiceChannel) {
    let player = this.getPlayer(interaction.guildId);
    if (!player) {
      player = await this.shoukaku.joinVoiceChannel({
        guildId: interaction.guildId,
        channelId: voiceChannel.id,
        shardId: interaction.guild.shardId,
        deaf: true
      });
    } else if (player.connection?.channelId !== voiceChannel.id) {
      await this.shoukaku.joinVoiceChannel({
        guildId: interaction.guildId,
        channelId: voiceChannel.id,
        shardId: interaction.guild.shardId,
        deaf: true
      });
      player = this.getPlayer(interaction.guildId);
    }
    this.bindPlayer(player);
    return player;
  }

  bindPlayer(player) {
    if (!player || this.boundPlayers.has(player)) return;
    this.boundPlayers.add(player);
    player.on("end", async event => {
      const state = this.state(player.guildId);
      const reason = event?.reason;
      if (reason && reason !== "finished" && reason !== "loadFailed") return;
      try {
        if (reason === "finished" && state.loop === "track" && state.current) {
          await player.playTrack({ track: { encoded: state.current.encoded } });
          return;
        }
        if (reason === "finished" && state.loop === "queue" && state.current) state.queue.push(state.current);
        await this.playNext(player.guildId);
      } catch (error) {
        console.error("[Music] Track-end handler failed:", error);
        await this.playNext(player.guildId).catch(console.error);
      }
    });
    player.on("exception", event => {
      console.error("[Music] Lavalink track exception:", event);
      const state = this.state(player.guildId);
      this.notify(state, "⚠️ Lavalink reported a track error. Waiting for the track-end event before advancing.");
    });
    player.on("stuck", async event => {
      console.warn("[Music] Track stuck:", event);
      try {
        await player.stopTrack();
        await this.playNext(player.guildId);
      } catch (error) {
        console.error("[Music] Could not recover from a stuck track:", error);
      }
    });
  }

  async resolve(query, player) {
    const node = player?.node || this.shoukaku.options.nodeResolver(this.shoukaku.nodes);
    if (!node) throw new Error("No Lavalink node is currently available.");
    const input = /^https?:\/\//i.test(query) ? query : `ytsearch:${query}`;
    const result = await node.rest.resolve(input);
    if (!result || result.loadType === "empty" || result.loadType === "error") {
      throw new Error("No playable tracks were found.");
    }
    if (result.loadType === "playlist") {
      const tracks = result.data?.tracks || result.tracks || [];
      return { tracks, playlistName: result.data?.info?.name || "Playlist" };
    }
    if (result.loadType === "track") return { tracks: [result.data] };
    if (result.loadType === "search") return { tracks: result.data || result.tracks || [] };
    return { tracks: [] };
  }

  async add(interaction, query) {
    if (!interaction.inGuild()) throw new Error("This command only works in a server.");
    const member = interaction.member ?? await interaction.guild.members.fetch(interaction.user.id);
    const voiceChannel = member.voice?.channel;
    if (!voiceChannel) throw new Error("Join a voice channel first.");

    const state = this.state(interaction.guildId);
    const player = await this.ensurePlayer(interaction, voiceChannel);
    state.textChannelId = interaction.channelId;

    const resolved = await this.resolve(query, player);
    if (!resolved.tracks.length) throw new Error("No playable tracks were found.");

    const tracks = resolved.tracks.filter(track => track?.encoded).map(track => ({
      ...track,
      requester: interaction.user.username
    }));
    if (!tracks.length) throw new Error("Lavalink returned no playable track data.");

    if (!state.current && !player.track) {
      state.current = tracks.shift();
      await player.setGlobalVolume(state.volume);
      await player.playTrack({ track: { encoded: state.current.encoded } });
      this.notify(state, `🎶 Now playing **${state.current.info.title}**`);
    }
    state.queue.push(...tracks);
    return {
      added: tracks.length,
      first: state.current || tracks[0],
      total: resolved.tracks.length,
      playlistName: resolved.playlistName
    };
  }

  async playNext(guildId) {
    const state = this.state(guildId);
    const player = this.getPlayer(guildId);
    if (!player) {
      state.current = null;
      return;
    }
    const next = state.queue.shift();
    if (!next) {
      state.current = null;
      return;
    }
    state.current = next;
    await player.playTrack({ track: { encoded: next.encoded } });
    this.notify(state, `🎶 Now playing **${next.info.title}**`);
  }

  async skip(guildId) {
    const player = this.getPlayer(guildId);
    const state = this.state(guildId);
    if (!player || !state.current) throw new Error("Nothing is playing.");
    state.loop = "off";
    await player.stopTrack();
    await this.playNext(guildId);
    return state.current;
  }

  async stop(guildId) {
    const player = this.getPlayer(guildId);
    const state = this.state(guildId);
    state.queue = [];
    state.current = null;
    state.loop = "off";
    state.generation++;
    if (player) await this.shoukaku.leaveVoiceChannel(guildId);
  }

  async setVolume(guildId, volume) {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("The bot is not connected to a voice channel.");
    const value = Math.max(0, Math.min(100, Number(volume)));
    await player.setGlobalVolume(value);
    this.state(guildId).volume = value;
    return value;
  }

  notify(state, message) {
    if (!state.textChannelId) return;
    const channel = this.client.channels.cache.get(state.textChannelId);
    if (channel?.isTextBased()) channel.send(message).catch(() => {});
  }

  queueEmbed(guildId) {
    const state = this.state(guildId);
    const embed = new EmbedBuilder().setColor(0x5865F2).setTitle("🎶 Music Queue");
    embed.setDescription(state.current
      ? `**Now playing:** ${state.current.info.title}\n**Loop:** ${state.loop}`
      : "Nothing is currently playing.");
    const upcoming = state.queue.slice(0, 10);
    if (upcoming.length) {
      embed.addFields({ name: "Up next", value: upcoming.map((track, index) =>
        `${index + 1}. ${track.info.title}`).join("\n") });
    }
    embed.setFooter({ text: `${state.queue.length} track(s) queued` });
    return embed;
  }
}

module.exports = MusicManager;
