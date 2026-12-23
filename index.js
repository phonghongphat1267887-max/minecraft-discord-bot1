const express = require("express");
const { Client, GatewayIntentBits } = require("discord.js");

const app = express();
app.use(express.json({ limit: "10kb" }));

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const SECRET = process.env.LOG_SECRET;

app.post("/log", async (req, res) => {
  if (req.query.secret !== SECRET) {
    return res.status(401).send("Unauthorized");
  }

  try {
    const channel = await client.channels.fetch(CHANNEL_ID);

    if (!channel || !channel.isTextBased()) {
      return res.status(404).send("Channel not found");
    }

    const message = String(req.body.message || req.body.content || "")
      .replace(/^Minecraft command:\s*/, "")
      .replace(/^\/+/, "")
      .slice(0, 1900);

    if (!message) {
      return res.status(400).send("Empty message");
    }

    await channel.send({
      content: `🎮 Minecraft: ${message}`,
      allowedMentions: { parse: [] }
    });

    res.send("Sent");
  } catch (error) {
    console.error(error);
    res.status(500).send("Discord send failed");
  }
});

app.get("/", (req, res) => {
  res.send("Minecraft Discord Bot is running");
});

client.once("ready", () => {
  console.log(`Bot online: ${client.user.tag}`);
});

client.login(TOKEN);

app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("Server started");
});
