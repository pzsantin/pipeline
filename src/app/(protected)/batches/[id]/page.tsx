"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BatchForm } from "@/components/BatchForm";
import { batchService, Batch } from "@/services/batches";

/**
 * ARQUIVO: src/app/(protected)/batches/[id]/page.tsx
 * ETAPA 5 - Página de Edição de Lotes
 */

export default function EditBatchPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await batchService.getById(id);
        setBatch(data);
      } catch (error) {
        console.error("Erro ao carregar lote", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="p-12 text-center text-muted-foreground bg-card/50 rounded-2xl border border-border">
        Lote não encontrado ou excluído.
      </div>
    );
  }

  return <BatchForm initialData={batch} batchId={id} />;
}
