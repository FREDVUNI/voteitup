// components/Sidebar.tsx

import { BarChart, Users, FileText, Settings, Menu } from "lucide-react";
import Link from "next/link";

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (state: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isSidebarOpen,
  setIsSidebarOpen,
}) => {
  return (
    <div
      className={`${
        isSidebarOpen ? "block" : "hidden"
      } lg:block w-64 h-screen bg-gray-800 text-white p-4 fixed inset-0 z-10 lg:static`}
    >
      <div className="flex justify-between items-center mb-6 py-4">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <button
          className="lg:hidden text-white"
          onClick={() => setIsSidebarOpen(false)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
      <ul>
        <li>
          <Link href="/" className="block py-2 px-4 hover:bg-gray-700 rounded">
            <BarChart className="inline-block mr-2" /> Overview
          </Link>
        </li>
        <li>
          <Link
            href="/dashboard/campaigns"
            className="block py-2 px-4 hover:bg-gray-700 rounded"
          >
            <Users className="inline-block mr-2" /> Campaigns
          </Link>
        </li>
        <li>
          <Link
            href="/dashboard/blog"
            className="block py-2 px-4 hover:bg-gray-700 rounded"
          >
            <FileText className="inline-block mr-2" /> Blog Posts
          </Link>
        </li>
        <li>
          <Link
            href="/dashboard/settings"
            className="block py-2 px-4 hover:bg-gray-700 rounded"
          >
            <Settings className="inline-block mr-2" /> Settings
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
