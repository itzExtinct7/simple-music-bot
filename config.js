"use strict";

// Configure secrets in your host's environment variables. Never commit real passwords.
const nodes = [{
  name: "Vinster-Primary",
  url: `${process.env.LAVALINK_HOST || "freelavalinkvinster.in"}:${process.env.LAVALINK_PORT || "443"}`,
  auth: process.env.LAVALINK_PASSWORD || "CHANGE_ME",
  secure: (process.env.LAVALINK_SECURE || "true") === "true"
}];

if (process.env.LAVALINK_BACKUP_HOST && process.env.LAVALINK_BACKUP_PORT && process.env.LAVALINK_BACKUP_PASSWORD) {
  nodes.push({
    name: "Vinster-Backup",
    url: `${process.env.LAVALINK_BACKUP_HOST}:${process.env.LAVALINK_BACKUP_PORT}`,
    auth: process.env.LAVALINK_BACKUP_PASSWORD,
    secure: (process.env.LAVALINK_BACKUP_SECURE || "true") === "true"
  });
}

module.exports = {
  token: process.env.DISCORD_TOKEN || "",
  clientId: process.env.CLIENT_ID || "",
  nodes
};
