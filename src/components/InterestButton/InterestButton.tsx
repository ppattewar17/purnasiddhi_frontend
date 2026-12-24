import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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

const InterestButton: React.FC<InterestButtonProps> = ({ plotId }) => {
    const { t } = useTranslation();
    const { isAuthenticated, token } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);
    const [hasInterest, setHasInterest] = useState(false);
    const [, setInterestData] = useState<any>(null);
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
            const returnUrl = `/available-properties?plot=${plotId}`;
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
                alert(t('interest.already', 'You have already shown interest in this property.'));
            } else {
                alert(errorMessage || t('interest.failed', 'Could not send your interest. Please try again.'));
            }
        } finally {
            setLoading(false);
        }
    };

    if (checking) {
        return (
            <button className="interest-btn interest-btn-loading" disabled>
                <Loader2 size={20} className="spinner" />
                <span>{t('interest.checking', 'Checking...')}</span>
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
                <span>{t('interest.submitted', 'Interest sent')}</span>
            </button>
        );
    }

    return (
        <>
            <button className="interest-btn interest-btn-primary" onClick={handleInterestClick}>
                <Heart size={20} />
                <span>{t('interest.cta', 'I am interested')}</span>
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
