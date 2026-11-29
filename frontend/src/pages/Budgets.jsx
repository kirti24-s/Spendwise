import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Edit2, Check } from 'lucide-react';

export default function Budgets() {
  const { records, budgets, workspaceFilter, updateBudgetLimit, formatMoney } = useExpenses();
  const [editingId, setEditingId] = useState(null);
  const [tempLimit, setTempLimit] = useState('');

  const visibleBudgets = budgets.filter(
    (b) => workspaceFilter === 'all' || b.workspace === workspaceFilter
  );

  const startEdit = (budget) => {
    setEditingId(budget.id);
    setTempLimit(String(budget.limit));
  };

  const saveEdit = async (id) => {
    await updateBudgetLimit(id, tempLimit);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Monthly Spending Budgets</h1>
        <p className="text-slate-500 text-sm mt-1">
          Keep personal and business spending under control with simple category limits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleBudgets.map((budget) => {
          const spent = records
            .filter(
              (r) =>
                r.workspace === budget.workspace &&
                r.type === 'expense' &&
                r.category === budget.category
            )
            .reduce((sum, r) => sum + r.amount, 0);

          const percent = budget.limit > 0 ? Math.min(100, Math.round((spent / budget.limit) * 100)) : 0;
          const isOver = spent > budget.limit;

          return (
            <div
              key={budget.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                      budget.workspace === 'business'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {budget.workspace}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1.5">{budget.category}</h3>
                </div>

                {editingId === budget.id ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      value={tempLimit}
                      onChange={(e) => setTempLimit(e.target.value)}
                      className="w-24 border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold"
                    />
                    <button
                      onClick={() => saveEdit(budget.id)}
                      className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(budget)}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg"
                  >
                    <Edit2 className="w-3 h-3" /> Edit Limit
                  </button>
                )}
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600">
                    Spent: <strong className="text-slate-900">{formatMoney(spent)}</strong>
                  </span>
                  <span className="text-slate-500">Limit: {formatMoney(budget.limit)}</span>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOver ? 'bg-rose-500' : percent > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <p
                  className={`text-xs mt-2 ${
                    isOver ? 'text-rose-600 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {isOver
                    ? `Over budget by ${formatMoney(spent - budget.limit)}`
                    : `${formatMoney(budget.limit - spent)} remaining this month`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
