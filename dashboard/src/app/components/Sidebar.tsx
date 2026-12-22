"use client";

import { BarChart, Users, FileText, Settings, Menu, LogOut, Vote } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (state: boolean) => void;
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: BarChart },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Users },
  { href: "/dashboard/polls", label: "Polls", icon: Vote },
  { href: "/dashboard/blog", label: "Blog Posts", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const Sidebar: React.FC<SidebarProps> = ({
  isSidebarOpen,
  setIsSidebarOpen,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { school, user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div
      className={`${
        isSidebarOpen ? "block" : "hidden"
      } lg:flex lg:flex-col w-64 h-screen bg-gray-900 text-white p-4 fixed inset-0 z-10 lg:static`}
    >
      <div className="flex justify-between items-center mb-6 py-4">
        <div className="flex items-center gap-2">
          <Image
            src="/images/logo-icon.png"
            alt="VoteItUp logo"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
          />
          <div>
            <h2 className="text-xl font-semibold leading-tight">VoteItUp</h2>
            {school && (
              <p className="text-xs text-gray-400 truncate max-w-[9rem]">
                {school.name}
              </p>
            )}
          </div>
        </div>
        <button
          className="lg:hidden text-white"
          onClick={() => setIsSidebarOpen(false)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
      <ul className="flex-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-2 py-2 px-4 rounded mb-1 transition ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-gray-800 pt-4">
        {user && (
          <p className="text-xs text-gray-400 truncate mb-2">
            Signed in as {user.name}
          </p>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full py-2 px-4 rounded text-gray-300 hover:bg-gray-800 hover:text-white transition"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
