# Khalid Metall — narx kalkulyatori (PWA)

Metall mahsulotlari narxini tezkor hisoblash, Excel'ga chiqarish va katalogni boshqarish tizimi.
**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind 4 + shadcn/ui · Prisma 7 + PostgreSQL · Auth.js v5 · Zod.

## 1. Ishga tushirish (lokal)

```bash
npm install            # prisma generate avtomatik ishlaydi
cp .env.example .env   # va qiymatlarni to'ldiring (pastga qarang)
npx prisma migrate deploy
npx prisma db seed     # birinchi admin + katalog (11 bo'lim, 151 mahsulot, narxlar 0)
npm run dev            # http://localhost:3000
```

Lokal baza yo'q bo'lsa: `npx prisma dev -n khalid -d` buyrug'i Postgres'ni lokal ishga tushiradi va
ulanish manzilini chiqaradi. Shu manzilni `.env` dagi `DATABASE_URL` ga qo'ying.

## 2. `.env` o'zgaruvchilari

| O'zgaruvchi | Majburiy | Izoh |
|---|---|---|
| `DATABASE_URL` | ✅ | Ilova uchun **pooled** ulanish (Neon: host'da `-pooler`) |
| `DIRECT_URL` | production'da ✅ | Migratsiyalar uchun **to'g'ridan-to'g'ri** ulanish (lokal Postgres'da shart emas) |
| `AUTH_SECRET` | ✅ | `npx auth secret` bilan yarating |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | ixtiyoriy | Bo'lmasa "Google orqali kirish" tugmasi ko'rinmaydi |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | seed uchun | Birinchi admin (parol kamida 8 belgi) |

Google OAuth redirect URI: `https://SIZNING-DOMEN/api/auth/callback/google`
(lokal: `http://localhost:3000/api/auth/callback/google`).

## 3. Migratsiyalar

Bazadagi har qanday o'zgarish faqat migratsiya orqali:

```bash
# schema.prisma ni o'zgartirgandan keyin (dev):
npm run db:migrate -- --name qisqa_nom
# production / Vercel:
npm run db:deploy
```

## 4. Birinchi adminni yaratish

**A usul — seed:** `.env` ga `SEED_ADMIN_EMAIL` va `SEED_ADMIN_PASSWORD` yozing, so'ng `npx prisma db seed`.
Foydalanuvchi mavjud bo'lsa, faqat roli ADMIN qilinadi (parol o'zgarmaydi).

**B usul — mavjud foydalanuvchini ko'tarish** (masalan, Google orqali kirgan rahbar):

```bash
npm run make-admin -- rahbar@gmail.com
```

## 5. Katalog va narxlar

