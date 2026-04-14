import "./App.css";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { LoginScreen } from "./auth/LoginScreen";
import { DesktopView } from "./windows/DesktopView";

function Shell() {
  const { role, checking, enterGuest, loginWithPassword, logout } = useAuth();

  if (checking) {
    return (
      <div className="boot-screen" role="status" aria-live="polite">
        <div className="boot-spinner" aria-hidden />
        <p>Starting…</p>
      </div>
    );
  }

  if (!role) {
    return <LoginScreen onGuest={enterGuest} onLogin={loginWithPassword} />;
  }

  return <DesktopView isAdmin={role === "admin"} onSignOut={logout} />;
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
