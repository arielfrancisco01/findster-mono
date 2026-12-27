"use client";

import { RequireAuth } from "@/components/auth/require-auth";
import { CitizenSidebar } from "@/components/layout/citizen-sidebar";

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth area="citizen">
      <div className="flex flex-col lg:flex-row min-h-screen bg-background">
        <CitizenSidebar />
        <div className="min-w-0 flex-1">
          <main className="mx-auto max-w-5xl px-4 py-8 md:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
