import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Mail,
  X,
  CalendarDays,
  MessageSquarePlus,
  User as UserIcon
} from 'lucide-react';
import { meetingService } from '../../../services/meetingService';
import './AdminCalendar.css';

interface Meeting {
  _id: string;
  meetingId: string;
  title: string;
  meetingType: string;
  description?: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  location?: string;
  status: string;
  conflictWarning?: boolean;
  customerId?: { _id: string; fullName: string; email?: string; phoneNumber?: string } | null;
  plotId?: {
    _id: string;
    caseId: string;
    service?: string;
    subService?: string;
    publicArea?: string;
    publicCity?: string;
  } | null;
  assignedTo?: { fullName: string } | null;
  leadId?: { _id: string; leadId: string; status: string } | null;
}

const TYPE_META: { [key: string]: { label: string; icon: string; color: string } } = {
  SITE_VISIT: { label: 'Site Visit', icon: '🏘️', color: '#10b981' },
  OFFICE_MEETING: { label: 'Office Meeting', icon: '🏢', color: '#f59e0b' },
  PHONE_CALL: { label: 'Phone Call', icon: '📞', color: '#3b82f6' },
  ONLINE_MEETING: { label: 'Online Meeting', icon: '💻', color: '#8b5cf6' },
  DOCUMENT_VERIFICATION: { label: 'Document Verification', icon: '📄', color: '#06b6d4' },
  PAYMENT_DISCUSSION: { label: 'Payment Discussion', icon: '💰', color: '#84cc16' },
  FOLLOW_UP_MEETING: { label: 'Follow-up Meeting', icon: '🔄', color: '#ec4899' }
};
type PropertyFilter = 'ALL' | 'PLOT' | 'FLAT';

// Which kind of property a meeting is about (from the linked listing)
const meetingKind = (m: Meeting): 'PLOT' | 'FLAT' | null =>
  m.plotId ? (m.plotId.service === 'FLAT_SERVICES' ? 'FLAT' : 'PLOT') : null;

const KindTag: React.FC<{ meeting: Meeting; long?: boolean }> = ({ meeting, long }) => {
  const kind = meetingKind(meeting);
  if (!kind) return null;
  const label = kind === 'FLAT' ? 'Flat' : 'Plot';
  return <em className={`cal-kind ${kind.toLowerCase()}`}>{long ? `${label} meeting` : label}</em>;
};

const typeMeta = (type: string) => TYPE_META[type] || { label: type.replace(/_/g, ' '), icon: '📅', color: '#6b7280' };

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOUR_HEIGHT = 64; // px per hour in the day timetable

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isSameDay = (a: Date, b: Date) => dayKey(a) === dayKey(b);
const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};
const meetingEnd = (m: Meeting) =>
  m.endTime ? toMinutes(m.endTime) : toMinutes(m.startTime) + (m.duration || 60);
const formatTime12 = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
};
const formatHour = (h: number) => `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`;

// Monday-first 6-week grid covering the month
const buildMonthGrid = (month: Date) => {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - offset);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
};

