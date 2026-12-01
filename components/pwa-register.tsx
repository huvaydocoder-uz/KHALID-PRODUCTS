"use client";

import { useEffect } from "react";

/** Service worker'ni faqat production'da ro'yxatdan o'tkazadi. Hech narsa chizmaydi. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((err) => console.error("SW ro'yxatdan o'tmadi:", err));
  }, []);
  return null;
}
