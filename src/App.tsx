import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header/Header';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';
import AdminRoute from './components/AdminRoute/AdminRoute';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/Home/HomePage';
import ServicesPage from './pages/Services/ServicesPage';
import Dashboard from './pages/Dashboard/Dashboard';
import SignUp from './pages/Auth/SignUp';
import SignIn from './pages/Auth/SignIn';
import CustomerDashboard from './pages/CustomerDashboard/CustomerDashboard';
import PlotServicesPage from './pages/PlotServices/PlotServicesPage';
import BuyPlotForm from './pages/PlotServices/BuyPlotForm';
import SellPlotForm from './pages/PlotServices/SellPlotForm';
import LeasePlotForm from './pages/PlotServices/LeasePlotForm';
import SoleSellingForm from './pages/PlotServices/SoleSellingForm';
import RequestSuccess from './pages/PlotServices/RequestSuccess';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import PlotRequests from './pages/Admin/PlotRequests';
import ComprehensiveServicesAdmin from './pages/Admin/ComprehensiveServicesAdmin';
import LegalAssistanceAdmin from './pages/Admin/LegalAssistanceAdmin';
// Lead Management Components - Phase 2
import InterestedPlotUsers from './pages/Admin/InterestedPlotUsers/InterestedPlotUsers';
import PlotInterestedUsers from './pages/Admin/InterestedPlotUsers/PlotInterestedUsers';
import AdminCalendar from './pages/Admin/AdminCalendar/AdminCalendar';
import FollowUpTickets from './pages/Admin/FollowUpTickets/FollowUpTickets';
import AvailablePlots from './pages/AvailablePlots/AvailablePlots';
import MyInterests from './pages/MyInterests/MyInterests';
import NewVerificationRequest from './pages/Verification/NewVerificationRequest';
import VerificationCases from './pages/Verification/VerificationCases';
import FlatServicesPage from './pages/FlatServices/FlatServicesPage';
import NewFlatPurchaseForm from './pages/FlatServices/NewFlatPurchaseForm';
import ResaleFlatPurchaseForm from './pages/FlatServices/ResaleFlatPurchaseForm';
import FlatServiceSuccess from './pages/FlatServices/FlatServiceSuccess';
import UniversalFlatForm from './pages/FlatServices/UniversalFlatForm';
import PartnershipFormWorking from './pages/ComprehensiveServices/PartnershipFormWorking';
import InvestmentPartnershipPage from './pages/InvestmentPartnership/InvestmentPartnershipPage';
import InvestmentEnquiryForm from './pages/InvestmentPartnership/InvestmentEnquiryForm';
import NRIServiceFormWorking from './pages/ComprehensiveServices/NRIServiceFormWorking';
import SiteVisitFormWorking from './pages/ComprehensiveServices/SiteVisitFormWorking';
import VastuAdvisoryFormWorking from './pages/ComprehensiveServices/VastuAdvisoryFormWorking';
import LegalAssistanceForm from './pages/ComprehensiveServices/LegalAssistanceForm';
import AgentPartnerForm from './pages/ComprehensiveServices/AgentPartnerForm';
import FarmDevelopmentFormWorking from './pages/ComprehensiveServices/FarmDevelopmentFormWorking';
import CompanyPartnershipFormWorking from './pages/ComprehensiveServices/CompanyPartnershipFormWorking';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';

const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
    <div style={{
        padding: '60px 20px',
        textAlign: 'center',
        minHeight: 'calc(100vh - 80px)',
        background: 'var(--background-alt)'
    }}>
        <h1 style={{ fontSize: '32px', marginBottom: '16px' }}>{title}</h1>
        <p style={{ color: 'var(--text-secondary)' }}>This page is under development</p>
    </div>
);

const LayoutWithHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <>
        <Header />
        {children}
    </>
);