// Assign side-by-side lanes to overlapping meetings
const layoutDay = (items: Meeting[]) => {
  const sorted = [...items].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
  const placed: { meeting: Meeting; lane: number; lanes: number }[] = [];
  let cluster: { meeting: Meeting; lane: number; lanes: number }[] = [];
  let clusterEnd = -1;
  const laneEnds: number[] = [];

  const flush = () => {
    const lanes = Math.max(1, ...cluster.map((c) => c.lane + 1));
    cluster.forEach((c) => placed.push({ ...c, lanes }));
    cluster = [];
    laneEnds.length = 0;
  };

  sorted.forEach((m) => {
    const start = toMinutes(m.startTime);
    const end = meetingEnd(m);
    if (cluster.length && start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((e) => e <= start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = end;
    cluster.push({ meeting: m, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, end);
  });
  if (cluster.length) flush();
  return placed;
};

const AdminCalendar: React.FC = () => {
  const navigate = useNavigate();
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);
  const [propertyFilter, setPropertyFilter] = useState<PropertyFilter>('ALL');
  const [activeMeeting, setActiveMeeting] = useState<Meeting | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [now, setNow] = useState(new Date());

  const grid = useMemo(() => buildMonthGrid(currentMonth), [currentMonth]);

  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const start = new Date(grid[0]);
      const end = new Date(grid[grid.length - 1]);
      end.setHours(23, 59, 59, 999);
      const response = await meetingService.getAllMeetings({
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        limit: 1000
      });
      setMeetings(response.data?.meetings || []);
    } catch (err: any) {
      console.error('Error fetching meetings:', err);
      setError(err?.response?.data?.error || 'Failed to load meetings');
    } finally {
      setLoading(false);
    }
  }, [grid]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  // Keep the "now" line in the timetable current
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Plot / Flat filter applies to the grid, the timetable and the stats
  const kindMeetings = useMemo(
    () => (propertyFilter === 'ALL' ? meetings : meetings.filter((m) => meetingKind(m) === propertyFilter)),
    [meetings, propertyFilter]
  );

  const visibleMeetings = useMemo(
    () => kindMeetings.filter((m) => showCancelled || m.status !== 'CANCELLED'),
    [kindMeetings, showCancelled]
  );

  const meetingsByDay = useMemo(() => {
    const map: { [key: string]: Meeting[] } = {};
    visibleMeetings.forEach((m) => {
      const key = dayKey(new Date(m.date));
      (map[key] = map[key] || []).push(m);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)));
    return map;
  }, [visibleMeetings]);

  const selectedMeetings = meetingsByDay[dayKey(selectedDate)] || [];

  // Timetable hours: 8 AM – 8 PM, widened to fit any meeting outside that range
  const [startHour, endHour] = useMemo(() => {
    let s = 8;
    let e = 20;
    selectedMeetings.forEach((m) => {
      s = Math.min(s, Math.floor(toMinutes(m.startTime) / 60));
      e = Math.max(e, Math.ceil(meetingEnd(m) / 60));
    });
    return [s, Math.min(e, 24)];
  }, [selectedMeetings]);

  const stats = useMemo(() => {
    const scheduled = kindMeetings.filter((m) => m.status === 'SCHEDULED');
    const todayKey = dayKey(today);
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + 7);
    return {
      today: scheduled.filter((m) => dayKey(new Date(m.date)) === todayKey).length,
      week: scheduled.filter((m) => {
        const d = new Date(m.date);
        return d >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) && d < weekEnd;
      }).length,
      month: kindMeetings.filter(
        (m) => new Date(m.date).getMonth() === currentMonth.getMonth() && m.status !== 'CANCELLED'
      ).length,
      completed: kindMeetings.filter(
        (m) => m.status === 'COMPLETED' && new Date(m.date).getMonth() === currentMonth.getMonth()
      ).length
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindMeetings, currentMonth]);

  const goToMonth = (delta: number) =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1));

  const goToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today);
  };

  const selectDay = (d: Date) => {
    setSelectedDate(d);
    if (d.getMonth() !== currentMonth.getMonth()) {
      setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  };

  const shiftSelectedDay = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    selectDay(d);
  };

  const handleComplete = async (meeting: Meeting) => {
    setActionLoading(true);
    try {
      await meetingService.completeMeeting(meeting._id);
      setActiveMeeting(null);
      await fetchMeetings();
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to complete meeting');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (meeting: Meeting) => {
    if (!confirm(`Cancel the meeting with ${meeting.customerId?.fullName || 'this customer'}?`)) return;
    setActionLoading(true);
    try {
      await meetingService.cancelMeeting(meeting._id);
      setActiveMeeting(null);
      await fetchMeetings();
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to cancel meeting');
    } finally {
      setActionLoading(false);
    }
  };

  const monthLabel = currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const selectedLabel = selectedDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine =
    isSameDay(selectedDate, now) && nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60;

  return (
    <div className="cal-page">
      {/* Header */}
      <div className="cal-header">
        <div>
          <h1>Meeting Calendar</h1>
          <p className="cal-subtitle">Your schedule of customer meetings and site visits</p>
        </div>
        <div className="cal-header-controls">
          <label className="cal-filter">
            <span>Property</span>
            <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value as PropertyFilter)}>
              <option value="ALL">All meetings</option>
              <option value="PLOT">Plot meetings</option>
              <option value="FLAT">Flat meetings</option>
            </select>
          </label>
          <label className="cal-toggle">
            <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} />
            <span>Show cancelled</span>
          </label>
        </div>
      </div>

      {/* Stats */}
      <div className="cal-stats">
        <div className="cal-stat cal-stat-today">
          <span className="cal-stat-label">Today</span>
          <span className="cal-stat-value">{stats.today}</span>
          <span className="cal-stat-hint">meetings scheduled</span>
        </div>
        <div className="cal-stat cal-stat-week">
          <span className="cal-stat-label">Next 7 days</span>
          <span className="cal-stat-value">{stats.week}</span>
          <span className="cal-stat-hint">upcoming</span>
        </div>
        <div className="cal-stat cal-stat-month">
          <span className="cal-stat-label">{currentMonth.toLocaleDateString('en-IN', { month: 'long' })}</span>
          <span className="cal-stat-value">{stats.month}</span>
          <span className="cal-stat-hint">meetings this month</span>
        </div>
        <div className="cal-stat cal-stat-done">
          <span className="cal-stat-label">Completed</span>
          <span className="cal-stat-value">{stats.completed}</span>
          <span className="cal-stat-hint">this month</span>
        </div>
      </div>

      {error && (
        <div className="cal-error">
          {error}
          <button onClick={fetchMeetings}>Retry</button>
        </div>
      )}

      <div className="cal-layout">
        {/* Month view */}
        <section className="cal-card cal-month">
          <div className="cal-month-toolbar">
            <div className="cal-nav">
              <button className="cal-icon-btn" onClick={() => goToMonth(-1)} aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>
              <h2>{monthLabel}</h2>
              <button className="cal-icon-btn" onClick={() => goToMonth(1)} aria-label="Next month">
                <ChevronRight size={18} />
              </button>
            </div>
            <button className="cal-today-btn" onClick={goToday}>
              Today
            </button>
          </div>

          <div className="cal-weekdays">
            {WEEKDAYS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className={`cal-grid ${loading ? 'is-loading' : ''}`}>
            {grid.map((d) => {
              const key = dayKey(d);
              const dayMeetings = meetingsByDay[key] || [];
              const outside = d.getMonth() !== currentMonth.getMonth();
              return (
                <button
                  key={key}
                  className={[
                    'cal-day',
                    outside ? 'outside' : '',
                    isSameDay(d, today) ? 'today' : '',
                    isSameDay(d, selectedDate) ? 'selected' : '',
                    dayMeetings.length ? 'has-events' : ''
                  ].join(' ')}
                  onClick={() => selectDay(d)}
                >
                  <span className="cal-day-number">{d.getDate()}</span>
                  <div className="cal-day-events">
                    {dayMeetings.slice(0, 2).map((m) => (
                      <span
                        key={m._id}
                        className={`cal-chip ${m.status !== 'SCHEDULED' ? 'muted' : ''}`}
                        style={{ borderLeftColor: typeMeta(m.meetingType).color }}
                      >
                        <b>{m.startTime}</b> <KindTag meeting={m} /> {m.customerId?.fullName?.split(' ')[0] || ''}
                      </span>
                    ))}
                    {dayMeetings.length > 2 && <span className="cal-more">+{dayMeetings.length - 2} more</span>}
                  </div>
                  {dayMeetings.length > 0 && (
                    <span className="cal-dots">
                      {dayMeetings.slice(0, 4).map((m) => (
                        <i key={m._id} style={{ background: typeMeta(m.meetingType).color }} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="cal-legend">
            {Object.entries(TYPE_META).map(([key, meta]) => (
              <span key={key}>
                <i style={{ background: meta.color }} /> {meta.label}
              </span>
            ))}
          </div>
        </section>

        {/* Day timetable */}
        <section className="cal-card cal-day-panel">
          <div className="cal-day-toolbar">
            <button className="cal-icon-btn" onClick={() => shiftSelectedDay(-1)} aria-label="Previous day">
              <ChevronLeft size={18} />
            </button>
            <div className="cal-day-title">
              <h2>{selectedLabel}</h2>
              <span>
                {selectedMeetings.length === 0
                  ? 'No meetings'
                  : `${selectedMeetings.length} meeting${selectedMeetings.length > 1 ? 's' : ''}`}
              </span>
            </div>
            <button className="cal-icon-btn" onClick={() => shiftSelectedDay(1)} aria-label="Next day">
              <ChevronRight size={18} />
            </button>
          </div>

          {selectedMeetings.length === 0 && !loading ? (
            <div className="cal-empty">
              <CalendarDays size={40} />
              <p>Nothing scheduled for this day</p>
              <span>Meetings you schedule from an enquiry's Follow-up tab show up here.</span>
            </div>
          ) : (
            <div className="cal-timetable" style={{ height: (endHour - startHour) * HOUR_HEIGHT }}>
              {Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i).map((h) => (
                <div key={h} className="cal-hour" style={{ top: (h - startHour) * HOUR_HEIGHT }}>
                  <span>{formatHour(h)}</span>
                </div>
              ))}

              {showNowLine && (
                <div
                  className="cal-now"
                  style={{ top: ((nowMinutes - startHour * 60) / 60) * HOUR_HEIGHT }}
                />
              )}

              <div className="cal-events-layer">
                {layoutDay(selectedMeetings).map(({ meeting: m, lane, lanes }) => {
                  const start = toMinutes(m.startTime);
                  const end = meetingEnd(m);
                  const meta = typeMeta(m.meetingType);
                  const height = Math.max(((end - start) / 60) * HOUR_HEIGHT - 4, 28);
                  return (
                    <button
                      key={m._id}
                      className={`cal-event status-${m.status.toLowerCase()}`}
                      style={{
                        top: ((start - startHour * 60) / 60) * HOUR_HEIGHT + 2,
                        height,
                        left: `calc(${(lane / lanes) * 100}% + 2px)`,
                        width: `calc(${100 / lanes}% - 6px)`,
                        background: `${meta.color}1a`,
                        borderLeftColor: meta.color
                      }}
                      onClick={() => setActiveMeeting(m)}
                    >
                      <span className="cal-event-time">
                        {formatTime12(m.startTime)} – {formatTime12(m.endTime || `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`)}
                      </span>
                      <span className="cal-event-title">
                        {meta.icon} {m.customerId?.fullName || m.title} <KindTag meeting={m} />
                      </span>
                      {height > 50 && (
                        <span className="cal-event-sub">
                          {meta.label}
                          {m.plotId?.caseId ? ` · ${m.plotId.caseId}` : ''}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Meeting details */}
      {activeMeeting && (
        <div className="cal-modal-overlay" onClick={() => setActiveMeeting(null)}>
          <div className="cal-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="cal-modal-head" style={{ borderTopColor: typeMeta(activeMeeting.meetingType).color }}>
              <div>
                <span className="cal-modal-type" style={{ color: typeMeta(activeMeeting.meetingType).color }}>
                  {typeMeta(activeMeeting.meetingType).icon} {typeMeta(activeMeeting.meetingType).label}
                </span>
                <h3>{activeMeeting.customerId?.fullName || activeMeeting.title}</h3>
                <span className="cal-modal-tags">
                  <span className={`cal-status status-${activeMeeting.status.toLowerCase()}`}>
                    {activeMeeting.status.replace(/_/g, ' ')}
                  </span>
                  <KindTag meeting={activeMeeting} long />
                </span>
              </div>
              <button className="cal-icon-btn" onClick={() => setActiveMeeting(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="cal-modal-body">
              <div className="cal-detail">
                <Clock size={16} />
                <span>
                  {new Date(activeMeeting.date).toLocaleDateString('en-IN', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                  <br />
                  <b>
                    {formatTime12(activeMeeting.startTime)}
                    {activeMeeting.endTime ? ` – ${formatTime12(activeMeeting.endTime)}` : ''}
                  </b>
                </span>
              </div>
              {activeMeeting.customerId?.phoneNumber && (
                <div className="cal-detail">
                  <Phone size={16} />
                  <a href={`tel:${activeMeeting.customerId.phoneNumber}`}>{activeMeeting.customerId.phoneNumber}</a>
                </div>
              )}
              {activeMeeting.customerId?.email && (
                <div className="cal-detail">
                  <Mail size={16} />
                  <span>{activeMeeting.customerId.email}</span>
                </div>
              )}
              {activeMeeting.plotId && (
                <div className="cal-detail">
                  <MapPin size={16} />
                  <span>
                    {meetingKind(activeMeeting) === 'FLAT' ? 'Flat' : 'Plot'} {activeMeeting.plotId.caseId}
                    {activeMeeting.plotId.publicArea ? ` · ${activeMeeting.plotId.publicArea}` : ''}
                    {activeMeeting.plotId.publicCity ? `, ${activeMeeting.plotId.publicCity}` : ''}
                  </span>
                </div>
              )}
              {activeMeeting.location && (
                <div className="cal-detail">
                  <MapPin size={16} />
                  <span>Meeting at: {activeMeeting.location}</span>
                </div>
              )}
              {activeMeeting.assignedTo?.fullName && (
                <div className="cal-detail">
                  <UserIcon size={16} />
                  <span>Assigned to {activeMeeting.assignedTo.fullName}</span>
                </div>
              )}
              {activeMeeting.description && (
                <div className="cal-notes">
                  <span>Call discussion</span>
                  <p>{activeMeeting.description}</p>
                </div>
              )}
              {activeMeeting.conflictWarning && (
                <div className="cal-warning">⚠️ This meeting overlaps with another meeting.</div>
              )}
            </div>

            <div className="cal-modal-actions">
              {activeMeeting.plotId?._id && (
                <button
                  className="cal-btn ghost"
                  onClick={() => navigate(`/admin/leads/interested-plot-users/${activeMeeting.plotId!._id}`)}
                >
                  Open {meetingKind(activeMeeting) === 'FLAT' ? 'flat' : 'plot'} enquiries
                </button>
              )}
              {activeMeeting.plotId?._id && activeMeeting.leadId?._id && (
                <button
                  className="cal-btn primary"
                  onClick={() =>
                    navigate(
                      `/admin/leads/interested-plot-users/${activeMeeting.plotId!._id}?lead=${activeMeeting.leadId!._id}&tab=followup`
                    )
                  }
                >
                  <MessageSquarePlus size={15} />
                  Add Follow-up
                </button>
              )}
              {activeMeeting.status === 'SCHEDULED' && (
                <>
                  <button className="cal-btn danger" disabled={actionLoading} onClick={() => handleCancel(activeMeeting)}>
                    Cancel meeting
                  </button>
                  <button className="cal-btn success" disabled={actionLoading} onClick={() => handleComplete(activeMeeting)}>
                    ✓ Mark completed
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCalendar;
