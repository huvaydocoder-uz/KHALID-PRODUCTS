// public/icons/icon.svg dan PWA uchun PNG ikonkalar yaratadi.
// Asl logotip kelganda: icon.svg ni almashtiring va `node scripts/generate-icons.mjs` ni ishga tushiring.
import sharp from "sharp";
const src = "public/icons/icon.svg";
const sizes = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
];
for (const [name, size] of sizes) {
  await sharp(src, { density: 384 }).resize(size, size).png().toFile(`public/icons/${name}`);
  console.log("✓", name);
}
