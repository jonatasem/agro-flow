"use client";

import React, { useState } from "react";
import { workOrderService } from "@/services/workOrderService";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/utils/permission";
import { SectorExpandedPanel } from "./SectorExpandedPanel";
import type {
  SectorService,
  SectorStatus,
  WorkOrder,
} from "@/types/sectorService";

interface WorkOrderTableProps {
  workOrders: WorkOrder[];
  onEditSector: (sector: SectorService, fleet: string) => void;
  onRefresh: () => void;
}

const SECTOR_STATUS_STYLES: Record<
  SectorStatus,
  { badge: string; dot: string; label: string }
> = {
  FINALIZADO: {
    badge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    dot: "bg-emerald-600",
    label: "Finalizado",
  },
  EM_MANUTENCAO: {
    badge: "bg-amber-100 text-amber-900 border-amber-300",
    dot: "bg-amber-600",
    label: "Em manutenção",
  },
  PAUSADO: {
    badge: "bg-orange-100 text-orange-900 border-orange-300",
    dot: "bg-orange-600",
    label: "Pausado",
  },
  AGUARDANDO_MANUTENCAO: {
    badge: "bg-teal-100/80 text-teal-900 border-teal-300",
    dot: "bg-teal-600",
    label: "Aguardando",
  },
};

const SECTOR_ACCENT_STYLES = [
  { border: "border-l-4 border-l-emerald-500", title: "text-emerald-800" },
  { border: "border-l-4 border-l-teal-500", title: "text-teal-800" },
  { border: "border-l-4 border-l-amber-500", title: "text-amber-800" },
  { border: "border-l-4 border-l-cyan-600", title: "text-cyan-800" },
];

// Resolves a consistent accent style per sector name so operators spot sectors quickly
function getSectorAccent(sectorName: string) {
  let hash = 0;
  for (let i = 0; i < sectorName.length; i += 1) {
    hash = (hash * 31 + sectorName.charCodeAt(i)) >>> 0;
  }
  return (
    SECTOR_ACCENT_STYLES[hash % SECTOR_ACCENT_STYLES.length] ??
    SECTOR_ACCENT_STYLES[0]!
  );
}

