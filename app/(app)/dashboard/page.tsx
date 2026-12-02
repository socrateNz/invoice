import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";
import { FileText, FilePlus2, CalendarDays, PencilLine, ArrowRight, FileQuestion } from "lucide-react";
import { format, formatDistanceToNow, startOfMonth } from "date-fns";
import { fr } from "date-fns/locale";
import type { VariantProps } from "class-variance-authority";
import { StatCard } from "@/components/StatCard";
import { PageContainer, PageHeader, Panel, PanelHeader } from "@/components/PageHeader";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DOCUMENT_META, getDocumentMeta } from "@/lib/document-types/meta";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  VALIDATED: "Validé",
  ARCHIVED: "Archivé",
};

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  DRAFT: "warning",
  VALIDATED: "success",
  ARCHIVED: "outline",
};

const QUICK_CREATE = ["invoice", "devis", "bon-commande", "recu-paiement"];

async function loadDashboard(organizationId: string) {
  const where = { organizationId };
  const [documents, totalCount, monthCount, draftCount] = await Promise.all([
    prisma.document.findMany({
      where,
      include: {
        auditLogs: {
          include: { user: { select: { name: true } } },
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    }),
    prisma.document.count({ where }),
    prisma.document.count({ where: { ...where, createdAt: { gte: startOfMonth(new Date()) } } }),
    prisma.document.count({ where: { ...where, status: "DRAFT" } }),
  ]);
  return { documents, totalCount, monthCount, draftCount };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const membership = await prisma.organizationMember.findFirst({
    where: { userId: session.user.id },
    select: { organizationId: true },
  });
  const organizationId = membership?.organizationId;

  const { documents, totalCount, monthCount, draftCount } = organizationId
    ? await loadDashboard(organizationId)
    : { documents: [] as Awaited<ReturnType<typeof loadDashboard>>["documents"], totalCount: 0, monthCount: 0, draftCount: 0 };

  const firstName = session.user.name?.split(" ")[0];

  return (
    <PageContainer>
      <PageHeader
        title={firstName ? `Bonjour, ${firstName}` : "Tableau de bord"}
        description="Vue d'ensemble des documents de votre organisation."
        actions={
          <Link href="/editor" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
            <FilePlus2 aria-hidden /> Nouveau document
          </Link>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={FileText} label="Documents au total" value={totalCount} tone="primary" />
        <StatCard icon={CalendarDays} label="Créés ce mois-ci" value={monthCount} tone="success" />
        <StatCard icon={PencilLine} label="Brouillons" value={draftCount} tone="warning" />
      </div>

      <section className="mb-8" aria-labelledby="quick-create">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="quick-create" className="text-base font-semibold text-foreground">Création rapide</h2>
          <Link href="/editor" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Tous les types <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_CREATE.map((id) => {
            const meta = DOCUMENT_META.find((m) => m.id === id)!;
            const Icon = meta.icon;
            return (
              <Link
                key={id}
                href={`/editor?type=${id}`}
                className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-all outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg ring-1", meta.chip)}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-foreground">{meta.singular}</span>
                  <span className="block text-xs text-muted-foreground group-hover:text-primary">Créer →</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <Panel>
        <PanelHeader title="Documents récents" description="Les 10 derniers documents modifiés." />
        {documents.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 grid size-12 place-items-center rounded-full bg-accent text-accent-foreground">
              <FileQuestion className="size-6" aria-hidden />
            </span>
            <p className="font-semibold text-foreground">Aucun document pour le moment</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Créez votre premier document : il apparaîtra ici dès qu&apos;il sera sauvegardé.
            </p>
            <Link href="/editor" className={cn(buttonVariants(), "mt-5 gap-2")}>
              <FilePlus2 aria-hidden /> Créer un document
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Document</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="hidden md:table-cell">Dernière activité</TableHead>
                <TableHead className="text-right"><span className="sr-only">Action</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => {
                const meta = getDocumentMeta(doc.type);
                const Icon = meta?.icon ?? FileText;
                const lastLog = doc.auditLogs[0];
                const when = lastLog?.timestamp ?? doc.updatedAt;
                return (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg ring-1", meta?.chip ?? "bg-muted text-muted-foreground ring-border")}>
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{meta?.singular ?? doc.type}</p>
                          <p className="truncate font-mono text-xs text-muted-foreground">{doc.numero || "Sans numéro"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANTS[doc.status] || "outline"}>
                        {STATUS_LABELS[doc.status] || doc.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p className="text-foreground">
                        {lastLog ? `${lastLog.action === "CREATED" ? "Créé" : "Modifié"} par ${lastLog.user.name ?? "—"}` : "—"}
                      </p>
                      <p className="text-xs text-muted-foreground" title={format(when, "dd MMM yyyy à HH:mm", { locale: fr })}>
                        {formatDistanceToNow(when, { addSuffix: true, locale: fr })}
                      </p>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/editor?id=${doc.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                        aria-label={`Ouvrir ${meta?.singular ?? "le document"} ${doc.numero ?? ""}`}
                      >
                        Ouvrir
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Panel>
    </PageContainer>
  );
}
