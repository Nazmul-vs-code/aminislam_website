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
      <Navbar maxWidth="xl" isBordered className="bg-white">
        <NavbarBrand><Link to="/" className="font-bold text-xl">{t.title}</Link></NavbarBrand>
        <NavbarContent justify="end" className="hidden sm:flex">
          {navigation}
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
        <div className="sm:hidden border-b p-4 flex flex-col gap-3 bg-white">
          <Link to="/" onClick={() => setMenuOpen(false)}>{t.home}</Link>
          {user?.role === "admin" && <Link to="/admin" onClick={() => setMenuOpen(false)}>{t.dashboard}</Link>}
          <LanguageToggle lang={lang} onChange={changeLang} />
          {account}
        </div>
      )}
    </>
  );
}
