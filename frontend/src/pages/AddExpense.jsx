import React, { useState } from 'react';
import { useExpenses, CATEGORIES } from '../context/ExpenseContext';
import { User, Briefcase, CheckCircle2 } from 'lucide-react';

export default function AddExpense({ setActiveTab }) {
  const { addRecord } = useExpenses();

  const [workspace, setWorkspace] = useState('personal');
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.personal.expense[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [taxDeductible, setTaxDeductible] = useState(false);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const handleWorkspaceChange = (newWs) => {
    setWorkspace(newWs);
    setCategory(CATEGORIES[newWs][type][0]);
    if (newWs === 'personal') setTaxDeductible(false);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(CATEGORIES[workspace][newType][0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || Number(amount) <= 0) return;

    await addRecord({
      title: title.trim(),
      workspace,
      type,
      category,
      amount: Number(amount),
      date,
      paymentMethod,
      taxDeductible: workspace === 'business' && type === 'expense' ? taxDeductible : false,
      note: note.trim() || 'Recorded entry',
    });

    setSaved(true);
  };

  if (saved) {
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mt-4">Entry Saved!</h2>
        <p className="text-slate-500 text-sm mt-1">
          Your {workspace} {type} has been added to your records.
        </p>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => {
              setTitle('');
              setAmount('');
              setNote('');
              setSaved(false);
            }}
            className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 font-semibold text-sm rounded-xl hover:bg-slate-50"
          >
            Add Another
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex-1 py-2.5 px-4 bg-emerald-600 text-white font-semibold text-sm rounded-xl hover:bg-emerald-700"
          >
            Go to Overview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add New Entry</h1>
        <p className="text-slate-500 text-sm mt-1">
          Choose Personal or Business and enter the amount below.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            1. Account Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleWorkspaceChange('personal')}
              className={`p-3.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all ${
                workspace === 'personal'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <User className="w-4 h-4" />
              Personal
            </button>

            <button
              type="button"
              onClick={() => handleWorkspaceChange('business')}
              className={`p-3.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all ${
                workspace === 'business'
                  ? 'border-amber-600 bg-amber-50 text-amber-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Business
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            2. Entry Type
          </label>
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                type === 'expense'
                  ? 'bg-white text-rose-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense (Money Out)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income (Money In)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title / Item</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={workspace === 'business' ? 'e.g. Software License' : 'e.g. Groceries'}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CATEGORIES[workspace][type].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {['UPI', 'Card', 'Bank Transfer', 'Cash'].map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                  paymentMethod === method
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        {workspace === 'business' && type === 'expense' && (
          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={taxDeductible}
              onChange={(e) => setTaxDeductible(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            <div>
              <p className="text-sm font-semibold text-slate-800">Mark as Tax-Deductible Expense</p>
              <p className="text-xs text-slate-500">
                Helps separate claimable business expenses during tax filing.
              </p>
            </div>
          </label>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Note (Optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a short description..."
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors shadow-sm"
        >
          Save Entry
        </button>
      </form>
    </div>
  );
}
