/**
 * ARQUIVO: src/services/cells.ts
 * ETAPA 3 - Cadastro de Células
 * Este serviço abstrai as operações CRUD para a coleção 'cells' do Firestore.
 * Qualquer IA que for continuar o trabalho deve utilizar este serviço para manipular células.
 */

import { getAll, getById, create, update, remove, orderBy } from "./firestore";

export interface Cell {
  id?: string;
  name: string; // Nome da célula (ex: Corte, Costura)
  capacity: number; // Capacidade de produção
  manHours: number; // Horas-homem
  machineHours: number; // Horas-máquina
  members: number; // Quantidade de integrantes
  createdAt?: any;
  updatedAt?: any;
}

const COLLECTION = "cells";

export const cellService = {
  // Lista todas as células ordenadas por nome
  getAll: () => getAll<Cell>(COLLECTION, [orderBy("name", "asc")]),
  
  // Busca uma célula específica pelo ID
  getById: (id: string) => getById<Cell>(COLLECTION, id),
  
  // Cria uma nova célula (ID e Timestamps são gerados automaticamente pelo firestore.ts)
  create: (data: Omit<Cell, "id" | "createdAt" | "updatedAt">) => create(COLLECTION, data),
  
  // Atualiza uma célula existente
  update: (id: string, data: Partial<Omit<Cell, "id" | "createdAt" | "updatedAt">>) => update(COLLECTION, id, data),
  
  // Remove uma célula
  remove: (id: string) => remove(COLLECTION, id)
};
