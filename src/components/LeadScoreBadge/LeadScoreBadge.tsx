import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './LeadScoreBadge.css';

interface LeadScoreBadgeProps {
    score: number;
    size?: 'small' | 'medium' | 'large';
    showLabel?: boolean;
}

const LeadScoreBadge: React.FC<LeadScoreBadgeProps> = ({
    score,
    size = 'medium',
    showLabel = true
}) => {
    const getScoreColor = () => {
        if (score >= 70) return '#22c55e'; // Green - Hot
        if (score >= 40) return '#f59e0b'; // Orange - Warm
        return '#3b82f6'; // Blue - Cold
    };

    const getScoreCategory = () => {
        if (score >= 70) return 'HOT';
        if (score >= 40) return 'WARM';
        return 'COLD';
    };

    const getScoreIcon = () => {
        if (score >= 70) return <TrendingUp size={size === 'small' ? 14 : size === 'medium' ? 16 : 20} />;
        if (score >= 40) return <Minus size={size === 'small' ? 14 : size === 'medium' ? 16 : 20} />;
        return <TrendingDown size={size === 'small' ? 14 : size === 'medium' ? 16 : 20} />;
    };

    const scoreColor = getScoreColor();
    const scoreCategory = getScoreCategory();

    return (
        <div className={`lead-score-badge lead-score-badge-${size}`}>
            <div
                className="lead-score-badge-container"
                style={{
                    backgroundColor: `${scoreColor}15`,
                    borderColor: scoreColor
                }}
            >
                <div className="lead-score-icon" style={{ color: scoreColor }}>
                    {getScoreIcon()}
                </div>
                <div className="lead-score-content">
                    <div className="lead-score-value" style={{ color: scoreColor }}>
                        {score}
                    </div>
                    {showLabel && (
                        <div className="lead-score-label" style={{ color: scoreColor }}>
                            {scoreCategory}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeadScoreBadge;
