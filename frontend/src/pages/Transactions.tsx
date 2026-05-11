import { useEffect, useState } from 'react';
import { properties, transactions, formatCents } from '@/lib/api';

const CATEGORIES = [
  'rents_received', 'cleaning_maintenance', 'commissions', 'insurance',
  'repairs', 'utilities', 'advertising', 'auto_travel',
  'legal_professional', 'management_fees', 'mortgage_interest',
  'other_interest', 'supplies', 'property_taxes', 'other_expense', 'uncategorized',
];

const CATEGORY_LABELS: Record<string, string> = {
  rents_received: 'Rents Received',
  advertising: 'Advertising',
  auto_travel: 'Auto/Travel',
  cleaning_maintenance: 'Cleaning/Maintenance',
  commissions: 'Commissions',
  insurance: 'Insurance',
  legal_professional: 'Legal/Professional',
  management_fees: 'Management Fees',
  mortgage_interest: 'Mortgage Interest',
  other_interest: 'Other Interest',
  repairs: 'Repairs',
  supplies: 'Supplies',
  property_taxes: 'Property Taxes',
  utilities: 'Utilities',
  depreciation: 'Depreciation',
  other_expense: 'Other Expense',
  uncategorized: 'Uncategorized',
};

export default function TransactionsPage() {
  const [props, setProps] = useState<any[]>([]);
  const [txns, setTxns] = useState<any[]>([]);
  const [selectedProp, setSelectedProp] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    type: 'income', amount_cents: 0, date: new Date().toISOString().split('T')[0],
    description: '', schedule_e_category: 'rents_received', platform: 'manual',
  });

  useEffect(() => {
    properties.list().then((data) => {
      setProps(data);
      if (data.length > 0) setSelectedProp(data[0].id);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const loadTxns = async () => {
    if (!selectedProp) return;
    setLoading(true);
    setError('');
    try {
      const data = await transactions.list(selectedProp, { year });
      setTxns(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (selectedProp) loadTxns(); }, [selectedProp, year]);

  const handleAdd = async () => {
    if (!selectedProp) return;
    try {
      await transactions.create(selectedProp, {
        property_id: selectedProp,
        ...addForm,
      });
      setShowAdd(false);
      setAddForm({
        type: 'income', amount_cents: 0, date: new Date().toISOString().split('T')[0],
        description: '', schedule_e_category: 'rents_received', platform: 'manual',
      });
      loadTxns();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction? This cannot be undone.')) return;
    try {
      await transactions.delete(id);
      loadTxns();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold font-sans text-text-primary">Transactions</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
        >
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={selectedProp}
          onChange={(e) => setSelectedProp(e.target.value)}
          className="h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
        >
          {props.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
          className="h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
        >
          {[2024, 2025, 2026].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="text-xs font-normal font-sans text-semantic-expense bg-semantic-expense/5 border border-semantic-expense/20 rounded-2 p-3 mb-4">
          {error}
          <button onClick={loadTxns} className="ml-2 underline">Retry</button>
        </div>
      )}

      {/* Transaction Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 bg-surface-100 rounded-2 animate-pulse" />
          ))}
        </div>
      ) : txns.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-base font-normal text-text-secondary mb-4">
            No transactions found. Import a CSV or add one manually.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
          >
            Add Transaction
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-glass-border">
                <th className="text-left text-xs font-medium font-sans text-text-tertiary uppercase tracking-wider pb-2 pr-4">Date</th>
                <th className="text-left text-xs font-medium font-sans text-text-tertiary uppercase tracking-wider pb-2 pr-4">Description</th>
                <th className="text-left text-xs font-medium font-sans text-text-tertiary uppercase tracking-wider pb-2 pr-4">Category</th>
                <th className="text-right text-xs font-medium font-sans text-text-tertiary uppercase tracking-wider pb-2 pr-4">Amount</th>
                <th className="text-right text-xs font-medium font-sans text-text-tertiary uppercase tracking-wider pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((txn, idx) => (
                <tr
                  key={txn.id}
                  className={`border-b border-glass-border hover:bg-surface-150 transition-colors ${
                    idx % 2 === 0 ? 'bg-surface-50' : 'bg-surface-100'
                  }`}
                >
                  <td className="py-3 pr-4">
                    <span className="text-sm font-normal font-sans text-text-secondary">{txn.date}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-normal font-sans text-text-primary">{txn.description || '-'}</span>
                      <span className={`text-[10px] font-semibold font-mono uppercase px-1.5 py-0.5 rounded ${
                        txn.platform === 'airbnb' ? 'bg-[#FF5A5F]/10 text-[#FF5A5F]' :
                        txn.platform === 'vrbo' ? 'bg-[#008080]/10 text-[#008080]' :
                        'bg-surface-200 text-text-tertiary'
                      }`}>
                        {txn.platform}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`text-sm font-normal font-sans ${
                      txn.schedule_e_category === 'uncategorized' ? 'text-semantic-neutral italic' :
                      txn.type === 'income' ? 'text-semantic-income' : 'text-semantic-expense'
                    }`}>
                      {CATEGORY_LABELS[txn.schedule_e_category] || txn.schedule_e_category}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className={`text-sm font-medium font-mono ${
                      txn.type === 'income' ? 'text-semantic-income' : 'text-semantic-expense'
                    }`}>
                      {txn.type === 'income' ? '' : '-'}{formatCents(txn.amount_cents)}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(txn.id)}
                      className="text-xs font-medium font-sans text-text-tertiary hover:text-semantic-expense transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Transaction Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-semibold font-sans text-text-primary mb-4">Add Transaction</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Type</label>
                <select
                  value={addForm.type}
                  onChange={(e) => setAddForm({ ...addForm, type: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2"
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Description</label>
                <input
                  type="text"
                  value={addForm.description}
                  onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                  placeholder="June Jones booking"
                  className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-sm font-medium font-sans text-text-primary block mb-1">Amount ($)</label>
                  <input
                    type="number"
                    value={addForm.amount_cents / 100 || ''}
                    onChange={(e) => setAddForm({ ...addForm, amount_cents: Math.round(parseFloat(e.target.value) * 100) || 0 })}
                    placeholder="200"
                    className="w-full h-10 px-3 text-sm font-mono text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium font-sans text-text-primary block mb-1">Date</label>
                  <input
                    type="date"
                    value={addForm.date}
                    onChange={(e) => setAddForm({ ...addForm, date: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Category</label>
                <select
                  value={addForm.schedule_e_category}
                  onChange={(e) => setAddForm({ ...addForm, schedule_e_category: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{CATEGORY_LABELS[cat] || cat}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 hover:text-primary-600"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!addForm.description || addForm.amount_cents <= 0}
                className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 disabled:bg-primary-200 disabled:text-white/60"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
