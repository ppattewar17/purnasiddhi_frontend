import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { createNewFlatPurchaseRequest } from '../../services/flatServicesService';
import { Building2, MapPin, DollarSign, Home, CheckCircle } from 'lucide-react';
import './FlatServicesForm.css';

const NewFlatPurchaseForm: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState(() =>
        getInitialFormDataWithUser(user, {
            preferredLocation: '',
            preferredAreas: '',
            budgetFrom: '',
            budgetTo: '',
            bhkType: '2 BHK',
            carpetArea: '',
            possessionTimeline: '',
            furnishingPreference: 'Unfurnished',
            parkingRequirement: 'Yes',
            preferredFloor: '',
            loanRequirement: 'No',
            additionalRequirements: ''
        })
    );

    const { inputProps: autoFillProps, hasAutoFill } = useAutoFillUser(setFormData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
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
            const response = await createNewFlatPurchaseRequest(formData, token);

            if (response.success) {
                navigate('/flat-services/success', {
                    state: {
                        caseId: response.data.case.caseId,
                        serviceType: 'New Flat Purchase'
                    }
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
                <Building2 size={48} />
                <h1>New Flat Purchase Request</h1>
                <p>Find newly constructed flats from trusted developers</p>
            </div>

            <div className="form-container">
                <form onSubmit={handleSubmit} className="service-form">
                    {/* Contact Information */}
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
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your full name"
                                    {...autoFillProps}
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number <span className="required">*</span></label>
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter phone number"
                                    {...autoFillProps}
                                />
                            </div>

                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter email address"
                                    {...autoFillProps}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Property Requirements */}
                    <div className="form-section">
                        <h2><MapPin size={20} /> Location Preferences</h2>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label>Preferred Location <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="preferredLocation"
                                    value={formData.preferredLocation}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Pune, Mumbai, Bangalore"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>Preferred Areas / Neighborhoods</label>
                                <input
                                    type="text"
                                    name="preferredAreas"
                                    value={formData.preferredAreas}
                                    onChange={handleChange}
                                    placeholder="e.g., Hinjewadi, Kharadi, Baner"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Budget and Property Details */}
                    <div className="form-section">
                        <h2><DollarSign size={20} /> Budget & Property Details</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Budget From <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="budgetFrom"
                                    value={formData.budgetFrom}
                                    onChange={handleChange}
                                    required
                                    placeholder="Minimum budget"
                                />
                            </div>

                            <div className="form-group">
                                <label>Budget To <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="budgetTo"
                                    value={formData.budgetTo}
                                    onChange={handleChange}
                                    required
                                    placeholder="Maximum budget"
                                />
                            </div>

                            <div className="form-group">
                                <label>BHK Type <span className="required">*</span></label>
                                <select
                                    name="bhkType"
                                    value={formData.bhkType}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="1 BHK">1 BHK</option>
                                    <option value="2 BHK">2 BHK</option>
                                    <option value="3 BHK">3 BHK</option>
                                    <option value="4 BHK">4 BHK</option>
                                    <option value="5 BHK+">5 BHK+</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Preferred Carpet Area (sq ft)</label>
                                <input
                                    type="number"
                                    name="carpetArea"
                                    value={formData.carpetArea}
                                    onChange={handleChange}
                                    placeholder="Enter carpet area"
                                />
                            </div>

                            <div className="form-group">
                                <label>Possession Timeline</label>
                                <input
                                    type="text"
                                    name="possessionTimeline"
                                    value={formData.possessionTimeline}
                                    onChange={handleChange}
                                    placeholder="e.g., Within 6 months"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Additional Preferences */}
                    <div className="form-section">
                        <h2><Home size={20} /> Additional Preferences</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Furnishing Preference</label>
                                <select
                                    name="furnishingPreference"
                                    value={formData.furnishingPreference}
                                    onChange={handleChange}
                                >
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi-Furnished">Semi-Furnished</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                    <option value="Any">Any</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Parking Requirement</label>
                                <select
                                    name="parkingRequirement"
                                    value={formData.parkingRequirement}
                                    onChange={handleChange}
                                >
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                    <option value="Optional">Optional</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Preferred Floor</label>
                                <input
                                    type="text"
                                    name="preferredFloor"
                                    value={formData.preferredFloor}
                                    onChange={handleChange}
                                    placeholder="e.g., Ground, 1-3, No ground"
                                />
                            </div>

                            <div className="form-group">
                                <label>Loan Requirement</label>
                                <select
                                    name="loanRequirement"
                                    value={formData.loanRequirement}
                                    onChange={handleChange}
                                >
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                    <option value="Maybe">Maybe</option>
                                </select>
                            </div>

                            <div className="form-group full-width">
                                <label>Additional Requirements</label>
                                <textarea
                                    name="additionalRequirements"
                                    value={formData.additionalRequirements}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any specific requirements or preferences"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => navigate('/flat-services')}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Submitting...' : (
                                <>
                                    <CheckCircle size={20} />
                                    Submit Request
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewFlatPurchaseForm;
