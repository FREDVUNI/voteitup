"use client";

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import { FileText, Menu, Users } from "lucide-react";
import Link from "next/link";

export default function DashboardOverview() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const stats = [
    { name: "Total Campaigns", stat: "12", icon: Users },
    { name: "Active Voters", stat: "2,450", icon: Users },
    { name: "Blog Posts", stat: "24", icon: FileText },
  ];

  return (
    <div className="flex">
      {/* Sidebar */}
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Content Area */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Hamburger Menu Button */}
        <button
          className="lg:hidden text-gray-900 mt-4"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>

        <h1 className="text-2xl font-semibold text-gray-900 mb-6 pt-4">
          Dashboard Overview
        </h1>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {stats.map((item) => (
            <div
              key={item.name}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <item.icon
                      className="h-6 w-6 text-gray-400"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {item.name}
                      </dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">
                          {item.stat}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/dashboard/campaigns/new"
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Create New Campaign
            </Link>
            <Link
              href="/dashboard/blog/new"
              className="bg-green-600 hover:bg-green-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Write Blog Post
            </Link>
            <Link
              href="/dashboard/results"
              className="bg-yellow-600 hover:bg-yellow-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              View Results
            </Link>
            <Link
              href="/dashboard/settings"
              className="bg-gray-600 hover:bg-gray-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Manage Settings
            </Link>
          </div>
        </div>

        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Recent Activity
          </h2>
          <ul className="divide-y divide-gray-200">
            <li className="py-4">
              <div className="flex space-x-3">
                <Users className="h-6 w-6 rounded-full text-gray-400" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">
                      New campaign created
                    </h3>
                    <p className="text-sm text-gray-500">2h ago</p>
                  </div>
                  <p className="text-sm text-gray-500">
                    Student Council Elections 2023
                  </p>
                </div>
              </div>
            </li>
            <li className="py-4">
              <div className="flex space-x-3">
                <FileText className="h-6 w-6 rounded-full text-gray-400" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">
                      New blog post published
                    </h3>
                    <p className="text-sm text-gray-500">1d ago</p>
                  </div>
                  <p className="text-sm text-gray-500">
                    5 Tips for Running a Successful School Campaign
                  </p>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
