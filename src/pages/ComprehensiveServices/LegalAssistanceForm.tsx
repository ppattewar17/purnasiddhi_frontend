import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { legalAssistanceService } from '../../services/legalAssistanceService';
import { Scale, CheckCircle, AlertCircle } from 'lucide-react';
import './ServiceForm.css';

const LegalAssistanceForm: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        // Service Type
        serviceType: 'PROPERTY_DOCUMENTATION',

        // Customer Details
        fullName: user?.fullName || '',
        contactNumber: user?.phoneNumber || '',
        email: user?.email || '',
        address: '',
        alternateContact: '',

        // Property Details
        propertyType: 'RESIDENTIAL',
        location: '',
        area: '',
        areaUnit: 'SQ_FT',
        surveyNumber: '',
        gatNumber: '',
        cityTownVillage: '',
        district: '',
        state: '',
        pincode: '',

        // Legal Service Details
        description: '',
        urgency: 'MEDIUM',
        preferredDate: '',
        existingDocuments: '',
        specificRequirements: '',
        estimatedBudget: '',
        additionalNotes: ''
    });

    const hasAutoFill = !!user && !!(user.fullName || user.phoneNumber || user.email);

    React.useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                fullName: user.fullName || prev.fullName,
                contactNumber: user.phoneNumber || prev.contactNumber,
                email: user.email || prev.email
            }));
        }
    }, [user]);

    const getReadOnlyProps = () => ({
        readOnly: hasAutoFill,
        style: hasAutoFill ? { backgroundColor: '#f3f4f6', cursor: 'not-allowed' } : {}
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?.token) {
            navigate('/signin');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const requestData = {
                serviceType: formData.serviceType,
                customerDetails: {
                    fullName: formData.fullName,
                    contactNumber: formData.contactNumber,
                    email: formData.email,
                    address: formData.address,
                    alternateContact: formData.alternateContact || undefined
                },
                propertyDetails: {
                    propertyType: formData.propertyType,
                    location: formData.location,
                    area: formData.area || undefined,
                    areaUnit: formData.areaUnit || undefined,
                    surveyNumber: formData.surveyNumber || undefined,
                    gatNumber: formData.gatNumber || undefined,
                    cityTownVillage: formData.cityTownVillage,
                    district: formData.district,
                    state: formData.state,
                    pincode: formData.pincode || undefined
                },
                legalServiceDetails: {
                    description: formData.description,
                    urgency: formData.urgency,
                    preferredDate: formData.preferredDate || undefined,
                    existingDocuments: formData.existingDocuments ? formData.existingDocuments.split(',').map(d => d.trim()) : [],
                    specificRequirements: formData.specificRequirements || undefined,
                    estimatedBudget: formData.estimatedBudget ? parseFloat(formData.estimatedBudget) : undefined,
                    additionalNotes: formData.additionalNotes || undefined
                }
            };

            const response = await legalAssistanceService.createRequest(user.token, requestData);

            if (response.data.success) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/customer-dashboard');
                }, 2000);
            }
        } catch (err: any) {
            console.error('Legal assistance submission error:', err);
            setError(err.response?.data?.error || 'Failed to submit request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="service-form-container">
                <div className="success-message">
                    <CheckCircle size={64} color="#4caf50" />
                    <h2>Request Submitted Successfully!</h2>
                    <p>Your legal assistance request has been submitted. Our team will review it shortly.</p>
                    <p>Redirecting to dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="service-form-container">
            <div className="service-form-header">
                <Scale size={48} color="#673ab7" />
                <h1>Legal & Document Assistance</h1>
                <p>Professional legal services for property documentation and assistance</p>
            </div>

            {error && (
                <div className="error-banner">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="service-form">
                {/* Service Type Selection */}
                <div className="form-section">
                    <h3>Service Type</h3>
                    <div className="form-group">
                        <label>Select Service Type *</label>
                        <select name="serviceType" value={formData.serviceType} onChange={handleChange} required>
                            <option value="PROPERTY_DOCUMENTATION">Property Documentation</option>
                            <option value="LEGAL_VERIFICATION">Legal Verification</option>
                            <option value="AGREEMENT_DRAFTING">Agreement Drafting</option>
                            <option value="TITLE_CLEARANCE">Title Clearance</option>
                            <option value="MUTATION_ASSISTANCE">Mutation Assistance</option>
                            <option value="REGISTRATION_ASSISTANCE">Registration Assistance</option>
                            <option value="LEGAL_CONSULTATION">Legal Consultation</option>
                            <option value="DISPUTE_RESOLUTION">Dispute Resolution</option>
                        </select>
                    </div>
                </div>

                {/* Customer Details */}
                <div className="form-section">
                    <h3>Your Details</h3>
                    {hasAutoFill && (
                        <div className="auto-fill-notice">
                            ℹ️ Your contact details have been auto-filled from your profile
                        </div>
                    )}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Full Name *</label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                required
                                {...getReadOnlyProps()}
                            />
                        </div>
                        <div className="form-group">
                            <label>Contact Number *</label>
                            <input
                                type="tel"
                                name="contactNumber"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                required
                                {...getReadOnlyProps()}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Email *</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                {...getReadOnlyProps()}
                            />
                        </div>
                        <div className="form-group">
                            <label>Alternate Contact</label>
                            <input
                                type="tel"
                                name="alternateContact"
                                value={formData.alternateContact}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Address *</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows={3}
                            required
                        />
                    </div>
                </div>

                {/* Property Details */}
                <div className="form-section">
                    <h3>Property Details</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Property Type *</label>
                            <select name="propertyType" value={formData.propertyType} onChange={handleChange} required>
                                <option value="RESIDENTIAL">Residential</option>
                                <option value="COMMERCIAL">Commercial</option>
                                <option value="AGRICULTURAL">Agricultural</option>
                                <option value="INDUSTRIAL">Industrial</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Location *</label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g., Sector 5, Near Main Road"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Area</label>
                            <input
                                type="text"
                                name="area"
                                value={formData.area}
                                onChange={handleChange}
                                placeholder="e.g., 1200"
                            />
                        </div>
                        <div className="form-group">
                            <label>Area Unit</label>
                            <select name="areaUnit" value={formData.areaUnit} onChange={handleChange}>
                                <option value="SQ_FT">Square Feet</option>
                                <option value="SQ_M">Square Meters</option>
                                <option value="ACRE">Acre</option>
                                <option value="GUNTHA">Guntha</option>
                                <option value="HECTARE">Hectare</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Survey Number</label>
                            <input
                                type="text"
                                name="surveyNumber"
                                value={formData.surveyNumber}
                                onChange={handleChange}
                                placeholder="e.g., 123/1A"
                            />
                        </div>
                        <div className="form-group">
                            <label>Gat Number</label>
                            <input
                                type="text"
                                name="gatNumber"
                                value={formData.gatNumber}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>City/Town/Village *</label>
                            <input
                                type="text"
                                name="cityTownVillage"
                                value={formData.cityTownVillage}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>District *</label>
                            <input
                                type="text"
                                name="district"
                                value={formData.district}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>State *</label>
                            <input
                                type="text"
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                placeholder="e.g., Maharashtra"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Pincode</label>
                            <input
                                type="text"
                                name="pincode"
                                value={formData.pincode}
                                onChange={handleChange}
                                placeholder="e.g., 411001"
                            />
                        </div>
                    </div>
                </div>

                {/* Legal Service Details */}
                <div className="form-section">
                    <h3>Service Requirements</h3>

                    <div className="form-group">
                        <label>Description of Requirements *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Please describe your legal service requirements in detail..."
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Urgency Level *</label>
                            <select name="urgency" value={formData.urgency} onChange={handleChange} required>
                                <option value="LOW">Low - Can wait 2-3 weeks</option>
                                <option value="MEDIUM">Medium - Within 1-2 weeks</option>
                                <option value="HIGH">High - Within a few days</option>
                                <option value="URGENT">Urgent - Immediate attention needed</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Preferred Date</label>
                            <input
                                type="date"
                                name="preferredDate"
                                value={formData.preferredDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Existing Documents (comma separated)</label>
                        <input
                            type="text"
                            name="existingDocuments"
                            value={formData.existingDocuments}
                            onChange={handleChange}
                            placeholder="e.g., 7/12 Extract, Property Card, Sale Deed"
                        />
                        <small>List any documents you already have</small>
                    </div>

                    <div className="form-group">
                        <label>Specific Requirements</label>
                        <textarea
                            name="specificRequirements"
                            value={formData.specificRequirements}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Any specific requirements or concerns..."
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Estimated Budget (₹)</label>
                            <input
                                type="number"
                                name="estimatedBudget"
                                value={formData.estimatedBudget}
                                onChange={handleChange}
                                placeholder="e.g., 50000"
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Additional Notes</label>
                        <textarea
                            name="additionalNotes"
                            value={formData.additionalNotes}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Any additional information you'd like to share..."
                        />
                    </div>
                </div>

                {/* Submit Button */}
                <div className="form-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => navigate(-1)}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LegalAssistanceForm;
