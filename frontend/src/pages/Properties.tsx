import { useEffect, useState } from 'react';
import { properties } from '@/lib/api';
import { formatCents } from '@/lib/api';

export default function Properties() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '', address_line1: '', address_city: '', address_state: '', address_zip: '',
    purchase_price_cents: 0, land_value_cents: 0,
  });

  const load = async () => {
    try {
      const data = await properties.list();
      setList(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!form.name.trim()) return;
    try {
      await properties.create(form);
      setShowAdd(false);
      setForm({ name: '', address_line1: '', address_city: '', address_state: '', address_zip: '',
        purchase_price_cents: 0, land_value_cents: 0 });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-surface-100 rounded-2 p-5 animate-pulse">
              <div className="h-4 w-40 bg-surface-200 rounded mb-2" />
              <div className="h-3 w-60 bg-surface-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold font-sans text-text-primary">Properties</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
        >
          Add Property
        </button>
      </div>

      {error && (
        <div className="text-xs font-normal font-sans text-semantic-expense bg-semantic-expense/5 border border-semantic-expense/20 rounded-2 p-3 mb-4">
          {error}
          <button onClick={load} className="ml-2 underline">Retry</button>
        </div>
      )}

      {list.length === 0 && !loading ? (
        <div className="text-center py-16">
          <p className="text-base font-normal text-text-secondary mb-4">
            No properties yet. Add your first property to get started.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
          >
            Add Property
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((prop) => (
            <div
              key={prop.id}
              className="bg-surface-100 rounded-2 p-5 border-l-4 border-primary-500 hover:bg-surface-150 transition-colors duration-150"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold font-sans text-text-primary">{prop.name}</h3>
                  {prop.address_line1 && (
                    <p className="text-sm font-normal font-sans text-text-secondary">
                      {[prop.address_line1, prop.address_city, prop.address_state].filter(Boolean).join(', ')}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-medium font-sans text-semantic-income bg-semantic-income/10 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                    {prop.purchase_price_cents > 0 && (
                      <span className="text-xs font-normal font-sans text-text-tertiary">
                        27.5yr SL &middot; Placed: {prop.placed_in_service_date || 'N/A'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-sm font-medium font-mono text-text-primary">
                      {formatCents(prop.purchase_price_cents || 0)}
                    </div>
                    <div className="text-xs font-normal font-sans text-text-secondary">Basis</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Property Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-semibold font-sans text-text-primary mb-4">Add Property</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Property Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Mountain Cabin"
                  className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Address</label>
                <input
                  type="text"
                  value={form.address_line1}
                  onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
                  placeholder="123 Main St"
                  className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={form.address_city}
                  onChange={(e) => setForm({ ...form, address_city: e.target.value })}
                  placeholder="City"
                  className="col-span-2 h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
                <input
                  type="text"
                  value={form.address_state}
                  onChange={(e) => setForm({ ...form, address_state: e.target.value })}
                  placeholder="State"
                  className="h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Purchase Price ($)</label>
                <input
                  type="number"
                  value={form.purchase_price_cents / 100 || ''}
                  onChange={(e) => setForm({ ...form, purchase_price_cents: Math.round(parseFloat(e.target.value) * 100) || 0 })}
                  placeholder="500000"
                  className="w-full h-10 px-3 text-sm font-mono text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium font-sans text-text-primary block mb-1">Land Value ($)</label>
                <input
                  type="number"
                  value={form.land_value_cents / 100 || ''}
                  onChange={(e) => setForm({ ...form, land_value_cents: Math.round(parseFloat(e.target.value) * 100) || 0 })}
                  placeholder="50000"
                  className="w-full h-10 px-3 text-sm font-mono text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
                />
                <p className="text-xs font-normal font-sans text-text-tertiary mt-1">Typically 10-20% of purchase price</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 hover:text-primary-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!form.name.trim()}
                className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 disabled:bg-primary-200 disabled:text-white/60 transition-colors"
              >
                Add Property
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
