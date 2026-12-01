// Boshlang'ich katalog. Narxlar ataylab 0 — admin panelda kiritiladi.
// Manbalar: rahbar bergan qoldiq ro'yxati + khalidmetall.uz dagi bo'limlar
// (saytda o'lchamlar yo'q, shuning uchun qo'shimcha bo'limlarga keng tarqalgan GOST o'lchamlari qo'yildi).

type Unit = "METR" | "DONA" | "KG" | "TONNA" | "LIST" | "PACHKA" | "M2" | "KOMPLEKT";

export type SeedCategory = {
  slug: string;
  nameUz: string;
  nameRu: string;
  icon: string;
  products: SeedProduct[];
};

export type SeedProduct = {
  nameUz: string;
  nameRu: string;
  size: string | null;
  unit: Unit;
  stock: number | null;
  note: string | null;
};

const fmt = (n: number) => String(n);

// ── Dumaloq trubalar: [diametr, devor qalinligi, qoldiq (m), izoh?]
const ROUND: [number, number, number | null, string?][] = [
  [15, 1.5, 604], [20, 1.6, 868], [20, 2, 0], [25, 1.5, 1160], [25, 1.7, 840], [25, 2, 479],
  [32, 2.1, 940], [32, 2.9, 590], [40, 1.65, 812.5], [40, 2, 780], [40, 2.6, 75], [40, 2.8, 0],
  [57, 1.65, 481], [57, 1.7, 400], [57, 2.5, 583], [57, 2.8, 140], [57, 3, 36],
  [76, 2.1, 588], [76, 3, 62], [89, 2, 0], [102, 3, 0, "Samet"],
];

// ── Profil trubalar: "AxB" → [qalinlik, qoldiq (m), izoh?][]
const PROFILE: Record<string, [number, number | null, string?][]> = {
  "20×20": [[1.2, 1674], [1.5, 1640], [1.7, 2147]],
  "25×25": [[1.5, 979]],
  "30×20": [[0.8, 1540], [1.2, 3183], [1.5, 688], [1.7, 752], [1.85, 87]],
  "40×20": [[1.35, 1968], [1.5, 0], [1.65, 415], [1.7, 170], [2, 360]],
  "40×25": [[1.35, 828], [1.5, 1548], [1.7, 870], [2, 750]],
  "40×40": [[1.35, 0], [1.5, 1000], [1.7, 65], [1.85, 0], [1.95, 0], [2, 11], [2.5, 1896]],
  "50×25": [[1.7, 600]],
  "50×30": [[1.5, 520], [1.7, 1207]],
  "50×50": [[1.65, 7], [2, null], [2.1, 0]],
  "60×30": [[1.7, 780]],
  "60×40": [[1.5, 810], [1.55, 70], [1.65, 277], [1.7, 500], [1.85, 360], [2, 688], [3, 0]],
  "60×60": [[1.65, 126], [1.7, 550], [2.1, 370], [3, 195]],
  "80×40": [[1.55, 69], [1.7, 0], [1.85, 598], [2, 187], [2.5, 246], [3, 3, "Samet"]],
  "80×60": [[2.8, 176], [2.9, 0]],
  "80×80": [[1.7, 337], [2, 420], [2.1, 139], [2.4, 232], [2.5, 20]],
  "100×50": [[1.7, 5], [2, 279], [2.5, 662]],
  "100×100": [[2, 40], [2.5, 230], [3, 60]],
  "120×80": [[2, 244], [2.5, 272]],
};

// ── Ugoloklar: [tomon, qalinlik, qoldiq (m), izoh?]
const ANGLE: [number, number, number | null, string?][] = [
  [30, 2, null], [40, 2, 32], [40, 3, 2270.4], [50, 2, 133], [50, 3, null, "1,5 pachka"], [63, 4, 100],
];

const REBAR = [8, 10, 12, 14, 16, 18, 20, 22, 25, 28];
const WIRE = [1.2, 2, 3, 5.5, 6, 8];
const CHANNEL = [8, 10, 12, 14, 16, 18, 20];
const SHEET_BLACK = [0.5, 0.7, 1, 1.5, 2, 3, 4, 5, 6, 8, 10];
const SHEET_ZINC = [0.35, 0.4, 0.45, 0.5];
const PROFNASTIL = ["S-8", "S-10", "S-21", "NS-35", "H-60"];
const COIL_ZINC = [0.35, 0.4, 0.45, 0.5];
const COIL_POLY = [0.4, 0.45, 0.5];

