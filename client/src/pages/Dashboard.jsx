import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api";
import PostEditor from "../components/dashboard/PostEditor";
import PostList from "../components/dashboard/PostList";

const empty = { title: "", content: "", featuredImage: "", status: "draft" };
export default function Dashboard({ lang }) {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const load = () => api("/api/admin/posts").then(setPosts).catch((error) => {
    setError(error.message);
    toast.error(error.message);
  });
  useEffect(load, []);
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api(editing ? `/api/admin/posts/${editing}` : "/api/admin/posts", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      setForm(empty);
      setEditing(null);
      await load();
      toast.success(editing ? "Post updated." : "Post saved.");
    } catch (error) {
      setError(error.message);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };
  const edit = (post) => { setEditing(post.id); setForm({ title: post.title, content: post.content, featuredImage: post.featured_image || "", status: post.status }); };
  const remove = async (id) => {
    try {
      await api(`/api/admin/posts/${id}`, { method: "DELETE" });
      await load();
      toast.success("Post deleted.");
    } catch (error) {
      toast.error(error.message);
    }
  };
  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <span className="section-kicker">{lang === "en" ? "CONTENT STUDIO" : "কনটেন্ট স্টুডিও"}</span>
        <h1>{lang === "en" ? "Admin Dashboard" : "অ্যাডমিন ড্যাশবোর্ড"}</h1>
        <p>{lang === "en" ? "Create and manage stories for the journal." : "জার্নালের গল্প তৈরি ও পরিচালনা করুন।"}</p>
      </div>
      {error && <div className="api-error" role="alert"><strong>{lang === "en" ? "Dashboard error" : "ড্যাশবোর্ড ত্রুটি"}</strong><span>{error}</span></div>}
      <PostEditor lang={lang} form={form} setForm={setForm} editing={editing} onSubmit={submit} saving={saving} />
      <div className="dashboard-list-heading">
        <h2>{lang === "en" ? "All posts" : "সব পোস্ট"}</h2>
        <span>{posts.length} {lang === "en" ? "posts" : "টি পোস্ট"}</span>
      </div>
      <PostList posts={posts} lang={lang} onEdit={edit} onDelete={remove} />
    </div>
  );
}
