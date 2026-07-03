"use client";

import { useEffect, useState } from "react";
import { batchService, Batch } from "@/services/batches";
import { cellService, Cell } from "@/services/cells";
import Link from "next/link";
import { Plus, Package, Edit, Trash2, Calendar, Factory, Search, Activity, Play, Pause, CheckCircle2, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ARQUIVO: src/app/(protected)/batches/page.tsx
 * ETAPA 5 - Listagem de Lotes
 */

export default function BatchesPage() {
  const { role } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [cells, setCells] = useState<Record<string, Cell>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [batchesData, cellsData] = await Promise.all([
          batchService.getAll(),
          cellService.getAll()
        ]);
        
        setBatches(batchesData);
        
        // Criar um dicionário de células para acesso rápido O(1)
        const cellMap: Record<string, Cell> = {};
        cellsData.forEach(c => {
          if (c.id) cellMap[c.id] = c;
        });
        setCells(cellMap);

      } catch (error) {
        console.error("Erro ao carregar", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir o lote "${name}"?`)) return;
    try {
      await batchService.remove(id);
      setBatches(batches.filter(b => b.id !== id));
    } catch (error) {
      console.error("Erro ao excluir", error);
    }
  };

  const filteredBatches = batches.filter(b => b.productName.toLowerCase().includes(searchTerm.toLowerCase()));

  // Função helper para exibir ícone e cor do status
  const getStatusDisplay = (status: string) => {
    switch(status) {
      case "Em andamento": return { icon: <Play className="w-3.5 h-3.5"/>, color: "text-primary bg-primary/10 border-primary/20" };
      case "Pausado": return { icon: <Pause className="w-3.5 h-3.5"/>, color: "text-warning bg-warning/10 border-warning/20" };
      case "Concluído": return { icon: <CheckCircle2 className="w-3.5 h-3.5"/>, color: "text-success bg-success/10 border-success/20" };
      default: return { icon: <Activity className="w-3.5 h-3.5"/>, color: "text-muted-foreground bg-muted border-border" };
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lotes de Produção</h1>
          <p className="text-muted-foreground mt-1 text-lg">Acompanhe e gerencie todas as ordens de fabricação.</p>
        </div>
        {role === "gerente" && (
          <Link 
            href="/batches/create" 
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Lote
          </Link>
        )}
      </div>

      {batches.length === 0 ? (
        <div className="p-12 border border-dashed border-border rounded-3xl flex flex-col items-center text-center bg-card/30">
          <div className="p-5 rounded-2xl bg-muted text-muted-foreground mb-6 shadow-sm border border-border">
            <Package className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-semibold mb-3">Nenhum lote registrado</h3>
          <p className="text-muted-foreground max-w-md mb-8 text-lg">
            Você ainda não criou nenhuma ordem de produção. Adicione um lote para começar a monitorar sua fábrica.
          </p>
          {role === "gerente" ? (
            <Link 
              href="/batches/create" 
              className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Criar Primeiro Lote
            </Link>
          ) : (
            <div className="px-6 py-3 bg-muted text-muted-foreground rounded-xl text-sm font-medium">
              Apenas gerentes podem criar lotes.
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="Buscar por produto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex h-12 w-full rounded-xl border border-border bg-card px-3 py-2 pl-10 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredBatches.map(batch => {
              const currentCell = cells[batch.currentCellId];
              const statusDisplay = getStatusDisplay(batch.status);

              return (
                <div key={batch.id} className="p-6 rounded-2xl bg-card border border-border flex flex-col shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-300">
                  
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary mt-1">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-xl tracking-tight text-card-foreground line-clamp-1" title={batch.productName}>
                          {batch.productName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusDisplay.color}`}>
                            {statusDisplay.icon}
                            {batch.status}
                          </span>
                          <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {batch.startDate.split("-").reverse().join("/")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 ml-2">
                      <Link 
                        href={`/batches/${batch.id}/history`} 
                        className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Ver Histórico/Rastreabilidade"
                      >
                        <Clock className="w-4 h-4" />
                      </Link>
                      
                      {role === "gerente" && (
                        <>
                          <Link 
                            href={`/batches/${batch.id}`} 
                            className="p-2 text-muted-foreground hover:text-info hover:bg-info/10 rounded-lg transition-colors"
                            title="Editar Lote"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button 
                            onClick={() => handleDelete(batch.id!, batch.productName)} 
                            className="p-2 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                            title="Excluir Lote"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="h-px w-full bg-border/50 my-4" />

                  <div className="grid grid-cols-2 gap-4 mt-auto">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-muted-foreground">Qtd. Solicitada</span>
                      <span className="font-semibold text-xl">{batch.quantity} <span className="text-sm text-muted-foreground font-normal">un.</span></span>
                    </div>
                    
                    <div className="flex flex-col gap-1 items-end text-right">
                      <span className="text-xs font-medium text-muted-foreground">Localização Atual</span>
                      <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-background border border-border max-w-full">
                        <Factory className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-semibold text-sm truncate" title={currentCell?.name || "Não definida"}>
                          {currentCell?.name || "Não definida"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
