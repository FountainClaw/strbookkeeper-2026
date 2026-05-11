import { Link } from 'react-router-dom';

const TIERS = [
  {
    name: 'Starter',
    price: 99,
    tagline: 'For single-property hosts',
    features: [
      { text: '1 Property', included: true },
      { text: 'CSV Imports', included: true },
      { text: 'Unlimited Transactions', included: true },
      { text: '14-Day Rule Calculator', included: true },
      { text: 'Depreciation (1 property)', included: true },
      { text: 'Schedule E Preview', included: true },
      { text: 'PDF Export', included: true },
      { text: 'CSV Export', included: true },
      { text: 'Manual Entry', included: true },
      { text: 'Receipt Upload', included: true },
      { text: 'Quarterly Tax Nudges', included: false },
      { text: 'Month-End Summaries', included: false },
      { text: 'CPA Share Link', included: false },
      { text: 'Receipt OCR', included: false },
      { text: 'Mileage Log', included: false },
      { text: 'YOY Comparison', included: false },
    ],
    highlighted: false,
  },
  {
    name: 'Plus',
    price: 149,
    tagline: 'Most popular for 2-property hosts',
    features: [
      { text: '2 Properties', included: true },
      { text: 'CSV Imports', included: true },
      { text: 'Unlimited Transactions', included: true },
      { text: '14-Day Rule Calculator', included: true },
      { text: 'Depreciation (2 properties)', included: true },
      { text: 'Schedule E Preview', included: true },
      { text: 'PDF Export', included: true },
      { text: 'CSV Export', included: true },
      { text: 'Manual Entry', included: true },
      { text: 'Receipt Upload', included: true },
      { text: 'Quarterly Tax Nudges', included: true },
      { text: 'Month-End Summaries', included: true },
      { text: 'CPA Share Link', included: false },
      { text: 'Receipt OCR', included: false },
      { text: 'Mileage Log', included: false },
      { text: 'YOY Comparison', included: false },
    ],
    highlighted: true,
  },
  {
    name: 'Pro',
    price: 199,
    tagline: 'For power hosts with 3-5 properties',
    features: [
      { text: '5 Properties', included: true },
      { text: 'CSV Imports', included: true },
      { text: 'Unlimited Transactions', included: true },
      { text: '14-Day Rule Calculator', included: true },
      { text: 'Depreciation (5 properties)', included: true },
      { text: 'Schedule E Preview', included: true },
      { text: 'PDF Export', included: true },
      { text: 'CSV Export', included: true },
      { text: 'Manual Entry', included: true },
      { text: 'Receipt Upload', included: true },
      { text: 'Quarterly Tax Nudges', included: true },
      { text: 'Month-End Summaries', included: true },
      { text: 'CPA Share Link', included: true },
      { text: 'Receipt OCR', included: true },
      { text: 'Mileage Log', included: true },
      { text: 'YOY Comparison', included: true },
    ],
    highlighted: false,
  },
];

const FAQ = [
  {
    q: "Why don't you offer monthly billing?",
    a: "Tax bookkeeping is an annual activity. Monthly billing would cost you $180-240/year for software you use heavily 2-3 months out of the year. Annual billing saves you money and aligns with how tax preparation actually works.",
  },
  {
    q: 'What happens if I cancel mid-year?',
    a: 'You retain access through your paid year. No refunds for partial years. Your data remains exportable for 90 days after cancellation.',
  },
  {
    q: 'Can I upgrade mid-year?',
    a: 'Yes. You\'ll pay the prorated difference for the remaining months of your annual term.',
  },
];

export default function Pricing() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 text-center py-12">
        <h1 className="text-3xl font-bold font-sans text-text-primary tracking-tight">
          One price. Once a year. Tax-ready books.
        </h1>
        <p className="text-base font-normal text-text-secondary mt-4">
          Annual billing only. 14-day free trial available.
        </p>
      </section>

      {/* Tier Cards */}
      <section className="max-w-7xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`w-full max-w-sm glass-card rounded-3 p-6 flex flex-col items-center ${
                tier.highlighted
                  ? 'border-primary-300 shadow-md -translate-y-1'
                  : ''
              } transition-all duration-200 hover:-translate-y-0.5`}
            >
              {/* Most Popular Badge */}
              {tier.highlighted && (
                <span className="text-xs font-semibold font-sans uppercase tracking-wider text-primary-500 bg-primary-500/10 px-3 py-1 rounded-full mb-3">
                  Most Popular
                </span>
              )}

              {/* Name */}
              <h2 className="text-sm font-medium font-sans uppercase tracking-wider text-text-secondary">
                {tier.name}
              </h2>

              {/* Price */}
              <div className="mt-4 text-center">
                <span className="text-4xl font-bold font-mono text-text-primary">
                  ${tier.price}
                </span>
                <p className="text-xs font-normal text-text-tertiary mt-1">per year</p>
              </div>

              <div className="w-full h-px bg-glass-border my-6" />

              {/* Features */}
              <ul className="w-full space-y-3">
                {tier.features.map((f) => (
                  <li key={f.text} className="flex items-center gap-3">
                    <span className={`text-sm shrink-0 ${
                      f.included ? 'text-primary-500' : 'text-text-tertiary'
                    }`}>
                      {f.included ? '✓' : '·'}
                    </span>
                    <span className={`text-sm font-normal font-sans ${
                      f.included ? 'text-text-primary' : 'text-text-tertiary'
                    }`}>
                      {f.text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="w-full mt-8">
                <Link
                  to="/signup"
                  className={`block w-full text-center px-4 py-3 text-sm font-semibold font-sans rounded-2 transition-all duration-150 ${
                    tier.highlighted
                      ? 'bg-primary-500 text-text-inverse hover:bg-primary-600'
                      : 'bg-surface-100 text-text-primary border border-glass-border hover:bg-surface-150'
                  }`}
                >
                  Start Free Trial
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h2 className="text-xl font-semibold font-sans text-text-primary text-center mb-8">FAQ</h2>
        <div className="space-y-6">
          {FAQ.map((item) => (
            <div key={item.q} className="glass-card rounded-2 p-5">
              <h3 className="text-sm font-semibold font-sans text-text-primary mb-2">{item.q}</h3>
              <p className="text-sm font-normal text-text-secondary leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Transparency Box */}
      <section className="max-w-3xl mx-auto px-6 py-8">
        <div className="bg-surface-150 rounded-2 p-6">
          <h3 className="text-sm font-semibold font-sans text-text-primary mb-2">What's not included</h3>
          <ul className="text-sm font-normal text-text-secondary space-y-1">
            <li>This is bookkeeping software, not tax preparation.</li>
            <li>It does not file your taxes or replace a CPA.</li>
            <li>It does not provide legal or tax advice.</li>
          </ul>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="text-center py-12 px-6">
        <h2 className="text-2xl font-semibold font-sans text-text-primary mb-4">
          Start your 14-day free trial
        </h2>
        <p className="text-sm font-normal text-text-secondary mb-6">
          No credit card. Cancel anytime.
        </p>
        <Link
          to="/signup"
          className="inline-block px-8 py-3 text-base font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-all duration-150"
        >
          Start Free Trial
        </Link>
      </section>

      {/* Footer Disclaimer */}
      <footer className="py-8 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-xs font-normal text-text-tertiary leading-relaxed">
            STR Bookkeeper does not file taxes, guarantee audit outcomes, or replace professional tax advice.
            STR Bookkeeper is bookkeeping software, not a tax preparation service.
          </p>
        </div>
      </footer>
    </div>
  );
}
