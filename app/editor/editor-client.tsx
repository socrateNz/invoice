"use client";

import { useMemo, useState } from 'react';
import { Download, Navigation, Building2, FilePlus } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import { toast } from 'sonner';
import Link from 'next/link';
import type { Organization } from '@prisma/client';

import { DOCUMENT_TYPES } from '@/lib/document-types/registry';
import { buildOrgDefaults } from '@/lib/document-defaults';
import DocumentPreview from '@/components/DocumentPreview';

export interface SavedDocument {
  id: string;
  type: string;
  data: Record<string, unknown>;
}

export default function EditorClient({
  organization,
  initialDocument = null,
}: {
  organization: Organization | null;
  initialDocument?: SavedDocument | null;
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
  // Bumped to remount the active form when its data is reset ("Nouveau").
  const [formKey, setFormKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  // Ephemeral, per-session digital signatures (documentTypeId -> slot key -> PNG data URL).
  // Kept separate from documentsData on purpose: never merged into the payload sent to
  // /api/documents, so signatures are never persisted (for now — see SignatureField).
  const [signatures, setSignatures] = useState<Record<string, Record<string, string>>>({});
  const [activeTab, setActiveTab] = useState<string>(initialDocument?.type ?? DOCUMENT_TYPES[0].id);
  const [isGenerating, setIsGenerating] = useState(false);

  const activeType = DOCUMENT_TYPES.find((t) => t.id === activeTab) || DOCUMENT_TYPES[0];
  const activeData = documentsData[activeType.id];
  const activeSignatures = signatures[activeType.id] ?? {};
  const ActiveForm = activeType.Form;
  const ActiveDocument = activeType.Document;

  const updateActiveData = (data: any) => {
    setDocumentsData((prev) => ({ ...prev, [activeType.id]: data }));
  };

  const updateActiveSignature = (slot: string, dataUrl: string | null) => {
    setSignatures((prev) => {
      const next = { ...(prev[activeType.id] ?? {}) };
      if (dataUrl) next[slot] = dataUrl;
      else delete next[slot];
      return { ...prev, [activeType.id]: next };
    });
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

  /** Keeps ?id= in the address bar in sync with the active tab, so a reload reopens the same document. */
  const syncUrl = (id: string | undefined) => {
    window.history.replaceState(null, '', id ? `/editor?id=${id}` : '/editor');
  };

  const handleTabChange = (typeId: string) => {
    setActiveTab(typeId);
    syncUrl(savedIds[typeId]);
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
      toast.success(existingId ? "Document mis à jour !" : "Document sauvegardé avec succès !");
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
    setDocumentsData((prev) => ({ ...prev, [typeId]: activeType.createInitialData(orgDefaults) }));
    setSignatures((prev) => ({ ...prev, [typeId]: {} }));
    setSavedIds((prev) => {
      const next = { ...prev };
      delete next[typeId];
      return next;
    });
    setFormKey((k) => k + 1);
    syncUrl(undefined);
  };

  const isSaved = Boolean(savedIds[activeType.id]);

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="max-w-[1700px] mx-auto">

        {/* ── Header ── */}
        <header className="mb-5 flex justify-between items-center bg-white px-5 py-3 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors" title="Retour au tableau de bord">
              <Navigation size={20} className="text-gray-600 -rotate-90" />
            </Link>
            <div className="w-10 h-10 bg-[#1a2e5a] rounded-lg flex items-center justify-center shrink-0">
              <Building2 className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Éditeur de Documents</h1>
              <p className="text-gray-500 text-xs">Créez, sauvegardez et téléchargez vos documents.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSaved && (
              <button
                onClick={handleNew}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg transition-all shadow-sm font-medium text-sm"
                title="Commencer un nouveau document de ce type"
              >
                <FilePlus size={16} />
                Nouveau
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 rounded-lg transition-all shadow-sm font-medium text-sm"
            >
              {isSaving ? 'Sauvegarde...' : isSaved ? 'Mettre à jour' : 'Sauvegarder'}
            </button>
            <button
              onClick={handleDownload}
              disabled={isGenerating}
              className={`flex items-center gap-2 px-4 py-2 ${activeType.activeColor} hover:opacity-90 disabled:opacity-50 text-white rounded-lg transition-all shadow-sm font-medium text-sm`}
            >
              <Download size={16} />
              {isGenerating ? 'Génération...' : 'Télécharger PDF'}
            </button>
          </div>
        </header>

        {/* ── Tabs ── */}
        <div className="mb-5">
          <div className="flex flex-wrap gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-200 w-fit">
            {DOCUMENT_TYPES.map((type) => {
              const Icon = type.icon;
              const isActive = activeType.id === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => handleTabChange(type.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${isActive ? `${type.activeColor} text-white shadow-sm` : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'}`}
                >
                  <Icon size={14} />
                  {type.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-1.5 ml-1">{activeType.description}</p>
        </div>

        {/* ── Content ── */}
        <div className="flex flex-col xl:flex-row gap-6">
          <div className="w-full xl:w-5/12 overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar pr-2">
            <ActiveForm
              key={`${activeType.id}-${formKey}`}
              initialData={activeData}
              onDataChange={updateActiveData}
              signatures={activeSignatures}
              onSignatureChange={updateActiveSignature}
            />
          </div>
          <div className="w-full xl:w-7/12 bg-gray-200 p-6 rounded-xl flex justify-center items-start shadow-inner">
            <DocumentPreview document={<ActiveDocument data={{ ...activeData, signatures: activeSignatures }} />} />
          </div>
        </div>
      </div>
    </main>
  );
}
