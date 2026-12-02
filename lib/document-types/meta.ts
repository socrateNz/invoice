import type { LucideIcon } from "lucide-react";
import {
  FileText, ClipboardList, Navigation, Receipt, ShoppingCart, FileSignature,
  Truck, Wallet, Banknote, ClipboardCheck,
} from "lucide-react";

/** Lightweight, server-safe description of each document type (no form / PDF imports),
 * shared by the registry, the dashboard, the editor picker and the landing page. */

export type DocumentCategory = "commercial" | "achats" | "rh" | "finance";

export interface DocumentMeta {
  id: string;
  /** Plural label, used in lists and menus. */
  label: string;
  /** Singular label, used for a single document ("Nouvelle facture"). */
  singular: string;
  icon: LucideIcon;
  description: string;
  category: DocumentCategory;
  /** Literal Tailwind classes for the type's icon chip (kept literal for the JIT scanner). */
  chip: string;
}

export const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  commercial: "Commercial",
  achats: "Achats & logistique",
  rh: "Ressources humaines",
  finance: "Finance",
};

export const CATEGORY_ORDER: DocumentCategory[] = ["commercial", "achats", "rh", "finance"];

export const DOCUMENT_META: DocumentMeta[] = [
  { id: "invoice", label: "Factures", singular: "Facture", icon: FileText, category: "commercial",
    description: "Facturez vos clients avec des modèles professionnels.", chip: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  { id: "devis", label: "Devis", singular: "Devis", icon: FileSignature, category: "commercial",
    description: "Proposez un devis avant facturation.", chip: "bg-blue-50 text-blue-700 ring-blue-200" },
  { id: "bon-commande", label: "Bons de commande", singular: "Bon de commande", icon: ShoppingCart, category: "achats",
    description: "Commandez du matériel auprès des fournisseurs.", chip: "bg-violet-50 text-violet-700 ring-violet-200" },
  { id: "bon-livraison", label: "Bons de livraison", singular: "Bon de livraison", icon: Truck, category: "achats",
    description: "Confirmez la livraison des articles commandés.", chip: "bg-orange-50 text-orange-700 ring-orange-200" },
  { id: "bordereau", label: "Bordereaux", singular: "Bordereau", icon: ClipboardCheck, category: "achats",
    description: "Tracez la réception de vos dossiers.", chip: "bg-slate-100 text-slate-700 ring-slate-200" },
  { id: "fiche-besoin", label: "Fiches de besoin", singular: "Fiche de besoin", icon: ClipboardList, category: "achats",
    description: "Exprimez vos besoins matériels.", chip: "bg-teal-50 text-teal-700 ring-teal-200" },
  { id: "ordre-mission", label: "Ordres de mission", singular: "Ordre de mission", icon: Navigation, category: "rh",
    description: "Autorisez les déplacements officiels.", chip: "bg-sky-50 text-sky-700 ring-sky-200" },
  { id: "note-frais", label: "Notes de frais", singular: "Note de frais", icon: Wallet, category: "rh",
    description: "Justifiez les dépenses engagées en mission.", chip: "bg-rose-50 text-rose-700 ring-rose-200" },
  { id: "recu-paiement", label: "Reçus de paiement", singular: "Reçu de paiement", icon: Receipt, category: "finance",
    description: "Attestez les paiements reçus.", chip: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { id: "bon-caisse", label: "Bons de caisse", singular: "Bon de caisse", icon: Banknote, category: "finance",
    description: "Enregistrez les mouvements de caisse.", chip: "bg-green-50 text-green-700 ring-green-200" },
];

export function getDocumentMeta(id: string): DocumentMeta | undefined {
  return DOCUMENT_META.find((m) => m.id === id);
}
