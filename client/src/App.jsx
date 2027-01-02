import { useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api";
import { supabase } from "./lib/supabase";
import Home from "./pages/Home";
import Post from "./pages/Post";
import Dashboard from "./pages/Dashboard";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer"; 

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
 
  useEffect(() => {
    api("/api/auth/me").then(({ user }) => setUser(user)).catch(() => setUser(null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async () => {
      api("/api/auth/me").then(({ user }) => setUser(user)).catch(() => setUser(null));
    });
    return () => subscription.unsubscribe();
  }, []);
  const changeLang = (value) => { setLang(value); localStorage.setItem("lang", value); };
  const login = async ({ email, password, name, signUp }) => {
    const data = await api(signUp ? "/api/auth/signup" : "/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, name })
    });
    if (data.needsConfirmation) {
      throw new Error("Check your email to confirm your account, then sign in.");
    }
    const refreshed = await api("/api/auth/me");
    setUser(refreshed.user);
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    navigate("/");
  };

  return (
    <div lang={lang}>
      <Header
        lang={lang}
        user={user}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        changeLang={changeLang}
        login={login}
        logout={logout}
      />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home lang={lang} />} />
          <Route path="/posts/:id" element={<Post lang={lang} user={user} />} />
          <Route path="/admin" element={user?.role === "admin" ? <Dashboard lang={lang} /> :
            <p>{lang === "en" ? "Admin access required." : "অ্যাডমিন অ্যাক্সেস প্রয়োজন।"}</p>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
