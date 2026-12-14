import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createItemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  quantity: z.string().trim().min(1).max(50),
  category: z.string().trim().min(1).max(50),
  status: z.enum(["GOOD", "LOW", "EXPIRING"]).default("GOOD"),
  expiresAt: z.string().datetime().optional(),
});

export async function GET() {
  try {
    const items = await prisma.pantryItem.findMany({
      include: { category: true },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json(
      { error: "Database unavailable. Set DATABASE_URL and run the database migrations." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = createItemSchema.parse(await request.json());
    const category = await prisma.category.upsert({
      where: { name: body.category },
      update: {},
      create: { name: body.category },
    });

    const item = await prisma.pantryItem.create({
      data: {
        name: body.name,
        quantity: body.quantity,
        status: body.status,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        categoryId: category.id,
      },
      include: { category: true },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Database unavailable. Set DATABASE_URL and run the database migrations." },
      { status: 503 },
    );
  }
}
