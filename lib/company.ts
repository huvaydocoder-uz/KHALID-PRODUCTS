// Kompaniya ma'lumotlari (khalidmetall.uz saytidan). Bitta joyda — header, footer, Excel, kontaktlar.
export const COMPANY = {
  name: "Khalid Metall",
  legalName: "\"KHALID METALL TRADE\" MChJ",
  site: "https://khalidmetall.uz",
  phones: ["+998 90 645-72-71", "+998 99 645-72-71", "+998 95 645-72-71"],
  mapUrl: "https://maps.app.goo.gl/GLQa9GARmyvee7ap9",
  telegram: "https://t.me/khalidmetall_uz",
  telegramDirect: "https://t.me/+998906457271",
  instagram: "https://www.instagram.com/khalidmetall_uz/",
  youtube: "https://www.youtube.com/@khalidmetall_uz",
} as const;

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
