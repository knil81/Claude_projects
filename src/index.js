const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { handleCommand } = require("./commands");

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

client.on("qr", (qr) => {
  console.log("Scan this QR code with WhatsApp to log in:\n");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("WhatsApp Todo Bot is running!");
});

client.on("authenticated", () => {
  console.log("Authenticated successfully.");
});

client.on("auth_failure", (msg) => {
  console.error("Authentication failed:", msg);
  process.exit(1);
});

client.on("disconnected", (reason) => {
  console.log("Client disconnected:", reason);
  process.exit(0);
});

client.on("message", async (message) => {
  try {
    // Ignore messages from status broadcasts and groups (optional: remove
    // the group check if you want the bot to work in groups too)
    if (message.from === "status@broadcast") {
      return;
    }

    const contact = await message.getContact();
    const contactId = message.from;
    const contactName =
      contact.pushname || contact.name || contactId.split("@")[0];

    const reply = handleCommand(message.body, contactId, contactName);

    if (reply) {
      await message.reply(reply);
    }
  } catch (err) {
    console.error("Error handling message:", err);
  }
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down...");
  client.destroy().then(() => process.exit(0));
});

console.log("Initializing WhatsApp Todo Bot...");
client.initialize();
