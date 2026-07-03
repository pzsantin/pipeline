"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { batchService, Batch } from "@/services/batches";
import { monitoringService, ProductionLog } from "@/services/monitoring";
import { cellService, Cell } from "@/services/cells";
import { ArrowLeft, Package, Clock, CheckCircle2, AlertTriangle, Play, ChevronRight, Scissors } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

/**
 * ARQUIVO: src/app/(protected)/batches/[id]/history/page.tsx
 * SPRINT 2 - Rastreabilidade: Histórico completo de um lote
 */

export default function BatchHistoryPage() {
  const params = useParams();
  const id = params.id as string;

  const [batch, setBatch] = useState<Batch | null>(null);
  const [logs, setLogs] = useState<ProductionLog[]>([]);
  const [cells, setCells] = useState<Cell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const [b, l, c] = await Promise.all([
          batchService.getById(id),
          monitoringService.getLogsByBatch(id),
          cellService.getAll()
        ]);
        setBatch(b);
        setLogs(l);
        setCells(c);
      } catch (error) {
        console.error("Erro ao carregar histórico", error);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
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
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold">Lote não encontrado</h1>
        <Link href="/batches" className="text-primary mt-4 inline-block">Voltar para Lotes</Link>
      </div>
    );
  }

  // Agrupa os logs por célula para construir a "Linha do Tempo"
  const logsByCell = logs.reduce((acc, log) => {
    if (!acc[log.cellId]) acc[log.cellId] = [];
    acc[log.cellId].push(log);
    return acc;
  }, {} as Record<string, ProductionLog[]>);

  // Ordena os logs cronologicamente do mais antigo para o mais novo
  const chronologicalLogs = [...logs].reverse();

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <Link 
            href="/batches" 
            className="p-2 -ml-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="p-3 rounded-2xl bg-warning/10 border border-warning/20 text-warning">
            <Package className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Rastreabilidade</h1>
            <p className="text-muted-foreground mt-1 font-medium">{batch.productName} • Meta: {batch.quantity} un</p>
          </div>
        </div>
        <div className={`px-4 py-2 rounded-full font-bold text-sm border ${
          batch.status === "Concluído" 
            ? "bg-success/10 text-success border-success/30" 
            : "bg-warning/10 text-warning border-warning/30"
        }`}>
          {batch.status}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Lado Esquerdo: Resumo do Lote */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-6 rounded-3xl bg-card border border-border shadow-sm">
            <h3 className="font-bold text-lg mb-4">Resumo</h3>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-muted-foreground">Início da Produção</p>
                <p className="font-semibold">{batch.startDate}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total de Apontamentos</p>
                <p className="font-semibold">{logs.length} registros</p>
              </div>
              <div>
                <p className="text-muted-foreground">Última Posição</p>
                <p className="font-semibold text-primary">
                  {cells.find(c => c.id === batch.currentCellId)?.name || "Desconhecida"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lado Direito: Linha do Tempo Detailed */}
        <div className="md:col-span-2">
          <div className="p-6 rounded-3xl bg-card border border-border shadow-sm">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Linha do Tempo da Produção
            </h3>

            {chronologicalLogs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto opacity-20 mb-3" />
                <p>Nenhum apontamento feito ainda.</p>
              </div>
            ) : (
              <div className="relative border-l-2 border-border ml-3 space-y-8 pb-4">
                {chronologicalLogs.map((log, index) => {
                  const cell = cells.find(c => c.id === log.cellId);
                  
                  // Mapeamento visual para os 4 tipos
                  const typeConfig: Record<string, { bg: string; icon: React.ReactNode; title: string; colorText: string }> = {
                    entry: { bg: 'bg-info', icon: <Play className="w-3 h-3" />, title: 'Entrada Registrada', colorText: 'text-info' },
                    exit: { bg: 'bg-success', icon: <CheckCircle2 className="w-3 h-3" />, title: 'Produção Finalizada', colorText: 'text-success' },
                    scrap: { bg: 'bg-danger', icon: <AlertTriangle className="w-3 h-3" />, title: 'Refugo Reportado', colorText: 'text-danger' },
                    leftover: { bg: 'bg-warning', icon: <Scissors className="w-3 h-3" />, title: 'Ponta de Estoque', colorText: 'text-warning' },
                  };
                  const config = typeConfig[log.type] || typeConfig.exit;

                  const typeLabels: Record<string, string> = {
                    entry: 'peças (entrada)',
                    exit: 'peças boas',
                    scrap: 'refugos',
                    leftover: 'sobras',
                  };
                  
                  return (
                    <div key={log.id} className="relative pl-6">
                      {/* Bolinha da Timeline */}
                      <span className={`absolute -left-[11px] top-1 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-card ${config.bg} text-white`}>
                        {config.icon}
                      </span>
                      
                      <div className="bg-muted/30 border border-border rounded-2xl p-4 transition-all hover:bg-muted/50">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-base flex items-center gap-2">
                            {config.title}
                            <span className="text-xs font-normal px-2 py-0.5 rounded-md bg-background border border-border text-muted-foreground">
                              {cell?.name}
                            </span>
                          </h4>
                          <span className="text-xs text-muted-foreground font-medium">
                            {log.timestamp?.toDate ? format(log.timestamp.toDate(), "dd/MM 'às' HH:mm") : ""}
                          </span>
                        </div>
                        
                        <div className="mt-2 text-sm text-muted-foreground">
                          <p>
                            O operador <span className="font-semibold text-foreground">{log.operatorName || log.operatorEmail?.split('@')[0]}</span> registrou 
                            <span className={`font-bold mx-1 ${config.colorText}`}>
                              {log.quantity}
                            </span> 
                            {typeLabels[log.type]}.
                          </p>
                          {log.notes && (
                            <div className="mt-3 p-3 bg-background rounded-xl border border-border text-sm italic">
                              "{log.notes}"
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
