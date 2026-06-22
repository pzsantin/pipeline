/**
 * ARQUIVO: src/services/pipeline.ts
 * ETAPA 4 - Configuração do Pipeline
 * Este serviço gerencia a ordem das células no fluxo produtivo.
 * O fluxo é armazenado como um documento único 'config' na coleção 'pipeline'.
 */

import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface PipelineConfig {
  sequence: string[]; // Array de IDs de células na ordem do fluxo
  updatedAt?: any;
}

const COLLECTION = "pipeline";
const DOC_ID = "config"; // Singleton, sempre editaremos este mesmo doc

export const pipelineService = {
  // Busca a configuração atual do fluxo
  get: async (): Promise<PipelineConfig | null> => {
    const docRef = doc(db, COLLECTION, DOC_ID);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data() as PipelineConfig;
    }
    return null;
  },

  // Salva ou sobrescreve a sequência do fluxo
  save: async (sequence: string[]): Promise<void> => {
    const docRef = doc(db, COLLECTION, DOC_ID);
    await setDoc(docRef, {
      sequence,
      updatedAt: serverTimestamp(),
    });
  }
};
