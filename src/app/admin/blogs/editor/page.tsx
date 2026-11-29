import { requireServerAdmin } from "@/lib/auth";
import AdminBlogEditor from "@/views/admin/AdminBlogEditor";

export default async function AdminCreateNewBlogPage() {
  await requireServerAdmin(["rnd"]);
  return <AdminBlogEditor />;
}