// Renders work orders grouped by OS/fleet with colorful alternating sector rows
export const WorkOrderTable: React.FC<WorkOrderTableProps> = ({
  workOrders,
  onEditSector,
  onRefresh,
}) => {
  const { hasPermission } = usePermission();
  const canExecute = hasPermission(PERMISSIONS.WORK_ORDER_EXECUTE);

  const [expandedSectorId, setExpandedSectorId] = useState<string | null>(null);
  const [loadingSectorId, setLoadingSectorId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  // Executes a sector mutation, refreshes parent list, and surfaces any error
  const runAction = async (
    sectorId: string,
    fallbackMessage: string,
    operation: () => Promise<unknown>,
  ) => {
    setActionError("");
    try {
      setLoadingSectorId(sectorId);
      await operation();
      onRefresh();
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, fallbackMessage));
    } finally {
      setLoadingSectorId(null);
    }
  };

  // Renders quick start or resume button for an individual sector
  const renderPrimaryAction = (
    sector: SectorService,
    isFinished: boolean,
    isLoading: boolean,
    hasActiveAction: boolean,
  ) => {
    if (isFinished || !canExecute) return null;

    if (sector.status === "AGUARDANDO_MANUTENCAO") {
      return (
        <button
          type="button"
          disabled={hasActiveAction}
          onClick={() =>
            runAction(sector.id, "Erro ao iniciar manutenção.", () =>
              workOrderService.startSector(sector.id),
            )
          }
          className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-lg transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? "..." : "Iniciar"}
        </button>
      );
    }

    if (sector.status === "PAUSADO") {
      return (
        <button
          type="button"
          disabled={hasActiveAction}
          onClick={() =>
            runAction(sector.id, "Erro ao retomar atendimento.", () =>
              workOrderService.resumeSector(sector.id),
            )
          }
          className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs rounded-lg transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? "..." : "Retomar"}
        </button>
      );
    }

    return null;
  };

  // Renders expanded maintenance details panel for a sector
  const renderExpandedPanel = (
    order: WorkOrder,
    sector: SectorService,
    isLoading: boolean,
    hasActiveAction: boolean,
  ) => (
    <SectorExpandedPanel
      order={order}
      sector={sector}
      canExecute={canExecute}
      isLoading={isLoading}
      hasActiveAction={hasActiveAction}
      onEditSector={onEditSector}
      onDeleteSector={(sectorId) =>
        runAction(sectorId, "Erro ao remover setor.", () =>
          workOrderService.deleteSector(sectorId),
        )
      }
      onStartRepair={(sectorId) =>
        runAction(sectorId, "Erro ao iniciar manutenção.", () =>
          workOrderService.startSector(sectorId),
        )
      }
      onPauseRepair={(sectorId, motivo) =>
        runAction(sectorId, "Erro ao pausar atendimento.", () =>
          workOrderService.pauseSector(sectorId, motivo),
        )
      }
      onResumeRepair={(sectorId) =>
        runAction(sectorId, "Erro ao retomar atendimento.", () =>
          workOrderService.resumeSector(sectorId),
        )
      }
      onFinishRepair={(sectorId, solucaoTecnico, tipoCausa) =>
        runAction(sectorId, "Erro ao finalizar manutenção.", () =>
          workOrderService.finishSector(sectorId, {
            solucaoTecnico,
            tipoCausa,
          }),
        )
      }
    />
  );

  let visualRowIndex = 0;

  return (
    <div className="space-y-3">
      {actionError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-3"
        >
          <span className="font-medium">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="font-bold underline cursor-pointer shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {workOrders.length === 0 ? (
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-6 text-center text-xs text-slate-500">
          Nenhuma Ordem de Serviço encontrada para o filtro selecionado.
        </div>
      ) : (
        <>
          {/* Mobile-first: 1 card per work order with colorful alternating sector items inside */}
          <div className="space-y-3 md:hidden">
            {workOrders.map((order) => {
              const sectors = order.setores ?? [];

              return (
                <div
                  key={order.id}
                  className="bg-white border border-emerald-200/90 rounded-2xl overflow-hidden shadow-xs"
                >
                  <div className="p-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 to-teal-50/70">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-slate-900">
                          #{order.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                          Frota #{order.equipment?.fleet || "N/A"}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-teal-800 bg-white/80 px-2 py-0.5 rounded-full border border-teal-200/80">
                        {sectors.length}{" "}
                        {sectors.length === 1 ? "setor" : "setores"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      {order.equipment?.name || "Equipamento Desconhecido"}
                    </p>
                  </div>

                  <div className="divide-y divide-emerald-100/80">
                    {sectors.map((sector, sectorIdx) => {
                      const isExpanded = expandedSectorId === sector.id;
                      const isFinished =
                        sector.status === "FINALIZADO" ||
                        order.status === "FINALIZADA";
                      const isLoading = loadingSectorId === sector.id;
                      const hasActiveAction = loadingSectorId !== null;
                      const statusStyle =
                        SECTOR_STATUS_STYLES[sector.status] ??
                        SECTOR_STATUS_STYLES.AGUARDANDO_MANUTENCAO;
                      const accentStyle = getSectorAccent(sector.setor);
                      const rowBg =
                        sectorIdx % 2 === 0
                          ? "bg-emerald-50/75"
                          : "bg-teal-50/35";

                      return (
                        <div
                          key={sector.id}
                          className={`${rowBg} ${accentStyle.border} transition-colors`}
                        >
                          <div className="p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-extrabold ${accentStyle.title}`}
                              >
                                {sector.setor}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-bold rounded-full shrink-0 ${statusStyle.badge}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}
                                />
                                {statusStyle.label}
                              </span>
                            </div>

                            <div className="text-xs text-slate-700 space-y-1 bg-white/90 p-2.5 rounded-xl border border-emerald-200/60">
                              <div className="text-[11px] text-emerald-900/75 font-semibold">
                                {sector.qth} • {sector.city}
                              </div>
                              <p className="text-slate-800 line-clamp-2">
                                {sector.qruDescricao}
                              </p>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-0.5">
                              {renderPrimaryAction(
                                sector,
                                isFinished,
                                isLoading,
                                hasActiveAction,
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSectorId(
                                    isExpanded ? null : sector.id,
                                  )
                                }
                                className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                              >
                                {isExpanded ? "Fechar" : "Detalhes"}
                              </button>
                            </div>
                          </div>

                          {isExpanded &&
                            renderExpandedPanel(
                              order,
                              sector,
                              isLoading,
                              hasActiveAction,
                            )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop: 1 grouped row/section per work order with alternating colorful rows */}
          <div className="hidden md:block bg-white border border-emerald-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50 border-b border-emerald-200/90 text-[11px] font-bold uppercase tracking-wider text-emerald-950/80">
                    <th className="py-3 px-4">OS / Frota</th>
                    <th className="py-3 px-4">Equipamento</th>
                    <th className="py-3 px-4">Setor</th>
                    <th className="py-3 px-4">Local / QRU</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/90 text-xs">
                  {workOrders.map((order) => {
                    const sectors = order.setores ?? [];
                    const rowSpan = Math.max(sectors.length, 1);

                    return sectors.map((sector, index) => {
                      const isFirstInOrder = index === 0;
                      const isExpanded = expandedSectorId === sector.id;
                      const isFinished =
                        sector.status === "FINALIZADO" ||
                        order.status === "FINALIZADA";
                      const isLoading = loadingSectorId === sector.id;
                      const hasActiveAction = loadingSectorId !== null;
                      const statusStyle =
                        SECTOR_STATUS_STYLES[sector.status] ??
                        SECTOR_STATUS_STYLES.AGUARDANDO_MANUTENCAO;
                      const accentStyle = getSectorAccent(sector.setor);

                      const currentRowBg =
                        visualRowIndex % 2 === 0
                          ? "bg-emerald-50/80"
                          : "bg-white";
                      visualRowIndex += 1;

                      return (
                        <React.Fragment key={sector.id}>
                          <tr className="transition-colors">
                            {isFirstInOrder && (
                              <>
                                <td
                                  rowSpan={rowSpan}
                                  className="py-3.5 px-4 whitespace-nowrap align-top border-r border-emerald-100 bg-gradient-to-b from-emerald-50/60 to-white"
                                >
                                  <div className="font-mono font-extrabold text-slate-900">
                                    #{order.id.slice(-6).toUpperCase()}
                                  </div>
                                  <div className="inline-block mt-1 text-[11px] font-mono font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                                    Frota #{order.equipment?.fleet || "N/A"}
                                  </div>
                                </td>

                                <td
                                  rowSpan={rowSpan}
                                  className="py-3.5 px-4 font-bold text-slate-800 align-top border-r border-emerald-100 bg-gradient-to-b from-emerald-50/60 to-white"
                                >
                                  {order.equipment?.name ||
                                    "Equipamento Desconhecido"}
                                </td>
                              </>
                            )}

                            <td
                              className={`py-3.5 px-4 font-extrabold whitespace-nowrap ${currentRowBg} ${accentStyle.border} ${accentStyle.title}`}
                            >
                              {sector.setor}
                            </td>

                            <td
                              className={`py-3.5 px-4 max-w-xs ${currentRowBg}`}
                            >
                              <div className="text-[11px] text-emerald-900/70 font-semibold">
                                {sector.qth} • {sector.city}
                              </div>
                              <div
                                className="truncate text-slate-800 font-medium"
                                title={sector.qruDescricao}
                              >
                                {sector.qruDescricao}
                              </div>
                            </td>

                            <td
                              className={`py-3.5 px-4 whitespace-nowrap ${currentRowBg}`}
                            >
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-bold rounded-full ${statusStyle.badge}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}
                                />
                                {statusStyle.label}
                              </span>
                            </td>

                            <td
                              className={`py-3.5 px-4 whitespace-nowrap text-right ${currentRowBg}`}
                            >
                              <div className="inline-flex items-center gap-2">
                                {renderPrimaryAction(
                                  sector,
                                  isFinished,
                                  isLoading,
                                  hasActiveAction,
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSectorId(
                                      isExpanded ? null : sector.id,
                                    )
                                  }
                                  className="px-3 py-1.5 bg-white hover:bg-emerald-100/70 text-emerald-900 border border-emerald-200 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                                >
                                  {isExpanded ? "Fechar" : "Detalhes"}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr>
                              <td colSpan={isFirstInOrder ? 6 : 4} className="p-0">
                                {renderExpandedPanel(
                                  order,
                                  sector,
                                  isLoading,
                                  hasActiveAction,
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    });
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};