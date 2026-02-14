import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "RiyadhStoneÂ® | Engineered Stone Solutions",
  description: "An engineering-led stone solutions brand delivering trusted results for strategic projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div
        className="font-sans antialiased bg-brand-base text-brand-cream min-h-screen flex flex-col"
       data-site-shell="true">
        <Navbar />
        {/* Main content wrapper */}
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </div>
    </>
  );
}

