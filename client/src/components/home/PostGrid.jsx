import PostCard from "./PostCard";

export default function PostGrid({ posts, lang }) {
  return (
    <section id="stories" className="stories-grid">
      {posts.map((post) => <PostCard key={post.id} post={post} lang={lang} />)}
    </section>
  );
}