- Boshlang'ich katalog: `prisma/catalog-data.ts` (rahbar bergan qoldiq ro'yxati + khalidmetall.uz bo'limlari).
  Seed faqat bo'sh bazada ishlaydi. Yetishmayotgan mahsulotlarni qo'shish: `SEED_FORCE=1 npx prisma db seed`
  (mavjud mahsulotlar va narxlar o'zgarmaydi).
- Narx 0 bo'lgan mahsulot kalkulyatorda "kelishiladi" deb ko'rinadi va summaga qo'shilmaydi.
- Ochiq katalog serverda keshlanadi (`lib/catalog.ts`, tag: `catalog`); admin o'zgartirganda kesh yangilanadi.

## 5.1. Valyuta: dollar ($) va so'm

- Har bir mahsulot narxi **so'mda yoki dollarda** kiritiladi (Admin → Mahsulotlar: narx yonidagi `so'm / # Khalid Metall — narx kalkulyatori (PWA)

Metall mahsulotlari narxini tezkor hisoblash, Excel'ga chiqarish va katalogni boshqarish tizimi.
**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind 4 + shadcn/ui · Prisma 7 + PostgreSQL · Auth.js v5 · Zod.

## 1. Ishga tushirish (lokal)

```bash
npm install            # prisma generate avtomatik ishlaydi
cp .env.example .env   # va qiymatlarni to'ldiring (pastga qarang)
npx prisma migrate deploy
npx prisma db seed     # birinchi admin + katalog (11 bo'lim, 151 mahsulot, narxlar 0)
npm run dev            # http://localhost:3000
```

Lokal baza yo'q bo'lsa: `npx prisma dev -n khalid -d` buyrug'i Postgres'ni lokal ishga tushiradi va
ulanish manzilini chiqaradi. Shu manzilni `.env` dagi `DATABASE_URL` ga qo'ying.

## 2. `.env` o'zgaruvchilari

| O'zgaruvchi | Majburiy | Izoh |
|---|---|---|
| `DATABASE_URL` | ✅ | Ilova uchun **pooled** ulanish (Neon: host'da `-pooler`) |
| `DIRECT_URL` | production'da ✅ | Migratsiyalar uchun **to'g'ridan-to'g'ri** ulanish (lokal Postgres'da shart emas) |
| `AUTH_SECRET` | ✅ | `npx auth secret` bilan yarating |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | ixtiyoriy | Bo'lmasa "Google orqali kirish" tugmasi ko'rinmaydi |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | seed uchun | Birinchi admin (parol kamida 8 belgi) |

Google OAuth redirect URI: `https://SIZNING-DOMEN/api/auth/callback/google`
(lokal: `http://localhost:3000/api/auth/callback/google`).

## 3. Migratsiyalar

Bazadagi har qanday o'zgarish faqat migratsiya orqali:

```bash
# schema.prisma ni o'zgartirgandan keyin (dev):
npm run db:migrate -- --name qisqa_nom
# production / Vercel:
npm run db:deploy
```

## 4. Birinchi adminni yaratish

**A usul — seed:** `.env` ga `SEED_ADMIN_EMAIL` va `SEED_ADMIN_PASSWORD` yozing, so'ng `npx prisma db seed`.
Foydalanuvchi mavjud bo'lsa, faqat roli ADMIN qilinadi (parol o'zgarmaydi).

**B usul — mavjud foydalanuvchini ko'tarish** (masalan, Google orqali kirgan rahbar):

```bash
npm run make-admin -- rahbar@gmail.com
```

## 5. Katalog va narxlar

- Boshlang'ich katalog: `prisma/catalog-data.ts` (rahbar bergan qoldiq ro'yxati + khalidmetall.uz bo'limlari).
  Seed faqat bo'sh bazada ishlaydi. Yetishmayotgan mahsulotlarni qo'shish: `SEED_FORCE=1 npx prisma db seed`
  (mavjud mahsulotlar va narxlar o'zgarmaydi).
- Narx 0 bo'lgan mahsulot kalkulyatorda "kelishiladi" deb ko'rinadi va summaga qo'shilmaydi.
- Ochiq katalog serverda keshlanadi (`lib/catalog.ts`, tag: `catalog`); admin o'zgartirganda kesh yangilanadi.

).
  Zavoddan dollarda olinadigan mahsulotlarga `# Khalid Metall — narx kalkulyatori (PWA)

Metall mahsulotlari narxini tezkor hisoblash, Excel'ga chiqarish va katalogni boshqarish tizimi.
**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind 4 + shadcn/ui · Prisma 7 + PostgreSQL · Auth.js v5 · Zod.

## 1. Ishga tushirish (lokal)

```bash
npm install            # prisma generate avtomatik ishlaydi
cp .env.example .env   # va qiymatlarni to'ldiring (pastga qarang)
npx prisma migrate deploy
npx prisma db seed     # birinchi admin + katalog (11 bo'lim, 151 mahsulot, narxlar 0)
npm run dev            # http://localhost:3000
```

Lokal baza yo'q bo'lsa: `npx prisma dev -n khalid -d` buyrug'i Postgres'ni lokal ishga tushiradi va
ulanish manzilini chiqaradi. Shu manzilni `.env` dagi `DATABASE_URL` ga qo'ying.

## 2. `.env` o'zgaruvchilari

| O'zgaruvchi | Majburiy | Izoh |
|---|---|---|
| `DATABASE_URL` | ✅ | Ilova uchun **pooled** ulanish (Neon: host'da `-pooler`) |
| `DIRECT_URL` | production'da ✅ | Migratsiyalar uchun **to'g'ridan-to'g'ri** ulanish (lokal Postgres'da shart emas) |
| `AUTH_SECRET` | ✅ | `npx auth secret` bilan yarating |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | ixtiyoriy | Bo'lmasa "Google orqali kirish" tugmasi ko'rinmaydi |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | seed uchun | Birinchi admin (parol kamida 8 belgi) |

Google OAuth redirect URI: `https://SIZNING-DOMEN/api/auth/callback/google`
(lokal: `http://localhost:3000/api/auth/callback/google`).

