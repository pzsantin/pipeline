"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Batch, batchService, BatchStatus } from "@/services/batches";
import { cellService, Cell } from "@/services/cells";
import { pipelineService } from "@/services/pipeline";
import { ArrowLeft, Save, Loader2, Package, Calendar, Factory, Hash, Activity } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ARQUIVO: src/components/BatchForm.tsx
 * ETAPA 5 - Formulário de Cadastro de Lote
 */

const batchSchema = z.object({
  productName: z.string().min(2, "Nome do produto deve ter pelo menos 2 caracteres"),
  quantity: z.number().min(1, "Quantidade deve ser maior que 0"),
  status: z.enum(["Em andamento", "Pausado", "Concluído"]),
  currentCellId: z.string().min(1, "Selecione uma célula inicial"),
  startDate: z.string().min(10, "Data inválida"),
});

type BatchFormData = z.infer<typeof batchSchema>;

interface BatchFormProps {
  initialData?: Batch;
  batchId?: string;
}

export function BatchForm({ initialData, batchId }: BatchFormProps) {
  const { role } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [cells, setCells] = useState<Cell[]>([]);
  const [orderedCells, setOrderedCells] = useState<Cell[]>([]);
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<BatchFormData>({
    resolver: zodResolver(batchSchema),
    defaultValues: initialData || {
      productName: "",
      quantity: 0,
      status: "Em andamento",
      currentCellId: "",
      startDate: new Date().toISOString().split("T")[0], // Hoje por padrão
    }
  });

  useEffect(() => {
    async function loadDependencies() {
      try {
        const [cellsData, pipelineData] = await Promise.all([
          cellService.getAll(),
          pipelineService.get()
        ]);
        
        setCells(cellsData);
        
        // Se houver um pipeline configurado, ordenamos as células conforme o fluxo para exibir no Select
        let sorted = [...cellsData];
        if (pipelineData && pipelineData.sequence) {
          const seq = pipelineData.sequence;
          sorted.sort((a, b) => {
            const indexA = seq.indexOf(a.id!);
            const indexB = seq.indexOf(b.id!);
            if (indexA === -1 && indexB === -1) return 0;
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
          });

          // Se for criação de lote, sugerir a primeira célula do pipeline automaticamente
          if (!batchId && seq.length > 0) {
            reset({
              productName: "",
              quantity: 0,
              status: "Em andamento",
              currentCellId: seq[0],
              startDate: new Date().toISOString().split("T")[0],
            });
          }
        }
        setOrderedCells(sorted);

      } catch (error) {
        console.error("Erro ao carregar dependências", error);
      }
    }
    loadDependencies();
  }, [batchId, reset]);

  const onSubmit = async (data: BatchFormData) => {
    try {
      setIsLoading(true);
      if (batchId) {
        await batchService.update(batchId, data);
      } else {
        await batchService.create(data);
      }
      router.push("/batches");
    } catch (error) {
      console.error("Erro ao salvar lote", error);
      alert("Ocorreu um erro ao salvar. Verifique sua conexão.");
    } finally {
      setIsLoading(false);
    }
  };

  if (role !== "gerente") {
    return (
      <div className="max-w-3xl mx-auto mt-12 p-12 text-center bg-card rounded-3xl border border-border shadow-sm">
        <div className="w-16 h-16 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Package className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold mb-3 tracking-tight">Acesso Restrito</h2>
        <p className="text-muted-foreground text-lg mb-8">Você não possui nível de acesso suficiente. Apenas gerentes podem cadastrar ou editar lotes.</p>
        <Link 
          href="/batches" 
          className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Lotes
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <Link 
          href="/batches" 
          className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {batchId ? "Editar Lote" : "Novo Lote de Produção"}
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            Registre uma nova ordem de produção no sistema.
          </p>
        </div>
      </div>

      <div className="p-6 md:p-8 rounded-3xl bg-card border border-border shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Nome do Produto */}
            <div className="space-y-3 md:col-span-2">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Package className="w-4 h-4 text-primary" />
                Nome do Produto (Referência)
              </label>
              <input 
                {...register("productName")} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all shadow-sm"
                placeholder="Ex: Camiseta Básica Algodão Gola V"
              />
              {errors.productName && <p className="text-sm text-danger font-medium">{errors.productName.message}</p>}
            </div>

            {/* Quantidade */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Hash className="w-4 h-4 text-info" />
                Quantidade Total (Unidades)
              </label>
              <input 
                type="number"
                {...register("quantity", { valueAsNumber: true })} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all shadow-sm"
              />
              {errors.quantity && <p className="text-sm text-danger font-medium">{errors.quantity.message}</p>}
            </div>

            {/* Data de Início */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-warning" />
                Data de Início
              </label>
              <input 
                type="date"
                {...register("startDate")} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all shadow-sm [color-scheme:dark]"
              />
              {errors.startDate && <p className="text-sm text-danger font-medium">{errors.startDate.message}</p>}
            </div>

            {/* Célula Atual */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Factory className="w-4 h-4 text-primary" />
                Célula Inicial / Atual
              </label>
              <select 
                {...register("currentCellId")} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all shadow-sm"
              >
                <option value="">Selecione uma célula...</option>
                {orderedCells.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.currentCellId && <p className="text-sm text-danger font-medium">{errors.currentCellId.message}</p>}
            </div>

            {/* Status */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-success" />
                Status do Lote
              </label>
              <select 
                {...register("status")} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all shadow-sm"
              >
                <option value="Em andamento">Em andamento</option>
                <option value="Pausado">Pausado</option>
                <option value="Concluído">Concluído</option>
              </select>
              {errors.status && <p className="text-sm text-danger font-medium">{errors.status.message}</p>}
            </div>

          </div>

          <div className="pt-6 flex justify-end">
            <button 
              type="submit" 
              disabled={isLoading || orderedCells.length === 0}
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-8 py-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  {batchId ? "Salvar Alterações" : "Criar Lote"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
