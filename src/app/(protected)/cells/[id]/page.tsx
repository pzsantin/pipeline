"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CellForm } from "@/components/CellForm";
import { cellService, Cell } from "@/services/cells";

/**
 * ARQUIVO: src/app/(protected)/cells/[id]/page.tsx
 * ETAPA 3 - Página de Edição de Célula
 * O '[id]' no nome da pasta faz o Next.js passar o ID dinâmico via params.
 */

export default function EditCellPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [cell, setCell] = useState<Cell | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await cellService.getById(id);
        setCell(data);
      } catch (error) {
        console.error("Erro ao carregar célula", error);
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

  if (!cell) {
    return (
      <div className="p-12 text-center text-muted-foreground bg-card/50 rounded-2xl border border-border">
        Célula não encontrada ou excluída.
      </div>
    );
  }

  return <CellForm initialData={cell} cellId={id} />;
}
