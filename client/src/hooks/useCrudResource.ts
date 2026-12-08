import { useState, useEffect, useCallback, useRef } from "react";
import { getErrorMessage } from "@/utils/getErrorMessage";

interface CrudService<TItem, TCreate, TUpdate> {
  getAll: () => Promise<TItem[]>;
  create: (payload: TCreate) => Promise<TItem>;
  update: (id: string, payload: TUpdate) => Promise<TItem>;
  delete: (id: string) => Promise<void>;
}

interface CrudMessages {
  loadError: string;
  createError: string;
  updateError: string;
  deleteError: string;
}

// Generic CRUD state hook managing list loading, errors, and optimistic cache updates
export function useCrudResource<
  TItem extends { id: string },
  TCreate,
  TUpdate,
>(service: CrudService<TItem, TCreate, TUpdate>, messages: CrudMessages) {
  const [items, setItems] = useState<TItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const serviceRef = useRef(service);
  const messagesRef = useRef(messages);
  const mountedRef = useRef(true);

  useEffect(() => {
    serviceRef.current = service;
    messagesRef.current = messages;
  }, [service, messages]);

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
      const data = await serviceRef.current.getAll();
      if (mountedRef.current) {
        setItems(data);
      }
    } catch (err: unknown) {
      if (mountedRef.current) {
        setError(getErrorMessage(err, messagesRef.current.loadError));
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const createItem = async (payload: TCreate): Promise<TItem> => {
    try {
      const created = await serviceRef.current.create(payload);
      if (mountedRef.current) {
        setItems((prev) => [...prev, created]);
      }
      return created;
    } catch (err: unknown) {
      throw new Error(getErrorMessage(err, messagesRef.current.createError), {
        cause: err,
      });
    }
  };

  const updateItem = async (id: string, payload: TUpdate): Promise<TItem> => {
    try {
      const updated = await serviceRef.current.update(id, payload);
      if (mountedRef.current) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? updated : item)),
        );
      }
      return updated;
    } catch (err: unknown) {
      throw new Error(getErrorMessage(err, messagesRef.current.updateError), {
        cause: err,
      });
    }
  };

  const deleteItem = async (id: string): Promise<void> => {
    try {
      await serviceRef.current.delete(id);
      if (mountedRef.current) {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err: unknown) {
      throw new Error(getErrorMessage(err, messagesRef.current.deleteError), {
        cause: err,
      });
    }
  };

  return {
    items,
    loading,
    error,
    refetch,
    createItem,
    updateItem,
    deleteItem,
  };
}