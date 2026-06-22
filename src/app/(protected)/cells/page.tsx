"use client";

import { useEffect, useState } from "react";
import { cellService, Cell } from "@/services/cells";
import Link from "next/link";
import { Plus, Factory, Edit, Trash2, Users, Clock, Zap, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ARQUIVO: src/app/(protected)/cells/page.tsx
 * ETAPA 3 - Listagem de Células
 */

export default function CellsPage() {
  const { role } = useAuth();
  const [cells, setCells] = useState<Cell[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadCells();
  }, []);

  const loadCells = async () => {
    try {
      const data = await cellService.getAll();
      setCells(data);
    } catch (error) {
      console.error("Erro ao carregar células", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir a célula "${name}"?\nEsta ação não pode ser desfeita.`)) return;
    try {
      await cellService.remove(id);
      setCells(cells.filter(c => c.id !== id));
    } catch (error) {
      console.error("Erro ao excluir", error);
      alert("Falha ao excluir a célula.");
    }
  };

  const filteredCells = cells.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header da Página */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Células de Produção</h1>
          <p className="text-muted-foreground mt-1 text-lg">Gerencie as etapas e capacidades do seu fluxo produtivo.</p>
        </div>
        {role === "gerente" && (
          <Link 
            href="/cells/create" 
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Célula
          </Link>
        )}
      </div>

      {cells.length === 0 ? (
        // Empty State
        <div className="p-12 border border-dashed border-border rounded-3xl flex flex-col items-center text-center bg-card/30">
          <div className="p-5 rounded-2xl bg-muted text-muted-foreground mb-6 shadow-sm border border-border">
            <Factory className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-semibold mb-3">Nenhuma célula cadastrada</h3>
          <p className="text-muted-foreground max-w-md mb-8 text-lg">
            As células representam os setores da sua confecção (ex: Corte, Costura, Acabamento). Comece criando a primeira etapa do seu pipeline.
          </p>
          {role === "gerente" ? (
            <Link 
              href="/cells/create" 
              className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
            >
              Cadastrar Primeira Célula
            </Link>
          ) : (
            <div className="px-6 py-3 bg-muted text-muted-foreground rounded-xl text-sm font-medium">
              Apenas gerentes podem cadastrar células.
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Barra de Pesquisa */}
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="Buscar célula por nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex h-12 w-full rounded-xl border border-border bg-card px-3 py-2 pl-10 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
            />
          </div>

          {/* Grid de Células */}
          {filteredCells.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground bg-card/50 rounded-2xl border border-border">
              Nenhuma célula encontrada com esse nome.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCells.map(cell => (
                <div key={cell.id} className="p-6 rounded-2xl bg-card border border-border flex flex-col shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-300">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                        <Factory className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-xl tracking-tight">{cell.name}</h3>
                    </div>
                    {role === "gerente" && (
                      <div className="flex items-center gap-1.5 bg-background/50 p-1 rounded-xl border border-border">
                        <Link 
                          href={`/cells/${cell.id}`} 
                          className="p-2 text-muted-foreground hover:text-info hover:bg-info/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-info focus:ring-offset-1 focus:ring-offset-card"
                          title="Editar Célula"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(cell.id!, cell.name)} 
                          className="p-2 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-danger focus:ring-offset-1 focus:ring-offset-card"
                          title="Excluir Célula"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-auto">
                    <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-background border border-border/50">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-warning"/> Capacidade</span>
                      <span className="font-semibold text-lg">{cell.capacity} <span className="text-sm font-normal text-muted-foreground">un.</span></span>
                    </div>
                    <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-background border border-border/50">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-info"/> Equipe</span>
                      <span className="font-semibold text-lg">{cell.members} <span className="text-sm font-normal text-muted-foreground">pessoas</span></span>
                    </div>
                    <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-background border border-border/50">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary"/> H/Homem</span>
                      <span className="font-semibold text-lg">{cell.manHours}<span className="text-sm font-normal text-muted-foreground">h</span></span>
                    </div>
                    <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-background border border-border/50">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Factory className="w-3.5 h-3.5 text-muted-foreground"/> H/Máquina</span>
                      <span className="font-semibold text-lg">{cell.machineHours}<span className="text-sm font-normal text-muted-foreground">h</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
