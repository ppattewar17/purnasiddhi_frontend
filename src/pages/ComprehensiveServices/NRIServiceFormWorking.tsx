import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { nriServiceService } from '../../services/nriServiceService';
import './ServiceForm.css';

const NRIServiceFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        nriFullName: '',
        currentCountry: '',
        currentCity: '',
        contactNumber: '',
        whatsappNumber: '',
        email: '',
        alternateContact: '',
        serviceTypes: [] as string[],
        hasProperty: false,
        propertyType: 'FLAT',
        propertyLocation: '',
        propertyAddress: '',
        currentStatus: 'VACANT',
        inspectionRequired: false,
        inspectionType: 'INITIAL_INSPECTION',
        inspectionUrgency: 'NORMAL',
        specificRequirements: '',
        tenantManagementNeeded: false,
        reportFrequency: 'MONTHLY',
        includePhotos: true,
        includeVideos: false,
        additionalRequirements: ''
    });

    // Auto-fill contact details from the signed-in user's profile (still editable)
    useEffect(() => {
        if (!user) return;
        setFormData(prev => ({
            ...prev,
            nriFullName: prev.nriFullName || user.fullName || '',
            contactNumber: prev.contactNumber || user.phoneNumber || '',
            email: prev.email || user.email || ''
        }));
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            if (name === 'serviceTypes') {
                const serviceType = value;
                setFormData(prev => ({
                    ...prev,
                    serviceTypes: checked
                        ? [...prev.serviceTypes, serviceType]
                        : prev.serviceTypes.filter(t => t !== serviceType)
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

        if (formData.serviceTypes.length === 0) {
            setError('Please select at least one service you need.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setLoading(true);
        setError('');

        try {
            const requestData: any = {
                nriDetails: {
                    fullName: formData.nriFullName,
                    currentCountry: formData.currentCountry,
                    currentCity: formData.currentCity,
                    contactNumber: formData.contactNumber,
                    whatsappNumber: formData.whatsappNumber,
                    email: formData.email,
                    alternateContact: formData.alternateContact
                },
                serviceTypes: formData.serviceTypes,
                propertyDetails: formData.hasProperty ? {
                    hasProperty: true,
                    propertyType: formData.propertyType,
                    propertyLocation: formData.propertyLocation,
                    propertyAddress: formData.propertyAddress,
                    currentStatus: formData.currentStatus
                } : undefined,
                inspectionRequest: formData.inspectionRequired ? {
                    inspectionType: formData.inspectionType,
                    urgency: formData.inspectionUrgency,
                    specificRequirements: formData.specificRequirements
                } : undefined,
                reportingPreferences: {
                    reportFrequency: formData.reportFrequency,
                    preferredFormat: 'EMAIL',
                    includePhotos: formData.includePhotos,
                    includeVideos: formData.includeVideos
                },
                additionalRequirements: formData.additionalRequirements
            };

            await nriServiceService.createNRIService(requestData, token);
            alert('NRI service request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.error || 'Failed to submit NRI service request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>✈️ NRI Property Services</h1>
                <p>Specialized services for Non-Resident Indians</p>
            </div>

            <div className="service-form-container">
                <form className="service-form-card" onSubmit={handleSubmit}>
                    {error && <div className="error-alert">{error}</div>}

                    <div className="form-section">
                        <h3>NRI Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Full Name *</label>
                                <input type="text" name="nriFullName" value={formData.nriFullName} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Current Country *</label>
                                <input type="text" name="currentCountry" value={formData.currentCountry} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Current City</label>
                                <input type="text" name="currentCity" value={formData.currentCity} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Contact Number *</label>
                                <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>WhatsApp Number</label>
                                <input type="tel" name="whatsappNumber" value={formData.whatsappNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Email *</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Alternate Contact</label>
                                <input type="tel" name="alternateContact" value={formData.alternateContact} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Services Required</h3>
                        <div className="checkbox-group">
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="PROPERTY_INSPECTION" checked={formData.serviceTypes.includes('PROPERTY_INSPECTION')} onChange={handleChange} />
                                <span>Property Inspection</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="PURCHASE_ASSISTANCE" checked={formData.serviceTypes.includes('PURCHASE_ASSISTANCE')} onChange={handleChange} />
                                <span>Purchase Assistance</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="SALE_ASSISTANCE" checked={formData.serviceTypes.includes('SALE_ASSISTANCE')} onChange={handleChange} />
                                <span>Sale Assistance</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="PROPERTY_MAINTENANCE" checked={formData.serviceTypes.includes('PROPERTY_MAINTENANCE')} onChange={handleChange} />
                                <span>Property Maintenance</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="TENANT_MANAGEMENT" checked={formData.serviceTypes.includes('TENANT_MANAGEMENT')} onChange={handleChange} />
                                <span>Tenant Management</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="CONSTRUCTION_MONITORING" checked={formData.serviceTypes.includes('CONSTRUCTION_MONITORING')} onChange={handleChange} />
                                <span>Construction Monitoring</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="DOCUMENT_COLLECTION" checked={formData.serviceTypes.includes('DOCUMENT_COLLECTION')} onChange={handleChange} />
                                <span>Document Collection</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="PERIODIC_REPORTS" checked={formData.serviceTypes.includes('PERIODIC_REPORTS')} onChange={handleChange} />
                                <span>Periodic Reports</span>
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Property Details</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="hasProperty" checked={formData.hasProperty} onChange={handleChange} />
                                    <span>I own a property in India</span>
                                </label>
                            </div>
                            {formData.hasProperty && (
                                <>
                                    <div className="form-field">
                                        <label>Property Type</label>
                                        <select name="propertyType" value={formData.propertyType} onChange={handleChange}>
                                            <option value="FLAT">Flat / Apartment</option>
                                            <option value="HOUSE">House / Bungalow</option>
                                            <option value="PLOT">Plot</option>
                                            <option value="COMMERCIAL">Commercial</option>
                                            <option value="AGRICULTURAL">Agricultural land</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Property Location</label>
                                        <input type="text" name="propertyLocation" value={formData.propertyLocation} onChange={handleChange} />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Property Address</label>
                                        <textarea name="propertyAddress" value={formData.propertyAddress} onChange={handleChange} rows={2} />
                                    </div>
                                    <div className="form-field">
                                        <label>Current Status</label>
                                        <select name="currentStatus" value={formData.currentStatus} onChange={handleChange}>
                                            <option value="VACANT">Vacant</option>
                                            <option value="RENTED">Rented</option>
                                            <option value="UNDER_CONSTRUCTION">Under Construction</option>
                                            <option value="OCCUPIED_BY_FAMILY">Occupied by Family</option>
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Inspection Requirements</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="inspectionRequired" checked={formData.inspectionRequired} onChange={handleChange} />
                                    <span>Property inspection required</span>
                                </label>
                            </div>
                            {formData.inspectionRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Inspection Type</label>
                                        <select name="inspectionType" value={formData.inspectionType} onChange={handleChange}>
                                            <option value="INITIAL_INSPECTION">Initial Inspection</option>
                                            <option value="PERIODIC_INSPECTION">Periodic Inspection</option>
                                            <option value="TENANT_VERIFICATION">Tenant Verification</option>
                                            <option value="CONSTRUCTION_PROGRESS">Construction Progress</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Urgency</label>
                                        <select name="inspectionUrgency" value={formData.inspectionUrgency} onChange={handleChange}>
                                            <option value="NORMAL">Normal</option>
                                            <option value="URGENT">Urgent</option>
                                            <option value="IMMEDIATE">Immediate</option>
                                        </select>
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Specific Requirements</label>
                                        <textarea name="specificRequirements" value={formData.specificRequirements} onChange={handleChange} rows={3} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Reporting Preferences</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Report Frequency</label>
                                <select name="reportFrequency" value={formData.reportFrequency} onChange={handleChange}>
                                    <option value="WEEKLY">Weekly</option>
                                    <option value="BI_WEEKLY">Bi-Weekly</option>
                                    <option value="MONTHLY">Monthly</option>
                                    <option value="QUARTERLY">Quarterly</option>
                                    <option value="AS_NEEDED">As Needed</option>
                                </select>
                            </div>
                            <div className="form-field full-width">
                                <div className="checkbox-group">
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="includePhotos" checked={formData.includePhotos} onChange={handleChange} />
                                        <span>Include Photos</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="includeVideos" checked={formData.includeVideos} onChange={handleChange} />
                                        <span>Include Videos</span>
                                    </label>
                                </div>
                            </div>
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
                            {loading ? 'Submitting...' : 'Submit Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NRIServiceFormWorking;
