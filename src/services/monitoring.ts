/**
 * ARQUIVO: src/services/monitoring.ts
 * ETAPA 6 - Estrutura de Monitoramento
 * 
 * Este arquivo prepara a base de dados (Firestore) para a próxima Sprint.
 * Ele contém as tipagens e os métodos CRUD para o apontamento de produção.
 * O monitoramento consiste em registrar cada movimentação de um Lote dentro de uma Célula.
 */

import { getAll, create, query, where, orderBy, serverTimestamp } from "./firestore";

// Tipos de movimentação possíveis no chão de fábrica
export type LogType = 
  | "entry"     // Entrada (Lote chegou na célula)
  | "exit"      // Saída (Peças boas produzidas e enviadas para próxima célula)
  | "scrap"     // Refugo (Peças com defeito, perdidas)
  | "leftover"; // Ponta de estoque (Sobras reaproveitáveis)

export interface ProductionLog {
  id?: string;
  batchId: string; // Qual lote está sendo apontado
  cellId: string;  // Em qual célula ocorreu o evento
  type: LogType;   // Qual foi o tipo do evento
  quantity: number; // Quantidade de peças afetadas
  timestamp?: any; // Quando ocorreu
  operatorEmail?: string; // Quem fez o apontamento
  notes?: string; // Observações opcionais
}

const COLLECTION = "production_logs";

export const monitoringService = {
  // Busca todos os logs globais (para dashboards gerenciais)
  getAllLogs: () => getAll<ProductionLog>(COLLECTION, [orderBy("timestamp", "desc")]),

  // Busca o histórico completo de um lote específico
  getLogsByBatch: (batchId: string) => 
    getAll<ProductionLog>(COLLECTION, [
      where("batchId", "==", batchId),
      orderBy("timestamp", "desc")
    ]),

  // Busca os apontamentos de uma célula específica
  getLogsByCell: (cellId: string) => 
    getAll<ProductionLog>(COLLECTION, [
      where("cellId", "==", cellId),
      orderBy("timestamp", "desc")
    ]),

  // Registra um novo apontamento de produção
  logEvent: async (data: Omit<ProductionLog, "id" | "timestamp">) => {
    // Na próxima sprint, este método também deverá disparar gatilhos para 
    // atualizar a "célula atual" do lote e recalcular a eficiência em tempo real.
    return await create(COLLECTION, {
      ...data,
      timestamp: serverTimestamp()
    });
  }
};
