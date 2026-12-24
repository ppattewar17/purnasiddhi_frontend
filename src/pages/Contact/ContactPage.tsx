import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from 'lucide-react';
import '../../styles/site.css';
// Older shared styles: other pages still use some of these class names
import './ContactPage.css';
import './ContactView.css';

// All contact details in one place. Update these to change them everywhere on the page.
const CONTACT = {
    phones: ['+91 98765 43210', '+91 87654 32109'],
    emails: ['info@purnasiddhi.com', 'support@purnasiddhi.com'],
    whatsapp: '919876543210',
    officeLine1: 'Hinjewadi Phase 2, Pune',
    officeLine2: 'Maharashtra 411057, India',
    mapQuery: 'Hinjewadi Phase 2, Pune, Maharashtra 411057',
    // Social pages are shown only once a real link is filled in
    socials: [
        { name: 'Facebook', url: '' },
        { name: 'Instagram', url: '' },
        { name: 'LinkedIn', url: '' },
        { name: 'YouTube', url: '' }
    ]
};

const telHref = (phone: string) => `tel:${phone.replace(/[^+0-9]/g, '')}`;
const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapQuery)}`;
const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapQuery)}&output=embed`;

const EMPTY_FORM = { name: '', email: '', phone: '', subject: '', message: '' };

