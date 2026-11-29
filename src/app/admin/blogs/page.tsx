import { requireServerAdmin } from "@/lib/auth";
import AdminBlogsManager from "@/views/admin/AdminBlogsManager";
import { getAdminBlogs } from "@/lib/adminData";

export const dynamic = "force-dynamic";

export default async function AdminBlogManagementPage() {
  await requireServerAdmin(["rnd"]);
  const allAdministrativeBlogs = await getAdminBlogs();

  return <AdminBlogsManager initialBlogs={allAdministrativeBlogs} />;
}
