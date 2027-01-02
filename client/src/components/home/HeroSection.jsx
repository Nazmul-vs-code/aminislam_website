import { FiArrowDown, FiPenTool } from "react-icons/fi";

export default function HeroSection({ lang }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><FiPenTool /> {lang === "en" ? "Personal journal & vlog" : "ব্যক্তিগত জার্নাল ও ভ্লগ"}</div>
        <h1>
          {lang === "en" ? <>Ideas worth <span>sharing.</span></> : <>চিন্তাশীল একটি <span>যাত্রা।</span></>}
        </h1>
        <p>
          {lang === "en"
            ? "Honest stories about life, learning, faith, and the world around us."
            : "জীবন, শিক্ষা, বিশ্বাস ও আমাদের চারপাশের পৃথিবী নিয়ে আন্তরিক গল্প।"}
        </p>
        <a className="hero-button" href="#stories">
          {lang === "en" ? "Explore stories" : "গল্প দেখুন"} <FiArrowDown />
        </a>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-card">
          <span className="hero-card-label">{lang === "en" ? "LATEST THOUGHT" : "সাম্প্রতিক ভাবনা"}</span>
          <strong>{lang === "en" ? "Stay curious." : "কৌতূহলী থাকুন।"}</strong>
          <span className="hero-signature">Amin Islam</span>
        </div>
        <div className="hero-dot dot-one" />
        <div className="hero-dot dot-two" />
      </div>
    </section>
  );
}