const ContactPage: React.FC = () => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Same as before: the form is not connected to the backend yet
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
            setFormData(EMPTY_FORM);
            setTimeout(() => setSubmitted(false), 5000);
        }, 1500);
    };

    const subjects = [
        ['general', t('contact.sub_general', 'General enquiry')],
        ['property-buying', t('contact.sub_buying', 'Buying a property')],
        ['property-selling', t('contact.sub_selling', 'Selling a property')],
        ['investment', t('contact.sub_investment', 'Investment opportunity')],
        ['partnership', t('contact.sub_partnership', 'Partnership')],
        ['verification', t('contact.sub_verification', 'Property verification')],
        ['nri-services', t('contact.sub_nri', 'NRI services')],
        ['legal-support', t('contact.sub_legal', 'Legal support')],
        ['development', t('contact.sub_development', 'Property development')],
        ['agent-partner', t('contact.sub_agent', 'Agent partnership')],
        ['other', t('contact.sub_other', 'Other')]
    ];

    const socials = CONTACT.socials.filter((s) => s.url);

    return (
        <div className="site ct">
            <section className="site-hero has-overlap">
                <div className="site-hero-inner">
                    <span className="site-eyebrow">
                        <MessageCircle size={16} />
                        {t('common.tagline')}
                    </span>
                    <h1>{t('contact.title', 'Get in touch')}</h1>
                    <p className="site-hero-sub">
                        {t('contact.sub', 'Have a question about a property or a service? Call, write or send us a message and we will get back to you.')}
                    </p>
                </div>
            </section>

            {/* Contact cards overlapping the hero */}
            <div className="site-overlap">
                <div className="ct-cards">
                    <div className="site-card ct-card">
                        <span className="site-icon solid"><Phone size={20} /></span>
                        <h3>{t('contact.call', 'Call us')}</h3>
                        {CONTACT.phones.map((p) => (
                            <a key={p} href={telHref(p)} className="ct-link">{p}</a>
                        ))}
                    </div>
                    <div className="site-card ct-card">
                        <span className="site-icon solid"><Mail size={20} /></span>
                        <h3>{t('contact.email', 'Email us')}</h3>
                        {CONTACT.emails.map((m) => (
                            <a key={m} href={`mailto:${m}`} className="ct-link">{m}</a>
                        ))}
                    </div>
                    <div className="site-card ct-card">
                        <span className="site-icon solid"><MapPin size={20} /></span>
                        <h3>{t('contact.visit', 'Visit our office')}</h3>
                        <span className="ct-text">{CONTACT.officeLine1}</span>
                        <span className="ct-text muted">{CONTACT.officeLine2}</span>
                    </div>
                    <div className="site-card ct-card">
                        <span className="site-icon solid"><Clock size={20} /></span>
                        <h3>{t('contact.hours', 'Office hours')}</h3>
                        <span className="ct-text">{t('contact.hours_week', 'Mon to Sat: 9:00 AM to 7:00 PM')}</span>
                        <span className="ct-text muted">{t('contact.hours_sun', 'Sunday: 10:00 AM to 5:00 PM')}</span>
                    </div>
                </div>
            </div>

            <section className="site-section">
                <div className="site-container ct-main">
                    {/* Message form */}
                    <div className="site-card ct-form-card">
                        <h2>{t('contact.form_title', 'Send us a message')}</h2>
                        <p className="ct-form-sub">{t('contact.form_sub', 'Fill in the form and we will get back to you within 24 hours.')}</p>

                        {submitted && (
                            <div className="ct-success">
                                <CheckCircle2 size={20} />
                                <span>{t('contact.sent', 'Thank you! Your message has been sent. We will get back to you soon.')}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="ct-form">
                            <div className="ct-row">
                                <div className="site-field">
                                    <label htmlFor="ct-name">{t('contact.name', 'Full name')} <span className="req">*</span></label>
                                    <input id="ct-name" className="site-input" type="text" name="name" value={formData.name} onChange={handleChange} required disabled={loading} placeholder={t('contact.name_ph', 'Your full name')} />
                                </div>
                                <div className="site-field">
                                    <label htmlFor="ct-email">{t('contact.email_label', 'Email address')} <span className="req">*</span></label>
                                    <input id="ct-email" className="site-input" type="email" name="email" value={formData.email} onChange={handleChange} required disabled={loading} placeholder="you@example.com" />
                                </div>
                            </div>
                            <div className="ct-row">
                                <div className="site-field">
                                    <label htmlFor="ct-phone">{t('contact.phone', 'Phone number')}</label>
                                    <input id="ct-phone" className="site-input" type="tel" name="phone" value={formData.phone} onChange={handleChange} disabled={loading} placeholder={t('contact.phone_ph', '10-digit mobile number')} />
                                </div>
                                <div className="site-field">
                                    <label htmlFor="ct-subject">{t('contact.subject', 'Subject')} <span className="req">*</span></label>
                                    <select id="ct-subject" className="site-input" name="subject" value={formData.subject} onChange={handleChange} required disabled={loading}>
                                        <option value="">{t('contact.subject_ph', 'Choose a subject')}</option>
                                        {subjects.map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="site-field">
                                <label htmlFor="ct-message">{t('contact.message', 'Message')} <span className="req">*</span></label>
                                <textarea id="ct-message" className="site-input" name="message" value={formData.message} onChange={handleChange} required rows={6} disabled={loading} placeholder={t('contact.message_ph', 'Tell us what you are looking for...')} />
                            </div>
                            <button type="submit" className="site-btn site-btn-primary ct-submit" disabled={loading}>
                                <Send size={18} />
                                {loading ? t('contact.sending', 'Sending...') : t('contact.send', 'Send message')}
                            </button>
                        </form>
                    </div>

                    {/* Side panel */}
                    <aside className="ct-side">
                        <div className="ct-quick">
                            <h3>{t('contact.quick_title', 'Need help right now?')}</h3>
                            <p>{t('contact.quick_text', 'Call or WhatsApp our team for urgent questions.')}</p>
                            <a href={telHref(CONTACT.phones[0])} className="site-btn site-btn-accent ct-full">
                                <Phone size={18} /> {t('contact.call_now', 'Call now')}
                            </a>
                            <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-outline-light ct-full">
                                <MessageCircle size={18} /> WhatsApp
                            </a>
                        </div>

                        <div className="site-card">
                            <h3>{t('contact.looking_for', 'Looking for a service?')}</h3>
                            <p className="ct-side-text">{t('contact.looking_text', 'Most requests are quicker through the service forms.')}</p>
                            <div className="ct-shortcuts">
                                <Link to="/plot-services">{t('home.svc_plot', 'Plot Services')} <ArrowRight size={15} /></Link>
                                <Link to="/flat-services">{t('home.svc_flat', 'Flat Services')} <ArrowRight size={15} /></Link>
                                <Link to="/verification/new">{t('home.svc_verify', 'Property Verification')} <ArrowRight size={15} /></Link>
                                <Link to="/services">{t('home.all_services', 'See all services')} <ArrowRight size={15} /></Link>
                            </div>
                        </div>

                        {socials.length > 0 && (
                            <div className="site-card">
                                <h3>{t('contact.follow', 'Follow us')}</h3>
                                <div className="ct-socials">
                                    {socials.map((s) => (
                                        <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="site-chip">{s.name}</a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </section>

            {/* Map */}
            <section className="site-section site-section-alt">
                <div className="site-container">
                    <div className="site-head">
                        <h2>{t('contact.map_title', 'Find our office')}</h2>
                        <p>{CONTACT.mapQuery}</p>
                    </div>
                    <div className="ct-map">
                        <iframe title={t('contact.map_title', 'Find our office')} src={mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                        <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-primary ct-directions">
                            <Navigation size={18} /> {t('contact.directions', 'Get directions')}
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ContactPage;
