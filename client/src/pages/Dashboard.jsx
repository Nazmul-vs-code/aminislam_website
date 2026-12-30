import { useEffect, useState } from "react";
import { Button, Input, Textarea, Select, SelectItem } from "@heroui/react";
import { api } from "../api";

const empty = { title: "", content: "", featuredImage: "", status: "draft" };
export default function Dashboard({ lang }) {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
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
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">{lang === "en" ? "Admin Dashboard" : "অ্যাডমিন ড্যাশবোর্ড"}</h1>
      <form onSubmit={submit} className="space-y-4 border p-5 mb-10">
        <Input label={lang === "en" ? "Title" : "শিরোনাম"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} isRequired />
        <Textarea label={lang === "en" ? "Content" : "কন্টেন্ট"} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} minRows={10} isRequired />
        <Input label={lang === "en" ? "Featured image URL (optional)" : "ফিচার্ড ছবি URL (ঐচ্ছিক)"} value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} />
        <Select label={lang === "en" ? "Status" : "স্ট্যাটাস"} selectedKeys={[form.status]} onSelectionChange={(keys) => setForm({ ...form, status: [...keys][0] })}>
          <SelectItem key="draft">{lang === "en" ? "Draft" : "খসড়া"}</SelectItem>
          <SelectItem key="published">{lang === "en" ? "Publish" : "প্রকাশ"}</SelectItem>
        </Select>
        <Button type="submit" color="primary">{editing ? (lang === "en" ? "Update post" : "পোস্ট আপডেট") : (lang === "en" ? "Save post" : "পোস্ট সংরক্ষণ")}</Button>
      </form>
      <h2 className="text-2xl font-semibold mb-4">{lang === "en" ? "All posts" : "সব পোস্ট"}</h2>
      <div className="space-y-3">
        {posts.map((post) => <div key={post.id} className="border p-4 flex justify-between gap-4">
          <div><h3 className="font-semibold">{post.title}</h3><p className="text-sm text-gray-500">{post.status}</p></div>
          <div className="flex gap-2"><Button size="sm" variant="bordered" onPress={() => edit(post)}>{lang === "en" ? "Edit" : "সম্পাদনা"}</Button><Button size="sm" color="danger" onPress={() => remove(post.id)}>{lang === "en" ? "Delete" : "মুছুন"}</Button></div>
        </div>)}
      </div>
    </div>
  );
}
