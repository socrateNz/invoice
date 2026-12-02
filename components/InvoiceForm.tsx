"use client";

import { useFieldArray } from "react-hook-form";
import { InvoiceData } from "@/types/invoice";
import { Plus, Trash2, Palette, Building2, FileText, User, ListOrdered } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  SECTION_CARD as SC, SECTION_HEADER as SH, SECTION_TITLE as ST, SECTION_BODY as SB,
  FIELD_LABEL as L, FIELD_INPUT as I, HEADER_ADD_BUTTON,
} from "@/components/forms/shared/styles";
import { useDocumentForm } from "@/components/forms/shared/useDocumentForm";

interface InvoiceFormProps {
  onDataChange: (data: InvoiceData) => void;
  initialData: InvoiceData;
}

export default function InvoiceForm({ onDataChange, initialData }: InvoiceFormProps) {
  const { register, control } = useDocumentForm<InvoiceData>(initialData, onDataChange);
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  return (
    <form className="space-y-1" onSubmit={(e) => e.preventDefault()}>
      {/* Personnalisation */}
      <div className={SC}>
        <div className={SH}><Palette size={16} /><span className={ST}>Personnalisation</span></div>
        <div className={`${SB} grid grid-cols-1 gap-4 space-y-0 sm:grid-cols-2`}>
          <div>
            <label htmlFor="inv-template" className={L}>Modèle de facture</label>
            <select id="inv-template" {...register("template")} className={I}>
              <option value="classic">Classique (Bleu corporatif)</option>
              <option value="modern">Moderne (Gris épuré)</option>
              <option value="minimalist">Minimaliste (Noir & Blanc)</option>
              <option value="creative">Créatif (Design audacieux)</option>
              <option value="elegant">Élégant (Style chic)</option>
              <option value="startup">Startup (Vibrant & Tech)</option>
              <option value="corporate">Entreprise (Strict & Formel)</option>
              <option value="eco">Éco (Nature & Douceur)</option>
              <option value="retro">Rétro (Vintage & Grille)</option>
              <option value="futuristic">Futuriste (Cyber & Géométrique)</option>
            </select>
          </div>
          <div>
            <label htmlFor="inv-font" className={L}>Police de caractères</label>
            <select id="inv-font" {...register("fontFamily")} className={I}>
              <option value="Arial, Helvetica, sans-serif">Arial / Sans-serif (Moderne)</option>
              <option value="'Times New Roman', Times, serif">Times New Roman (Classique)</option>
              <option value="'Courier New', Courier, monospace">Courier New (Monospace)</option>
              <option value="Georgia, serif">Georgia (Élégant)</option>
              <option value="Verdana, Geneva, sans-serif">Verdana (Lisible)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Émetteur */}
      <div className={SC}>
        <div className={SH}><Building2 size={16} /><span className={ST}>Votre entreprise (émetteur)</span></div>
        <div className={`${SB} grid grid-cols-1 gap-4 space-y-0 sm:grid-cols-2`}>
          <div><label htmlFor="inv-sname" className={L}>Nom</label><input id="inv-sname" {...register("senderName")} className={I} /></div>
          <div><label htmlFor="inv-slogan" className={L}>Slogan</label><input id="inv-slogan" {...register("senderSlogan")} className={I} /></div>
          <div><label htmlFor="inv-semail" className={L}>Email</label><input id="inv-semail" type="email" {...register("senderEmail")} className={I} /></div>
          <div><label htmlFor="inv-sphone" className={L}>Téléphone</label><input id="inv-sphone" type="tel" {...register("senderPhone")} className={I} /></div>
          <div><label htmlFor="inv-sniu" className={L}>NIU</label><input id="inv-sniu" {...register("senderNiu")} className={I} placeholder="Numéro d'Identifiant Unique" /></div>
        </div>
      </div>

      {/* Détails */}
      <div className={SC}>
        <div className={SH}><FileText size={16} /><span className={ST}>Détails de la facture</span></div>
        <div className={`${SB} grid grid-cols-1 gap-4 space-y-0 sm:grid-cols-3`}>
          <div><label htmlFor="inv-num" className={L}>N° facture</label><input id="inv-num" {...register("invoiceNumber")} className={`${I} font-mono`} /></div>
          <div><label htmlFor="inv-date" className={L}>Date</label><input id="inv-date" {...register("invoiceDate")} className={I} /></div>
          <div><label htmlFor="inv-valid" className={L}>Validité</label><input id="inv-valid" {...register("invoiceValidity")} className={I} /></div>
        </div>
      </div>

      {/* Destinataire */}
      <div className={SC}>
        <div className={SH}><User size={16} /><span className={ST}>Destinataire (client)</span></div>
        <div className={SB}>
          <div><label htmlFor="inv-rname" className={L}>Nom / raison sociale</label><input id="inv-rname" {...register("recipientName")} className={I} /></div>
          <div><label htmlFor="inv-raddr" className={L}>Adresse / infos</label><input id="inv-raddr" {...register("recipientAddress")} className={I} placeholder="Ex : Bafang, Région de l'Ouest — Cameroun" /></div>
          <div><label htmlFor="inv-rniu" className={L}>NIU du client</label><input id="inv-rniu" {...register("recipientNiu")} className={I} placeholder="Numéro d'Identifiant Unique" /></div>
          <div><label htmlFor="inv-subject" className={L}>Objet</label><input id="inv-subject" {...register("subject")} className={I} /></div>
        </div>
      </div>

      {/* Lignes */}
      <div className={SC}>
        <div className={SH}>
          <ListOrdered size={16} />
          <span className={ST}>Articles / prestations</span>
          <button
            type="button"
            onClick={() => append({ id: crypto.randomUUID(), designation: "", description: "", quantity: "1", price: 0 })}
            className={HEADER_ADD_BUTTON}
          >
            <Plus size={14} aria-hidden /> Ajouter une ligne
          </button>
        </div>
        <div className="space-y-3 p-4">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
              <span className="mt-7 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{index + 1}</span>
              <div className="grid flex-1 grid-cols-12 gap-3">
                <div className="col-span-12 space-y-3 md:col-span-7">
                  <div>
                    <label className={L} htmlFor={`inv-item-${index}-d`}>Désignation</label>
                    <input id={`inv-item-${index}-d`} {...register(`items.${index}.designation`)} className={I} placeholder="Ex : Hébergement web" />
                  </div>
                  <div>
                    <label className={L} htmlFor={`inv-item-${index}-desc`}>Description</label>
                    <textarea id={`inv-item-${index}-desc`} {...register(`items.${index}.description`)} rows={2} className={`${I} min-h-[64px] resize-y`} placeholder="Ex : Renouvellement annuel…" />
                  </div>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <label className={L} htmlFor={`inv-item-${index}-q`}>Quantité</label>
                  <input id={`inv-item-${index}-q`} {...register(`items.${index}.quantity`)} className={I} placeholder="1 an, 1 forfait…" />
                </div>
                <div className="col-span-6 md:col-span-3">
                  <label className={L} htmlFor={`inv-item-${index}-p`}>Prix unitaire (FCFA)</label>
                  <input id={`inv-item-${index}-p`} type="number" inputMode="decimal" {...register(`items.${index}.price`, { valueAsNumber: true })} className={`${I} tabular-nums`} />
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger
                  className="mt-6 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Supprimer la ligne ${index + 1}`}
                  title="Supprimer"
                >
                  <Trash2 size={16} aria-hidden />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer cette ligne ?</AlertDialogTitle>
                    <AlertDialogDescription>La ligne {index + 1} sera retirée de la facture.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={() => remove(index)}>Supprimer</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
          {fields.length === 0 && (
            <div className="rounded-lg border-2 border-dashed border-border py-8 text-center text-sm text-muted-foreground">
              Aucune prestation. Cliquez sur <strong className="text-foreground">Ajouter une ligne</strong>.
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
