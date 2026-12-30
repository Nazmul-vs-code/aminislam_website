import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Textarea } from "@heroui/react";
import { api } from "../api";

const emojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export default function Post({ lang, user }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [reaction, setReaction] = useState("");
  useEffect(() => {
    api(`/api/posts/${id}`).then(setPost);
    api(`/api/posts/${id}/comments`).then(setComments);
  }, [id]);

  const react = async (emoji) => {
    if (!user) return;
    if (reaction === emoji) {
      await api(`/api/posts/${id}/reactions`, { method: "DELETE" });
      setReaction("");
    } else {
      await api(`/api/posts/${id}/reactions`, { method: "PUT", body: JSON.stringify({ emoji }) });
      setReaction(emoji);
    }
    setPost(await api(`/api/posts/${id}`));
  };
  const submitComment = async (event) => {
    event.preventDefault();
    const created = await api(`/api/posts/${id}/comments`, { method: "POST", body: JSON.stringify({ content: comment }) });
    setComments([...comments, { ...created, name: user.name }]);
    setComment("");
  };
  const removeComment = async (commentId) => {
    await api(`/api/comments/${commentId}`, { method: "DELETE" });
    setComments(comments.filter((item) => item.id !== commentId));
  };
  const editComment = async (item) => {
    const content = window.prompt(lang === "en" ? "Edit comment" : "মন্তব্য সম্পাদনা", item.content);
    if (content === null) return;
    const updated = await api(`/api/comments/${item.id}`, { method: "PUT", body: JSON.stringify({ content }) });
    setComments(comments.map((comment) => comment.id === item.id ? { ...comment, content: updated.content } : comment));
  };
  if (!post) return null;
  return (
    <article>
      {post.featured_image && <img src={post.featured_image} alt="" className="w-full max-h-96 object-cover mb-8" />}
      <h1 className="text-4xl font-bold mb-3">{post.title}</h1>
      <p className="text-gray-500 mb-8">{post.author_name} · {new Date(post.published_at).toLocaleDateString(lang)}</p>
      <div className="whitespace-pre-wrap leading-relaxed mb-10">{post.content}</div>
      <section className="border-t pt-6">
        <h2 className="font-semibold mb-3">{lang === "en" ? "Reactions" : "প্রতিক্রিয়া"}</h2>
        <div className="flex gap-2 flex-wrap">
          {emojis.map((emoji) => <Button key={emoji} variant={reaction === emoji ? "solid" : "bordered"} onPress={() => react(emoji)} isDisabled={!user}>{emoji} {post.reactions?.[emoji] || 0}</Button>)}
        </div>
      </section>
      <section className="border-t mt-8 pt-6">
        <h2 className="font-semibold mb-4">{lang === "en" ? "Comments" : "মন্তব্য"}</h2>
        {user && <form onSubmit={submitComment} className="mb-6">
          <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={lang === "en" ? "Write a comment…" : "মন্তব্য লিখুন…"} minRows={3} />
          <Button type="submit" color="primary" className="mt-3">{lang === "en" ? "Post comment" : "মন্তব্য প্রকাশ"}</Button>
        </form>}
        <div className="space-y-4">
          {comments.map((item) => <div key={item.id} className="border-b pb-4">
            <p className="font-medium">{item.name}</p><p className="mt-1">{item.content}</p>
            {(user?.id === item.user_id || user?.role === "admin") && <div className="flex gap-4 mt-2">
              {user?.id === item.user_id && <button onClick={() => editComment(item)} className="text-sm text-gray-600">{lang === "en" ? "Edit" : "সম্পাদনা"}</button>}
              <button onClick={() => removeComment(item.id)} className="text-sm text-red-600">{lang === "en" ? "Delete" : "মুছুন"}</button>
            </div>}
          </div>)}
        </div>
      </section>
    </article>
  );
}
