import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { companyPartnershipService } from '../../services/companyPartnershipService';
import './ServiceForm.css';

const CompanyPartnershipFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { isAuthenticated, token, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        // Company Details
        companyName: '',
        registrationNumber: '',
        gstNumber: '',
        panNumber: '',
        companyType: 'PRIVATE_LIMITED',
        yearEstablished: '',
        website: '',
        companyAddress: '',

        // Contact Person
        contactName: user?.fullName || '',
        designation: '',
        contactNumber: user?.phoneNumber || '',
        email: user?.email || '',
        alternateNumber: '',

        // Partnership Type
        partnershipType: 'LAND_OWNER_PARTNERSHIP',

        // Property Details
        propertyType: 'RESIDENTIAL_PLOT',
        location: '',
        address: '',
        village: '',
        taluka: '',
        district: '',
        surveyNumber: '',
        totalArea: '',
        roadAccess: '',

        // Documents Available
        has712: false,
        has8A: false,
        hasFerfar: false,
        hasTitleSearch: false,
        hasZoneCertificate: false,
        hasSurveyMap: false,

        // Financial & Terms
        expectedPrice: '',
        investmentRequired: '',
        profitSharingRatio: '',
        projectTimeline: '',

        // Additional
        additionalInfo: ''
    });

    const hasAutoFill = !!user && !!(user.fullName || user.phoneNumber || user.email);

    React.useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                contactName: user.fullName || prev.contactName,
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

        if (!isAuthenticated || !token) {
            navigate('/signin');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const requestData = {
                companyDetails: {
                    companyName: formData.companyName,
                    registrationNumber: formData.registrationNumber,
                    gstNumber: formData.gstNumber,
                    panNumber: formData.panNumber,
                    companyType: formData.companyType,
                    yearEstablished: formData.yearEstablished ? parseInt(formData.yearEstablished) : undefined,
                    website: formData.website,
                    companyAddress: formData.companyAddress
                },
                contactPerson: {
                    name: formData.contactName,
                    designation: formData.designation,
                    contactNumber: formData.contactNumber,
                    email: formData.email,
                    alternateNumber: formData.alternateNumber
                },
                partnershipType: formData.partnershipType,
                propertyDetails: {
                    propertyType: formData.propertyType,
                    location: formData.location,
                    address: formData.address,
                    village: formData.village,
                    taluka: formData.taluka,
                    district: formData.district,
                    surveyNumber: formData.surveyNumber,
                    totalArea: formData.totalArea,
                    roadAccess: formData.roadAccess
                },
                documents: {
                    has712: formData.has712,
                    has8A: formData.has8A,
                    hasFerfar: formData.hasFerfar,
                    hasTitleSearch: formData.hasTitleSearch,
                    hasZoneCertificate: formData.hasZoneCertificate,
                    hasSurveyMap: formData.hasSurveyMap
                },
                saleTerms: formData.partnershipType === 'SALE' || formData.partnershipType === 'SOLE_SELLING' ? {
                    expectedPrice: formData.expectedPrice ? parseFloat(formData.expectedPrice) : undefined,
                    negotiable: true
                } : undefined,
                landOwnerPartnership: formData.partnershipType === 'LAND_OWNER_PARTNERSHIP' ? {
                    profitSharingRatio: formData.profitSharingRatio
                } : undefined,
                financial: {
                    investmentRequired: formData.investmentRequired ? parseFloat(formData.investmentRequired) : undefined
                },
                projectTimeline: formData.projectTimeline ? {
                    expectedDuration: formData.projectTimeline
                } : undefined,
                additionalInfo: formData.additionalInfo
            };

            await companyPartnershipService.createRequest(requestData);
            alert('Company partnership request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to submit company partnership request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>🤝 Company Partnership</h1>
                <p>Property partnership and joint development opportunities</p>
            </div>

            <div className="service-form-container">
                <form className="service-form-card" onSubmit={handleSubmit}>
                    {error && <div className="error-alert">{error}</div>}

                    <div className="form-section">
                        <h3>Company Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Company Name *</label>
                                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Company Type *</label>
                                <select name="companyType" value={formData.companyType} onChange={handleChange} required>
                                    <option value="PRIVATE_LIMITED">Private Limited</option>
                                    <option value="PUBLIC_LIMITED">Public Limited</option>
                                    <option value="PARTNERSHIP_FIRM">Partnership Firm</option>
                                    <option value="LLP">LLP</option>
                                    <option value="PROPRIETORSHIP">Proprietorship</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Registration Number</label>
                                <input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>GST Number</label>
                                <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>PAN Number</label>
                                <input type="text" name="panNumber" value={formData.panNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Year Established</label>
                                <input type="number" name="yearEstablished" value={formData.yearEstablished} onChange={handleChange} min="1900" max={new Date().getFullYear()} />
                            </div>
                            <div className="form-field">
                                <label>Website</label>
                                <input type="url" name="website" value={formData.website} onChange={handleChange} placeholder="https://..." />
                            </div>
                        </div>
                        <div className="form-field">
                            <label>Company Address *</label>
                            <textarea name="companyAddress" value={formData.companyAddress} onChange={handleChange} rows={2} required />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Contact Person</h3>
                        {hasAutoFill && (
                            <div className="auto-fill-notice">
                                ℹ️ Your contact details have been auto-filled from your profile
                            </div>
                        )}
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Name *</label>
                                <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Designation</label>
                                <input type="text" name="designation" value={formData.designation} onChange={handleChange} placeholder="e.g., Director, Manager" />
                            </div>
                            <div className="form-field">
                                <label>Contact Number *</label>
                                <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Email *</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Alternate Number</label>
                                <input type="tel" name="alternateNumber" value={formData.alternateNumber} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Partnership Type *</h3>
                        <div className="form-field">
                            <select name="partnershipType" value={formData.partnershipType} onChange={handleChange} required style={{ width: '100%', padding: '12px', fontSize: '16px' }}>
                                <option value="LAND_OWNER_PARTNERSHIP">Land / Property Owner Partnership</option>
                                <option value="SALE">Sale Partnership</option>
                                <option value="SOLE_SELLING">Sole Selling</option>
                                <option value="DEVELOPMENT">Development Partnership</option>
                                <option value="JOINT_VENTURE">Joint Venture (JV)</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Property Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Property Type *</label>
                                <select name="propertyType" value={formData.propertyType} onChange={handleChange} required>
                                    <option value="RESIDENTIAL_PLOT">Residential Plot</option>
                                    <option value="COMMERCIAL_PLOT">Commercial Plot</option>
                                    <option value="AGRICULTURAL_LAND">Agricultural Land</option>
                                    <option value="INDUSTRIAL_LAND">Industrial Land</option>
                                    <option value="MIXED_USE">Mixed Use</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Location *</label>
                                <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="City/Area" required />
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
                                <label>District *</label>
                                <input type="text" name="district" value={formData.district} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Survey Number (Gat No.)</label>
                                <input type="text" name="surveyNumber" value={formData.surveyNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Total Area *</label>
                                <input type="text" name="totalArea" value={formData.totalArea} onChange={handleChange} placeholder="e.g., 5 acres, 10000 sq ft" required />
                            </div>
                            <div className="form-field">
                                <label>Road Access</label>
                                <input type="text" name="roadAccess" value={formData.roadAccess} onChange={handleChange} placeholder="e.g., 30 ft main road" />
                            </div>
                        </div>
                        <div className="form-field">
                            <label>Complete Address</label>
                            <textarea name="address" value={formData.address} onChange={handleChange} rows={2} />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Available Documents</h3>
                        <div className="checkbox-group">
                            <label className="checkbox-label">
                                <input type="checkbox" name="has712" checked={formData.has712} onChange={handleChange} />
                                7/12 Extract
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="has8A" checked={formData.has8A} onChange={handleChange} />
                                8A Document
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="hasFerfar" checked={formData.hasFerfar} onChange={handleChange} />
                                Ferfar
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="hasTitleSearch" checked={formData.hasTitleSearch} onChange={handleChange} />
                                Title Search Report
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="hasZoneCertificate" checked={formData.hasZoneCertificate} onChange={handleChange} />
                                Zone Certificate
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="hasSurveyMap" checked={formData.hasSurveyMap} onChange={handleChange} />
                                Survey Map
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Financial & Partnership Terms</h3>
                        <div className="form-grid">
                            {(formData.partnershipType === 'SALE' || formData.partnershipType === 'SOLE_SELLING') && (
                                <div className="form-field">
                                    <label>Expected Price (₹)</label>
                                    <input type="number" name="expectedPrice" value={formData.expectedPrice} onChange={handleChange} placeholder="e.g., 50000000" />
                                </div>
                            )}
                            <div className="form-field">
                                <label>Investment Required (₹)</label>
                                <input type="number" name="investmentRequired" value={formData.investmentRequired} onChange={handleChange} placeholder="e.g., 10000000" />
                            </div>
                            {formData.partnershipType === 'LAND_OWNER_PARTNERSHIP' && (
                                <div className="form-field">
                                    <label>Profit Sharing Ratio</label>
                                    <input type="text" name="profitSharingRatio" value={formData.profitSharingRatio} onChange={handleChange} placeholder="e.g., 60:40, 50:50" />
                                </div>
                            )}
                            <div className="form-field">
                                <label>Expected Project Timeline</label>
                                <input type="text" name="projectTimeline" value={formData.projectTimeline} onChange={handleChange} placeholder="e.g., 2 years, 18 months" />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Additional Information</h3>
                        <div className="form-field">
                            <label>Project Details / Requirements</label>
                            <textarea
                                name="additionalInfo"
                                value={formData.additionalInfo}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Please describe your partnership requirements, project vision, expected outcomes, any specific terms or conditions..."
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Partnership Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CompanyPartnershipFormWorking;
