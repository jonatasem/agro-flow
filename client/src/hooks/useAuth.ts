import { useContext } from "react";
import { AuthContext, type AuthContextType } from "@/contexts/AuthContext";

// Returns the active authentication context or throws outside AuthProvider
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider.");
  }
  return context;
}