## 3. Migratsiyalar

Bazadagi har qanday o'zgarish faqat migratsiya orqali:

```bash
# schema.prisma ni o'zgartirgandan keyin (dev):
npm run db:migrate -- --name qisqa_nom
# production / Vercel:
npm run db:deploy
```

## 4. Birinchi adminni yaratish

**A usul — seed:** `.env` ga `SEED_ADMIN_EMAIL` va `SEED_ADMIN_PASSWORD` yozing, so'ng `npx prisma db seed`.
Foydalanuvchi mavjud bo'lsa, faqat roli ADMIN qilinadi (parol o'zgarmaydi).

**B usul — mavjud foydalanuvchini ko'tarish** (masalan, Google orqali kirgan rahbar):

```bash
npm run make-admin -- rahbar@gmail.com
```

## 5. Katalog va narxlar

- Boshlang'ich katalog: `prisma/catalog-data.ts` (rahbar bergan qoldiq ro'yxati + khalidmetall.uz bo'limlari).
  Seed faqat bo'sh bazada ishlaydi. Yetishmayotgan mahsulotlarni qo'shish: `SEED_FORCE=1 npx prisma db seed`
  (mavjud mahsulotlar va narxlar o'zgarmaydi).
- Narx 0 bo'lgan mahsulot kalkulyatorda "kelishiladi" deb ko'rinadi va summaga qo'shilmaydi.
- Ochiq katalog serverda keshlanadi (`lib/catalog.ts`, tag: `catalog`); admin o'zgartirganda kesh yangilanadi.

 ni tanlang.
- Ikkinchi valyuta **O'zbekiston Markaziy banki (cbu.uz) rasmiy kursi** bo'yicha avtomatik hisoblanadi.
  Kurs serverda 1 soat keshlanadi va `exchange_rates` jadvaliga yoziladi; CBU vaqtincha javob bermasa —
  oxirgi saqlangan kurs ishlatiladi (kalkulyatorda ⚠ belgisi bilan).
- Kalkulyatorda `so'm | # Khalid Metall — narx kalkulyatori (PWA)

Metall mahsulotlari narxini tezkor hisoblash, Excel'ga chiqarish va katalogni boshqarish tizimi.
**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind 4 + shadcn/ui · Prisma 7 + PostgreSQL · Auth.js v5 · Zod.

## 1. Ishga tushirish (lokal)

```bash
npm install            # prisma generate avtomatik ishlaydi
cp .env.example .env   # va qiymatlarni to'ldiring (pastga qarang)
npx prisma migrate deploy
npx prisma db seed     # birinchi admin + katalog (11 bo'lim, 151 mahsulot, narxlar 0)
npm run dev            # http://localhost:3000
```

Lokal baza yo'q bo'lsa: `npx prisma dev -n khalid -d` buyrug'i Postgres'ni lokal ishga tushiradi va
ulanish manzilini chiqaradi. Shu manzilni `.env` dagi `DATABASE_URL` ga qo'ying.

## 2. `.env` o'zgaruvchilari

| O'zgaruvchi | Majburiy | Izoh |
|---|---|---|
| `DATABASE_URL` | ✅ | Ilova uchun **pooled** ulanish (Neon: host'da `-pooler`) |
| `DIRECT_URL` | production'da ✅ | Migratsiyalar uchun **to'g'ridan-to'g'ri** ulanish (lokal Postgres'da shart emas) |
| `AUTH_SECRET` | ✅ | `npx auth secret` bilan yarating |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | ixtiyoriy | Bo'lmasa "Google orqali kirish" tugmasi ko'rinmaydi |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | seed uchun | Birinchi admin (parol kamida 8 belgi) |

Google OAuth redirect URI: `https://SIZNING-DOMEN/api/auth/callback/google`
(lokal: `http://localhost:3000/api/auth/callback/google`).

## 3. Migratsiyalar

Bazadagi har qanday o'zgarish faqat migratsiya orqali:

```bash
# schema.prisma ni o'zgartirgandan keyin (dev):
npm run db:migrate -- --name qisqa_nom
# production / Vercel:
npm run db:deploy
```

## 4. Birinchi adminni yaratish

**A usul — seed:** `.env` ga `SEED_ADMIN_EMAIL` va `SEED_ADMIN_PASSWORD` yozing, so'ng `npx prisma db seed`.
Foydalanuvchi mavjud bo'lsa, faqat roli ADMIN qilinadi (parol o'zgarmaydi).

