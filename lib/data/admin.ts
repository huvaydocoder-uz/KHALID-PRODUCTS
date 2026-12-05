import "server-only";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

// Admin panel uchun o'qish funksiyalari. Har bir sahifa avval requireAdmin() chaqiradi.

export const ADMIN_PAGE_SIZE = 30;

export async function getDashboardStats() {
  const [products, noPrice, categories, users, calcs, confirmed, recent, pendingUsers] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { price: 0 } }),
    db.category.count(),
    db.user.count(),
    db.calculation.count(),
    db.calculation.aggregate({ where: { status: "CONFIRMED" }, _sum: { total: true } }),
    getAuditLogs({ page: 1, take: 10 }),
    db.user.count({ where: { isActive: false, approvedAt: null } }),
  ]);
  return {
    products,
    noPrice,
    categories,
    users,
    calcs,
    confirmedSum: Number(confirmed._sum.total ?? 0),
    pendingUsers,
    recent: recent.rows,
  };
}

// ── Bo'limlar
export async function getAdminCategories() {
  const rows = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { nameUz: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    slug: c.slug,
    nameUz: c.nameUz,
    nameRu: c.nameRu,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productsCount: c._count.products,
  }));
}
export type AdminCategory = Awaited<ReturnType<typeof getAdminCategories>>[number];

// ── Mahsulotlar
export async function getAdminProducts({ q, category, noPrice }: { q?: string; category?: string; noPrice?: boolean }) {
  const where: Prisma.ProductWhereInput = {};
  if (category) where.categoryId = category;
  if (noPrice) where.price = 0;
  if (q) {
    // "40x20" va "40×20" bir xil topilsin
    const variants = [...new Set([q, q.replace(/[xх*]/gi, "×"), q.replace(/,/g, ".")])];
    where.OR = variants.flatMap((v) => [
      { nameUz: { contains: v, mode: "insensitive" as const } },
      { nameRu: { contains: v, mode: "insensitive" as const } },
      { size: { contains: v, mode: "insensitive" as const } },
      { note: { contains: v, mode: "insensitive" as const } },
    ]);
  }
  const rows = await db.product.findMany({
    where,
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { nameUz: "asc" }],
    take: 1000,
    include: { category: { select: { nameUz: true, nameRu: true } } },
  });
  return rows.map((p) => ({
    id: p.id,
    nameUz: p.nameUz,
    nameRu: p.nameRu,
    size: p.size,
    unit: p.unit,
    price: Number(p.price),
    priceCurrency: p.priceCurrency,
    stock: p.stock === null ? null : Number(p.stock),
    note: p.note,
    isAvailable: p.isAvailable,
    categoryUz: p.category.nameUz,
    categoryRu: p.category.nameRu,
  }));
}
export type AdminProduct = Awaited<ReturnType<typeof getAdminProducts>>[number];

export async function getProductOr404(id: string) {
  const p = await db.product.findUnique({ where: { id } });
  if (!p) notFound();
  return {
    id: p.id,
    categoryId: p.categoryId,
    nameUz: p.nameUz,
    nameRu: p.nameRu,
    size: p.size ?? "",
    unit: p.unit,
    price: Number(p.price),
    priceCurrency: p.priceCurrency,
    stock: p.stock === null ? null : Number(p.stock),
    note: p.note ?? "",
    sortOrder: p.sortOrder,
    isAvailable: p.isAvailable,
  };
}
export type ProductFormData = Awaited<ReturnType<typeof getProductOr404>>;

// ── Foydalanuvchilar
export async function getAdminUsers({ q, page = 1, pending = false }: { q?: string; page?: number; pending?: boolean }) {
  const where: Prisma.UserWhereInput = {};
  if (pending) Object.assign(where, { isActive: false, approvedAt: null });
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }
  const [total, rows] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: [{ role: "desc" }, { createdAt: "desc" }], // ADMIN tepada (enum tartibi: USER, ADMIN)
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        approvedAt: true,
        canEditPrices: true,
        createdAt: true,
        passwordHash: true,
        _count: { select: { calculations: true } },
        accounts: { select: { provider: true } },
      },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
    // Parol xeshi hech qachon klientga bormaydi — faqat "qaysi usulda kiradi" belgisi
    rows: rows.map(({ passwordHash, accounts, _count, approvedAt, ...u }) => ({
      ...u,
      // "pending" — tasdiqlash kutmoqda, "blocked" — bloklangan, "active" — faol
      status: (u.isActive ? "active" : approvedAt ? "blocked" : "pending") as "active" | "blocked" | "pending",
      calculations: _count.calculations,
      providers: [...(passwordHash ? ["email"] : []), ...accounts.map((a) => a.provider)],
    })),
  };
}

// ── Barcha hisob-kitoblar
export async function getAllCalculations({ q, status, page = 1 }: { q?: string; status?: Prisma.CalculationWhereInput["status"]; page?: number }) {
  const where: Prisma.CalculationWhereInput = {};
  if (status) where.status = status;
  if (q) {
    const digits = q.replace(/\D/g, "");
    where.OR = [
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q } },
      { user: { email: { contains: q, mode: "insensitive" } } },
      ...(digits && digits.length <= 9 ? [{ number: Number(digits) }] : []),
    ];
  }
  const [total, rows] = await Promise.all([
    db.calculation.count({ where }),
    db.calculation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { user: { select: { name: true, email: true } }, _count: { select: { items: true } } },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
    rows: rows.map((c) => ({
      id: c.id,
      number: c.number,
      customerName: c.customerName,
      customerPhone: c.customerPhone,
      status: c.status,
      total: Number(c.total),
      itemsCount: c._count.items,
      createdAt: c.createdAt,
      userLabel: c.user.name ?? c.user.email,
    })),
  };
}

// ── Audit
export async function getAuditLogs({ entity, page = 1, take = ADMIN_PAGE_SIZE }: { entity?: string; page?: number; take?: number }) {
  const where: Prisma.AuditLogWhereInput = entity ? { entity } : {};
  const [total, rows] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / take)),
    rows: rows.map((a) => ({
      id: a.id,
      action: a.action,
      entity: a.entity,
      entityId: a.entityId,
      meta: a.meta === null ? "" : JSON.stringify(a.meta),
      createdAt: a.createdAt,
      userLabel: a.user ? (a.user.name ?? a.user.email) : "—",
    })),
  };
}
