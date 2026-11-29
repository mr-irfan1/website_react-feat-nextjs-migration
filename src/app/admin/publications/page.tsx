import { requireServerAdmin } from "@/lib/auth";
import AdminPublications from "@/views/admin/AdminPublications";
import { getAdminPublications } from "@/lib/adminData";

export const dynamic = "force-dynamic";

export default async function AdminPublicationManagementPage() {
  await requireServerAdmin(["rnd"]);
  const allAdministrativePublications = await getAdminPublications();

  return <AdminPublications initialPublications={allAdministrativePublications} />;
}
