import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  PenLine, LayoutDashboard, ShieldCheck, Palette, Building2, ArrowRight,
  CheckCircle2, FileStack, FileDown, Landmark,
} from "lucide-react";
import { DOCUMENT_META } from "@/lib/document-types/meta";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Palette, title: "Plusieurs styles par document", desc: "Classique, Moderne ou Prestige, et 10 modèles pour les factures." },
  { icon: PenLine, title: "Signature numérique", desc: "Signez à la souris ou au doigt, ou tapez votre nom en écriture manuscrite." },
  { icon: Landmark, title: "Mentions fiscales", desc: "Le NIU de votre organisation et de vos partenaires sur les documents commerciaux." },
  { icon: LayoutDashboard, title: "Tableau de bord", desc: "Retrouvez, rouvrez et mettez à jour tous les documents de votre équipe." },
  { icon: Building2, title: "Profil d'organisation", desc: "Coordonnées et départements pré-remplis dans chaque nouveau document." },
  { icon: ShieldCheck, title: "Accès sécurisé", desc: "Comptes individuels et rôle d'administration dédié." },
];

const STEPS = [
  { title: "Choisissez un type", desc: "Facture, devis, bon de commande, reçu… parmi 10 modèles prêts à l'emploi." },
  { title: "Remplissez et prévisualisez", desc: "Le PDF se met à jour en direct pendant que vous saisissez." },
  { title: "Signez et téléchargez", desc: "Ajoutez une signature, sauvegardez, puis téléchargez le PDF final." },
];

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-sidebar/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <FileStack className="size-5" aria-hidden />
            </span>
            <span className="text-lg font-bold text-white">Tacynt Invoice</span>
          </Link>
          <nav aria-label="Sections" className="hidden items-center gap-8 text-sm font-medium text-sidebar-foreground md:flex">
            <a href="#types-documents" className="transition-colors hover:text-white">Documents</a>
            <a href="#comment-ca-marche" className="transition-colors hover:text-white">Fonctionnement</a>
            <a href="#fonctionnalites" className="transition-colors hover:text-white">Fonctionnalités</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden h-9 items-center rounded-lg px-3 text-sm font-medium text-sidebar-foreground transition-colors hover:text-white sm:inline-flex">
              Se connecter
            </Link>
            <Link href="/register" className={cn(buttonVariants(), "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90")}>
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-sidebar">
        <div className="pointer-events-none absolute -top-40 right-0 size-[32rem] rounded-full bg-primary/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-48 -left-24 size-[28rem] rounded-full bg-highlight/10 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28 lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-sidebar-foreground">
              <span className="size-1.5 rounded-full bg-highlight" aria-hidden /> 10 types de documents · export PDF
            </p>
            <h1 className="mt-6 text-4xl leading-[1.1] font-extrabold text-white md:text-5xl">
              Vos documents administratifs, <span className="text-highlight">prêts en quelques clics.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-sidebar-foreground">
              Factures, bons de commande, reçus, ordres de mission… Générez, signez et téléchargez
              vos documents en PDF, pour toute votre organisation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "h-11 bg-highlight px-5 text-highlight-foreground hover:bg-highlight/90")}>
                Commencer gratuitement <ArrowRight aria-hidden />
              </Link>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 border-white/20 bg-white/5 px-5 text-white hover:bg-white/10 hover:text-white")}>
                Se connecter
              </Link>
            </div>
          </div>

          {/* Stylized generated document */}
          <div className="relative mx-auto w-full max-w-sm md:mr-0" aria-hidden>
            <div className="rotate-2 rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5">
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <div className="h-2.5 w-28 rounded-full bg-primary" />
                  <div className="mt-2 h-2 w-20 rounded-full bg-slate-200" />
                </div>
                <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-bold tracking-wide text-accent-foreground">FACTURE</span>
              </div>
              <div className="mb-5 space-y-2">
                <div className="h-2 w-full rounded-full bg-slate-100" />
                <div className="h-2 w-4/5 rounded-full bg-slate-100" />
              </div>
              <div className="mb-5 space-y-2 border-y border-slate-100 py-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="h-2 w-28 rounded-full bg-slate-100" />
                    <div className="h-2 w-12 rounded-full bg-slate-200" />
                  </div>
                ))}
              </div>
              <div className="mb-5 flex justify-end">
                <span className="rounded-md bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">TOTAL 245 000 FCFA</span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                <span className="text-[11px] text-slate-500">Signature</span>
                <span style={{ fontFamily: "var(--font-caveat)" }} className="-rotate-3 text-2xl text-primary">J. Kamga</span>
              </div>
            </div>
            <div className="absolute -top-4 -left-6 hidden items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 shadow-lg ring-1 ring-black/5 sm:flex">
              <CheckCircle2 className="size-4 text-success" />
              <span className="text-xs font-semibold text-slate-700">Signé numériquement</span>
            </div>
            <div className="absolute -right-4 -bottom-5 hidden items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 shadow-lg ring-1 ring-black/5 sm:flex">
              <FileDown className="size-4 text-primary" />
              <span className="text-xs font-semibold text-slate-700">PDF prêt à envoyer</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Types de documents ── */}
      <section id="types-documents" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-primary">Documents</p>
        <h2 className="mt-2 text-3xl font-bold text-foreground">Tout ce dont votre administration a besoin</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">Dix documents prêts à l&apos;emploi, du devis au bon de caisse, chacun avec plusieurs styles visuels.</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DOCUMENT_META.map((doc) => {
            const Icon = doc.icon;
            return (
              <div key={doc.id} className="rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md">
                <span className={cn("mb-4 grid size-10 place-items-center rounded-lg ring-1", doc.chip)}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="text-sm font-semibold text-foreground">{doc.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{doc.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Comment ça marche ── */}
      <section id="comment-ca-marche" className="scroll-mt-20 border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-primary">Fonctionnement</p>
          <h2 className="mt-2 text-3xl font-bold text-foreground">Trois étapes, un PDF</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Fonctionnalités ── */}
      <section id="fonctionnalites" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-primary">Fonctionnalités</p>
        <h2 className="mt-2 text-3xl font-bold text-foreground">Pensé pour les équipes administratives</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <span className="mb-4 grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                <f.icon className="size-5" aria-hidden />
              </span>
              <h3 className="font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-sidebar px-8 py-14 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" aria-hidden />
          <h2 className="relative text-3xl font-bold text-white">Prêt à simplifier vos documents ?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sidebar-foreground">
            Créez un compte pour votre organisation et générez votre premier document en quelques minutes.
          </p>
          <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "relative mt-8 h-11 bg-highlight px-6 text-highlight-foreground hover:bg-highlight/90")}>
            Créer un compte <ArrowRight aria-hidden />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <FileStack className="size-4" aria-hidden />
            </span>
            <span className="font-bold text-foreground">Tacynt Invoice</span>
          </div>
          <nav aria-label="Liens" className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/login" className="hover:text-foreground">Connexion</Link>
            <Link href="/register" className="hover:text-foreground">Créer un compte</Link>
          </nav>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Tacynt</p>
        </div>
      </footer>
    </div>
  );
}
