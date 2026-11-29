import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  User,
  Briefcase,
  Receipt,
  ChevronRight,
} from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const { records, workspaceFilter, formatMoney } = useExpenses();

  const scopedRecords = records.filter(
    (r) => workspaceFilter === 'all' || r.workspace === workspaceFilter
  );

  const totalIncome = scopedRecords
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = scopedRecords
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const netSavings = totalIncome - totalExpense;

  const personalExpense = records
    .filter((r) => r.workspace === 'personal' && r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const businessExpense = records
    .filter((r) => r.workspace === 'business' && r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const taxDeductibleTotal = records
    .filter((r) => r.workspace === 'business' && r.type === 'expense' && r.taxDeductible)
    .reduce((sum, r) => sum + r.amount, 0);

  const categoryTotals = scopedRecords
    .filter((r) => r.type === 'expense')
    .reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  const workspaceTitle =
    workspaceFilter === 'personal'
      ? 'Personal Account Overview'
      : workspaceFilter === 'business'
      ? 'Business Account Overview'
      : 'Combined Personal & Business Overview';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{workspaceTitle}</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track where your money comes from and where it goes.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('add')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Add Income / Expense
        </button>
      </div>

      {/* 3 Main Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Income</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">{formatMoney(totalIncome)}</p>
          <p className="text-xs text-emerald-600 mt-1">Money received</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Expenses</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">{formatMoney(totalExpense)}</p>
          <p className="text-xs text-rose-600 mt-1">Money spent</p>
        </div>

        <div className="bg-slate-900 text-white rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Net Balance</span>
            <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full">
              {netSavings >= 0 ? 'Positive' : 'Deficit'}
            </span>
          </div>
          <p className="text-2xl font-bold mt-3">{formatMoney(netSavings)}</p>
          <p className="text-xs text-slate-400 mt-1">Income minus expenses</p>
        </div>
      </div>

      {/* Personal vs Business Split Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-blue-800">Personal Spending</p>
            <p className="text-lg font-bold text-slate-900">{formatMoney(personalExpense)}</p>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-amber-800">Business Spending</p>
            <p className="text-lg font-bold text-slate-900">{formatMoney(businessExpense)}</p>
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-800">Tax-Deductible Business</p>
            <p className="text-lg font-bold text-slate-900">{formatMoney(taxDeductibleTotal)}</p>
          </div>
        </div>
      </div>

      {/* Bottom Two Columns: Category Spending + Recent Entries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">Spending by Category</h2>
          {sortedCategories.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No expenses recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {sortedCategories.map(([category, amount]) => {
                const percent = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
                return (
                  <div key={category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{category}</span>
                      <span className="font-semibold text-slate-900">
                        {formatMoney(amount)}{' '}
                        <span className="text-xs font-normal text-slate-400">({percent}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Entries</h2>
            <button
              onClick={() => setActiveTab('records')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {scopedRecords.slice(0, 5).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-800 truncate">{item.title}</p>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        item.workspace === 'business'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {item.workspace}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.category} • {item.date}
                  </p>
                </div>

                <span
                  className={`text-sm font-bold shrink-0 ${
                    item.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {item.type === 'income' ? '+' : '-'} {formatMoney(item.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
