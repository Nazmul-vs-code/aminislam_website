import { useEffect, useState } from "react";
import { api } from "../api";
import HeroSection from "../components/home/HeroSection";
import PostGrid from "../components/home/PostGrid";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Home({ lang }) {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/posts")
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <>
      <HeroSection lang={lang} />
      <section className="latest-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">{lang === "en" ? "THE JOURNAL" : "জার্নাল"}</span>
            <h2>{lang === "en" ? "Latest stories" : "সাম্প্রতিক গল্প"}</h2>
          </div>
          <p>{lang === "en" ? "New perspectives, one story at a time." : "প্রতি গল্পে নতুন দৃষ্টিভঙ্গি।"}</p>
        </div>
        <ErrorMessage message={error} />
        {loading ? (
          <div className="stories-grid">
            {[1, 2, 3].map((item) => <div className="story-skeleton" key={item} />)}
          </div>
        ) : (
          <>
            <PostGrid posts={posts} lang={lang} />
            {!posts.length && !error && (
              <div className="empty-state">
                <span>✦</span>
                <h3>{lang === "en" ? "The next story is on its way." : "পরবর্তী গল্পটি আসছে।"}</h3>
                <p>{lang === "en" ? "Published stories will appear here." : "প্রকাশিত গল্পগুলো এখানে দেখা যাবে।"}</p>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
