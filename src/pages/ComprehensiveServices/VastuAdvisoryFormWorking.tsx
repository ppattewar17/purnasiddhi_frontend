import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { vastuAdvisoryService } from '../../services/vastuAdvisoryService';
import './ServiceForm.css';

const VastuAdvisoryFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        customerFullName: '',
        contactNumber: '',
        email: '',
        alternateNumber: '',
        serviceTypes: [] as string[],

        // Vastu Consultation
        vastuRequired: false,
        vastuConsultationType: 'RESIDENTIAL',
        vastuPropertyStatus: 'PLANNING_STAGE',
        vastuConcerns: '',
        previousConsultation: false,

        // Property Details
        hasProperty: false,
        propertyType: 'PLOT',
        propertyLocation: '',
        plotSize: '',
        facing: 'NORTH',
        constructedArea: '',
        numberOfFloors: '',

        // Market Analysis
        marketAnalysisRequired: false,
        analysisType: 'CURRENT_MARKET_RATE',
        targetLocations: '',
        marketPropertyType: 'RESIDENTIAL',
        marketPurpose: 'BUYING',

        // Investment Advisory
        investmentAdvisoryRequired: false,
        investmentBudget: '',
        investmentHorizon: '',
        riskAppetite: 'MEDIUM',
        preferredPropertyTypes: [] as string[],
        investmentLocations: '',
        expectedReturns: '',

        // Construction Guidance
        constructionGuidanceRequired: false,
        constructionType: 'NEW_CONSTRUCTION',
        projectSize: '',
        constructionBudget: '',
        constructionTimeline: '',
        constructionRequirements: '',

        // Location Recommendation
        locationRecommendationRequired: false,
        locationPurpose: 'RESIDENCE',
        locationBudget: '',
        preferredDistricts: '',
        essentialAmenities: [] as string[],
        distanceFromCity: '',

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
            if (name === 'serviceTypes' || name === 'preferredPropertyTypes' || name === 'essentialAmenities') {
                const arrayValue = value;
                setFormData(prev => ({
                    ...prev,
                    [name]: checked
                        ? [...(prev[name] as string[]), arrayValue]
                        : (prev[name] as string[]).filter(item => item !== arrayValue)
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
                serviceType: formData.serviceTypes
            };

            if (formData.vastuRequired) {
                requestData.vastuConsultation = {
                    required: true,
                    consultationType: formData.vastuConsultationType,
                    propertyStatus: formData.vastuPropertyStatus,
                    specificConcerns: formData.vastuConcerns.split(',').map(c => c.trim()),
                    previousConsultation: formData.previousConsultation
                };
            }

            if (formData.hasProperty) {
                requestData.propertyDetails = {
                    hasProperty: true,
                    propertyType: formData.propertyType,
                    location: formData.propertyLocation,
                    plotSize: formData.plotSize,
                    facing: formData.facing,
                    constructedArea: formData.constructedArea,
                    numberOfFloors: formData.numberOfFloors ? parseInt(formData.numberOfFloors) : undefined
                };
            }

            if (formData.marketAnalysisRequired) {
                requestData.marketAnalysis = {
                    required: true,
                    analysisType: formData.analysisType,
                    targetLocations: formData.targetLocations.split(',').map(l => l.trim()),
                    propertyType: formData.marketPropertyType,
                    purpose: formData.marketPurpose
                };
            }

            if (formData.investmentAdvisoryRequired) {
                requestData.investmentAdvisory = {
                    required: true,
                    investmentBudget: formData.investmentBudget ? parseInt(formData.investmentBudget) : undefined,
                    investmentHorizon: formData.investmentHorizon,
                    riskAppetite: formData.riskAppetite,
                    preferredPropertyType: formData.preferredPropertyTypes,
                    preferredLocations: formData.investmentLocations.split(',').map(l => l.trim()),
                    expectedReturns: formData.expectedReturns
                };
            }

            if (formData.constructionGuidanceRequired) {
                requestData.constructionGuidance = {
                    required: true,
                    constructionType: formData.constructionType,
                    projectSize: formData.projectSize,
                    budget: formData.constructionBudget ? parseInt(formData.constructionBudget) : undefined,
                    timeline: formData.constructionTimeline,
                    specificRequirements: formData.constructionRequirements
                };
            }

            if (formData.locationRecommendationRequired) {
                requestData.locationRecommendation = {
                    required: true,
                    purpose: formData.locationPurpose,
                    budget: formData.locationBudget ? parseInt(formData.locationBudget) : undefined,
                    preferredDistricts: formData.preferredDistricts.split(',').map(d => d.trim()),
                    essentialAmenities: formData.essentialAmenities,
                    distanceFromCity: formData.distanceFromCity
                };
            }

            requestData.additionalRequirements = formData.additionalRequirements;

            await vastuAdvisoryService.createVastuAdvisory(requestData, token);
            alert('Vastu & Advisory request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            console.error('Submission error:', err);
            setError(err.error || 'Failed to submit Vastu advisory request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>🧭 Vastu & Advisory Services</h1>
                <p>Vastu consultation and comprehensive property advisory</p>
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
                        <h3>Services Required</h3>
                        <div className="checkbox-group">
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="VASTU_CONSULTATION" checked={formData.serviceTypes.includes('VASTU_CONSULTATION')} onChange={handleChange} />
                                <span>Vastu Consultation</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="MARKET_ANALYSIS" checked={formData.serviceTypes.includes('MARKET_ANALYSIS')} onChange={handleChange} />
                                <span>Market Analysis</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="PROPERTY_ANALYSIS" checked={formData.serviceTypes.includes('PROPERTY_ANALYSIS')} onChange={handleChange} />
                                <span>Property Analysis</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="INVESTMENT_ADVISORY" checked={formData.serviceTypes.includes('INVESTMENT_ADVISORY')} onChange={handleChange} />
                                <span>Investment Advisory</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="CONSTRUCTION_GUIDANCE" checked={formData.serviceTypes.includes('CONSTRUCTION_GUIDANCE')} onChange={handleChange} />
                                <span>Construction Guidance</span>
                            </label>
                            <label className="checkbox-field">
                                <input type="checkbox" name="serviceTypes" value="LOCATION_RECOMMENDATION" checked={formData.serviceTypes.includes('LOCATION_RECOMMENDATION')} onChange={handleChange} />
                                <span>Location Recommendation</span>
                            </label>
                        </div>
                    </div>

                    {/* Vastu Consultation Section */}
                    <div className="form-section">
                        <h3>Vastu Consultation</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="vastuRequired" checked={formData.vastuRequired} onChange={handleChange} />
                                    <span>Vastu consultation required</span>
                                </label>
                            </div>
                            {formData.vastuRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Consultation Type</label>
                                        <select name="vastuConsultationType" value={formData.vastuConsultationType} onChange={handleChange}>
                                            <option value="RESIDENTIAL">Residential</option>
                                            <option value="COMMERCIAL">Commercial</option>
                                            <option value="INDUSTRIAL">Industrial</option>
                                            <option value="AGRICULTURAL">Agricultural</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Property Status</label>
                                        <select name="vastuPropertyStatus" value={formData.vastuPropertyStatus} onChange={handleChange}>
                                            <option value="EXISTING">Existing</option>
                                            <option value="UNDER_CONSTRUCTION">Under Construction</option>
                                            <option value="PLANNING_STAGE">Planning Stage</option>
                                        </select>
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Specific Concerns</label>
                                        <input type="text" name="vastuConcerns" value={formData.vastuConcerns} onChange={handleChange} placeholder="e.g., Main entrance, Kitchen placement (comma-separated)" />
                                    </div>
                                    <div className="form-field">
                                        <label className="checkbox-field">
                                            <input type="checkbox" name="previousConsultation" checked={formData.previousConsultation} onChange={handleChange} />
                                            <span>Had previous Vastu consultation</span>
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Property Details */}
                    <div className="form-section">
                        <h3>Property Details (Optional)</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="hasProperty" checked={formData.hasProperty} onChange={handleChange} />
                                    <span>I have a property</span>
                                </label>
                            </div>
                            {formData.hasProperty && (
                                <>
                                    <div className="form-field">
                                        <label>Property Type</label>
                                        <select name="propertyType" value={formData.propertyType} onChange={handleChange}>
                                            <option value="PLOT">Plot</option>
                                            <option value="HOUSE">House</option>
                                            <option value="FLAT">Flat</option>
                                            <option value="COMMERCIAL">Commercial</option>
                                            <option value="FARM">Farm</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Location</label>
                                        <input type="text" name="propertyLocation" value={formData.propertyLocation} onChange={handleChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Plot Size</label>
                                        <input type="text" name="plotSize" value={formData.plotSize} onChange={handleChange} placeholder="e.g., 2000 sq ft" />
                                    </div>
                                    <div className="form-field">
                                        <label>Facing Direction</label>
                                        <select name="facing" value={formData.facing} onChange={handleChange}>
                                            <option value="NORTH">North</option>
                                            <option value="SOUTH">South</option>
                                            <option value="EAST">East</option>
                                            <option value="WEST">West</option>
                                            <option value="NORTH_EAST">North East</option>
                                            <option value="NORTH_WEST">North West</option>
                                            <option value="SOUTH_EAST">South East</option>
                                            <option value="SOUTH_WEST">South West</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Constructed Area</label>
                                        <input type="text" name="constructedArea" value={formData.constructedArea} onChange={handleChange} placeholder="e.g., 1500 sq ft" />
                                    </div>
                                    <div className="form-field">
                                        <label>Number of Floors</label>
                                        <input type="number" name="numberOfFloors" value={formData.numberOfFloors} onChange={handleChange} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Market Analysis */}
                    <div className="form-section">
                        <h3>Market Analysis</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="marketAnalysisRequired" checked={formData.marketAnalysisRequired} onChange={handleChange} />
                                    <span>Market analysis required</span>
                                </label>
                            </div>
                            {formData.marketAnalysisRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Analysis Type</label>
                                        <select name="analysisType" value={formData.analysisType} onChange={handleChange}>
                                            <option value="CURRENT_MARKET_RATE">Current Market Rate</option>
                                            <option value="TREND_ANALYSIS">Trend Analysis</option>
                                            <option value="FUTURE_PROJECTION">Future Projection</option>
                                            <option value="COMPARATIVE_ANALYSIS">Comparative Analysis</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Target Locations</label>
                                        <input type="text" name="targetLocations" value={formData.targetLocations} onChange={handleChange} placeholder="e.g., Pune, Mumbai (comma-separated)" />
                                    </div>
                                    <div className="form-field">
                                        <label>Property Type</label>
                                        <select name="marketPropertyType" value={formData.marketPropertyType} onChange={handleChange}>
                                            <option value="RESIDENTIAL">Residential</option>
                                            <option value="COMMERCIAL">Commercial</option>
                                            <option value="AGRICULTURAL">Agricultural</option>
                                            <option value="INDUSTRIAL">Industrial</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Purpose</label>
                                        <select name="marketPurpose" value={formData.marketPurpose} onChange={handleChange}>
                                            <option value="BUYING">Buying</option>
                                            <option value="SELLING">Selling</option>
                                            <option value="INVESTMENT">Investment</option>
                                            <option value="DEVELOPMENT">Development</option>
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Investment Advisory */}
                    <div className="form-section">
                        <h3>Investment Advisory</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="investmentAdvisoryRequired" checked={formData.investmentAdvisoryRequired} onChange={handleChange} />
                                    <span>Investment advisory required</span>
                                </label>
                            </div>
                            {formData.investmentAdvisoryRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Investment Budget</label>
                                        <input type="number" name="investmentBudget" value={formData.investmentBudget} onChange={handleChange} placeholder="₹10,00,000" />
                                    </div>
                                    <div className="form-field">
                                        <label>Investment Horizon</label>
                                        <input type="text" name="investmentHorizon" value={formData.investmentHorizon} onChange={handleChange} placeholder="e.g., 2-3 years" />
                                    </div>
                                    <div className="form-field">
                                        <label>Risk Appetite</label>
                                        <select name="riskAppetite" value={formData.riskAppetite} onChange={handleChange}>
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Expected Returns</label>
                                        <input type="text" name="expectedReturns" value={formData.expectedReturns} onChange={handleChange} placeholder="e.g., 15-20% annually" />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Preferred Locations</label>
                                        <input type="text" name="investmentLocations" value={formData.investmentLocations} onChange={handleChange} placeholder="comma-separated" />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Preferred Property Types</label>
                                        <div className="checkbox-group">
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="preferredPropertyTypes" value="RESIDENTIAL" checked={formData.preferredPropertyTypes.includes('RESIDENTIAL')} onChange={handleChange} />
                                                <span>Residential</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="preferredPropertyTypes" value="COMMERCIAL" checked={formData.preferredPropertyTypes.includes('COMMERCIAL')} onChange={handleChange} />
                                                <span>Commercial</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="preferredPropertyTypes" value="AGRICULTURAL" checked={formData.preferredPropertyTypes.includes('AGRICULTURAL')} onChange={handleChange} />
                                                <span>Agricultural</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="preferredPropertyTypes" value="INDUSTRIAL" checked={formData.preferredPropertyTypes.includes('INDUSTRIAL')} onChange={handleChange} />
                                                <span>Industrial</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="preferredPropertyTypes" value="MIXED_USE" checked={formData.preferredPropertyTypes.includes('MIXED_USE')} onChange={handleChange} />
                                                <span>Mixed Use</span>
                                            </label>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Construction Guidance */}
                    <div className="form-section">
                        <h3>Construction Guidance</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="constructionGuidanceRequired" checked={formData.constructionGuidanceRequired} onChange={handleChange} />
                                    <span>Construction guidance required</span>
                                </label>
                            </div>
                            {formData.constructionGuidanceRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Construction Type</label>
                                        <select name="constructionType" value={formData.constructionType} onChange={handleChange}>
                                            <option value="NEW_CONSTRUCTION">New Construction</option>
                                            <option value="RENOVATION">Renovation</option>
                                            <option value="EXTENSION">Extension</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Project Size</label>
                                        <input type="text" name="projectSize" value={formData.projectSize} onChange={handleChange} placeholder="e.g., 2500 sq ft" />
                                    </div>
                                    <div className="form-field">
                                        <label>Budget</label>
                                        <input type="number" name="constructionBudget" value={formData.constructionBudget} onChange={handleChange} placeholder="₹50,00,000" />
                                    </div>
                                    <div className="form-field">
                                        <label>Timeline</label>
                                        <input type="text" name="constructionTimeline" value={formData.constructionTimeline} onChange={handleChange} placeholder="e.g., 12-18 months" />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Specific Requirements</label>
                                        <textarea name="constructionRequirements" value={formData.constructionRequirements} onChange={handleChange} rows={3} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Location Recommendation */}
                    <div className="form-section">
                        <h3>Location Recommendation</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="locationRecommendationRequired" checked={formData.locationRecommendationRequired} onChange={handleChange} />
                                    <span>Location recommendation required</span>
                                </label>
                            </div>
                            {formData.locationRecommendationRequired && (
                                <>
                                    <div className="form-field">
                                        <label>Purpose</label>
                                        <select name="locationPurpose" value={formData.locationPurpose} onChange={handleChange}>
                                            <option value="RESIDENCE">Residence</option>
                                            <option value="BUSINESS">Business</option>
                                            <option value="INVESTMENT">Investment</option>
                                            <option value="AGRICULTURE">Agriculture</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label>Budget</label>
                                        <input type="number" name="locationBudget" value={formData.locationBudget} onChange={handleChange} placeholder="₹30,00,000" />
                                    </div>
                                    <div className="form-field">
                                        <label>Preferred Districts</label>
                                        <input type="text" name="preferredDistricts" value={formData.preferredDistricts} onChange={handleChange} placeholder="comma-separated" />
                                    </div>
                                    <div className="form-field">
                                        <label>Distance from City</label>
                                        <input type="text" name="distanceFromCity" value={formData.distanceFromCity} onChange={handleChange} placeholder="e.g., Within 15 km" />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Essential Amenities</label>
                                        <div className="checkbox-group">
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="essentialAmenities" value="SCHOOLS" checked={formData.essentialAmenities.includes('SCHOOLS')} onChange={handleChange} />
                                                <span>Schools</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="essentialAmenities" value="HOSPITALS" checked={formData.essentialAmenities.includes('HOSPITALS')} onChange={handleChange} />
                                                <span>Hospitals</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="essentialAmenities" value="TRANSPORT" checked={formData.essentialAmenities.includes('TRANSPORT')} onChange={handleChange} />
                                                <span>Public Transport</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="essentialAmenities" value="MARKETS" checked={formData.essentialAmenities.includes('MARKETS')} onChange={handleChange} />
                                                <span>Markets</span>
                                            </label>
                                            <label className="checkbox-field">
                                                <input type="checkbox" name="essentialAmenities" value="ROADS" checked={formData.essentialAmenities.includes('ROADS')} onChange={handleChange} />
                                                <span>Good Roads</span>
                                            </label>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Additional Requirements</h3>
                        <div className="form-field full-width">
                            <textarea name="additionalRequirements" value={formData.additionalRequirements} onChange={handleChange} rows={4} placeholder="Any specific requirements or questions..." />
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

export default VastuAdvisoryFormWorking;
