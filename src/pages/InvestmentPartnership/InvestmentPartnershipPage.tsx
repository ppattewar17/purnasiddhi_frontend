import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Handshake,
  ChevronDown,
  Clock,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Users,
  LandPlot
} from 'lucide-react';
import {
  INVESTMENT_CATEGORIES,
  PARTNERSHIP_MODELS,
  PROCESS_STEPS,
  DUE_DILIGENCE,
  DOCUMENTS_NEEDED,
  FAQS,
  InvestmentCategory
} from './investmentPartnershipData';
import './InvestmentPartnership.css';

const RISK_CLASS: { [key: string]: string } = {
  Low: 'low',
  Moderate: 'moderate',
  'Moderate–High': 'mod-high',
  High: 'high'
};

const InvestmentPartnershipPage: React.FC = () => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const startEnquiry = (category?: InvestmentCategory, role?: 'LANDOWNER') => {
    const params = new URLSearchParams();
    if (category) params.set('category', category.slug);
    if (role) params.set('role', role.toLowerCase());
    navigate(`/investment/enquire${params.toString() ? `?${params}` : ''}`);
  };

  return (
    <div className="ivp-page">
      {/* Hero */}
      <section className="ivp-hero">
        <div className="ivp-hero-inner">
          <span className="ivp-chip">💼 Investment Partnership</span>
          <h1>
            Invest in real property projects, <span>with a partner you can verify</span>
          </h1>
          <p>
            Plot development, joint ventures, farmhouses, commercial, warehousing and hospitality. Every
            opportunity is checked for title, approvals and feasibility before you commit.
          </p>
          <div className="ivp-hero-actions">
            <button className="ivp-btn primary" onClick={() => startEnquiry()}>
              Start an enquiry <ArrowRight size={18} />
            </button>
            <button className="ivp-btn light" onClick={() => startEnquiry(undefined, 'LANDOWNER')}>
              <LandPlot size={18} /> I own land
            </button>
          </div>
          <div className="ivp-trust">
            <span>
              <ShieldCheck size={16} /> Title & approval checks
            </span>
            <span>
              <FileCheck2 size={16} /> Registered agreements
            </span>
            <span>
              <Handshake size={16} /> Project-specific partnerships
            </span>
          </div>
        </div>
      </section>

      <div className="ivp-container">
        {/* Categories */}
        <section className="ivp-section">
          <div className="ivp-section-head">
            <span className="ivp-eyebrow">7 services available</span>
            <h2>Choose how you want to invest</h2>
            <p>Pick a category to see how it works, typical timelines and what we verify.</p>
          </div>

          <div className="ivp-categories">
            {INVESTMENT_CATEGORIES.map((c) => {
              const isOpen = expanded === c.id;
              return (
                <article
                  key={c.id}
                  className={`ivp-cat ${isOpen ? 'open' : ''}`}
                  style={{ ['--accent' as string]: c.accent } as React.CSSProperties}
                >
                  <div className="ivp-cat-top">
                    <span className="ivp-cat-emoji">{c.emoji}</span>
                    <span className={`ivp-risk ${RISK_CLASS[c.riskLevel]}`}>
                      <Gauge size={12} /> {c.riskLevel} risk
                    </span>
                  </div>
                  <h3>{c.name}</h3>
                  <p className="ivp-cat-tagline">{c.tagline}</p>
                  <p className="ivp-cat-desc">{c.description}</p>

                  <div className="ivp-cat-meta">
                    <span>
                      <Clock size={14} /> {c.horizon}
                    </span>
                    <span>
                      <Users size={14} /> {c.idealFor}
                    </span>
                  </div>

                  {isOpen && (
                    <div className="ivp-cat-more">
                      <h4>How it works</h4>
                      <ol>
                        {c.howItWorks.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                      <h4>What we verify</h4>
                      <ul>
                        {c.keyChecks.map((k) => (
                          <li key={k}>
                            <CheckCircle2 size={14} /> {k}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="ivp-cat-actions">
                    <button className="ivp-link" onClick={() => setExpanded(isOpen ? null : c.id)}>
                      {isOpen ? 'Show less' : 'How it works'}
                      <ChevronDown size={16} className={isOpen ? 'flip' : ''} />
                    </button>
                    <button className="ivp-btn accent" onClick={() => startEnquiry(c)}>
                      Enquire <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Partnership models */}
        <section className="ivp-section">
          <div className="ivp-section-head">
            <span className="ivp-eyebrow">Partnership models</span>
            <h2>Three ways to partner</h2>
          </div>
          <div className="ivp-models">
            {PARTNERSHIP_MODELS.map((m) => (
              <div key={m.title} className="ivp-model">
                <span className="ivp-model-icon">{m.icon}</span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process */}
        <section className="ivp-section">
          <div className="ivp-section-head">
            <span className="ivp-eyebrow">How it works</span>
            <h2>From enquiry to agreement</h2>
          </div>
          <ol className="ivp-steps">
            {PROCESS_STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="ivp-step-num">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Due diligence + documents */}
        <section className="ivp-section ivp-two-col">
          <div className="ivp-panel">
            <h2>
              <ShieldCheck size={22} /> Our due diligence
            </h2>
            <p>Before any partnership is offered, we check:</p>
            <ul className="ivp-checklist">
              {DUE_DILIGENCE.map((d) => (
                <li key={d}>
                  <CheckCircle2 size={16} /> {d}
                </li>
              ))}
            </ul>
          </div>
          <div className="ivp-panel">
            <h2>
              <FileCheck2 size={22} /> Documents you'll need
            </h2>
            <p>Not needed to enquire, only when a partnership moves forward.</p>
            {DOCUMENTS_NEEDED.map((group) => (
              <div key={group.who} className="ivp-docs">
                <h4>{group.who}</h4>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="ivp-section">
          <div className="ivp-section-head">
            <span className="ivp-eyebrow">FAQ</span>
            <h2>Common questions</h2>
          </div>
          <div className="ivp-faq">
            {FAQS.map((f, i) => (
              <div key={f.q} className={`ivp-faq-item ${openFaq === i ? 'open' : ''}`}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
                  {f.q}
                  <ChevronDown size={18} />
                </button>
                {openFaq === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <section className="ivp-disclaimer">
          <AlertTriangle size={20} />
          <p>
            <strong>Important:</strong> Real estate investments are subject to market, regulatory, approval and
            execution risks. We do not offer guaranteed or assured returns and do not run pooled
            investment schemes. Each partnership relates to a specific identified project and is governed by its
            own registered agreement. Please read all documents carefully and consult your financial, legal and tax
            advisors before investing.
          </p>
        </section>

        {/* CTA */}
        <section className="ivp-cta">
          <div>
            <h2>Ready to explore an opportunity?</h2>
            <p>Tell us your budget or land details. It takes about 2 minutes and there is no obligation.</p>
          </div>
          <button className="ivp-btn primary" onClick={() => startEnquiry()}>
            Start an enquiry <ArrowRight size={18} />
          </button>
        </section>
      </div>
    </div>
  );
};

export default InvestmentPartnershipPage;
