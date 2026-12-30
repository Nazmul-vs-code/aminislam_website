import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { api } from "../api";

export default function Home({ lang }) {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { api("/api/posts").then(setPosts).catch((e) => setError(e.message)); }, []);
  return (
    <>
      <header className="mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4">{lang === "en" ? "Amin Islam" : "আমিন ইসলাম"}</h1>
        <p className="text-lg text-gray-600">{lang === "en" ? "Thoughts on life, learning, and society." : "জীবন, শিক্ষা ও সমাজ নিয়ে ভাবনা।"}</p>
      </header>
      {error && <p className="text-red-600">{error}</p>}
      <section className="grid gap-6 sm:grid-cols-2">
        {posts.map((post) => (
          <Card key={post.id} isPressable as={Link} href={`/posts/${post.id}`} className="border">
            {post.featured_image && <img src={post.featured_image} alt="" className="h-48 w-full object-cover" />}
            <CardHeader><h2 className="text-xl font-semibold">{post.title}</h2></CardHeader>
            <CardBody>
              <p className="text-gray-600 line-clamp-3">{post.content}</p>
              <p className="mt-4 text-sm text-gray-500">{post.author_name} · {new Date(post.published_at).toLocaleDateString(lang)}</p>
            </CardBody>
          </Card>
        ))}
      </section>
      {!posts.length && !error && <p className="text-gray-500">{lang === "en" ? "No published posts yet." : "এখনও কোনো প্রকাশিত পোস্ট নেই।"}</p>}
    </>
  );
}
