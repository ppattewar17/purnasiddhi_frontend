import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Phone,
  Mail,
  User,
  Wallet,
  Clock,
  CreditCard,
  CalendarDays,
  MapPin,
  Home,
  Maximize,
  IndianRupee,
  Hash,
  Activity,
  PhoneCall,
  CheckCircle2,
  ClipboardList,
  MessageSquareText
} from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import FollowUpSection from './FollowUpSection';
import './InterestDetailsModal.css';
import {
  PlotInterestLead,
  SORTING_STATUSES,
  getSortingStatusBadge,
  formatBudget,
  formatTimeline,
  formatPayment,
  formatDate,
  formatDateTime,
  formatPrice,
  formatLabel,
  getApiErrorMessage
} from './plotInterestUtils';

interface InterestDetails extends PlotInterestLead {
  plotId: {
    _id: string;
    caseId: string;
    service?: string;
    subService?: string;
    publicArea?: string;
    publicCity?: string;
    requestData?: any;
    metadata?: any;
  } | null;
  assignedTo?: { fullName: string; email: string } | null;
  nextFollowUpDate?: string;
}

interface InterestDetailsModalProps {
  interestId: string | null;
  /** Tab to show when the modal opens (defaults to Details). */
  initialTab?: 'details' | 'followup';
  onClose: () => void;
  onUpdated: () => void;
}

// Pipeline status pill colours (readable text on a soft background)
const PIPELINE_COLORS: { [key: string]: { color: string; bg: string } } = {
  NEW_ENQUIRY: { color: '#b45309', bg: '#fef3c7' },
  CONTACT_ATTEMPTED: { color: '#1d4ed8', bg: '#dbeafe' },
  CONTACTED: { color: '#0e7490', bg: '#cffafe' },
  INTERESTED: { color: '#15803d', bg: '#dcfce7' },
  SITE_VISIT_SCHEDULED: { color: '#6d28d9', bg: '#ede9fe' },
  SITE_VISIT_COMPLETED: { color: '#0f766e', bg: '#ccfbf1' },
  FOLLOW_UP_REQUIRED: { color: '#a16207', bg: '#fef9c3' },
  NEGOTIATION: { color: '#c2410c', bg: '#ffedd5' },
  BOOKING_CONFIRMED: { color: '#7e22ce', bg: '#f3e8ff' },
  CONVERTED: { color: '#047857', bg: '#d1fae5' },
  NOT_INTERESTED: { color: '#b91c1c', bg: '#fee2e2' },
  CANCELLED: { color: '#4b5563', bg: '#f3f4f6' }
};

const SORTING_OPTIONS: { [key: string]: string } = {
  PENDING: 'Pending',
  GENUINE: 'Genuine',
  MAYBE: 'Maybe',
  NOT_INTERESTED: 'Not Interested'
};

const initials = (name?: string) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || v === 'N/A';

const Field: React.FC<{ icon: React.ReactNode; label: string; value?: React.ReactNode; wide?: boolean }> = ({
  icon,
  label,
  value,
  wide
}) => (
  <div className={`idm-field ${wide ? 'wide' : ''}`}>
    <span className="idm-field-icon">{icon}</span>
    <div className="idm-field-text">
      <span className="idm-field-label">{label}</span>
      <span className={`idm-field-value ${isEmpty(value) ? 'empty' : ''}`}>
        {isEmpty(value) ? 'Not provided' : value}
      </span>
    </div>
  </div>
);

const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({
  icon,
  title,
  children
}) => (
  <section className="idm-section">
    <h4 className="idm-section-title">
      {icon}
      {title}
    </h4>
    <div className="idm-grid">{children}</div>
  </section>
);

