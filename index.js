require("dotenv").config(); // Load the .env file
const { Telegraf, Markup } = require("telegraf");
const axios = require("axios");

const bot = new Telegraf(process.env.BOT_TOKEN);
const SCRIPT_URL = process.env.SCRIPT_URL;

// ================= GOOGLE FORM SETUP =================
const FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSda4bHxxB1TFB8NkPoUFDSvzqlbD-zQQ97kV7YH-Rar3cwP1w/formResponse";

async function saveUser(user, step) {
  try {
    // We send data as a simple object
    const data = {
      userId: user.id.toString(), // Convert to string to avoid large number errors
      username: user.username || "no_username",
      step: step,
    };

    await axios.post(SCRIPT_URL, data, {
      followRedirects: true, // Ensure Axios follows the Google redirect
      headers: {
        "Content-Type": "text/plain;charset=utf-8", // Google Apps Script likes text/plain for doPost
      },
    });

    console.log(`✅ Sync Success: ${user.id} → ${step}`);
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log(
        "❌ Error 401: Unauthorized. Check if Web App is set to 'Anyone'.",
      );
    } else if (error.response && error.response.status === 403) {
      console.log("❌ Error 403: Forbidden. You MUST re-deploy as 'Anyone'.");
    } else {
      console.log("❌ Sync Error:", error.message);
    }
  }
}

// ================= USER STATE =================
let users = {};

// ================= START =================
bot.start(async (ctx) => {
  users[ctx.from.id] = { step: 1 };
  await saveUser(ctx.from, "START");

  await ctx.reply(
    `Good day! 😊\n\nIf you're interested in learning forex trading:\n\nFree 5–10 signals daily ✅\nLive trading & training ✅\nFree tools ✅\n\nIs that okay with you?`,
    Markup.inlineKeyboard([
      Markup.button.callback("✅ Yes, I’m interested", "yes"),
    ]),
  );
});

// ================= STEP 2 (Interest Confirmed) =================
bot.action("yes", async (ctx) => {
  users[ctx.from.id] = { step: 2 };
  await saveUser(ctx.from, "BROKER");

  await ctx.editMessageText(
    `Here are the broker links:\n\n👉 Click join the academy https://noel-orpineda.vercel.app/\n\nUse referral codes:\nVT Markets: Dreams888\nPU Prime: Yos6nGOt\n\nAfter registering, click below 👇`,
    Markup.inlineKeyboard([
      Markup.button.callback("✅ I Registered", "registered"),
    ]),
  );

  setTimeout(() => {
    if (users[ctx.from.id]?.step === 2) {
      ctx.telegram.sendMessage(
        ctx.from.id,
        "⏳ Just a reminder to complete your broker registration 😊",
      );
    }
  }, 600000);
});

// ================= STEP 3 (Registered -> Send Form) =================
bot.action("registered", async (ctx) => {
  users[ctx.from.id] = { step: 3 };
  await saveUser(ctx.from, "FORM");

  await ctx.editMessageText(
    `Fill out the form:\n\n👉 https://forms.gle/EVW1inzJ9S2FydRb7`,
    Markup.inlineKeyboard([
      Markup.button.callback("📩 I Submitted", "submitted"),
    ]),
  );

  setTimeout(() => {
    if (users[ctx.from.id]?.step === 3) {
      ctx.telegram.sendMessage(
        ctx.from.id,
        "⏳ Don’t forget to submit the form to continue 🚀",
      );
    }
  }, 600000);
});

// ================= FINAL STEP (Submitted -> Finish) =================
bot.action("submitted", async (ctx) => {
  users[ctx.from.id] = { step: 4 };
  await saveUser(ctx.from, "FINISHED");

  await ctx.editMessageText(
    `🎉 Congratulations — you're now eligible for Primeverse!\n\n1️⃣ Create your account:\nhttps://prime-verse.mn.co/plans/1932009\n\n2️⃣ Wait for approval\n\nJoin Facebook GC:\nhttps://m.me/ch/AbaWanTuJ_NQ-823/\n\nWelcome to Quantum Traders ⚡️`,
  );
});

// ================= START BOT =================
bot.launch();
console.log("Bot is running 🚀");
