"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

// Redirects authenticated users to /dashboard and unauthenticated users to /login
export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const destination = isAuthenticated ? "/dashboard" : "/login";
    router.replace(destination);
  }, [isAuthenticated, loading, router]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center space-y-3 px-4">
      <div className="w-8 h-8 border-[3px] border-emerald-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-semibold text-slate-500 animate-pulse">
        Carregando AgroFlow...
      </p>
    </main>
  );
}