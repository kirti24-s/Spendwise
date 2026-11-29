import React from 'react';
import { Wallet, LayoutDashboard, PlusCircle, ListFilter, PieChart, User, Briefcase, Layers } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';

export default function Navbar({ activeTab, setActiveTab }) {
  const { workspaceFilter, setWorkspaceFilter, apiConnected } = useExpenses();

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'add', label: 'Add Entry', icon: PlusCircle },
    { id: 'records', label: 'All Records', icon: ListFilter },
    { id: 'budgets', label: 'Budgets', icon: PieChart },
  ];

  const workspaces = [
    { id: 'all', label: 'All', icon: Layers },
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'business', label: 'Business', icon: Briefcase },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand + Connection Status */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 text-emerald-600 font-bold text-xl tracking-tight"
          >
            <div className="bg-emerald-600 text-white p-1.5 rounded-lg">
              <Wallet className="w-5 h-5" />
            </div>
            <span>SpendWise</span>
          </button>

          <span
            title={apiConnected ? 'Connected to Laravel API' : 'Running in Local Demo Mode'}
            className={`hidden lg:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
              apiConnected
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                apiConnected ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {apiConnected ? 'Laravel API Live' : 'Demo Mode'}
          </span>
        </div>

        {/* Main Page Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Personal vs Business Global Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          {workspaces.map((ws) => {
            const Icon = ws.icon;
            const active = workspaceFilter === ws.id;
            return (
              <button
                key={ws.id}
                onClick={() => setWorkspaceFilter(ws.id)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{ws.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="md:hidden flex border-t border-slate-100 bg-white">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 text-xs font-medium ${
                isActive ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-1" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
