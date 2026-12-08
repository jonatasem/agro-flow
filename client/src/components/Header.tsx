"use client";

import React, { useSyncExternalStore } from "react";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/utils/permission";

interface HeaderUser {
  name?: string;
  role?: string;
  city?: string;
}

interface HeaderProps {
  user: HeaderUser | null;
  onCreateOpen: () => void;
  onSignOut: () => void;
}

const emptySubscribe = () => () => {};

// Returns true only on the client to keep SSR and hydration output consistent
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

// Top navigation bar displaying AgroFlow branding, active user info, and primary actions
export function Header({ user, onCreateOpen, onSignOut }: HeaderProps) {
  const isClient = useIsClient();
  const { hasPermission } = usePermission();

  const canCreate = isClient && hasPermission(PERMISSIONS.WORK_ORDER_CREATE);
  const displayName = isClient ? user?.name || "Colaborador" : "Carregando...";
  const displayRole = isClient ? user?.role || "Sem perfil" : "...";

  return (
    <header className="w-full bg-gradient-to-r from-white via-emerald-50/50 to-teal-50/60 border-b border-emerald-200/80 sticky top-0 z-30 backdrop-blur-xs">
      <div className="max-w-6xl mx-auto px-4 py-3.5 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white font-black text-lg shadow-xs">
            Z
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
                AgroFlow
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 border border-emerald-300/80">
                {displayRole}
              </span>
            </div>
            <p className="text-xs text-slate-600 truncate mt-0.5">
              Colaborador:{" "}
              <span className="font-bold text-emerald-950">{displayName}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {canCreate && (
            <button
              type="button"
              onClick={onCreateOpen}
              className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.99] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>+ Nova O.S.</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sair do sistema"
            className="px-3.5 py-2 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors border border-slate-200 cursor-pointer shrink-0"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}