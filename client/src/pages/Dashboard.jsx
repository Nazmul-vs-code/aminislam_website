import { useEffect, useState } from "react";
import { api } from "../api";
import { supabase } from "../lib/supabase";
import PostEditor from "../components/dashboard/PostEditor";
import PostList from "../components/dashboard/PostList";

const empty = { title: "", content: "", featuredImage: "", status: "draft" };
export default function Dashboard({ lang }) {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const load = () => api("/api/admin/posts").then(setPosts);
  useEffect(load, []);
  const submit = async (event) => {
    event.preventDefault();
    await api(editing ? `/api/admin/posts/${editing}` : "/api/admin/posts", {
      method: editing ? "PUT" : "POST",
      body: JSON.stringify(form)
    });
    setForm(empty); setEditing(null); load();
  };
  const edit = (post) => { setEditing(post.id); setForm({ title: post.title, content: post.content, featuredImage: post.featured_image || "", status: post.status }); };
  const remove = async (id) => { await api(`/api/admin/posts/${id}`, { method: "DELETE" }); load(); };
  const uploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const path = `${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage.from("post-images").upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from("post-images").getPublicUrl(path);
      setForm({ ...form, featuredImage: data.publicUrl });
    } finally {
      setUploading(false);
    }
  };
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">{lang === "en" ? "Admin Dashboard" : "অ্যাডমিন ড্যাশবোর্ড"}</h1>
      <PostEditor lang={lang} form={form} setForm={setForm} editing={editing} onSubmit={submit} onImageUpload={uploadImage} uploading={uploading} />
      <h2 className="text-2xl font-semibold mb-4">{lang === "en" ? "All posts" : "সব পোস্ট"}</h2>
      <PostList posts={posts} lang={lang} onEdit={edit} onDelete={remove} />
    </div>
  );
}
