import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Wallet,
  LandPlot,
  Lightbulb,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  INVESTMENT_CATEGORIES,
  INVESTMENT_RANGES,
  HORIZONS,
  findCategory,
  ServiceCategory
} from './investmentPartnershipData';
import './InvestmentPartnership.css';

const API_URL = 'http://localhost:5000/api';

type Role = 'INVESTOR' | 'LANDOWNER' | 'PROJECT_OWNER';

const ROLES: { id: Role; title: string; text: string; icon: React.ReactNode }[] = [
  { id: 'INVESTOR', title: 'I want to invest', text: 'I have capital to invest in a project', icon: <Wallet size={22} /> },
  { id: 'LANDOWNER', title: 'I own land', text: 'I want to develop my land with a partner', icon: <LandPlot size={22} /> },
  { id: 'PROJECT_OWNER', title: 'I have a project', text: 'I need investment or a partner for my project', icon: <Lightbulb size={22} /> }
];

const STEPS = ['Category', 'Your details', 'Requirement', 'Review'];

const INVESTOR_TYPES = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'COMPANY', label: 'Company' },
  { value: 'PARTNERSHIP_FIRM', label: 'Partnership firm' },
  { value: 'HUF', label: 'HUF' },
  { value: 'TRUST', label: 'Trust' }
];

const STAGES = [
  { value: 'ANY', label: 'Any stage' },
  { value: 'LAND_ACQUISITION', label: 'Land acquisition' },
  { value: 'PLANNING_STAGE', label: 'Planning / approvals' },
  { value: 'UNDER_CONSTRUCTION', label: 'Under construction' },
  { value: 'READY_TO_SELL', label: 'Ready / income generating' }
];

const PREFERRED_INVESTMENT = [
  { value: 'FLEXIBLE', label: 'Flexible' },
  { value: 'LAND_PURCHASE', label: 'Land purchase' },
  { value: 'DEVELOPMENT', label: 'Development' },
  { value: 'JOINT_VENTURE', label: 'Joint venture' }
];

const AREA_UNITS = [
  { value: 'ACRE', label: 'Acre' },
  { value: 'GUNTHA', label: 'Guntha' },
  { value: 'HECTARE', label: 'Hectare' },
  { value: 'SQ_FT', label: 'Sq. ft' },
  { value: 'SQ_M', label: 'Sq. m' }
];

const LAND_TYPES = [
  { value: 'AGRICULTURAL', label: 'Agricultural' },
  { value: 'NON_AGRICULTURAL', label: 'NA (non-agricultural)' },
  { value: 'NA_IN_PROCESS', label: 'NA in process' },
  { value: 'NOT_SURE', label: 'Not sure' }
];

const SHARING_MODELS = [
  { value: 'OPEN_TO_DISCUSS', label: 'Open to discuss' },
  { value: 'AREA_SHARING', label: 'Area sharing' },
  { value: 'REVENUE_SHARING', label: 'Revenue sharing' },
  { value: 'OUTRIGHT_SALE', label: 'Outright sale' }
];

const CONTACT_MODES = [
  { value: 'CALL', label: 'Phone call' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'MEETING', label: 'In-person meeting' }
];

const BEST_TIMES = [
  { value: 'ANYTIME', label: 'Anytime' },
  { value: 'MORNING', label: 'Morning' },
  { value: 'AFTERNOON', label: 'Afternoon' },
  { value: 'EVENING', label: 'Evening' }
];

const labelOf = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label || v;
const rupees = (n?: string) => (n ? `₹${Number(n).toLocaleString('en-IN')}` : '—');

