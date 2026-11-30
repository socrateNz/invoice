import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EditorClient, { type SavedDocument } from "./editor-client";
import { redirect } from "next/navigation";
import { getDocumentType } from "@/lib/document-types/registry";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      memberships: {
        include: { organization: true },
        take: 1,
      }
    }
  });

  const organization = user?.memberships[0]?.organization || null;

  // Load the document passed as ?id=… (dashboard "Ouvrir"), scoped to the user's organization.
  const { id } = await searchParams;
  let initialDocument: SavedDocument | null = null;
  if (typeof id === "string" && OBJECT_ID.test(id) && organization) {
    const doc = await prisma.document.findFirst({
      where: { id, organizationId: organization.id },
      select: { id: true, type: true, data: true },
    });
    if (doc && getDocumentType(doc.type)) {
      initialDocument = { id: doc.id, type: doc.type, data: doc.data as Record<string, unknown> };
    }
  }

  return (
    <EditorClient
      key={initialDocument?.id ?? "new"}
      organization={organization}
      initialDocument={initialDocument}
    />
  );
}
