import React, { useState, useEffect } from 'react';
import { X, TrendingUp } from 'lucide-react';
import './QualificationFormModal.css';

interface QualificationFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: QualificationData) => void;
    loading?: boolean;
}

export interface QualificationData {
    budget: string;
    buyingTimeline: string;
    paymentMethod: string;
    preferredVisitDate: string;
}

const QualificationFormModal: React.FC<QualificationFormModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    loading = false
}) => {
    const [formData, setFormData] = useState<QualificationData>({
        budget: '',
        buyingTimeline: '',
        paymentMethod: '',
        preferredVisitDate: ''
    });

    const [errors, setErrors] = useState<Partial<QualificationData>>({});
    const [liveScore, setLiveScore] = useState(0);

    // Calculate live score as user fills the form
    useEffect(() => {
        let score = 0;

        // Budget scoring (40 points)
        const budgetScores: Record<string, number> = {
            '1CR+': 40,
            '50L-1CR': 30,
            '30L-50L': 20,
            '10L-30L': 10
        };
        score += budgetScores[formData.budget] || 0;

        // Timeline scoring (40 points)
        const timelineScores: Record<string, number> = {
            IMMEDIATE: 40,
            '1-3_MONTHS': 30,
            '3-6_MONTHS': 20,
            '6+_MONTHS': 10
        };
        score += timelineScores[formData.buyingTimeline] || 0;

        // Payment scoring (20 points)
        const paymentScores: Record<string, number> = {
            CASH: 20,
            BOTH: 15,
            LOAN: 10
        };
        score += paymentScores[formData.paymentMethod] || 0;

        setLiveScore(score);
    }, [formData]);

    const handleChange = (field: keyof QualificationData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validate = (): boolean => {
        const newErrors: Partial<QualificationData> = {};

        if (!formData.budget) newErrors.budget = 'Budget is required';
        if (!formData.buyingTimeline) newErrors.buyingTimeline = 'Timeline is required';
        if (!formData.paymentMethod) newErrors.paymentMethod = 'Payment method is required';
        if (!formData.preferredVisitDate) newErrors.preferredVisitDate = 'Visit date is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (validate()) {
            onSubmit(formData);
        }
    };

    const getScoreColor = () => {
        if (liveScore >= 70) return '#22c55e'; // Green
        if (liveScore >= 40) return '#f59e0b'; // Orange
        return '#3b82f6'; // Blue
    };

    const getScoreLabel = () => {
        if (liveScore >= 70) return 'Hot Lead';
        if (liveScore >= 40) return 'Warm Lead';
        return 'Cold Lead';
    };

    if (!isOpen) return null;

    // Get today's date in YYYY-MM-DD format for min date
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="qualification-modal-overlay" onClick={onClose}>
            <div className="qualification-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="qualification-modal-header">
                    <h2>Complete Your Interest</h2>
                    <button className="qualification-modal-close" onClick={onClose} disabled={loading}>
                        <X size={24} />
                    </button>
                </div>

                <p className="qualification-modal-description">
                    Help us understand your requirements better. This will only take a minute!
                </p>

                {/* Live Score Display */}
                <div className="qualification-score-display" style={{ borderColor: getScoreColor() }}>
                    <div className="qualification-score-icon">
                        <TrendingUp size={24} style={{ color: getScoreColor() }} />
                    </div>
                    <div className="qualification-score-info">
                        <div className="qualification-score-value" style={{ color: getScoreColor() }}>
                            {liveScore}/100
                        </div>
                        <div className="qualification-score-label">{getScoreLabel()}</div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="qualification-form">
                    {/* Budget */}
                    <div className="qualification-form-group">
                        <label className="qualification-label">
                            What is your budget? <span className="required">*</span>
                        </label>
                        <select
                            className={`qualification-input ${errors.budget ? 'error' : ''}`}
                            value={formData.budget}
                            onChange={(e) => handleChange('budget', e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Select your budget</option>
                            <option value="10L-30L">₹10 Lakhs - ₹30 Lakhs</option>
                            <option value="30L-50L">₹30 Lakhs - ₹50 Lakhs</option>
                            <option value="50L-1CR">₹50 Lakhs - ₹1 Crore</option>
                            <option value="1CR+">Above ₹1 Crore</option>
                        </select>
                        {errors.budget && <span className="qualification-error">{errors.budget}</span>}
                    </div>

                    {/* Buying Timeline */}
                    <div className="qualification-form-group">
                        <label className="qualification-label">
                            When are you planning to buy? <span className="required">*</span>
                        </label>
                        <select
                            className={`qualification-input ${errors.buyingTimeline ? 'error' : ''}`}
                            value={formData.buyingTimeline}
                            onChange={(e) => handleChange('buyingTimeline', e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Select timeline</option>
                            <option value="IMMEDIATE">Immediate (Ready to buy now)</option>
                            <option value="1-3_MONTHS">1-3 Months</option>
                            <option value="3-6_MONTHS">3-6 Months</option>
                            <option value="6+_MONTHS">6+ Months</option>
                        </select>
                        {errors.buyingTimeline && (
                            <span className="qualification-error">{errors.buyingTimeline}</span>
                        )}
                    </div>

                    {/* Payment Method */}
                    <div className="qualification-form-group">
                        <label className="qualification-label">
                            Preferred payment method? <span className="required">*</span>
                        </label>
                        <div className="qualification-radio-group">
                            <label className="qualification-radio-label">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="CASH"
                                    checked={formData.paymentMethod === 'CASH'}
                                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                                    disabled={loading}
                                />
                                <span>Cash Payment</span>
                            </label>
                            <label className="qualification-radio-label">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="LOAN"
                                    checked={formData.paymentMethod === 'LOAN'}
                                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                                    disabled={loading}
                                />
                                <span>Bank Loan</span>
                            </label>
                            <label className="qualification-radio-label">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="BOTH"
                                    checked={formData.paymentMethod === 'BOTH'}
                                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                                    disabled={loading}
                                />
                                <span>Both (Cash + Loan)</span>
                            </label>
                        </div>
                        {errors.paymentMethod && (
                            <span className="qualification-error">{errors.paymentMethod}</span>
                        )}
                    </div>

                    {/* Preferred Visit Date */}
                    <div className="qualification-form-group">
                        <label className="qualification-label">
                            Preferred site visit date <span className="required">*</span>
                        </label>
                        <input
                            type="date"
                            className={`qualification-input ${errors.preferredVisitDate ? 'error' : ''}`}
                            value={formData.preferredVisitDate}
                            onChange={(e) => handleChange('preferredVisitDate', e.target.value)}
                            min={today}
                            disabled={loading}
                        />
                        {errors.preferredVisitDate && (
                            <span className="qualification-error">{errors.preferredVisitDate}</span>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="qualification-modal-footer">
                        <button
                            type="button"
                            className="qualification-btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="qualification-btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Submitting...' : 'Submit Interest'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QualificationFormModal;
