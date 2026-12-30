import { Button } from "@heroui/react";

export default function PostListItem({ post, lang, onEdit, onDelete }) {
  return (
    <div className="border p-4 flex justify-between gap-4">
      <div>
        <h3 className="font-semibold">{post.title}</h3>
        <p className="text-sm text-gray-500">{post.status}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="bordered" onPress={() => onEdit(post)}>
          {lang === "en" ? "Edit" : "সম্পাদনা"}
        </Button>
        <Button size="sm" color="danger" onPress={() => onDelete(post.id)}>
          {lang === "en" ? "Delete" : "মুছুন"}
        </Button>
      </div>
    </div>
  );
}
