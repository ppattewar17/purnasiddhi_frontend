import React, { useEffect, useMemo, useState } from 'react';
import { X, Save, Eye, Globe, FileText, Loader2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import './EditRequestModal.css';

type Primitive = string | number | boolean | null;
type Visibility = 'LOW' | 'MEDIUM' | 'HIGH';

interface EditableRequest {
  _id: string;
  caseId: string;
  service: string;
  subService: string;
  approvalStatus: string;
  visibility?: Visibility;
  publicArea?: string;
  publicCity?: string;
  requestData: Record<string, any>;
}

interface EditRequestModalProps {
  request: EditableRequest;
  token: string;
  onClose: () => void;
  onSaved: (updated: any) => void;
}

const VISIBILITY_OPTIONS: { value: Visibility; title: string; text: string }[] = [
  { value: 'LOW', title: 'LOW', text: 'Show only area and city' },
  { value: 'MEDIUM', title: 'MEDIUM', text: '+ Property type, size, description' },
  { value: 'HIGH', title: 'HIGH', text: '+ Price, road access, documents' }
];

// Field names that hold longer text get a textarea
const LONG_TEXT = /(description|requirement|remark|note|detail|information|address|purpose|reason|terms)/i;

// "preferredLocation" -> "Preferred Location", "has712" -> "Has 712"
const toLabel = (key: string) =>
  key
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const isPrimitive = (v: unknown): v is Primitive =>
  v === null || ['string', 'number', 'boolean'].includes(typeof v);

const EditRequestModal: React.FC<EditRequestModalProps> = ({ request, token, onClose, onSaved }) => {
  const original = request.requestData || {};

  // Only simple values are editable; lists/objects (rare) are shown as read-only
  const editableKeys = useMemo(() => Object.keys(original).filter((k) => isPrimitive(original[k])), [original]);
  const readOnlyKeys = useMemo(() => Object.keys(original).filter((k) => !isPrimitive(original[k])), [original]);

  const [values, setValues] = useState<Record<string, Primitive>>(() =>
    Object.fromEntries(editableKeys.map((k) => [k, original[k]]))
  );
  // Requests that were never approved may have no visibility yet: nothing is selected until the admin picks one
  const [visibility, setVisibility] = useState<Visibility | null>(request.visibility || null);
  const [publicArea, setPublicArea] = useState(request.publicArea || '');
  const [publicCity, setPublicCity] = useState(request.publicCity || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const changedDetails = useMemo(() => {
    const out: Record<string, Primitive> = {};
    editableKeys.forEach((k) => {
      if (values[k] !== original[k]) out[k] = values[k];
    });
    return out;
  }, [values, editableKeys, original]);

  const visibilityChanged = visibility !== null && visibility !== (request.visibility || null);
  const areaChanged = publicArea.trim() !== (request.publicArea || '');
  const cityChanged = publicCity.trim() !== (request.publicCity || '');
  const changeCount =
    Object.keys(changedDetails).length + (visibilityChanged ? 1 : 0) + (areaChanged ? 1 : 0) + (cityChanged ? 1 : 0);

  const setField = (key: string, raw: string | boolean) => {
    const orig = original[key];
    let next: Primitive;
    if (typeof orig === 'boolean') next = raw === true || raw === 'true';
    else if (typeof orig === 'number') next = raw === '' ? null : Number(raw);
    else next = raw as string;
    setValues((v) => ({ ...v, [key]: next }));
  };

  const handleSave = async () => {
    setError('');
    const badNumber = Object.entries(changedDetails).find(
      ([k, v]) => typeof original[k] === 'number' && v !== null && !Number.isFinite(v as number)
    );
    if (badNumber) {
      setError(`${toLabel(badNumber[0])} must be a number`);
      return;
    }
    if (changeCount === 0) {
      onClose();
      return;
    }

    const payload: Record<string, unknown> = {};
    if (Object.keys(changedDetails).length) payload.requestData = changedDetails;
    if (visibilityChanged) payload.visibility = visibility;
    if (areaChanged) payload.publicArea = publicArea;
    if (cityChanged) payload.publicCity = publicCity;

    setSaving(true);
    try {
      const response = await adminService.updatePlotRequest(request._id, payload as any, token);
      onSaved(response.data?.case);
    } catch (err: any) {
      setError(err?.error || err?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (key: string) => {
    const orig = original[key];
    const value = values[key];
    const id = `edit-${key}`;

    if (typeof orig === 'boolean') {
      return (
        <select id={id} value={String(value)} onChange={(e) => setField(key, e.target.value)}>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );
    }
    if (typeof orig === 'number') {
      return (
        <input
          id={id}
          type="number"
          step="any"
          value={value === null || value === undefined ? '' : String(value)}
          onChange={(e) => setField(key, e.target.value)}
        />
      );
    }
    const text = value === null || value === undefined ? '' : String(value);
    if (LONG_TEXT.test(key) || text.length > 80) {
      return <textarea id={id} rows={3} value={text} onChange={(e) => setField(key, e.target.value)} maxLength={5000} />;
    }
    return <input id={id} type="text" value={text} onChange={(e) => setField(key, e.target.value)} maxLength={5000} />;
  };

  return (
    <div className="erm-overlay" onClick={() => !saving && onClose()}>
      <div className="erm" role="dialog" aria-modal="true" aria-label="Edit request" onClick={(e) => e.stopPropagation()}>
        <header className="erm-header">
          <div>
            <span className="erm-case">{request.caseId}</span>
            <h2>Edit {request.subService.replace(/_/g, ' ').toLowerCase()}</h2>
            <p>
              {request.service.replace(/_/g, ' ')} · {request.approvalStatus}
            </p>
          </div>
          <button className="erm-close" onClick={onClose} disabled={saving} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div className="erm-body">
          <section className="erm-section">
            <h3>
              <Eye size={16} /> Visibility
            </h3>
            <p className="erm-hint">
              Controls how much of this listing customers see on Available Properties.
              {request.approvalStatus !== 'APPROVED' && ' It takes effect once the request is approved.'}
            </p>
            <div className="erm-visibility">
              {VISIBILITY_OPTIONS.map((o) => (
                <label key={o.value} className={visibility === o.value ? 'selected' : ''}>
                  <input
                    type="radio"
                    name="edit-visibility"
                    value={o.value}
                    checked={visibility === o.value}
                    onChange={() => setVisibility(o.value)}
                  />
                  <strong>{o.title}</strong>
                  <span>{o.text}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="erm-section">
            <h3>
              <Globe size={16} /> Public listing location
            </h3>
            <div className="erm-grid">
              <label className="erm-field">
                <span>Public area</span>
                <input value={publicArea} onChange={(e) => setPublicArea(e.target.value)} maxLength={200} placeholder="e.g. Kothrud" />
              </label>
              <label className="erm-field">
                <span>Public city</span>
                <input value={publicCity} onChange={(e) => setPublicCity(e.target.value)} maxLength={200} placeholder="e.g. Pune" />
              </label>
            </div>
          </section>

          <section className="erm-section">
            <h3>
              <FileText size={16} /> Request details
            </h3>
            {editableKeys.length === 0 ? (
              <p className="erm-hint">This request has no editable details.</p>
            ) : (
              <div className="erm-grid">
                {editableKeys.map((key) => (
                  <label
                    key={key}
                    className={`erm-field ${LONG_TEXT.test(key) || String(values[key] ?? '').length > 80 ? 'wide' : ''} ${
                      key in changedDetails ? 'changed' : ''
                    }`}
                    htmlFor={`edit-${key}`}
                  >
                    <span>{toLabel(key)}</span>
                    {renderInput(key)}
                  </label>
                ))}
              </div>
            )}
            {readOnlyKeys.length > 0 && (
              <p className="erm-hint">
                Not editable here (lists): {readOnlyKeys.map(toLabel).join(', ')}
              </p>
            )}
          </section>
        </div>

        <footer className="erm-footer">
          {error ? <span className="erm-error">{error}</span> : <span className="erm-count">{changeCount ? `${changeCount} change${changeCount > 1 ? 's' : ''}` : 'No changes yet'}</span>}
          <div>
            <button className="erm-btn ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button className="erm-btn primary" onClick={handleSave} disabled={saving || changeCount === 0}>
              {saving ? <Loader2 size={16} className="erm-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default EditRequestModal;
