import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Button, Input, Navbar, NavbarBrand, NavbarContent, NavbarItem
} from "@heroui/react";
import { FiGrid, FiLogIn, FiLogOut, FiMenu, FiX } from "react-icons/fi";
import LanguageToggle from "../common/LanguageToggle";

const copy = {
  en: { home: "Home", dashboard: "Dashboard", logout: "Sign out", title: "Amin Islam" },
  bn: { home: "প্রচ্ছদ", dashboard: "ড্যাশবোর্ড", logout: "সাইন আউট", title: "আমিন ইসলাম" }
};

export default function Header({ lang, user, menuOpen, setMenuOpen, changeLang, login, logout }) {
  const t = copy[lang];
  const [authOpen, setAuthOpen] = useState(false);
  const [signUp, setSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigation = (
    <>
      <NavbarItem><Link className="nav-link" to="/">{t.home}</Link></NavbarItem>
      {user?.role === "admin" && (
        <NavbarItem>
          <Link className="nav-link nav-icon-link" to="/admin" aria-label={t.dashboard} title={t.dashboard}>
            <FiGrid />
            <span>{t.dashboard}</span>
          </Link>
        </NavbarItem>
      )}
    </>
  );
  const account = user ? (
    <Button size="sm" className="account-button" onPress={logout} aria-label={t.logout}>
      <FiLogOut />
      <span className="account-label">{t.logout}</span>
    </Button>
  ) : (
    <Button size="sm" className="account-button" onPress={() => setAuthOpen(true)}>
      <FiLogIn />{lang === "en" ? "Sign in" : "সাইন ইন"}
    </Button>
  );
  const submitAuth = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setAuthError("");
    try {
      await login({ email, password, name, signUp });
      setAuthOpen(false);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar maxWidth="xl" isBordered className="site-navbar">
        <NavbarBrand>
          <Link to="/" className="brand-mark">
            <span className="brand-icon">AI</span>
            <span>{t.title}</span>
          </Link>
        </NavbarBrand>
        <NavbarContent justify="end" className="hidden sm:flex gap-7">
          {navigation}
          <NavbarItem><Link to="/#stories" className="nav-link">{lang === "en" ? "Stories" : "গল্প"}</Link></NavbarItem>
          <NavbarItem><LanguageToggle lang={lang} onChange={changeLang} /></NavbarItem>
          <NavbarItem>{account}</NavbarItem>
        </NavbarContent>
        <NavbarContent justify="end" className="sm:hidden">
          <Button isIconOnly variant="light" aria-label="Menu" onPress={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </Button>
        </NavbarContent>
      </Navbar>
      {menuOpen && (
        <div className="sm:hidden mobile-nav">
          <Link to="/" onClick={() => setMenuOpen(false)}>{t.home}</Link>
          <Link to="/#stories" onClick={() => setMenuOpen(false)}>{lang === "en" ? "Stories" : "গল্প"}</Link>
          {user?.role === "admin" && (
            <Link className="mobile-dashboard-link" to="/admin" onClick={() => setMenuOpen(false)}>
              <FiGrid />
              {t.dashboard}
            </Link>
          )}
          <LanguageToggle lang={lang} onChange={changeLang} />
          {account}
        </div>
      )}
      {authOpen && (
        <div className="auth-backdrop" role="presentation" onMouseDown={() => setAuthOpen(false)}>
          <section
            className="auth-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="auth-close" type="button" aria-label="Close" onClick={() => setAuthOpen(false)}>
              <FiX />
            </button>
            <div className="auth-kicker">Amin Islam</div>
            <h2 id="auth-title">
              {signUp
                ? (lang === "en" ? "Create your account" : "আপনার অ্যাকাউন্ট তৈরি করুন")
                : (lang === "en" ? "Welcome back" : "পুনরায় স্বাগতম")}
            </h2>
            <p>
              {signUp
                ? (lang === "en" ? "Join the conversation and share your thoughts." : "আলোচনায় যুক্ত হয়ে আপনার ভাবনা শেয়ার করুন।")
                : (lang === "en" ? "Sign in to react and leave comments." : "প্রতিক্রিয়া ও মন্তব্য করতে সাইন ইন করুন।")}
            </p>
            <form onSubmit={submitAuth} className="auth-form">
              {signUp && (
                <Input label={lang === "en" ? "Name" : "নাম"} value={name} onChange={(event) => setName(event.target.value)} isRequired />
              )}
              <Input type="email" label="Email" value={email} onChange={(event) => setEmail(event.target.value)} isRequired />
              <Input type="password" label={lang === "en" ? "Password" : "পাসওয়ার্ড"} value={password} onChange={(event) => setPassword(event.target.value)} isRequired minLength={6} />
              {authError && <p className="auth-error" role="alert">{authError}</p>}
              <Button type="submit" className="auth-submit" isLoading={submitting}>
                {signUp
                  ? (lang === "en" ? "Create account" : "অ্যাকাউন্ট তৈরি")
                  : (lang === "en" ? "Sign in" : "সাইন ইন")}
              </Button>
            </form>
            <button type="button" className="auth-switch" onClick={() => { setAuthError(""); setSignUp(!signUp); }}>
              {signUp
                ? (lang === "en" ? "Already have an account? Sign in" : "অ্যাকাউন্ট আছে? সাইন ইন করুন")
                : (lang === "en" ? "New here? Create an account" : "নতুন? অ্যাকাউন্ট তৈরি করুন")}
            </button>
          </section>
        </div>
      )}
    </>
  );
}
