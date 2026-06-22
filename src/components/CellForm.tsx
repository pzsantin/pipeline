"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cell, cellService } from "@/services/cells";
import { ArrowLeft, Save, Loader2, Factory, Users, Zap, Clock } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ARQUIVO: src/components/CellForm.tsx
 * ETAPA 3 - Formulário de Célula
 * Componente reutilizável para Criar e Editar células.
 */

const cellSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  capacity: z.number().min(1, "Capacidade deve ser maior que 0"),
  manHours: z.number().min(0, "Horas-homem não pode ser negativo"),
  machineHours: z.number().min(0, "Horas-máquina não pode ser negativo"),
  members: z.number().min(1, "Deve ter pelo menos 1 integrante"),
});

type CellFormData = z.infer<typeof cellSchema>;

interface CellFormProps {
  initialData?: Cell;
  cellId?: string;
}

export function CellForm({ initialData, cellId }: CellFormProps) {
  const { role } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CellFormData>({
    resolver: zodResolver(cellSchema),
    defaultValues: initialData || {
      name: "",
      capacity: 0,
      manHours: 0,
      machineHours: 0,
      members: 1,
    }
  });

  const onSubmit = async (data: CellFormData) => {
    try {
      setIsLoading(true);
      if (cellId) {
        await cellService.update(cellId, data);
      } else {
        await cellService.create(data);
      }
      router.push("/cells");
    } catch (error) {
      console.error("Erro ao salvar célula", error);
      alert("Ocorreu um erro ao salvar a célula. Verifique sua conexão.");
    } finally {
      setIsLoading(false);
    }
  };

  if (role !== "gerente") {
    return (
      <div className="max-w-3xl mx-auto mt-12 p-12 text-center bg-card rounded-3xl border border-border shadow-sm">
        <div className="w-16 h-16 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Factory className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold mb-3 tracking-tight">Acesso Restrito</h2>
        <p className="text-muted-foreground text-lg mb-8">Você não possui nível de acesso suficiente. Apenas gerentes podem cadastrar ou editar células.</p>
        <Link 
          href="/cells" 
          className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Células
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header do Form */}
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <Link 
          href="/cells" 
          className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          title="Voltar para a lista"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {cellId ? "Editar Célula" : "Nova Célula de Produção"}
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            Defina o nome e as métricas operacionais desta etapa.
          </p>
        </div>
      </div>

      <div className="p-6 md:p-8 rounded-3xl bg-card border border-border shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Nome */}
          <div className="space-y-3">
            <label className="text-sm font-semibold flex items-center gap-2">
              <Factory className="w-4 h-4 text-primary" />
              Nome da Célula
            </label>
            <input 
              {...register("name")} 
              className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all shadow-sm"
              placeholder="ex: Corte, Costura, Revisão..."
            />
            {errors.name && <p className="text-sm text-danger font-medium">{errors.name.message}</p>}
          </div>

          <div className="h-px w-full bg-border/50" />

          {/* Grid de Métricas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning" />
                Capacidade Diária (Unidades)
              </label>
              <input 
                type="number"
                {...register("capacity", { valueAsNumber: true })} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all shadow-sm"
              />
              {errors.capacity && <p className="text-sm text-danger font-medium">{errors.capacity.message}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-info" />
                Número de Integrantes (Equipe)
              </label>
              <input 
                type="number"
                {...register("members", { valueAsNumber: true })} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all shadow-sm"
              />
              {errors.members && <p className="text-sm text-danger font-medium">{errors.members.message}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Horas-Homem Estimadas / Dia
              </label>
              <input 
                type="number" step="0.1"
                {...register("manHours", { valueAsNumber: true })} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all shadow-sm"
              />
              {errors.manHours && <p className="text-sm text-danger font-medium">{errors.manHours.message}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Factory className="w-4 h-4 text-muted-foreground" />
                Horas-Máquina Estimadas / Dia
              </label>
              <input 
                type="number" step="0.1"
                {...register("machineHours", { valueAsNumber: true })} 
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all shadow-sm"
              />
              {errors.machineHours && <p className="text-sm text-danger font-medium">{errors.machineHours.message}</p>}
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button 
              type="submit" 
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-8 py-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  {cellId ? "Salvar Alterações" : "Criar Célula"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
