import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Search, Download, Trash2, Receipt } from 'lucide-react';

export default function RecordsList() {
  const { records, workspaceFilter, deleteRecord, formatMoney } = useExpenses();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredRecords = records.filter((item) => {
    const matchesWs = workspaceFilter === 'all' || item.workspace === workspaceFilter;
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.note.toLowerCase().includes(search.toLowerCase());
    return matchesWs && matchesType && matchesSearch;
  });

  const exportCSV = () => {
    const headers = ['Reference', 'Date', 'Workspace', 'Type', 'Title', 'Category', 'Amount', 'Payment Method', 'Tax Deductible', 'Note'];
    const rows = filteredRecords.map((r) => [
      r.reference_code,
      r.date,
      r.workspace,
      r.type,
      `"${r.title}"`,
      `"${r.category}"`,
      r.amount,
      r.paymentMethod,
      r.taxDeductible ? 'Yes' : 'No',
      `"${r.note}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `expenses-${workspaceFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Income & Expense Records</h1>
          <p className="text-slate-500 text-sm mt-1">
            Showing {filteredRecords.length} entries ({workspaceFilter} view)
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl self-start"
        >
          <Download className="w-4 h-4" />
          Download CSV
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item, category, or note..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'all', label: 'All' },
            { id: 'income', label: 'Income' },
            { id: 'expense', label: 'Expenses' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                typeFilter === tab.id
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No matching records found. Try changing your filter or search text.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-3.5 px-5">Item & Note</th>
                  <th className="py-3.5 px-4">Account</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.paymentMethod} • {item.note}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                            item.workspace === 'business'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {item.workspace}
                        </span>
                        {item.taxDeductible && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                            <Receipt className="w-3 h-3" /> Tax Deductible
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700">{item.category}</td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">{item.date}</td>

                    <td
                      className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                        item.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'} {formatMoney(item.amount)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => deleteRecord(item.id)}
                        title="Delete entry"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
