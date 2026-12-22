import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { plotServicesService, BuyPlotData } from '../../services/plotServicesService';
import { MapPin, IndianRupee, Square, FileText, ArrowLeft } from 'lucide-react';
import './PlotServicesPage.css';

const BuyPlotForm: React.FC = () => {
    const navigate = useNavigate();
    const { token, isAuthenticated, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [useCustomArea, setUseCustomArea] = useState(false);

    // Pune area names
    const puneAreas = [
        'Kothrud',
        'Hinjewadi',
        'Wakad',
        'Pimple Saudagar',
        'Baner',
        'Aundh',
        'Viman Nagar',
        'Koregaon Park',
        'Kalyani Nagar',
        'Hadapsar',
        'Kharadi',
        'Wagholi',
        'Pune Station',
        'Shivajinagar',
        'Deccan',
        'Camp',
        'Pimpri',
        'Chinchwad',
        'Nigdi',
        'Akurdi',
        'Bhosari',
        'Chakan',
        'Talegaon',
        'Lonavala',
        'Pashan',
        'Bavdhan',
        'Sus',
        'Warje',
        'Karve Nagar',
        'Dhayari',
        'Sinhagad Road',
        'Katraj',
        'Kondhwa',
        'Undri',
        'Manjri',
        'Fursungi',
        'Magarpatta',
        'Wanowrie',
        'Salisbury Park',
        'Yerawada',
        'Dhanori',
        'Lohegaon',
        'Vadgaon Sheri',
        'Nagar Road',
        'Pimpri Station',
        'Kasarwadi',
        'Sangvi',
        'Rahatani',
        'Thergaon',
        'Moshi',
        'Alandi',
        'Dehu Road',
        'Talegaon Dabhade',
        'Pirangut',
        'Mulshi',
        'Lavasa',
        'Balewadi',
        'Vishal Nagar',
        'Paud Road',
        'Khadakwasla',
        'Bibwewadi',
        'Dhankawadi',
        'Narhe',
        'Ambegaon',
        'Pune University',
        'Model Colony',
        'Shaniwar Peth',
        'Sadashiv Peth',
        'Narayan Peth',
        'Kasba Peth',
        'Rasta Peth',
        'Gultekdi',
        'Sahakarnagar',
        'Kothrud Depot',
        'Market Yard',
        'Swargate',
        'Bharati Vidyapeeth',
        'Dhankawadi',
        'Balaji Nagar',
        'Nanded',
        'Tingre Nagar',
        'NIBM',
        'Mohammed Wadi',
        'Maan',
        'Phursungi',
        'Sopan Baug',
        'Vadgaon Budruk'
    ].sort();

    const [formData, setFormData] = useState<BuyPlotData>(() =>
        getInitialFormDataWithUser<BuyPlotData>(user, {
            preferredLocation: '',
            preferredArea: '',
            budgetFrom: '',
            budgetTo: '',
            plotSize: '',
            purpose: '',
            roadRequirement: '',
            additionalRequirements: '',
            preferredGatNumber: '',
            preferredVillage: '',
            preferredTaluka: '',
            preferredDistrict: ''
        })
    );

    // Use auto-fill hook
    const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
        else if (!/^[0-9]{10}$/.test(formData.phoneNumber)) newErrors.phoneNumber = 'Phone number must be 10 digits';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
        if (!formData.preferredLocation.trim()) newErrors.preferredLocation = 'Preferred location is required';
        if (!formData.budgetFrom.trim()) newErrors.budgetFrom = 'Minimum budget is required';
        if (!formData.budgetTo.trim()) newErrors.budgetTo = 'Maximum budget is required';
        if (!formData.plotSize.trim()) newErrors.plotSize = 'Plot size is required';
        if (!formData.purpose.trim()) newErrors.purpose = 'Purpose is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated) {
            alert('Please log in to submit a request');
            navigate('/signin', { state: { returnTo: '/plot-services/buy', formData } });
            return;
        }

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await plotServicesService.submitBuyPlot(formData, token!);

            if (response.success) {
                navigate('/plot-services/success', {
                    state: {
                        caseId: response.data?.case.caseId,
                        service: 'Buy Plot'
                    }
                });
            }
        } catch (error: any) {
            console.error('Submission error:', error);

            if (error.errors && Array.isArray(error.errors)) {
                const fieldErrors: Record<string, string> = {};
                error.errors.forEach((err: any) => {
                    fieldErrors[err.field] = err.message;
                });
                setErrors(fieldErrors);
            } else {
                alert(error.error || 'Failed to submit request. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="plot-services-page">
            <div className="plot-services-container">
                <button
                    className="back-button"
                    onClick={() => navigate('/plot-services')}
                >
                    <ArrowLeft size={20} />
                    Back to Services
                </button>

                <div className="service-form-header">
                    <h1>Buy Plot</h1>
                    <p>Fill in your requirements and we'll help you find the perfect plot</p>
                </div>

                <form onSubmit={handleSubmit} className="service-form">
                    {/* Contact Information */}
                    <div className="form-section">
                        <h3 className="section-title">Contact Information</h3>
                        {hasAutoFill && (
                            <div className="auto-fill-notice">
                                ℹ️ Your contact details have been auto-filled from your profile
                            </div>
                        )}
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="fullName">Full Name *</label>
                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className={errors.fullName ? 'error' : ''}
                                    {...autoFillProps}
                                />
                                {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="phoneNumber">Phone Number *</label>
                                <input
                                    type="tel"
                                    id="phoneNumber"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    placeholder="10 digit mobile number"
                                    className={errors.phoneNumber ? 'error' : ''}
                                    {...autoFillProps}
                                />
                                {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="email">Email Address *</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={errors.email ? 'error' : ''}
                                    {...autoFillProps}
                                />
                                {errors.email && <span className="error-message">{errors.email}</span>}
                            </div>
                        </div>
                    </div>

                    {/* Location Preferences */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <MapPin size={20} />
                            Location Preferences
                        </h3>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label htmlFor="preferredLocation">Preferred Location *</label>
                                <input
                                    type="text"
                                    id="preferredLocation"
                                    name="preferredLocation"
                                    value={formData.preferredLocation}
                                    onChange={handleChange}
                                    placeholder="e.g., Pune, Mumbai"
                                    className={errors.preferredLocation ? 'error' : ''}
                                />
                                {errors.preferredLocation && <span className="error-message">{errors.preferredLocation}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredArea">Preferred Area</label>
                                <input
                                    type="text"
                                    id="preferredArea"
                                    name="preferredArea"
                                    value={formData.preferredArea}
                                    onChange={handleChange}
                                    placeholder="Specific area/locality"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredVillage">Preferred Village</label>
                                <input
                                    type="text"
                                    id="preferredVillage"
                                    name="preferredVillage"
                                    value={formData.preferredVillage}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredTaluka">Preferred Taluka</label>
                                <input
                                    type="text"
                                    id="preferredTaluka"
                                    name="preferredTaluka"
                                    value={formData.preferredTaluka}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredDistrict">Preferred District</label>
                                <input
                                    type="text"
                                    id="preferredDistrict"
                                    name="preferredDistrict"
                                    value={formData.preferredDistrict}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredGatNumber">Preferred Gat Number</label>
                                <input
                                    type="text"
                                    id="preferredGatNumber"
                                    name="preferredGatNumber"
                                    value={formData.preferredGatNumber}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Budget and Size */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <IndianRupee size={20} />
                            Budget and Size Requirements
                        </h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="budgetFrom">Minimum Budget (₹) *</label>
                                <input
                                    type="number"
                                    id="budgetFrom"
                                    name="budgetFrom"
                                    value={formData.budgetFrom}
                                    onChange={handleChange}
                                    placeholder="e.g., 1000000"
                                    className={errors.budgetFrom ? 'error' : ''}
                                />
                                {errors.budgetFrom && <span className="error-message">{errors.budgetFrom}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="budgetTo">Maximum Budget (₹) *</label>
                                <input
                                    type="number"
                                    id="budgetTo"
                                    name="budgetTo"
                                    value={formData.budgetTo}
                                    onChange={handleChange}
                                    placeholder="e.g., 5000000"
                                    className={errors.budgetTo ? 'error' : ''}
                                />
                                {errors.budgetTo && <span className="error-message">{errors.budgetTo}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="plotSize">Plot Size (sq. ft. / acres) *</label>
                                <input
                                    type="text"
                                    id="plotSize"
                                    name="plotSize"
                                    value={formData.plotSize}
                                    onChange={handleChange}
                                    placeholder="e.g., 2000 sq.ft or 1 acre"
                                    className={errors.plotSize ? 'error' : ''}
                                />
                                {errors.plotSize && <span className="error-message">{errors.plotSize}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="purpose">Purpose *</label>
                                <select
                                    id="purpose"
                                    name="purpose"
                                    value={formData.purpose}
                                    onChange={handleChange}
                                    className={errors.purpose ? 'error' : ''}
                                >
                                    <option value="">Select Purpose</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Agricultural">Agricultural</option>
                                    <option value="Industrial">Industrial</option>
                                    <option value="Investment">Investment</option>
                                </select>
                                {errors.purpose && <span className="error-message">{errors.purpose}</span>}
                            </div>
                        </div>
                    </div>

                    {/* Additional Requirements */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <FileText size={20} />
                            Additional Requirements
                        </h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="roadRequirement">Road Requirement</label>
                                <input
                                    type="text"
                                    id="roadRequirement"
                                    name="roadRequirement"
                                    value={formData.roadRequirement}
                                    onChange={handleChange}
                                    placeholder="e.g., 30 feet road access"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="additionalRequirements">Additional Requirements</label>
                                <textarea
                                    id="additionalRequirements"
                                    name="additionalRequirements"
                                    value={formData.additionalRequirements}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any other specific requirements or preferences..."
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BuyPlotForm;
