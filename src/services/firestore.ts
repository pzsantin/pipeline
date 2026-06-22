/**
 * Serviço genérico do Firestore
 * 
 * Funções utilitárias reutilizáveis para operações CRUD no Firestore.
 * Cada entidade do sistema (células, lotes, etc.) terá seu próprio
 * serviço que importa e utiliza estas funções base.
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  type DocumentData,
  type QueryConstraint,
  type WithFieldValue,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * Busca todos os documentos de uma coleção, com filtros opcionais.
 */
export async function getAll<T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<(T & { id: string })[]> {
  const ref = collection(db, collectionName);
  const q = constraints.length > 0 ? query(ref, ...constraints) : query(ref);
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as T),
  }));
}

/**
 * Busca um documento específico por ID.
 */
export async function getById<T>(
  collectionName: string,
  id: string
): Promise<(T & { id: string }) | null> {
  const docRef = doc(db, collectionName, id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) return null;

  return {
    id: snapshot.id,
    ...(snapshot.data() as T),
  };
}

/**
 * Cria um novo documento na coleção.
 * Adiciona automaticamente createdAt e updatedAt.
 */
export async function create<T extends DocumentData>(
  collectionName: string,
  data: WithFieldValue<T>
): Promise<string> {
  const ref = collection(db, collectionName);
  const docRef = await addDoc(ref, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Atualiza um documento existente por ID.
 * Atualiza automaticamente o campo updatedAt.
 */
export async function update<T extends DocumentData>(
  collectionName: string,
  id: string,
  data: Partial<WithFieldValue<T>>
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Remove um documento por ID.
 */
export async function remove(
  collectionName: string,
  id: string
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await deleteDoc(docRef);
}

// Re-exporta utilitários do Firestore para uso nos serviços específicos
export { where, orderBy, query, collection, serverTimestamp };
