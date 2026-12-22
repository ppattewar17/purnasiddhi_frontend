import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { leadService } from '../../services/leadService';
import QualificationFormModal, {
    QualificationData
} from '../QualificationFormModal/QualificationFormModal';
import './InterestButton.css';

interface InterestButtonProps {
    plotId: string;
    plotDetails?: any;
}

const InterestButton: React.FC<InterestButtonProps> = ({ plotId, plotDetails }) => {
    const { isAuthenticated, token } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);
    const [hasInterest, setHasInterest] = useState(false);
    const [interestData, setInterestData] = useState<any>(null);
    const [showQualificationModal, setShowQualificationModal] = useState(false);

    useEffect(() => {
        if (isAuthenticated && token) {
            checkExistingInterest();
        }
    }, [plotId, isAuthenticated, token]);

    const checkExistingInterest = async () => {
        if (!token) return;

        setChecking(true);
        try {
            const response = await leadService.checkInterest(plotId);
            if (response.hasInterest) {
                setHasInterest(true);
                setInterestData(response.interest);
            }
        } catch (error) {
            console.error('Check interest error:', error);
        } finally {
            setChecking(false);
        }
    };

    const handleInterestClick = () => {
        // Check authentication
        if (!isAuthenticated) {
            const returnUrl = `/available-plots?plot=${plotId}`;
            navigate('/signin', { state: { returnTo: returnUrl } });
            return;
        }

        if (hasInterest) {
            // Navigate to my interests page
            navigate('/my-interests');
            return;
        }

        // Open qualification modal
        setShowQualificationModal(true);
    };

    const handleQualificationSubmit = async (qualificationData: QualificationData) => {
        setLoading(true);
        try {
            const response = await leadService.submitPlotInterest(plotId, qualificationData);

            if (response.success) {
                setHasInterest(true);
                setInterestData(response.interest);
                setShowQualificationModal(false);

                // Show success message with score
                const message = response.isQualified
                    ? `Success! Your lead score is ${response.leadScore}/100. ${response.message}`
                    : response.message;

                alert(message);
            }
        } catch (error: any) {
            console.error('Submit interest error:', error);

            const errorMessage = error.response?.data?.error || error.message;

            if (errorMessage?.includes('already expressed interest')) {
                setHasInterest(true);
                setShowQualificationModal(false);
                checkExistingInterest();
                alert('You have already expressed interest in this plot.');
            } else {
                alert(errorMessage || 'Failed to submit interest. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (checking) {
        return (
            <button className="interest-btn interest-btn-loading" disabled>
                <Loader2 size={20} className="spinner" />
                <span>Checking...</span>
            </button>
        );
    }

    if (hasInterest) {
        return (
            <button
                className="interest-btn interest-btn-submitted"
                onClick={() => navigate('/my-interests')}
            >
                <Check size={20} />
                <span>Interest Submitted</span>
            </button>
        );
    }

    return (
        <>
            <button className="interest-btn interest-btn-primary" onClick={handleInterestClick}>
                <Heart size={20} />
                <span>I Am Interested</span>
            </button>

            {/* Qualification Form Modal */}
            <QualificationFormModal
                isOpen={showQualificationModal}
                onClose={() => setShowQualificationModal(false)}
                onSubmit={handleQualificationSubmit}
                loading={loading}
            />
        </>
    );
};

export default InterestButton;
