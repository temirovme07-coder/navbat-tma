# Navbatga yozilish — Telegram Mini App

O'zbek tilidagi Telegram Mini App (TMA) navbatga yozilish tizimi.

## Loyiha tuzilmasi

- `frontend/` — React (Vite) + Tailwind CSS + `@twa-dev/sdk` + `lucide-react` (Vercel'da avtomatik build bo'ladi)
- `bot/` — Node.js + `grammY` Telegram boti

## 1. Frontend'ni ishga tushirish (Vercel)

1. Vercel'da yangi loyiha yarating va Root Directory sifatida `frontend` papkasini tanlang.
2. Vercel avtomatik ravishda Vite (`npm run build` -> `dist`) sifatida deploy qiladi.
3. Deploy bo'lgan HTTPS manzilni oling (masalan: `https://navbat-tma.vercel.app`).

## 2. Botni ishga tushirish

`bot/.env` faylini yarating (`bot/.env.example` asosida):

```env
BOT_TOKEN=123456:ABC-DEF...
WEBAPP_URL=https://navbat-tma.vercel.app
```

So'ng `bot/` papkasida:

```bash
npm install
npm start
```
