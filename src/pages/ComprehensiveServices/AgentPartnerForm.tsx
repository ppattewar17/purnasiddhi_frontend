import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { agentPartnerService } from '../../services/agentPartnerService';
import './ServiceForm.css';

const AgentPartnerForm: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState<'register' | 'lead' | 'profile' | 'commission'>('register');
    const [isRegistered, setIsRegistered] = useState(false);
    const [registrationStatus, setRegistrationStatus] = useState('');
    const [leads, setLeads] = useState<any[]>([]);
    const [commissionData, setCommissionData] = useState<any>(null);

    const [registerData, setRegisterData] = useState({
        name: '',
        email: '',
        phone: '',
        agentType: 'REAL_ESTATE_AGENT',
        experienceYears: '',
        licenseNumber: '',
        operatingAreas: '',
        specialization: [] as string[],
        companyName: '',
        businessAddress: '',
        website: '',
        gstNumber: '',
        aboutMe: '',
        languagesSpoken: '',
        preferredContactMethod: 'PHONE',
        accountHolderName: '',
        accountNumber: '',
        bankName: '',
        ifscCode: '',
        branch: ''
    });

    const [leadData, setLeadData] = useState({
        propertyType: 'RESIDENTIAL',
        propertyLocation: '',
        propertyDetails: '',
        clientName: '',
        clientContact: '',
        estimatedValue: '',
        notes: ''
    });

    useEffect(() => {
        // Check registration status when component mounts
        checkRegistrationStatus();
    }, []);

    const checkRegistrationStatus = async () => {
        try {
            const response = await agentPartnerService.getMyProfile();
            if (response.success) {
                setIsRegistered(true);
                setRegistrationStatus(response.data.registrationStatus);
                if (response.data.registrationStatus === 'APPROVED') {
                    setActiveTab('lead');
                }
            }
        } catch (err: any) {
            // Not registered yet
            setIsRegistered(false);
        }
    };

    // Auto-fill contact details from the signed-in user's profile (still editable)
    useEffect(() => {
        if (!user) return;
        setRegisterData(prev => ({
            ...prev,
            name: prev.name || user.fullName || '',
            phone: prev.phone || user.phoneNumber || '',
            email: prev.email || user.email || ''
        }));
    }, [user]);

    const handleRegisterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setRegisterData(prev => ({ ...prev, [name]: value }));
    };

    const handleSpecializationChange = (spec: string) => {
        setRegisterData(prev => ({
            ...prev,
            specialization: prev.specialization.includes(spec)
                ? prev.specialization.filter(s => s !== spec)
                : [...prev.specialization, spec]
        }));
    };

    const handleRegisterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const requestData = {
                name: registerData.name,
                email: registerData.email,
                phone: registerData.phone,
                agentType: registerData.agentType,
                experienceYears: parseInt(registerData.experienceYears),
                licenseNumber: registerData.licenseNumber,
                operatingAreas: registerData.operatingAreas.split(',').map(a => a.trim()),
                specialization: registerData.specialization,
                companyName: registerData.companyName,
                businessAddress: registerData.businessAddress,
                website: registerData.website,
                gstNumber: registerData.gstNumber,
                aboutMe: registerData.aboutMe,
                languagesSpoken: registerData.languagesSpoken.split(',').map(l => l.trim()),
                preferredContactMethod: registerData.preferredContactMethod,
                bankDetails: {
                    accountHolderName: registerData.accountHolderName,
                    accountNumber: registerData.accountNumber,
                    bankName: registerData.bankName,
                    ifscCode: registerData.ifscCode,
                    branch: registerData.branch
                }
            };

            await agentPartnerService.registerAgent(requestData);
            setSuccess('Agent registration submitted successfully! Awaiting admin approval.');
            setIsRegistered(true);
            setRegistrationStatus('PENDING');
            setTimeout(() => navigate('/customer-dashboard'), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit registration');
        } finally {
            setLoading(false);
        }
    };

    const handleLeadChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setLeadData(prev => ({ ...prev, [name]: value }));
    };

    const handleLeadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const requestData = {
                propertyType: leadData.propertyType,
                propertyLocation: leadData.propertyLocation,
                propertyDetails: leadData.propertyDetails,
                clientName: leadData.clientName,
                clientContact: leadData.clientContact,
                estimatedValue: parseFloat(leadData.estimatedValue),
                notes: leadData.notes
            };

            await agentPartnerService.submitLead(requestData);
            setSuccess('Lead submitted successfully!');
            setLeadData({
                propertyType: 'RESIDENTIAL',
                propertyLocation: '',
                propertyDetails: '',
                clientName: '',
                clientContact: '',
                estimatedValue: '',
                notes: ''
            });
            loadMyLeads();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit lead');
        } finally {
            setLoading(false);
        }
    };

    const loadMyLeads = async () => {
        try {
            const response = await agentPartnerService.getMyLeads();
            if (response.success) {
                setLeads(response.data.leads || []);
            }
        } catch (err) {
            console.error('Failed to load leads:', err);
        }
    };

    const loadCommissionData = async () => {
        try {
            const response = await agentPartnerService.getCommissionSummary();
            if (response.success) {
                setCommissionData(response.data);
            }
        } catch (err) {
            console.error('Failed to load commission data:', err);
        }
    };

    useEffect(() => {
        if (activeTab === 'lead' && isRegistered && registrationStatus === 'APPROVED') {
            loadMyLeads();
        } else if (activeTab === 'commission' && isRegistered) {
            loadCommissionData();
        }
    }, [activeTab]);

    const renderRegistrationForm = () => (
        <form className="service-form-card" onSubmit={handleRegisterSubmit}>
            {error && <div className="error-alert">{error}</div>}
            {success && <div className="success-alert">{success}</div>}

            <div className="form-section">
                <h3>Personal Information</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label>Full Name *</label>
                        <input type="text" name="name" value={registerData.name} onChange={handleRegisterChange} required />
                    </div>
                    <div className="form-field">
                        <label>Email *</label>
                        <input type="email" name="email" value={registerData.email} onChange={handleRegisterChange} required />
                    </div>
                    <div className="form-field">
                        <label>Phone Number *</label>
                        <input type="tel" name="phone" value={registerData.phone} onChange={handleRegisterChange} required />
                    </div>
                    <div className="form-field">
                        <label>Preferred Contact Method *</label>
                        <select name="preferredContactMethod" value={registerData.preferredContactMethod} onChange={handleRegisterChange} required>
                            <option value="PHONE">Phone</option>
                            <option value="EMAIL">Email</option>
                            <option value="WHATSAPP">WhatsApp</option>
                            <option value="ANY">Any</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="form-section">
                <h3>Professional Details</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label>Agent Type *</label>
                        <select name="agentType" value={registerData.agentType} onChange={handleRegisterChange} required>
                            <option value="REAL_ESTATE_AGENT">Real Estate Agent</option>
                            <option value="PROPERTY_DEALER">Property Dealer</option>
                            <option value="LOCAL_PARTNER">Local Partner</option>
                            <option value="REFERRAL_AGENT">Referral Agent</option>
                        </select>
                    </div>
                    <div className="form-field">
                        <label>Experience (Years) *</label>
                        <input type="number" name="experienceYears" value={registerData.experienceYears} onChange={handleRegisterChange} min="0" required />
                    </div>
                    <div className="form-field">
                        <label>License Number</label>
                        <input type="text" name="licenseNumber" value={registerData.licenseNumber} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Operating Areas (comma-separated) *</label>
                        <input type="text" name="operatingAreas" value={registerData.operatingAreas} onChange={handleRegisterChange} placeholder="Pune, Mumbai, Nagpur" required />
                    </div>
                </div>

                <div className="form-field">
                    <label>Specialization (Select multiple) *</label>
                    <div className="checkbox-group">
                        {['RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'AGRICULTURAL', 'LAND', 'RENTAL', 'INVESTMENT'].map(spec => (
                            <label key={spec} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={registerData.specialization.includes(spec)}
                                    onChange={() => handleSpecializationChange(spec)}
                                />
                                {spec}
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <div className="form-section">
                <h3>Business Information (Optional)</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label>Company Name</label>
                        <input type="text" name="companyName" value={registerData.companyName} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>GST Number</label>
                        <input type="text" name="gstNumber" value={registerData.gstNumber} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Website</label>
                        <input type="url" name="website" value={registerData.website} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Languages Spoken (comma-separated)</label>
                        <input type="text" name="languagesSpoken" value={registerData.languagesSpoken} onChange={handleRegisterChange} placeholder="English, Hindi, Marathi" />
                    </div>
                </div>
                <div className="form-field">
                    <label>Business Address</label>
                    <textarea name="businessAddress" value={registerData.businessAddress} onChange={handleRegisterChange} rows={2} />
                </div>
                <div className="form-field">
                    <label>About Me</label>
                    <textarea name="aboutMe" value={registerData.aboutMe} onChange={handleRegisterChange} rows={3} placeholder="Tell us about your experience and expertise..." />
                </div>
            </div>

            <div className="form-section">
                <h3>Bank Details (For Commission Payments)</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label>Account Holder Name</label>
                        <input type="text" name="accountHolderName" value={registerData.accountHolderName} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Account Number</label>
                        <input type="text" name="accountNumber" value={registerData.accountNumber} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Bank Name</label>
                        <input type="text" name="bankName" value={registerData.bankName} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>IFSC Code</label>
                        <input type="text" name="ifscCode" value={registerData.ifscCode} onChange={handleRegisterChange} />
                    </div>
                    <div className="form-field">
                        <label>Branch</label>
                        <input type="text" name="branch" value={registerData.branch} onChange={handleRegisterChange} />
                    </div>
                </div>
            </div>

            <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Submitting...' : 'Register as Agent/Partner'}
                </button>
            </div>
        </form>
    );

    const renderLeadForm = () => (
        <div>
            <form className="service-form-card" onSubmit={handleLeadSubmit} style={{ marginBottom: '2rem' }}>
                {error && <div className="error-alert">{error}</div>}
                {success && <div className="success-alert">{success}</div>}

                <div className="form-section">
                    <h3>Submit New Lead</h3>
                    <div className="form-grid">
                        <div className="form-field">
                            <label>Property Type *</label>
                            <select name="propertyType" value={leadData.propertyType} onChange={handleLeadChange} required>
                                <option value="RESIDENTIAL">Residential</option>
                                <option value="COMMERCIAL">Commercial</option>
                                <option value="INDUSTRIAL">Industrial</option>
                                <option value="AGRICULTURAL">Agricultural</option>
                                <option value="LAND">Land</option>
                            </select>
                        </div>
                        <div className="form-field">
                            <label>Property Location *</label>
                            <input type="text" name="propertyLocation" value={leadData.propertyLocation} onChange={handleLeadChange} required />
                        </div>
                        <div className="form-field">
                            <label>Client Name *</label>
                            <input type="text" name="clientName" value={leadData.clientName} onChange={handleLeadChange} required />
                        </div>
                        <div className="form-field">
                            <label>Client Contact *</label>
                            <input type="tel" name="clientContact" value={leadData.clientContact} onChange={handleLeadChange} required />
                        </div>
                        <div className="form-field">
                            <label>Estimated Value (₹) *</label>
                            <input type="number" name="estimatedValue" value={leadData.estimatedValue} onChange={handleLeadChange} required />
                        </div>
                    </div>
                    <div className="form-field">
                        <label>Property Details *</label>
                        <textarea name="propertyDetails" value={leadData.propertyDetails} onChange={handleLeadChange} rows={3} required />
                    </div>
                    <div className="form-field">
                        <label>Additional Notes</label>
                        <textarea name="notes" value={leadData.notes} onChange={handleLeadChange} rows={2} />
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Lead'}
                    </button>
                </div>
            </form>

            {/* My Leads List */}
            <div className="service-form-card">
                <h3>My Submitted Leads</h3>
                {leads.length === 0 ? (
                    <p>No leads submitted yet.</p>
                ) : (
                    <div className="leads-list">
                        {leads.map((lead: any, index: number) => (
                            <div key={index} className="lead-card">
                                <div className="lead-header">
                                    <span className="lead-type">{lead.propertyType}</span>
                                    <span className={`lead-status status-${lead.leadStatus.toLowerCase()}`}>
                                        {lead.leadStatus}
                                    </span>
                                </div>
                                <div className="lead-details">
                                    <p><strong>Location:</strong> {lead.propertyLocation}</p>
                                    <p><strong>Client:</strong> {lead.clientName} - {lead.clientContact}</p>
                                    <p><strong>Value:</strong> ₹{lead.estimatedValue?.toLocaleString()}</p>
                                    <p><strong>Submitted:</strong> {new Date(lead.submittedDate).toLocaleDateString()}</p>
                                    {lead.notes && <p><strong>Notes:</strong> {lead.notes}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    const renderCommissionView = () => (
        <div className="service-form-card">
            <h3>Commission Summary</h3>
            {!commissionData ? (
                <p>Loading commission data...</p>
            ) : (
                <div className="commission-summary">
                    <div className="commission-grid">
                        <div className="commission-card">
                            <h4>Total Earned</h4>
                            <p className="commission-amount">₹{commissionData.totalCommissionEarned?.toLocaleString() || 0}</p>
                        </div>
                        <div className="commission-card pending">
                            <h4>Pending</h4>
                            <p className="commission-amount">₹{commissionData.pendingCommission?.toLocaleString() || 0}</p>
                        </div>
                        <div className="commission-card paid">
                            <h4>Paid</h4>
                            <p className="commission-amount">₹{commissionData.paidCommission?.toLocaleString() || 0}</p>
                        </div>
                    </div>

                    <div className="commission-structure">
                        <h4>Commission Structure</h4>
                        <p><strong>Type:</strong> {commissionData.commissionStructure?.type}</p>
                        <p><strong>Rate:</strong> {commissionData.commissionStructure?.rate}
                            {commissionData.commissionStructure?.type === 'PERCENTAGE' ? '%' : ' ₹'}
                        </p>
                    </div>

                    {commissionData.bankDetails && (
                        <div className="bank-details">
                            <h4>Bank Details</h4>
                            <p><strong>Account Holder:</strong> {commissionData.bankDetails.accountHolderName}</p>
                            <p><strong>Bank:</strong> {commissionData.bankDetails.bankName}</p>
                            <p><strong>Account Number:</strong> {commissionData.bankDetails.accountNumber}</p>
                            <p><strong>IFSC:</strong> {commissionData.bankDetails.ifscCode}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );

    const renderRegistrationPending = () => (
        <div className="service-form-card">
            <div className="status-message pending">
                <h3>⏳ Registration Pending</h3>
                <p>Your agent registration is currently under review by our admin team.</p>
                <p>You will be notified once your registration is approved.</p>
                <button className="btn-secondary" onClick={() => navigate('/customer-dashboard')}>
                    Back to Dashboard
                </button>
            </div>
        </div>
    );

    const renderRegistrationRejected = () => (
        <div className="service-form-card">
            <div className="status-message rejected">
                <h3>❌ Registration Rejected</h3>
                <p>Unfortunately, your agent registration was not approved.</p>
                <p>Please contact support for more information.</p>
                <button className="btn-secondary" onClick={() => navigate('/customer-dashboard')}>
                    Back to Dashboard
                </button>
            </div>
        </div>
    );

    return (
        <div className="service-form-page">
            <div className="service-form-hero">
                <h1>🤝 Agent / Local Partner</h1>
                <p>Register as an agent, submit leads, and track your commissions</p>
            </div>

            <div className="service-form-container">
                {!isRegistered && renderRegistrationForm()}

                {isRegistered && registrationStatus === 'PENDING' && renderRegistrationPending()}

                {isRegistered && registrationStatus === 'REJECTED' && renderRegistrationRejected()}

                {isRegistered && registrationStatus === 'APPROVED' && (
                    <>
                        <div className="tabs-container">
                            <button
                                className={`tab-button ${activeTab === 'lead' ? 'active' : ''}`}
                                onClick={() => setActiveTab('lead')}
                            >
                                Submit Lead
                            </button>
                            <button
                                className={`tab-button ${activeTab === 'commission' ? 'active' : ''}`}
                                onClick={() => setActiveTab('commission')}
                            >
                                Commission
                            </button>
                        </div>

                        {activeTab === 'lead' && renderLeadForm()}
                        {activeTab === 'commission' && renderCommissionView()}
                    </>
                )}
            </div>
        </div>
    );
};

export default AgentPartnerForm;
