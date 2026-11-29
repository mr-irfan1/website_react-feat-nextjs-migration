import Navbar from "@/components/Navbar/Navbar";
import NewsletterBanner from "@/components/NewsletterBanner/NewsletterBanner";
import Footer from "@/components/Footer/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <NewsletterBanner />
      <main className="flex-grow">{children}</main>
      <div className="my-12 mx-auto w-2/3">
        <hr className="border-t-2 border-solid border-[#DFA43A]" />
      </div>
      <Footer />
    </div>
  );
}
