"use client";

import React, { useState } from "react";
import { formatRepairTime } from "@/utils/formatRepairTime";
import type { SectorService, WorkOrder } from "@/types/sectorService";

interface SectorExpandedPanelProps {
  order: WorkOrder;
  sector: SectorService;
  canExecute: boolean;
  isLoading: boolean;
  hasActiveAction: boolean;
  onEditSector: (sector: SectorService, fleet: string) => void;
  onDeleteSector: (sectorId: string) => Promise<void>;
  onStartRepair: (sectorId: string) => Promise<void>;
  onPauseRepair: (sectorId: string, motivo: string) => Promise<void>;
  onResumeRepair: (sectorId: string) => Promise<void>;
  onFinishRepair: (
    sectorId: string,
    solucao: string,
    causa?: string,
  ) => Promise<void>;
}

// Formats ISO timestamps into short pt-BR date and time strings
function formatDateTime(dateString?: string | null): string | null {
  if (!dateString) return null;
  return new Date(dateString).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Expandable details and action panel for an individual sector service
export const SectorExpandedPanel: React.FC<SectorExpandedPanelProps> = ({
  order,
  sector,
  canExecute,
  isLoading,
  hasActiveAction,
  onEditSector,
  onDeleteSector,
  onStartRepair,
  onPauseRepair,
  onResumeRepair,
  onFinishRepair,
}) => {
  const [solucao, setSolucao] = useState("");
  const [causa, setCausa] = useState("");
  const [motivoPausa, setMotivoPausa] = useState("");
  const [showPauseBox, setShowPauseBox] = useState(false);

  const isFinished =
    sector.status === "FINALIZADO" || order.status === "FINALIZADA";

  const pausesCount = sector.pauses?.length ?? 0;
  const lastPause = pausesCount > 0 ? sector.pauses?.[pausesCount - 1] : null;
  const lastPauseDate = formatDateTime(lastPause?.pausedAt);

  const openedByName = sector.criador?.name || "Não informado";
  const maintenanceByName = sector.tecnicoResponsavel?.name || "Aguardando atribuição";

  // Submits technical solution and optional root cause to finish the sector
  const handleFinish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!solucao.trim()) return;
    await onFinishRepair(sector.id, solucao.trim(), causa.trim() || undefined);
    setSolucao("");
    setCausa("");
  };

  // Submits pause reason and closes the pause input box
  const handlePause = async () => {
    if (!motivoPausa.trim()) return;
    await onPauseRepair(sector.id, motivoPausa.trim());
    setMotivoPausa("");
    setShowPauseBox(false);
  };

  return (
    <div className="p-3.5 sm:p-4 bg-linear-to-br from-emerald-50/75 via-teal-50/45 to-emerald-50/60 border-t border-emerald-200/80 space-y-3 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {/* Grupo 1: Quem abriu a O.S. e contexto operacional */}
        <div className="bg-white/95 p-3 rounded-xl border border-emerald-200/80 text-slate-700 shadow-2xs space-y-1.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            Abertura &amp; Operação
          </span>
          <div>
            <span className="font-bold text-emerald-950">Abertura da O.S.:</span>{" "}
            <span>{openedByName}</span>
          </div>
          <div>
            <span className="font-bold text-emerald-950">Operador:</span>{" "}
            <span>
              {sector.operator?.name
                ? `${sector.operator.name}${
                    sector.operator.registration
                      ? ` (#${sector.operator.registration})`
                      : ""
                  }`
                : "Não informado"}
            </span>
          </div>
          <div>
            <span className="font-bold text-emerald-950">Local:</span>{" "}
            <span>
              {sector.qth} • {sector.city}
            </span>
          </div>
        </div>

        {/* Grupo 2: Quem está realizando / responsável pela manutenção */}
        <div className="bg-white/95 p-3 rounded-xl border border-teal-200/80 text-slate-700 shadow-2xs space-y-1.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-800">
            Realização da Manutenção
          </span>
          <div>
            <span className="font-bold text-teal-950">
              {sector.status === "EM_MANUTENCAO"
                ? "Realizando agora:"
                : "Técnico responsável:"}
            </span>{" "}
            <span>{maintenanceByName}</span>
          </div>
          <div>
            <span className="font-bold text-teal-950">Situação:</span>{" "}
            <span>{sector.status.replaceAll("_", " ")}</span>
          </div>
          {sector.dataInicioManutencao && (
            <div>
              <span className="font-bold text-teal-950">Início:</span>{" "}
              <span>{formatDateTime(sector.dataInicioManutencao)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/95 p-3 rounded-xl border border-teal-200/80 text-slate-800 shadow-2xs">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-800 mb-1">
          Relato do QRU / Falha
        </span>
        <p className="leading-relaxed">{sector.qruDescricao}</p>
      </div>

      {sector.status === "PAUSADO" && (
        <div className="bg-amber-100/85 p-3 rounded-xl border border-amber-300 text-amber-950 space-y-1 shadow-2xs">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-900 mb-0.5">
            Motivo da Pausa
          </span>
          <p className="font-medium">
            {sector.motivoPausa || "Aguardando peças/instruções"}
          </p>
          {(pausesCount > 0 || lastPauseDate) && (
            <p className="text-[11px] text-amber-900/85">
              {pausesCount > 0 ? `Pausas registradas: ${pausesCount}` : ""}
              {pausesCount > 0 && lastPauseDate ? " • " : ""}
              {lastPauseDate ? `Última pausa: ${lastPauseDate}` : ""}
            </p>
          )}
        </div>
      )}

      {sector.solucaoTecnico && (
        <div className="bg-emerald-100/75 p-3 rounded-xl border border-emerald-300 text-emerald-950 space-y-1.5 shadow-2xs">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-900">
            Solução Aplicada
          </span>
          <p className="font-semibold leading-relaxed">
            {sector.solucaoTecnico}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-emerald-900 pt-1.5 border-t border-emerald-300/70">
            <span>
              <strong>Realizado por:</strong> {maintenanceByName}
            </span>
            {sector.tipoCausa && (
              <span>
                <strong>Causa:</strong> {sector.tipoCausa}
              </span>
            )}
            {sector.tempoManutencao != null && (
              <span>
                <strong>Tempo:</strong> {formatRepairTime(sector.tempoManutencao)}
              </span>
            )}
            {sector.dataInicioManutencao && (
              <span>
                <strong>Início:</strong>{" "}
                {formatDateTime(sector.dataInicioManutencao)}
              </span>
            )}
            {sector.dataFimManutencao && (
              <span>
                <strong>Fim:</strong> {formatDateTime(sector.dataFimManutencao)}
              </span>
            )}
          </div>
        </div>
      )}

      {!isFinished && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          {canExecute ? (
            <div className="flex flex-wrap gap-2">
              {sector.status === "AGUARDANDO_MANUTENCAO" && (
                <button
                  type="button"
                  disabled={hasActiveAction}
                  onClick={() => onStartRepair(sector.id)}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? "Iniciando..." : "Iniciar Manutenção"}
                </button>
              )}

              {sector.status === "EM_MANUTENCAO" && !showPauseBox && (
                <button
                  type="button"
                  disabled={hasActiveAction}
                  onClick={() => setShowPauseBox(true)}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-amber-100 hover:bg-amber-200/80 text-amber-900 border border-amber-300 font-bold rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Pausar Atendimento
                </button>
              )}

              {sector.status === "PAUSADO" && (
                <button
                  type="button"
                  disabled={hasActiveAction}
                  onClick={() => onResumeRepair(sector.id)}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? "Retomando..." : "Retomar Atendimento"}
                </button>
              )}
            </div>
          ) : (
            <div />
          )}

          <div className="flex gap-2">
            <button
              type="button"
              disabled={hasActiveAction}
              onClick={() => onEditSector(sector, order.equipment?.fleet || "")}
              className="flex-1 sm:flex-none px-3 py-2 bg-white hover:bg-teal-50 border border-teal-200 text-teal-900 font-semibold rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              Editar Setor
            </button>
            <button
              type="button"
              disabled={hasActiveAction}
              onClick={() => onDeleteSector(sector.id)}
              className="flex-1 sm:flex-none px-3 py-2 bg-white hover:bg-red-50 border border-red-200 text-red-700 font-semibold rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              Remover
            </button>
          </div>
        </div>
      )}

      {!isFinished &&
        canExecute &&
        sector.status === "EM_MANUTENCAO" &&
        showPauseBox && (
          <div className="p-3 bg-amber-100/80 border border-amber-300 rounded-xl flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label="Motivo da pausa"
              placeholder="Motivo da pausa (ex: Aguardando peça)..."
              value={motivoPausa}
              onChange={(e) => setMotivoPausa(e.target.value)}
              className="flex-1 p-2.5 bg-white border border-amber-300 rounded-xl text-xs focus:outline-none focus:border-amber-600"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPauseBox(false)}
                className="flex-1 sm:flex-none px-3 py-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-900 font-bold rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={hasActiveAction || !motivoPausa.trim()}
                onClick={handlePause}
                className="flex-1 sm:flex-none px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl disabled:opacity-50 cursor-pointer"
              >
                Confirmar Pausa
              </button>
            </div>
          </div>
        )}

      {!isFinished && canExecute && sector.status === "EM_MANUTENCAO" && (
        <form
          onSubmit={handleFinish}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1"
        >
          <input
            type="text"
            required
            aria-label="Solução técnica aplicada"
            placeholder="Solução técnica aplicada... *"
            value={solucao}
            onChange={(e) => setSolucao(e.target.value)}
            disabled={hasActiveAction}
            className="p-2.5 bg-white border border-emerald-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
          />
          <input
            type="text"
            aria-label="Tipo de causa"
            placeholder="Tipo de causa (opcional)"
            value={causa}
            onChange={(e) => setCausa(e.target.value)}
            disabled={hasActiveAction}
            className="p-2.5 bg-white border border-emerald-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={hasActiveAction || !solucao.trim()}
            className="py-2.5 px-4 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Finalizando..." : "Finalizar Atendimento"}
          </button>
        </form>
      )}
    </div>
  );
};