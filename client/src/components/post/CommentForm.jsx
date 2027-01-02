import { Button, Card, CardBody, Textarea } from "@heroui/react";
import { FiSend } from "react-icons/fi";

export default function CommentForm({ lang, comment, setComment, onSubmit }) {
  return (
    <Card className="comment-form-card">
      <CardBody>
        <form onSubmit={onSubmit} className="comment-form">
          <Textarea
            variant="bordered"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={lang === "en" ? "Write a comment…" : "মন্তব্য লিখুন…"}
            minRows={3}
            isRequired
          />
          <Button type="submit" className="comment-submit" startContent={<FiSend />}>
            {lang === "en" ? "Post comment" : "মন্তব্য প্রকাশ"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
