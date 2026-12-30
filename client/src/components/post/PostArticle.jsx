export default function PostArticle({ post, lang }) {
  return (
    <article>
      {post.featured_image && <img src={post.featured_image} alt="" className="w-full max-h-96 object-cover mb-8" />}
      <h1 className="text-4xl font-bold mb-3">{post.title}</h1>
      <p className="text-gray-500 mb-8">
        {post.author_name} · {new Date(post.published_at).toLocaleDateString(lang)}
      </p>
      <div className="whitespace-pre-wrap leading-relaxed mb-10">{post.content}</div>
    </article>
  );
}
