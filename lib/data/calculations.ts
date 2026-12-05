import "server-only";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/dal";
import type { Prisma } from "@/lib/generated/prisma/client";

// Hisob-kitoblarni o'qish. Har bir funksiya foydalanuvchini parametr sifatida oladi
// va so'rovni shu foydalanuvchi bilan cheklaydi — boshqa odamning ma'lumoti hech qachon qaytmaydi.

export const PAGE_SIZE = 20;
export type CalcStatus = "DRAFT" | "SENT" | "CONFIRMED" | "CANCELLED";

export type CalculationRow = {
  id: string;
  number: number;
  customerName: string | null;
  customerPhone: string | null;
  status: CalcStatus;
  total: number;
  itemsCount: number;
  createdAt: Date;
};

const rowSelect = {
  id: true,
  number: true,
  customerName: true,
  customerPhone: true,
  status: true,
  total: true,
  createdAt: true,
  _count: { select: { items: true } },
} satisfies Prisma.CalculationSelect;

type RawRow = Prisma.CalculationGetPayload<{ select: typeof rowSelect }>;
const toRow = (c: RawRow): CalculationRow => ({
  id: c.id,
  number: c.number,
  customerName: c.customerName,
  customerPhone: c.customerPhone,
  status: c.status,
  total: Number(c.total),
  itemsCount: c._count.items,
  createdAt: c.createdAt,
});

export async function getMyCalculations(
  user: CurrentUser,
  { q, status, page = 1 }: { q?: string; status?: CalcStatus; page?: number }
) {
  const where: Prisma.CalculationWhereInput = { userId: user.id };
  if (status) where.status = status;
  if (q) {
    const digits = q.replace(/\D/g, "");
    where.OR = [
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q } },
      ...(digits && digits.length <= 9 ? [{ number: Number(digits) }] : []),
    ];
  }
  const [total, rows] = await Promise.all([
    db.calculation.count({ where }),
    db.calculation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: rowSelect,
    }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), rows: rows.map(toRow) };
}

export async function getMyStats(user: CurrentUser) {
  const [byStatus, recent] = await Promise.all([
    db.calculation.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: { _all: true },
      _sum: { total: true },
    }),
    db.calculation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: rowSelect,
    }),
  ]);
  const count = (s: CalcStatus) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  return {
    total: byStatus.reduce((n, b) => n + b._count._all, 0),
    drafts: count("DRAFT"),
    confirmed: count("CONFIRMED"),
    confirmedSum: Number(byStatus.find((b) => b.status === "CONFIRMED")?._sum.total ?? 0),
    recent: recent.map(toRow),
  };
}

/** Bitta hisob-kitob: egasi yoki ADMIN uchun. Aks holda 404 (mavjudligini ham oshkor qilmaymiz). */
export async function getCalculationOr404(id: string, user: CurrentUser) {
  const calc = await db.calculation.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      user: { select: { name: true, email: true } },
    },
  });
  if (!calc || (calc.userId !== user.id && user.role !== "ADMIN")) notFound();

  return {
    id: calc.id,
    number: calc.number,
    status: calc.status as CalcStatus,
    customerName: calc.customerName,
    customerPhone: calc.customerPhone,
    note: calc.note,
    locale: calc.locale,
    total: Number(calc.total),
    totalUsd: calc.totalUsd === null ? null : Number(calc.totalUsd),
    usdRate: calc.usdRate === null ? null : Number(calc.usdRate),
    rateDate: calc.rateDate ? calc.rateDate.toISOString().slice(0, 10) : null,
    createdAt: calc.createdAt,
    updatedAt: calc.updatedAt,
    owner: calc.user,
    isOwner: calc.userId === user.id,
    items: calc.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      nameUz: i.nameUz,
      nameRu: i.nameRu,
      size: i.size,
      unit: i.unit,
      unitPrice: Number(i.unitPrice),
      quantity: Number(i.quantity),
      lineTotal: Number(i.lineTotal),
      unitPriceUsd: i.unitPriceUsd === null ? null : Number(i.unitPriceUsd),
      lineTotalUsd: i.lineTotalUsd === null ? null : Number(i.lineTotalUsd),
      priceOverridden: i.priceOverridden,
      basePrice: i.basePrice === null ? null : Number(i.basePrice),
      priceCurrency: i.priceCurrency,
    })),
  };
}

export type CalculationDetail = Awaited<ReturnType<typeof getCalculationOr404>>;
