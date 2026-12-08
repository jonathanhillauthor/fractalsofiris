import { Suspense } from "react";
import { AdminNav, AdminNavFallback } from "@/components/admin/admin-nav";
import { LoadingCards } from "@/components/site/loading";
import { requireAdminPage } from "@/lib/admin";

export const metadata = { title: { default: "Admin", template: "%s · Admin · Fractals of Iris" }, robots: { index: false } };

// Second layer of the admin guard (the first is proxy.ts): checks on the
// server that the admin is signed in before any admin page renders.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return <>{children}</>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Suspense fallback={<LoadingCards label="Checking access…" />}>
        <AdminGate>
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
          {children}
        </AdminGate>
      </Suspense>
    </div>
  );
}
