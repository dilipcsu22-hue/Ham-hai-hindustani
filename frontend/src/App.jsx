import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Landing       from "./pages/Landing";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import OTPVerify     from "./pages/OTPVerify";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Pricing       from "./pages/Pricing";
import Subscription  from "./pages/Subscription";
import Spinner       from "./components/Spinner";

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullScreen />;
  if (!user)   return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullScreen />;
  if (user)    return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/"           element={<Landing />} />
        <Route path="/pricing"    element={<Pricing />} />
        <Route path="/login"      element={<PublicOnly><Login /></PublicOnly>} />
        <Route path="/register"   element={<PublicOnly><Register /></PublicOnly>} />
        <Route path="/verify-otp" element={<OTPVerify />} />
        <Route path="/dashboard"  element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
        <Route path="/subscription" element={<PrivateRoute><Subscription /></PrivateRoute>} />
        <Route path="/admin"      element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
