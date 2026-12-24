import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAutoFillUser, getInitialFormDataWithUser } from '../../hooks/useAutoFillUser';
import {
    createNewFlatPurchaseRequest,
    createReadyToMoveRequest,
    createUnderConstructionRequest,
    createInvestmentFlatRequest,
    createFlatSaleRequest,
    createExclusiveSaleRequest,
    createFlatRentTenantRequest,
    createFlatRentLandlordRequest
} from '../../services/flatServicesService';
import PhotoUploader from '../../components/PhotoUploader/PhotoUploader';
import { Building2, MapPin, DollarSign, Home, Key, Hammer, TrendingUp, FileText, Handshake, Camera } from 'lucide-react';
import './FlatServicesForm.css';

// "₹75 L" / "₹1.2 Cr" preview under price inputs
const priceInWords = (value: string) => {
    const num = Number(value);
    if (!value || !Number.isFinite(num) || num <= 0) return '';
    if (num >= 10000000) return `≈ ₹${(num / 10000000).toFixed(2).replace(/\.?0+$/, '')} Crore`;
    if (num >= 100000) return `≈ ₹${(num / 100000).toFixed(2).replace(/\.?0+$/, '')} Lakh`;
    return `≈ ₹${num.toLocaleString('en-IN')}`;
};

