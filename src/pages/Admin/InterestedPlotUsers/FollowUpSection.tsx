import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, Phone, CalendarDays } from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import { formatDateTime, formatLabel, getApiErrorMessage } from './plotInterestUtils';

interface CallEntry {
  _id: string;
  callResult: string;
  note?: string;
  callDate: string;
  callBy?: { fullName: string };
}

interface MeetingEntry {
  _id: string;
  meetingType: string;
  title: string;
  date: string;
  startTime: string;
  endTime?: string;
  location?: string;
  status: string;
}

interface FollowUpSectionProps {
  interestId: string;
  onSaved: () => void;
}

const CALL_RESULTS = [
  { value: 'VISIT_CONFIRMED', label: '✅ Visit / meeting confirmed' },
  { value: 'CALL_BACK_LATER', label: '📅 Call back later' },
  { value: 'NO_ANSWER', label: '📵 No answer' },
  { value: 'BUSY', label: '⏳ Busy' },
  { value: 'NOT_INTERESTED', label: '❌ Not interested' },
  { value: 'WRONG_NUMBER', label: '⚠️ Wrong number' }
];

const MEETING_TYPES = [
  { value: 'SITE_VISIT', label: 'Site Visit' },
  { value: 'OFFICE_MEETING', label: 'Office Meeting' },
  { value: 'PHONE_CALL', label: 'Phone Call' },
  { value: 'ONLINE_MEETING', label: 'Online Meeting' },
  { value: 'DOCUMENT_VERIFICATION', label: 'Document Verification' },
  { value: 'PAYMENT_DISCUSSION', label: 'Payment Discussion' },
  { value: 'FOLLOW_UP_MEETING', label: 'Follow-up Meeting' }
];

const DURATIONS = [15, 30, 45, 60, 90, 120, 180];

const toDateInput = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateInput(d);
};

