import { Button } from "@heroui/react";

export default function LanguageToggle({ lang, onChange }) {
  return (
    <Button size="sm" variant="flat" onPress={() => onChange(lang === "en" ? "bn" : "en")}>
      {lang === "en" ? "বাংলা" : "English"}
    </Button>
  );
}
