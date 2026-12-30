import PostCard from "./PostCard";

export default function PostGrid({ posts, lang }) {
  return (
    <section className="grid gap-6 sm:grid-cols-2">
      {posts.map((post) => <PostCard key={post.id} post={post} lang={lang} />)}
    </section>
  );
}
