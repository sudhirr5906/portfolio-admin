import type { Metadata } from "next";
import { ToastContainer } from "@/components/ui/DataPrimitives";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Portfolio Admin Dashboard",
  description: "Content and media management dashboard for Developer Portfolio Platform.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}
