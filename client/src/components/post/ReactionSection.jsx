import { Button } from "@heroui/react";

const emojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export default function ReactionSection({ lang, post, reaction, user, onReact }) {
  return (
    <section className="border-t pt-6">
      <h2 className="font-semibold mb-3">{lang === "en" ? "Reactions" : "প্রতিক্রিয়া"}</h2>
      <div className="flex gap-2 flex-wrap">
        {emojis.map((emoji) => (
          <Button
            key={emoji}
            variant={reaction === emoji ? "solid" : "bordered"}
            onPress={() => onReact(emoji)}
            isDisabled={!user}
          >
            {emoji} {post.reactions?.[emoji] || 0}
          </Button>
        ))}
      </div>
    </section>
  );
}
