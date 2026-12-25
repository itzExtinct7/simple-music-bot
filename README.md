# Simple Music Bot — Lavalink Edition

A Discord slash-command music bot powered by **Lavalink v4** and **Shoukaku 4.3**.

## Features

- Lavalink v4 playback through Shoukaku
- Primary Lavalink node with optional backup node configuration
- Queue and automatic next-track playback
- Playlist enqueueing
- `/play`, `/skip`, `/stop`, `/queue`, `/pause`, `/resume`
- `/nowplaying`, `/status`, `/volume`, `/loop`
- Lavalink reconnect/resume options and node-disconnect handling

## Requirements

- Node.js 20 or newer
- Discord bot application with a token and application/client ID
- Lavalink v4.2.0 or newer (4.2+ is required for Discord DAVE voice support)
- Shoukaku 4.3.0 or newer

## Install

```bash
npm install
npm start
```

## Environment variables

Set these in your hosting panel. Do not commit tokens or passwords to GitHub.

| Variable | Required | Description |
| --- | --- | --- |
| `DISCORD_TOKEN` | Yes | Discord bot token |
| `CLIENT_ID` | Yes | Discord application/client ID |
| `LAVALINK_HOST` | No | Primary node hostname (default: `freelavalinkvinster.in`) |
| `LAVALINK_PORT` | No | Primary node port (default: `443`) |
| `LAVALINK_PASSWORD` | Yes | Primary node password |
| `LAVALINK_SECURE` | No | `true` for TLS/WSS (default: `true`) |
| `LAVALINK_BACKUP_HOST` | No | Backup node hostname |
| `LAVALINK_BACKUP_PORT` | No | Backup node port |
| `LAVALINK_BACKUP_PASSWORD` | No | Backup node password |
| `LAVALINK_BACKUP_SECURE` | No | Backup TLS setting (default: `true`) |

The backup node is enabled only when its host, port, and password are all set. Use a genuinely separate Lavalink server for failover.

## Notes

- The Lavalink URL format is `host:port` without `https://`; set `secure=true` when the endpoint uses TLS.
- Search queries use Lavalink's `ytsearch:` source prefix. URL playback depends on the source plugins enabled on your Lavalink server.
- Node failover depends on the backup being reachable and compatible. It cannot be tested until both endpoints are configured.
