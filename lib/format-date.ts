// Sanalar har doim Toshkent vaqtida ko'rsatiladi (server Vercel'da UTC'da ishlaydi).
const TZ = "Asia/Tashkent";

export function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, dateStyle: "short", timeStyle: "short" }).format(d);
}

export function formatDate(d: Date): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, dateStyle: "short" }).format(d);
}
