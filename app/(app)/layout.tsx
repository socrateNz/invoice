import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/AppSidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      memberships: {
        include: { organization: true },
        take: 1,
      },
    },
  });

  const organizationName = user?.memberships[0]?.organization.name;

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        organizationName={organizationName}
        userName={session.user.name}
        userEmail={session.user.email}
        isSuperAdmin={session.user.systemRole === "SUPERADMIN"}
      />
      <div className="flex min-h-[calc(100vh-3.5rem)] min-w-0 flex-col lg:min-h-screen lg:pl-64">{children}</div>
    </div>
  );
}