**B usul — mavjud foydalanuvchini ko'tarish** (masalan, Google orqali kirgan rahbar):

```bash
npm run make-admin -- rahbar@gmail.com
```

## 5. Katalog va narxlar

- Boshlang'ich katalog: `prisma/catalog-data.ts` (rahbar bergan qoldiq ro'yxati + khalidmetall.uz bo'limlari).
  Seed faqat bo'sh bazada ishlaydi. Yetishmayotgan mahsulotlarni qo'shish: `SEED_FORCE=1 npx prisma db seed`
  (mavjud mahsulotlar va narxlar o'zgarmaydi).
- Narx 0 bo'lgan mahsulot kalkulyatorda "kelishiladi" deb ko'rinadi va summaga qo'shilmaydi.
- Ochiq katalog serverda keshlanadi (`lib/catalog.ts`, tag: `catalog`); admin o'zgartirganda kesh yangilanadi.

 almashtirgichi bor; jami summa doim ikkala valyutada ko'rinadi.
- **Excel**: narx va summa ikkala valyutada + MB kursi alohida katakda (I4). Summa asl valyutada hisoblanadi,
  ikkinchisi kurs orqali — Excel'dagi natija ilovadagi bilan tiyinigacha bir xil.
- Saqlangan hisob-kitob **o'sha kungi kurs** bilan saqlanadi va keyin o'zgarmaydi.

### Narxni joyida o'zgartirish (mijozga qarab)
- Admin → Foydalanuvchilar → **"Narxni o'zgartirishga ruxsat berish"**. Admin'da bu huquq doim bor.
- Ruxsati borlar kalkulyatorda narx katagiga mijoz uchun narx yozadi (so'm yoki $ da); o'zgartirilgan narx
  sariq rangda va `*` bilan belgilanadi, ↺ — asl narxga qaytarish.
- Saqlashda **server huquqni qayta tekshiradi**: ruxsati yo'q foydalanuvchi yuborgan narx e'tiborsiz qoldiriladi.
  Hisobda asl katalog narxi ham saqlanadi (nazorat uchun), Excel'da `*` va izoh chiqadi.

## 6. Ro'yxatdan o'tish va tasdiqlash

- Har kim `/register` orqali (yoki Google bilan) ariza qoldira oladi, lekin **admin tasdiqlamaguncha kira olmaydi**.
- Yangi foydalanuvchi sukut bo'yicha `isActive = false`, `approvedAt = null` ("kutmoqda").
- Admin: **Boshqaruv → "Tasdiqlash kutmoqda"** kartasi → **Tasdiqlash** yoki **Rad etish** (hisob o'chiriladi).
- Bloklangan (avval tasdiqlangan) va tasdiqlanmagan hisoblar kirish sahifasida turli xabar ko'radi.
- **Parolni unutdi:** Admin → Foydalanuvchilar → **Yangi parol** (tasodifiy yaratish + nusxalash) → foydalanuvchiga telefon orqali ayting.
- Foydalanuvchi o'z parolini **Kabinet → Parolni o'zgartirish** bo'limida o'zgartiradi (joriy parol talab qilinadi).
- Admin o'chirishi: Foydalanuvchilar → **O'chirish** (uning hisob-kitoblari ham o'chadi; tarix kerak bo'lsa — bloklang).

## 6.1. Shaxsiy kabinet (`/cabinet`)

- Kalkulyatordagi hisob oynasida **«Saqlash»** → hisob-kitob `KM-000001` raqami bilan saqlanadi.
  Klient faqat mahsulot ID va miqdorni yuboradi; **narx, nom va summa serverda bazadan** olinadi.
- Saqlangan narxlar "snapshot" — keyin katalog narxi o'zgarsa ham eski hisob o'zgarmaydi.
- `/cabinet/calculations`: qidiruv (raqam/mijoz), holat filtri, sahifalash.
- Tafsilot: holat (Qoralama → Yuborilgan → Tasdiqlangan / Bekor), mijoz ma'lumoti va izoh,
  Excel (UZ/RU), «Kalkulyatorda ochish», o'chirish. Foydalanuvchi faqat o'z hisob-kitoblarini ko'radi
  (boshqasining havolasi → 404); ADMIN hammasini ko'ra oladi.

## 7. Admin panel (`/admin`, faqat ADMIN)

| Bo'lim | Imkoniyatlar |
|---|---|
| Boshqaruv | Statistika (mahsulotlar, **narxsizlar**, foydalanuvchilar, hisoblar), so'nggi harakatlar |
| Mahsulotlar | Qidiruv, bo'lim/narxsiz filtri; **narx va qoldiqni jadvalda tezkor tahrirlash** (Enter); mavjudlik tugmasi; yaratish/tahrirlash/o'chirish |
| Bo'limlar | Qo'shish (slug avtomatik), tahrirlash, yashirish; faqat bo'sh bo'limni o'chirish mumkin |
| Foydalanuvchilar | Rol berish/olish, bloklash; o'zini o'zgartirib bo'lmaydi, oxirgi admin saqlanadi |
| Hisob-kitoblar | Barcha foydalanuvchilarning hisoblari, qidiruv va holat filtri |
| Audit | Kim, qachon, nimani o'zgartirgani (oldingi va yangi qiymat bilan) |

Narx yoki katalog o'zgarganda `updateTag("catalog")` chaqiriladi — kalkulyator **darhol** yangilanadi.

## 8. Xavfsizlik qanday qurilgan

- `proxy.ts` — faqat "tizimga kirganmi?" tekshiradi (`/cabinet`, `/admin`).
- `lib/dal.ts` → `requireUser()` / `requireAdmin()` — **rol va bloklash har so'rovda bazadan** tekshiriladi.
  Admin rolni o'zgartirsa yoki foydalanuvchini bloklasa, qayta kirishsiz darhol kuchga kiradi.
- Har bir Server Action: **Zod → huquq → baza** tartibida.
- Admin action'lari interfeysdan tashqari to'g'ridan-to'g'ri chaqirilsa ham `forbidden` qaytaradi (rol bazadan tekshiriladi).
- Parollar bcrypt (12 raund) bilan xeshlanadi; kirishlar va o'zgarishlar `audit_logs` ga yoziladi.

## 9. Foydali buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript tekshiruvi |
| `npm run db:studio` | Bazani brauzerda ko'rish |
| `npm run icons` | `public/icons/icon.svg` dan PWA ikonkalarini qayta yaratish |

## 10. Vercel'ga deploy (Neon bazasi bilan)

Taxminan 15 daqiqa. Hisob ochish, kirish va maxfiy qiymatlar — sizning qo'lingizda.
Kod: https://github.com/huvaydocoder-uz/KHALID-PRODUCTS

### 10.1. Vercel'ga kirish va loyihani import qilish
1. https://vercel.com/signup → **Continue with GitHub** (`huvaydocoder-uz` akkaunti).
2. **Add New… → Project** → `KHALID-PRODUCTS` → **Import**.
   Framework: **Next.js** (avtomatik). Root Directory: `./`. Hali **Deploy bosmang**.

### 10.2. O'zgaruvchilar (Environment Variables)
Import sahifasidagi **Environment Variables** bo'limida qo'shing:

| Nomi | Qiymati |
|---|---|
| `AUTH_SECRET` | Tasodifiy 32+ belgi: `npx auth secret` yoki `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `SEED_ADMIN_EMAIL` | Birinchi admin emaili, masalan `admin@khalidmetall.uz` |
| `SEED_ADMIN_PASSWORD` | Kuchli parol (kamida 8 belgi) — birinchi kirish uchun |

So'ng **Deploy**. Birinchi build **xato beradi** (baza hali yo'q) — bu normal, keyingi qadamda ulaymiz.

### 10.3. Neon bazasini bir tugma bilan ulash
1. Vercel → loyiha → **Storage** → **Create Database** → **Neon** → **Continue**.
2. Region: **Frankfurt (eu-central-1)** (server ham Frankfurt'da — `vercel.json` → `fra1`).
   Plan: **Free**. → **Create** → loyihaga **Connect** (Production, Preview, Development).
3. Vercel o'zi `DATABASE_URL` (pooled) va `DATABASE_URL_UNPOOLED` (migratsiya uchun) qo'shadi.

### 10.4. Qayta deploy
**Deployments** → oxirgi deploy → **⋯ → Redeploy**. `npm run vercel-build` quyidagilarni bajaradi:
1. `prisma migrate deploy` — jadvallar yaratiladi (keyingi deploylarda faqat yangi migratsiyalar);
2. `prisma db seed` — **faqat birinchi marta**: admin (bazada faol admin bo'lmasa) va katalog
   (bazada bo'lim bo'lmasa: 11 bo'lim, 151 mahsulot, narxlar 0). Keyingi deploylarda hech narsaga tegmaydi;
3. `next build`.

Tayyor: `https://<loyiha>.vercel.app` → `SEED_ADMIN_EMAIL` bilan kiring → `/admin` → narxlarni kiriting.
Muvaffaqiyatli kirgach, Vercel'dan **`SEED_ADMIN_PASSWORD` ni o'chirib qo'ying** (endi kerak emas).

### 10.5. O'z domeningiz (`app.khalidmetall.uz`)
Asosiy sayt `khalidmetall.uz` o'z joyida qoladi, ilova subdomenda ishlaydi:
1. Vercel → Project → **Settings → Domains** → `app.khalidmetall.uz` qo'shing.
2. Domen provayderingiz (DNS) panelida: **CNAME** `app` → `cname.vercel-dns.com`
3. 5–30 daqiqada SSL (https) avtomatik ulanadi. PWA o'rnatish faqat https'da ishlaydi — Vercel buni beradi.

### 10.6. Google orqali kirish (ixtiyoriy)
1. https://console.cloud.google.com → yangi loyiha → **APIs & Services → OAuth consent screen**
   (External, ilova nomi "Khalid Metall", email).
2. **Credentials → Create credentials → OAuth client ID → Web application**:
   - Authorized JavaScript origins: `https://app.khalidmetall.uz`
   - Authorized redirect URIs: `https://app.khalidmetall.uz/api/auth/callback/google`
     (va kerak bo'lsa `https://<loyiha>.vercel.app/api/auth/callback/google`)
3. Client ID / Secret → Vercel'da `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` → **Redeploy**.

### 10.7. Keyingi yangilanishlar
- Kodni o'zgartirib `git push` qilsangiz — Vercel avtomatik qayta deploy qiladi.
- Bazaga yangi ustun/jadval: `npm run db:migrate -- --name nima_ozgardi` (lokal) → commit → push.
  Production'da migratsiya deploy paytida o'zi qo'llanadi.
- Rahbar Google orqali kirgan bo'lsa, uni admin qilish: `.env` da Neon manzillari bilan
  `npm run make-admin -- rahbar@gmail.com`.

### 10.8. Tekshiruv ro'yxati (deploy'dan keyin)
- [ ] Bosh sahifa ochiladi, katalog ko'rinadi, UZ/RU va tungi mavzu ishlaydi
- [ ] Admin bilan kirish → `/admin` → bitta narx kiritish → kalkulyatorda darhol ko'rinadi
- [ ] Excel yuklab olinadi
- [ ] Telefonda: brauzer menyusi → **"Bosh ekranga qo'shish"** (Android: Chrome; iPhone: Safari → Ulashish)
- [ ] Oddiy foydalanuvchi `/admin` ga kira olmaydi
