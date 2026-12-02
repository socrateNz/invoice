import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { FileStack, PenLine, FileDown, Building2, AlertCircle } from "lucide-react";

const POINTS = [
  { icon: FileDown, text: "10 types de documents administratifs, prêts en PDF" },
  { icon: PenLine, text: "Signature numérique directement dans le navigateur" },
  { icon: Building2, text: "Vos informations pré-remplies dans chaque document" },
];

/** Two-column layout shared by the login and register pages. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-primary/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-highlight/15 blur-3xl" aria-hidden />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <FileStack className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-bold text-white">Tacynt Invoice</span>
        </Link>
        <div className="relative mt-auto mb-auto max-w-md">
          <h2 className="text-3xl leading-tight font-bold text-white">
            Vos documents administratifs, <span className="text-highlight">en quelques clics.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-accent text-sidebar-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="text-sm">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-sidebar-foreground/70">© {new Date().getFullYear()} Tacynt</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <FileStack className="size-5" aria-hidden />
            </span>
            <span className="font-bold text-foreground">Tacynt Invoice</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function AuthField({ id, label, icon: Icon, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & {
  id: string; label: string; icon: LucideIcon; hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id={id}
          className="h-11 w-full rounded-lg border border-input bg-card pr-3 pl-10 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/20"
          aria-describedby={hint ? `${id}-hint` : undefined}
          {...props}
        />
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function AuthError({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </div>
  );
}
