"use client";

import { RequireAuth } from "@/components/auth/require-auth";
import { AdminSidebar } from "@/components/layout/admin-sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth area="staff">
      <div className="flex flex-col lg:flex-row min-h-screen bg-background">
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
