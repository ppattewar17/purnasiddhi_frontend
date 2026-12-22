import React, { useState, useEffect } from 'react';
import { Search, MapPin, Home, Maximize, Eye, X } from 'lucide-react';
import { publicPlotsService } from '../../services/publicPlotsService';
import InterestButton from '../../components/InterestButton/InterestButton';
import './AvailablePlots.css';

interface Plot {
    caseId: string;
    service: string;
    subService: string;
    visibility: 'LOW' | 'MEDIUM' | 'HIGH';
    publicArea: string;
    publicCity: string;
    propertyType?: string;
    plotSize?: string;
    expectedPrice?: string;
    description?: string;
    roadAccess?: string;
    hasDocuments?: boolean;
    metadata?: any;
}

const AvailablePlots: React.FC = () => {
    const [searchArea, setSearchArea] = useState('');
    const [searchCity, setSearchCity] = useState('');
    const [plots, setPlots] = useState<Plot[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
    const [popularAreas, setPopularAreas] = useState<Array<{ area: string; city: string; count: number }>>([]);
    const [useCustomArea, setUseCustomArea] = useState(false);

    // Pune area names
    const puneAreas = [
        'Kothrud',
        'Hinjewadi',
        'Wakad',
        'Pimple Saudagar',
        'Baner',
        'Aundh',
        'Viman Nagar',
        'Koregaon Park',
        'Kalyani Nagar',
        'Hadapsar',
        'Kharadi',
        'Wagholi',
        'Pune Station',
        'Shivajinagar',
        'Deccan',
        'Camp',
        'Pimpri',
        'Chinchwad',
        'Nigdi',
        'Akurdi',
        'Bhosari',
        'Chakan',
        'Talegaon',
        'Lonavala',
        'Pashan',
        'Bavdhan',
        'Sus',
        'Warje',
        'Karve Nagar',
        'Dhayari',
        'Sinhagad Road',
        'Katraj',
        'Kondhwa',
        'Undri',
        'Manjri',
        'Fursungi',
        'Magarpatta',
        'Wanowrie',
        'Salisbury Park',
        'Yerawada',
        'Dhanori',
        'Lohegaon',
        'Vadgaon Sheri',
        'Nagar Road',
        'Pimpri Station',
        'Kasarwadi',
        'Sangvi',
        'Rahatani',
        'Thergaon',
        'Moshi',
        'Alandi',
        'Dehu Road',
        'Talegaon Dabhade',
        'Pirangut',
        'Mulshi',
        'Lavasa',
        'Balewadi',
        'Vishal Nagar',
        'Paud Road',
        'Khadakwasla',
        'Bibwewadi',
        'Dhankawadi',
        'Narhe',
        'Ambegaon',
        'Pune University',
        'Model Colony',
        'Shaniwar Peth',
        'Sadashiv Peth',
        'Narayan Peth',
        'Kasba Peth',
        'Rasta Peth',
        'Gultekdi',
        'Sahakarnagar',
        'Kothrud Depot',
        'Market Yard',
        'Swargate',
        'Bharati Vidyapeeth',
        'Dhankawadi',
        'Balaji Nagar',
        'Nanded',
        'Tingre Nagar',
        'NIBM',
        'Mohammed Wadi',
        'Maan',
        'Phursungi',
        'Sopan Baug',
        'Vadgaon Budruk'
    ].sort();

    useEffect(() => {
        fetchPopularAreas();
    }, []);

    const fetchPopularAreas = async () => {
        try {
            const response = await publicPlotsService.getPopularAreas();
            if (response.success && response.data) {
                setPopularAreas(response.data.areas || []);
            }
        } catch (error) {
            console.error('Failed to fetch popular areas:', error);
        }
    };

    const handleSearch = async () => {
        if (!searchArea.trim()) {
            alert('Please enter an area to search');
            return;
        }

        setLoading(true);
        try {
            const response = await publicPlotsService.searchPlots({
                area: searchArea,
                city: searchCity
            });
            if (response.success && response.data) {
                setPlots(response.data.plots || []);
            }
        } catch (error) {
            console.error('Search failed:', error);
            alert('Failed to search plots. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getVisibilityBadgeColor = (visibility: string) => {
        switch (visibility) {
            case 'LOW':
                return '#ff9800';
            case 'MEDIUM':
                return '#2196f3';
            case 'HIGH':
                return '#4caf50';
            default:
                return '#757575';
        }
    };

    const formatServiceType = (type: string) => {
        return type.split('_').map(word =>
            word.charAt(0) + word.slice(1).toLowerCase()
        ).join(' ');
    };

    return (
        <div className="available-plots-page">
            <div className="available-plots-container">
                <div className="page-header">
                    <h1>Search Available Plots</h1>
                    <p>Find approved properties in your desired area</p>
                </div>

                {/* Search Section */}
                <div className="search-section">
                    <div className="search-inputs">
                        <div className="search-input-group" style={{ position: 'relative' }}>
                            <MapPin size={20} className="input-icon" />
                            {useCustomArea ? (
                                <input
                                    type="text"
                                    placeholder="Enter area (e.g., Katraj, Kothrud)"
                                    value={searchArea}
                                    onChange={(e) => setSearchArea(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                />
                            ) : (
                                <select
                                    value={searchArea}
                                    onChange={(e) => setSearchArea(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '12px 12px 12px 45px',
                                        border: '1px solid #e0e0e0',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        outline: 'none',
                                        transition: 'border-color 0.3s ease',
                                        appearance: 'none',
                                        background: 'white url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e") no-repeat',
                                        backgroundPosition: 'right 12px center',
                                        backgroundSize: '20px',
                                        cursor: 'pointer'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                                    onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                                >
                                    <option value="">Select Pune Area</option>
                                    {puneAreas.map((area, index) => (
                                        <option key={index} value={area}>{area}</option>
                                    ))}
                                </select>
                            )}
                            <label
                                style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    right: '10px',
                                    background: 'white',
                                    padding: '0 5px',
                                    fontSize: '11px',
                                    color: '#666',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    zIndex: 1
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={useCustomArea}
                                    onChange={(e) => {
                                        setUseCustomArea(e.target.checked);
                                        setSearchArea('');
                                    }}
                                    style={{ cursor: 'pointer' }}
                                />
                                <span>Custom area</span>
                            </label>
                        </div>
                        <div className="search-input-group">
                            <Home size={20} className="input-icon" />
                            <input
                                type="text"
                                placeholder="City (optional)"
                                value={searchCity}
                                onChange={(e) => setSearchCity(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <button
                            className="search-btn"
                            onClick={handleSearch}
                            disabled={loading}
                        >
                            <Search size={20} />
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>
                </div>

                {/* Popular Areas */}
                {popularAreas.length > 0 && plots.length === 0 && (
                    <div className="popular-areas-section">
                        <h3>Popular Areas</h3>
                        <div className="popular-areas-grid">
                            {popularAreas.map((area, index) => (
                                <div
                                    key={index}
                                    className="popular-area-card"
                                    onClick={() => {
                                        setSearchArea(area.area);
                                        setSearchCity(area.city);
                                    }}
                                >
                                    <MapPin size={24} />
                                    <div>
                                        <h4>{area.area}</h4>
                                        <p>{area.city}</p>
                                        <span className="plot-count">{area.count} plots</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search Results */}
                {plots.length > 0 && (
                    <div className="plots-results">
                        <h3>Found {plots.length} plot{plots.length !== 1 ? 's' : ''}</h3>
                        <div className="plots-grid">
                            {plots.map((plot) => (
                                <div key={plot.caseId} className="plot-card">
                                    <div className="plot-header">
                                        <div className="plot-id">{plot.caseId}</div>
                                        <div
                                            className="visibility-badge"
                                            style={{ background: getVisibilityBadgeColor(plot.visibility) }}
                                        >
                                            {plot.visibility}
                                        </div>
                                    </div>

                                    <h4 className="plot-type">{formatServiceType(plot.subService)}</h4>

                                    <div className="plot-location">
                                        <MapPin size={16} />
                                        <span>{plot.publicArea}, {plot.publicCity}</span>
                                    </div>

                                    {/* MEDIUM and HIGH visibility */}
                                    {(plot.visibility === 'MEDIUM' || plot.visibility === 'HIGH') && (
                                        <div className="plot-details">
                                            {plot.propertyType && (
                                                <div className="detail-item">
                                                    <strong>Type:</strong> {plot.propertyType}
                                                </div>
                                            )}
                                            {plot.plotSize && (
                                                <div className="detail-item">
                                                    <strong>Size:</strong> {plot.plotSize}
                                                </div>
                                            )}
                                            {plot.description && (
                                                <div className="detail-item">
                                                    <strong>Description:</strong> {plot.description}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* HIGH visibility only */}
                                    {plot.visibility === 'HIGH' && (
                                        <div className="plot-extended-details">
                                            {plot.expectedPrice && (
                                                <div className="detail-item price">
                                                    <strong>Price Range:</strong> {plot.expectedPrice}
                                                </div>
                                            )}
                                            {plot.roadAccess && (
                                                <div className="detail-item">
                                                    <strong>Road Access:</strong> {plot.roadAccess}
                                                </div>
                                            )}
                                            {plot.hasDocuments !== undefined && (
                                                <div className="detail-item">
                                                    <strong>Documents:</strong> {plot.hasDocuments ? 'Available' : 'Not Available'}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <button
                                        className="view-details-btn"
                                        onClick={() => setSelectedPlot(plot)}
                                    >
                                        <Eye size={16} />
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {!loading && searchArea && plots.length === 0 && (
                    <div className="empty-state">
                        <Search size={64} />
                        <h3>No plots found</h3>
                        <p>Try searching in a different area or check back later</p>
                    </div>
                )}

                {/* Plot Detail Modal */}
                {selectedPlot && (
                    <div className="modal-overlay" onClick={() => setSelectedPlot(null)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <button className="modal-close" onClick={() => setSelectedPlot(null)}>
                                <X size={24} />
                            </button>

                            <h2>Plot Details</h2>
                            <div className="modal-body">
                                <div className="modal-field">
                                    <strong>Case ID:</strong> {selectedPlot.caseId}
                                </div>
                                <div className="modal-field">
                                    <strong>Location:</strong> {selectedPlot.publicArea}, {selectedPlot.publicCity}
                                </div>
                                <div className="modal-field">
                                    <strong>Service Type:</strong> {formatServiceType(selectedPlot.subService)}
                                </div>
                                <div className="modal-field">
                                    <strong>Visibility Level:</strong>
                                    <span className="visibility-badge-inline" style={{ background: getVisibilityBadgeColor(selectedPlot.visibility) }}>
                                        {selectedPlot.visibility}
                                    </span>
                                </div>

                                {(selectedPlot.visibility === 'MEDIUM' || selectedPlot.visibility === 'HIGH') && (
                                    <>
                                        {selectedPlot.propertyType && (
                                            <div className="modal-field">
                                                <strong>Property Type:</strong> {selectedPlot.propertyType}
                                            </div>
                                        )}
                                        {selectedPlot.plotSize && (
                                            <div className="modal-field">
                                                <strong>Plot Size:</strong> {selectedPlot.plotSize}
                                            </div>
                                        )}
                                        {selectedPlot.description && (
                                            <div className="modal-field">
                                                <strong>Description:</strong> {selectedPlot.description}
                                            </div>
                                        )}
                                    </>
                                )}

                                {selectedPlot.visibility === 'HIGH' && (
                                    <>
                                        {selectedPlot.expectedPrice && (
                                            <div className="modal-field">
                                                <strong>Expected Price:</strong> {selectedPlot.expectedPrice}
                                            </div>
                                        )}
                                        {selectedPlot.roadAccess && (
                                            <div className="modal-field">
                                                <strong>Road Access:</strong> {selectedPlot.roadAccess}
                                            </div>
                                        )}
                                        {selectedPlot.hasDocuments !== undefined && (
                                            <div className="modal-field">
                                                <strong>Documents:</strong> {selectedPlot.hasDocuments ? 'Available' : 'Not Available'}
                                            </div>
                                        )}
                                    </>
                                )}

                                <div className="modal-info">
                                    <p><strong>Note:</strong> For complete details and to schedule a visit, please contact our support team.</p>
                                </div>

                                {/* Interest Button - Prominent Display */}
                                <div style={{
                                    marginTop: '24px',
                                    paddingTop: '20px',
                                    borderTop: '1px solid #e0e0e0',
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <InterestButton plotId={selectedPlot._id} plotDetails={selectedPlot} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AvailablePlots;
