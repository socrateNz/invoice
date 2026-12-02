import { getSystemMetrics } from "@/lib/actions/admin";
import { Users, Building2, FileText } from "lucide-react";
import { StatCard } from "@/components/StatCard";

export default async function AdminDashboard() {
  const metrics = await getSystemMetrics();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard icon={Users} label="Utilisateurs" value={metrics.totalUsers} tone="primary" />
      <StatCard icon={Building2} label="Organisations" value={metrics.totalOrgs} tone="neutral" />
      <StatCard icon={FileText} label="Documents générés" value={metrics.totalDocs} tone="success" />
    </div>
  );
}
