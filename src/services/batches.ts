/**
 * ARQUIVO: src/services/batches.ts
 * ETAPA 5 - Cadastro de Lotes
 * Serviço de acesso ao Firestore para gerenciar as ordens/lotes de produção.
 */

import { getAll, getById, create, update, remove, orderBy } from "./firestore";

export type BatchStatus = "Em andamento" | "Pausado" | "Concluído";

export interface Batch {
  id?: string;
  productName: string; // Nome do produto
  quantity: number;    // Quantidade total a ser produzida
  status: BatchStatus; // Status do lote
  currentCellId: string; // ID da célula onde o lote se encontra atualmente
  startDate: string;   // Data de início (YYYY-MM-DD)
  createdAt?: any;
  updatedAt?: any;
}

const COLLECTION = "batches";

export const batchService = {
  // Lista todos os lotes ordenados pela data de criação
  getAll: () => getAll<Batch>(COLLECTION, [orderBy("createdAt", "desc")]),
  
  getById: (id: string) => getById<Batch>(COLLECTION, id),
  
  create: (data: Omit<Batch, "id" | "createdAt" | "updatedAt">) => create(COLLECTION, data),
  
  update: (id: string, data: Partial<Omit<Batch, "id" | "createdAt" | "updatedAt">>) => update(COLLECTION, id, data),
  
  remove: (id: string) => remove(COLLECTION, id)
};
