import { useEffect, useState } from 'react';
import { properties, reports, formatCents } from '@/lib/api';

export default function ReportsPage() {
  const [props, setProps] = useState<any[]>([]);
  const [selectedProp, setSelectedProp] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [taxReport, setTaxReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    properties.list().then((data) => {
      setProps(data);
    }).catch(() => {});
  }, []);

  const loadReport = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reports.taxSummary(year, selectedProp || undefined);
      setTaxReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const schedELabels: Record<string, string> = {
    rents_received: 'Line 3: Rents Received',
    advertising: 'Line 5: Advertising',
    auto_travel: 'Line 6: Auto/Travel',
    cleaning_maintenance: 'Line 7: Cleaning/Maintenance',
    commissions: 'Line 8: Commissions',
    insurance: 'Line 9: Insurance',
    legal_professional: 'Line 10: Legal/Professional',
    management_fees: 'Line 11: Management Fees',
    mortgage_interest: 'Line 12: Mortgage Interest',
    other_interest: 'Line 13: Other Interest',
    repairs: 'Line 14: Repairs',
    supplies: 'Line 15: Supplies',
    property_taxes: 'Line 16: Property Taxes',
    utilities: 'Line 17: Utilities',
    depreciation: 'Line 18: Depreciation',
    other_expense: 'Line 19: Other Expense',
  };

  return (
    <div className="pt-20 max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-semibold font-sans text-text-primary mb-6">Reports</h1>

      {/* Export Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-card rounded-2 p-5">
          <h2 className="text-base font-semibold font-sans text-text-primary mb-4">Export Configuration</h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium font-sans text-text-primary block mb-1">Tax Year</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
              >
                {[2024, 2025, 2026].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium font-sans text-text-primary block mb-1">Property</label>
              <select
                value={selectedProp}
                onChange={(e) => setSelectedProp(e.target.value)}
                className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 focus:outline-none focus:border-primary-500"
              >
                <option value="">All Properties</option>
                {props.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={loadReport}
              disabled={loading}
              className="w-full h-10 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 disabled:bg-primary-200 disabled:text-white/60 transition-colors flex items-center justify-center"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
              ) : (
                'Generate Report'
              )}
            </button>
          </div>
        </div>

        {/* Report Preview */}
        <div className="glass-card rounded-2 p-5">
          <h2 className="text-base font-semibold font-sans text-text-primary mb-4">Report Preview</h2>
          {error ? (
            <p className="text-sm font-normal text-semantic-expense">{error}</p>
          ) : taxReport ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-normal font-sans text-text-secondary">Selected</span>
                <span className="text-sm font-medium font-sans text-text-primary">
                  Tax Year {taxReport.tax_year}, {taxReport.property_name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-normal font-sans text-text-secondary">Income</span>
                <span className="text-sm font-medium font-mono text-semantic-income">
                  {formatCents(taxReport.total_income_cents)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-normal font-sans text-text-secondary">Expenses</span>
                <span className="text-sm font-medium font-mono text-semantic-expense">
                  {formatCents(-taxReport.total_expenses_cents)}
                </span>
              </div>
              <div className="h-px bg-glass-border" />
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold font-sans text-text-primary">Net</span>
                <span className="text-sm font-bold font-mono text-text-primary">
                  {formatCents(taxReport.net_income_cents)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-normal font-sans text-text-secondary">Depreciation</span>
                <span className="text-sm font-medium font-mono text-text-primary">
                  {formatCents(taxReport.depreciation_cents)}
                </span>
              </div>
              <button className="w-full h-10 text-sm font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-colors mt-2">
                Download PDF
              </button>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm font-normal text-text-tertiary">Select a year and property, then generate a report.</p>
            </div>
          )}
        </div>
      </div>

      {/* Schedule E Preview */}
      {taxReport && (
        <div className="glass-card rounded-2 p-5 mb-8">
          <h2 className="text-base font-semibold font-sans text-text-primary mb-4">
            Schedule E Preview — {taxReport.tax_year}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Income */}
            <div>
              <h3 className="text-sm font-semibold font-sans text-semantic-income mb-3">Income</h3>
              <div className="space-y-2">
                {Object.entries(taxReport.income_by_category).length === 0 ? (
                  <p className="text-sm font-normal text-text-tertiary">No income recorded</p>
                ) : (
                  Object.entries(taxReport.income_by_category as Record<string, number>).map(([cat, amount]) => (
                    <div key={cat} className="flex justify-between items-center">
                      <span className="text-sm font-normal font-sans text-text-secondary">
                        {schedELabels[cat] || cat}
                      </span>
                      <span className="text-sm font-medium font-mono text-semantic-income">
                        {formatCents(amount)}
                      </span>
                    </div>
                  ))
                )}
                <div className="h-px bg-glass-border" />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-sm font-semibold font-sans text-text-primary">Total Income</span>
                  <span className="text-sm font-bold font-mono text-semantic-income">
                    {formatCents(taxReport.total_income_cents)}
                  </span>
                </div>
              </div>
            </div>

            {/* Expenses */}
            <div>
              <h3 className="text-sm font-semibold font-sans text-semantic-expense mb-3">Expenses</h3>
              <div className="space-y-2">
                {Object.entries(taxReport.expenses_by_category).length === 0 ? (
                  <p className="text-sm font-normal text-text-tertiary">No expenses recorded</p>
                ) : (
                  Object.entries(taxReport.expenses_by_category as Record<string, number>).map(([cat, amount]) => (
                    <div key={cat} className="flex justify-between items-center">
                      <span className="text-sm font-normal font-sans text-text-secondary">
                        {schedELabels[cat] || cat}
                      </span>
                      <span className="text-sm font-medium font-mono text-semantic-expense">
                        {formatCents(-amount)}
                      </span>
                    </div>
                  ))
                )}
                <div className="h-px bg-glass-border" />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-sm font-semibold font-sans text-text-primary">Total Expenses</span>
                  <span className="text-sm font-bold font-mono text-semantic-expense">
                    {formatCents(-taxReport.total_expenses_cents)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Net */}
          <div className="mt-6 pt-4 border-t border-glass-border">
            <div className="flex justify-between items-center">
              <span className="text-base font-semibold font-sans text-text-primary">Net Rental Income</span>
              <span className="text-base font-bold font-mono text-text-primary">
                {formatCents(taxReport.net_income_cents)}
              </span>
            </div>
          </div>

          <p className="text-xs font-normal text-text-tertiary mt-6">
            This preview is generated from your categorized transactions and simplified depreciation calculations.
            It is an estimate, not a filed tax return. Your CPA should verify all figures before filing.
          </p>
        </div>
      )}

      {/* Tax Package Generator */}
      <div className="glass-card rounded-2 p-5">
        <h2 className="text-base font-semibold font-sans text-text-primary mb-2">Annual Tax Package</h2>
        <p className="text-sm font-normal text-text-secondary mb-4">
          Bundle everything for your CPA in one PDF.
        </p>
        <button className="px-4 py-2 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-colors">
          Generate Full Package
        </button>
      </div>
    </div>
  );
}
