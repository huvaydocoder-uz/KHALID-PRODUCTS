import type { MetadataRoute } from "next";

// /manifest.webmanifest manzilida avtomatik beriladi
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Khalid Metall — narx kalkulyatori",
    short_name: "Khalid Metall",
    description:
      "Metall mahsulotlar narxini tezkor hisoblash va Excel'ga chiqarish. Buxoro.",
    lang: "uz",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#121212", // logotip foni bilan bir xil — ochilish ekrani (splash) uzluksiz ko'rinadi
    theme_color: "#121212",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
