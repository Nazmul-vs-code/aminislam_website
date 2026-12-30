import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";

export default function CommentsSection({ lang, user, comments, comment, setComment, onSubmit, onEdit, onDelete }) {
  return (
    <section className="border-t mt-8 pt-6">
      <h2 className="font-semibold mb-4">{lang === "en" ? "Comments" : "মন্তব্য"}</h2>
      {user && <CommentForm lang={lang} comment={comment} setComment={setComment} onSubmit={onSubmit} />}
      <div className="space-y-4">
        {comments.map((item) => (
          <CommentItem key={item.id} item={item} user={user} lang={lang} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}
