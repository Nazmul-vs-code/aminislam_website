import { Button, Textarea } from "@heroui/react";

export default function CommentForm({ lang, comment, setComment, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="mb-6">
      <Textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder={lang === "en" ? "Write a comment…" : "মন্তব্য লিখুন…"}
        minRows={3}
      />
      <Button type="submit" color="primary" className="mt-3">
        {lang === "en" ? "Post comment" : "মন্তব্য প্রকাশ"}
      </Button>
    </form>
  );
}
