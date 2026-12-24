import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { siteVisitService } from '../../services/siteVisitService';
import './ServiceForm.css';

const SiteVisitFormWorking: React.FC = () => {
    const navigate = useNavigate();
    // Earliest selectable visit date (today, local time)
    const todayIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        customerFullName: '',
        contactNumber: '',
        email: '',
        alternateNumber: '',
        visitType: 'PROPERTY_INSPECTION',
        location: '',
        village: '',
        taluka: '',
        district: '',
        gatNumber: '',
        approximateArea: '',
        accessInstructions: '',
        landmarks: '',
        primaryPurpose: '',
        specificRequirements: [] as string[],
        measurementRequired: false,
        photographyRequired: true,
        videoRequired: false,
        surveyReportRequired: false,
        measurementType: 'BOUNDARY',
        accuracyRequired: 'STANDARD',
        preferredDate: '',
        alternateDate: '',
        preferredTime: 'MORNING',
        urgency: 'NORMAL',
        engineerRequired: false,
        surveyorRequired: false,
        documentsToVerify: [] as string[],
        additionalRequirements: ''
    });

    // Auto-fill contact details from the signed-in user's profile (still editable)
    useEffect(() => {
        if (!user) return;
        setFormData(prev => ({
            ...prev,
            customerFullName: prev.customerFullName || user.fullName || '',
            contactNumber: prev.contactNumber || user.phoneNumber || '',
            email: prev.email || user.email || ''
        }));
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            if (name === 'specificRequirements' || name === 'documentsToVerify') {
                const requirement = value;
                setFormData(prev => ({
                    ...prev,
                    [name]: checked
                        ? [...(prev[name] as string[]), requirement]
                        : (prev[name] as string[]).filter(r => r !== requirement)
                }));
            } else {
                setFormData(prev => ({ ...prev, [name]: checked }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            navigate('/signin');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const requestData: any = {
                customerDetails: {
                    fullName: formData.customerFullName,
                    contactNumber: formData.contactNumber,
                    email: formData.email,
                    alternateNumber: formData.alternateNumber
                },
                visitType: formData.visitType,
                siteDetails: {
                    location: formData.location,
                    village: formData.village,
                    taluka: formData.taluka,
                    district: formData.district,
                    gatNumber: formData.gatNumber,
                    approximateArea: formData.approximateArea,
                    accessInstructions: formData.accessInstructions,
                    landmarks: formData.landmarks
                },
                visitPurpose: {
                    primaryPurpose: formData.primaryPurpose,
                    specificRequirements: formData.specificRequirements,
                    measurementRequired: formData.measurementRequired,
                    photographyRequired: formData.photographyRequired,
                    videoRequired: formData.videoRequired,
                    surveyReportRequired: formData.surveyReportRequired
                },
                measurementDetails: formData.measurementRequired ? {
                    measurementType: formData.measurementType,
                    accuracyRequired: formData.accuracyRequired
                } : undefined,
                scheduling: {
                    preferredDate: new Date(formData.preferredDate),
                    alternateDate: formData.alternateDate ? new Date(formData.alternateDate) : undefined,
                    preferredTime: formData.preferredTime,
                    urgency: formData.urgency
                },
                teamRequirements: {
                    engineerRequired: formData.engineerRequired,
                    surveyorRequired: formData.surveyorRequired
                },
                documentsToVerify: formData.documentsToVerify.length > 0 ? {
                    documents: formData.documentsToVerify
                } : undefined,
                additionalRequirements: formData.additionalRequirements
            };

            await siteVisitService.createSiteVisit(requestData, token);
            alert('Site visit request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.error || 'Failed to submit site visit request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>📏 Site Visit & Measurement</h1>
                <p>Professional site inspection and measurement services</p>
            </div>

            <div className="service-form-container">
                <form className="service-form-card" onSubmit={handleSubmit}>
                    {error && <div className="error-alert">{error}</div>}

                    <div className="form-section">
                        <h3>Customer Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Full Name *</label>
                                <input type="text" name="customerFullName" value={formData.customerFullName} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Contact Number *</label>
                                <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Email</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Alternate Number</label>
                                <input type="tel" name="alternateNumber" value={formData.alternateNumber} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Visit Type</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Visit Type *</label>
                                <select name="visitType" value={formData.visitType} onChange={handleChange} required>
                                    <option value="PROPERTY_INSPECTION">Property Inspection</option>
                                    <option value="MEASUREMENT">Measurement</option>
                                    <option value="FIELD_VERIFICATION">Field Verification</option>
                                    <option value="PROGRESS_CHECK">Progress Check</option>
                                    <option value="CONSULTATION">Consultation</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Site Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Location *</label>
                                <input type="text" name="location" value={formData.location} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Village</label>
                                <input type="text" name="village" value={formData.village} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Taluka</label>
                                <input type="text" name="taluka" value={formData.taluka} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>District</label>
                                <input type="text" name="district" value={formData.district} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Gat Number</label>
                                <input type="text" name="gatNumber" value={formData.gatNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Approximate Area</label>
                                <input type="text" name="approximateArea" value={formData.approximateArea} onChange={handleChange} placeholder="e.g., 5000 sq ft" />
                            </div>
                            <div className="form-field full-width">
                                <label>Access Instructions</label>
                                <textarea name="accessInstructions" value={formData.accessInstructions} onChange={handleChange} rows={2} placeholder="How to reach the site..." />
                            </div>
                            <div className="form-field full-width">
                                <label>Nearby Landmarks</label>
                                <input type="text" name="landmarks" value={formData.landmarks} onChange={handleChange} placeholder="e.g., Near XYZ School" />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Visit Purpose</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label>Primary Purpose *</label>
                                <input type="text" name="primaryPurpose" value={formData.primaryPurpose} onChange={handleChange} required placeholder="e.g., Pre-purchase inspection" />
                            </div>
                            <div className="form-field full-width">
                                <label>Requirements</label>
                                <div className="checkbox-group">
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="measurementRequired" checked={formData.measurementRequired} onChange={handleChange} />
                                        <span>Measurement Required</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="photographyRequired" checked={formData.photographyRequired} onChange={handleChange} />
                                        <span>Photography Required</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="videoRequired" checked={formData.videoRequired} onChange={handleChange} />
                                        <span>Video Required</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="surveyReportRequired" checked={formData.surveyReportRequired} onChange={handleChange} />
                                        <span>Survey Report Required</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {formData.measurementRequired && (
                        <div className="form-section">
                            <h3>Measurement Details</h3>
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>Measurement Type</label>
                                    <select name="measurementType" value={formData.measurementType} onChange={handleChange}>
                                        <option value="BOUNDARY">Boundary</option>
                                        <option value="INTERNAL">Internal</option>
                                        <option value="CONSTRUCTION">Construction</option>
                                        <option value="FULL_SURVEY">Full Survey</option>
                                    </select>
                                </div>
                                <div className="form-field">
                                    <label>Accuracy Required</label>
                                    <select name="accuracyRequired" value={formData.accuracyRequired} onChange={handleChange}>
                                        <option value="STANDARD">Standard</option>
                                        <option value="HIGH_PRECISION">High Precision</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="form-section">
                        <h3>Scheduling</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Preferred Date *</label>
                                <input type="date" name="preferredDate" value={formData.preferredDate} onChange={handleChange} min={todayIso} required />
                            </div>
                            <div className="form-field">
                                <label>Alternate Date</label>
                                <input type="date" name="alternateDate" value={formData.alternateDate} onChange={handleChange} min={formData.preferredDate || todayIso} />
                            </div>
                            <div className="form-field">
                                <label>Preferred Time</label>
                                <select name="preferredTime" value={formData.preferredTime} onChange={handleChange}>
                                    <option value="MORNING">Morning (8 AM - 12 PM)</option>
                                    <option value="AFTERNOON">Afternoon (12 PM - 4 PM)</option>
                                    <option value="EVENING">Evening (4 PM - 7 PM)</option>
                                    <option value="ANYTIME">Anytime</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Urgency</label>
                                <select name="urgency" value={formData.urgency} onChange={handleChange}>
                                    <option value="NORMAL">Normal</option>
                                    <option value="URGENT">Urgent</option>
                                    <option value="IMMEDIATE">Immediate</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Team Requirements</h3>
                        <div className="checkbox-group">
                            <label className="checkbox-field">
                                <input type="checkbox" name="engineerRequired" checked={formData.engineerRequired} onChange={handleChange} />
                                <span>Engineer Required</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="surveyorRequired" checked={formData.surveyorRequired} onChange={handleChange} />
                                <span>Surveyor Required</span>
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Documents to Verify (Optional)</h3>
                        <div className="checkbox-group">
                            <label className="checkbox-field">
                                <input type="checkbox" name="documentsToVerify" value="7_12" checked={formData.documentsToVerify.includes('7_12')} onChange={handleChange} />
                                <span>7/12 Extract</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="documentsToVerify" value="8A" checked={formData.documentsToVerify.includes('8A')} onChange={handleChange} />
                                <span>8A</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="documentsToVerify" value="FERFAR" checked={formData.documentsToVerify.includes('FERFAR')} onChange={handleChange} />
                                <span>Ferfar</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="documentsToVerify" value="PROPERTY_CARD" checked={formData.documentsToVerify.includes('PROPERTY_CARD')} onChange={handleChange} />
                                <span>Property Card</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="documentsToVerify" value="SURVEY_MAP" checked={formData.documentsToVerify.includes('SURVEY_MAP')} onChange={handleChange} />
                                <span>Survey Map</span>
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Additional Requirements</h3>
                        <div className="form-field full-width">
                            <textarea name="additionalRequirements" value={formData.additionalRequirements} onChange={handleChange} rows={4} placeholder="Any specific requirements or concerns..." />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={() => navigate('/services')} className="btn-cancel">Cancel</button>
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Submitting...' : 'Book Site Visit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SiteVisitFormWorking;
