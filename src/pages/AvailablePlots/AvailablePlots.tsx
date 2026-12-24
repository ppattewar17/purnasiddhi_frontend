import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Search,
    MapPin,
    Eye,
    X,
    Building2,
    ImageOff,
    ChevronLeft,
    ChevronRight,
    LandPlot,
    Layers,
    Home as HomeIcon,
    RotateCcw,
    Info
} from 'lucide-react';
import {
    publicPlotsService,
    photoUrl,
    PublicPlot,
    PropertyCategory
} from '../../services/publicPlotsService';
import InterestButton from '../../components/InterestButton/InterestButton';
import '../../styles/site.css';
// Older shared styles: other pages still use some of these class names
import './AvailablePlots.css';
import './AvailablePlotsView.css';

type CategoryFilter = 'ALL' | PropertyCategory;

const parseCategoryParam = (value: string | null): CategoryFilter => {
    const upper = (value || '').toUpperCase();
    return upper === 'PLOT' || upper === 'FLAT' ? upper : 'ALL';
};

const placeOf = (p: PublicPlot) => [p.publicArea, p.publicCity].filter(Boolean).join(', ');
const isFlat = (p: PublicPlot) => p.category === 'FLAT' || p.service === 'FLAT_SERVICES';
const hasDetails = (p: PublicPlot) => p.visibility === 'MEDIUM' || p.visibility === 'HIGH';

const formatServiceType = (type: string) =>
    type
        .split('_')
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(' ');

