import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplashScreen";
import BroadcastListener from "./components/BroadcastListener";
import WelcomeModal from "./components/WelcomeModal";

// Main Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Health from "./pages/Health";
import MentalHealth from "./pages/MentalHealth";
import Psychologists from "./pages/Psychologists";
import Mentors from "./pages/Mentors";
import LiveChat from "./pages/LiveChatPage";
import Progress from "./pages/Progress";
import Articles from "./pages/Articles";
import Community from "./pages/Community";
import Contact from "./pages/Contact";
import Profile from "./pages/profile";
import ProviderProfile from "./pages/ProviderProfile";

// AI Mental Health Assessment
import Assessment from "./pages/Assessment";

// PS-94: Dynamic Distress Monitoring
import DistressPrediction from "./pages/DistressPrediction";
import VictimCaseDashboard from "./pages/VictimCaseDashboard";

// Voice Mental Health Assessment
import VoiceAssessment from "./pages/VoiceAssessment";

// Emergency / Crisis Support
import EmergencySupport from "./pages/EmergencySupport";

// Victim / Witness Protection Support
import ProtectionSupport from "./pages/ProtectionSupport";

// Authentication
import Login from "./pages/Login";
import Register from "./pages/Register";

// Provider Registration
import MentorRegister from "./pages/MentorRegister";
import PsychologistRegister from "./pages/PsychologistRegister";

// Booking, Call Room, Billing & Notifications
import BookSession from "./pages/BookSession";
import LiveSupportCall from "./pages/LiveSupportCall";
import CallRoom from "./pages/CallRoom";
import Billing from "./pages/Billing";

// Admin
import AdminDashboard from "./pages/AdminDashboard";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <BrowserRouter>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      <ScrollToTop />

      {/* ================= NAVBAR (CallBell is inside Navbar) ================= */}
      <Navbar />
      <BroadcastListener />
      <WelcomeModal />

      <Routes>
        {/* ================= MAIN PAGES ================= */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/health" element={<Health />} />
        <Route path="/mental-health" element={<MentalHealth />} />
        <Route path="/psychologists" element={<Psychologists />} />
        <Route path="/mentors" element={<Mentors />} />

        {/* ================= LIVE CHAT ================= */}
        <Route path="/livechat" element={<LiveChat />} />

        {/* ================= AI MENTAL HEALTH ASSESSMENT ================= */}
        <Route path="/assessment" element={<Assessment />} />

        {/* ================= PS-94 DYNAMIC DISTRESS MONITORING ================= */}
        <Route path="/distress-prediction" element={<DistressPrediction />} />
        <Route
          path="/victim-case-dashboard"
          element={<VictimCaseDashboard />}
        />

        {/* ================= VOICE ASSESSMENT ================= */}
        <Route path="/voice-assessment" element={<VoiceAssessment />} />

        {/* ================= VICTIM / WITNESS PROTECTION ================= */}
        <Route path="/protection-support" element={<ProtectionSupport />} />

        {/* ================= EMERGENCY / CRISIS SUPPORT ================= */}
        <Route path="/emergency-support" element={<EmergencySupport />} />

        {/* ================= PROGRESS / DYNAMIC MONITORING ================= */}
        <Route path="/progress" element={<Progress />} />

        {/* ================= ARTICLES & COMMUNITY ================= */}
        <Route path="/articles" element={<Articles />} />
        <Route path="/community" element={<Community />} />
        <Route path="/contact" element={<Contact />} />

        {/* ================= USER & PROVIDER PROFILES ================= */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/provider-profile" element={<ProviderProfile />} />

        {/* ================= AUTHENTICATION ================= */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ================= PROVIDER REGISTRATION ================= */}
        <Route path="/mentor-register" element={<MentorRegister />} />
        <Route
          path="/psychologist-register"
          element={<PsychologistRegister />}
        />

        {/* ================= BOOKING, MY SESSIONS, CALL, BILLING & NOTIFICATIONS ================= */}
        <Route path="/book-session" element={<BookSession />} />
        <Route path="/my-sessions" element={<LiveSupportCall />} />
        <Route path="/call-room" element={<CallRoom />} />
        <Route path="/billing" element={<Billing />} />

        {/* ================= ADMIN DASHBOARD ================= */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
