import { requireServerAdmin } from "@/lib/auth";
import SideBar from "@/components/AdminSidebar/SideBar";
import { AdminUIProvider } from "@/context/AdminUIContext";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerAdmin();

  return (
    <AdminUIProvider>
      <div className="h-screen w-screen flex bg-[#F5F5F7] text-[#191A1D] overflow-hidden">
        <SideBar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col min-w-0">
          {children}
        </main>
      </div>
    </AdminUIProvider>
  );
}
