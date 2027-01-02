import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="footer-brand">Amin Islam<span>.</span></Link>
          <p>Ideas for a thoughtful life, told in English and Bangla.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/#stories">Stories</Link>
          <a href="mailto:hello@aminislam.com">Contact <FiArrowUpRight /></a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Amin Islam</span>
        <span>Made with curiosity.</span>
      </div>
    </footer>
  );
}
