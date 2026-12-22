import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { createResaleFlatPurchaseRequest } from '../../services/flatServicesService';
import { Home, MapPin, DollarSign, CheckCircle } from 'lucide-react';
import './FlatServicesForm.css';

const ResaleFlatPurchaseForm: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState(() =>
        getInitialFormDataWithUser(user, {
            preferredLocation: '',
            budgetFrom: '',
            budgetTo: '',
            bhkType: '2 BHK',
            carpetArea: '',
            buildingAgePreference: '',
            possessionPreference: '',
            parkingRequirement: 'Yes',
            furnishingPreference: 'Unfurnished',
            loanRequirement: 'No',
            additionalRequirements: ''
        })
    );

    const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) {
            alert('Please login to continue');
            navigate('/signin');
            return;
        }
        setLoading(true);
        try {
            const response = await createResaleFlatPurchaseRequest(formData, token);
            if (response.success) {
                navigate('/flat-services/success', {
                    state: { caseId: response.data.case.caseId, serviceType: 'Resale Flat Purchase' }
                });
            }
        } catch (error: any) {
            console.error('Form submission error:', error);
            alert(error.response?.data?.error || 'Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flat-service-form-page">
            <div className="form-header">
                <Home size={48} />
                <h1>Resale Flat Purchase Request</h1>
                <p>Find quality resale flats from existing owners</p>
            </div>

            <div className="form-container">
                <form onSubmit={handleSubmit} className="service-form">
                    <div className="form-section">
                        <h2>Contact Information</h2>
                        {hasAutoFill && (
                            <div className="auto-fill-notice">
                                ℹ️ Your contact details have been auto-filled from your profile
                            </div>
                        )}
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Full Name <span className="required">*</span></label>
                                <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Enter your full name" {...autoFillProps} />
                            </div>
                            <div className="form-group">
                                <label>Phone Number <span className="required">*</span></label>
                                <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required placeholder="Enter phone number" {...autoFillProps} />
                            </div>
                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Enter email address" {...autoFillProps} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h2><MapPin size={20} /> Location & Budget</h2>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label>Preferred Location <span className="required">*</span></label>
                                <input type="text" name="preferredLocation" value={formData.preferredLocation} onChange={handleChange} required placeholder="e.g., Pune, Mumbai" />
                            </div>
                            <div className="form-group">
                                <label>Budget From <span className="required">*</span></label>
                                <input type="number" name="budgetFrom" value={formData.budgetFrom} onChange={handleChange} required placeholder="Minimum budget" />
                            </div>
                            <div className="form-group">
                                <label>Budget To <span className="required">*</span></label>
                                <input type="number" name="budgetTo" value={formData.budgetTo} onChange={handleChange} required placeholder="Maximum budget" />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h2><DollarSign size={20} /> Property Requirements</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>BHK Type <span className="required">*</span></label>
                                <select name="bhkType" value={formData.bhkType} onChange={handleChange} required>
                                    <option value="1 BHK">1 BHK</option>
                                    <option value="2 BHK">2 BHK</option>
                                    <option value="3 BHK">3 BHK</option>
                                    <option value="4 BHK">4 BHK</option>
                                    <option value="5 BHK+">5 BHK+</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Carpet Area (sq ft)</label>
                                <input type="number" name="carpetArea" value={formData.carpetArea} onChange={handleChange} placeholder="Enter carpet area" />
                            </div>
                            <div className="form-group">
                                <label>Building Age Preference</label>
                                <input type="text" name="buildingAgePreference" value={formData.buildingAgePreference} onChange={handleChange} placeholder="e.g., Less than 10 years" />
                            </div>
                            <div className="form-group">
                                <label>Possession Preference</label>
                                <input type="text" name="possessionPreference" value={formData.possessionPreference} onChange={handleChange} placeholder="e.g., Immediate, Within 3 months" />
                            </div>
                            <div className="form-group">
                                <label>Parking Requirement</label>
                                <select name="parkingRequirement" value={formData.parkingRequirement} onChange={handleChange}>
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                    <option value="Optional">Optional</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Furnishing Preference</label>
                                <select name="furnishingPreference" value={formData.furnishingPreference} onChange={handleChange}>
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi-Furnished">Semi-Furnished</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                    <option value="Any">Any</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Loan Requirement</label>
                                <select name="loanRequirement" value={formData.loanRequirement} onChange={handleChange}>
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                    <option value="Maybe">Maybe</option>
                                </select>
                            </div>
                            <div className="form-group full-width">
                                <label>Additional Requirements</label>
                                <textarea name="additionalRequirements" value={formData.additionalRequirements} onChange={handleChange} rows={4} placeholder="Any specific requirements" />
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate('/flat-services')}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : (<><CheckCircle size={20} />Submit Request</>)}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResaleFlatPurchaseForm;
