import { Link } from "react-router-dom";
import { Card, CardBody, CardHeader } from "@heroui/react";

export default function PostCard({ post, lang }) {
  return (
    <Card isPressable as={Link} href={`/posts/${post.id}`} className="border">
      {post.featured_image && <img src={post.featured_image} alt="" className="h-48 w-full object-cover" />}
      <CardHeader><h2 className="text-xl font-semibold">{post.title}</h2></CardHeader>
      <CardBody>
        <p className="text-gray-600 line-clamp-3">{post.content}</p>
        <p className="mt-4 text-sm text-gray-500">
          {post.author_name} · {new Date(post.published_at).toLocaleDateString(lang)}
        </p>
      </CardBody>
    </Card>
  );
}
