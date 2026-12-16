import 'dotenv/config';
import { Bot, InlineKeyboard } from 'grammy';

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;

if (!BOT_TOKEN) {
  console.error('Xatolik: BOT_TOKEN muhit o‘zgaruvchisi topilmadi.');
  process.exit(1);
}

if (!WEBAPP_URL) {
  console.error('Xatolik: WEBAPP_URL muhit o‘zgaruvchisi topilmadi.');
  process.exit(1);
}

const bot = new Bot(BOT_TOKEN);

bot.command('start', async (ctx) => {
  const firstName = ctx.from?.first_name ? `, ${ctx.from.first_name}` : '';
  const keyboard = new InlineKeyboard().webApp('Navbatga yozilish', WEBAPP_URL);

  await ctx.reply(
    `Assalomu alaykum${firstName}! 👋\n\n` +
      `Onlayn navbatga yozilish tizimiga xush kelibsiz.\n` +
      `Xizmat turini tanlash, qulay sana va vaqtni band qilish uchun quyidagi tugmani bosing:`,
    {
      reply_markup: keyboard,
    }
  );
});

bot.catch((err) => {
  console.error('Bot xatoligi:', err.error);
});

const stopBot = () => {
  console.log('Bot to‘xtatilmoqda...');
  bot.stop();
};

process.once('SIGINT', stopBot);
process.once('SIGTERM', stopBot);

bot.start({
  onStart: (botInfo) => {
    console.log(`@${botInfo.username} muvaffaqiyatli ishga tushdi.`);
  },
});
