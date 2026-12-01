// Brauzerda saqlanadigan sozlamalar (mavzu, shrift). Server ham, client ham ishlatadi.
export const THEME_KEY = "km_theme"; // "light" | "dark"
export const FONT_KEY = "km_font_scale"; // 0.85 … 1.3
export const FONT_STEPS = [0.85, 0.925, 1, 1.1, 1.2, 1.3] as const;

/**
 * <head> ichidagi inline skript: sahifa chizilishidan OLDIN mavzu va shrift o'lchamini qo'yadi,
 * shunda "miltillash" (oq ekran → qora ekran) bo'lmaydi.
 */
export const PREFS_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_KEY}");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")d.classList.add("dark");d.style.colorScheme=t;var f=parseFloat(localStorage.getItem("${FONT_KEY}")||"1");if(f>=0.85&&f<=1.3)d.style.setProperty("--km-font-scale",String(f))}catch(e){}})()`;
