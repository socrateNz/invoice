import { ReactNode } from "react";
import type { Metadata } from "next";
import { AdminTabs } from "@/components/AdminTabs";
import { PageContainer, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Administration" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PageContainer>
      <PageHeader title="Administration" description="Gestion globale des utilisateurs et des organisations." className="mb-4" />
      <AdminTabs />
      <div className="mt-6">{children}</div>
    </PageContainer>
  );
}