const UniversalFlatForm: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [photos, setPhotos] = useState<File[]>([]);
    // Rent has two sides: someone looking for a flat (tenant) or an owner renting one out (landlord)
    const [rentRole, setRentRole] = useState<'tenant' | 'landlord'>('tenant');

    // Extract service type from URL path
    const pathParts = location.pathname.split('/');
    const type = pathParts[pathParts.length - 1];

    const serviceConfig: Record<string, { title: string; subtitle: string; icon: JSX.Element }> = {
        'ready-to-move': {
            title: 'Ready to Move Flat Purchase',
            subtitle: 'Find ready to move-in flats',
            icon: <Key size={48} />
        },
        'under-construction': {
            title: 'Under Construction Flat Purchase',
            subtitle: 'Invest in upcoming projects',
            icon: <Hammer size={48} />
        },
        'investment': {
            title: 'Flat Investment Opportunity',
            subtitle: 'Invest in high-return properties',
            icon: <DollarSign size={48} />
        },
        'sale': {
            title: 'Sell Your Flat',
            subtitle: 'List your property for sale',
            icon: <TrendingUp size={48} />
        },
        'exclusive-sale': {
            title: 'Exclusive Flat Sale',
            subtitle: 'Exclusive selling arrangement',
            icon: <Handshake size={48} />
        },
        'rent': {
            title: 'Rent Flat Services',
            subtitle: 'Rent out or find rental flats',
            icon: <FileText size={48} />
        }
    };

    const config = serviceConfig[type || 'ready-to-move'] || {
        title: 'Flat Services',
        subtitle: 'Submit your requirement',
        icon: <Building2 size={48} />
    };

    const [formData, setFormData] = useState(() =>
        getInitialFormDataWithUser(user, {
            serviceType: type || 'ready-to-move',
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
            additionalRequirements: '',
            // Owner side (sell / exclusive sale / rent out)
            flatTitle: '',
            buildingName: '',
            builtUpArea: '',
            floorNumber: '',
            totalFloors: '',
            propertyAge: '',
            possessionStatus: 'Ready to Move',
            furnishingStatus: 'Unfurnished',
            parkingSpaces: '1 Covered',
            securityDeposit: '',
            maintenanceCharges: '',
            availableFrom: '',
            leaseTerms: '',
            saleTimeline: '',
            propertyDescription: ''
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
            // Drop empty values so optional fields aren't sent as ""
            const clean = (obj: Record<string, unknown>) =>
                Object.fromEntries(
                    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
                );
            // Owner listings (exclusive sale, rent out) are sent as multipart with the flat photos
            const withPhotos = (obj: Record<string, unknown>) => {
                const payload = new FormData();
                Object.entries(obj).forEach(([key, value]) => payload.append(key, String(value).trim()));
                photos.forEach((photo) => payload.append('photos', photo));
                return payload;
            };
            const city = formData.preferredLocation.trim();
            const areas = formData.preferredAreas.trim();
            const cityWithAreas = areas ? `${city} (${areas})` : city;
            const contact = {
                fullName: formData.fullName,
                ownerName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                contactNumber: formData.phoneNumber,
                email: formData.email
            };
            // Flat details shared by every owner listing (sell, exclusive sale, rent out)
            const ownerFlat = {
                locality: areas,
                flatTitle: formData.flatTitle,
                buildingName: formData.buildingName,
                bhkType: formData.bhkType,
                carpetArea: formData.carpetArea,
                builtUpArea: formData.builtUpArea,
                floor: formData.floorNumber,
                totalFloors: formData.totalFloors,
                propertyAge: formData.propertyAge,
                furnishingStatus: formData.furnishingStatus,
                parkingSpaces: formData.parkingSpaces,
                propertyDescription: formData.propertyDescription
            };
            // Details the chosen API has no field for are kept in the free-text notes
            const extraNotes = (parts: Array<[string, string]>) =>
                [
                    formData.additionalRequirements.trim(),
                    ...parts.filter(([, v]) => v && v.trim()).map(([k, v]) => `${k}: ${v}`)
                ]
                    .filter(Boolean)
                    .join('\n');

            let response;
            if (type === 'ready-to-move') {
                response = await createReadyToMoveRequest(clean({
                    ...contact,
                    preferredLocation: cityWithAreas,
                    budgetFrom: formData.budgetFrom,
                    budgetTo: formData.budgetTo,
                    bhkType: formData.bhkType,
                    carpetArea: formData.carpetArea,
                    possessionUrgency: formData.possessionTimeline,
                    furnishingPreference: formData.furnishingPreference,
                    parkingRequirement: formData.parkingRequirement,
                    floorPreference: formData.preferredFloor,
                    additionalRequirements: extraNotes([['Home loan', formData.loanRequirement]])
                }), token);
            } else if (type === 'under-construction') {
                response = await createUnderConstructionRequest(clean({
                    ...contact,
                    preferredLocation: cityWithAreas,
                    budgetFrom: formData.budgetFrom,
                    budgetTo: formData.budgetTo,
                    bhkType: formData.bhkType,
                    expectedPossessionTimeline: formData.possessionTimeline,
                    loanRequirement: formData.loanRequirement,
                    additionalRequirements: extraNotes([
                        ['Carpet area (sq.ft)', formData.carpetArea],
                        ['Furnishing', formData.furnishingPreference],
                        ['Parking', formData.parkingRequirement],
                        ['Preferred floor', formData.preferredFloor]
                    ])
                }), token);
            } else if (type === 'investment') {
                response = await createInvestmentFlatRequest(clean({
                    ...contact,
                    preferredInvestmentLocation: cityWithAreas,
                    budgetFrom: formData.budgetFrom,
                    budgetTo: formData.budgetTo,
                    bhkType: formData.bhkType,
                    expectedHoldingPeriod: formData.possessionTimeline,
                    additionalRequirements: extraNotes([
                        ['Carpet area (sq.ft)', formData.carpetArea],
                        ['Furnishing', formData.furnishingPreference],
                        ['Parking', formData.parkingRequirement],
                        ['Preferred floor', formData.preferredFloor],
                        ['Home loan', formData.loanRequirement]
                    ])
                }), token);
            } else if (type === 'exclusive-sale') {
                response = await createExclusiveSaleRequest(withPhotos(clean({
                    ...contact,
                    ...ownerFlat,
                    location: city,
                    expectedAskingPrice: formData.budgetFrom,
                    possessionStatus: formData.possessionStatus,
                    saleTimeline: formData.saleTimeline,
                    additionalInformation: formData.additionalRequirements
                })), token);
            } else if (type === 'rent' && rentRole === 'landlord') {
                response = await createFlatRentLandlordRequest(withPhotos(clean({
                    ...contact,
                    ...ownerFlat,
                    propertyLocation: city,
                    monthlyRent: formData.budgetFrom,
                    securityDeposit: formData.securityDeposit,
                    maintenanceCharges: formData.maintenanceCharges,
                    availableFrom: formData.availableFrom,
                    leaseTerms: formData.leaseTerms,
                    additionalInformation: formData.additionalRequirements
                })), token);
            } else if (type === 'rent') {
                response = await createFlatRentTenantRequest(clean({
                    ...contact,
                    preferredLocation: cityWithAreas,
                    monthlyRentBudget: formData.budgetFrom,
                    bhkType: formData.bhkType,
                    furnishingPreference: formData.furnishingPreference,
                    parkingRequirement: formData.parkingRequirement,
                    floorPreference: formData.preferredFloor,
                    moveInDate: formData.possessionTimeline,
                    additionalRequirements: extraNotes([
                        ['Maximum rent (₹)', formData.budgetTo],
                        ['Carpet area (sq.ft)', formData.carpetArea]
                    ])
                }), token);
            } else if (type === 'sale') {
                // Sell requests go to the flat sale API as multipart, with the flat photos attached
                response = await createFlatSaleRequest(withPhotos(clean({
                    ...contact,
                    ...ownerFlat,
                    location: city,
                    askingPrice: formData.budgetFrom,
                    possessionStatus: formData.possessionStatus,
                    additionalDetails: formData.additionalRequirements
                })), token);
            } else {
                // Any other path falls back to the general new purchase request
                response = await createNewFlatPurchaseRequest(formData, token);
            }

            if (response.success) {
                navigate('/flat-services/success', {
                    state: {
                        caseId: response.data.case.caseId,
                        serviceType: config.title
                    }
                });
            }
        } catch (error: any) {
            console.error('Form submission error:', error);
            const data = error.response?.data;
            alert(data?.error || data?.errors?.[0]?.message || 'Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    const isRentType = type === 'rent';
    const isLandlord = isRentType && rentRole === 'landlord';
    // "Owner side" forms describe a flat the person owns (sell or rent out) instead of one they're looking for
    const isSaleType = type === 'sale' || type === 'exclusive-sale' || isLandlord;

    return (
        <div className="flat-service-form-page">
            <div className="form-header">
                {config.icon}
                <h1>{config.title}</h1>
                <p>{config.subtitle}</p>
            </div>

            <div className="form-container">
                <form onSubmit={handleSubmit} className="service-form">
                    {isRentType && (
                        <div className="form-section">
                            <h2><Key size={24} /> What would you like to do?</h2>
                            <div className="rent-role-toggle" role="radiogroup" aria-label="Rent type">
                                <button
                                    type="button"
                                    role="radio"
                                    aria-checked={rentRole === 'tenant'}
                                    className={rentRole === 'tenant' ? 'selected' : ''}
                                    onClick={() => setRentRole('tenant')}
                                >
                                    <strong>Find a flat on rent</strong>
                                    <span>I am looking for a rental flat</span>
                                </button>
                                <button
                                    type="button"
                                    role="radio"
                                    aria-checked={rentRole === 'landlord'}
                                    className={rentRole === 'landlord' ? 'selected' : ''}
                                    onClick={() => setRentRole('landlord')}
                                >
                                    <strong>Rent out my flat</strong>
                                    <span>I own a flat and want tenants</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Contact Information */}
                    <div className="form-section">
                        <h2><Home size={24} /> Contact Information</h2>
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
                                    placeholder="10-digit mobile number"
                                    pattern="[0-9]{10}"
                                    {...autoFillProps}
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>Email Address <span className="required">*</span></label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="your.email@example.com"
                                    {...autoFillProps}
                                />
                            </div>
                        </div>
                    </div>

                    {isSaleType && (
                        <>
                            {/* Flat being sold / rented out */}
                            <div className="form-section">
                                <h2><MapPin size={24} /> Flat Location</h2>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>City <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            name="preferredLocation"
                                            value={formData.preferredLocation}
                                            onChange={handleChange}
                                            required
                                            placeholder="E.g., Pune"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Locality / Area <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            name="preferredAreas"
                                            value={formData.preferredAreas}
                                            onChange={handleChange}
                                            required
                                            placeholder="E.g., Baner"
                                        />
                                        <small className="field-hint">Buyers search by this area on Available Properties.</small>
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Society / Building Name</label>
                                        <input
                                            type="text"
                                            name="buildingName"
                                            value={formData.buildingName}
                                            onChange={handleChange}
                                            placeholder="E.g., Green Valley Society, Wing B"
                                        />
                                        <small className="field-hint">Shared only with our team, not shown publicly.</small>
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h2><Building2 size={24} /> Flat Details</h2>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Listing Title</label>
                                        <input
                                            type="text"
                                            name="flatTitle"
                                            value={formData.flatTitle}
                                            onChange={handleChange}
                                            maxLength={100}
                                            placeholder={isLandlord ? 'E.g., Spacious 2 BHK near IT park' : 'E.g., East-facing 2 BHK with balcony view'}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>BHK Type <span className="required">*</span></label>
                                        <select name="bhkType" value={formData.bhkType} onChange={handleChange} required>
                                            <option value="1 RK">1 RK</option>
                                            <option value="1 BHK">1 BHK</option>
                                            <option value="2 BHK">2 BHK</option>
                                            <option value="3 BHK">3 BHK</option>
                                            <option value="4 BHK">4 BHK</option>
                                            <option value="5+ BHK">5+ BHK</option>
                                            <option value="Studio">Studio</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Furnishing <span className="required">*</span></label>
                                        <select name="furnishingStatus" value={formData.furnishingStatus} onChange={handleChange} required>
                                            <option value="Unfurnished">Unfurnished</option>
                                            <option value="Semi-Furnished">Semi-Furnished</option>
                                            <option value="Fully Furnished">Fully Furnished</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Carpet Area (sq.ft) <span className="required">*</span></label>
                                        <input
                                            type="number"
                                            name="carpetArea"
                                            value={formData.carpetArea}
                                            onChange={handleChange}
                                            required
                                            min={100}
                                            placeholder="E.g., 650"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Built-up Area (sq.ft)</label>
                                        <input
                                            type="number"
                                            name="builtUpArea"
                                            value={formData.builtUpArea}
                                            onChange={handleChange}
                                            min={100}
                                            placeholder="E.g., 850"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Floor No. <span className="required">*</span></label>
                                        <input
                                            type="number"
                                            name="floorNumber"
                                            value={formData.floorNumber}
                                            onChange={handleChange}
                                            required
                                            min={0}
                                            placeholder="0 for ground floor"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Total Floors in Building</label>
                                        <input
                                            type="number"
                                            name="totalFloors"
                                            value={formData.totalFloors}
                                            onChange={handleChange}
                                            min={formData.floorNumber || 1}
                                            placeholder="E.g., 12"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Property Age</label>
                                        <select name="propertyAge" value={formData.propertyAge} onChange={handleChange}>
                                            <option value="">Select</option>
                                            <option value="New / Under 1 year">New / Under 1 year</option>
                                            <option value="1-5 years">1-5 years</option>
                                            <option value="5-10 years">5-10 years</option>
                                            <option value="10+ years">10+ years</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Parking</label>
                                        <select name="parkingSpaces" value={formData.parkingSpaces} onChange={handleChange}>
                                            <option value="None">No parking</option>
                                            <option value="2 Wheeler">2-wheeler only</option>
                                            <option value="1 Covered">1 covered car parking</option>
                                            <option value="1 Open">1 open car parking</option>
                                            <option value="2+ Car">2 or more car parkings</option>
                                        </select>
                                    </div>
                                    {!isLandlord && (
                                        <div className="form-group">
                                            <label>Possession Status</label>
                                            <select name="possessionStatus" value={formData.possessionStatus} onChange={handleChange}>
                                                <option value="Ready to Move">Ready to move</option>
                                                <option value="Under Construction">Under construction</option>
                                                <option value="Currently Rented">Currently rented out</option>
                                            </select>
                                        </div>
                                    )}
                                    <div className="form-group full-width">
                                        <label>Describe the Flat</label>
                                        <textarea
                                            name="propertyDescription"
                                            value={formData.propertyDescription}
                                            onChange={handleChange}
                                            rows={4}
                                            maxLength={2000}
                                            placeholder="Facing, view, amenities (lift, gym, security), nearby schools / IT parks / metro..."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h2><DollarSign size={24} /> {isLandlord ? 'Rent & Terms' : 'Price'}</h2>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>{isLandlord ? 'Monthly Rent' : 'Expected Price'} (₹) <span className="required">*</span></label>
                                        <input
                                            type="number"
                                            name="budgetFrom"
                                            value={formData.budgetFrom}
                                            onChange={handleChange}
                                            required
                                            min={isLandlord ? 1000 : 100000}
                                            placeholder={isLandlord ? 'E.g., 18000' : 'E.g., 7500000'}
                                        />
                                        {priceInWords(formData.budgetFrom) && (
                                            <small className="field-hint">{priceInWords(formData.budgetFrom)}{isLandlord ? ' per month' : ''}</small>
                                        )}
                                    </div>
                                    {isLandlord ? (
                                        <>
                                            <div className="form-group">
                                                <label>Security Deposit (₹)</label>
                                                <input
                                                    type="number"
                                                    name="securityDeposit"
                                                    value={formData.securityDeposit}
                                                    onChange={handleChange}
                                                    min={0}
                                                    placeholder="E.g., 50000"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Maintenance (₹ / month)</label>
                                                <input
                                                    type="number"
                                                    name="maintenanceCharges"
                                                    value={formData.maintenanceCharges}
                                                    onChange={handleChange}
                                                    min={0}
                                                    placeholder="E.g., 2500 (0 if included)"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Available From</label>
                                                <input
                                                    type="date"
                                                    name="availableFrom"
                                                    value={formData.availableFrom}
                                                    onChange={handleChange}
                                                    min={new Date().toISOString().slice(0, 10)}
                                                />
                                            </div>
                                            <div className="form-group full-width">
                                                <label>Preferred Tenants / Lease Terms</label>
                                                <input
                                                    type="text"
                                                    name="leaseTerms"
                                                    value={formData.leaseTerms}
                                                    onChange={handleChange}
                                                    placeholder="E.g., Family preferred, 11-month agreement, no pets"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        type === 'exclusive-sale' && (
                                            <div className="form-group">
                                                <label>How soon do you want to sell?</label>
                                                <select name="saleTimeline" value={formData.saleTimeline} onChange={handleChange}>
                                                    <option value="">Select</option>
                                                    <option value="Immediately">Immediately</option>
                                                    <option value="Within 3 months">Within 3 months</option>
                                                    <option value="3-6 months">3-6 months</option>
                                                    <option value="No hurry">No hurry</option>
                                                </select>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>

                            <div className="form-section">
                                <h2><FileText size={24} /> Anything else for our team?</h2>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <textarea
                                            name="additionalRequirements"
                                            value={formData.additionalRequirements}
                                            onChange={handleChange}
                                            rows={3}
                                            maxLength={2000}
                                            placeholder="E.g., best time to call, loan pending on flat, documents ready..."
                                        />
                                        <small className="field-hint">Only our team sees this.</small>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Property Details */}
                    {!isSaleType && (
                    <>
                    <div className="form-section">
                        <h2><MapPin size={24} /> Property {isSaleType ? 'Details' : 'Requirements'}</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>City/Location <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="preferredLocation"
                                    value={formData.preferredLocation}
                                    onChange={handleChange}
                                    required
                                    placeholder="E.g., Pune, Mumbai"
                                />
                            </div>

                            <div className="form-group">
                                <label>{isSaleType ? 'Property Area' : 'Preferred Areas'}</label>
                                <input
                                    type="text"
                                    name="preferredAreas"
                                    value={formData.preferredAreas}
                                    onChange={handleChange}
                                    placeholder="E.g., Hinjewadi, Wakad"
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
                                    <option value="5+ BHK">5+ BHK</option>
                                    <option value="Studio">Studio</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Carpet Area (sq.ft)</label>
                                <input
                                    type="number"
                                    name="carpetArea"
                                    value={formData.carpetArea}
                                    onChange={handleChange}
                                    placeholder="E.g., 650"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Budget/Price */}
                    <div className="form-section">
                        <h2><DollarSign size={24} /> {isLandlord ? 'Monthly Rent' : isSaleType ? 'Expected Price' : isRentType ? 'Rent Budget' : 'Budget'}</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>{isLandlord ? 'Monthly Rent' : isSaleType ? 'Expected Price' : 'Budget From'} (₹) <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="budgetFrom"
                                    value={formData.budgetFrom}
                                    onChange={handleChange}
                                    required
                                    placeholder={isRentType ? "E.g., 15000" : "E.g., 5000000"}
                                />
                            </div>

                            {!isSaleType && (
                                <div className="form-group">
                                    <label>Budget To (₹)</label>
                                    <input
                                        type="number"
                                        name="budgetTo"
                                        value={formData.budgetTo}
                                        onChange={handleChange}
                                        placeholder={isRentType ? "E.g., 25000" : "E.g., 7000000"}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Additional Details */}
                    <div className="form-section">
                        <h2><Building2 size={24} /> Additional Details</h2>
                        <div className="form-grid">
                            {!isSaleType && (
                                <div className="form-group">
                                    <label>
                                        {isRentType ? 'Move-in Date / Timeline' : type === 'investment' ? 'Expected Holding Period' : 'Possession Timeline'}
                                    </label>
                                    <input
                                        type="text"
                                        name="possessionTimeline"
                                        value={formData.possessionTimeline}
                                        onChange={handleChange}
                                        placeholder={isRentType ? 'E.g., From 1st February' : type === 'investment' ? 'E.g., 3-5 years' : 'E.g., Within 3 months'}
                                    />
                                </div>
                            )}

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
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Parking Requirement</label>
                                <select
                                    name="parkingRequirement"
                                    value={formData.parkingRequirement}
                                    onChange={handleChange}
                                >
                                    <option value="Yes">Yes - Required</option>
                                    <option value="No">No - Not Required</option>
                                    <option value="2 Wheeler">2 Wheeler Only</option>
                                    <option value="4 Wheeler">4 Wheeler</option>
                                    <option value="Both">Both 2W & 4W</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Preferred Floor</label>
                                <input
                                    type="text"
                                    name="preferredFloor"
                                    value={formData.preferredFloor}
                                    onChange={handleChange}
                                    placeholder="E.g., Ground, 1-3, High Floor"
                                />
                            </div>

                            {!isSaleType && !isRentType && (
                                <div className="form-group">
                                    <label>Home Loan Requirement</label>
                                    <select
                                        name="loanRequirement"
                                        value={formData.loanRequirement}
                                        onChange={handleChange}
                                    >
                                        <option value="No">No</option>
                                        <option value="Yes">Yes - Need Assistance</option>
                                    </select>
                                </div>
                            )}

                            <div className="form-group full-width">
                                <label>Additional Requirements</label>
                                <textarea
                                    name="additionalRequirements"
                                    value={formData.additionalRequirements}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Any specific requirements or preferences..."
                                />
                            </div>
                        </div>
                    </div>
                    </>
                    )}

                    {(type === 'sale' || type === 'exclusive-sale' || isLandlord) && (
                        <div className="form-section">
                            <h2><Camera size={24} /> Flat Photos</h2>
                            <p className="photo-section-hint">
                                Add clear photos of the living room, bedrooms, kitchen, bathrooms, balcony view and building.
                                The first photo is used as the cover. Optional, but listings with photos get more interest.
                            </p>
                            <PhotoUploader photos={photos} onChange={setPhotos} disabled={loading} />
                        </div>
                    )}

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => navigate('/flat-services')}
                            disabled={loading}
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading
                                ? (photos.length ? `Uploading ${photos.length} photo${photos.length > 1 ? 's' : ''}...` : 'Submitting...')
                                : 'Submit Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UniversalFlatForm;
