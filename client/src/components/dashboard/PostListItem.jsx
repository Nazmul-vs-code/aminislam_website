import { Button, Card, CardBody, Chip } from "@heroui/react";
import { FiEdit3, FiTrash2 } from "react-icons/fi";

export default function PostListItem({ post, lang, onEdit, onDelete }) {
  return (
    <Card className="post-list-card">
      <CardBody className="post-list-card-body">
        <div className="post-list-copy">
          <h3>{post.title}</h3>
          <Chip size="sm" variant="flat" color={post.status === "published" ? "success" : "warning"}>
            {post.status === "published"
              ? (lang === "en" ? "Published" : "প্রকাশিত")
              : (lang === "en" ? "Draft" : "খসড়া")}
          </Chip>
        </div>
        <div className="post-list-actions">
          <Button size="sm" variant="bordered" startContent={<FiEdit3 />} onPress={() => onEdit(post)}>
            {lang === "en" ? "Edit" : "সম্পাদনা"}
          </Button>
          <Button size="sm" color="danger" variant="flat" startContent={<FiTrash2 />} onPress={() => onDelete(post.id)}>
            {lang === "en" ? "Delete" : "মুছুন"}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
