import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { partnershipService } from '../../services/partnershipService';
import './ServiceForm.css';

const PartnershipFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        ownerFullName: user?.fullName || '',
        ownerContact: user?.phoneNumber || '',
        ownerEmail: user?.email || '',
        ownerAlternateNumber: '',
        propertyType: 'RESIDENTIAL_PLOT',
        location: '',
        village: '',
        taluka: '',
        district: '',
        gatNumber: '',
        plotSize: '',
        roadAccess: '',
        propertyDescription: '',
        expectedPrice: '',
        negotiable: true,
        has712: false,
        has8A: false,
        hasFerfar: false,
        hasTitleSearch: false,
        hasZoneCertificate: false,
        hasSurveyMap: false,
        sellingType: 'SOLE_SELLING',
        marketingAuthorization: true,
        signboardPermission: true,
        additionalInfo: ''
    });

    // Check if user data is auto-filled
    const hasAutoFill = !!user && !!(user.fullName || user.phoneNumber || user.email);

    // Auto-fill effect
    React.useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                ownerFullName: user.fullName || prev.ownerFullName,
                ownerContact: user.phoneNumber || prev.ownerContact,
                ownerEmail: user.email || prev.ownerEmail
            }));
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?.token) {
            navigate('/signin');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const requestData = {
                ownerDetails: {
                    fullName: formData.ownerFullName,
                    contactNumber: formData.ownerContact,
                    email: formData.ownerEmail,
                    alternateNumber: formData.ownerAlternateNumber
                },
                propertyDetails: {
                    propertyType: formData.propertyType as any,
                    location: formData.location,
                    village: formData.village,
                    taluka: formData.taluka,
                    district: formData.district,
                    gatNumber: formData.gatNumber,
                    plotSize: formData.plotSize,
                    roadAccess: formData.roadAccess,
                    propertyDescription: formData.propertyDescription
                },
                pricing: {
                    expectedPrice: formData.expectedPrice,
                    negotiable: formData.negotiable
                },
                documents: {
                    has712: formData.has712,
                    has8A: formData.has8A,
                    hasFerfar: formData.hasFerfar,
                    hasTitleSearch: formData.hasTitleSearch,
                    hasZoneCertificate: formData.hasZoneCertificate,
                    hasSurveyMap: formData.hasSurveyMap
                },
                sellingTerms: {
                    sellingType: formData.sellingType as any,
                    marketingAuthorization: formData.marketingAuthorization,
                    signboardPermission: formData.signboardPermission
                },
                additionalInfo: formData.additionalInfo
            };

            await partnershipService.createPartnership(requestData, user.token);
            alert('Partnership request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.error || 'Failed to submit partnership request');
        } finally {
            setLoading(false);
        }
    };

    const getReadOnlyProps = () => ({
        readOnly: hasAutoFill,
        style: hasAutoFill ? { backgroundColor: '#f3f4f6', cursor: 'not-allowed' } : {}
    });

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>Partnership Opportunity</h1>
                <p>Partner with us for property development and sales</p>
            </div>

            <div className="service-form-container">
                <div className="service-form-card">
                    {error && (
                        <div className="error-alert">
                            <span>⚠️</span>
                            <p>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-section">
                            <h3>Owner Contact Information</h3>
                            {hasAutoFill && (
                                <div className="auto-fill-notice">
                                    ℹ️ Your contact details have been auto-filled from your profile
                                </div>
                            )}
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        name="ownerFullName"
                                        value={formData.ownerFullName}
                                        onChange={handleChange}
                                        required
                                        {...getReadOnlyProps()}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Contact Number *</label>
                                    <input
                                        type="tel"
                                        name="ownerContact"
                                        value={formData.ownerContact}
                                        onChange={handleChange}
                                        required
                                        {...getReadOnlyProps()}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Email *</label>
                                    <input
                                        type="email"
                                        name="ownerEmail"
                                        value={formData.ownerEmail}
                                        onChange={handleChange}
                                        required
                                        {...getReadOnlyProps()}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Alternate Number</label>
                                    <input
                                        type="tel"
                                        name="ownerAlternateNumber"
                                        value={formData.ownerAlternateNumber}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Property Details</h3>
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>Property Type *</label>
                                    <select
                                        name="propertyType"
                                        value={formData.propertyType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="RESIDENTIAL_PLOT">Residential Plot</option>
                                        <option value="COMMERCIAL_PLOT">Commercial Plot</option>
                                        <option value="AGRICULTURAL_LAND">Agricultural Land</option>
                                        <option value="INDUSTRIAL_PLOT">Industrial Plot</option>
                                        <option value="FARMHOUSE">Farmhouse</option>
                                    </select>
                                </div>
                                <div className="form-field">
                                    <label>Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Village *</label>
                                    <input
                                        type="text"
                                        name="village"
                                        value={formData.village}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Taluka *</label>
                                    <input
                                        type="text"
                                        name="taluka"
                                        value={formData.taluka}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>District *</label>
                                    <input
                                        type="text"
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Gat Number</label>
                                    <input
                                        type="text"
                                        name="gatNumber"
                                        value={formData.gatNumber}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Plot Size (sq.ft or acres) *</label>
                                    <input
                                        type="text"
                                        name="plotSize"
                                        value={formData.plotSize}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Road Access *</label>
                                    <input
                                        type="text"
                                        name="roadAccess"
                                        value={formData.roadAccess}
                                        onChange={handleChange}
                                        placeholder="e.g., 20 feet road"
                                        required
                                    />
                                </div>
                                <div className="form-field full-width">
                                    <label>Property Description *</label>
                                    <textarea
                                        name="propertyDescription"
                                        value={formData.propertyDescription}
                                        onChange={handleChange}
                                        rows={4}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Pricing</h3>
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>Expected Price *</label>
                                    <input
                                        type="text"
                                        name="expectedPrice"
                                        value={formData.expectedPrice}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="negotiable"
                                            checked={formData.negotiable}
                                            onChange={handleChange}
                                        />
                                        {' '}Price Negotiable
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Available Documents</h3>
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="has712"
                                            checked={formData.has712}
                                            onChange={handleChange}
                                        />
                                        {' '}7/12 Extract
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="has8A"
                                            checked={formData.has8A}
                                            onChange={handleChange}
                                        />
                                        {' '}8A Document
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="hasFerfar"
                                            checked={formData.hasFerfar}
                                            onChange={handleChange}
                                        />
                                        {' '}Ferfar
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="hasTitleSearch"
                                            checked={formData.hasTitleSearch}
                                            onChange={handleChange}
                                        />
                                        {' '}Title Search Report
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="hasZoneCertificate"
                                            checked={formData.hasZoneCertificate}
                                            onChange={handleChange}
                                        />
                                        {' '}Zone Certificate
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="hasSurveyMap"
                                            checked={formData.hasSurveyMap}
                                            onChange={handleChange}
                                        />
                                        {' '}Survey Map
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Selling Terms</h3>
                            <div className="form-grid">
                                <div className="form-field">
                                    <label>Selling Type *</label>
                                    <select
                                        name="sellingType"
                                        value={formData.sellingType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="SOLE_SELLING">Sole Selling Rights</option>
                                        <option value="OPEN_LISTING">Open Listing</option>
                                        <option value="EXCLUSIVE">Exclusive Agreement</option>
                                    </select>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="marketingAuthorization"
                                            checked={formData.marketingAuthorization}
                                            onChange={handleChange}
                                        />
                                        {' '}Marketing Authorization
                                    </label>
                                </div>
                                <div className="form-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="signboardPermission"
                                            checked={formData.signboardPermission}
                                            onChange={handleChange}
                                        />
                                        {' '}Signboard Permission
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Additional Information</h3>
                            <div className="form-field full-width">
                                <textarea
                                    name="additionalInfo"
                                    value={formData.additionalInfo}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any additional information..."
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => navigate(-1)}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Submitting...' : 'Submit Partnership Request'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PartnershipFormWorking;