const App: React.FC = () => {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Auth Routes - No Header - SignIn is the landing page */}
                    <Route path="/" element={<SignIn />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/forgot-password" element={<PlaceholderPage title="Forgot Password" />} />

                    {/* Admin Routes - No Header */}
                    <Route path="/admin/login" element={<AdminLogin />} />

                    {/* Admin Layout with Sidebar - All admin pages inside */}
                    <Route path="/admin" element={
                        <AdminRoute>
                            <AdminLayout />
                        </AdminRoute>
                    }>
                        {/* Nested Admin Routes - Rendered in <Outlet /> */}
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="plots" element={<PlotRequests />} />
                        <Route path="comprehensive-services" element={<ComprehensiveServicesAdmin />} />
                        <Route path="legal-assistance" element={<LegalAssistanceAdmin />} />

                        {/* Lead Management Routes - Phase 2 */}
                        <Route path="leads/interested-plot-users" element={<InterestedPlotUsers />} />
                        <Route path="leads/interested-plot-users/:plotId" element={<PlotInterestedUsers />} />
                        <Route path="calendar" element={<AdminCalendar />} />
                        <Route path="followups" element={<FollowUpTickets />} />
                    </Route>

                    {/* Public Routes with Header */}
                    <Route path="/home" element={<LayoutWithHeader><HomePage /></LayoutWithHeader>} />
                    <Route path="/services" element={<LayoutWithHeader><ServicesPage /></LayoutWithHeader>} />
                    <Route path="/available-plots" element={<LayoutWithHeader><AvailablePlots /></LayoutWithHeader>} />

                    {/* My Interests - User Route */}
                    <Route path="/my-interests" element={
                        <LayoutWithHeader>
                            <PrivateRoute>
                                <MyInterests />
                            </PrivateRoute>
                        </LayoutWithHeader>
                    } />

                    <Route path="/buy" element={<LayoutWithHeader><PlaceholderPage title="Buy Properties" /></LayoutWithHeader>} />
                    <Route path="/sell" element={<LayoutWithHeader><PlaceholderPage title="Sell Properties" /></LayoutWithHeader>} />
                    <Route path="/rent" element={<LayoutWithHeader><PlaceholderPage title="Rent / Lease" /></LayoutWithHeader>} />
                    <Route path="/partnership" element={<LayoutWithHeader><PlaceholderPage title="Partnership" /></LayoutWithHeader>} />
                    <Route path="/nri" element={<LayoutWithHeader><PlaceholderPage title="NRI Services" /></LayoutWithHeader>} />
                    <Route path="/about" element={<LayoutWithHeader><AboutPage /></LayoutWithHeader>} />
                    <Route path="/contact" element={<LayoutWithHeader><ContactPage /></LayoutWithHeader>} />

                    {/* Plot Services Routes */}
                    <Route path="/plot-services" element={<LayoutWithHeader><PlotServicesPage /></LayoutWithHeader>} />
                    <Route path="/plot-services/buy" element={<LayoutWithHeader><BuyPlotForm /></LayoutWithHeader>} />
                    <Route path="/plot-services/sell" element={<LayoutWithHeader><SellPlotForm /></LayoutWithHeader>} />
                    <Route path="/plot-services/lease" element={<LayoutWithHeader><LeasePlotForm /></LayoutWithHeader>} />
                    <Route path="/plot-services/sole-selling" element={<LayoutWithHeader><SoleSellingForm /></LayoutWithHeader>} />
                    <Route path="/plot-services/success" element={<LayoutWithHeader><RequestSuccess /></LayoutWithHeader>} />

                    {/* Flat Services Routes */}
                    <Route path="/flat-services" element={<LayoutWithHeader><FlatServicesPage /></LayoutWithHeader>} />
                    <Route path="/flat-services/new-purchase" element={<LayoutWithHeader><PrivateRoute><NewFlatPurchaseForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/resale-purchase" element={<LayoutWithHeader><PrivateRoute><ResaleFlatPurchaseForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/ready-to-move" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/under-construction" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/investment" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/sale" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/exclusive-sale" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/rent" element={<LayoutWithHeader><PrivateRoute><UniversalFlatForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/flat-services/success" element={<LayoutWithHeader><FlatServiceSuccess /></LayoutWithHeader>} />

                    {/* Verification Services Routes */}
                    <Route
                        path="/verification/new"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <NewVerificationRequest />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/verification/cases"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <VerificationCases />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />

                    {/* Comprehensive Services Routes */}
                    <Route path="/partnership" element={<LayoutWithHeader><PartnershipFormWorking /></LayoutWithHeader>} />
                    <Route path="/company-partnership" element={<LayoutWithHeader><CompanyPartnershipFormWorking /></LayoutWithHeader>} />
                    <Route path="/investment" element={<LayoutWithHeader><InvestmentPartnershipPage /></LayoutWithHeader>} />
                    <Route path="/investment/enquire" element={<LayoutWithHeader><PrivateRoute><InvestmentEnquiryForm /></PrivateRoute></LayoutWithHeader>} />
                    <Route path="/nri-service" element={<LayoutWithHeader><NRIServiceFormWorking /></LayoutWithHeader>} />
                    <Route path="/farm-development" element={<LayoutWithHeader><FarmDevelopmentFormWorking /></LayoutWithHeader>} />
                    <Route path="/site-visit" element={<LayoutWithHeader><SiteVisitFormWorking /></LayoutWithHeader>} />
                    <Route path="/vastu-advisory" element={<LayoutWithHeader><VastuAdvisoryFormWorking /></LayoutWithHeader>} />
                    <Route path="/legal-assistance" element={<LayoutWithHeader><LegalAssistanceForm /></LayoutWithHeader>} />
                    <Route
                        path="/agent-partner"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <AgentPartnerForm />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />

                    {/* Protected Routes with Header */}
                    <Route
                        path="/customer-dashboard"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <CustomerDashboard />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/dashboard"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <Dashboard />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/my-requests"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="My Requests" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Profile" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Settings" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/add-listing"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Add New Listing" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/clients"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Client Management" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/analytics"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Reports & Analytics" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                    <Route
                        path="/messages"
                        element={
                            <LayoutWithHeader>
                                <PrivateRoute>
                                    <PlaceholderPage title="Messages" />
                                </PrivateRoute>
                            </LayoutWithHeader>
                        }
                    />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
