"use client";

import { useEffect, useState } from "react";
import { cellService, Cell } from "@/services/cells";
import { pipelineService } from "@/services/pipeline";
import { ArrowDown, ArrowUp, Save, Factory, Plus, Trash2, ArrowRight, Loader2, GitMerge } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ARQUIVO: src/app/(protected)/pipeline/page.tsx
 * ETAPA 4 - Configuração do Pipeline
 * Interface para definir a ordem do fluxo produtivo.
 */

export default function PipelinePage() {
  const { role } = useAuth();
  const [cells, setCells] = useState<Cell[]>([]);
  const [sequence, setSequence] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Estado para o select de adicionar célula
  const [selectedCellId, setSelectedCellId] = useState<string>("");

  useEffect(() => {
    async function loadData() {
      try {
        const [cellsData, configData] = await Promise.all([
          cellService.getAll(),
          pipelineService.get()
        ]);
        setCells(cellsData);
        if (configData && configData.sequence) {
          setSequence(configData.sequence);
        }
      } catch (error) {
        console.error("Erro ao carregar dados do pipeline:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Adiciona uma célula ao final da sequência
  const handleAddCell = () => {
    if (!selectedCellId) return;
    if (sequence.includes(selectedCellId)) {
      alert("Esta célula já está no pipeline.");
      return;
    }
    setSequence([...sequence, selectedCellId]);
    setSelectedCellId("");
  };

  // Remove uma célula da sequência
  const handleRemoveCell = (idToRemove: string) => {
    setSequence(sequence.filter(id => id !== idToRemove));
  };

  // Move a célula para cima na ordem
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newSeq = [...sequence];
    [newSeq[index - 1], newSeq[index]] = [newSeq[index], newSeq[index - 1]];
    setSequence(newSeq);
  };

  // Move a célula para baixo na ordem
  const handleMoveDown = (index: number) => {
    if (index === sequence.length - 1) return;
    const newSeq = [...sequence];
    [newSeq[index + 1], newSeq[index]] = [newSeq[index], newSeq[index + 1]];
    setSequence(newSeq);
  };

  // Salva no banco de dados
  const handleSave = async () => {
    if (sequence.length === 0) {
      if (!confirm("O pipeline está vazio. Deseja salvar assim mesmo?")) return;
    }
    
    try {
      setSaving(true);
      await pipelineService.save(sequence);
      alert("Fluxo produtivo salvo com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar pipeline:", error);
      alert("Falha ao salvar. Verifique sua conexão.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // Identifica células que ainda não estão no pipeline para o select
  const availableCells = cells.filter(c => !sequence.includes(c.id!));

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Fluxo Produtivo
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            Configure a ordem das células que o produto percorrerá.
          </p>
        </div>
        {role === "gerente" && (
          <button 
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Salvar Configuração
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Lado Esquerdo - Adicionar Células */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-6 rounded-3xl bg-card border border-border shadow-sm">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Factory className="w-5 h-5 text-primary" />
              Adicionar Etapa
            </h3>
            
            {role !== "gerente" ? (
              <div className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-xl border border-border">
                Apenas gerentes podem modificar o fluxo produtivo.
              </div>
            ) : cells.length === 0 ? (
              <div className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-xl border border-border">
                Nenhuma célula cadastrada. <Link href="/cells/create" className="text-primary hover:underline">Crie uma célula primeiro.</Link>
              </div>
            ) : availableCells.length === 0 ? (
              <div className="text-sm text-success p-4 bg-success/10 rounded-xl border border-success/20">
                Todas as células disponíveis já foram adicionadas ao fluxo.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <select 
                  value={selectedCellId}
                  onChange={(e) => setSelectedCellId(e.target.value)}
                  className="w-full h-12 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Selecione uma célula...</option>
                  {availableCells.map(c => (
                    <option key={c.id} value={c.id}>{c.name} (Cap: {c.capacity})</option>
                  ))}
                </select>
                <button 
                  onClick={handleAddCell}
                  disabled={!selectedCellId}
                  className="inline-flex items-center justify-center rounded-xl bg-secondary px-4 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar ao Fluxo
                </button>
              </div>
            )}
          </div>
          
          <div className="p-6 rounded-3xl bg-info/5 border border-info/20 text-sm text-muted-foreground">
            <p><strong>Dica:</strong> A ordem definida aqui será utilizada automaticamente quando você criar um novo <strong>Lote de Produção</strong> na Etapa 5.</p>
          </div>
        </div>

        {/* Lado Direito - Sequência Visual */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <GitMerge className="w-5 h-5 text-primary" />
            Sequência do Pipeline
          </h3>

          {sequence.length === 0 ? (
            <div className="p-12 border-2 border-dashed border-border rounded-3xl flex flex-col items-center text-center bg-card/30">
              <div className="p-4 rounded-full bg-muted text-muted-foreground mb-4">
                <ArrowRight className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground">O fluxo está vazio.<br/>Adicione células na ordem em que o produto será fabricado.</p>
            </div>
          ) : (
            <div className="space-y-3 relative">
              {/* Linha conectora visual (background) */}
              <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border -z-10 hidden sm:block" />

              {sequence.map((cellId, index) => {
                const cell = cells.find(c => c.id === cellId);
                if (!cell) return null; // Prevenção caso a célula tenha sido excluída mas ficou no config
                
                return (
                  <div key={cellId} className="flex items-center gap-4 group">
                    
                    {/* Número da etapa */}
                    <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-lg shadow-sm">
                      {index + 1}
                    </div>

                    {/* Card da Célula */}
                    <div className="flex-1 flex items-center justify-between p-4 rounded-2xl bg-card border border-border shadow-sm hover:border-primary/40 transition-colors">
                      <div className="flex flex-col">
                        <span className="font-bold text-lg">{cell.name}</span>
                        <span className="text-sm text-muted-foreground">Capacidade: {cell.capacity} un/dia</span>
                      </div>
                      
                      {/* Controles de ordenação */}
                      {role === "gerente" && (
                        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <div className="flex flex-col gap-1 mr-2 bg-background p-1 rounded-xl border border-border">
                            <button 
                              onClick={() => handleMoveUp(index)}
                              disabled={index === 0}
                              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 rounded-md hover:bg-muted"
                              title="Mover para cima"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleMoveDown(index)}
                              disabled={index === sequence.length - 1}
                              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 rounded-md hover:bg-muted"
                              title="Mover para baixo"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <button 
                            onClick={() => handleRemoveCell(cellId)}
                            className="p-2.5 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-xl transition-colors border border-transparent hover:border-danger/20"
                            title="Remover do fluxo"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
