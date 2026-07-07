import Sidebar from "@/components/navSideBar";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Stock Management System",
  description: "Manage your stock inventory efficiently",
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const sidebarCollapsedCookie = cookieStore.get("sidebarCollapsed");
  const isCollapsed = sidebarCollapsedCookie?.value === "true";
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        data-sidebar-collapsed={isCollapsed}
        className="min-h-full flex flex-col bg-gray-100 box-border"
      >
        <AuthProvider>
          <div className="flex w-full">
            <Sidebar initialCollapsed={isCollapsed} />
            <main
              className="grow w-full transition-all duration-300 ease-in-out"
              style={{ paddingLeft: "var(--sidebar-width)" }}
            >
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
