import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { Button, Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/react";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import LanguageToggle from "../common/LanguageToggle";

const copy = {
  en: { home: "Home", dashboard: "Dashboard", logout: "Sign out", title: "Amin Islam" },
  bn: { home: "প্রচ্ছদ", dashboard: "ড্যাশবোর্ড", logout: "সাইন আউট", title: "আমিন ইসলাম" }
};

export default function Header({ lang, user, menuOpen, setMenuOpen, changeLang, login, logout }) {
  const t = copy[lang];
  const navigation = (
    <>
      <NavbarItem><Link to="/">{t.home}</Link></NavbarItem>
      {user?.role === "admin" && <NavbarItem><Link to="/admin">{t.dashboard}</Link></NavbarItem>}
    </>
  );
  const account = user ? (
    <Button size="sm" color="primary" onPress={logout}><FiLogOut />{t.logout}</Button>
  ) : (
    <GoogleLogin onSuccess={login} onError={() => alert("Google login failed")} />
  );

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
          {user?.role === "admin" && <Link to="/admin" onClick={() => setMenuOpen(false)}>{t.dashboard}</Link>}
          <LanguageToggle lang={lang} onChange={changeLang} />
          {account}
        </div>
      )}
    </>
  );
}
