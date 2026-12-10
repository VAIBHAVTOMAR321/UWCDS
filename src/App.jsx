
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import HomePage from "./pages/HomePage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import RegistrationPage from "./pages/RegistrationPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AdminLoginPage from "./pages/AdminLoginPage.jsx";
import UserDashboardPage from "./pages/UserDashboardPage.jsx";

import EkalMahilaSchemePage from "./pages/EkalMahilaSchemePage.jsx";
import IntegratedDevelopmentPage from "./pages/IntegratedDevelopmentPage.jsx";
import SustainableLivelihoodPage from "./pages/SustainableLivelihoodPage.jsx";
import MeriSaheliPage from "./pages/MeriSaheliPage.jsx";
import AnganwadiKalyanPage from "./pages/AnganwadiKalyanPage.jsx";
import BalKalyanPage from "./pages/BalKalyanPage.jsx";
import WomenChildFundPage from "./pages/WomenChildFundPage.jsx";

import { initializePageInteractions } from "./utils/pageInteractions.js";
import DPODashBoard from "./dpo_login/DPODashBoard.jsx";
import SecretaryDashBoard from "./Secretary_login/SecretaryDashBoard.jsx";
import SecretaryDeatils2627 from "./Secretary_login/SecretaryDeatils2627.jsx";
import DirectoredDashBoard from "./director_login/DirectoredDashBoard.jsx";
import SocietyDashBoard from "./society_login/SocietyDashBoard.jsx";
import DPODetails2027 from "./dpo_login/DPODetails2027.jsx";
import DirectoredDeatils2627 from "./director_login/DirectoredDeatils2627.jsx";
import ITcellDashBoard from "./itcell_login/ITcellDashBoard.jsx";
import ITcellDeatils2027 from "./itcell_login/ITcellDeatils2027.jsx";

// import "bootstrap/dist/css/bootstrap.min.css";

// Routes configuration
const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionExpired, clearSessionExpired } = useAuth();

  React.useEffect(() => {
    initializePageInteractions();
  }, [location.pathname]);

  React.useEffect(() => {
    if (!sessionExpired) return;
    const isApplicantDashboard = location.pathname.toLowerCase() === "/userdashboard";
    const loginPath = sessionExpired.role === "user" || (!sessionExpired.role && isApplicantDashboard)
      ? "/login"
      : "/admin-login";
    navigate(loginPath, {
      replace: true,
      state: { sessionExpiredMessage: sessionExpired.message },
    });
    clearSessionExpired();
  }, [location.pathname, sessionExpired, clearSessionExpired, navigate]);

  const isLoginRoute = [
    "/login",
    "/admin-login",
  ].includes(location.pathname.toLowerCase());

  const isDashboardRoute = [
    "/userdashboard",
  ].includes(location.pathname.toLowerCase());

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about-uwcds" element={<AboutPage />} />

      {/* Authentication Routes */}
      <Route path="/registration" element={<RegistrationPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />

      {/* Dashboard */}
      <Route path="/userdashboard" element={<UserDashboardPage />} />
      <Route path="/DPODashBoard" element={<DPODashBoard />} />
      <Route path="/SecretaryDashBoard" element={<SecretaryDashBoard />} />
      <Route path="/DirectoredDashBoard" element={<DirectoredDashBoard />} />
      <Route path="/SecretaryDeatils2627" element={<SecretaryDeatils2627 />} />
      <Route path="/SocietyDashBoard" element={<SocietyDashBoard />} />
      <Route path="/DPODetails2027" element={<DPODetails2027 />} />
      <Route path="/DirectoredDeatils2627" element={<DirectoredDeatils2627 />} />
      <Route path="/ITcellDashBoard" element={<ITcellDashBoard />} />
      <Route path="/ITcellDeatils2027" element={<ITcellDeatils2027 />} />

      {/* Scheme Routes */}
      <Route
        path="/mukhyamantri-ekal-mahila-swarojgar-yojana"
        element={<EkalMahilaSchemePage />}
      />

      <Route
        path="/uttarakhand-mahila-samekit-vikas-yojana"
        element={<IntegratedDevelopmentPage />}
      />

      <Route
        path="/mukhyamantri-mahila-satat-ajivika-yojana"
        element={<SustainableLivelihoodPage />}
      />

      <Route
        path="/meri-saheli-sanitary-napkin-yojana"
        element={<MeriSaheliPage />}
      />

      <Route
        path="/anganwadi-kalyan-kosh"
        element={<AnganwadiKalyanPage />}
      />

      <Route
        path="/bal-kalyan-nidhi"
        element={<BalKalyanPage />}
      />

      <Route
        path="/mukhyamantri-mahila-bal-bahumukhi-nidhi"
        element={<WomenChildFundPage />}
      />

      {/* Legacy URL Redirects */}
      <Route path="/index.html" element={<Navigate to="/" replace />} />

      {/* 404 / Invalid Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter basename="/cmekalmahilayojana">
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
