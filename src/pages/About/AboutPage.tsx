import React from 'react';
import { Building2, Users, Award, Target, TrendingUp, Shield, Heart, Zap } from 'lucide-react';
import './AboutPage.css';

const AboutPage: React.FC = () => {
    return (
        <div className="about-page">
            {/* Hero Section */}
            <div className="about-hero">
                <div className="about-hero-content">
                    <h1>About Purnasiddhi</h1>
                    <p className="tagline">One Call. Complete Property Solution.</p>
                    <p className="hero-description">
                        Transforming property dreams into reality through innovative solutions and unwavering commitment to excellence.
                    </p>
                </div>
            </div>

            <div className="about-container">
                {/* Vision & Mission */}
                <section className="about-section vision-mission">
                    <div className="vm-card">
                        <div className="vm-icon"><Target size={48} /></div>
                        <h2>Our Vision</h2>
                        <p>
                            To be the most trusted and comprehensive property service platform, revolutionizing how people buy, 
                            sell, invest, and manage properties across India.
                        </p>
                    </div>
                    <div className="vm-card">
                        <div className="vm-icon"><Zap size={48} /></div>
                        <h2>Our Mission</h2>
                        <p>
                            To simplify the complex world of real estate by providing seamless, transparent, and reliable 
                            end-to-end property solutions that empower every customer to make confident decisions.
                        </p>
                    </div>
                </section>

                {/* Who We Are */}
                <section className="about-section who-we-are">
                    <div className="section-header">
                        <Building2 size={40} />
                        <h2>Who We Are</h2>
                    </div>
                    <div className="content-grid">
                        <div className="content-text">
                            <p>
                                <strong>Purnasiddhi Developers & Investors</strong> is a full-service property solutions platform 
                                that brings together buyers, sellers, investors, and developers under one unified ecosystem.
                            </p>
                            <p>
                                We understand that property transactions are more than just deals—they're life-changing decisions. 
                                That's why we've built a platform that handles every aspect of property services:
                            </p>
                            <ul>
                                <li>🏡 <strong>Buying & Selling:</strong> Residential plots, flats, and commercial properties</li>
                                <li>✅ <strong>Verification Services:</strong> Complete property documentation and legal verification</li>
                                <li>💼 <strong>Investment Opportunities:</strong> Partnerships, joint ventures, and land development</li>
                                <li>✈️ <strong>NRI Services:</strong> Specialized support for Non-Resident Indians</li>
                                <li>🏗️ <strong>Development:</strong> Farmhouse construction, garden development, and infrastructure</li>
                                <li>⚖️ <strong>Legal Support:</strong> Documentation, advocate coordination, and compliance</li>
                                <li>🧭 <strong>Advisory Services:</strong> Vastu consultation and site planning</li>
                                <li>👥 <strong>Partner Network:</strong> Connect with verified agents and local partners</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* What Makes Us Different */}
                <section className="about-section differentiators">
                    <div className="section-header">
                        <Award size={40} />
                        <h2>What Makes Us Different</h2>
                    </div>
                    <div className="diff-grid">
                        <div className="diff-card">
                            <div className="diff-icon"><Shield size={32} /></div>
                            <h3>Complete Transparency</h3>
                            <p>Every property detail, document, and transaction is clear and verified. No hidden surprises.</p>
                        </div>
                        <div className="diff-card">
                            <div className="diff-icon"><Zap size={32} /></div>
                            <h3>One-Stop Solution</h3>
                            <p>From property search to final registration—everything you need under one roof.</p>
                        </div>
                        <div className="diff-card">
                            <div className="diff-icon"><Users size={32} /></div>
                            <h3>Expert Team</h3>
                            <p>Experienced professionals in real estate, legal, finance, and construction domains.</p>
                        </div>
                        <div className="diff-card">
                            <div className="diff-icon"><TrendingUp size={32} /></div>
                            <h3>Growth Focused</h3>
                            <p>We don't just facilitate transactions—we help you build wealth through smart property decisions.</p>
                        </div>
                        <div className="diff-card">
                            <div className="diff-icon"><Heart size={32} /></div>
                            <h3>Customer First</h3>
                            <p>Your success is our success. Personalized service tailored to your unique requirements.</p>
                        </div>
                        <div className="diff-card">
                            <div className="diff-icon"><Building2 size={32} /></div>
                            <h3>Verified Network</h3>
                            <p>Strong network of verified properties, developers, and service providers.</p>
                        </div>
                    </div>
                </section>

                {/* Our Services Spectrum */}
                <section className="about-section services-spectrum">
                    <div className="section-header">
                        <h2>Comprehensive Service Ecosystem</h2>
                    </div>
                    <div className="spectrum-grid">
                        <div className="spectrum-category">
                            <h3>🏘️ Property Transactions</h3>
                            <ul>
                                <li>Plot Services (Buy, Sell, Rent, Sole Selling)</li>
                                <li>Flat Services (New, Resale, Under Construction)</li>
                                <li>Commercial Properties</li>
                                <li>Farmhouse & Agricultural Land</li>
                            </ul>
                        </div>
                        <div className="spectrum-category">
                            <h3>📋 Documentation & Verification</h3>
                            <ul>
                                <li>7/12 Extract & 8A Verification</li>
                                <li>Property Search Reports</li>
                                <li>Zone Certificates & Village Maps</li>
                                <li>Legal Verification & Title Check</li>
                                <li>Government Measurement Coordination</li>
                            </ul>
                        </div>
                        <div className="spectrum-category">
                            <h3>🤝 Investment & Partnerships</h3>
                            <ul>
                                <li>Land Owner Partnerships</li>
                                <li>Joint Ventures (JV)</li>
                                <li>Investment in Development Projects</li>
                                <li>Company Partnerships</li>
                                <li>Sole Selling Agreements</li>
                            </ul>
                        </div>
                        <div className="spectrum-category">
                            <h3>🏗️ Development Services</h3>
                            <ul>
                                <li>Farmhouse Construction</li>
                                <li>Garden & Landscaping</li>
                                <li>Swimming Pools & Amenities</li>
                                <li>Compound Walls & Gates</li>
                                <li>Solar & Infrastructure</li>
                            </ul>
                        </div>
                        <div className="spectrum-category">
                            <h3>⚖️ Legal & Advisory</h3>
                            <ul>
                                <li>Legal Documentation Assistance</li>
                                <li>Advocate Review & Coordination</li>
                                <li>Vastu Consultation</li>
                                <li>Site Visit & Measurement</li>
                                <li>Property Management</li>
                            </ul>
                        </div>
                        <div className="spectrum-category">
                            <h3>✈️ Specialized Services</h3>
                            <ul>
                                <li>NRI Property Services</li>
                                <li>Agent / Local Partner Program</li>
                                <li>Property Investment Advisory</li>
                                <li>Custom Requirements</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Why Choose Us */}
                <section className="about-section why-choose">
                    <div className="section-header">
                        <h2>Why Thousands Choose Purnasiddhi</h2>
                    </div>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-number">10,000+</div>
                            <div className="stat-label">Happy Customers</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">2,500+</div>
                            <div className="stat-label">Properties Listed</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">1,000+</div>
                            <div className="stat-label">Successful Transactions</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">50+</div>
                            <div className="stat-label">Partner Agents</div>
                        </div>
                    </div>
                    <div className="benefits-list">
                        <div className="benefit-item">
                            <div className="benefit-icon">✅</div>
                            <div>
                                <h4>Complete Transparency</h4>
                                <p>Every detail, document, and process is transparent. You know exactly what you're getting.</p>
                            </div>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon">⚡</div>
                            <div>
                                <h4>Fast & Efficient</h4>
                                <p>Streamlined processes that save you time and eliminate unnecessary delays.</p>
                            </div>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon">🛡️</div>
                            <div>
                                <h4>100% Legal Compliance</h4>
                                <p>All properties and transactions are legally verified and compliant with regulations.</p>
                            </div>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon">💰</div>
                            <div>
                                <h4>Value for Money</h4>
                                <p>Competitive pricing with no hidden charges. Best value in the market.</p>
                            </div>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon">🤝</div>
                            <div>
                                <h4>Dedicated Support</h4>
                                <p>Personal relationship manager for every client. We're with you at every step.</p>
                            </div>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon">📱</div>
                            <div>
                                <h4>Digital First</h4>
                                <p>Modern platform with easy tracking, online document management, and instant updates.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="about-cta">
                    <h2>Ready to Start Your Property Journey?</h2>
                    <p>Join thousands of satisfied customers who trusted Purnasiddhi for their property needs.</p>
                    <div className="cta-buttons">
                        <button onClick={() => window.location.href = '/services'} className="btn-primary">Explore Services</button>
                        <button onClick={() => window.location.href = '/contact'} className="btn-secondary">Contact Us</button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AboutPage;
