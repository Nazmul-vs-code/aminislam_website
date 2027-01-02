import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Button, Input, Modal, ModalBody, ModalContent, ModalFooter,
  ModalHeader, Navbar, NavbarBrand, NavbarContent, NavbarItem
} from "@heroui/react";
import { FiLogIn, FiLogOut, FiMenu, FiX } from "react-icons/fi";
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
      <NavbarItem><Link to="/">{t.home}</Link></NavbarItem>
      {user?.role === "admin" && <NavbarItem><Link to="/admin">{t.dashboard}</Link></NavbarItem>}
    </>
  );
  const account = user ? (
    <Button size="sm" color="primary" onPress={logout}><FiLogOut />{t.logout}</Button>
  ) : (
    <Button size="sm" color="primary" onPress={() => setAuthOpen(true)}>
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
          {user?.role === "admin" && <Link to="/admin" onClick={() => setMenuOpen(false)}>{t.dashboard}</Link>}
          <LanguageToggle lang={lang} onChange={changeLang} />
          {account}
        </div>
      )}
      <Modal isOpen={authOpen} onOpenChange={setAuthOpen}>
        <ModalContent>
          <form onSubmit={submitAuth}>
            <ModalHeader>{signUp
              ? (lang === "en" ? "Create account" : "অ্যাকাউন্ট তৈরি করুন")
              : (lang === "en" ? "Welcome back" : "পুনরায় স্বাগতম")}</ModalHeader>
            <ModalBody className="gap-4">
              {signUp && (
                <Input label={lang === "en" ? "Name" : "নাম"} value={name} onChange={(event) => setName(event.target.value)} isRequired />
              )}
              <Input type="email" label="Email" value={email} onChange={(event) => setEmail(event.target.value)} isRequired />
              <Input type="password" label={lang === "en" ? "Password" : "পাসওয়ার্ড"} value={password} onChange={(event) => setPassword(event.target.value)} isRequired minLength={6} />
              {authError && <p className="text-sm text-red-600">{authError}</p>}
            </ModalBody>
            <ModalFooter className="justify-between">
              <Button variant="light" onPress={() => setSignUp(!signUp)}>
                {signUp
                  ? (lang === "en" ? "Sign in instead" : "সাইন ইন করুন")
                  : (lang === "en" ? "Create account" : "অ্যাকাউন্ট তৈরি")}
              </Button>
              <Button type="submit" color="primary" isLoading={submitting}>
                {signUp
                  ? (lang === "en" ? "Create" : "তৈরি")
                  : (lang === "en" ? "Sign in" : "সাইন ইন")}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </>
  );
}
