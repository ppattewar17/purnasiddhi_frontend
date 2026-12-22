import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import { plotServicesService, SellPlotData } from '../../services/plotServicesService';
import { MapPin, IndianRupee, FileCheck, ArrowLeft, Upload, X } from 'lucide-react';
import './PlotServicesPage.css';

const SellPlotForm: React.FC = () => {
    const navigate = useNavigate();
    const { token, isAuthenticated, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Document file states
    const [doc712Files, setDoc712Files] = useState<File[]>([]);
    const [doc8AFiles, setDoc8AFiles] = useState<File[]>([]);
    const [docFerfarFiles, setDocFerfarFiles] = useState<File[]>([]);
    const [otherDocFiles, setOtherDocFiles] = useState<File[]>([]);
    const [otherDocName, setOtherDocName] = useState('');

    const [formData, setFormData] = useState<SellPlotData>(() =>
        getInitialFormDataWithUser<SellPlotData>(user, {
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
            hasOther: false,
            otherDocuments: ''
        })
    );

    // Use auto-fill hook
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

    const handleDocumentFileChange = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
        const files = e.target.files;
        if (files) {
            const newFiles = Array.from(files);

            // Validate file size (5MB max per file)
            const invalidFiles = newFiles.filter(file => file.size > 5 * 1024 * 1024);
            if (invalidFiles.length > 0) {
                alert('Some files are too large. Maximum file size is 5MB.');
                return;
            }

            // Validate file types
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
            const invalidTypes = newFiles.filter(file => !allowedTypes.includes(file.type));
            if (invalidTypes.length > 0) {
                alert('Invalid file type. Only JPEG, PNG, and PDF files are allowed.');
                return;
            }

            // Update the appropriate state based on document type
            switch (docType) {
                case '712':
                    setDoc712Files(prev => [...prev, ...newFiles]);
                    break;
                case '8A':
                    setDoc8AFiles(prev => [...prev, ...newFiles]);
                    break;
                case 'Ferfar':
                    setDocFerfarFiles(prev => [...prev, ...newFiles]);
                    break;
                case 'Other':
                    setOtherDocFiles(prev => [...prev, ...newFiles]);
                    break;
            }
        }
    };

    const removeFile = (docType: string, index: number) => {
        switch (docType) {
            case '712':
                setDoc712Files(prev => prev.filter((_, i) => i !== index));
                break;
            case '8A':
                setDoc8AFiles(prev => prev.filter((_, i) => i !== index));
                break;
            case 'Ferfar':
                setDocFerfarFiles(prev => prev.filter((_, i) => i !== index));
                break;
            case 'Other':
                setOtherDocFiles(prev => prev.filter((_, i) => i !== index));
                break;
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
            navigate('/signin', { state: { returnTo: '/plot-services/sell', formData } });
            return;
        }

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            // Create FormData for file upload
            const submitData = new FormData();

            // Append form fields
            Object.keys(formData).forEach(key => {
                const value = formData[key as keyof SellPlotData];
                submitData.append(key, value !== undefined ? String(value) : '');
            });

            // Append document files with type prefixes
            doc712Files.forEach(file => {
                submitData.append('documents', file, `712_${file.name}`);
            });

            doc8AFiles.forEach(file => {
                submitData.append('documents', file, `8A_${file.name}`);
            });

            docFerfarFiles.forEach(file => {
                submitData.append('documents', file, `Ferfar_${file.name}`);
            });

            otherDocFiles.forEach(file => {
                submitData.append('documents', file, `Other_${file.name}`);
            });

            // Append other document name if provided
            if (otherDocName.trim()) {
                submitData.append('otherDocName', otherDocName);
            }

            const response = await plotServicesService.submitSellPlot(submitData, token!);

            if (response.success) {
                navigate('/plot-services/success', {
                    state: {
                        caseId: response.data?.case.caseId,
                        service: 'Sell Plot'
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
                    <h1>Sell Plot</h1>
                    <p>List your property with us and reach the right buyers</p>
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

                            <div className="form-group checkbox-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="hasOther"
                                        checked={formData.hasOther}
                                        onChange={handleChange}
                                    />
                                    <span>Other Documents</span>
                                </label>
                            </div>

                            {/* Upload for 7/12 */}
                            {formData.has712 && (
                                <div className="form-group full-width">
                                    <label htmlFor="doc712Upload">Upload 7/12 Extract</label>
                                    <input
                                        type="file"
                                        id="doc712Upload"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => handleDocumentFileChange(e, '712')}
                                    />
                                    {doc712Files.length > 0 && (
                                        <div style={{ marginTop: '0.5rem' }}>
                                            {doc712Files.map((file, index) => (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        padding: '0.5rem',
                                                        border: '1px solid #e0e0e0',
                                                        borderRadius: '4px',
                                                        marginBottom: '0.5rem',
                                                        backgroundColor: '#f9f9f9'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '0.875rem' }}>
                                                        {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile('712', index)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            color: '#d32f2f'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Upload for 8A */}
                            {formData.has8A && (
                                <div className="form-group full-width">
                                    <label htmlFor="doc8AUpload">Upload 8A Extract</label>
                                    <input
                                        type="file"
                                        id="doc8AUpload"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => handleDocumentFileChange(e, '8A')}
                                    />
                                    {doc8AFiles.length > 0 && (
                                        <div style={{ marginTop: '0.5rem' }}>
                                            {doc8AFiles.map((file, index) => (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        padding: '0.5rem',
                                                        border: '1px solid #e0e0e0',
                                                        borderRadius: '4px',
                                                        marginBottom: '0.5rem',
                                                        backgroundColor: '#f9f9f9'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '0.875rem' }}>
                                                        {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile('8A', index)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            color: '#d32f2f'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Upload for Ferfar */}
                            {formData.hasFerfar && (
                                <div className="form-group full-width">
                                    <label htmlFor="docFerfarUpload">Upload Ferfar</label>
                                    <input
                                        type="file"
                                        id="docFerfarUpload"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => handleDocumentFileChange(e, 'Ferfar')}
                                    />
                                    {docFerfarFiles.length > 0 && (
                                        <div style={{ marginTop: '0.5rem' }}>
                                            {docFerfarFiles.map((file, index) => (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        padding: '0.5rem',
                                                        border: '1px solid #e0e0e0',
                                                        borderRadius: '4px',
                                                        marginBottom: '0.5rem',
                                                        backgroundColor: '#f9f9f9'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '0.875rem' }}>
                                                        {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile('Ferfar', index)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            color: '#d32f2f'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Upload for Other Documents */}
                            {formData.hasOther && (
                                <div className="form-group full-width">
                                    <label htmlFor="otherDocName">Document Name</label>
                                    <input
                                        type="text"
                                        id="otherDocName"
                                        value={otherDocName}
                                        onChange={(e) => setOtherDocName(e.target.value)}
                                        placeholder="Enter document name..."
                                        style={{ marginBottom: '1rem' }}
                                    />
                                    <label htmlFor="docOtherUpload">Upload Other Documents</label>
                                    <input
                                        type="file"
                                        id="docOtherUpload"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => handleDocumentFileChange(e, 'Other')}
                                    />
                                    {otherDocFiles.length > 0 && (
                                        <div style={{ marginTop: '0.5rem' }}>
                                            {otherDocFiles.map((file, index) => (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        padding: '0.5rem',
                                                        border: '1px solid #e0e0e0',
                                                        borderRadius: '4px',
                                                        marginBottom: '0.5rem',
                                                        backgroundColor: '#f9f9f9'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '0.875rem' }}>
                                                        {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile('Other', index)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            color: '#d32f2f'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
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

export default SellPlotForm;
