"use client";

import { useAuth } from "@/contexts/AuthContext";
import { LogOut, LayoutDashboard, Factory, Settings, Activity } from "lucide-react";

export default function DashboardPage() {
  const { user, role, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/80 px-6 backdrop-blur">
        <div className="flex items-center gap-3 font-bold text-lg">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary">
            <Activity className="w-5 h-5" />
          </div>
          Pipeline Analytics
        </div>
        
        <div className="ml-auto flex items-center gap-4">
          <div className="text-sm text-right hidden sm:block">
            <p className="font-medium leading-none">{user?.email}</p>
            <p className="text-xs text-muted-foreground mt-1 capitalize">Acesso: {role}</p>
          </div>
          <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-sm">
            {user?.email?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="w-px h-6 bg-border mx-1"></div>
          <button
            onClick={logout}
            className="p-2 rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger transition-colors group"
            title="Sair do sistema"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-lg">Visão geral da produção e atalhos rápidos.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardCard
            icon={<Factory className="w-6 h-6" />}
            title="Células Ativas"
            value="0"
            description="Módulo de células em desenvolvimento (Etapa 3)."
            colorClass="text-info bg-info/10 border-info/20"
          />

          <DashboardCard
            icon={<LayoutDashboard className="w-6 h-6" />}
            title="Lotes em Andamento"
            value="0"
            description="Módulo de lotes em desenvolvimento (Etapa 5)."
            colorClass="text-warning bg-warning/10 border-warning/20"
          />
          
          <DashboardCard
            icon={<Settings className="w-6 h-6" />}
            title="Eficiência Média"
            value="--%"
            description="Módulo de monitoramento em desenvolvimento."
            colorClass="text-success bg-success/10 border-success/20"
          />
        </div>
      </main>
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
    <div className="p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300">
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-xl border ${colorClass}`}>
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-card-foreground">{title}</h3>
          <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
        </div>
      </div>
      <div className="h-px w-full bg-border/50 my-4" />
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
