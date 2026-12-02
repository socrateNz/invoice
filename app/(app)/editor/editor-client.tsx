"use client";

import { useEffect, useMemo, useState } from 'react';
import { Download, FilePlus2, Save, Loader2, Eye, PencilLine, CircleCheck, CircleDot } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import { toast } from 'sonner';
import type { Organization } from '@prisma/client';

import { DOCUMENT_TYPES } from '@/lib/document-types/registry';
import { buildOrgDefaults } from '@/lib/document-defaults';
import DocumentPreview from '@/components/DocumentPreview';
import { DocumentTypePicker } from '@/components/DocumentTypePicker';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface SavedDocument {
  id: string;
  type: string;
  data: Record<string, unknown>;
}

export default function EditorClient({
  organization,
  initialDocument = null,
  initialType = null,
}: {
  organization: Organization | null;
  initialDocument?: SavedDocument | null;
  /** Type to open on when creating a new document (?type=…). */
  initialType?: string | null;
}) {
  const orgDefaults = useMemo(() => buildOrgDefaults(organization), [organization]);

  const [documentsData, setDocumentsData] = useState<Record<string, any>>(() =>
    Object.fromEntries(DOCUMENT_TYPES.map((t) => {
      const defaults = t.createInitialData(orgDefaults);
      // Saved data wins; defaults fill any field added since the document was saved.
      return [t.id, initialDocument?.type === t.id ? { ...defaults, ...initialDocument.data } : defaults];
    }))
  );
  // documentTypeId -> id of the saved document being edited in that tab (absent = not saved yet).
  const [savedIds, setSavedIds] = useState<Record<string, string>>(() =>
    initialDocument ? { [initialDocument.type]: initialDocument.id } : {}
  );
  // documentTypeId -> true when the tab has edits not yet saved.
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  // Bumped to remount the active form when its data is reset ("Nouveau").
  const [formKey, setFormKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  // Ephemeral, per-session digital signatures (documentTypeId -> slot key -> PNG data URL).
  // Kept separate from documentsData on purpose: never merged into the payload sent to
  // /api/documents, so signatures are never persisted (for now — see SignatureField).
  const [signatures, setSignatures] = useState<Record<string, Record<string, string>>>({});
  const [activeTab, setActiveTab] = useState<string>(initialDocument?.type ?? initialType ?? DOCUMENT_TYPES[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  // Below xl the form and the preview don't fit side by side: show one at a time.
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');

  const activeType = DOCUMENT_TYPES.find((t) => t.id === activeTab) || DOCUMENT_TYPES[0];
  const activeData = documentsData[activeType.id];
  const activeSignatures = signatures[activeType.id] ?? {};
  const ActiveForm = activeType.Form;
  const ActiveDocument = activeType.Document;
  const isSaved = Boolean(savedIds[activeType.id]);
  const isDirty = Boolean(dirty[activeType.id]);
  const hasUnsavedWork = Object.values(dirty).some(Boolean);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!hasUnsavedWork) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsavedWork]);

  const updateActiveData = (data: any) => {
    setDocumentsData((prev) => ({ ...prev, [activeType.id]: data }));
    setDirty((prev) => (prev[activeType.id] ? prev : { ...prev, [activeType.id]: true }));
  };

  const updateActiveSignature = (slot: string, dataUrl: string | null) => {
    setSignatures((prev) => {
      const next = { ...(prev[activeType.id] ?? {}) };
      if (dataUrl) next[slot] = dataUrl;
      else delete next[slot];
      return { ...prev, [activeType.id]: next };
    });
  };

  /** Keeps ?id= in the address bar in sync with the active tab, so a reload reopens the same document. */
  const syncUrl = (id: string | undefined) => {
    window.history.replaceState(null, '', id ? `/editor?id=${id}` : '/editor');
  };

  const handleTabChange = (typeId: string) => {
    setActiveTab(typeId);
    syncUrl(savedIds[typeId]);
  };

  const handleDownload = async () => {
    setIsGenerating(true);
    try {
      const blob = await pdf(<ActiveDocument data={{ ...activeData, signatures: activeSignatures }} />).toBlob();
      const numero = activeType.getNumero(activeData) || activeType.filenamePrefix;
      const filename = `${activeType.filenamePrefix}_${numero}.pdf`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = filename; link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      toast.error("Une erreur est survenue lors de la génération du PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    const typeId = activeType.id;
    const existingId = savedIds[typeId];
    try {
      const numero = activeType.getNumero(activeData);
      const res = await fetch(existingId ? `/api/documents/${existingId}` : "/api/documents", {
        method: existingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: typeId, numero, data: activeData }),
      });
      if (!res.ok) {
        toast.error("Erreur lors de la sauvegarde.");
        return;
      }
      if (!existingId) {
        const { document } = await res.json();
        setSavedIds((prev) => ({ ...prev, [typeId]: document.id }));
        syncUrl(document.id);
      }
      setDirty((prev) => ({ ...prev, [typeId]: false }));
      toast.success(existingId ? "Document mis à jour" : "Document sauvegardé");
    } catch (e) {
      console.error(e);
      toast.error("Erreur réseau lors de la sauvegarde.");
    } finally {
      setIsSaving(false);
    }
  };

  /** Starts a fresh document of the active type; the next save creates a new record. */
  const handleNew = () => {
    const typeId = activeType.id;
    if (dirty[typeId] && !window.confirm("Les modifications non enregistrées de ce document seront perdues. Continuer ?")) return;
    setDocumentsData((prev) => ({ ...prev, [typeId]: activeType.createInitialData(orgDefaults) }));
    setSignatures((prev) => ({ ...prev, [typeId]: {} }));
    setSavedIds((prev) => {
      const next = { ...prev };
      delete next[typeId];
      return next;
    });
    setDirty((prev) => ({ ...prev, [typeId]: false }));
    setFormKey((k) => k + 1);
    syncUrl(undefined);
  };

  const status = isDirty
    ? { icon: CircleDot, label: 'Modifications non enregistrées', className: 'text-warning' }
    : isSaved
      ? { icon: CircleCheck, label: 'Enregistré', className: 'text-success' }
      : { icon: CircleDot, label: 'Nouveau document', className: 'text-muted-foreground' };
  const StatusIcon = status.icon;

  return (
    <div className="flex flex-1 flex-col">
      {/* ── Toolbar ── */}
      <div className="sticky top-14 z-20 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80 lg:top-0">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <DocumentTypePicker
            active={activeType}
            onSelect={handleTabChange}
            savedTypes={new Set(Object.keys(savedIds))}
          />
          <p className={cn('hidden items-center gap-1.5 text-xs font-medium sm:flex', status.className)} role="status">
            <StatusIcon className="size-3.5" aria-hidden /> {status.label}
          </p>

          <div className="ml-auto flex items-center gap-2">
            {isSaved && (
              <Button variant="ghost" onClick={handleNew} title="Commencer un nouveau document de ce type">
                <FilePlus2 aria-hidden /> <span className="hidden md:inline">Nouveau</span>
              </Button>
            )}
            <Button variant="outline" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              <span className="hidden sm:inline">{isSaving ? 'Sauvegarde…' : isSaved ? 'Mettre à jour' : 'Sauvegarder'}</span>
            </Button>
            <Button onClick={handleDownload} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
              <span className="hidden sm:inline">{isGenerating ? 'Génération…' : 'Télécharger le PDF'}</span>
            </Button>
          </div>
        </div>

        {/* Form / preview switch (below xl) */}
        <div className="flex gap-1 px-4 pb-3 sm:px-6 xl:hidden" role="tablist" aria-label="Affichage">
          {([['form', 'Formulaire', PencilLine], ['preview', 'Aperçu PDF', Eye]] as const).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mobileView === value}
              onClick={() => setMobileView(value)}
              className={cn(
                'flex h-9 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                mobileView === value ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Workspace ── */}
      <div className="grid flex-1 gap-6 p-4 sm:p-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className={cn('min-w-0', mobileView !== 'form' && 'hidden xl:block')}>
          <div className="mx-auto max-w-3xl">
            <ActiveForm
              key={`${activeType.id}-${formKey}`}
              initialData={activeData}
              onDataChange={updateActiveData}
              signatures={activeSignatures}
              onSignatureChange={updateActiveSignature}
            />
          </div>
        </div>
        <div className={cn('min-w-0', mobileView !== 'preview' && 'hidden xl:block')}>
          <div className="h-[75vh] rounded-xl bg-muted p-3 ring-1 ring-border xl:sticky xl:top-[5.5rem] xl:h-[calc(100vh-7rem)]">
            <DocumentPreview document={<ActiveDocument data={{ ...activeData, signatures: activeSignatures }} />} />
          </div>
        </div>
      </div>
    </div>
  );
}
