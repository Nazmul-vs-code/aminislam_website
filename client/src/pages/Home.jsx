import { useEffect, useState } from "react";
import { api } from "../api";
import HeroSection from "../components/home/HeroSection";
import PostGrid from "../components/home/PostGrid";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Home({ lang }) {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { api("/api/posts").then(setPosts).catch((e) => setError(e.message)); }, []);
  return (
    <>
      <HeroSection lang={lang} />
      <ErrorMessage message={error} />
      <PostGrid posts={posts} lang={lang} />
      {!posts.length && !error && <p className="text-gray-500">{lang === "en" ? "No published posts yet." : "এখনও কোনো প্রকাশিত পোস্ট নেই।"}</p>}
    </>
  );
}
