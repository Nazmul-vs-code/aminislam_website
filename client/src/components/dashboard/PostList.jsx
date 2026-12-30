import PostListItem from "./PostListItem";

export default function PostList({ posts, lang, onEdit, onDelete }) {
  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <PostListItem key={post.id} post={post} lang={lang} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
