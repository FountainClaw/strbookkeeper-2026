import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    title: 'CSV Import',
    desc: 'Drag-and-drop Airbnb and VRBO exports. Auto-categorizes to Schedule E line items. No manual data entry.',
  },
  {
    title: '14-Day Rule Tracker',
    desc: 'Automatically calculates IRC Section 280A(g) personal-use test. Know if your rental income is tax-free.',
  },
  {
    title: 'Simplified Depreciation',
    desc: 'Straight-line 27.5-year depreciation with mid-month convention. Tracks basis and accumulated deductions.',
  },
  {
    title: 'Schedule E Preview',
    desc: 'Live preview of IRS Form 1040 Schedule E layout. Income, expenses, and net per property.',
  },
  {
    title: 'Multi-Property',
    desc: 'Separate books for up to 2 properties. Independent depreciation schedules and 14-day rule calculations.',
  },
  {
    title: 'Tax Package Export',
    desc: 'PDF and CSV export with Schedule E summary, depreciation schedule, and 14-day analysis for your CPA.',
  },
];

const STEPS = [
  { num: 1, label: 'Add Property', desc: 'Enter your property details and purchase info for depreciation tracking.' },
  { num: 2, label: 'Import Bookings', desc: 'Upload your Airbnb or VRBO CSV. We handle the parsing and categorization.' },
  { num: 3, label: 'Get Tax-Ready', desc: 'Review your Schedule E preview, 14-day rule status, and export your report.' },
];

