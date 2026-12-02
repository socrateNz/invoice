'use client';

import React, { useEffect, useState } from 'react';
import { PDFViewer, DocumentProps } from '@react-pdf/renderer';
import { Loader2 } from 'lucide-react';

/** Generic live PDF preview. Fills its parent: the caller decides the height. */
export default function DocumentPreview({ document }: { document: React.ReactElement<DocumentProps> }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => { setIsClient(true); }, []);

  if (!isClient) {
    return (
      <div className="flex h-full w-full items-center justify-center gap-2 rounded-lg bg-card text-sm text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden /> Préparation de l&apos;aperçu…
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden rounded-lg border border-border bg-card shadow-lg">
      <PDFViewer width="100%" height="100%" className="border-none" showToolbar>
        {document}
      </PDFViewer>
    </div>
  );
}
