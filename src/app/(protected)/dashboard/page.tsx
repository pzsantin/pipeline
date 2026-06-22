"use client";

import { Factory, LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";

/**
 * ARQUIVO: src/app/(protected)/dashboard/page.tsx
 * ETAPA 3 - Refatoração do Dashboard
 * Removido o Header interno pois agora a navegação e perfil ficam na Sidebar do Layout Protegido.
 */

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-lg">Visão geral da produção e atalhos rápidos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/cells" className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded-2xl">
          <DashboardCard
            icon={<Factory className="w-6 h-6" />}
            title="Células Ativas"
            value="Acessar Módulo"
            description="Gerencie as capacidades e equipes das células (Etapa 3)."
            colorClass="text-info bg-info/10 border-info/20"
          />
        </Link>

        <Link href="/batches" className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded-2xl cursor-not-allowed opacity-80">
          <DashboardCard
            icon={<LayoutDashboard className="w-6 h-6" />}
            title="Lotes em Andamento"
            value="Em breve"
            description="Módulo de lotes em desenvolvimento (Etapa 5)."
            colorClass="text-warning bg-warning/10 border-warning/20"
          />
        </Link>
        
        <div className="block opacity-80">
          <DashboardCard
            icon={<Settings className="w-6 h-6" />}
            title="Eficiência Média"
            value="--%"
            description="Módulo de monitoramento em desenvolvimento (Etapa 6)."
            colorClass="text-success bg-success/10 border-success/20"
          />
        </div>
      </div>
    </div>
  );
}

function DashboardCard({ 
  icon, 
  title, 
  value, 
  description, 
  colorClass 
}: { 
  icon: React.ReactNode; 
  title: string; 
  value: string; 
  description: string;
  colorClass: string;
}) {
  return (
    <div className="p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 h-full flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-xl border ${colorClass}`}>
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-card-foreground">{title}</h3>
          <p className="text-2xl font-bold mt-1 tracking-tight">{value}</p>
        </div>
      </div>
      <div className="h-px w-full bg-border/50 my-4" />
      <p className="text-sm text-muted-foreground leading-relaxed mt-auto">{description}</p>
    </div>
  );
}
