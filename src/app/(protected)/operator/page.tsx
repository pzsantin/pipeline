"use client";

import { useEffect, useState } from "react";
import { cellService, Cell } from "@/services/cells";
import { batchService, Batch } from "@/services/batches";
import { monitoringService } from "@/services/monitoring";
import { pipelineService } from "@/services/pipeline";
import { useAuth } from "@/contexts/AuthContext";
import { ClipboardCheck, Factory, Package, Hash, AlertTriangle, CheckCircle2, Loader2, Send, ArrowRight, TrendingUp, Scissors, Play } from "lucide-react";

/**
 * ARQUIVO: src/app/(protected)/operator/page.tsx
 * SPRINT 2 - Tela de Apontamento do Operador
 * 
 * Interface otimizada para o chão de fábrica (mobile-first).
 * Fluxo: Operador seleciona célula → vê lotes naquela célula → aponta produção.
 */

export default function OperatorPage() {
  const { user } = useAuth();

  // Estado geral
  const [cells, setCells] = useState<Cell[]>([]);
  const [orderedCellIds, setOrderedCellIds] = useState<string[]>([]);
  const [selectedCellId, setSelectedCellId] = useState<string>("");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBatches, setLoadingBatches] = useState(false);

  // Estado do formulário de apontamento
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const [logType, setLogType] = useState<"entry" | "exit" | "scrap" | "leftover">("exit");
  const [notes, setNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string>("");

  // Progresso do lote selecionado na célula atual
  const [progress, setProgress] = useState<{ produced: number; scrapped: number } | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const [cellsData, pipelineData] = await Promise.all([
          cellService.getAll(),
          pipelineService.get()
        ]);
        setCells(cellsData);

        if (pipelineData && pipelineData.sequence) {
          setOrderedCellIds(pipelineData.sequence);
        }
      } catch (error) {
        console.error("Erro ao inicializar", error);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Quando o operador seleciona uma célula, busca os lotes que estão nela
  const handleSelectCell = async (cellId: string) => {
    setSelectedCellId(cellId);
    setSelectedBatch(null);
    setProgress(null);
    setSuccessMsg("");

    if (!cellId) {
      setBatches([]);
      return;
    }

    setLoadingBatches(true);
    try {
      const allBatches = await batchService.getAll();
      // Filtra apenas lotes "Em andamento" ou "Pausado" que estão nesta célula
      const filtered = allBatches.filter(
        b => b.currentCellId === cellId && b.status !== "Concluído"
      );
      setBatches(filtered);
    } catch (error) {
      console.error("Erro ao buscar lotes", error);
    } finally {
      setLoadingBatches(false);
    }
  };

  // Quando o operador seleciona um lote, busca o progresso atual
  const handleSelectBatch = async (batch: Batch) => {
    setSelectedBatch(batch);
    setQuantity(0);
    setLogType("exit");
    setNotes("");
    setSuccessMsg("");

    try {
      const prog = await monitoringService.getProgressForBatchInCell(batch.id!, selectedCellId);
      setProgress(prog);
    } catch {
      setProgress(null);
    }
  };

  // Registra o apontamento
  const handleSubmit = async () => {
    if (!selectedBatch || quantity <= 0) {
      alert("Preencha uma quantidade válida.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        batchId: selectedBatch.id!,
        cellId: selectedCellId,
        type: logType,
        quantity,
        operatorEmail: user?.email || "desconhecido",
        operatorName: user?.displayName || user?.email?.split('@')[0] || "Operador",
      };

      if (notes.trim()) {
        payload.notes = notes.trim();
      }

      await monitoringService.logEvent(payload);

      // Feedback de sucesso
      const typeLabels: Record<string, string> = {
        entry: "entradas registradas",
        exit: "peças boas registradas",
        scrap: "refugos registrados",
        leftover: "sobras/pontas registradas"
      };
      setSuccessMsg(`✅ ${quantity} ${typeLabels[logType]} com sucesso!`);

      // Recarrega o progresso e a lista de lotes (o lote pode ter avançado)
      const [prog, allBatches] = await Promise.all([
        monitoringService.getProgressForBatchInCell(selectedBatch.id!, selectedCellId),
        batchService.getAll()
      ]);
      setProgress(prog);

      const filtered = allBatches.filter(
        b => b.currentCellId === selectedCellId && b.status !== "Concluído"
      );
      setBatches(filtered);

      // Verifica se o lote que estava selecionado ainda está nesta célula
      const stillHere = filtered.find(b => b.id === selectedBatch.id);
      if (!stillHere) {
        // Lote avançou ou concluiu
        setSelectedBatch(null);
        setProgress(null);
        setSuccessMsg("🎉 Meta atingida! Lote avançou para a próxima etapa.");
      }

      // Limpa o formulário
      setQuantity(0);
      setNotes("");
    } catch (error) {
      console.error("Erro ao registrar", error);
      alert("Falha ao registrar apontamento. Verifique sua conexão.");
    } finally {
      setSubmitting(false);
    }
  };

  // Ordena as células na mesma ordem do pipeline para o select
  const getOrderedCells = () => {
    if (orderedCellIds.length === 0) return cells;
    return [...cells].sort((a, b) => {
      const iA = orderedCellIds.indexOf(a.id!);
      const iB = orderedCellIds.indexOf(b.id!);
      if (iA === -1 && iB === -1) return 0;
      if (iA === -1) return 1;
      if (iB === -1) return -1;
      return iA - iB;
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const remaining = selectedBatch && progress ? Math.max(0, selectedBatch.quantity - progress.produced) : null;
  const progressPercent = selectedBatch && progress ? Math.min(100, Math.round((progress.produced / selectedBatch.quantity) * 100)) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
          <ClipboardCheck className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Apontamento de Produção</h1>
          <p className="text-muted-foreground mt-1 text-lg">Registre as peças produzidas e refugos.</p>
        </div>
      </div>

      {/* Passo 1 - Selecionar Célula */}
      <div className="p-6 rounded-3xl bg-card border border-border shadow-sm">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <Factory className="w-5 h-5 text-primary" />
          1. Em qual célula você está?
        </h2>
        <select
          value={selectedCellId}
          onChange={(e) => handleSelectCell(e.target.value)}
          className="w-full h-14 rounded-2xl border border-border bg-background px-4 text-base focus:outline-none focus:ring-2 focus:ring-primary transition-all shadow-sm"
        >
          <option value="">Selecione sua célula de trabalho...</option>
          {getOrderedCells().map(c => (
            <option key={c.id} value={c.id}>{c.name} (Capacidade: {c.capacity} un/dia)</option>
          ))}
        </select>
      </div>

      {/* Passo 2 - Selecionar Lote */}
      {selectedCellId && (
        <div className="p-6 rounded-3xl bg-card border border-border shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-warning" />
            2. Selecione o Lote
          </h2>

          {loadingBatches ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : batches.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground bg-muted/30 rounded-2xl border border-border">
              <Package className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Nenhum lote ativo nesta célula</p>
              <p className="text-sm mt-1">Aguardando lotes serem direcionados para cá.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batches.map(batch => (
                <button
                  key={batch.id}
                  onClick={() => handleSelectBatch(batch)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                    selectedBatch?.id === batch.id
                      ? "bg-primary/10 border-primary/40 ring-2 ring-primary/30 shadow-md"
                      : "bg-background border-border hover:border-primary/30 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      selectedBatch?.id === batch.id ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      <Package className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-base truncate">{batch.productName}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Meta: <span className="font-semibold text-foreground">{batch.quantity}</span> unidades
                      </p>
                      <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                        batch.status === "Em andamento" 
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "bg-warning/10 text-warning border border-warning/20"
                      }`}>
                        {batch.status}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Passo 3 - Formulário de Apontamento */}
      {selectedBatch && (
        <div className="p-6 rounded-3xl bg-card border border-border shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
          <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-success" />
            3. Registrar Produção
          </h2>

          {/* Barra de progresso */}
          {progress !== null && (
            <div className="mb-6 p-4 rounded-2xl bg-background border border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Progresso nesta célula</span>
                <span className="text-sm font-bold">{progress.produced}/{selectedBatch.quantity} ({progressPercent}%)</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-success" />
                  {progress.produced} boas
                </span>
                {progress.scrapped > 0 && (
                  <span className="flex items-center gap-1 text-danger">
                    <AlertTriangle className="w-3 h-3" />
                    {progress.scrapped} refugos
                  </span>
                )}
                {remaining !== null && remaining > 0 && (
                  <span className="flex items-center gap-1">
                    <ArrowRight className="w-3 h-3" />
                    Faltam {remaining}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Tipo do Apontamento */}
            <div className="space-y-3">
              <label className="text-sm font-semibold">Tipo</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLogType("entry")}
                  className={`flex items-center justify-center gap-2 p-4 rounded-2xl border text-sm font-semibold transition-all ${
                    logType === "entry" 
                      ? "bg-info/10 border-info/40 text-info ring-2 ring-info/20" 
                      : "bg-background border-border text-muted-foreground hover:border-info/30"
                  }`}
                >
                  <Play className="w-5 h-5" />
                  Dar Entrada
                </button>
                <button
                  type="button"
                  onClick={() => setLogType("exit")}
                  className={`flex items-center justify-center gap-2 p-4 rounded-2xl border text-sm font-semibold transition-all ${
                    logType === "exit" 
                      ? "bg-success/10 border-success/40 text-success ring-2 ring-success/20" 
                      : "bg-background border-border text-muted-foreground hover:border-success/30"
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Peças Boas
                </button>
                <button
                  type="button"
                  onClick={() => setLogType("scrap")}
                  className={`flex items-center justify-center gap-2 p-4 rounded-2xl border text-sm font-semibold transition-all ${
                    logType === "scrap" 
                      ? "bg-danger/10 border-danger/40 text-danger ring-2 ring-danger/20" 
                      : "bg-background border-border text-muted-foreground hover:border-danger/30"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                  Refugo
                </button>
                <button
                  type="button"
                  onClick={() => setLogType("leftover")}
                  className={`flex items-center justify-center gap-2 p-4 rounded-2xl border text-sm font-semibold transition-all ${
                    logType === "leftover" 
                      ? "bg-warning/10 border-warning/40 text-warning ring-2 ring-warning/20" 
                      : "bg-background border-border text-muted-foreground hover:border-warning/30"
                  }`}
                >
                  <Scissors className="w-5 h-5" />
                  Sobras
                </button>
              </div>
            </div>

            {/* Quantidade */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Hash className="w-4 h-4 text-primary" />
                Quantidade
              </label>
              <input
                type="number"
                value={quantity || ""}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={1}
                placeholder="Ex: 25"
                className="flex h-14 w-full rounded-2xl border border-border bg-background px-4 py-2 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-primary transition-all shadow-sm"
              />
            </div>

            {/* Observações (opcional) */}
            <div className="space-y-3 md:col-span-2">
              <label className="text-sm font-semibold text-muted-foreground">Observações (opcional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Ex: Defeito na costura lateral, máquina #3 com problema..."
                className="flex w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all shadow-sm resize-none"
              />
            </div>
          </div>

          {/* Mensagem de sucesso */}
          {successMsg && (
            <div className="mt-6 p-4 rounded-2xl bg-success/10 border border-success/20 text-success text-sm font-medium animate-in fade-in duration-300">
              {successMsg}
            </div>
          )}

          {/* Botão Enviar */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={submitting || quantity <= 0}
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-8 py-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2 group-hover:translate-x-0.5 transition-transform" />
                  Registrar Apontamento
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
