"use client";

import {
  BarChart,
  Users,
  FileText,
  Settings,
  X,
  LogOut,
  Vote,
  GraduationCap,
  Tag,
  MessageCircle,
  School,
  Mail,
  LifeBuoy,
  TrendingUp,
  Megaphone,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useMessages } from "../context/MessagesContext";

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (state: boolean) => void;
}

const baseNavItems = [
  { href: "/dashboard", label: "Overview", icon: BarChart },
  { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Users },
  { href: "/dashboard/polls", label: "Polls", icon: Vote },
  { href: "/dashboard/blog", label: "Blog Posts", icon: FileText },
  { href: "/dashboard/messages", label: "Messages", icon: MessageCircle },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const voterNavItem = {
  href: "/dashboard/voters",
  label: "Voters",
  icon: GraduationCap,
};

const supportNavItem = {
  href: "/dashboard/support",
  label: "Support",
  icon: LifeBuoy,
};

const superAdminNavItems = [
  { href: "/dashboard", label: "Overview", icon: BarChart },
  { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
  { href: "/dashboard/admin/schools", label: "Schools", icon: School },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/pricing", label: "Pricing", icon: Tag },
  { href: "/dashboard/admin/contact", label: "Contact Messages", icon: Mail },
  { href: "/dashboard/admin/reports", label: "Reports", icon: TrendingUp },
  supportNavItem,
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const Sidebar: React.FC<SidebarProps> = ({
  isSidebarOpen,
  setIsSidebarOpen,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { school, user, logout } = useAuth();
  const { unreadCount, supportUnreadCount } = useMessages();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const navItems = (
    isSuperAdmin
      ? superAdminNavItems
      : isAdmin
        ? [
            ...baseNavItems.slice(0, 4),
            voterNavItem,
            ...baseNavItems.slice(4, 6),
            supportNavItem,
            baseNavItems[6],
          ]
        : baseNavItems
  ).filter((item) => {
    if (item.href === "/dashboard/blog" && school?.plan?.blogEnabled === false)
      return false;
    if (
      item.href === "/dashboard/messages" &&
      school?.plan?.messagingEnabled === false
    )
      return false;
    return true;
  });

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <>
      <div
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 max-w-[85%] flex-col bg-gray-900 p-4 text-white shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center mb-6 py-4">
          <Link
            href="/dashboard"
            onClick={() => setIsSidebarOpen(false)}
            className="flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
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
          </Link>
          <button
            aria-label="Close sidebar"
            title="Close sidebar"
            className="lg:hidden text-gray-400 hover:text-white rounded-md p-1 hover:bg-white/10 transition-colors"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto space-y-1">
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
                  className={`flex items-center gap-2.5 py-2 px-4 rounded-lg transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_-6px_rgba(124,58,237,0.6)]"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.href === "/dashboard/messages" && unreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[10px] font-semibold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                  {item.href === "/dashboard/support" && supportUnreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[10px] font-semibold text-white">
                      {supportUnreadCount > 99 ? "99+" : supportUnreadCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-white/10 pt-4 shrink-0">
          {user && (
            <p className="text-xs text-gray-500 truncate mb-2">
              Signed in as {user.name}
            </p>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full py-2 px-4 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white transition-all"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
