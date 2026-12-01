// KHALID logotipidan barcha brend fayllarini yaratadi.
// Manba: public/brand/logo-source.png (640×640, qora fonda kumush logotip).
// Logotip almashsa: yangi rasmni shu nom bilan qo'ying va `npm run icons` ni ishga tushiring.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "public/brand/logo-source.png";
await mkdir("public/icons", { recursive: true });

// 1) Logotip chegaralarini avtomatik topamiz (fondan yorqin piksellar)
const { data, info } = await sharp(SRC).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, TH = 110;
let x0 = W, x1 = 0, y0 = H, y1 = 0;
for (let y = 0; y < H; y++) {
  let count = 0;
  for (let x = 0; x < W; x++) if (data[y * W + x] > TH) count++;
  if (count <= 3) continue; // fondagi yakka yorug' nuqtalarni e'tiborsiz qoldiramiz
  y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  for (let x = 0; x < W; x++) if (data[y * W + x] > TH) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
}
const cx = Math.round((x0 + x1) / 2), cy = Math.round((y0 + y1) / 2);
const logoW = x1 - x0, logoH = y1 - y0;

// Belgi (mark) va yozuv orasidagi bo'shliqni topamiz → faqat belgi (favicon uchun)
let markRight = x1;
for (let x = x0 + 10, run = 0; x < x1; x++) {
  let any = false;
  for (let y = y0; y <= y1; y++) if (data[y * W + x] > TH) { any = true; break; }
  run = any ? 0 : run + 1;
  if (run > 12) { markRight = x - run; break; }
}

// Fon rangi (burchakdan) — splash va manifest uchun
const { data: rgb } = await sharp(SRC).removeAlpha().extract({ left: 0, top: H - 40, width: 40, height: 40 }).raw().toBuffer({ resolveWithObject: true });
let r = 0, g = 0, b = 0;
for (let i = 0; i < rgb.length; i += 3) { r += rgb[i]; g += rgb[i + 1]; b += rgb[i + 2]; }
const n = rgb.length / 3;
const bg = "#" + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");

const clampSquare = (size) => {
  const s = Math.min(size, W, H);
  const left = Math.max(0, Math.min(W - s, cx - Math.round(s / 2)));
  const top = Math.max(0, Math.min(H - s, cy - Math.round(s / 2)));
  return { left, top, width: s, height: s };
};
const square = (size, out, px) => sharp(SRC).extract(clampSquare(size)).resize(px, px).png({ compressionLevel: 9 }).toFile(out);

// 2) Header/footer uchun "metall plastinka": logotip + ozgina fon
const padX = Math.round(logoH * 0.45), padY = Math.round(logoH * 0.35);
await sharp(SRC)
  .extract({ left: Math.max(0, x0 - padX), top: Math.max(0, y0 - padY), width: Math.min(W, logoW + 2 * padX), height: Math.min(H, logoH + 2 * padY) })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/logo.png");

// 3) PWA ikonkalari
const tight = Math.round(logoW * 1.15); // logotip ikonkaning ~87% kengligini egallaydi
await square(tight, "public/icons/icon-192.png", 192);
await square(tight, "public/icons/icon-512.png", 512);
await square(Math.round(logoW * 1.12), "public/icons/apple-touch-icon.png", 180);
// maskable: telefon ikonkani doira/kvadratga kesadi — logotip "xavfsiz zona"da (markaziy 80%) qolishi kerak
const half = Math.hypot(logoW / 2, logoH / 2);
await square(Math.max(Math.ceil(half / 0.36), tight), "public/icons/maskable-512.png", 512); // 0.36 — xavfsiz zonadan ozgina ichkarida

// 4) Favicon: faqat belgi (kichik o'lchamda yozuv o'qilmaydi)
const markW = markRight - x0, markSide = Math.round(Math.max(markW, logoH) * 1.3);
const markBox = {
  left: Math.max(0, Math.round((x0 + markRight) / 2 - markSide / 2)),
  top: Math.max(0, cy - Math.round(markSide / 2)),
  width: markSide,
  height: markSide,
};
for (const px of [32, 48, 96]) {
  await sharp(SRC).extract(markBox).resize(px, px).png({ compressionLevel: 9 }).toFile(`public/icons/favicon-${px}.png`);
}

console.log(JSON.stringify({ logo: { x0, x1, y0, y1, markRight }, background: bg }, null, 0));
console.log("✓ public/brand/logo.png, public/icons/{icon-192,icon-512,maskable-512,apple-touch-icon,favicon-32/48/96}.png");
