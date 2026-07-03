"use client";

import { useEffect, useState, useMemo } from "react";
import { Factory, LayoutDashboard, ClipboardCheck, Activity, Package, AlertTriangle, CheckCircle2, TrendingUp, Clock, Scissors, Play } from "lucide-react";
import Link from "next/link";
import { cellService, Cell } from "@/services/cells";
import { batchService, Batch } from "@/services/batches";
import { monitoringService, ProductionLog } from "@/services/monitoring";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format, subDays, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

/**
 * ARQUIVO: src/app/(protected)/dashboard/page.tsx
 * SPRINT 2 - Dashboard Gerencial com Métricas reais.
 */

export default function DashboardPage() {
  const { role } = useAuth();
  const [cells, setCells] = useState<Cell[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [logs, setLogs] = useState<ProductionLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [c, b, l] = await Promise.all([
          cellService.getAll(),
          batchService.getAll(),
          monitoringService.getAllLogs()
        ]);
        setCells(c);
        setBatches(b);
        setLogs(l);
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Cálculos de Métricas Globais (Hoje)
  const metrics = useMemo(() => {
    const today = new Date();
    
    // Logs de Hoje
    const todayLogs = logs.filter(log => {
      if (!log.timestamp) return false;
      const logDate = log.timestamp.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
      return isSameDay(logDate, today);
    });

    const producedToday = todayLogs
      .filter(l => l.type === "exit")
      .reduce((sum, l) => sum + l.quantity, 0);

    const scrappedToday = todayLogs
      .filter(l => l.type === "scrap")
      .reduce((sum, l) => sum + l.quantity, 0);

    const leftoverToday = todayLogs
      .filter(l => l.type === "leftover")
      .reduce((sum, l) => sum + l.quantity, 0);
    
    // Calcula eficiência = Produzido hoje / (Capacidade total das células * 1 dia)
    const totalCapacity = cells.reduce((sum, c) => sum + c.capacity, 0);
    const efficiency = totalCapacity > 0 ? Math.round((producedToday / totalCapacity) * 100) : 0;

    return {
      producedToday,
      scrappedToday,
      leftoverToday,
      efficiency,
      totalCapacity
    };
  }, [logs, batches, cells]);

  // Dados para o Gráfico (Últimos 7 dias)
  const chartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const targetDate = subDays(new Date(), i);
      const dateLogs = logs.filter(log => {
        if (!log.timestamp) return false;
        const logDate = log.timestamp.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
        return isSameDay(logDate, targetDate);
      });

      const produced = dateLogs.filter(l => l.type === "exit").reduce((s, l) => s + l.quantity, 0);
      const scrap = dateLogs.filter(l => l.type === "scrap").reduce((s, l) => s + l.quantity, 0);
      const leftover = dateLogs.filter(l => l.type === "leftover").reduce((s, l) => s + l.quantity, 0);

      data.push({
        name: format(targetDate, "dd/MM", { locale: ptBR }),
        Boas: produced,
        Refugo: scrap,
        Sobras: leftover,
      });
    }
    return data;
  }, [logs]);

  if (loading) {
    return (
      <div className="flex h-[60vh] justify-center items-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Painel Gerencial</h1>
        <p className="text-muted-foreground text-lg">Visão em tempo real da eficiência e produção da fábrica.</p>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          icon={<CheckCircle2 className="w-6 h-6" />}
          title="Peças Boas (Hoje)"
          value={metrics.producedToday.toString()}
          subtitle={`de ${metrics.totalCapacity} capacidade`}
          colorClass="text-success bg-success/10 border-success/20"
        />
        <MetricCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Eficiência Global"
          value={`${metrics.efficiency}%`}
          subtitle="Ociosidade / Produtividade"
          colorClass="text-primary bg-primary/10 border-primary/20"
        />
        <MetricCard
          icon={<AlertTriangle className="w-6 h-6" />}
          title="Refugos (Hoje)"
          value={metrics.scrappedToday.toString()}
          subtitle="Peças perdidas ou com defeito"
          colorClass="text-danger bg-danger/10 border-danger/20"
        />
        <MetricCard
          icon={<Scissors className="w-6 h-6" />}
          title="Sobras (Hoje)"
          value={metrics.leftoverToday.toString()}
          subtitle="Pontas de estoque reaproveitáveis"
          colorClass="text-warning bg-warning/10 border-warning/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border shadow-sm flex flex-col">
          <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Produção (Últimos 7 dias)
          </h2>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                />
                <Legend />
                <Bar dataKey="Boas" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Refugo" fill="var(--color-danger)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Sobras" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feed de Atividades */}
        <div className="p-6 rounded-3xl bg-card border border-border shadow-sm flex flex-col h-[400px]">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-info" />
            Últimos Apontamentos
          </h2>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {logs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center mt-10">Nenhum apontamento registrado.</p>
            ) : (
              logs.slice(0, 15).map(log => {
                const cell = cells.find(c => c.id === log.cellId);
                const batch = batches.find(b => b.id === log.batchId);
                
                // Mapeamento visual para os 4 tipos de apontamento
                const typeConfig: Record<string, { bg: string; icon: React.ReactNode; label: string }> = {
                  entry: { bg: 'bg-info/20 text-info', icon: <Play className="w-3 h-3" />, label: 'deu entrada de' },
                  exit: { bg: 'bg-success/20 text-success', icon: <CheckCircle2 className="w-3 h-3" />, label: 'apontou' },
                  scrap: { bg: 'bg-danger/20 text-danger', icon: <AlertTriangle className="w-3 h-3" />, label: 'registrou' },
                  leftover: { bg: 'bg-warning/20 text-warning', icon: <Scissors className="w-3 h-3" />, label: 'separou' },
                };
                const config = typeConfig[log.type] || typeConfig.exit;

                const typeLabels: Record<string, string> = {
                  entry: 'peças (entrada)',
                  exit: 'peças boas',
                  scrap: 'refugos',
                  leftover: 'sobras',
                };
                
                return (
                  <div key={log.id} className="flex gap-3 text-sm">
                    <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${config.bg}`}>
                      {config.icon}
                    </div>
                    <div>
                      <p className="text-foreground">
                        <span className="font-semibold">{log.operatorName || log.operatorEmail?.split('@')[0]}</span> {config.label} 
                        <span className="font-bold mx-1">{log.quantity}</span> 
                        {typeLabels[log.type]} no lote <span className="font-semibold">{batch?.productName || "Desconhecido"}</span>.
                      </p>
                      <div className="flex gap-2 items-center text-xs text-muted-foreground mt-1">
                        <span>{cell?.name || "Célula desconhecida"}</span>
                        <span>•</span>
                        <span>{log.timestamp?.toDate ? format(log.timestamp.toDate(), "HH:mm") : "Recente"}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Atalhos */}
      <div>
        <h2 className="font-bold text-lg mb-4">Acesso Rápido</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/operator" className="p-4 rounded-2xl bg-card border border-border hover:border-primary/40 transition-colors flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-xl"><ClipboardCheck className="w-5 h-5" /></div>
            <span className="font-semibold">Fazer Apontamento</span>
          </Link>
          {role === "gerente" && (
            <>
              <Link href="/batches" className="p-4 rounded-2xl bg-card border border-border hover:border-warning/40 transition-colors flex items-center gap-3">
                <div className="p-2 bg-warning/10 text-warning rounded-xl"><Package className="w-5 h-5" /></div>
                <span className="font-semibold">Gerenciar Lotes</span>
              </Link>
              <Link href="/cells" className="p-4 rounded-2xl bg-card border border-border hover:border-info/40 transition-colors flex items-center gap-3">
                <div className="p-2 bg-info/10 text-info rounded-xl"><Factory className="w-5 h-5" /></div>
                <span className="font-semibold">Capacidade das Células</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, subtitle, colorClass }: any) {
  return (
    <div className="p-6 rounded-3xl bg-card border border-border shadow-sm flex flex-col h-full hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2.5 rounded-xl border ${colorClass}`}>
          {icon}
        </div>
        <h3 className="font-semibold text-muted-foreground text-sm">{title}</h3>
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
    </div>
  );
}
