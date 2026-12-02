"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, Contact, Landmark, Network, Save, Plus, X, Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getOrganizationSettings, updateOrganizationSettings } from "@/lib/actions/organization";
import { PageContainer, PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { FIELD_INPUT, FIELD_LABEL } from "@/components/forms/shared/styles";

type FormState = {
  name: string;
  slogan: string;
  email: string;
  phone: string;
  defaultAddress: string;
  location: string;
  subtitle: string;
  taxId: string;
  departments: string[];
};

const EMPTY: FormState = {
  name: "", slogan: "", email: "", phone: "", defaultAddress: "",
  location: "", subtitle: "", taxId: "", departments: [],
};

function Section({ icon: Icon, title, description, children }: {
  icon: LucideIcon; title: string; description: string; children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b border-border py-8 first:pt-0 last:border-b-0 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10">
      <div>
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-primary" aria-hidden />
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs">{children}</div>
    </section>
  );
}

function Field({ id, label, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className={FIELD_LABEL}>{label}</label>
      <input id={id} name={id} className={FIELD_INPUT} aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function OrganizationSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<FormState>(EMPTY);
  const [newDepartment, setNewDepartment] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const org = await getOrganizationSettings();
        if (org) {
          setFormData({
            name: org.name || "",
            slogan: org.slogan || "",
            email: org.email || "",
            phone: org.phone || "",
            defaultAddress: org.defaultAddress || "",
            location: org.location || "",
            subtitle: org.subtitle || "",
            taxId: org.taxId || "",
            departments: org.departments || [],
          });
        }
      } catch (err) {
        console.error(err);
        toast.error("Impossible de charger les paramètres.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addDepartment = () => {
    const dept = newDepartment.trim();
    if (!dept) return;
    if (formData.departments.includes(dept)) {
      toast.info("Ce département existe déjà.");
      return;
    }
    setFormData((prev) => ({ ...prev, departments: [...prev.departments, dept] }));
    setNewDepartment("");
  };

  const removeDepartment = (dept: string) => {
    setFormData((prev) => ({ ...prev, departments: prev.departments.filter((d) => d !== dept) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOrganizationSettings(formData);
      toast.success("Paramètres enregistrés");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4" role="status" aria-label="Chargement">
          <div className="h-8 w-72 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
          {[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)}
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Organisation"
        description="Ces informations pré-remplissent automatiquement tous vos nouveaux documents."
      />

      <form onSubmit={handleSubmit}>
        <Section icon={Building2} title="Identité" description="Le nom et les mentions qui apparaissent en en-tête des documents.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field id="name" label="Nom de l'organisation *" required value={formData.name} onChange={handleChange} />
            </div>
            <Field id="subtitle" label="Sous-titre (institution)" value={formData.subtitle} onChange={handleChange} placeholder="Ex : JEAN PAUL II DE BAFANG" />
            <Field id="slogan" label="Slogan" value={formData.slogan} onChange={handleChange} placeholder="Ex : Solutions numériques" />
          </div>
        </Section>

        <Section icon={Contact} title="Coordonnées" description="Comment vos clients et fournisseurs peuvent vous joindre.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="email" type="email" label="Email de contact" value={formData.email} onChange={handleChange} autoComplete="email" />
            <Field id="phone" type="tel" label="Téléphone" value={formData.phone} onChange={handleChange} autoComplete="tel" />
            <Field id="defaultAddress" label="Adresse complète (rue, BP)" value={formData.defaultAddress} onChange={handleChange} />
            <Field id="location" label="Localisation (ville, pays)" value={formData.location} onChange={handleChange} placeholder="Ex : Bafang, Cameroun" />
          </div>
        </Section>

        <Section icon={Landmark} title="Informations fiscales" description="Affichées sur les factures, devis, bons de commande, bons de livraison et reçus.">
          <Field
            id="taxId"
            label="NIU (Numéro d'Identifiant Unique)"
            value={formData.taxId}
            onChange={handleChange}
            className={`${FIELD_INPUT} font-mono`}
            hint="Laissez vide pour ne pas afficher de NIU sur les documents."
          />
        </Section>

        <Section icon={Network} title="Départements" description="Les services de votre structure, proposés dans les documents (ex : Cellule Informatique).">
          <div className="flex gap-2">
            <label htmlFor="new-dept" className="sr-only">Nouveau département</label>
            <input
              id="new-dept"
              type="text"
              value={newDepartment}
              onChange={(e) => setNewDepartment(e.target.value)}
              className={FIELD_INPUT}
              placeholder="Nouveau département…"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addDepartment(); } }}
            />
            <Button type="button" variant="outline" size="lg" onClick={addDepartment} disabled={!newDepartment.trim()}>
              <Plus aria-hidden /> Ajouter
            </Button>
          </div>

          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Départements">
            {formData.departments.map((dept) => (
              <li key={dept} className="flex items-center gap-1 rounded-full bg-accent py-1 pr-1 pl-3 text-sm font-medium text-accent-foreground">
                {dept}
                <button
                  type="button"
                  onClick={() => removeDepartment(dept)}
                  className="grid size-6 place-items-center rounded-full transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Retirer ${dept}`}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
            {formData.departments.length === 0 && (
              <li className="text-sm text-muted-foreground">Aucun département défini.</li>
            )}
          </ul>
        </Section>

        <div className="sticky bottom-0 -mx-4 mt-2 flex justify-end border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {saving ? "Enregistrement…" : "Enregistrer les modifications"}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
