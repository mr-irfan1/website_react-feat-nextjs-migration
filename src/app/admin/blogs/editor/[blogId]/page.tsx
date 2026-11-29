import { requireServerAdmin } from "@/lib/auth";
import AdminBlogEditor from "@/views/admin/AdminBlogEditor";
import { getAdminBlogById } from "@/lib/adminData";

export const dynamic = "force-dynamic";

interface AdminBlogEditorRouteProperties {
  params: Promise<{ blogId: string }>;
}

export default async function AdminEditExistingBlogPage({
  params,
}: AdminBlogEditorRouteProperties) {
  await requireServerAdmin(["rnd"]);
  const { blogId: targetBlogIdentifier } = await params;
  const existingBlogRecord = await getAdminBlogById(targetBlogIdentifier);

  return <AdminBlogEditor initialBlog={existingBlogRecord} />;
}
