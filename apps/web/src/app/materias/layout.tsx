import Link from "next/link";

import { AuthGate } from "@/components/auth-gate";

export default function MateriasLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="flex flex-1 flex-col">
        <header className="border-b border-black/10 px-8 py-4 dark:border-white/20">
          <Link href="/" className="text-sm underline">
            ← Página inicial
          </Link>
          <h1 className="mt-1 text-lg font-semibold">Matérias</h1>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </AuthGate>
  );
}