const InterestDetailsModal: React.FC<InterestDetailsModalProps> = ({ interestId, initialTab = 'details', onClose, onUpdated }) => {
  const [details, setDetails] = useState<InterestDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'followup'>(initialTab);

  const fetchDetails = useCallback(async () => {
    if (!interestId) return;
    try {
      setLoading(true);
      setError('');
      const response = await adminPlotInterestService.getPlotInterestById(interestId);
      if (response.success) setDetails(response.data);
    } catch (err) {
      console.error('Error fetching enquiry details:', err);
      setError(getApiErrorMessage(err, 'Failed to load enquiry details'));
    } finally {
      setLoading(false);
    }
  }, [interestId]);

  useEffect(() => {
    setDetails(null);
    setActiveTab(initialTab);
    fetchDetails();
  }, [fetchDetails, initialTab]);

  useEffect(() => {
    if (!interestId) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [interestId, onClose]);

  if (!interestId) return null;

  const runUpdate = async (action: () => Promise<unknown>, failMessage: string) => {
    setSaving(true);
    try {
      await action();
      await fetchDetails();
      onUpdated();
    } catch (err) {
      console.error(failMessage, err);
      alert(getApiErrorMessage(err, failMessage));
    } finally {
      setSaving(false);
    }
  };

  const handleSortingStatusChange = (newStatus: string) => {
    if (!details || details.sortingStatus === newStatus) return;
    runUpdate(
      () => adminPlotInterestService.updateSortingStatus(interestId, newStatus),
      'Failed to update sorting status'
    );
  };

  const handleMarkContacted = () =>
    runUpdate(
      () => adminPlotInterestService.updatePlotInterestStatus(interestId, { status: 'CONTACTED' }),
      'Failed to update status'
    );

  const plot = details?.plotId;
  const requestData = plot?.requestData || {};
  const metadata = plot?.metadata || {};
  const sortingBadge = details ? getSortingStatusBadge(details.sortingStatus) : null;
  const pipeline = details ? PIPELINE_COLORS[details.status] || PIPELINE_COLORS.CANCELLED : null;
  const customer = details?.customerId;
  const alreadyContacted = !!details && !['NEW_ENQUIRY', 'CONTACT_ATTEMPTED'].includes(details.status);

  return (
    <div className="interest-modal-overlay idm-overlay" onClick={onClose}>
      <div
        className="idm"
        role="dialog"
        aria-modal="true"
        aria-label="Enquiry details"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="idm-header">
          <button className="idm-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>

          <div className="idm-identity">
            <div className="idm-avatar">{initials(customer?.fullName)}</div>
            <div className="idm-identity-text">
              <h3>{customer?.fullName || 'Enquiry Details'}</h3>
              {details && (
                <span className="idm-lead-id">
                  <Hash size={12} /> {details.leadId} · Enquired {formatDateTime(details.createdAt)}
                </span>
              )}
              {details && (
                <div className="idm-pills">
                  {sortingBadge && (
                    <span className="idm-pill" style={{ color: sortingBadge.color, background: sortingBadge.bg }}>
                      <span className="idm-dot" style={{ background: sortingBadge.color }} />
                      {sortingBadge.text}
                    </span>
                  )}
                  {pipeline && (
                    <span className="idm-pill" style={{ color: pipeline.color, background: pipeline.bg }}>
                      {formatLabel(details.status)}
                    </span>
                  )}
                  {details.isQualified && (
                    <span className="idm-pill idm-pill-score">Score {details.leadScore}/100</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {customer && (
            <div className="idm-quick">
              {customer.phoneNumber && (
                <a className="idm-quick-btn" href={`tel:${customer.phoneNumber}`}>
                  <Phone size={15} /> {customer.phoneNumber}
                </a>
              )}
              {customer.email && (
                <a className="idm-quick-btn" href={`mailto:${customer.email}`}>
                  <Mail size={15} /> Email
                </a>
              )}
            </div>
          )}

          {details && (
            <nav className="idm-tabs" role="tablist">
              <button
                role="tab"
                aria-selected={activeTab === 'details'}
                className={activeTab === 'details' ? 'active' : ''}
                onClick={() => setActiveTab('details')}
              >
                <ClipboardList size={15} /> Details
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'followup'}
                className={activeTab === 'followup' ? 'active' : ''}
                onClick={() => setActiveTab('followup')}
              >
                <MessageSquareText size={15} /> Follow-up
                {(details.totalCallsAttempted ?? 0) > 0 && (
                  <span className="idm-tab-count">{details.totalCallsAttempted}</span>
                )}
              </button>
            </nav>
          )}
        </header>

        {/* Body */}
        <div className="idm-body">
          {details && activeTab === 'followup' ? (
            <FollowUpSection
              interestId={interestId}
              onSaved={() => {
                fetchDetails();
                onUpdated();
              }}
            />
          ) : loading && !details ? (
            <div className="idm-state">
              <span className="idm-spinner" />
              Loading enquiry details...
            </div>
          ) : error ? (
            <div className="idm-state error">
              <p>{error}</p>
              <button className="idm-btn primary" onClick={fetchDetails}>
                Retry
              </button>
            </div>
          ) : details ? (
            <>
              <Section icon={<User size={15} />} title="Customer">
                <Field icon={<User size={15} />} label="Name" value={customer?.fullName} />
                <Field icon={<Phone size={15} />} label="Mobile" value={customer?.phoneNumber} />
                <Field icon={<Mail size={15} />} label="Email" value={customer?.email} />
                <Field icon={<CalendarDays size={15} />} label="Submitted" value={formatDateTime(details.createdAt)} />
              </Section>

              <Section icon={<Wallet size={15} />} title="Qualification">
                <Field
                  icon={<Wallet size={15} />}
                  label="Budget"
                  value={formatBudget(details.qualificationData?.budget || details.metadata?.customerBudget)}
                />
                <Field
                  icon={<Clock size={15} />}
                  label="Buying timeline"
                  value={formatTimeline(details.qualificationData?.buyingTimeline)}
                />
                <Field
                  icon={<CreditCard size={15} />}
                  label="Payment"
                  value={formatPayment(details.qualificationData?.paymentMethod)}
                />
                <Field
                  icon={<CalendarDays size={15} />}
                  label="Preferred visit"
                  value={formatDate(details.qualificationData?.preferredVisitDate)}
                />
                {details.metadata?.customerRequirements && (
                  <Field
                    wide
                    icon={<ClipboardList size={15} />}
                    label="Requirements"
                    value={details.metadata.customerRequirements}
                  />
                )}
                {details.metadata?.preferredContactTime && (
                  <Field icon={<Clock size={15} />} label="Contact time" value={details.metadata.preferredContactTime} />
                )}
              </Section>

              <Section icon={<Home size={15} />} title="Plot">
                <Field icon={<Hash size={15} />} label="Plot ID" value={plot?.caseId} />
                <Field
                  icon={<Home size={15} />}
                  label="Type"
                  value={requestData.propertyType || metadata.propertyType || plot?.subService}
                />
                <Field
                  icon={<MapPin size={15} />}
                  label="Location"
                  value={[plot?.publicArea, plot?.publicCity].filter(Boolean).join(', ')}
                />
                <Field icon={<Maximize size={15} />} label="Size" value={requestData.plotSize || metadata.plotSize} />
                <Field
                  icon={<IndianRupee size={15} />}
                  label="Price"
                  value={formatPrice(requestData.expectedPrice || metadata.budget)}
                />
              </Section>

              <Section icon={<Activity size={15} />} title="Enquiry Progress">
                <Field icon={<Activity size={15} />} label="Priority" value={formatLabel(details.priority)} />
                <Field icon={<PhoneCall size={15} />} label="Contact status" value={formatLabel(details.contactStatus)} />
                <Field icon={<PhoneCall size={15} />} label="Calls made" value={String(details.totalCallsAttempted ?? 0)} />
                <Field
                  icon={<CalendarDays size={15} />}
                  label="Last contacted"
                  value={details.lastContactedAt ? formatDateTime(details.lastContactedAt) : undefined}
                />
                {details.nextFollowUpDate && (
                  <Field
                    icon={<CalendarDays size={15} />}
                    label="Next follow-up"
                    value={formatDateTime(details.nextFollowUpDate)}
                  />
                )}
                {details.assignedTo && (
                  <Field icon={<User size={15} />} label="Assigned to" value={details.assignedTo.fullName} />
                )}
                <Field icon={<ClipboardList size={15} />} label="Source" value={formatLabel(details.source)} />
                {details.lastCallNote && (
                  <Field
                    wide
                    icon={<MessageSquareText size={15} />}
                    label={`Last call${details.lastCallResult ? ` · ${formatLabel(details.lastCallResult)}` : ''}`}
                    value={details.lastCallNote}
                  />
                )}
              </Section>
            </>
          ) : null}
        </div>

        {/* Footer actions */}
        {details && activeTab === 'details' && (
          <footer className="idm-footer">
            <div className="idm-sort">
              <span className="idm-sort-label">Mark lead as</span>
              <div className="idm-segmented" role="radiogroup" aria-label="Lead sorting status">
                {SORTING_STATUSES.map((status) => {
                  const b = getSortingStatusBadge(status);
                  const active = details.sortingStatus === status;
                  return (
                    <button
                      key={status}
                      role="radio"
                      aria-checked={active}
                      disabled={saving}
                      className={active ? 'active' : ''}
                      style={active ? { color: b.color, background: b.bg, borderColor: b.color } : undefined}
                      onClick={() => handleSortingStatusChange(status)}
                    >
                      {active && <CheckCircle2 size={14} />}
                      {SORTING_OPTIONS[status]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="idm-footer-actions">
              <button
                className="idm-btn primary"
                onClick={handleMarkContacted}
                disabled={saving || alreadyContacted}
                title={alreadyContacted ? 'This lead has already been contacted' : undefined}
              >
                {alreadyContacted ? <CheckCircle2 size={16} /> : <PhoneCall size={16} />}
                {alreadyContacted ? 'Contacted' : 'Mark Contacted'}
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default InterestDetailsModal;
