import { useState, useEffect, useCallback, useRef } from "react";
import { workOrderService } from "@/services/workOrderService";
import { getErrorMessage } from "@/utils/getErrorMessage";
import type {
  CreateWorkOrderInput,
  WorkOrder,
  WorkOrderStatus,
} from "@/types/sectorService";

// Fetches and creates work orders filtered by workflow status
export function useWorkOrders(status: WorkOrderStatus = "ABERTA") {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refetch = useCallback(async () => {
    if (mountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      const data = await workOrderService.getAll(status);
      if (mountedRef.current) {
        setWorkOrders(data);
      }
    } catch (err: unknown) {
      if (mountedRef.current) {
        setError(getErrorMessage(err, "Erro ao carregar Ordens de Serviço."));
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [status]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const createWorkOrder = async (
    payload: CreateWorkOrderInput,
  ): Promise<WorkOrder> => {
    try {
      const created = await workOrderService.create(payload);
      if (mountedRef.current) {
        setWorkOrders((prev) => [...prev, created]);
      }
      return created;
    } catch (err: unknown) {
      throw new Error(getErrorMessage(err, "Erro ao criar Ordem de Serviço."), {
        cause: err,
      });
    }
  };

  return {
    workOrders,
    loading,
    error,
    refetch,
    createWorkOrder,
  };
}