const InvestmentEnquiryForm: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();

  const initialCategory = findCategory(params.get('category'))?.id || null;
  const initialRole: Role = params.get('role') === 'landowner' ? 'LANDOWNER' : 'INVESTOR';

  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<ServiceCategory | null>(initialCategory);
  const [role, setRole] = useState<Role>(initialRole);

  const [details, setDetails] = useState({
    investorType: 'INDIVIDUAL',
    fullName: '',
    companyName: '',
    contactNumber: '',
    email: '',
    contactMode: 'CALL',
    bestTime: 'ANYTIME'
  });

  const [investor, setInvestor] = useState({
    rangeIndex: -1,
    horizon: '',
    locations: '',
    stage: 'ANY',
    preferredType: 'FLEXIBLE'
  });

  const [land, setLand] = useState({
    location: '',
    city: '',
    totalArea: '',
    areaUnit: 'ACRE',
    surveyNumber: '',
    landType: 'NOT_SURE',
    has712Extract: '',
    clearTitle: 'NOT_SURE',
    preferredModel: 'OPEN_TO_DISCUSS'
  });

  const [project, setProject] = useState({
    projectName: '',
    projectLocation: '',
    totalProjectCost: '',
    projectedRevenue: '',
    projectDuration: '',
    profitSharingRatio: '',
    description: ''
  });

  const [remarks, setRemarks] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [caseId, setCaseId] = useState<string | null>(null);

  // Prefill from the signed-in user (still editable)
  useEffect(() => {
    if (user) {
      setDetails((d) => ({
        ...d,
        fullName: d.fullName || user.fullName || '',
        contactNumber: d.contactNumber || user.phoneNumber || '',
        email: d.email || user.email || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, caseId]);

  const selectedCategory = useMemo(() => INVESTMENT_CATEGORIES.find((c) => c.id === category), [category]);

  const validate = (s: number) => {
    const e: { [key: string]: string } = {};
    if (s === 0 && !category) e.category = 'Please choose an investment category';
    if (s === 1) {
      if (!details.fullName.trim()) e.fullName = 'Name is required';
      if (!/^[6-9]\d{9}$/.test(details.contactNumber.trim())) e.contactNumber = 'Enter a valid 10-digit mobile number';
      if (details.email && !/^\S+@\S+\.\S+$/.test(details.email.trim())) e.email = 'Enter a valid email';
      if (details.investorType !== 'INDIVIDUAL' && !details.companyName.trim())
        e.companyName = 'Organisation name is required';
    }
    if (s === 2) {
      if (role === 'INVESTOR') {
        if (investor.rangeIndex < 0) e.range = 'Please choose your investment budget';
        if (!investor.horizon) e.horizon = 'Please choose an investment horizon';
      }
      if (role === 'LANDOWNER') {
        if (!land.location.trim()) e.location = 'Land location is required';
        if (!land.city.trim()) e.city = 'City / taluka is required';
        if (!land.totalArea || Number(land.totalArea) <= 0) e.totalArea = 'Enter the land area';
      }
      if (role === 'PROJECT_OWNER') {
        if (!project.projectName.trim()) e.projectName = 'Project name is required';
        if (!project.projectLocation.trim()) e.projectLocation = 'Project location is required';
        if (!project.description.trim()) e.description = 'Briefly describe the project';
      }
    }
    if (s === 3 && !accepted) e.accepted = 'Please confirm you have read the disclaimer';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validate(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const buildPayload = () => {
    const investmentType =
      role === 'LANDOWNER'
        ? 'LAND_POOLING'
        : role === 'PROJECT_OWNER'
          ? 'PROJECT_PARTNERSHIP'
          : category === 'JOINT_VENTURE'
            ? 'JOINT_VENTURE'
            : 'INVESTMENT_INQUIRY';

    const payload: any = {
      investmentType,
      serviceCategory: category,
      partnerRole: role,
      investorDetails: {
        investorType: details.investorType,
        fullName: details.fullName.trim(),
        companyName: details.investorType !== 'INDIVIDUAL' ? details.companyName.trim() : undefined,
        contactNumber: details.contactNumber.trim(),
        email: details.email.trim() || undefined
      },
      contactPreference: { mode: details.contactMode, bestTime: details.bestTime },
      projectPreferences: selectedCategory ? { projectType: [selectedCategory.projectType] } : undefined,
      disclaimerAccepted: accepted,
      remarks: remarks.trim() || undefined
    };

    if (role === 'INVESTOR') {
      const range = INVESTMENT_RANGES[investor.rangeIndex];
      payload.investmentCapacity = {
        minimumInvestment: range.min,
        maximumInvestment: range.max,
        preferredInvestmentType: investor.preferredType,
        investmentHorizon: investor.horizon
      };
      payload.projectPreferences = {
        ...payload.projectPreferences,
        preferredLocations: investor.locations
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        developmentStage: investor.stage
      };
    }

    if (role === 'LANDOWNER') {
      payload.landDetails = {
        location: land.location.trim(),
        city: land.city.trim(),
        totalArea: Number(land.totalArea),
        areaUnit: land.areaUnit,
        surveyNumber: land.surveyNumber.trim() || undefined,
        landType: land.landType,
        has712Extract: land.has712Extract === '' ? undefined : land.has712Extract === 'YES',
        clearTitle: land.clearTitle,
        preferredModel: land.preferredModel
      };
    }

    if (role === 'PROJECT_OWNER') {
      payload.projectProposal = {
        projectName: project.projectName.trim(),
        projectLocation: project.projectLocation.trim(),
        totalProjectCost: project.totalProjectCost ? Number(project.totalProjectCost) : undefined,
        projectedRevenue: project.projectedRevenue ? Number(project.projectedRevenue) : undefined,
        projectDuration: project.projectDuration.trim() || undefined,
        profitSharingRatio: project.profitSharingRatio.trim() || undefined,
        description: project.description.trim()
      };
    }

    return payload;
  };

  const submit = async () => {
    if (!validate(3)) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/signin');
        return;
      }
      const res = await fetch(`${API_URL}/investment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(buildPayload())
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const fieldMsg = data.errors?.[0]?.message;
        throw new Error(fieldMsg ? `${data.error}: ${fieldMsg}` : data.error || 'Failed to submit enquiry');
      }
      setCaseId(data.data?.investment?.caseId || 'Submitted');
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  const err = (key: string) => (errors[key] ? <span className="ivp-error">{errors[key]}</span> : null);

  // ---------- Success ----------
  if (caseId) {
    return (
      <div className="ivp-page ivp-form-page">
        <div className="ivp-success">
          <div className="ivp-success-icon">
            <CheckCircle2 size={44} />
          </div>
          <h1>Enquiry submitted</h1>
          <p>Thank you, {details.fullName.split(' ')[0]}. Your reference number is</p>
          <div className="ivp-case-id">{caseId}</div>
          <div className="ivp-next">
            <h3>What happens next</h3>
            <ol>
              <li>Our investment team reviews your enquiry.</li>
              <li>
                We contact you by {labelOf(CONTACT_MODES, details.contactMode).toLowerCase()}, usually within 1–2
                working days.
              </li>
              <li>If there's a fit, we share project details and begin due diligence.</li>
            </ol>
          </div>
          <div className="ivp-success-actions">
            <button className="ivp-btn ghost" onClick={() => navigate('/investment')}>
              Back to Investment Partnership
            </button>
            <button className="ivp-btn primary" onClick={() => navigate('/services')}>
              Explore other services <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Form ----------
  return (
    <div className="ivp-page ivp-form-page">
      <div className="ivp-form-wrap">
        <button className="ivp-back" onClick={() => (step === 0 ? navigate('/investment') : back())}>
          <ArrowLeft size={16} /> {step === 0 ? 'Investment Partnership' : 'Back'}
        </button>

        <div className="ivp-form-head">
          <h1>Investment enquiry</h1>
          <p>Takes about 2 minutes. No documents needed at this stage.</p>
        </div>

        {/* Stepper */}
        <ol className="ivp-stepper">
          {STEPS.map((label, i) => (
            <li key={label} className={i < step ? 'done' : i === step ? 'current' : ''}>
              <span>{i < step ? <Check size={14} /> : i + 1}</span>
              <em>{label}</em>
            </li>
          ))}
        </ol>

        <div className="ivp-card">
          {/* Step 1: category + role */}
          {step === 0 && (
            <>
              <h2>What are you interested in?</h2>
              <div className="ivp-pick-grid">
                {INVESTMENT_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`ivp-pick ${category === c.id ? 'selected' : ''}`}
                    style={{ ['--accent' as string]: c.accent } as React.CSSProperties}
                    onClick={() => setCategory(c.id)}
                  >
                    <span className="ivp-pick-emoji">{c.emoji}</span>
                    <strong>{c.name}</strong>
                    <small>{c.tagline}</small>
                    {category === c.id && (
                      <span className="ivp-pick-check">
                        <Check size={14} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {err('category')}

              <h2 className="ivp-mt">You are…</h2>
              <div className="ivp-role-grid">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`ivp-role ${role === r.id ? 'selected' : ''}`}
                    onClick={() => setRole(r.id)}
                  >
                    <span className="ivp-role-icon">{r.icon}</span>
                    <span>
                      <strong>{r.title}</strong>
                      <small>{r.text}</small>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Step 2: details */}
          {step === 1 && (
            <>
              <h2>Your details</h2>
              <div className="ivp-fields">
                <label className="ivp-field">
                  <span>Investing / partnering as</span>
                  <select
                    value={details.investorType}
                    onChange={(e) => setDetails({ ...details, investorType: e.target.value })}
                  >
                    {INVESTOR_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                {details.investorType !== 'INDIVIDUAL' && (
                  <label className="ivp-field">
                    <span>Organisation name *</span>
                    <input
                      value={details.companyName}
                      onChange={(e) => setDetails({ ...details, companyName: e.target.value })}
                      maxLength={150}
                    />
                    {err('companyName')}
                  </label>
                )}
                <label className="ivp-field">
                  <span>Full name *</span>
                  <input
                    value={details.fullName}
                    onChange={(e) => setDetails({ ...details, fullName: e.target.value })}
                    maxLength={100}
                  />
                  {err('fullName')}
                </label>
                <label className="ivp-field">
                  <span>Mobile number *</span>
                  <input
                    value={details.contactNumber}
                    inputMode="numeric"
                    maxLength={10}
                    onChange={(e) => setDetails({ ...details, contactNumber: e.target.value.replace(/\D/g, '') })}
                  />
                  {err('contactNumber')}
                </label>
                <label className="ivp-field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={details.email}
                    onChange={(e) => setDetails({ ...details, email: e.target.value })}
                    maxLength={150}
                  />
                  {err('email')}
                </label>
              </div>

              <h3 className="ivp-subhead">How should we contact you?</h3>
              <div className="ivp-chips">
                {CONTACT_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    className={details.contactMode === m.value ? 'selected' : ''}
                    onClick={() => setDetails({ ...details, contactMode: m.value })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="ivp-chips small">
                {BEST_TIMES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    className={details.bestTime === t.value ? 'selected' : ''}
                    onClick={() => setDetails({ ...details, bestTime: t.value })}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Step 3: requirement */}
          {step === 2 && role === 'INVESTOR' && (
            <>
              <h2>Your investment plan</h2>
              <h3 className="ivp-subhead">Budget *</h3>
              <div className="ivp-chips">
                {INVESTMENT_RANGES.map((r, i) => (
                  <button
                    key={r.label}
                    type="button"
                    className={investor.rangeIndex === i ? 'selected' : ''}
                    onClick={() => setInvestor({ ...investor, rangeIndex: i })}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {err('range')}

              <h3 className="ivp-subhead">Investment horizon *</h3>
              <div className="ivp-chips">
                {HORIZONS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={investor.horizon === h ? 'selected' : ''}
                    onClick={() => setInvestor({ ...investor, horizon: h })}
                  >
                    {h}
                  </button>
                ))}
              </div>
              {err('horizon')}

              <div className="ivp-fields ivp-mt">
                <label className="ivp-field wide">
                  <span>Preferred locations</span>
                  <input
                    placeholder="e.g. Pune, Hinjewadi, Lonavala (comma separated)"
                    value={investor.locations}
                    onChange={(e) => setInvestor({ ...investor, locations: e.target.value })}
                    maxLength={300}
                  />
                </label>
                <label className="ivp-field">
                  <span>Project stage</span>
                  <select value={investor.stage} onChange={(e) => setInvestor({ ...investor, stage: e.target.value })}>
                    {STAGES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ivp-field">
                  <span>Preferred structure</span>
                  <select
                    value={investor.preferredType}
                    onChange={(e) => setInvestor({ ...investor, preferredType: e.target.value })}
                  >
                    {PREFERRED_INVESTMENT.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}

          {step === 2 && role === 'LANDOWNER' && (
            <>
              <h2>About your land</h2>
              <div className="ivp-fields">
                <label className="ivp-field wide">
                  <span>Land location / village *</span>
                  <input
                    value={land.location}
                    onChange={(e) => setLand({ ...land, location: e.target.value })}
                    maxLength={200}
                  />
                  {err('location')}
                </label>
                <label className="ivp-field">
                  <span>City / taluka *</span>
                  <input value={land.city} onChange={(e) => setLand({ ...land, city: e.target.value })} maxLength={100} />
                  {err('city')}
                </label>
                <label className="ivp-field">
                  <span>Survey / Gat number</span>
                  <input
                    value={land.surveyNumber}
                    onChange={(e) => setLand({ ...land, surveyNumber: e.target.value })}
                    maxLength={60}
                  />
                </label>
                <label className="ivp-field">
                  <span>Total area *</span>
                  <div className="ivp-inline">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={land.totalArea}
                      onChange={(e) => setLand({ ...land, totalArea: e.target.value })}
                    />
                    <select value={land.areaUnit} onChange={(e) => setLand({ ...land, areaUnit: e.target.value })}>
                      {AREA_UNITS.map((u) => (
                        <option key={u.value} value={u.value}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {err('totalArea')}
                </label>
                <label className="ivp-field">
                  <span>Land type</span>
                  <select value={land.landType} onChange={(e) => setLand({ ...land, landType: e.target.value })}>
                    {LAND_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <h3 className="ivp-subhead">Do you have the 7/12 extract / property card?</h3>
              <div className="ivp-chips small">
                {['YES', 'NO'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={land.has712Extract === v ? 'selected' : ''}
                    onClick={() => setLand({ ...land, has712Extract: v })}
                  >
                    {v === 'YES' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>

              <h3 className="ivp-subhead">Is the title clear (no disputes or loans)?</h3>
              <div className="ivp-chips small">
                {[
                  ['YES', 'Yes'],
                  ['NO', 'No'],
                  ['NOT_SURE', 'Not sure']
                ].map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    className={land.clearTitle === v ? 'selected' : ''}
                    onClick={() => setLand({ ...land, clearTitle: v })}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <h3 className="ivp-subhead">Preferred partnership model</h3>
              <div className="ivp-chips">
                {SHARING_MODELS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    className={land.preferredModel === m.value ? 'selected' : ''}
                    onClick={() => setLand({ ...land, preferredModel: m.value })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && role === 'PROJECT_OWNER' && (
            <>
              <h2>About your project</h2>
              <div className="ivp-fields">
                <label className="ivp-field">
                  <span>Project name *</span>
                  <input
                    value={project.projectName}
                    onChange={(e) => setProject({ ...project, projectName: e.target.value })}
                    maxLength={150}
                  />
                  {err('projectName')}
                </label>
                <label className="ivp-field">
                  <span>Location *</span>
                  <input
                    value={project.projectLocation}
                    onChange={(e) => setProject({ ...project, projectLocation: e.target.value })}
                    maxLength={200}
                  />
                  {err('projectLocation')}
                </label>
                <label className="ivp-field">
                  <span>Total project cost (₹)</span>
                  <input
                    type="number"
                    min="0"
                    value={project.totalProjectCost}
                    onChange={(e) => setProject({ ...project, totalProjectCost: e.target.value })}
                  />
                </label>
                <label className="ivp-field">
                  <span>Expected revenue (₹)</span>
                  <input
                    type="number"
                    min="0"
                    value={project.projectedRevenue}
                    onChange={(e) => setProject({ ...project, projectedRevenue: e.target.value })}
                  />
                </label>
                <label className="ivp-field">
                  <span>Duration</span>
                  <input
                    placeholder="e.g. 24 months"
                    value={project.projectDuration}
                    onChange={(e) => setProject({ ...project, projectDuration: e.target.value })}
                    maxLength={50}
                  />
                </label>
                <label className="ivp-field">
                  <span>Proposed sharing ratio</span>
                  <input
                    placeholder="e.g. 60:40"
                    value={project.profitSharingRatio}
                    onChange={(e) => setProject({ ...project, profitSharingRatio: e.target.value })}
                    maxLength={30}
                  />
                </label>
                <label className="ivp-field wide">
                  <span>Project description *</span>
                  <textarea
                    rows={4}
                    placeholder="What is the project, its current stage and approvals, and how much funding you need"
                    value={project.description}
                    onChange={(e) => setProject({ ...project, description: e.target.value })}
                    maxLength={3000}
                  />
                  {err('description')}
                </label>
              </div>
            </>
          )}

          {/* Step 4: review */}
          {step === 3 && (
            <>
              <h2>Review your enquiry</h2>
              <dl className="ivp-review">
                <div>
                  <dt>Category</dt>
                  <dd>
                    {selectedCategory?.emoji} {selectedCategory?.name}
                  </dd>
                </div>
                <div>
                  <dt>You are</dt>
                  <dd>{ROLES.find((r) => r.id === role)?.title}</dd>
                </div>
                <div>
                  <dt>Name</dt>
                  <dd>
                    {details.fullName}
                    {details.investorType !== 'INDIVIDUAL' && details.companyName ? ` (${details.companyName})` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    {details.contactNumber}
                    {details.email ? ` · ${details.email}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Preferred contact</dt>
                  <dd>
                    {labelOf(CONTACT_MODES, details.contactMode)}, {labelOf(BEST_TIMES, details.bestTime).toLowerCase()}
                  </dd>
                </div>
                {role === 'INVESTOR' && (
                  <>
                    <div>
                      <dt>Budget</dt>
                      <dd>{INVESTMENT_RANGES[investor.rangeIndex]?.label}</dd>
                    </div>
                    <div>
                      <dt>Horizon</dt>
                      <dd>{investor.horizon}</dd>
                    </div>
                    {investor.locations && (
                      <div>
                        <dt>Locations</dt>
                        <dd>{investor.locations}</dd>
                      </div>
                    )}
                  </>
                )}
                {role === 'LANDOWNER' && (
                  <>
                    <div>
                      <dt>Land</dt>
                      <dd>
                        {land.location}, {land.city}
                      </dd>
                    </div>
                    <div>
                      <dt>Area</dt>
                      <dd>
                        {land.totalArea} {labelOf(AREA_UNITS, land.areaUnit)}
                      </dd>
                    </div>
                    <div>
                      <dt>Model</dt>
                      <dd>{labelOf(SHARING_MODELS, land.preferredModel)}</dd>
                    </div>
                  </>
                )}
                {role === 'PROJECT_OWNER' && (
                  <>
                    <div>
                      <dt>Project</dt>
                      <dd>
                        {project.projectName}, {project.projectLocation}
                      </dd>
                    </div>
                    <div>
                      <dt>Project cost</dt>
                      <dd>{rupees(project.totalProjectCost)}</dd>
                    </div>
                  </>
                )}
              </dl>

              <label className="ivp-field wide ivp-mt">
                <span>Anything else we should know? (optional)</span>
                <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} maxLength={2000} />
              </label>

              <div className="ivp-consent">
                <AlertTriangle size={18} />
                <label>
                  <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
                  <span>
                    I understand that real estate investments carry risk, that no returns are guaranteed, and that any
                    partnership will be governed by a separate written agreement after due diligence.
                  </span>
                </label>
              </div>
              {err('accepted')}
              {submitError && <div className="ivp-alert">{submitError}</div>}
            </>
          )}

          {/* Nav */}
          <div className="ivp-form-nav">
            {step > 0 ? (
              <button type="button" className="ivp-btn ghost" onClick={back} disabled={submitting}>
                <ArrowLeft size={16} /> Back
              </button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <button type="button" className="ivp-btn primary" onClick={next}>
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button" className="ivp-btn primary" onClick={submit} disabled={submitting}>
                {submitting ? <Loader2 size={16} className="ivp-spin" /> : <Check size={16} />}
                {submitting ? 'Submitting...' : 'Submit enquiry'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentEnquiryForm;
