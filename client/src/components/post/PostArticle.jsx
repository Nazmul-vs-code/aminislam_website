import { Chip } from "@heroui/react";
import { FiCalendar, FiUser } from "react-icons/fi";

export default function PostArticle({ post, lang }) {
  return (
    <article className="article-page">
      {post.featured_image && (
        <div className="article-image">
          <img src={post.featured_image} alt={post.title} />
        </div>
      )}
      <Chip size="sm" variant="flat" className="article-chip">{lang === "en" ? "STORY" : "গল্প"}</Chip>
      <h1>{post.title}</h1>
      <div className="article-meta">
        <span><FiUser /> {post.author_name}</span>
        {post.published_at && <span><FiCalendar /> {new Date(post.published_at).toLocaleDateString(lang)}</span>}
      </div>
      <div className="article-content">{post.content}</div>
    </article>
  );
}
