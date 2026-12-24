import React from 'react';
import './SubmittedDetails.css';

// Shows every detail a customer submitted on a service request, grouped by the
// form's sections, so nothing typed on the form is hidden from the admin.

// Top-level fields that are system / admin-only (not something the customer typed)
const SKIP_KEYS = new Set([
    '_id', '__v', 'id', 'caseId', 'customerId', 'userId', 'status', 'approvalStatus', 'visibility', 'createdAt', 'updatedAt',
    'assignedTo', 'assignedDate', 'internalNotes', 'internalRemarks', 'adminNotes', 'remarks', 'rejectionReason', 'priority',
    'metadata', 'communicationLog', 'communications', 'notes', 'statusHistory', 'approvedBy', 'approvedAt', 'rejectedBy',
    'rejectedAt', 'dealStage', 'dealValue', 'registrationStatus'
]);

const ACRONYMS: Record<string, string> = {
    nri: 'NRI', gst: 'GST', pan: 'PAN', jv: 'JV', url: 'URL', id: 'ID', '712': '7/12', '8a': '8A', ifsc: 'IFSC', inr: 'INR'
};

export const toLabel = (key: string) =>
    key
        .replace(/^has(?=[A-Z0-9])/, '')
        .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
        .replace(/_/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((w) => ACRONYMS[w.toLowerCase()] || w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const formatValue = (value: unknown): string | null => {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'boolean') return value ? 'Yes' : null; // unticked boxes are left out
    if (typeof value === 'number') return value.toLocaleString('en-IN');
    if (typeof value === 'string') {
        if (ISO_DATE.test(value)) {
            const d = new Date(value);
            return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        }
        return /^[A-Z0-9]+(_[A-Z0-9]+)+$/.test(value) || /^[A-Z]{3,}$/.test(value) ? toLabel(value) : value;
    }
    return null;
};

type Row = { label: string; value: string };

// Flatten a section into label/value rows ("Parent › Child" for deeper levels)
const collectRows = (value: unknown, prefix = ''): Row[] => {
    if (Array.isArray(value)) {
        if (value.every((v) => v === null || typeof v !== 'object')) {
            const items = value.map(formatValue).filter(Boolean);
            return items.length ? [{ label: prefix || 'Items', value: items.join(', ') }] : [];
        }
        return value.flatMap((item, i) => collectRows(item, `${prefix} ${i + 1}`.trim()));
    }
    if (value && typeof value === 'object') {
        return Object.entries(value as Record<string, unknown>)
            .filter(([k]) => k !== '_id')
            .flatMap(([k, v]) => collectRows(v, prefix ? `${prefix} › ${toLabel(k)}` : toLabel(k)));
    }
    const formatted = formatValue(value);
    return formatted ? [{ label: prefix, value: formatted }] : [];
};

const SubmittedDetails: React.FC<{ request: Record<string, unknown> }> = ({ request }) => {
    const simpleRows: Row[] = [];
    const sections: { title: string; rows: Row[] }[] = [];

    Object.entries(request).forEach(([key, value]) => {
        if (SKIP_KEYS.has(key)) return;
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            const rows = collectRows(value);
            if (rows.length) sections.push({ title: toLabel(key), rows });
        } else {
            simpleRows.push(...collectRows(value, toLabel(key)));
        }
    });

    if (!simpleRows.length && !sections.length) {
        return <p className="sd-empty">No details were submitted with this request.</p>;
    }

    return (
        <div className="sd-root">
            {simpleRows.length > 0 && (
                <div className="sd-section">
                    <h4>Request</h4>
                    <dl>
                        {simpleRows.map((row) => (
                            <React.Fragment key={row.label}>
                                <dt>{row.label}</dt>
                                <dd>{row.value}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </div>
            )}
            {sections.map((section) => (
                <div className="sd-section" key={section.title}>
                    <h4>{section.title}</h4>
                    <dl>
                        {section.rows.map((row, i) => (
                            <React.Fragment key={`${row.label}-${i}`}>
                                <dt>{row.label}</dt>
                                <dd>{row.value}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </div>
            ))}
        </div>
    );
};

export default SubmittedDetails;
