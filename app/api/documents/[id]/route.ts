import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = await params;
    if (!OBJECT_ID.test(id)) {
      return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
    }

    const { numero, data } = await request.json();
    if (!data) {
      return NextResponse.json({ error: "Les données sont obligatoires." }, { status: 400 });
    }

    const organizationId = (session.user as any).organizationId;
    const existing = await prisma.document.findFirst({
      where: { id, organizationId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
    }

    const document = await prisma.document.update({
      where: { id },
      data: { numero, data },
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATED",
        documentId: document.id,
        userId: session.user.id!,
      },
    });

    return NextResponse.json({ document });
  } catch (error) {
    console.error("[DOCUMENT_PUT]", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du document." },
      { status: 500 }
    );
  }
}
