import type { Metadata } from "next";
import "@/index.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "RaSoR | Ramanujan Society of Research, IIT Madras",
  description:
    "Ramanujan Society of Research (RaSoR) — Official Research Society of IIT Madras BS Degree.",
  icons: {
    icon: "/logorasor.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">
        <AuthProvider>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
