import React, { useState, useEffect } from 'react';
import { X, Copy, Phone, Check } from 'lucide-react';
import { callHistoryService } from '../../services/callHistoryService';
import { adminPlotInterestService } from '../../services/adminPlotInterestService';
import './ContactPanel.css';

interface CallHistory {
  _id: string;
  callResult: string;
  note?: string;
  callDate: string;
  callBy: {
    name: string;
  };
}

interface Lead {
  _id: string;
  leadId: string;
  customerId: {
    _id: string;
    fullName: string;
    phoneNumber: string;
    email: string;
  };
  plotId: {
    _id: string;
    caseId: string;
    requestData?: any;
  };
  leadScore: number;
  qualificationData?: {
    budget?: string;
    buyingTimeline?: string;
    paymentMethod?: string;
    preferredVisitDate?: string;
  };
}

interface ContactPanelProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
}

const ContactPanel: React.FC<ContactPanelProps> = ({
  lead,
  isOpen,
  onClose,
  onSave,
  onSaveAndNext
}) => {
  const [callResult, setCallResult] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [callHistory, setCallHistory] = useState<CallHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Visit fields
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('10:00');
  const [visitStaff, setVisitStaff] = useState('');
  const [visitDuration, setVisitDuration] = useState('60');

  // Follow-up fields
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('10:00');

  useEffect(() => {
    if (lead && isOpen) {
      fetchCallHistory();
      resetForm();
      
      // Auto-set dates
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setFollowUpDate(tomorrow.toISOString().split('T')[0]);
      
      const preferredDate = lead.qualificationData?.preferredVisitDate;
      if (preferredDate) {
        setVisitDate(new Date(preferredDate).toISOString().split('T')[0]);
      } else {
        setVisitDate(tomorrow.toISOString().split('T')[0]);
      }
    }
  }, [lead, isOpen]);

  const fetchCallHistory = async () => {
    if (!lead) return;
    try {
      const response = await callHistoryService.getLeadCallHistory(lead._id);
      if (response.success) {
        setCallHistory(response.data.callHistory || []);
      }
    } catch (error) {
      console.error('Error fetching call history:', error);
    }
  };

  const resetForm = () => {
    setCallResult('');
    setNotes('');
    setVisitTime('10:00');
    setVisitStaff('');
    setVisitDuration('60');
    setFollowUpTime('10:00');
  };

  const handleCopyNumber = () => {
    if (lead) {
      navigator.clipboard.writeText(lead.customerId.phoneNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCall = () => {
    if (lead) {
      window.location.href = `tel:${lead.customerId.phoneNumber}`;
    }
  };

  const setQuickFollowUp = (option: 'today-evening' | 'tomorrow' | 'in-3-days') => {
    const now = new Date();
    let targetDate = new Date();
    let targetTime = '10:00';

    switch (option) {
      case 'today-evening':
        targetTime = '18:00';
        break;
      case 'tomorrow':
        targetDate.setDate(now.getDate() + 1);
        break;
      case 'in-3-days':
        targetDate.setDate(now.getDate() + 3);
        break;
    }

    setFollowUpDate(targetDate.toISOString().split('T')[0]);
    setFollowUpTime(targetTime);
  };

  const handleSave = async (saveAndNext: boolean = false) => {
    if (!lead || !callResult) {
      alert('Please select a call result');
      return;
    }

    setLoading(true);
    try {
      // Prepare call data
      const callData: any = {
        leadId: lead._id,
        callResult,
        note: notes || undefined,
        callDate: new Date().toISOString()
      };

      // Add follow-up data if needed
      if (callResult === 'CALL_BACK_LATER' || callResult === 'NO_ANSWER') {
        callData.followUpDate = `${followUpDate}T${followUpTime}:00.000Z`;
        callData.followUpTime = followUpTime;
      }

      // Add visit data if needed
      if (callResult === 'VISIT_CONFIRMED') {
        callData.visitDate = visitDate;
        callData.visitTime = visitTime;
        callData.visitStaff = visitStaff || undefined;
        callData.visitDuration = parseInt(visitDuration);
      }

      // Record call
      const response = await callHistoryService.recordCall(callData);

      if (response.success) {
        if (saveAndNext) {
          onSaveAndNext();
        } else {
          onSave();
        }
      } else {
        alert('Failed to save contact: ' + (response.message || 'Unknown error'));
      }
    } catch (error: any) {
      console.error('Error saving contact:', error);
      alert('Error saving contact: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const formatBudget = (budget?: string) => {
    if (!budget) return 'N/A';
    const mapping: { [key: string]: string } = {
      '10L-30L': '₹10L-₹30L',
      '30L-50L': '₹30L-₹50L',
      '50L-1CR': '₹50L-₹1Cr',
      '1CR+': '₹1Cr+'
    };
    return mapping[budget] || budget;
  };

  const formatTimeline = (timeline?: string) => {
    if (!timeline) return 'N/A';
    const mapping: { [key: string]: string } = {
      IMMEDIATE: 'Immediate',
      '1-3_MONTHS': '1-3 Months',
      '3-6_MONTHS': '3-6 Months',
      '6+_MONTHS': '6+ Months'
    };
    return mapping[timeline] || timeline;
  };

  const formatPayment = (payment?: string) => {
    if (!payment) return 'N/A';
    return payment.charAt(0) + payment.slice(1).toLowerCase();
  };

  const formatCallResult = (result: string) => {
    const mapping: { [key: string]: string } = {
      VISIT_CONFIRMED: 'Visit Confirmed',
      CALL_BACK_LATER: 'Call Back Later',
      NO_ANSWER: 'No Answer',
      NOT_INTERESTED: 'Not Interested'
    };
    return mapping[result] || result;
  };

  if (!isOpen || !lead) return null;

  return (
    <>
      <div className="contact-panel-overlay" onClick={onClose} />
      <div className={`contact-panel ${isOpen ? 'open' : ''}`}>
        <div className="contact-panel-header">
          <h2>Contact Lead</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="contact-panel-body">
          {/* Customer Info */}
          <div className="customer-info-section">
            <div className="customer-name-row">
              <h3>👤 {lead.customerId.fullName}</h3>
              {lead.leadScore > 0 && (
                <span className={`score-badge score-${Math.floor(lead.leadScore / 10) * 10}`}>
                  Score: {lead.leadScore}
                </span>
              )}
            </div>

            <div className="customer-contact-row">
              <span className="phone-number">📞 {lead.customerId.phoneNumber}</span>
              <div className="contact-actions">
                <button
                  className="icon-btn copy-btn"
                  onClick={handleCopyNumber}
                  title="Copy number"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button className="icon-btn call-btn" onClick={handleCall} title="Call">
                  <Phone size={16} />
                  Call
                </button>
              </div>
            </div>

            <div className="plot-info">
              🏘️ Plot {lead.plotId.caseId}
            </div>
          </div>

          {/* Qualification Details */}
          {lead.qualificationData && (
            <div className="qualification-details">
              <div className="detail-row">
                <span className="detail-label">💰 Budget:</span>
                <span className="detail-value">{formatBudget(lead.qualificationData.budget)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">⏰ Timeline:</span>
                <span className="detail-value">
                  {formatTimeline(lead.qualificationData.buyingTimeline)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">💳 Payment:</span>
                <span className="detail-value">
                  {formatPayment(lead.qualificationData.paymentMethod)}
                </span>
              </div>
              {lead.qualificationData.preferredVisitDate && (
                <div className="detail-row">
                  <span className="detail-label">📅 Preferred Visit:</span>
                  <span className="detail-value">
                    {new Date(lead.qualificationData.preferredVisitDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="divider" />

          {/* Call Result Selection */}
          <div className="call-result-section">
            <h4>Call Result</h4>
            <div className="call-result-options">
              <label className="radio-option">
                <input
                  type="radio"
                  name="callResult"
                  value="VISIT_CONFIRMED"
                  checked={callResult === 'VISIT_CONFIRMED'}
                  onChange={(e) => setCallResult(e.target.value)}
                />
                <span className="radio-label">✅ Visit Confirmed</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="callResult"
                  value="CALL_BACK_LATER"
                  checked={callResult === 'CALL_BACK_LATER'}
                  onChange={(e) => setCallResult(e.target.value)}
                />
                <span className="radio-label">📞 Call Back Later</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="callResult"
                  value="NO_ANSWER"
                  checked={callResult === 'NO_ANSWER'}
                  onChange={(e) => setCallResult(e.target.value)}
                />
                <span className="radio-label">❌ No Answer</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="callResult"
                  value="NOT_INTERESTED"
                  checked={callResult === 'NOT_INTERESTED'}
                  onChange={(e) => setCallResult(e.target.value)}
                />
                <span className="radio-label">🚫 Not Interested</span>
              </label>
            </div>
          </div>

          {/* Conditional Forms */}
          {callResult === 'VISIT_CONFIRMED' && (
            <div className="conditional-form visit-form">
              <h4>Schedule Visit</h4>
              <div className="form-row">
                <label>Visit Date</label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-row">
                <label>Visit Time</label>
                <input
                  type="time"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-row">
                <label>Assign Staff (Optional)</label>
                <input
                  type="text"
                  value={visitStaff}
                  onChange={(e) => setVisitStaff(e.target.value)}
                  placeholder="Staff name"
                  className="form-input"
                />
              </div>
              <div className="form-row">
                <label>Duration (minutes)</label>
                <select
                  value={visitDuration}
                  onChange={(e) => setVisitDuration(e.target.value)}
                  className="form-input"
                >
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                  <option value="120">120 minutes</option>
                </select>
              </div>
            </div>
          )}

          {(callResult === 'CALL_BACK_LATER' || callResult === 'NO_ANSWER') && (
            <div className="conditional-form followup-form">
              <h4>Schedule Follow-up</h4>
              <div className="quick-picks">
                <button
                  type="button"
                  className="quick-btn"
                  onClick={() => setQuickFollowUp('today-evening')}
                >
                  Today Evening
                </button>
                <button
                  type="button"
                  className="quick-btn"
                  onClick={() => setQuickFollowUp('tomorrow')}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  className="quick-btn"
                  onClick={() => setQuickFollowUp('in-3-days')}
                >
                  In 3 Days
                </button>
              </div>
              <div className="form-row">
                <label>Follow-up Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-row">
                <label>Follow-up Time</label>
                <input
                  type="time"
                  value={followUpTime}
                  onChange={(e) => setFollowUpTime(e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="notes-section">
            <h4>Notes</h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this call..."
              className="notes-textarea"
              rows={4}
            />
          </div>

          <div className="divider" />

          {/* Call History */}
          <div className="call-history-section">
            <h4>Call History ({callHistory.length})</h4>
            {callHistory.length > 0 ? (
              <div className="call-history-list">
                {callHistory.map((call) => (
                  <div key={call._id} className="call-history-item">
                    <div className="call-history-header">
                      <span className="call-result-badge">{formatCallResult(call.callResult)}</span>
                      <span className="call-date">
                        {new Date(call.callDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    {call.note && <div className="call-note">{call.note}</div>}
                    <div className="call-by">by {call.callBy.name}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-history">No previous calls</p>
            )}
          </div>
        </div>

        <div className="contact-panel-footer">
          <button className="btn btn-cancel" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="btn btn-save"
            onClick={() => handleSave(false)}
            disabled={loading || !callResult}
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button
            className="btn btn-save-next"
            onClick={() => handleSave(true)}
            disabled={loading || !callResult}
          >
            Save & Next →
          </button>
        </div>
      </div>
    </>
  );
};

export default ContactPanel;
