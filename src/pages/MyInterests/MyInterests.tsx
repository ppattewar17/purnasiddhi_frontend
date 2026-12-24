import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Calendar, User, Phone, Mail, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { leadService } from '../../services/leadService';
import './MyInterests.css';

interface Interest {
    _id: string;
    leadId: string;
    status: string;
    priority: string;
    createdAt: string;
    lastContactedAt?: string;
    nextFollowUpDate?: string;
    assignedTo?: any;
    plotId: any;
    upcomingMeetings?: any[];
}

const MyInterests: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [interests, setInterests] = useState<Interest[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('');

    useEffect(() => {
        fetchMyInterests();
    }, [filterStatus]);

    const fetchMyInterests = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const response = await leadService.getMyInterests();
            if (response.success && response.data) {
                let interests = response.data.interests || [];

                // Apply filter if needed
                if (filterStatus) {
                    interests = interests.filter((int: Interest) => int.status === filterStatus);
                }

                setInterests(interests);
            }
        } catch (error) {
            console.error('Failed to fetch interests:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            NEW_ENQUIRY: '#ff9800',
            CONTACTED: '#4caf50',
            INTERESTED: '#8bc34a',
            SITE_VISIT_SCHEDULED: '#00bcd4',
            SITE_VISIT_COMPLETED: '#009688',
            FOLLOW_UP_REQUIRED: '#ffc107',
            NEGOTIATION: '#ff5722',
            BOOKING_CONFIRMED: '#9c27b0',
            CONVERTED: '#4caf50',
            NOT_INTERESTED: '#757575',
            CANCELLED: '#f44336'
        };
        return colors[status] || '#757575';
    };

    const formatStatus = (status: string) => {
        return status.split('_').map(word =>
            word.charAt(0) + word.slice(1).toLowerCase()
        ).join(' ');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="my-interests-page">
            <div className="my-interests-container">
                <div className="page-header">
                    <div>
                        <h1>My Interests</h1>
                        <p>Track all your property interests and updates</p>
                    </div>
                    <button
                        className="btn-browse"
                        onClick={() => navigate('/available-properties')}
                    >
                        Browse More Plots
                    </button>
                </div>

                {/* Filter Section */}
                <div className="filter-section">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">All Status</option>
                        <option value="NEW_ENQUIRY">New Enquiry</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="INTERESTED">Interested</option>
                        <option value="SITE_VISIT_SCHEDULED">Site Visit Scheduled</option>
                        <option value="SITE_VISIT_COMPLETED">Site Visit Completed</option>
                        <option value="NEGOTIATION">Negotiation</option>
                        <option value="BOOKING_CONFIRMED">Booking Confirmed</option>
                        <option value="CONVERTED">Converted</option>
                    </select>
                </div>

                {/* Interests List */}
                {loading ? (
                    <div className="loading-state">
                        <Loader2 size={48} className="spinner" />
                        <p>Loading your interests...</p>
                    </div>
                ) : interests.length > 0 ? (
                    <div className="interests-grid">
                        {interests.map((interest) => (
                            <div key={interest._id} className="interest-card">
                                <div className="interest-header">
                                    <div className="interest-id">
                                        <Heart size={16} />
                                        <span>{interest.leadId}</span>
                                    </div>
                                    <div
                                        className="status-badge"
                                        style={{ background: getStatusColor(interest.status) }}
                                    >
                                        {formatStatus(interest.status)}
                                    </div>
                                </div>

                                {interest.plotId && (
                                    <div className="plot-info">
                                        <h3>
                                            {interest.plotId.category === 'FLAT'
                                                ? `${interest.plotId.bhkType ? `${interest.plotId.bhkType} ` : ''}Flat${interest.plotId.listingType === 'RENT' ? ' for Rent' : ''}`
                                                : 'Plot'}{' '}
                                            · {interest.plotId.caseId}
                                        </h3>
                                        <div className="plot-location">
                                            <MapPin size={16} />
                                            <span>
                                                {interest.plotId.publicArea}, {interest.plotId.publicCity}
                                            </span>
                                        </div>
                                        {interest.plotId.metadata?.plotSize && (
                                            <div className="plot-detail">
                                                <strong>Size:</strong> {interest.plotId.metadata.plotSize}
                                            </div>
                                        )}
                                        {interest.plotId.category === 'FLAT' && interest.plotId.carpetArea && (
                                            <div className="plot-detail">
                                                <strong>Carpet area:</strong> {interest.plotId.carpetArea} sq.ft
                                            </div>
                                        )}
                                        {interest.plotId.category === 'FLAT' && interest.plotId.price && (
                                            <div className="plot-detail">
                                                <strong>{interest.plotId.priceLabel || 'Price'}:</strong> ₹{interest.plotId.price}
                                            </div>
                                        )}
                                        {interest.plotId.metadata?.budget && (
                                            <div className="plot-detail">
                                                <strong>Budget:</strong> {interest.plotId.metadata.budget}
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="interest-details">
                                    <div className="detail-item">
                                        <Calendar size={16} />
                                        <div>
                                            <span className="detail-label">Submitted</span>
                                            <span className="detail-value">{formatDate(interest.createdAt)}</span>
                                        </div>
                                    </div>

                                    {interest.assignedTo && (
                                        <div className="detail-item">
                                            <User size={16} />
                                            <div>
                                                <span className="detail-label">Assigned To</span>
                                                <span className="detail-value">{interest.assignedTo.fullName}</span>
                                            </div>
                                        </div>
                                    )}

                                    {interest.lastContactedAt && (
                                        <div className="detail-item">
                                            <Phone size={16} />
                                            <div>
                                                <span className="detail-label">Last Contacted</span>
                                                <span className="detail-value">{formatDate(interest.lastContactedAt)}</span>
                                            </div>
                                        </div>
                                    )}

                                    {interest.nextFollowUpDate && (
                                        <div className="detail-item highlight">
                                            <Calendar size={16} />
                                            <div>
                                                <span className="detail-label">Next Follow-up</span>
                                                <span className="detail-value">{formatDate(interest.nextFollowUpDate)}</span>
                                            </div>
                                        </div>
                                    )}

                                    {interest.upcomingMeetings && interest.upcomingMeetings.length > 0 && (
                                        <div className="upcoming-meeting">
                                            <div className="meeting-badge">
                                                <Calendar size={14} />
                                                <span>Meeting Scheduled</span>
                                            </div>
                                            <div className="meeting-info">
                                                {formatDate(interest.upcomingMeetings[0].date)} at {interest.upcomingMeetings[0].startTime}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {interest.assignedTo && (
                                    <div className="contact-info">
                                        <p className="contact-label">Your Point of Contact:</p>
                                        <div className="contact-details">
                                            <div className="contact-item">
                                                <Phone size={14} />
                                                <span>{interest.assignedTo.phoneNumber || 'Not available'}</span>
                                            </div>
                                            <div className="contact-item">
                                                <Mail size={14} />
                                                <span>{interest.assignedTo.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Heart size={64} />
                        <h3>No Interests Yet</h3>
                        <p>Browse available plots and express your interest to see them here</p>
                        <button
                            className="btn-primary"
                            onClick={() => navigate('/available-properties')}
                        >
                            Browse Available Properties
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyInterests;
