import { Link } from "react-router-dom";
import { FiArrowUpRight, FiCalendar } from "react-icons/fi";

export default function PostCard({ post, lang }) {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
        month: "short", day: "numeric", year: "numeric"
      })
    : "";

  return (
    <article className="story-card">
      <Link to={`/posts/${post.id}`} className="story-image">
        {post.featured_image ? (
          <img src={post.featured_image} alt={post.title} />
        ) : (
          <div className="story-image-placeholder">
            <span>AI</span>
            <small>{lang === "en" ? "Amin Islam Journal" : "আমিন ইসলাম জার্নাল"}</small>
          </div>
        )}
        <span className="story-arrow"><FiArrowUpRight /></span>
      </Link>
      <div className="story-content">
        <div className="story-meta">
          <span>{post.author_name || "Amin Islam"}</span>
          {date && <span><FiCalendar /> {date}</span>}
        </div>
        <Link to={`/posts/${post.id}`}><h2>{post.title}</h2></Link>
        <p>{post.content?.replace(/<[^>]*>/g, "").slice(0, 150)}</p>
      </div>
    </article>
  );
}
