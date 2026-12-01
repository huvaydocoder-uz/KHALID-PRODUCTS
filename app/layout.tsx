import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import { PREFS_SCRIPT } from "@/lib/preferences";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Kirill (ruscha) va lotin-ext (o‘, g‘) harflari uchun
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://khalidmetall.uz"),
  title: {
    default: "Khalid Metall — metall mahsulotlar narx kalkulyatori",
    template: "%s · Khalid Metall",
  },
  description:
    "Buxorodagi Khalid Metall: profil va dumaloq trubalar, ugolok, armatura, sim, list. Narxni tezkor hisoblash va Excel'ga yuklab olish.",
  applicationName: "Khalid Metall",
  appleWebApp: { capable: true, title: "Khalid Metall", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/favicon-96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${inter.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Mavzu va shrift o'lchami birinchi chizilishdan oldin qo'yiladi */}
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Toaster richColors position="top-center" />
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
