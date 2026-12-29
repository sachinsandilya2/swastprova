import { Suspense, lazy, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

// Core Components (Always loaded)
import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplashScreen";
import BroadcastListener from "./components/BroadcastListener";
import WelcomeModal from "./components/WelcomeModal";

// Lazy-Loaded Pages (Loaded only when visited -> Fast initial load)
const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Health = lazy(() => import("./pages/Health"));
const MentalHealth = lazy(() => import("./pages/MentalHealth"));
const Psychologists = lazy(() => import("./pages/Psychologists"));
const Mentors = lazy(() => import("./pages/Mentors"));
const LiveChat = lazy(() => import("./pages/LiveChatPage"));
const Progress = lazy(() => import("./pages/Progress"));
const Articles = lazy(() => import("./pages/Articles"));
const Community = lazy(() => import("./pages/Community"));
const Contact = lazy(() => import("./pages/Contact"));
const Profile = lazy(() => import("./pages/profile"));
const ProviderProfile = lazy(() => import("./pages/ProviderProfile"));

// AI Mental Health Assessment
const Assessment = lazy(() => import("./pages/Assessment"));

// PS-94: Dynamic Distress Monitoring
const DistressPrediction = lazy(() => import("./pages/DistressPrediction"));
const VictimCaseDashboard = lazy(() => import("./pages/VictimCaseDashboard"));

// Voice Mental Health Assessment
const VoiceAssessment = lazy(() => import("./pages/VoiceAssessment"));

// Emergency / Crisis & Protection Support
const EmergencySupport = lazy(() => import("./pages/EmergencySupport"));
const ProtectionSupport = lazy(() => import("./pages/ProtectionSupport"));

// Authentication
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

// Provider Registration
const MentorRegister = lazy(() => import("./pages/MentorRegister"));
const PsychologistRegister = lazy(() => import("./pages/PsychologistRegister"));

// Booking, Call Room & Billing
const BookSession = lazy(() => import("./pages/BookSession"));
const LiveSupportCall = lazy(() => import("./pages/LiveSupportCall"));
const CallRoom = lazy(() => import("./pages/CallRoom"));
const Billing = lazy(() => import("./pages/Billing"));

// Admin
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function PageLoader() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#183f39",
        fontSize: "0.95rem",
        fontWeight: 600,
      }}
    >
      Loading Swastprova...
    </div>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(() => {
    // Sirf Home page par pehli baar splash dikhayein, inner pages ko fast kholne dein
    return window.location.pathname === "/" && !sessionStorage.getItem("sp_splash_seen");
  });

  // Backend warm-up ping (Render free tier ko pehle se jagane ke liye)
  useEffect(() => {
    const apiBase =
      import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";
    fetch(apiBase, { method: "GET" }).catch(() => {});
  }, []);

  const handleSplashFinish = () => {
    sessionStorage.setItem("sp_splash_seen", "true");
    setShowSplash(false);
  };

  return (
    <BrowserRouter>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      <ScrollToTop />

      {/* ================= NAVBAR (CallBell is inside Navbar) ================= */}
      <Navbar />
      <BroadcastListener />
      <WelcomeModal />

      <Suspense fallback={<PageLoader />}>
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
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
