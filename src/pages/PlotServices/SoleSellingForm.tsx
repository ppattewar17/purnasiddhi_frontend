import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { plotServicesService, SoleSellingData } from '../../services/plotServicesService';
import { MapPin, IndianRupee, FileCheck, Clock, ArrowLeft } from 'lucide-react';
import './PlotServicesPage.css';

const SoleSellingForm: React.FC = () => {
    const navigate = useNavigate();
    const { token, isAuthenticated, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formData, setFormData] = useState<SoleSellingData>(() =>
        getInitialFormDataWithUser<SoleSellingData>(user, {
            location: '',
            village: '',
            taluka: '',
            district: '',
            gatNumber: '',
            plotSize: '',
            expectedPrice: '',
            propertyType: '',
            roadAccess: '',
            propertyDescription: '',
            has712: false,
            has8A: false,
            hasFerfar: false,
            otherDocuments: '',
            sellingTimeline: '',
            additionalInfo: ''
        })
    );

    const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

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
        if (!formData.location.trim()) newErrors.location = 'Location is required';
        if (!formData.village.trim()) newErrors.village = 'Village is required';
        if (!formData.taluka.trim()) newErrors.taluka = 'Taluka is required';
        if (!formData.district.trim()) newErrors.district = 'District is required';
        if (!formData.plotSize.trim()) newErrors.plotSize = 'Plot size is required';
        if (!formData.expectedPrice.trim()) newErrors.expectedPrice = 'Expected price is required';
        if (!formData.propertyType.trim()) newErrors.propertyType = 'Property type is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated) {
            alert('Please log in to submit a request');
            navigate('/signin', { state: { returnTo: '/plot-services/sole-selling', formData } });
            return;
        }

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await plotServicesService.submitSoleSelling(formData, token!);

            if (response.success) {
                navigate('/plot-services/success', {
                    state: {
                        caseId: response.data?.case.caseId,
                        service: 'Sole Selling Rights'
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
                    <h1>Sole Selling Rights</h1>
                    <p>Grant us exclusive rights to sell your property for maximum reach and priority marketing</p>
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

                    {/* Property Location */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <MapPin size={20} />
                            Property Location
                        </h3>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label htmlFor="location">Location / Address *</label>
                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Full address of the property"
                                    className={errors.location ? 'error' : ''}
                                />
                                {errors.location && <span className="error-message">{errors.location}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="village">Village *</label>
                                <input
                                    type="text"
                                    id="village"
                                    name="village"
                                    value={formData.village}
                                    onChange={handleChange}
                                    className={errors.village ? 'error' : ''}
                                />
                                {errors.village && <span className="error-message">{errors.village}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="taluka">Taluka *</label>
                                <input
                                    type="text"
                                    id="taluka"
                                    name="taluka"
                                    value={formData.taluka}
                                    onChange={handleChange}
                                    className={errors.taluka ? 'error' : ''}
                                />
                                {errors.taluka && <span className="error-message">{errors.taluka}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="district">District *</label>
                                <input
                                    type="text"
                                    id="district"
                                    name="district"
                                    value={formData.district}
                                    onChange={handleChange}
                                    className={errors.district ? 'error' : ''}
                                />
                                {errors.district && <span className="error-message">{errors.district}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="gatNumber">Gat Number</label>
                                <input
                                    type="text"
                                    id="gatNumber"
                                    name="gatNumber"
                                    value={formData.gatNumber}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Property Details */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <IndianRupee size={20} />
                            Property Details
                        </h3>
                        <div className="form-grid">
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
                                <label htmlFor="expectedPrice">Expected Price (₹) *</label>
                                <input
                                    type="number"
                                    id="expectedPrice"
                                    name="expectedPrice"
                                    value={formData.expectedPrice}
                                    onChange={handleChange}
                                    placeholder="e.g., 5000000"
                                    className={errors.expectedPrice ? 'error' : ''}
                                />
                                {errors.expectedPrice && <span className="error-message">{errors.expectedPrice}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="propertyType">Property Type *</label>
                                <select
                                    id="propertyType"
                                    name="propertyType"
                                    value={formData.propertyType}
                                    onChange={handleChange}
                                    className={errors.propertyType ? 'error' : ''}
                                >
                                    <option value="">Select Property Type</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Agricultural">Agricultural</option>
                                    <option value="Industrial">Industrial</option>
                                </select>
                                {errors.propertyType && <span className="error-message">{errors.propertyType}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="roadAccess">Road Access</label>
                                <input
                                    type="text"
                                    id="roadAccess"
                                    name="roadAccess"
                                    value={formData.roadAccess}
                                    onChange={handleChange}
                                    placeholder="e.g., 30 feet road"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="propertyDescription">Property Description</label>
                                <textarea
                                    id="propertyDescription"
                                    name="propertyDescription"
                                    value={formData.propertyDescription}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Describe your property, its features, nearby amenities, etc."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Document Availability */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <FileCheck size={20} />
                            Document Availability
                        </h3>
                        <div className="form-grid">
                            <div className="form-group checkbox-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="has712"
                                        checked={formData.has712}
                                        onChange={handleChange}
                                    />
                                    <span>7/12 Extract Available</span>
                                </label>
                            </div>

                            <div className="form-group checkbox-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="has8A"
                                        checked={formData.has8A}
                                        onChange={handleChange}
                                    />
                                    <span>8A Extract Available</span>
                                </label>
                            </div>

                            <div className="form-group checkbox-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="hasFerfar"
                                        checked={formData.hasFerfar}
                                        onChange={handleChange}
                                    />
                                    <span>Ferfar Available</span>
                                </label>
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="otherDocuments">Other Documents</label>
                                <textarea
                                    id="otherDocuments"
                                    name="otherDocuments"
                                    value={formData.otherDocuments}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="List any other documents you have..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sole Selling Specific */}
                    <div className="form-section">
                        <h3 className="section-title">
                            <Clock size={20} />
                            Selling Timeline & Agreement
                        </h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="sellingTimeline">Expected Selling Timeline</label>
                                <select
                                    id="sellingTimeline"
                                    name="sellingTimeline"
                                    value={formData.sellingTimeline}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Timeline</option>
                                    <option value="Immediate">Immediate (Within 1 month)</option>
                                    <option value="1-3 Months">1-3 Months</option>
                                    <option value="3-6 Months">3-6 Months</option>
                                    <option value="6-12 Months">6-12 Months</option>
                                    <option value="Flexible">Flexible</option>
                                </select>
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="additionalInfo">Additional Information</label>
                                <textarea
                                    id="additionalInfo"
                                    name="additionalInfo"
                                    value={formData.additionalInfo}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any additional information about why you want sole selling rights, special terms, or other requirements..."
                                />
                            </div>
                        </div>

                        <div className="info-box">
                            <strong>About Sole Selling Rights:</strong>
                            <p>By granting us sole selling rights, we will provide:</p>
                            <ul>
                                <li>Priority marketing and promotion</li>
                                <li>Dedicated agent assigned to your property</li>
                                <li>Professional photography and listing</li>
                                <li>Maximum exposure through our network</li>
                                <li>Regular updates and feedback</li>
                            </ul>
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

export default SoleSellingForm;
