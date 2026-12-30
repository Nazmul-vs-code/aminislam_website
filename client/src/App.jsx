import { useEffect, useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { Button, Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/react";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import { api } from "./api";
import Home from "./pages/Home";
import Post from "./pages/Post";
import Dashboard from "./pages/Dashboard";

const copy = {
  en: { home: "Home", dashboard: "Dashboard", logout: "Sign out", title: "Amin Islam", subtitle: "Thoughts on life, learning, and society." },
  bn: { home: "প্রচ্ছদ", dashboard: "ড্যাশবোর্ড", logout: "সাইন আউট", title: "আমিন ইসলাম", subtitle: "জীবন, শিক্ষা ও সমাজ নিয়ে ভাবনা।" }
};

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const t = copy[lang];

  useEffect(() => {
    api("/api/auth/me").then(({ user }) => setUser(user)).catch(() => setUser(null));
  }, []);
  const changeLang = (value) => { setLang(value); localStorage.setItem("lang", value); };
  const login = async ({ credential }) => {
    const data = await api("/api/auth/google", { method: "POST", body: JSON.stringify({ credential }) });
    setUser(data.user);
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    navigate("/");
  };

  return (
    <div lang={lang}>
      <Navbar maxWidth="xl" isBordered className="bg-white">
        <NavbarBrand><Link to="/" className="font-bold text-xl">{t.title}</Link></NavbarBrand>
        <NavbarContent justify="end" className="hidden sm:flex">
          <NavbarItem><Link to="/">{t.home}</Link></NavbarItem>
          {user?.role === "admin" && <NavbarItem><Link to="/admin">{t.dashboard}</Link></NavbarItem>}
          <NavbarItem><Button size="sm" variant="flat" onPress={() => changeLang(lang === "en" ? "bn" : "en")}>{lang === "en" ? "বাংলা" : "English"}</Button></NavbarItem>
          {user ? <NavbarItem><Button size="sm" color="primary" onPress={logout}><FiLogOut />{t.logout}</Button></NavbarItem> :
            <NavbarItem><GoogleLogin onSuccess={login} onError={() => alert("Google login failed")} /></NavbarItem>}
        </NavbarContent>
        <NavbarContent justify="end" className="sm:hidden">
          <Button isIconOnly variant="light" aria-label="Menu" onPress={() => setMenuOpen(!menuOpen)}>{menuOpen ? <FiX /> : <FiMenu />}</Button>
        </NavbarContent>
      </Navbar>
      {menuOpen && <div className="sm:hidden border-b p-4 flex flex-col gap-3 bg-white">
        <Link to="/" onClick={() => setMenuOpen(false)}>{t.home}</Link>
        {user?.role === "admin" && <Link to="/admin" onClick={() => setMenuOpen(false)}>{t.dashboard}</Link>}
        <Button size="sm" variant="flat" onPress={() => changeLang(lang === "en" ? "bn" : "en")}>{lang === "en" ? "বাংলা" : "English"}</Button>
        {user ? <Button size="sm" color="primary" onPress={logout}>{t.logout}</Button> :
          <GoogleLogin onSuccess={login} onError={() => alert("Google login failed")} />}
      </div>}
      <main className="max-w-5xl mx-auto px-5 py-10">
        <Routes>
          <Route path="/" element={<Home lang={lang} />} />
          <Route path="/posts/:id" element={<Post lang={lang} user={user} />} />
          <Route path="/admin" element={user?.role === "admin" ? <Dashboard lang={lang} /> :
            <p>{lang === "en" ? "Admin access required." : "অ্যাডমিন অ্যাক্সেস প্রয়োজন।"}</p>} />
        </Routes>
      </main>
      <footer className="border-t py-8 text-center text-sm text-gray-500">© {new Date().getFullYear()} Amin Islam</footer>
    </div>
  );
}