const formatPrice = (value?: string | number) => {
    if (value === undefined || value === null || value === '') return null;
    const num = Number(String(value).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num) || num <= 0 || /[a-z]/i.test(String(value))) return String(value);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2).replace(/\.?0+$/, '')} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2).replace(/\.?0+$/, '')} L`;
    return `₹${num.toLocaleString('en-IN')}`;
};

const PUNE_AREAS = [
    'Akurdi', 'Alandi', 'Ambegaon', 'Aundh', 'Balaji Nagar', 'Balewadi', 'Baner', 'Bavdhan', 'Bharati Vidyapeeth',
    'Bhosari', 'Bibwewadi', 'Camp', 'Chakan', 'Chinchwad', 'Deccan', 'Dehu Road', 'Dhankawadi', 'Dhanori', 'Dhayari',
    'Fursungi', 'Gultekdi', 'Hadapsar', 'Hinjewadi', 'Kalyani Nagar', 'Karve Nagar', 'Kasarwadi', 'Kasba Peth',
    'Katraj', 'Khadakwasla', 'Kharadi', 'Kondhwa', 'Koregaon Park', 'Kothrud', 'Kothrud Depot', 'Lavasa', 'Lohegaon',
    'Lonavala', 'Maan', 'Magarpatta', 'Manjri', 'Market Yard', 'Model Colony', 'Mohammed Wadi', 'Moshi', 'Mulshi',
    'NIBM', 'Nagar Road', 'Nanded', 'Narayan Peth', 'Narhe', 'Nigdi', 'Pashan', 'Paud Road', 'Phursungi', 'Pimple Saudagar',
    'Pimpri', 'Pimpri Station', 'Pirangut', 'Pune Station', 'Pune University', 'Rahatani', 'Rasta Peth', 'Sadashiv Peth',
    'Sahakarnagar', 'Salisbury Park', 'Sangvi', 'Shaniwar Peth', 'Shivajinagar', 'Sinhagad Road', 'Sopan Baug', 'Sus',
    'Swargate', 'Talegaon', 'Talegaon Dabhade', 'Thergaon', 'Tingre Nagar', 'Undri', 'Vadgaon Budruk', 'Vadgaon Sheri',
    'Viman Nagar', 'Vishal Nagar', 'Wagholi', 'Wakad', 'Wanowrie', 'Warje', 'Yerawada'
];

// Photo carousel for the flat detail popup
const FlatGallery: React.FC<{ plot: PublicPlot }> = ({ plot }) => {
    const { t } = useTranslation();
    const photos = plot.photos || [];
    const [index, setIndex] = useState(0);

    useEffect(() => setIndex(0), [plot._id]);

    if (photos.length === 0) {
        return (
            <div className="apx-gallery-empty">
                <ImageOff size={28} />
                <span>{hasDetails(plot) ? t('props.no_photos_flat', 'No photos uploaded for this flat') : t('props.photos_request', 'Photos are shared on request')}</span>
            </div>
        );
    }

    const go = (delta: number) => setIndex((i) => (i + delta + photos.length) % photos.length);

    return (
        <div className="apx-gallery">
            <div className="apx-gallery-main">
                <img src={photoUrl(photos[index])} alt={`${index + 1}`} />
                {photos.length > 1 && (
                    <>
                        <button className="apx-gallery-nav prev" onClick={() => go(-1)} aria-label="Previous photo">
                            <ChevronLeft size={20} />
                        </button>
                        <button className="apx-gallery-nav next" onClick={() => go(1)} aria-label="Next photo">
                            <ChevronRight size={20} />
                        </button>
                        <span className="apx-gallery-count">{index + 1} / {photos.length}</span>
                    </>
                )}
            </div>
            {photos.length > 1 && (
                <div className="apx-gallery-thumbs">
                    {photos.map((photo, i) => (
                        <button key={photo.filename} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`Photo ${i + 1}`}>
                            <img src={photoUrl(photo)} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const Field: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) =>
    value === undefined || value === null || value === '' ? null : (
        <div className="apx-field">
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );

const AvailablePlots: React.FC = () => {
    const { t } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchArea, setSearchArea] = useState('');
    const [searchCity, setSearchCity] = useState('');
    const [category, setCategory] = useState<CategoryFilter>(() => parseCategoryParam(searchParams.get('type')));
    const [plots, setPlots] = useState<PublicPlot[]>([]);
    const [loading, setLoading] = useState(false);
    // What the results show: the latest listings, or a search
    const [resultLabel, setResultLabel] = useState<'latest' | 'search'>('latest');
    const [selectedPlot, setSelectedPlot] = useState<PublicPlot | null>(null);
    const [popularAreas, setPopularAreas] = useState<Array<{ area: string; city: string; count: number }>>([]);
    const [useCustomArea, setUseCustomArea] = useState(false);

    const categoryParam = category === 'ALL' ? undefined : category;

    const listingTitle = (p: PublicPlot) => {
        if (isFlat(p)) return p.bhkType ? `${p.bhkType} ${t('props.flat', 'Flat')}` : t('props.flat', 'Flat');
        if (p.subService === 'LEASE_PLOT') return t('props.plot_lease', 'Plot for lease');
        return t('props.plot_sale', 'Plot for sale');
    };

    // Furnishing is saved as the form's English label (e.g. Semi-Furnished)
    const furnishingLabel = (value: string) => {
        const key = value.toLowerCase().replace(/[^a-z]/g, '');
        if (key === 'unfurnished') return t('props.unfurnished', 'Unfurnished');
        if (key === 'semifurnished') return t('props.semi_furnished', 'Semi-furnished');
        if (key === 'fullyfurnished' || key === 'furnished') return t('props.fully_furnished', 'Fully furnished');
        return formatServiceType(value);
    };

    const kindLabel = (p: PublicPlot) =>
        isFlat(p)
            ? p.listingType === 'RENT' ? t('props.flat_rent', 'Flat · For rent') : t('props.flat_sale', 'Flat · For sale')
            : t('props.plot', 'Plot');

    useEffect(() => {
        let cancelled = false;
        publicPlotsService
            .getPopularAreas(categoryParam)
            .then((response) => {
                if (!cancelled && response.success && response.data) setPopularAreas(response.data.areas || []);
            })
            .catch((error) => console.error('Failed to fetch popular areas:', error));
        return () => {
            cancelled = true;
        };
    }, [categoryParam]);

    // Returning from sign-in (/available-properties?plot=<id>) reopens that listing
    useEffect(() => {
        const plotParam = searchParams.get('plot');
        if (!plotParam) return;
        publicPlotsService
            .getPlotDetails(plotParam)
            .then((response) => {
                if (response.success && response.data) setSelectedPlot(response.data.plot);
            })
            .catch(() => undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const runSearch = useCallback(async (area: string, city: string, cat: CategoryFilter) => {
        setLoading(true);
        try {
            const response = await publicPlotsService.searchPlots({
                area: area.trim() || undefined,
                city: city.trim() || undefined,
                category: cat === 'ALL' ? undefined : cat
            });
            if (response.success && response.data) setPlots(response.data.plots || []);
            setResultLabel(area.trim() || city.trim() ? 'search' : 'latest');
        } catch (error) {
            console.error('Search failed:', error);
            setPlots([]);
        } finally {
            setLoading(false);
        }
    }, []);

    // Show the latest listings straight away
    useEffect(() => {
        runSearch('', '', category);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSearch = () => runSearch(searchArea, searchCity, category);

    const handleCategoryChange = (next: CategoryFilter) => {
        setCategory(next);
        const params = new URLSearchParams(searchParams);
        if (next === 'ALL') params.delete('type');
        else params.set('type', next.toLowerCase());
        setSearchParams(params, { replace: true });
        runSearch(searchArea, searchCity, next);
    };

    const pickArea = (area: string, city: string) => {
        setUseCustomArea(!PUNE_AREAS.includes(area));
        setSearchArea(area);
        setSearchCity(city);
        runSearch(area, city, category);
    };

    const clearSearch = () => {
        setSearchArea('');
        setSearchCity('');
        runSearch('', '', category);
    };

    const closeDetails = () => {
        setSelectedPlot(null);
        if (searchParams.has('plot')) {
            const params = new URLSearchParams(searchParams);
            params.delete('plot');
            setSearchParams(params, { replace: true });
        }
    };

    const tabs: { id: CategoryFilter; label: string; icon: React.ElementType }[] = [
        { id: 'ALL', label: t('props.tab_all', 'All'), icon: Layers },
        { id: 'PLOT', label: t('props.tab_plots', 'Plots'), icon: LandPlot },
        { id: 'FLAT', label: t('props.tab_flats', 'Flats'), icon: Building2 }
    ];

    const heading =
        resultLabel === 'latest'
            ? t('props.latest', 'Latest properties')
            : t('props.found', '{{count}} found', { count: plots.length });

    return (
        <div className="site apx">
            <section className="site-hero has-overlap">
                <div className="site-hero-inner">
                    <span className="site-eyebrow">
                        <HomeIcon size={16} />
                        {t('props.eyebrow', 'Checked by our team before listing')}
                    </span>
                    <h1>{t('props.title', 'Available properties')}</h1>
                    <p className="site-hero-sub">{t('props.sub', 'Approved plots and flats for sale and rent. Search by area or browse the latest listings.')}</p>
                </div>
            </section>

            {/* Search card */}
            <div className="site-overlap">
                <div className="apx-search">
                    <div className="apx-tabs" role="tablist">
                        {tabs.map(({ id, label, icon: Icon }) => (
                            <button key={id} role="tab" aria-selected={category === id} className={`apx-tab${category === id ? ' active' : ''}`} onClick={() => handleCategoryChange(id)}>
                                <Icon size={16} /> {label}
                            </button>
                        ))}
                    </div>
                    <div className="apx-search-row">
                        <div className="apx-input">
                            <MapPin size={18} />
                            {useCustomArea ? (
                                <input
                                    type="text"
                                    placeholder={t('props.area_ph', 'Type an area, e.g. Katraj')}
                                    value={searchArea}
                                    onChange={(e) => setSearchArea(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    aria-label={t('props.area', 'Area')}
                                />
                            ) : (
                                <select value={searchArea} onChange={(e) => setSearchArea(e.target.value)} aria-label={t('props.area', 'Area')}>
                                    <option value="">{t('props.any_area', 'Any area in Pune')}</option>
                                    {PUNE_AREAS.map((area) => (
                                        <option key={area} value={area}>{area}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div className="apx-input">
                            <HomeIcon size={18} />
                            <input
                                type="text"
                                placeholder={t('props.city_ph', 'City (optional)')}
                                value={searchCity}
                                onChange={(e) => setSearchCity(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                aria-label={t('props.city', 'City')}
                            />
                        </div>
                        <button className="site-btn site-btn-primary apx-search-btn" onClick={handleSearch} disabled={loading}>
                            <Search size={18} />
                            {loading ? t('props.searching', 'Searching...') : t('props.search', 'Search')}
                        </button>
                    </div>
                    <label className="apx-custom">
                        <input
                            type="checkbox"
                            checked={useCustomArea}
                            onChange={(e) => {
                                setUseCustomArea(e.target.checked);
                                setSearchArea('');
                            }}
                        />
                        {t('props.custom_area', 'My area is not in the list')}
                    </label>
                </div>
            </div>

            <section className="site-section apx-body">
                <div className="site-container">
                    {popularAreas.length > 0 && (
                        <div className="apx-popular">
                            <span className="apx-popular-label">{t('props.popular', 'Popular areas')}:</span>
                            {popularAreas.map((area) => (
                                <button key={`${area.area}-${area.city}`} className={`apx-area${searchArea === area.area ? ' active' : ''}`} onClick={() => pickArea(area.area, area.city)}>
                                    <MapPin size={14} /> {area.area}
                                    <span>{area.count}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="apx-results-head">
                        <h2>{heading}</h2>
                        {resultLabel === 'search' && (
                            <button className="apx-clear" onClick={clearSearch}>
                                <RotateCcw size={15} /> {t('props.show_all', 'Show all')}
                            </button>
                        )}
                    </div>

                    {loading && plots.length === 0 ? (
                        <div className="apx-grid">
                            {[0, 1, 2].map((i) => <div key={i} className="apx-skeleton" />)}
                        </div>
                    ) : plots.length > 0 ? (
                        <div className={`apx-grid${loading ? ' is-loading' : ''}`}>
                            {plots.map((plot) => {
                                const flat = isFlat(plot);
                                const cover = flat && plot.photos && plot.photos.length > 0 ? plot.photos[0] : null;
                                const price = flat ? formatPrice(plot.price) : plot.expectedPrice;
                                return (
                                    <article key={plot._id} className="apx-card" onClick={() => setSelectedPlot(plot)}>
                                        <div className={`apx-cover ${flat ? 'flat' : 'plot'}`}>
                                            {cover ? (
                                                <img src={photoUrl(cover)} alt={listingTitle(plot)} loading="lazy" />
                                            ) : (
                                                <div className="apx-cover-empty">
                                                    {flat ? <Building2 size={34} /> : <LandPlot size={34} />}
                                                    {flat && <span>{hasDetails(plot) ? t('props.no_photos', 'No photos yet') : t('props.photos_on_request', 'Photos on request')}</span>}
                                                </div>
                                            )}
                                            <span className={`apx-kind ${flat ? 'flat' : 'plot'}`}>{kindLabel(plot)}</span>
                                            {plot.photos && plot.photos.length > 1 && <span className="apx-photos">📷 {plot.photos.length}</span>}
                                        </div>
                                        <div className="apx-card-body">
                                            <h3>{listingTitle(plot)}</h3>
                                            <p className="apx-loc"><MapPin size={15} /> {placeOf(plot)}</p>

                                            {hasDetails(plot) && (
                                                <div className="apx-specs">
                                                    {flat ? (
                                                        <>
                                                            {plot.carpetArea && <span>{plot.carpetArea} sq.ft</span>}
                                                            {plot.floor && <span>{t('props.floor', 'Floor')} {plot.floor}{plot.totalFloors ? `/${plot.totalFloors}` : ''}</span>}
                                                            {plot.furnishingStatus && <span>{furnishingLabel(plot.furnishingStatus)}</span>}
                                                        </>
                                                    ) : (
                                                        <>
                                                            {plot.plotSize && <span>{plot.plotSize}</span>}
                                                            {plot.propertyType && <span>{formatServiceType(plot.propertyType)}</span>}
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            {!hasDetails(plot) && plot.description && <p className="apx-desc">{plot.description}</p>}

                                            <div className="apx-card-foot">
                                                {plot.visibility === 'HIGH' && price ? (
                                                    <span className="apx-price">
                                                        {price}
                                                        {flat && plot.listingType === 'RENT' ? <small> {t('props.per_month', '/ month')}</small> : null}
                                                    </span>
                                                ) : (
                                                    <span className="apx-price muted">{t('props.price_request', 'Price on request')}</span>
                                                )}
                                                <span className="apx-view"><Eye size={15} /> {t('props.details', 'Details')}</span>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="apx-empty">
                            <Search size={40} />
                            <h3>{t('props.none', 'No properties found')}</h3>
                            <p>{t('props.none_text', 'Try another area, change the property type, or check back soon.')}</p>
                            {resultLabel === 'search' && (
                                <button className="site-btn site-btn-outline" onClick={clearSearch}>
                                    <RotateCcw size={16} /> {t('props.show_all', 'Show all')}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Detail popup */}
            {selectedPlot && (
                <div className="apx-overlay" onClick={closeDetails}>
                    <div className="apx-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                        <div className="apx-modal-head">
                            <div>
                                <span className={`apx-kind inline ${isFlat(selectedPlot) ? 'flat' : 'plot'}`}>{kindLabel(selectedPlot)}</span>
                                <h2>{listingTitle(selectedPlot)}</h2>
                                <p className="apx-loc"><MapPin size={15} /> {placeOf(selectedPlot)}</p>
                            </div>
                            <button className="apx-close" onClick={closeDetails} aria-label={t('props.close', 'Close')}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="apx-modal-body">
                            {isFlat(selectedPlot) && <FlatGallery plot={selectedPlot} />}

                            <div className="apx-fields">
                                <Field label={t('props.ref', 'Reference')} value={selectedPlot.caseId} />

                                {hasDetails(selectedPlot) && !isFlat(selectedPlot) && (
                                    <>
                                        <Field label={t('props.type', 'Property type')} value={selectedPlot.propertyType && formatServiceType(selectedPlot.propertyType)} />
                                        <Field label={t('props.size', 'Plot size')} value={selectedPlot.plotSize} />
                                    </>
                                )}

                                {hasDetails(selectedPlot) && isFlat(selectedPlot) && (
                                    <>
                                        <Field label={t('props.f_title', 'Title')} value={selectedPlot.title} />
                                        <Field label={t('props.carpet', 'Carpet area')} value={selectedPlot.carpetArea && `${selectedPlot.carpetArea} sq.ft`} />
                                        <Field label={t('props.builtup', 'Built-up area')} value={selectedPlot.builtUpArea && `${selectedPlot.builtUpArea} sq.ft`} />
                                        <Field label={t('props.floor', 'Floor')} value={selectedPlot.floor && `${selectedPlot.floor}${selectedPlot.totalFloors ? ` / ${selectedPlot.totalFloors}` : ''}`} />
                                        <Field label={t('props.furnishing', 'Furnishing')} value={selectedPlot.furnishingStatus && furnishingLabel(selectedPlot.furnishingStatus)} />
                                        <Field label={t('props.age', 'Property age')} value={selectedPlot.propertyAge} />
                                        <Field label={t('props.parking', 'Parking')} value={selectedPlot.parkingSpaces} />
                                    </>
                                )}

                                {selectedPlot.visibility === 'HIGH' && !isFlat(selectedPlot) && (
                                    <>
                                        <Field label={t('props.expected_price', 'Expected price')} value={selectedPlot.expectedPrice} />
                                        <Field label={t('props.road', 'Road access')} value={selectedPlot.roadAccess} />
                                        {selectedPlot.hasDocuments !== undefined && (
                                            <Field label={t('props.documents', 'Documents')} value={selectedPlot.hasDocuments ? t('props.available', 'Available') : t('props.not_available', 'Not available')} />
                                        )}
                                    </>
                                )}

                                {selectedPlot.visibility === 'HIGH' && isFlat(selectedPlot) && (
                                    <>
                                        <Field
                                            label={selectedPlot.listingType === 'RENT' ? t('props.monthly_rent', 'Monthly rent') : t('props.asking_price', 'Asking price')}
                                            value={formatPrice(selectedPlot.price) && `${formatPrice(selectedPlot.price)}${selectedPlot.listingType === 'RENT' ? ` ${t('props.per_month', '/ month')}` : ''}`}
                                        />
                                        <Field label={t('props.deposit', 'Security deposit')} value={formatPrice(selectedPlot.securityDeposit)} />
                                        <Field label={t('props.maintenance', 'Maintenance')} value={formatPrice(selectedPlot.maintenanceCharges)} />
                                        <Field label={t('props.available_from', 'Available from')} value={selectedPlot.availableFrom} />
                                        <Field label={t('props.possession', 'Possession')} value={selectedPlot.possessionStatus && formatServiceType(selectedPlot.possessionStatus)} />
                                    </>
                                )}
                            </div>

                            {selectedPlot.description && (
                                <div className="apx-about">
                                    <h4>{t('props.about', 'About this property')}</h4>
                                    <p>{selectedPlot.description}</p>
                                </div>
                            )}

                            <div className="apx-note">
                                <Info size={18} />
                                <span>{t('props.note', 'For full details or to plan a visit, show your interest and our team will contact you.')}</span>
                            </div>

                            <div className="apx-interest">
                                <InterestButton plotId={selectedPlot._id} plotDetails={selectedPlot} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AvailablePlots;
