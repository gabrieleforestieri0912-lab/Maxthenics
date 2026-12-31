'use client';

import React from 'react';
import { Routes, Route, useLocation, Navigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Home from '../templates/Home';
import Login from '../templates/Login';
import Register from '../templates/Register';
import Programs from '../templates/Programs';
import ProgramDetails from '../templates/ProgramDetails';
import ProgramContent from '../templates/ProgramContent';
import Cart from '../templates/Cart';
import Create from '../templates/Create';
import MyProgram from '../templates/MyProgram';
import MyWorkouts from '../templates/MyWorkouts';
import PurchaseHistoryPage from '../templates/PurchaseHistoryPage';
import Chat from '../templates/Chat';
import AuthCallback from '../templates/AuthCallback';
import Guide from '../templates/Guide';
import CalisthenicsRoom from '../templates/CalisthenicsRoom';
import PrivacyPolicyPage from '../templates/PrivacyPolicy';
import TermsPage from '../templates/TermsPage';
import Feedback from '../templates/Feedback';
import Welcome from '../templates/Welcome';

import Dashboard from '../templates/Dashboard';
import ForgotPassword from '../templates/ForgotPassword';
import ResetPassword from '../templates/ResetPassword';
import ConnectAgentCloud from '../templates/ConnectAgentCloud';
import Withdrawal from '../templates/Withdrawal';
import Success from '../templates/Success';
import NotFound from '../templates/NotFound';
import { PAYMENTS_ENABLED } from '../config/beta';

const AppContent: React.FC = () => {
  const location = useLocation();
  const isChatPage = location.pathname === '/chat';
  const isAuthPage = ['/login', '/register', '/welcome', '/forgot-password', '/reset-password'].includes(location.pathname);
  const isCartPage = location.pathname === '/cart';

  return (
    <div className="flex flex-col grow">
      {!isChatPage && !isAuthPage && !isCartPage && <Navbar />}
      <main className="grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/program/:id" element={<ProgramDetails />} />
          {/* Redirect /programs/:id → /program/:id for backwards compatibility */}
          <Route path="/programs/:id" element={<NavigateToProgramDetails />} />
          <Route path="/program/:id/content" element={<ProgramContent />} />
          <Route path="/cart" element={PAYMENTS_ENABLED ? <Cart /> : <Navigate to="/programs" replace />} />
          <Route path="/create" element={<Create />} />
          <Route path="/my-program" element={<MyProgram />} />
          <Route path="/my-workouts" element={<MyWorkouts />} />
          <Route path="/purchase-history" element={<PurchaseHistoryPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/calisthenics-room" element={PAYMENTS_ENABLED ? <CalisthenicsRoom /> : <Navigate to="/programs" replace />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/connect/agentcloud" element={<ConnectAgentCloud />} />
          <Route path="/recesso" element={<Withdrawal />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/welcome" element={<Welcome />} />

          <Route path="/success" element={<Success />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isChatPage && !isAuthPage && !isCartPage && <Footer />}
    </div>
  );
}

export default function App() {
  return <AppContent />;
}

// Redirects /programs/:id → /program/:id (backwards compatibility)
const NavigateToProgramDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/program/${id}`} replace />;
};
