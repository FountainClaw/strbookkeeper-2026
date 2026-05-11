import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboard, fourteenDayRule, formatCents } from '@/lib/api';

export default function Dashboard() {
  const [summary, setSummary] = useState<any>(null);
  const [fastRule, setFastRule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [sum, rule] = await Promise.all([
          dashboard.summary(),
          fourteenDayRule.get('all'),
        ]);
        setSummary(sum);
        setFastRule(rule);
        setDataLoaded(true);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-2 p-5 animate-pulse">
              <div className="h-3 w-20 bg-surface-200 rounded mb-3" />
              <div className="h-6 w-28 bg-surface-200 rounded" />
            </div>
          ))}
        </div>
        <div className="glass-card rounded-2 p-5 animate-pulse">
          <div className="h-3 w-32 bg-surface-200 rounded mb-3" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 w-full bg-surface-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
        <div className="text-center py-16">
          <p className="text-sm font-normal text-semantic-expense mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
        <div className="text-center py-16">
          <p className="text-base font-normal text-text-secondary mb-4">
            No data yet. Import a CSV or add a property to get started.
          </p>
          <Link
            to="/properties"
            className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
          >
            Add Your First Property
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold font-sans text-text-primary">Dashboard</h1>
        <div className="flex items-center gap-3">
          <Link
            to="/transactions"
            className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors"
          >
            Import CSV
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Income', value: summary?.total_income_cents || 0, trend: '+12% vs last year' },
          { label: 'Total Expenses', value: -(summary?.total_expenses_cents || 0), trend: null },
          { label: 'Net Income', value: summary?.net_income_cents || 0, trend: null },
          { label: 'Tax Savings Est.', value: summary?.tax_savings_estimate_cents || 0, trend: null },
        ].map((card) => (
          <div key={card.label} className="glass-card rounded-2 p-5 hover:bg-opacity-80 transition-all duration-150">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium font-sans text-text-secondary">{card.label}</span>
            </div>
            <div className="text-xl font-bold font-mono text-text-primary">
              {formatCents(card.value)}
            </div>
            {card.trend && (
              <span className="text-xs font-normal font-sans text-semantic-income">{card.trend}</span>
            )}
          </div>
        ))}
      </div>

      {/* 14-Day Rule Status */}
      {fastRule && (
        <div className={`rounded-2 p-4 mb-8 border ${
          fastRule.is_tax_exempt
            ? 'bg-semantic-income/5 border-semantic-income/20'
            : 'bg-semantic-warning/5 border-semantic-warning/20'
        }`}>
          <div className="flex items-start gap-3">
            <span className={`text-sm font-bold font-sans shrink-0 ${
              fastRule.is_tax_exempt ? 'text-semantic-income' : 'text-semantic-warning'
            }`}>
              {fastRule.is_tax_exempt ? '✓' : 'i'}
            </span>
            <div>
              <p className="text-sm font-semibold font-sans text-text-primary">
                {fastRule.is_tax_exempt
                  ? 'Tax-Free: Your property qualifies under Section 280A(g).'
                  : 'Taxable: Your rental income may need to be reported on Schedule E.'}
              </p>
              <p className="text-xs font-normal text-text-secondary mt-1">{fastRule.calculation_basis}</p>
            </div>
          </div>
        </div>
      )}

      {/* Schedule E Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-card rounded-2 p-5">
          <h2 className="text-base font-semibold font-sans text-text-primary mb-4">Income</h2>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-normal font-sans text-text-secondary">Rents Received</span>
              <span className="text-sm font-medium font-mono text-semantic-income">
                {formatCents(summary?.total_income_cents || 0)}
              </span>
            </div>
            <div className="h-px bg-glass-border" />
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm font-semibold font-sans text-text-primary">Total</span>
              <span className="text-sm font-bold font-mono text-semantic-income">
                {formatCents(summary?.total_income_cents || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2 p-5">
          <h2 className="text-base font-semibold font-sans text-text-primary mb-4">Expenses</h2>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-normal font-sans text-text-secondary">Total Expenses</span>
              <span className="text-sm font-medium font-mono text-semantic-expense">
                {formatCents(-(summary?.total_expenses_cents || 0))}
              </span>
            </div>
            <div className="h-px bg-glass-border" />
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm font-semibold font-sans text-text-primary">Total</span>
              <span className="text-sm font-bold font-mono text-semantic-expense">
                {formatCents(-(summary?.total_expenses_cents || 0))}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <Link to="/transactions" className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors">
          Import CSV
        </Link>
        <Link to="/transactions" className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-colors">
          Add Transaction
        </Link>
        <Link to="/properties" className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-colors">
          Add Personal Use Days
        </Link>
        <Link to="/reports" className="px-4 py-2 text-sm font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-colors">
          Export PDF
        </Link>
      </div>

      {/* Disclaimer */}
      <p className="text-xs font-normal text-text-tertiary text-center">
        This is a bookkeeping estimate. Review with your CPA.
      </p>
    </div>
  );
}
