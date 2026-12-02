import { getAllUsers } from "@/lib/actions/admin";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ShieldCheck } from "lucide-react";
import { Panel, PanelHeader } from "@/components/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ResetPasswordDialog } from "@/components/ResetPasswordDialog";

function initials(name: string | null, email: string) {
  const source = name?.trim() || email;
  return source.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export default async function AdminUsersPage() {
  const users = await getAllUsers();
  const n = users.length;

  return (
    <Panel>
      <PanelHeader title="Utilisateurs" description={`${n} compte${n > 1 ? "s" : ""} au total.`} />
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Utilisateur</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Organisations</TableHead>
            <TableHead className="hidden md:table-cell">Inscrit le</TableHead>
            <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                    {initials(user.name, user.email)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{user.name || "Sans nom"}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {user.systemRole === "SUPERADMIN" ? (
                  <Badge variant="default"><ShieldCheck aria-hidden /> Superadmin</Badge>
                ) : (
                  <Badge variant="outline">Utilisateur</Badge>
                )}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">{user._count.memberships}</TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {format(new Date(user.createdAt), "dd MMM yyyy", { locale: fr })}
              </TableCell>
              <TableCell className="text-right">
                <ResetPasswordDialog userId={user.id} userLabel={user.name || user.email} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
}
