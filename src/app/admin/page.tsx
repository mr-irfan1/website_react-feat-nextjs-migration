import { requireServerAdmin } from "@/lib/auth";
import AdminPortal from "@/views/admin/AdminPortal";
import { getAdminDashboardData } from "@/lib/adminData";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireServerAdmin();
  const dashboardData = await getAdminDashboardData();

  return (
    <AdminPortal
      initialCounts={dashboardData.counts}
      initialData={dashboardData}
    />
  );
}