const PLATFORMS = [
  { name: 'Airbnb', color: 'text-[#FF5A5F]', bg: 'bg-[#FF5A5F]/10' },
  { name: 'VRBO', color: 'text-[#008080]', bg: 'bg-[#008080]/10' },
];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const problemRef = useRef<HTMLDivElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hero stagger
    const heroTL = gsap.timeline({ defaults: { ease: 'power2.out' } });
    heroTL
      .fromTo('.hero-heading', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 })
      .fromTo('.hero-subhead', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.4')
      .fromTo('.hero-cta-row', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, '-=0.3')
      .fromTo('.hero-trust-bar', { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.2');

    // Section reveals
    const revealSection = (selector: string, direction = 'up') => {
      const yMap: Record<string, number> = { up: 40, down: -40 };
      const y = direction.startsWith('up') || direction.startsWith('down') ? yMap[direction] || 40 : 0;
      return gsap.fromTo(selector,
        { y, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: selector, start: 'top 85%', toggleActions: 'play none none none' },
        }
      );
    };

    revealSection('.problem-section');
    revealSection('.demo-section');

    // Feature cards stagger
    gsap.fromTo('.feature-card',
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: 'power2.out',
        scrollTrigger: { trigger: '.features-grid', start: 'top 80%', toggleActions: 'play none none none' },
      }
    );

    // KPI counter
    gsap.utils.toArray('.stat-counter').forEach((el: any) => {
      const target = parseInt(el.dataset.value?.replace(/[$,K]/g, '') || '0', 10);
      gsap.fromTo(el,
        { textContent: 0 },
        {
          textContent: target, duration: 1.5, ease: 'power2.out', snap: { textContent: 1 },
          scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' },
        }
      );
    });

    // Demo calculator animation
    gsap.fromTo('.demo-calculator',
      { scale: 0.95, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.demo-section', start: 'top 80%', toggleActions: 'play none none none' },
      }
    );

    gsap.fromTo('.demo-result-box',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.5, delay: 0.8,
        scrollTrigger: { trigger: '.demo-section', start: 'top 70%', toggleActions: 'play none none none' },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section ref={heroRef} className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="hero-heading text-4xl md:text-5xl font-bold font-sans text-text-primary tracking-tight leading-tight">
            Schedule E-ready bookkeeping<br />for short-term rental hosts
          </h1>
          <p className="hero-subhead text-lg font-normal text-text-secondary mt-6 max-w-2xl mx-auto">
            Import Airbnb and VRBO data. Track deductions. Generate tax-ready reports.
            No spreadsheets required.
          </p>
          <div className="hero-cta-row mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="px-8 py-3 text-base font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-all duration-150 shadow-sm hover:shadow-md"
            >
              Start Free Trial
            </Link>
            <Link
              to="/pricing"
              className="px-8 py-3 text-base font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-all duration-150"
            >
              View Plans
            </Link>
          </div>
          <p className="hero-trust-bar text-xs font-normal text-text-tertiary mt-4">
            14-day free trial. No credit card required. Cancel anytime.
          </p>
          <div className="hero-trust-bar mt-8 flex items-center justify-center gap-6 text-sm text-text-secondary">
            <span>Used by 2,000+ STR hosts</span>
            <span className="w-1 h-1 rounded-full bg-text-tertiary" />
            <span>SOC 2 Compliant</span>
            <span className="w-1 h-1 rounded-full bg-text-tertiary" />
            <span>Annual billing</span>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section ref={problemRef} className="problem-section bg-surface-100 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-semibold font-sans text-text-primary text-center mb-4">
              The $500 mistake Airbnb hosts make every April
            </h2>
            <p className="text-base font-normal text-text-secondary text-center mb-12">
              Most hosts overpay taxes because they miss deductions. Or under-report income and risk an audit.
              Spreadsheets are error-prone. CPAs are expensive for simple returns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { value: '$3,200', label: 'Average missed deductions per year' },
              { value: '62%', label: 'of hosts use spreadsheets or nothing' },
              { value: '47%', label: 'overpay taxes by not tracking properly' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="stat-counter text-3xl font-bold font-mono text-primary-500" data-value={stat.value.replace(/[$,]/g, '')}>
                  0
                </div>
                <div className="text-sm font-normal text-text-secondary mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14-Day Rule Demo */}
      <section ref={demoRef} className="demo-section py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-semibold font-sans text-text-primary text-center mb-4">
            Know if your rental income is tax-free
          </h2>
          <p className="text-base font-normal text-text-secondary text-center mb-10">
            The IRS 14-day rule (Section 280A) can make your rental income completely tax-free.
            We calculate it automatically.
          </p>

          <div className="demo-calculator glass-card rounded-3 p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
              <div>
                <div className="text-sm font-medium text-text-secondary mb-2">Nights rented: <span className="text-text-primary font-semibold font-mono">45</span></div>
                <div className="h-3 bg-surface-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-text-secondary mb-2">Personal use: <span className="text-text-primary font-semibold font-mono">5</span></div>
                <div className="h-3 bg-surface-200 rounded-full overflow-hidden">
                  <div className="h-full bg-semantic-warning rounded-full" style={{ width: '8%' }} />
                </div>
              </div>
            </div>

            <div className="demo-result-box bg-semantic-warning/5 border border-semantic-warning/20 rounded-2 p-4">
              <div className="flex items-start gap-3">
                <span className="text-semantic-warning text-base font-bold font-sans shrink-0">i</span>
                <div>
                  <p className="text-sm font-semibold text-semantic-warning font-sans">Taxable Income</p>
                  <p className="text-xs font-normal text-text-secondary mt-1">
                    45 rental nights &gt; 14. Income must be reported on Schedule E.
                    <span className="block mt-1 text-xs text-text-tertiary">
                      (If you had more personal-use days, the 14-day rule might apply.)
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link to="/signup" className="text-sm font-semibold text-primary-500 hover:text-primary-600 transition-colors font-sans">
              Try it with your own data &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section ref={featuresRef} className="bg-surface-100 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-semibold font-sans text-text-primary text-center mb-12">
            Everything you need for tax season
          </h2>

          <div className="features-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="feature-card bg-surface-100 border border-glass-border rounded-2 p-5 hover:-translate-y-0.5 transition-all duration-200">
                <h3 className="text-lg font-semibold font-sans text-text-primary mb-1">{feature.title}</h3>
                <p className="text-sm font-normal text-text-secondary leading-5">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-semibold font-sans text-text-primary text-center mb-12">
            How it works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-10 h-10 rounded-full bg-primary-500 text-text-inverse text-sm font-bold font-sans flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="text-base font-semibold font-sans text-text-primary mb-2">{step.label}</h3>
                <p className="text-sm font-normal text-text-secondary">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-10">
            {PLATFORMS.map((p) => (
              <span key={p.name} className={`text-xs font-semibold font-mono ${p.bg} ${p.color} px-3 py-1 rounded-full uppercase tracking-wider`}>
                {p.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="bg-surface-100 py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-semibold font-sans text-text-primary mb-4">
            One price. Once a year. Tax-ready books.
          </h2>
          <p className="text-base font-normal text-text-secondary mb-8">
            From $99/year. Start your 14-day free trial.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/pricing"
              className="px-6 py-2.5 text-sm font-semibold font-sans text-primary-500 bg-surface-100 border border-glass-border rounded-2 hover:bg-surface-150 transition-all duration-150"
            >
              View Plans
            </Link>
            <Link
              to="/signup"
              className="px-6 py-2.5 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 transition-all duration-150"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-xs font-normal text-text-tertiary leading-relaxed">
            STR Bookkeeper is bookkeeping software. It is not a tax preparation service, does not provide legal or tax advice,
            and does not guarantee IRS audit protection. Always consult a qualified CPA or tax professional.
          </p>
          <p className="text-xs font-normal text-text-tertiary mt-4">
            &copy; {new Date().getFullYear()} STR Bookkeeper. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
