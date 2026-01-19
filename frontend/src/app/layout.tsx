import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "Momento - Cryptographic Challenge Platform",
  description: "Master cryptography through interactive challenges and earn rewards",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <Navbar />
          <Sidebar />
          <main className="min-h-screen pt-16 md:pl-64">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
