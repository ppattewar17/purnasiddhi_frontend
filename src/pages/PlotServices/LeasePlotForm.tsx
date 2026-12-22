import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { plotServicesService, LeasePlotData } from '../../services/plotServicesService';
import { MapPin, IndianRupee, Calendar, FileText, ArrowLeft } from 'lucide-react';
import './PlotServicesPage.css';

const LeasePlotForm: React.FC = () => {
    const navigate = useNavigate();
    const { token, isAuthenticated, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formData, setFormData] = useState<LeasePlotData>(() =>
        getInitialFormDataWithUser<LeasePlotData>(user, {
            preferredLocation: '',
            plotSize: '',
            leaseAmount: '',
            leaseDuration: '',
            purpose: '',
            startDate: '',
            roadRequirement: '',
            additionalRequirements: ''
        })
    );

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
        if (!formData.plotSize.trim()) newErrors.plotSize = 'Plot size is required';
        if (!formData.leaseAmount.trim()) newErrors.leaseAmount = 'Lease amount is required';
        if (!formData.leaseDuration.trim()) newErrors.leaseDuration = 'Lease duration is required';
        if (!formData.purpose.trim()) newErrors.purpose = 'Purpose is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated) {
            alert('Please log in to submit a request');
            navigate('/signin', { state: { returnTo: '/plot-services/lease', formData } });
            return;
        }

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await plotServicesService.submitLeasePlot(formData, token!);

            if (response.success) {
                navigate('/plot-services/success', {
                    state: {
                        caseId: response.data?.case.caseId,
                        service: 'Lease Plot'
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
                    <h1>Lease Plot</h1>
                    <p>Find the perfect plot for lease to suit your needs</p>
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
                                    <option value="Warehouse">Warehouse</option>
                                    <option value="Event Space">Event Space</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.purpose && <span className="error-message">{errors.purpose}</span>}
                            </div>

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
                        </div>
                    </div>

                    {/* Lease Details */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <IndianRupee size={20} />
                            Lease Details
                        </h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="leaseAmount">Lease Amount (₹/month or ₹/year) *</label>
                                <input
                                    type="number"
                                    id="leaseAmount"
                                    name="leaseAmount"
                                    value={formData.leaseAmount}
                                    onChange={handleChange}
                                    placeholder="e.g., 50000"
                                    className={errors.leaseAmount ? 'error' : ''}
                                />
                                {errors.leaseAmount && <span className="error-message">{errors.leaseAmount}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="leaseDuration">Lease Duration *</label>
                                <select
                                    id="leaseDuration"
                                    name="leaseDuration"
                                    value={formData.leaseDuration}
                                    onChange={handleChange}
                                    className={errors.leaseDuration ? 'error' : ''}
                                >
                                    <option value="">Select Duration</option>
                                    <option value="3 Months">3 Months</option>
                                    <option value="6 Months">6 Months</option>
                                    <option value="1 Year">1 Year</option>
                                    <option value="2 Years">2 Years</option>
                                    <option value="3 Years">3 Years</option>
                                    <option value="5 Years">5 Years</option>
                                    <option value="10 Years">10 Years</option>
                                    <option value="Custom">Custom</option>
                                </select>
                                {errors.leaseDuration && <span className="error-message">{errors.leaseDuration}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="startDate">
                                    <Calendar size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                    Preferred Start Date
                                </label>
                                <input
                                    type="date"
                                    id="startDate"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                />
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
                            <div className="form-group full-width">
                                <label htmlFor="additionalRequirements">Additional Requirements</label>
                                <textarea
                                    id="additionalRequirements"
                                    name="additionalRequirements"
                                    value={formData.additionalRequirements}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any other specific requirements or preferences for the lease..."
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

export default LeasePlotForm;
