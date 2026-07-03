/**
 * ARQUIVO: src/services/monitoring.ts
 * SPRINT 2 - Módulo de Apontamento de Produção
 * 
 * Este serviço gerencia os apontamentos de produção no chão de fábrica.
 * Quando um operador registra peças produzidas (exit), o serviço verifica
 * automaticamente se o lote deve avançar para a próxima célula do pipeline.
 * Quando o lote sai da última célula, seu status é marcado como "Concluído".
 */

import { getAll, create, where, orderBy, serverTimestamp } from "./firestore";
import { pipelineService } from "./pipeline";
import { batchService } from "./batches";
import type { Batch } from "./batches";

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
  operatorName?: string; // NOVO: Nome do operador para rastreabilidade legível
  notes?: string; // Observações opcionais
}

const COLLECTION = "production_logs";

/**
 * Calcula o total de peças "exit" (boas) já apontadas para um lote em uma célula.
 */
async function getTotalExitForBatchInCell(batchId: string, cellId: string): Promise<number> {
  const logs = await getAll<ProductionLog>(COLLECTION, [
    where("batchId", "==", batchId),
    where("cellId", "==", cellId),
  ]);
  
  return logs
    .filter(log => log.type === "exit")
    .reduce((sum, log) => sum + log.quantity, 0);
}

/**
 * Calcula o total de refugo para um lote em uma célula.
 */
async function getTotalScrapForBatchInCell(batchId: string, cellId: string): Promise<number> {
  const logs = await getAll<ProductionLog>(COLLECTION, [
    where("batchId", "==", batchId),
    where("cellId", "==", cellId),
  ]);
  
  return logs
    .filter(log => log.type === "scrap")
    .reduce((sum, log) => sum + log.quantity, 0);
}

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

  // Calcula os totais de produção de um lote em uma célula
  getProgressForBatchInCell: async (batchId: string, cellId: string) => {
    const logs = await getAll<ProductionLog>(COLLECTION, [
      where("batchId", "==", batchId),
      where("cellId", "==", cellId),
    ]);
    
    const produced = logs.filter(l => l.type === "exit").reduce((s, l) => s + l.quantity, 0);
    const scrapped = logs.filter(l => l.type === "scrap").reduce((s, l) => s + l.quantity, 0);
    
    return { produced, scrapped };
  },

  /**
   * Registra um novo apontamento de produção.
   * Se for um apontamento de "exit" (peças boas), verifica automaticamente
   * se o total produzido atingiu a meta do lote na célula atual.
   * Se sim, avança o lote para a próxima célula do pipeline (ou conclui o lote).
   */
  logEvent: async (data: Omit<ProductionLog, "id" | "timestamp">) => {
    // 1. Salva o registro no Firestore
    const logId = await create(COLLECTION, {
      ...data,
      timestamp: serverTimestamp()
    });

    // 2. Se for um apontamento de saída (peças boas), verificar a progressão
    if (data.type === "exit") {
      const batch = await batchService.getById(data.batchId);
      if (!batch || batch.status === "Concluído") return logId;

      // Calcula total já produzido nesta célula (incluindo este novo apontamento)
      const totalProduced = await getTotalExitForBatchInCell(data.batchId, data.cellId);

      // Verifica se atingiu a meta do lote
      if (totalProduced >= batch.quantity) {
        // Busca a sequência do pipeline para saber qual é a próxima célula
        const pipeline = await pipelineService.get();
        
        if (pipeline && pipeline.sequence) {
          const currentIndex = pipeline.sequence.indexOf(data.cellId);
          const nextIndex = currentIndex + 1;

          if (nextIndex < pipeline.sequence.length) {
            // Ainda há próxima célula — avança o lote
            await batchService.update(data.batchId, {
              currentCellId: pipeline.sequence[nextIndex]
            });
          } else {
            // Era a última célula — marca o lote como concluído
            await batchService.update(data.batchId, {
              status: "Concluído"
            });
          }
        }
      }
    }

    return logId;
  }
};
