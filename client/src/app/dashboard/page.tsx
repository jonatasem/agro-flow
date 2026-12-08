"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useWorkOrders } from "@/hooks/useWorkOrders";
import { Header } from "@/components/Header";
import { WorkOrderTable } from "@/components/WorkOrderTable";
import { CreateWorkOrderModal } from "@/components/CreateWorkOrderModal";
import type { SectorService, WorkOrderStatus } from "@/types/sectorService";

const FILTER_OPTIONS: { label: string; value: WorkOrderStatus }[] = [
  { label: "Abertas", value: "ABERTA" },
  { label: "Concluídas", value: "FINALIZADA" },
];

// Main operational dashboard displaying work orders by status filter
export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading, signOut } = useAuth();
  const router = useRouter();

  const [statusFilter, setStatusFilter] = useState<WorkOrderStatus>("ABERTA");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingSector, setEditingSector] = useState<{
    sector: SectorService;
    fleet: string;
  } | null>(null);

  const { workOrders, loading, error, refetch } = useWorkOrders(statusFilter);

  // Redirects unauthenticated users back to the login route once auth state settles
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 text-emerald-700 flex items-center justify-center text-xs font-bold">
        Carregando sessão...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/60 text-slate-900 flex flex-col">
      <Header
        user={user}
        onCreateOpen={() => {
          setEditingSector(null);
          setIsCreateModalOpen(true);
        }}
        onSignOut={signOut}
      />

      <main className="w-full max-w-6xl mx-auto px-4 py-4 sm:px-6 sm:py-6 space-y-4 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center justify-between gap-1.5 bg-white p-1.5 rounded-2xl border border-emerald-200/90 shadow-xs w-full sm:w-fit">
            {FILTER_OPTIONS.map((option) => {
              const isActive = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatusFilter(option.value)}
                  className={`flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs"
                      : "text-emerald-900/75 hover:text-emerald-950 hover:bg-emerald-50/70"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {!loading && !error && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-emerald-200/80 shadow-2xs text-xs font-semibold text-emerald-900">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                {workOrders.length}{" "}
                {workOrders.length === 1
                  ? "Ordem de Serviço"
                  : "Ordens de Serviço"}
              </span>
            </div>
          )}
        </div>

        {loading && (
          <div className="bg-white border border-emerald-200/80 rounded-2xl p-10 text-center text-emerald-800/80 font-semibold text-xs shadow-2xs">
            Carregando Ordens de Serviço...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-xs p-4 rounded-xl text-center font-semibold"
          >
            {error}
          </div>
        )}

        {!loading && !error && workOrders.length === 0 && (
          <div className="bg-white border border-emerald-200/80 rounded-2xl p-10 text-center text-slate-600 text-xs font-medium shadow-2xs">
            Nenhuma Ordem de Serviço encontrada para este filtro.
          </div>
        )}

        {!loading && !error && workOrders.length > 0 && (
          <WorkOrderTable
            workOrders={workOrders}
            onEditSector={(sector, fleet) => {
              setEditingSector({ sector, fleet });
              setIsCreateModalOpen(true);
            }}
            onRefresh={refetch}
          />
        )}
      </main>

      <CreateWorkOrderModal
        isOpen={isCreateModalOpen}
        editingSector={editingSector}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingSector(null);
        }}
        onCreated={() => {
          void refetch();
        }}
      />
    </div>
  );
}