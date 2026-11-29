import React, { useEffect, useState, useMemo } from 'react';
import {
  Wallet,
  Plus,
  Trash2,
  LogOut,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Briefcase,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  Receipt,
  SlidersHorizontal,
} from 'lucide-react';
import { api, getStoredToken, getStoredUser, clearAuthSession } from './services/api';
import AuthScreen from './components/AuthScreen';

const CATEGORIES = {
  personal: [
    'Food & Groceries',
    'Medical & Pharmacy',
    'Rent & Bills',
    'Transport & Fuel',
    'Shopping & Lifestyle',
    'Education',
    'Salary',
    'Freelance / Other Income',
  ],
  business: [
    'Software & Cloud',
    'Office & Utilities',
    'Marketing & Ads',
    'Travel & Client Meetings',
    'Equipment & Hardware',
    'Payroll & Contractors',
    'Client Invoice',
    'Product Sales',
  ],
};

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [apiOnline, setApiOnline] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [workspace, setWorkspace] = useState('personal'); // 'personal' | 'business'
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Add Entry Modal / Drawer state
  const [showAddForm, setShowAddForm] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const todayISO = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    title: '',
    type: 'expense',
    category: CATEGORIES.personal[0],
    amount: '',
    entry_date: todayISO,
    payment_method: 'UPI',
    tax_deductible: false,
    note: '',
  });

  // Budget Modal state
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgetForm, setBudgetForm] = useState({
    category: CATEGORIES.personal[0],
    monthly_limit: '',
  });

  // Check API health and verify stored token on boot
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await api.health();
        if (mounted) setApiOnline(true);
      } catch {
        if (mounted) setApiOnline(false);
      }

      const token = getStoredToken();
      if (!token) {
        if (mounted) setCheckingAuth(false);
        return;
      }

      try {
        const res = await api.me();
        if (mounted) {
          setUser(res.user);
          setApiOnline(true);
        }
      } catch (err) {
        if (err.status === 401) {
          clearAuthSession();
          if (mounted) setUser(null);
        }
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Load expenses & budgets whenever user or workspace changes
  const fetchWorkspaceData = async () => {
    if (!user) return;
    setLoadingData(true);
    setErrorBanner('');
    try {
      const [expData, budData] = await Promise.all([
        api.getExpenses(workspace),
        api.getBudgets(workspace),
      ]);
      setExpenses(expData);
      setBudgets(budData);
      setApiOnline(true);
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
      } else {
        setErrorBanner(err.message);
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWorkspaceData();
      setForm((prev) => ({
        ...prev,
        category: CATEGORIES[workspace][0],
        tax_deductible: workspace === 'business',
      }));
      setBudgetForm((prev) => ({
        ...prev,
        category: CATEGORIES[workspace][0],
      }));
    }
  }, [user, workspace]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    clearAuthSession();
    setUser(null);
    setExpenses([]);
    setBudgets([]);
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    try {
      const created = await api.createExpense({
        ...form,
        workspace,
        amount: parseFloat(form.amount),
      });
      setExpenses((prev) => [created, ...prev]);
      setForm({
        title: '',
        type: 'expense',
        category: CATEGORIES[workspace][0],
        amount: '',
        entry_date: todayISO,
        payment_method: 'UPI',
        tax_deductible: workspace === 'business',
        note: '',
      });
      setShowAddForm(false);
      setSavedBanner(`Saved "${created.title}" (${created.reference_code}) to MySQL.`);
      setTimeout(() => setSavedBanner(''), 4000);
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.deleteExpense(id);
      setExpenses((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    try {
      const saved = await api.saveBudget({
        workspace,
        category: budgetForm.category,
        monthly_limit: parseFloat(budgetForm.monthly_limit),
      });
      setBudgets((prev) => {
        const filtered = prev.filter((b) => b.category !== saved.category);
        return [...filtered, saved];
      });
      setBudgetForm({ category: CATEGORIES[workspace][0], monthly_limit: '' });
      setShowBudgetForm(false);
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleDeleteBudget = async (id) => {
    try {
      await api.deleteBudget(id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  // Summary metrics (starts cleanly at 0 for every new user)
  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const item of expenses) {
      if (item.type === 'income') income += Number(item.amount);
      else expense += Number(item.amount);
    }
    return {
      income,
      expense,
      balance: income - expense,
    };
  }, [expenses]);

  // Spent per category for budget progress bars
  const categorySpend = useMemo(() => {
    const map = {};
    for (const item of expenses) {
      if (item.type === 'expense') {
        map[item.category] = (map[item.category] || 0) + Number(item.amount);
      }
    }
    return map;
  }, [expenses]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Connecting to SpendWise API...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(u) => setUser(u)} apiOnline={apiOnline} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/90 sticky top-0 z-20 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-tight">SpendWise</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Laravel API Live
                </span>
              </div>
              <p className="text-xs text-slate-400">Signed in as {user.name} ({user.email})</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Workspace Switcher */}
            <div className="flex p-1 bg-slate-950 border border-slate-800 rounded-xl">
              <button
                onClick={() => setWorkspace('personal')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  workspace === 'personal'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                Personal
              </button>
              <button
                onClick={() => setWorkspace('business')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  workspace === 'business'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Business
              </button>
            </div>

            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition shadow"
            >
              <Plus className="w-4 h-4" />
              Add Entry
            </button>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Notifications */}
        {savedBanner && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedBanner}</span>
          </div>
        )}
        {errorBanner && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Add Entry Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateExpense}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white capitalize">
                New {workspace} Transaction
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                >
                  <option value="expense">Expense (-)</option>
                  <option value="income">Income (+)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Title / Description</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Hospital Medicine"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                >
                  {CATEGORIES[workspace].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={form.entry_date}
                  onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Payment Method</label>
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.tax_deductible}
                  onChange={(e) => setForm({ ...form, tax_deductible: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-700 text-emerald-500"
                />
                Mark as Tax Deductible
              </label>

              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition"
              >
                Save to Database
              </button>
            </div>
          </form>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Net {workspace === 'personal' ? 'Personal' : 'Business'} Balance</span>
              <PiggyBank className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-white">{formatINR(summary.balance)}</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Total Income</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">{formatINR(summary.income)}</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Total Expenses</span>
              <TrendingDown className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-bold text-rose-400">{formatINR(summary.expense)}</p>
          </div>
        </div>

        {/* Main Content Grid: Ledger Table + Monthly Budgets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions Ledger */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white capitalize">
                  {workspace} Transactions ({expenses.length})
                </h2>
              </div>
            </div>

            {loadingData ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading your records...</div>
            ) : expenses.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-300">No entries yet</p>
                <p className="text-xs text-slate-500">
                  Your ledger starts completely clean at ₹0.00. Click <strong>Add Entry</strong> above to record your first transaction.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400 bg-slate-950/50">
                      <th className="py-3 px-4">Ref</th>
                      <th className="py-3 px-4">Title & Category</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {expenses.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/30">
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {item.reference_code}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-white">{item.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {item.category} • {item.payment_method}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{item.entry_date}</td>
                        <td
                          className={`py-3 px-4 text-right font-semibold ${
                            item.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {item.type === 'income' ? '+' : '-'}
                          {formatINR(item.amount)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteExpense(item.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Category Budgets */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white">Category Budgets</h2>
              </div>
              <button
                onClick={() => setShowBudgetForm((v) => !v)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
              >
                {showBudgetForm ? 'Close' : '+ Set Limit'}
              </button>
            </div>

            {showBudgetForm && (
              <form
                onSubmit={handleSaveBudget}
                className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3"
              >
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Category</label>
                  <select
                    value={budgetForm.category}
                    onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  >
                    {CATEGORIES[workspace].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Monthly Limit (₹)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={budgetForm.monthly_limit}
                    onChange={(e) =>
                      setBudgetForm({ ...budgetForm, monthly_limit: e.target.value })
                    }
                    placeholder="e.g. 5000"
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                >
                  Save Budget Limit
                </button>
              </form>
            )}

            {budgets.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No budget limits configured yet. Click <strong>+ Set Limit</strong> to track monthly caps.
              </p>
            ) : (
              <div className="space-y-3">
                {budgets.map((b) => {
                  const spent = categorySpend[b.category] || 0;
                  const pct = b.monthly_limit > 0 ? Math.min(100, Math.round((spent / b.monthly_limit) * 100)) : 0;
                  const over = spent > b.monthly_limit;
                  return (
                    <div
                      key={b.id}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">{b.category}</span>
                        <button
                          onClick={() => handleDeleteBudget(b.id)}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{formatINR(spent)} spent</span>
                        <span>Limit: {formatINR(b.monthly_limit)}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            over ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
