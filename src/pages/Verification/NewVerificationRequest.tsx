import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { verificationService } from '../../services/verificationService';
import { FileText, MapPin, Home, ChevronRight, AlertCircle } from 'lucide-react';
import './Verification.css';

const NewVerificationRequest: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        propertyDetails: {
            propertyTitle: '',
            propertySource: 'OTHER',
            bksiPropertyId: '',
            propertyType: 'RESIDENTIAL_PLOT',
            location: {
                state: 'Maharashtra',
                district: '',
                taluka: '',
                village: '',
                locality: '',
                fullAddress: '',
                pinCode: ''
            },
            landDetails: {
                surveyNumber: '',
                gatNumber: '',
                hissaNumber: '',
                ctsNumber: '',
                area: '',
                measurementUnit: 'sq ft'
            },
            ownerInfo: {
                currentOwnerName: '',
                sellerContact: ''
            },
            description: ''
        },
        searchPeriod: '15_YEARS',
        scope: [],
        pricing: {
            totalAmount: 25000,
            currency: 'INR'
        }
    });

    const handleInputChange = (section: string, field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...(prev[section as keyof typeof prev] as Record<string, unknown>),
                [field]: value
            }
        }));
    };

    const handleNestedInputChange = (section: string, subsection: string, field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...(prev[section as keyof typeof prev] as Record<string, unknown>),
                [subsection]: {
                    ...(prev[section as keyof typeof prev] as any)[subsection],
                    [field]: value
                }
            }
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            alert('Please login to continue');
            return;
        }

        setLoading(true);
        try {
            const response = await verificationService.createCase(formData, token);

            if (response.success && response.data?.case) {
                alert(`Verification request created successfully! Case ID: ${response.data.case.caseId}`);
                // There is no single-case page; send the customer to their list of requests
                navigate('/verification/cases');
            }
        } catch (error: any) {
            console.error('Create verification error:', error);
            alert(error.error || 'Failed to create verification request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="verification-request-page">
            <div className="verification-container">
                <div className="page-header">
                    <h1>Property Verification & Due Diligence</h1>
                    <p>Submit property for professional verification from any source</p>
                </div>

                <div className="steps-indicator">
                    <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
                        <div className="step-number">1</div>
                        <div className="step-label">Property Details</div>
                    </div>
                    <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
                        <div className="step-number">2</div>
                        <div className="step-label">Verification Scope</div>
                    </div>
                    <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                        <div className="step-number">3</div>
                        <div className="step-label">Review & Submit</div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="verification-form">
                    {currentStep === 1 && (
                        <div className="form-section">
                            <h2><Home size={20} /> Basic Property Information</h2>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Property Title/Name</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.propertyTitle}
                                        onChange={(e) => handleInputChange('propertyDetails', 'propertyTitle', e.target.value)}
                                        placeholder="Enter property name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Property Source <span className="required">*</span></label>
                                    <select
                                        value={formData.propertyDetails.propertySource}
                                        onChange={(e) => handleInputChange('propertyDetails', 'propertySource', e.target.value)}
                                        required
                                    >
                                        <option value="BKSI_LISTING">BKSI Listing</option>
                                        <option value="EXTERNAL_BROKER">External Broker</option>
                                        <option value="OWNER">Owner</option>
                                        <option value="DEVELOPER">Developer</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Property Type <span className="required">*</span></label>
                                    <select
                                        value={formData.propertyDetails.propertyType}
                                        onChange={(e) => handleInputChange('propertyDetails', 'propertyType', e.target.value)}
                                        required
                                    >
                                        <option value="AGRICULTURAL_LAND">Agricultural Land</option>
                                        <option value="RESIDENTIAL_PLOT">Residential Plot</option>
                                        <option value="COMMERCIAL_PROPERTY">Commercial Property</option>
                                        <option value="RESIDENTIAL_PROPERTY">Residential Property</option>
                                        <option value="INDUSTRIAL_PROPERTY">Industrial Property</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                            </div>

                            <h3><MapPin size={18} /> Location Details</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>District <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.location.district}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'location', 'district', e.target.value)}
                                        placeholder="e.g., Pune"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Taluka</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.location.taluka}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'location', 'taluka', e.target.value)}
                                        placeholder="e.g., Haveli"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Village</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.location.village}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'location', 'village', e.target.value)}
                                        placeholder="Enter village name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Pin Code</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.location.pinCode}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'location', 'pinCode', e.target.value)}
                                        placeholder="411001"
                                        maxLength={6}
                                    />
                                </div>
                            </div>

                            <div className="form-group full-width">
                                <label>Full Address</label>
                                <textarea
                                    value={formData.propertyDetails.location.fullAddress}
                                    onChange={(e) => handleNestedInputChange('propertyDetails', 'location', 'fullAddress', e.target.value)}
                                    placeholder="Enter complete property address"
                                    rows={3}
                                />
                            </div>

                            <h3><FileText size={18} /> Land & Identification Details</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Survey Number</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.landDetails.surveyNumber}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'landDetails', 'surveyNumber', e.target.value)}
                                        placeholder="Enter survey number"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Gat Number</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.landDetails.gatNumber}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'landDetails', 'gatNumber', e.target.value)}
                                        placeholder="Enter gat number"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Area / Land Measurement</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.landDetails.area}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'landDetails', 'area', e.target.value)}
                                        placeholder="e.g., 2000"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Measurement Unit</label>
                                    <select
                                        value={formData.propertyDetails.landDetails.measurementUnit}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'landDetails', 'measurementUnit', e.target.value)}
                                    >
                                        <option value="sq ft">Square Feet</option>
                                        <option value="sq meters">Square Meters</option>
                                        <option value="acres">Acres</option>
                                        <option value="hectares">Hectares</option>
                                        <option value="guntha">Guntha</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Current Owner Name (as known)</label>
                                    <input
                                        type="text"
                                        value={formData.propertyDetails.ownerInfo.currentOwnerName}
                                        onChange={(e) => handleNestedInputChange('propertyDetails', 'ownerInfo', 'currentOwnerName', e.target.value)}
                                        placeholder="Enter owner name"
                                    />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setCurrentStep(2)}
                                >
                                    Next: Verification Scope <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="form-section">
                            <h2>Verification Scope & Pricing</h2>

                            <div className="info-box">
                                <AlertCircle size={20} />
                                <div>
                                    <strong>Verification Services</strong>
                                    <p>Select the search period for historical property records verification.</p>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Search Report Period <span className="required">*</span></label>
                                <div className="radio-group">
                                    <label className="radio-option">
                                        <input
                                            type="radio"
                                            name="searchPeriod"
                                            value="15_YEARS"
                                            checked={formData.searchPeriod === '15_YEARS'}
                                            onChange={(e) => setFormData(prev => ({ ...prev, searchPeriod: e.target.value }))}
                                        />
                                        <div className="option-content">
                                            <strong>15 Years</strong>
                                            <p>Search within supported 15-year period</p>
                                            <span className="price">₹25,000</span>
                                        </div>
                                    </label>

                                    <label className="radio-option">
                                        <input
                                            type="radio"
                                            name="searchPeriod"
                                            value="20_YEARS"
                                            checked={formData.searchPeriod === '20_YEARS'}
                                            onChange={(e) => setFormData(prev => ({ ...prev, searchPeriod: e.target.value }))}
                                        />
                                        <div className="option-content">
                                            <strong>20 Years</strong>
                                            <p>Extended search period coverage</p>
                                            <span className="price">₹35,000</span>
                                        </div>
                                    </label>

                                    <label className="radio-option">
                                        <input
                                            type="radio"
                                            name="searchPeriod"
                                            value="30_YEARS"
                                            checked={formData.searchPeriod === '30_YEARS'}
                                            onChange={(e) => setFormData(prev => ({ ...prev, searchPeriod: e.target.value }))}
                                        />
                                        <div className="option-content">
                                            <strong>30 Years</strong>
                                            <p>Comprehensive historical search</p>
                                            <span className="price">₹50,000</span>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="pricing-summary">
                                <h3>Pricing Summary</h3>
                                <div className="price-row">
                                    <span>Base Verification</span>
                                    <span>₹{formData.pricing.totalAmount.toLocaleString()}</span>
                                </div>
                                <div className="price-row total">
                                    <strong>Total Amount</strong>
                                    <strong>₹{formData.pricing.totalAmount.toLocaleString()}</strong>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setCurrentStep(1)}
                                >
                                    Back
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setCurrentStep(3)}
                                >
                                    Next: Review & Submit <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="form-section">
                            <h2>Review & Submit Request</h2>

                            <div className="review-section">
                                <h3>Property Details</h3>
                                <div className="review-grid">
                                    <div><strong>Type:</strong> {formData.propertyDetails.propertyType.replace(/_/g, ' ')}</div>
                                    <div><strong>Source:</strong> {formData.propertyDetails.propertySource.replace(/_/g, ' ')}</div>
                                    <div><strong>District:</strong> {formData.propertyDetails.location.district}</div>
                                    <div><strong>Verification Period:</strong> {formData.searchPeriod.replace(/_/g, ' ')}</div>
                                </div>
                            </div>

                            <div className="review-section">
                                <h3>Total Amount</h3>
                                <div className="total-amount">₹{formData.pricing.totalAmount.toLocaleString()}</div>
                            </div>

                            <div className="info-box warning">
                                <AlertCircle size={20} />
                                <div>
                                    <strong>Important Note</strong>
                                    <p>This verification report is based on the documents and sources reviewed as specified in the scope section. The findings are accurate to the best of our knowledge based on available records. This report does not constitute a guarantee of title.</p>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setCurrentStep(2)}
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Submitting...' : 'Submit Verification Request'}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default NewVerificationRequest;
