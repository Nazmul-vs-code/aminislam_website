import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";
import PostArticle from "../components/post/PostArticle";
import ReactionSection from "../components/post/ReactionSection";
import CommentsSection from "../components/post/CommentsSection";

export default function Post({ lang, user }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [reaction, setReaction] = useState("");
  useEffect(() => {
    api(`/api/posts/${id}`).then((post) => {
      setPost(post);
      setReaction(post.user_reaction || "");
    });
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
    <>
      <PostArticle post={post} lang={lang} />
      <ReactionSection lang={lang} post={post} reaction={reaction} user={user} onReact={react} />
      <CommentsSection
        lang={lang}
        user={user}
        comments={comments}
        comment={comment}
        setComment={setComment}
        onSubmit={submitComment}
        onEdit={editComment}
        onDelete={removeComment}
      />
    </>
  );
}