const formatMeetingWhen = (m: MeetingEntry) => {
  const day = new Date(m.date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  return `${day}, ${m.startTime}${m.endTime ? `–${m.endTime}` : ''}`;
};

const FollowUpSection: React.FC<FollowUpSectionProps> = ({ interestId, onSaved }) => {
  const navigate = useNavigate();

  const [calls, setCalls] = useState<CallEntry[]>([]);
  const [meetings, setMeetings] = useState<MeetingEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [callResult, setCallResult] = useState('VISIT_CONFIRMED');
  const [discussion, setDiscussion] = useState('');
  const [schedule, setSchedule] = useState(true);
  const [meetingDate, setMeetingDate] = useState(tomorrow());
  const [meetingTime, setMeetingTime] = useState('11:00');
  const [duration, setDuration] = useState(60);
  const [meetingType, setMeetingType] = useState('SITE_VISIT');
  const [location, setLocation] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const response = await adminPlotInterestService.getFollowUps(interestId);
      if (response.success) {
        setCalls(response.data.calls || []);
        setMeetings(response.data.meetings || []);
      }
    } catch (err) {
      console.error('Error fetching follow-ups:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, [interestId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Scheduling only makes sense for positive outcomes
  useEffect(() => {
    if (['NOT_INTERESTED', 'WRONG_NUMBER'].includes(callResult)) setSchedule(false);
  }, [callResult]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (schedule && new Date(`${meetingDate}T${meetingTime}:00`) < new Date()) {
      setError('Pick a meeting date and time in the future.');
      return;
    }

    setSaving(true);
    try {
      const response = await adminPlotInterestService.addFollowUp(interestId, {
        callResult,
        discussion: discussion.trim() || undefined,
        meeting: schedule
          ? { date: meetingDate, startTime: meetingTime, duration, meetingType, location: location.trim() || undefined }
          : undefined
      });

      const conflicts = response.data?.conflicts || [];
      let message = response.message || 'Follow-up saved';
      if (conflicts.length > 0) {
        message += `. Note: it overlaps with ${conflicts
          .map((c: any) => `${c.customerName || c.title} (${c.startTime}${c.endTime ? `–${c.endTime}` : ''})`)
          .join(', ')}`;
      }
      setSuccess(message);
      setDiscussion('');
      setLocation('');
      await fetchHistory();
      onSaved();
    } catch (err) {
      console.error('Error saving follow-up:', err);
      setError(getApiErrorMessage(err, 'Failed to save follow-up'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="follow-up-section">
      <form className="follow-up-form" onSubmit={handleSubmit}>
        <div className="follow-up-field">
          <label htmlFor="fu-result">Call outcome</label>
          <select
            id="fu-result"
            className="sorting-select"
            value={callResult}
            onChange={(e) => setCallResult(e.target.value)}
          >
            {CALL_RESULTS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="follow-up-field">
          <label htmlFor="fu-discussion">
            What was discussed on the call? <span className="follow-up-optional">(optional)</span>
          </label>
          <textarea
            id="fu-discussion"
            rows={4}
            maxLength={2000}
            placeholder="e.g. Customer liked the location, wants to see the plot with family. Asked about loan options."
            value={discussion}
            onChange={(e) => setDiscussion(e.target.value)}
          />
          <span className="follow-up-hint">{discussion.length}/2000</span>
        </div>

        <label className="checkbox-label follow-up-toggle">
          <input
            type="checkbox"
            checked={schedule}
            onChange={(e) => setSchedule(e.target.checked)}
            disabled={['NOT_INTERESTED', 'WRONG_NUMBER'].includes(callResult)}
          />
          <CalendarPlus size={16} />
          <span>Schedule a meeting with this customer (adds it to the calendar)</span>
        </label>

        {schedule && (
          <div className="follow-up-schedule">
            <div className="follow-up-field">
              <label htmlFor="fu-date">Date</label>
              <input
                id="fu-date"
                type="date"
                value={meetingDate}
                min={toDateInput(new Date())}
                onChange={(e) => setMeetingDate(e.target.value)}
                required
              />
            </div>
            <div className="follow-up-field">
              <label htmlFor="fu-time">Time</label>
              <input
                id="fu-time"
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                required
              />
            </div>
            <div className="follow-up-field">
              <label htmlFor="fu-duration">Duration</label>
              <select
                id="fu-duration"
                className="sorting-select"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d < 60 ? `${d} min` : `${d / 60} hr${d > 60 ? 's' : ''}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="follow-up-field">
              <label htmlFor="fu-type">Meeting type</label>
              <select
                id="fu-type"
                className="sorting-select"
                value={meetingType}
                onChange={(e) => setMeetingType(e.target.value)}
              >
                {MEETING_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="follow-up-field follow-up-field-wide">
              <label htmlFor="fu-location">Location (optional)</label>
              <input
                id="fu-location"
                type="text"
                placeholder="e.g. At the plot site / Office"
                value={location}
                maxLength={200}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
        )}

        {error && <div className="follow-up-alert error">{error}</div>}
        {success && (
          <div className="follow-up-alert success">
            {success}
            {success.includes('calendar') && (
              <button type="button" className="follow-up-link" onClick={() => navigate('/admin/calendar')}>
                Open calendar →
              </button>
            )}
          </div>
        )}

        <div className="follow-up-actions">
          <button type="submit" className="interested-users-btn" disabled={saving}>
            {saving ? 'Saving...' : schedule ? 'Save & Schedule Meeting' : 'Save Follow-up'}
          </button>
        </div>
      </form>

      {/* History */}
      <div className="qualification-section">
        <div className="qualification-title">Follow-up History</div>
        {historyLoading ? (
          <div className="follow-up-empty">Loading history...</div>
        ) : calls.length === 0 && meetings.length === 0 ? (
          <div className="follow-up-empty">No follow-ups yet.</div>
        ) : (
          <ul className="follow-up-timeline">
            {meetings.map((m) => (
              <li key={`m-${m._id}`} className="follow-up-item meeting">
                <span className="follow-up-icon">
                  <CalendarDays size={14} />
                </span>
                <div>
                  <div className="follow-up-item-title">
                    {formatLabel(m.meetingType)} · {formatMeetingWhen(m)}
                    <span className={`follow-up-badge status-${m.status.toLowerCase()}`}>{formatLabel(m.status)}</span>
                  </div>
                  {m.location && <div className="follow-up-item-meta">📍 {m.location}</div>}
                </div>
              </li>
            ))}
            {calls.map((c) => (
              <li key={`c-${c._id}`} className="follow-up-item call">
                <span className="follow-up-icon">
                  <Phone size={14} />
                </span>
                <div>
                  <div className="follow-up-item-title">
                    {formatLabel(c.callResult)}
                    <span className="follow-up-item-meta">
                      {' '}
                      · {formatDateTime(c.callDate)}
                      {c.callBy?.fullName ? ` · ${c.callBy.fullName}` : ''}
                    </span>
                  </div>
                  {c.note && <div className="follow-up-note">{c.note}</div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default FollowUpSection;
