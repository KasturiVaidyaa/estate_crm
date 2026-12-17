import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Loader2, Plus, Trash2, Wallet } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ExpenseItem, IncomeItem } from '../../types';
import { formatDateShort, formatFullINR } from '../../utils/format';

const INCOME_CATEGORIES = [
  'Booking Commission',
  'Brokerage Fee',
  'Token Amount',
  'Consultation Fee',
  'Developer Payout',
  'Other',
];

const EXPENSE_CATEGORIES = [
  'Marketing & Ads',
  'Salaries & Incentives',
  'Office Rent',
  'Software & CRM',
  'Travel & Site Visits',
  'Utilities',
  'Other',
];

const PAYMENT_METHODS = ['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash'];

export const FinancePage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpenses: 0, netBalance: 0 });
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [incomeForm, setIncomeForm] = useState({
    title: '',
    category: 'Booking Commission',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Bank Transfer',
    referenceNumber: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Marketing & Ads',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Bank Transfer',
    vendor: '',
  });

  const loadFinance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          summary: { totalIncome: number; totalExpenses: number; netBalance: number };
          incomes: IncomeItem[];
          expenses: ExpenseItem[];
        };
      }>('/finance');
      setSummary(res.data.data.summary);
      setIncomes(res.data.data.incomes);
      setExpenses(res.data.data.expenses);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load financial records'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFinance();
  }, [loadFinance]);

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/finance/income', {
        ...incomeForm,
        amount: Number(incomeForm.amount),
      });
      setSuccessMsg('Income transaction recorded.');
      setIncomeForm({
        title: '',
        category: 'Booking Commission',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'Bank Transfer',
        referenceNumber: '',
      });
      void loadFinance();
    } catch (err) {
      setError(extractApiError(err, 'Failed to add income'));
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/finance/expenses', {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      setSuccessMsg('Expense transaction recorded.');
      setExpenseForm({
        title: '',
        category: 'Marketing & Ads',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'Bank Transfer',
        vendor: '',
      });
      void loadFinance();
    } catch (err) {
      setError(extractApiError(err, 'Failed to add expense'));
    }
  };

  const handleDeleteIncome = async (id: string) => {
    if (!window.confirm('Delete this income record?')) return;
    try {
      await apiClient.delete(`/finance/income/${id}`);
      void loadFinance();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete income record'));
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!window.confirm('Delete this expense record?')) return;
    try {
      await apiClient.delete(`/finance/expenses/${id}`);
      void loadFinance();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete expense record'));
    }
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Income &amp; Expenses</h1>
        <p className="text-xs text-slate-500">
          Track brokerage commissions, payouts, marketing expenses, and net balance
        </p>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Summary Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Total Income</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-950">
            {formatFullINR(summary.totalIncome)}
          </div>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
            <ArrowUpRight className="h-4 w-4" />
            <span>Total Expenses</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-rose-950">
            {formatFullINR(summary.totalExpenses)}
          </div>
        </div>
        <div className="rounded-2xl border border-brand-100 bg-brand-50/80 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-800">
            <Wallet className="h-4 w-4" />
            <span>Net Balance</span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-brand-950">
            {formatFullINR(summary.netBalance)}
          </div>
        </div>
      </div>

      {/* Add Forms */}
      {hasPermission('finance:manage') && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleAddIncome}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">Record Income</h2>
            <input
              type="text"
              required
              value={incomeForm.title}
              onChange={(e) => setIncomeForm({ ...incomeForm, title: e.target.value })}
              placeholder="Description (e.g. Crest Unit Commission)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={incomeForm.category}
                onChange={(e) => setIncomeForm({ ...incomeForm, category: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              >
                {INCOME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min="1"
                value={incomeForm.amount}
                onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                placeholder="Amount (INR)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="date"
                required
                value={incomeForm.date}
                onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <select
                value={incomeForm.paymentMethod}
                onChange={(e) => setIncomeForm({ ...incomeForm, paymentMethod: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={incomeForm.referenceNumber}
                onChange={(e) => setIncomeForm({ ...incomeForm, referenceNumber: e.target.value })}
                placeholder="Ref #"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Income
            </button>
          </form>

          <form
            onSubmit={handleAddExpense}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">Record Expense</h2>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              placeholder="Description (e.g. Meta Ads Campaign)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min="1"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="Amount (INR)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="date"
                required
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <select
                value={expenseForm.paymentMethod}
                onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={expenseForm.vendor}
                onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })}
                placeholder="Vendor"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Expense
            </button>
          </form>
        </div>
      )}

      {/* Transaction History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Income History</h2>
          <div className="mt-4 space-y-2.5">
            {incomes.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No income entries yet.</p>
            ) : (
              incomes.map((inc) => (
                <div key={inc._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{inc.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {inc.category} &bull; {inc.paymentMethod} &bull; {formatDateShort(inc.date)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-700">+{formatFullINR(inc.amount)}</span>
                    {hasPermission('finance:manage') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteIncome(inc._id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Expense History</h2>
          <div className="mt-4 space-y-2.5">
            {expenses.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No expense entries yet.</p>
            ) : (
              expenses.map((exp) => (
                <div key={exp._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{exp.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {exp.category} &bull; {exp.paymentMethod} &bull; {formatDateShort(exp.date)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-700">-{formatFullINR(exp.amount)}</span>
                    {hasPermission('finance:manage') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
