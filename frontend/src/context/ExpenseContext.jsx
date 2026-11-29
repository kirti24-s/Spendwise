import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, ensureDemoLogin } from '../api/client';

const ExpenseContext = createContext();

const fallbackRecords = [
  {
    id: 1,
    reference_code: 'EXP-201',
    title: 'Monthly Salary',
    workspace: 'personal',
    type: 'income',
    category: 'Salary',
    amount: 65000,
    date: '2026-11-25',
    paymentMethod: 'Bank Transfer',
    taxDeductible: false,
    note: 'November salary credited',
  },
  {
    id: 2,
    reference_code: 'EXP-202',
    title: 'Client Website Project',
    workspace: 'business',
    type: 'income',
    category: 'Client Invoice',
    amount: 42000,
    date: '2026-11-24',
    paymentMethod: 'Bank Transfer',
    taxDeductible: false,
    note: 'Invoice #INV-108 paid',
  },
  {
    id: 3,
    reference_code: 'EXP-203',
    title: 'Cloud Hosting & Domain',
    workspace: 'business',
    type: 'expense',
    category: 'Software & Cloud',
    amount: 3200,
    date: '2026-11-23',
    paymentMethod: 'Card',
    taxDeductible: true,
    note: 'AWS & domain renewal',
  },
  {
    id: 4,
    reference_code: 'EXP-204',
    title: 'Supermarket Groceries',
    workspace: 'personal',
    type: 'expense',
    category: 'Food & Groceries',
    amount: 2850,
    date: '2026-11-22',
    paymentMethod: 'UPI',
    taxDeductible: false,
    note: 'Weekly household groceries',
  },
  {
    id: 5,
    reference_code: 'EXP-205',
    title: 'Office Internet & Wi-Fi',
    workspace: 'business',
    type: 'expense',
    category: 'Office & Utilities',
    amount: 1499,
    date: '2026-11-20',
    paymentMethod: 'UPI',
    taxDeductible: true,
    note: 'Fiber broadband monthly bill',
  },
  {
    id: 6,
    reference_code: 'EXP-206',
    title: 'Apartment Rent',
    workspace: 'personal',
    type: 'expense',
    category: 'Rent & Bills',
    amount: 18000,
    date: '2026-11-18',
    paymentMethod: 'Bank Transfer',
    taxDeductible: false,
    note: 'November house rent',
  },
];

const fallbackBudgets = [
  { id: 1, workspace: 'personal', category: 'Food & Groceries', limit: 10000 },
  { id: 2, workspace: 'personal', category: 'Rent & Bills', limit: 25000 },
  { id: 3, workspace: 'personal', category: 'Shopping & Leisure', limit: 8000 },
  { id: 4, workspace: 'business', category: 'Software & Cloud', limit: 10000 },
  { id: 5, workspace: 'business', category: 'Office & Utilities', limit: 8000 },
  { id: 6, workspace: 'business', category: 'Travel & Meals', limit: 12000 },
];

export const CATEGORIES = {
  personal: {
    expense: ['Food & Groceries', 'Rent & Bills', 'Shopping & Leisure', 'Health & Medical', 'Transport'],
    income: ['Salary', 'Freelance', 'Gift / Refund', 'Other Income'],
  },
  business: {
    expense: ['Software & Cloud', 'Office & Utilities', 'Travel & Meals', 'Marketing & Ads', 'Equipment'],
    income: ['Client Invoice', 'Product Sales', 'Consulting', 'Other Revenue'],
  },
};

const normalizeRecord = (item) => ({
  id: item.id,
  reference_code: item.reference_code || `EXP-${item.id}`,
  title: item.title,
  workspace: item.workspace,
  type: item.type,
  category: item.category,
  amount: Number(item.amount),
  date: item.entry_date || item.date,
  paymentMethod: item.payment_method || item.paymentMethod || 'UPI',
  taxDeductible: Boolean(item.tax_deductible ?? item.taxDeductible),
  note: item.note || '',
});

export function ExpenseProvider({ children }) {
  const [records, setRecords] = useState(fallbackRecords);
  const [budgets, setBudgets] = useState(fallbackBudgets);
  const [workspaceFilter, setWorkspaceFilter] = useState('all'); // 'all' | 'personal' | 'business'
  const [apiConnected, setApiConnected] = useState(false);

  // Sync with Laravel API on load
  useEffect(() => {
    let isMounted = true;

    async function syncFromLaravel() {
      try {
        await ensureDemoLogin();
        const [expRes, budRes] = await Promise.all([
          apiRequest('/expenses'),
          apiRequest('/budgets'),
        ]);

        if (!isMounted) return;
        if (Array.isArray(expRes.data)) {
          setRecords(expRes.data.map(normalizeRecord));
        }
        if (Array.isArray(budRes.data)) {
          setBudgets(
            budRes.data.map((b) => ({
              id: b.id,
              workspace: b.workspace,
              category: b.category,
              limit: Number(b.limit),
            }))
          );
        }
        setApiConnected(true);
      } catch {
        // Fallback to local state seamlessly if Laravel server isn't running yet
        if (isMounted) setApiConnected(false);
      }
    }

    syncFromLaravel();
    return () => {
      isMounted = false;
    };
  }, []);

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const addRecord = async (newItem) => {
    if (apiConnected) {
      try {
        const res = await apiRequest('/expenses', {
          method: 'POST',
          body: JSON.stringify({
            title: newItem.title,
            workspace: newItem.workspace,
            type: newItem.type,
            category: newItem.category,
            amount: Number(newItem.amount),
            entry_date: newItem.date,
            payment_method: newItem.paymentMethod,
            tax_deductible: Boolean(newItem.taxDeductible),
            note: newItem.note,
          }),
        });
        setRecords((prev) => [normalizeRecord(res.data), ...prev]);
        return;
      } catch (err) {
        console.error('API create failed, saving locally:', err);
      }
    }

    const entry = normalizeRecord({
      ...newItem,
      id: Date.now(),
      reference_code: `EXP-${Math.floor(100 + Math.random() * 900)}`,
    });
    setRecords((prev) => [entry, ...prev]);
  };

  const deleteRecord = async (id) => {
    if (apiConnected) {
      try {
        await apiRequest(`/expenses/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.error('API delete failed:', err);
      }
    }
    setRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const updateBudgetLimit = async (id, newLimit) => {
    const limitVal = Number(newLimit) || 0;
    if (apiConnected) {
      try {
        await apiRequest(`/budgets/${id}`, {
          method: 'PUT',
          body: JSON.stringify({ monthly_limit: limitVal }),
        });
      } catch (err) {
        console.error('API budget update failed:', err);
      }
    }
    setBudgets((prev) =>
      prev.map((b) => (b.id === id ? { ...b, limit: limitVal } : b))
    );
  };

  return (
    <ExpenseContext.Provider
      value={{
        records,
        budgets,
        workspaceFilter,
        setWorkspaceFilter,
        addRecord,
        deleteRecord,
        updateBudgetLimit,
        formatMoney,
        apiConnected,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export const useExpenses = () => useContext(ExpenseContext);
