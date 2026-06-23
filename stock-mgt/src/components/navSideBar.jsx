"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingBag,
  GitCompare,
  UsersRound,
  CircleUserRound,
  KeyRound,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const router = useRouter();

  useEffect(() => {
    async function getProfileData() {
      try {
        const res = await fetch("/api/auth/profile");
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (err) {
        console.error("Failed to load profile details", err);
      } finally {
        setIsLoading(false);
      }
    }

    if (pathname !== "/login" && pathname !== "/") {
      getProfileData();
    }
  }, [pathname]);

  if (pathname === "/login" || pathname === "/") return null;

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });

      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout Failed:", error);
    }
  };

  const menuItems = [
    { name: "Dashboard", href: "/dashboard/stock", icon: LayoutDashboard },
    { name: "Stock Mgt", href: "/stock", icon: Package },
    { name: "Category Mgt", href: "/categories", icon: Tag },
    { name: "Purchases", href: "/purchases", icon: ShoppingBag },
    { name: "Compare Stock", href: "/compare", icon: GitCompare },
    { name: "User Mgt", href: "/users", icon: UsersRound },
  ];

  return (
    <aside
      style={{ width: "var(--sidebar-width)" }}
      className={`h-screen bg-gray-900 text-white fixed left-0 top-0 flex flex-col transition-all duration-300 ease-in-out
            ${isCollapsed ? "is-sidebar-collapsed" : ""}`}
    >
      <div
        className={`flex items-center py-7 ${!isCollapsed ? "justify-between px-6" : "justify-center"} border-b mb-3`}
      >
        {!isCollapsed && <h1 className="text-xl font-bold">Stock Mgt</h1>}
        <button onClick={() => setIsCollapsed(!isCollapsed)}>
          {!isCollapsed ? (
            <ChevronLeft size={20} />
          ) : (
            <ChevronRight size={20} />
          )}
        </button>
      </div>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center text-gray-300 gap-3 mx-4 py-3 mb-2 rounded-lg
                            ${isCollapsed ? "justify-center" : ""}
                            ${isActive ? "bg-blue-600 text-white" : "hover:bg-gray-600"}`}
            >
              <Icon size={25} className={`${isCollapsed ? "" : "ml-3"}`}></Icon>
              {!isCollapsed && <span className="nav-text">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="w-full flex flex-col mt-auto border-t py-4">
        <div
          className={`w-full flex items-center gap-3 mb-5
                    ${isCollapsed ? "justify-center" : "justify-start mx-4"}`}
        >
          <div className="w-12 h-12 rounded-full bg-gray-600 flex justify-center items-center">
            {isLoading ? (
              <LoaderCircle size={35} className="animate-spin" />
            ) : (
              <CircleUserRound size={35} />
            )}
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              {isLoading ? (
                <div>
                  <p>Loading...</p>
                </div>
              ) : (
                <div>
                  <p>{profile?.name}</p>
                  <p className="text-[14px] text-gray-300">{profile?.email}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <Link
          href="/password"
          className={`w-full flex items-center gap-3 mb-4 text-gray-300
                    ${isCollapsed ? "justify-center" : "justify-start mx-8"}`}
        >
          <KeyRound size={20} />
          {!isCollapsed && <p>Change Password</p>}
        </Link>

        <button
          onClick={handleLogout}
          className={`flex items-center text-gray-300 gap-3 mx-4 py-3 mb-2 rounded-lg
                    ${isCollapsed ? "justify-center" : "justify-start pl-4"} hover:bg-gray-600`}
        >
          <LogOut size={20}></LogOut>
          {!isCollapsed && <p>Logout</p>}
        </button>
      </div>
    </aside>
  );
}
