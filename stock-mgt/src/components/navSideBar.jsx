"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingBag,
  GitCompare,
  Users,
  CircleUser,
  KeyRound,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const router = useRouter();

  const { authUser, isLoading } = useAuth();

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
    { name: "Dashboard", href: "/stock", icon: LayoutDashboard },
    { name: "Stock Mgt", href: "/stock/current", icon: Package },
    { name: "Category Mgt", href: "/categories", icon: Tag },
    { name: "Purchases", href: "/purchases", icon: ShoppingBag },
    { name: "Compare Stock", href: "/compare", icon: GitCompare },
    { name: "User Mgt", href: "/users", icon: Users },
  ];

  return (
    <aside
      style={{ width: "var(--sidebar-width)" }}
      className={`h-screen bg-[#1a2332] text-white fixed left-0 top-0 flex flex-col transition-all duration-300 ease-in-out
            ${isCollapsed ? "is-sidebar-collapsed" : ""}`}
    >
      <div
        className={`flex items-center p-6 ${!isCollapsed ? "justify-between" : "justify-center"} border-b border-gray-700`}
      >
        {!isCollapsed && <h1 className="text-xl font-bold">Stock Mgt</h1>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-700 cursor-pointer"
        >
          {!isCollapsed ? (
            <ChevronLeft className="w-5 h-5" />
          ) : (
            <ChevronRight className="w-5 h-5" />
          )}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const today = new Date();
          const currentYearStr = String(today.getFullYear());
          const currentMonthStr = String(today.getMonth() + 1);
          let isActive = false;

          const dynamicMatch = pathname.match(/^\/stock\/(\d+)\/(\d+)/);
          const isYearlyDashboardPath = /^\/stock\/\d+$/.test(pathname);

          if (dynamicMatch) {
            const [_, routeYear, routeMonthId] = dynamicMatch;

            const isCurrentActiveMonth =
              routeYear === currentYearStr && routeMonthId === "20";

            if (item.name === "Stock Mgt") {
              isActive = isCurrentActiveMonth;
            } else if (item.name === "Dashboard") {
              isActive = !isCurrentActiveMonth;
            }
          } else {
            if (item.name === "Dashboard") {
              isActive = pathname === "/stock" || isYearlyDashboardPath;
            } else if (item.name === "Stock Mgt") {
              isActive = pathname.startsWith("/stock/current");
            } else {
              isActive = pathname.startsWith(item.href);
            }
          }
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center font-medium text-gray-300 gap-3 mx-4 px-4 py-3 mb-2 rounded-lg
                            ${isCollapsed ? "justify-center px-0" : ""}
                            ${isActive ? "bg-blue-600 text-white" : "hover:bg-gray-600"}`}
            >
              <Icon className="w-6 h-6 shrink-0"></Icon>
              {!isCollapsed && <span className="font-medium">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="w-full flex flex-col py-4 mt-auto border-t border-gray-700">
        <div
          className={`w-full flex items-center gap-3 mb-6 px-2
                    ${isCollapsed ? "justify-center" : "justify-start px-4"}`}
        >
          <div className="w-12 h-12 rounded-full bg-gray-600 flex justify-center items-center shrink-0">
            {isLoading ? (
              <LoaderCircle size={30} className="animate-spin" />
            ) : (
              <CircleUser className="w-8 h-8 text-gray-300" />
            )}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              {isLoading ? (
                <div>
                  <p>Loading...</p>
                </div>
              ) : (
                <div className="break-words">
                  <p className="text-base">{authUser?.name}</p>
                  <p className="text-sm text-gray-300">{authUser?.email}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <Link
          href="/change-password"
          className={`w-full flex items-center gap-3 mb-3 text-gray-300
                    ${isCollapsed ? "justify-center" : "justify-start mx-8"}`}
        >
          <KeyRound className="w-4 h-4" />
          {!isCollapsed && <p className="text-sm">Change Password</p>}
        </Link>

        <button
          onClick={handleLogout}
          className={`flex items-center text-gray-300 gap-3 mx-4 py-3 rounded-lg cursor-pointer
                    ${isCollapsed ? "justify-center" : "justify-start pl-4"} hover:bg-gray-600`}
        >
          <LogOut className="w-5 h-5"></LogOut>
          {!isCollapsed && <p className="text-base">Logout</p>}
        </button>
      </div>
    </aside>
  );
}
