import { Button, Card, CardBody } from "@heroui/react";
import { FiEdit3, FiTrash2 } from "react-icons/fi";

export default function CommentItem({ item, user, lang, onEdit, onDelete }) {
  const canManage = user?.id === item.user_id || user?.role === "admin";
  return (
    <Card className="comment-card">
      <CardBody>
        <div className="comment-author">{item.name || "Reader"}</div>
        <p className="comment-text">{item.content}</p>
        {canManage && (
          <div className="comment-actions">
            {user?.id === item.user_id && (
              <Button size="sm" variant="light" startContent={<FiEdit3 />} onPress={() => onEdit(item)}>
                {lang === "en" ? "Edit" : "সম্পাদনা"}
              </Button>
            )}
            <Button size="sm" variant="light" color="danger" startContent={<FiTrash2 />} onPress={() => onDelete(item.id)}>
              {lang === "en" ? "Delete" : "মুছুন"}
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
