import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { farmDevelopmentService } from '../../services/farmDevelopmentService';
import './ServiceForm.css';

const FarmDevelopmentFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { user, token, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        ownerFullName: user?.fullName || '',
        ownerContact: user?.phoneNumber || '',
        ownerEmail: user?.email || '',
        ownerAddress: '',
        farmLocation: '',
        farmAddress: '',
        surveyNumber: '',
        totalArea: '',
        soilType: '',
        waterAvailability: 'AVAILABLE',
        electricityConnection: false,
        roadAccess: 'DIRECT',
        currentCondition: '',

        // Services Required
        farmhouseConstruction: false,
        compoundWall: false,
        gardenLandscaping: false,
        swimmingPool: false,
        internalRoads: false,
        plantation: false,
        lightingSystem: false,
        other: '',

        // Additional Details
        budget: '',
        expectedTimeline: '',
        additionalRequirements: ''
    });

    const hasAutoFill = !!user && !!(user.fullName || user.phoneNumber || user.email);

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
            // Build services array
            const servicesRequired = [];
            if (formData.farmhouseConstruction) servicesRequired.push({ serviceName: 'FARMHOUSE_CONSTRUCTION', priority: 'HIGH' });
            if (formData.compoundWall) servicesRequired.push({ serviceName: 'COMPOUND_WALL', priority: 'HIGH' });
            if (formData.gardenLandscaping) servicesRequired.push({ serviceName: 'GARDEN_LANDSCAPING', priority: 'MEDIUM' });
            if (formData.swimmingPool) servicesRequired.push({ serviceName: 'SWIMMING_POOL', priority: 'LOW' });
            if (formData.internalRoads) servicesRequired.push({ serviceName: 'INTERNAL_ROADS', priority: 'HIGH' });
            if (formData.plantation) servicesRequired.push({ serviceName: 'PLANTATION', priority: 'MEDIUM' });
            if (formData.lightingSystem) servicesRequired.push({ serviceName: 'LIGHTING', priority: 'MEDIUM' });
            if (formData.other) servicesRequired.push({ serviceName: 'OTHER', description: formData.other, priority: 'LOW' });

            if (servicesRequired.length === 0) {
                setError('Please select at least one development service.');
                setLoading(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            const requestData = {
                ownerDetails: {
                    fullName: formData.ownerFullName,
                    contactNumber: formData.ownerContact,
                    email: formData.ownerEmail,
                    address: formData.ownerAddress
                },
                farmDetails: {
                    location: formData.farmLocation,
                    address: formData.farmAddress,
                    surveyNumber: formData.surveyNumber,
                    totalArea: formData.totalArea,
                    soilType: formData.soilType,
                    waterAvailability: formData.waterAvailability,
                    electricityConnection: formData.electricityConnection,
                    roadAccess: formData.roadAccess,
                    currentCondition: formData.currentCondition
                },
                servicesRequired,
                farmhouseConstruction: {
                    required: formData.farmhouseConstruction,
                    budget: formData.budget ? parseInt(formData.budget) : 0
                },
                compoundWall: {
                    required: formData.compoundWall
                },
                gardenLandscaping: {
                    required: formData.gardenLandscaping
                },
                swimmingPool: {
                    required: formData.swimmingPool
                },
                internalRoads: {
                    required: formData.internalRoads
                },
                plantation: {
                    required: formData.plantation
                },
                lightingSystem: {
                    required: formData.lightingSystem
                },
                estimatedBudget: formData.budget ? Number(formData.budget) : undefined,
                expectedTimeline: formData.expectedTimeline,
                additionalRequirements: formData.additionalRequirements
            };

            await farmDevelopmentService.createRequest(requestData);
            alert('Farm development request submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to submit farm development request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>🏗️ Farm & Plot Development</h1>
                <p>Complete farmhouse and plot development services</p>
            </div>

            <div className="service-form-container">
                <form className="service-form-card" onSubmit={handleSubmit}>
                    {error && <div className="error-alert">{error}</div>}

                    <div className="form-section">
                        <h3>Owner Details</h3>
                        {hasAutoFill && (
                            <div className="auto-fill-notice">
                                ℹ️ Your contact details have been auto-filled from your profile
                            </div>
                        )}
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Full Name *</label>
                                <input type="text" name="ownerFullName" value={formData.ownerFullName} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Contact Number *</label>
                                <input type="tel" name="ownerContact" value={formData.ownerContact} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Email</label>
                                <input type="email" name="ownerEmail" value={formData.ownerEmail} onChange={handleChange} {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Address</label>
                                <input type="text" name="ownerAddress" value={formData.ownerAddress} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Farm/Plot Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Location *</label>
                                <input type="text" name="farmLocation" value={formData.farmLocation} onChange={handleChange} placeholder="City/Village, District" required />
                            </div>
                            <div className="form-field">
                                <label>Complete Address</label>
                                <input type="text" name="farmAddress" value={formData.farmAddress} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Survey Number</label>
                                <input type="text" name="surveyNumber" value={formData.surveyNumber} onChange={handleChange} />
                            </div>
                            <div className="form-field">
                                <label>Total Area * (e.g., 2 acres, 5000 sq ft)</label>
                                <input type="text" name="totalArea" value={formData.totalArea} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label>Soil Type</label>
                                <input type="text" name="soilType" value={formData.soilType} onChange={handleChange} placeholder="e.g., Red soil, Black soil" />
                            </div>
                            <div className="form-field">
                                <label>Water Availability *</label>
                                <select name="waterAvailability" value={formData.waterAvailability} onChange={handleChange} required>
                                    <option value="AVAILABLE">Available</option>
                                    <option value="BOREWELL_REQUIRED">Borewell Required</option>
                                    <option value="PIPELINE">Pipeline</option>
                                    <option value="NONE">None</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Road Access *</label>
                                <select name="roadAccess" value={formData.roadAccess} onChange={handleChange} required>
                                    <option value="DIRECT">Direct Road Access</option>
                                    <option value="VIA_PATH">Via Path</option>
                                    <option value="NO_ACCESS">No Access</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label className="checkbox-label">
                                    <input type="checkbox" name="electricityConnection" checked={formData.electricityConnection} onChange={handleChange} />
                                    Electricity Connection Available
                                </label>
                            </div>
                        </div>
                        <div className="form-field">
                            <label>Current Condition of Plot</label>
                            <textarea name="currentCondition" value={formData.currentCondition} onChange={handleChange} rows={2} placeholder="Describe current state, existing structures, terrain, etc." />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Development Services Required *</h3>
                        <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>Select all services you need:</p>
                        <div className="checkbox-group">
                            <label className="checkbox-label">
                                <input type="checkbox" name="farmhouseConstruction" checked={formData.farmhouseConstruction} onChange={handleChange} />
                                <strong>Farmhouse Construction</strong> - Build your dream farmhouse
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="compoundWall" checked={formData.compoundWall} onChange={handleChange} />
                                <strong>Compound Wall & Main Gate</strong> - Secure boundary with gate
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="gardenLandscaping" checked={formData.gardenLandscaping} onChange={handleChange} />
                                <strong>Garden & Landscaping</strong> - Beautiful garden design
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="swimmingPool" checked={formData.swimmingPool} onChange={handleChange} />
                                <strong>Swimming Pool</strong> - Custom pool construction
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="internalRoads" checked={formData.internalRoads} onChange={handleChange} />
                                <strong>Internal Roads</strong> - Paved pathways and driveways
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="plantation" checked={formData.plantation} onChange={handleChange} />
                                <strong>Plantation</strong> - Fruit trees, timber, or ornamental plants
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" name="lightingSystem" checked={formData.lightingSystem} onChange={handleChange} />
                                <strong>Lighting & Water Systems</strong> - Complete utility setup
                            </label>
                        </div>
                        <div className="form-field" style={{ marginTop: '15px' }}>
                            <label>Other Services (specify)</label>
                            <input type="text" name="other" value={formData.other} onChange={handleChange} placeholder="Drainage, Fencing, Shed Construction, etc." />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Budget & Timeline</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Estimated Budget (₹)</label>
                                <input type="number" name="budget" value={formData.budget} onChange={handleChange} placeholder="e.g., 5000000" />
                            </div>
                            <div className="form-field">
                                <label>Expected Timeline</label>
                                <input type="text" name="expectedTimeline" value={formData.expectedTimeline} onChange={handleChange} placeholder="e.g., 6 months, 1 year" />
                            </div>
                        </div>
                        <div className="form-field">
                            <label>Additional Requirements</label>
                            <textarea name="additionalRequirements" value={formData.additionalRequirements} onChange={handleChange} rows={4} placeholder="Any specific requirements, design preferences, or special features you want..." />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FarmDevelopmentFormWorking;
