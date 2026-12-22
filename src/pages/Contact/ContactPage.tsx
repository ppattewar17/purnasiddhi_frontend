import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, MessageSquare, HeadphonesIcon, Building2 } from 'lucide-react';
import './ContactPage.css';

const ContactPage: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });

    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: ''
            });

            setTimeout(() => setSubmitted(false), 5000);
        }, 1500);
    };

    return (
        <div className="contact-page">
            {/* Hero Section */}
            <div className="contact-hero">
                <h1>Get In Touch</h1>
                <p>Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
            </div>

            <div className="contact-container">
                {/* Contact Info Cards */}
                <div className="contact-info-grid">
                    <div className="info-card">
                        <div className="info-icon">
                            <Phone size={32} />
                        </div>
                        <h3>Call Us</h3>
                        <p className="info-primary">+91 98765 43210</p>
                        <p className="info-secondary">+91 87654 32109</p>
                        <p className="info-note">Mon-Sat: 9 AM - 7 PM</p>
                    </div>

                    <div className="info-card">
                        <div className="info-icon">
                            <Mail size={32} />
                        </div>
                        <h3>Email Us</h3>
                        <p className="info-primary">info@purnasiddhi.com</p>
                        <p className="info-secondary">support@purnasiddhi.com</p>
                        <p className="info-note">24/7 Email Support</p>
                    </div>

                    <div className="info-card">
                        <div className="info-icon">
                            <MapPin size={32} />
                        </div>
                        <h3>Visit Office</h3>
                        <p className="info-primary">Purnasiddhi Developers & Investors</p>
                        <p className="info-secondary">Hinjewadi Phase 2, Pune</p>
                        <p className="info-note">Maharashtra 411057, India</p>
                    </div>

                    <div className="info-card">
                        <div className="info-icon">
                            <Clock size={32} />
                        </div>
                        <h3>Business Hours</h3>
                        <p className="info-primary">Mon - Sat: 9:00 AM - 7:00 PM</p>
                        <p className="info-secondary">Sunday: 10:00 AM - 5:00 PM</p>
                        <p className="info-note">Closed on National Holidays</p>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="contact-content-grid">
                    {/* Contact Form */}
                    <div className="contact-form-section">
                        <div className="form-header">
                            <MessageSquare size={32} />
                            <h2>Send Us a Message</h2>
                            <p>Fill out the form below and we'll get back to you within 24 hours.</p>
                        </div>

                        {submitted && (
                            <div className="success-message">
                                <Send size={24} />
                                <p>Thank you! Your message has been sent successfully. We'll get back to you soon.</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="contact-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your full name"
                                        disabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address <span className="required">*</span></label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="your.email@example.com"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="10-digit mobile number"
                                        disabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Subject <span className="required">*</span></label>
                                    <select
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        disabled={loading}
                                    >
                                        <option value="">Select a subject</option>
                                        <option value="general">General Inquiry</option>
                                        <option value="property-buying">Property Buying</option>
                                        <option value="property-selling">Property Selling</option>
                                        <option value="investment">Investment Opportunity</option>
                                        <option value="partnership">Partnership</option>
                                        <option value="verification">Property Verification</option>
                                        <option value="nri-services">NRI Services</option>
                                        <option value="legal-support">Legal Support</option>
                                        <option value="development">Property Development</option>
                                        <option value="agent-partner">Agent Partnership</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Message <span className="required">*</span></label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows={6}
                                    placeholder="Tell us about your inquiry..."
                                    disabled={loading}
                                />
                            </div>

                            <button type="submit" className="submit-btn" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send size={20} />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Additional Info Sidebar */}
                    <div className="contact-sidebar">
                        {/* Quick Support */}
                        <div className="sidebar-card">
                            <div className="sidebar-icon">
                                <HeadphonesIcon size={28} />
                            </div>
                            <h3>Need Immediate Assistance?</h3>
                            <p>Call our customer support team directly for urgent queries.</p>
                            <a href="tel:+919876543210" className="support-btn">
                                <Phone size={18} />
                                Call Now: +91 98765 43210
                            </a>
                        </div>

                        {/* Services Overview */}
                        <div className="sidebar-card">
                            <div className="sidebar-icon">
                                <Building2 size={28} />
                            </div>
                            <h3>Our Services</h3>
                            <ul className="services-list">
                                <li>🏘️ Property Buying & Selling</li>
                                <li>📋 Legal Verification</li>
                                <li>💼 Investment & Partnerships</li>
                                <li>✈️ NRI Services</li>
                                <li>🏗️ Property Development</li>
                                <li>⚖️ Legal Support</li>
                                <li>🧭 Vastu Consultation</li>
                                <li>👥 Agent Partnership</li>
                            </ul>
                            <a href="/services" className="services-link">
                                View All Services →
                            </a>
                        </div>

                        {/* FAQ Link */}
                        <div className="sidebar-card faq-card">
                            <h3>Frequently Asked Questions</h3>
                            <p>Find quick answers to common questions about our services and processes.</p>
                            <button className="faq-btn" onClick={() => window.location.href = '/services'}>
                                Browse FAQ
                            </button>
                        </div>
                    </div>
                </div>

                {/* Map Section */}
                <div className="map-section">
                    <h2>Find Us on Map</h2>
                    <div className="map-placeholder">
                        <div className="map-content">
                            <MapPin size={48} />
                            <h3>Office Location</h3>
                            <p>Hinjewadi Phase 2, Pune, Maharashtra 411057</p>
                            <button className="directions-btn">
                                Get Directions
                            </button>
                        </div>
                    </div>
                </div>

                {/* Alternative Contact Methods */}
                <div className="alt-contact-section">
                    <h2>Connect With Us</h2>
                    <div className="social-links">
                        <a href="#" className="social-btn">
                            <span className="social-icon">📘</span>
                            <div>
                                <div className="social-label">Facebook</div>
                                <div className="social-handle">@purnasiddhi</div>
                            </div>
                        </a>
                        <a href="#" className="social-btn">
                            <span className="social-icon">📷</span>
                            <div>
                                <div className="social-label">Instagram</div>
                                <div className="social-handle">@purnasiddhi_properties</div>
                            </div>
                        </a>
                        <a href="#" className="social-btn">
                            <span className="social-icon">💼</span>
                            <div>
                                <div className="social-label">LinkedIn</div>
                                <div className="social-handle">purnasiddhi-developers</div>
                            </div>
                        </a>
                        <a href="#" className="social-btn">
                            <span className="social-icon">✖️</span>
                            <div>
                                <div className="social-label">Twitter</div>
                                <div className="social-handle">@purnasiddhi</div>
                            </div>
                        </a>
                        <a href="#" className="social-btn">
                            <span className="social-icon">▶️</span>
                            <div>
                                <div className="social-label">YouTube</div>
                                <div className="social-handle">Purnasiddhi Properties</div>
                            </div>
                        </a>
                        <a href="#" className="social-btn">
                            <span className="social-icon">💬</span>
                            <div>
                                <div className="social-label">WhatsApp</div>
                                <div className="social-handle">+91 98765 43210</div>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
