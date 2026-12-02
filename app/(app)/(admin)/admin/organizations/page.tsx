import { getAllOrganizations } from "@/lib/actions/admin";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Building2 } from "lucide-react";
import { Panel, PanelHeader } from "@/components/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AdminOrganizationsPage() {
  const organizations = await getAllOrganizations();
  const n = organizations.length;

  return (
    <Panel>
      <PanelHeader title="Organisations" description={`${n} organisation${n > 1 ? "s" : ""} enregistrée${n > 1 ? "s" : ""}.`} />
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Nom</TableHead>
            <TableHead>NIU</TableHead>
            <TableHead className="text-right">Membres</TableHead>
            <TableHead className="text-right">Documents</TableHead>
            <TableHead className="hidden md:table-cell">Créée le</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {organizations.map((org) => (
            <TableRow key={org.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <Building2 className="size-4" aria-hidden />
                  </span>
                  <span className="font-medium text-foreground">{org.name}</span>
                </div>
              </TableCell>
              <TableCell className="font-mono text-muted-foreground">{org.taxId || "—"}</TableCell>
              <TableCell className="text-right tabular-nums">{org._count.members}</TableCell>
              <TableCell className="text-right tabular-nums">{org._count.documents}</TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {format(new Date(org.createdAt), "dd MMM yyyy", { locale: fr })}
              </TableCell>
            </TableRow>
          ))}
          {n === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">Aucune organisation.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Panel>
  );
}
