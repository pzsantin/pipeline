"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, LayoutDashboard, Factory, ArrowRight, Package, Menu, X, LogOut, ClipboardCheck } from "lucide-react";
import Link from "next/link";

/**
 * ARQUIVO: src/app/(protected)/layout.tsx
 * ETAPA 3 - Refatoração do Layout
 * Transformado para ter uma Sidebar lateral que gerencia a navegação entre os módulos do sistema.
 */

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, role, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-pulse">
            <Activity className="w-8 h-8 text-primary" />
          </div>
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Links de navegação para a Sidebar
  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Apontamento", href: "/operator", icon: ClipboardCheck },
    { name: "Células", href: "/cells", icon: Factory },
    { name: "Pipeline", href: "/pipeline", icon: ArrowRight },
    { name: "Lotes", href: "/batches", icon: Package },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/50">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 font-bold text-lg">
            <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary">
              <Activity className="w-5 h-5" />
            </div>
            Pipeline Analytics
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive 
                    ? "bg-primary text-primary-foreground font-medium shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Rodapé da Sidebar (User Info & Logout) */}
        <div className="p-4 border-t border-border bg-card/50">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-9 w-9 shrink-0 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold">
              {user.email?.charAt(0).toUpperCase()}
            </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold">{user?.displayName || user?.email?.split('@')[0] || "Usuário"}</p>
                <p className="text-xs text-muted-foreground capitalize">{role || "Operador"}</p>
              </div>
            <button 
              onClick={logout} 
              className="p-2 shrink-0 rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger transition-colors"
              title="Sair do sistema"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden h-16 border-b border-border bg-card/80 backdrop-blur px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 font-bold">
          <Activity className="w-5 h-5 text-primary" />
          Pipeline
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background pt-16 flex flex-col">
          <nav className="p-4 space-y-2 flex-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                    isActive ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-border flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{user.displayName || user.email}</span>
            <button onClick={logout} className="text-danger p-2"><LogOut className="w-5 h-5" /></button>
          </div>
        </div>
      )}

      {/* Main Content Area (Ajustado para scroll interno) */}
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
