import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { investmentService } from '../../services/investmentService';
import './ServiceForm.css';

const InvestmentFormWorking: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        investmentType: 'INVESTMENT_INQUIRY',
        investorType: 'INDIVIDUAL',
        investorFullName: user?.fullName || '',
        companyName: '',
        contactNumber: user?.phoneNumber || '',
        email: user?.email || '',
        panNumber: '',
        gstNumber: '',
        minimumInvestment: '',
        maximumInvestment: '',
        preferredInvestmentType: 'FLEXIBLE',
        investmentHorizon: '',
        expectedReturns: '',
        preferredLocations: '',
        projectTypes: [] as string[],
        developmentStage: 'ANY',
        hasProjectProposal: false,
        projectName: '',
        projectLocation: '',
        totalProjectCost: '',
        projectDuration: '',
        profitSharingRatio: '',
        projectDescription: '',
        remarks: ''
    });

    const hasAutoFill = !!user && !!(user.fullName || user.phoneNumber || user.email);

    React.useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                investorFullName: user.fullName || prev.investorFullName,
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
            if (name === 'projectTypes') {
                const projectType = value;
                setFormData(prev => ({
                    ...prev,
                    projectTypes: checked
                        ? [...prev.projectTypes, projectType]
                        : prev.projectTypes.filter(t => t !== projectType)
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

        if (!user?.token) {
            navigate('/signin');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const requestData: any = {
                investmentType: formData.investmentType,
                investorDetails: {
                    investorType: formData.investorType,
                    fullName: formData.investorFullName,
                    companyName: formData.companyName,
                    contactNumber: formData.contactNumber,
                    email: formData.email,
                    panNumber: formData.panNumber,
                    gstNumber: formData.gstNumber
                },
                investmentCapacity: {
                    minimumInvestment: parseInt(formData.minimumInvestment),
                    maximumInvestment: formData.maximumInvestment ? parseInt(formData.maximumInvestment) : undefined,
                    preferredInvestmentType: formData.preferredInvestmentType,
                    investmentHorizon: formData.investmentHorizon,
                    expectedReturns: formData.expectedReturns
                },
                projectPreferences: {
                    projectType: formData.projectTypes,
                    preferredLocations: formData.preferredLocations.split(',').map(l => l.trim()),
                    developmentStage: formData.developmentStage
                },
                remarks: formData.remarks
            };

            if (formData.hasProjectProposal) {
                requestData.projectProposal = {
                    projectName: formData.projectName,
                    projectLocation: formData.projectLocation,
                    totalProjectCost: parseInt(formData.totalProjectCost),
                    projectDuration: formData.projectDuration,
                    profitSharingRatio: formData.profitSharingRatio,
                    description: formData.projectDescription
                };
            }

            await investmentService.createInvestment(requestData, user.token);
            alert('Investment inquiry submitted successfully!');
            navigate('/customer-dashboard');
        } catch (err: any) {
            setError(err.error || 'Failed to submit investment inquiry');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>💼 Investment & Joint Venture</h1>
                <p>Investment opportunities in various property projects</p>
            </div>

            <div className="service-form-container">
                <form className="service-form-card" onSubmit={handleSubmit}>
                    {error && <div className="error-alert">{error}</div>}

                    <div className="form-section">
                        <h3>Investment Type</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Investment Type *</label>
                                <select name="investmentType" value={formData.investmentType} onChange={handleChange} required>
                                    <option value="INVESTMENT_INQUIRY">Investment Inquiry</option>
                                    <option value="JOINT_VENTURE">Joint Venture</option>
                                    <option value="PROJECT_PARTNERSHIP">Project Partnership</option>
                                    <option value="LAND_POOLING">Land Pooling</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Investor Details</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Investor Type *</label>
                                <select name="investorType" value={formData.investorType} onChange={handleChange} required>
                                    <option value="INDIVIDUAL">Individual</option>
                                    <option value="COMPANY">Company</option>
                                    <option value="PARTNERSHIP_FIRM">Partnership Firm</option>
                                    <option value="HUF">HUF</option>
                                    <option value="TRUST">Trust</option>
                                </select>
                            </div>
                            {hasAutoFill && (
                                <div className="auto-fill-notice" style={{ gridColumn: '1 / -1' }}>
                                    ℹ️ Your contact details have been auto-filled from your profile
                                </div>
                            )}
                            <div className="form-field">
                                <label>Full Name *</label>
                                <input type="text" name="investorFullName" value={formData.investorFullName} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            {formData.investorType === 'COMPANY' && (
                                <div className="form-field">
                                    <label>Company Name</label>
                                    <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} />
                                </div>
                            )}
                            <div className="form-field">
                                <label>Contact Number *</label>
                                <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>Email</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} {...getReadOnlyProps()} />
                            </div>
                            <div className="form-field">
                                <label>PAN Number</label>
                                <input type="text" name="panNumber" value={formData.panNumber} onChange={handleChange} placeholder="ABCDE1234F" />
                            </div>
                            <div className="form-field">
                                <label>GST Number</label>
                                <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Investment Capacity</h3>
                        <div className="form-grid">
                            <div className="form-field">
                                <label>Minimum Investment *</label>
                                <input type="number" name="minimumInvestment" value={formData.minimumInvestment} onChange={handleChange} placeholder="₹10,00,000" required />
                            </div>
                            <div className="form-field">
                                <label>Maximum Investment</label>
                                <input type="number" name="maximumInvestment" value={formData.maximumInvestment} onChange={handleChange} placeholder="₹1,00,00,000" />
                            </div>
                            <div className="form-field">
                                <label>Preferred Investment Type</label>
                                <select name="preferredInvestmentType" value={formData.preferredInvestmentType} onChange={handleChange}>
                                    <option value="LAND_PURCHASE">Land Purchase</option>
                                    <option value="DEVELOPMENT">Development</option>
                                    <option value="JOINT_VENTURE">Joint Venture</option>
                                    <option value="FLEXIBLE">Flexible</option>
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Investment Horizon</label>
                                <input type="text" name="investmentHorizon" value={formData.investmentHorizon} onChange={handleChange} placeholder="e.g., 2-3 years" />
                            </div>
                            <div className="form-field">
                                <label>Expected Returns</label>
                                <input type="text" name="expectedReturns" value={formData.expectedReturns} onChange={handleChange} placeholder="e.g., 15-20% annually" />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Project Preferences</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label>Project Types</label>
                                <div className="checkbox-group">
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="projectTypes" value="RESIDENTIAL" checked={formData.projectTypes.includes('RESIDENTIAL')} onChange={handleChange} />
                                        <span>Residential</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="projectTypes" value="COMMERCIAL" checked={formData.projectTypes.includes('COMMERCIAL')} onChange={handleChange} />
                                        <span>Commercial</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="projectTypes" value="MIXED_USE" checked={formData.projectTypes.includes('MIXED_USE')} onChange={handleChange} />
                                        <span>Mixed Use</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="projectTypes" value="AGRICULTURAL" checked={formData.projectTypes.includes('AGRICULTURAL')} onChange={handleChange} />
                                        <span>Agricultural</span>
                                    </label>
                                    <label className="checkbox-field">
                                        <input type="checkbox" name="projectTypes" value="INDUSTRIAL" checked={formData.projectTypes.includes('INDUSTRIAL')} onChange={handleChange} />
                                        <span>Industrial</span>
                                    </label>
                                </div>
                            </div>
                            <div className="form-field">
                                <label>Preferred Locations</label>
                                <input type="text" name="preferredLocations" value={formData.preferredLocations} onChange={handleChange} placeholder="e.g., Pune, Mumbai (comma-separated)" />
                            </div>
                            <div className="form-field">
                                <label>Development Stage</label>
                                <select name="developmentStage" value={formData.developmentStage} onChange={handleChange}>
                                    <option value="LAND_ACQUISITION">Land Acquisition</option>
                                    <option value="PLANNING_STAGE">Planning Stage</option>
                                    <option value="UNDER_CONSTRUCTION">Under Construction</option>
                                    <option value="READY_TO_SELL">Ready to Sell</option>
                                    <option value="ANY">Any Stage</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Project Proposal (Optional)</h3>
                        <div className="form-grid">
                            <div className="form-field full-width">
                                <label className="checkbox-field">
                                    <input type="checkbox" name="hasProjectProposal" checked={formData.hasProjectProposal} onChange={handleChange} />
                                    <span>I have a project proposal</span>
                                </label>
                            </div>
                            {formData.hasProjectProposal && (
                                <>
                                    <div className="form-field">
                                        <label>Project Name</label>
                                        <input type="text" name="projectName" value={formData.projectName} onChange={handleChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Project Location</label>
                                        <input type="text" name="projectLocation" value={formData.projectLocation} onChange={handleChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Total Project Cost</label>
                                        <input type="number" name="totalProjectCost" value={formData.totalProjectCost} onChange={handleChange} placeholder="₹5,00,00,000" />
                                    </div>
                                    <div className="form-field">
                                        <label>Project Duration</label>
                                        <input type="text" name="projectDuration" value={formData.projectDuration} onChange={handleChange} placeholder="e.g., 18-24 months" />
                                    </div>
                                    <div className="form-field">
                                        <label>Profit Sharing Ratio</label>
                                        <input type="text" name="profitSharingRatio" value={formData.profitSharingRatio} onChange={handleChange} placeholder="e.g., 60:40" />
                                    </div>
                                    <div className="form-field full-width">
                                        <label>Project Description</label>
                                        <textarea name="projectDescription" value={formData.projectDescription} onChange={handleChange} rows={4} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Additional Information</h3>
                        <div className="form-field full-width">
                            <textarea name="remarks" value={formData.remarks} onChange={handleChange} rows={4} placeholder="Any additional details..." />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={() => navigate('/services')} className="btn-cancel">Cancel</button>
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Inquiry'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InvestmentFormWorking;
