import { requireServerAdmin } from "@/lib/auth";
import AdminEvents from "@/views/admin/AdminEvents";
import { getAdminEvents } from "@/lib/adminData";

export const dynamic = "force-dynamic";

export default async function AdminEventManagementPage() {
  await requireServerAdmin(["pr"]);
  const allAdministrativeEvents = await getAdminEvents();

  return <AdminEvents initialEvents={allAdministrativeEvents} />;
}