const p = (nameUz: string, nameRu: string, size: string | null, unit: Unit, stock: number | null = null, note: string | null = null): SeedProduct => ({
  nameUz, nameRu, size, unit, stock, note,
});

export const CATALOG: SeedCategory[] = [
  {
    slug: "dumaloq-truba",
    nameUz: "Dumaloq trubalar",
    nameRu: "Круглые трубы",
    icon: "circle",
    products: ROUND.map(([d, t, s, n]) => p("Dumaloq truba", "Труба круглая", `Ø${d}×${fmt(t)}`, "METR", s, n ?? null)),
  },
  {
    slug: "profil-truba",
    nameUz: "Profil trubalar",
    nameRu: "Профильные трубы",
    icon: "square",
    products: Object.entries(PROFILE).flatMap(([ab, rows]) =>
      rows.map(([t, s, n]) => p("Profil truba", "Труба профильная", `${ab}×${fmt(t)}`, "METR", s, n ?? null))
    ),
  },
  {
    slug: "ugolok",
    nameUz: "Ugoloklar",
    nameRu: "Уголки",
    icon: "corner-down-right",
    products: ANGLE.map(([a, t, s, n]) => p("Ugolok", "Уголок", `${a}×${a}×${fmt(t)}`, "METR", s, n ?? null)),
  },
  {
    slug: "armatura",
    nameUz: "Armatura",
    nameRu: "Арматура",
    icon: "grip-vertical",
    products: REBAR.map((d) => p("Armatura", "Арматура", `Ø${d}`, "TONNA")),
  },
  {
    slug: "sim",
    nameUz: "Simlar (katanka)",
    nameRu: "Проволока (катанка)",
    icon: "cable",
    products: WIRE.map((d) => p(d >= 5.5 ? "Katanka" : "Sim", d >= 5.5 ? "Катанка" : "Проволока", `Ø${fmt(d)}`, "KG")),
  },
  {
    slug: "shveller",
    nameUz: "Shvellerlar",
    nameRu: "Швеллеры",
    icon: "columns-2",
    products: CHANNEL.map((n) => p("Shveller", "Швеллер", `№${n}`, "METR")),
  },
  {
    slug: "metall-list",
    nameUz: "Metall listlar va profnastil",
    nameRu: "Листы и профнастил",
    icon: "layers",
    products: [
      ...SHEET_BLACK.map((t) => p("Qora list", "Лист горячекатаный", `${fmt(t)} mm, 1250×2500`, "LIST")),
      ...SHEET_ZINC.map((t) => p("Ruxlangan list", "Лист оцинкованный", `${fmt(t)} mm, 1250×2500`, "LIST")),
      ...PROFNASTIL.map((m) => p("Profnastil", "Профнастил", m, "M2")),
    ],
  },
  {
    slug: "rulon",
    nameUz: "Rulon po'lat",
    nameRu: "Рулонная сталь",
    icon: "disc",
    products: [
      ...COIL_ZINC.map((t) => p("Ruxlangan rulon", "Рулон оцинкованный", `${fmt(t)} mm`, "TONNA")),
      ...COIL_POLY.map((t) => p("Polimer qoplamali rulon", "Рулон с полимерным покрытием", `${fmt(t)} mm`, "TONNA")),
    ],
  },
  {
    slug: "aqlli-kotyol",
    nameUz: "Aqlli kotyollar",
    nameRu: "Умные котлы",
    icon: "flame",
    products: [15, 25, 35, 50, 100].map((kw) =>
      p("Aqlli kotyol (avtomatik ko'mir)", "Умный котёл (автоподача угля)", `${kw} kVt`, "DONA", null, "Namuna — tahrirlang")
    ),
  },
  {
    slug: "lesa",
    nameUz: "Lesalar",
    nameRu: "Леса",
    icon: "construction",
    products: [
      p("Ramali lesa", "Леса рамные", "Seksiya 1,5×2 m", "KOMPLEKT", null, "O'lchamingizga"),
      p("Ramali lesa", "Леса рамные", "Seksiya 1×2 m", "KOMPLEKT", null, "O'lchamingizga"),
    ],
  },
  {
    slug: "opalubka",
    nameUz: "Opalubkalar",
    nameRu: "Опалубка",
    icon: "box",
    products: [
      p("Devor opalubkasi", "Опалубка стеновая", null, "M2", null, "O'lchamingizga"),
      p("Ustun opalubkasi", "Опалубка колонн", null, "M2", null, "O'lchamingizga"),
      p("Poydevor opalubkasi", "Опалубка фундамента", null, "M2", null, "O'lchamingizga"),
    ],
  },
];
