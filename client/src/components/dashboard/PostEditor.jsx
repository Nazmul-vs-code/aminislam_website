import { Button, Input, Select, SelectItem, Textarea } from "@heroui/react";

export default function PostEditor({ lang, form, setForm, editing, onSubmit, onImageUpload, uploading }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4 border p-5 mb-10">
      <Input
        label={lang === "en" ? "Title" : "শিরোনাম"}
        value={form.title}
        onChange={(event) => setForm({ ...form, title: event.target.value })}
        isRequired
      />
      <Textarea
        label={lang === "en" ? "Content" : "কন্টেন্ট"}
        value={form.content}
        onChange={(event) => setForm({ ...form, content: event.target.value })}
        minRows={10}
        isRequired
      />
      <Input
        label={lang === "en" ? "Featured image URL (optional)" : "ফিচার্ড ছবি URL (ঐচ্ছিক)"}
        value={form.featuredImage}
        onChange={(event) => setForm({ ...form, featuredImage: event.target.value })}
      />
      <Input
        type="file"
        accept="image/*"
        label={lang === "en" ? "Upload featured image" : "ফিচার্ড ছবি আপলোড"}
        onChange={(event) => onImageUpload(event.target.files?.[0])}
        isDisabled={uploading}
      />
      <Select
        label={lang === "en" ? "Status" : "স্ট্যাটাস"}
        selectedKeys={[form.status]}
        onSelectionChange={(keys) => setForm({ ...form, status: [...keys][0] })}
      >
        <SelectItem key="draft">{lang === "en" ? "Draft" : "খসড়া"}</SelectItem>
        <SelectItem key="published">{lang === "en" ? "Publish" : "প্রকাশ"}</SelectItem>
      </Select>
      <Button type="submit" color="primary">
        {editing
          ? (lang === "en" ? "Update post" : "পোস্ট আপডেট")
          : (lang === "en" ? "Save post" : "পোস্ট সংরক্ষণ")}
      </Button>
    </form>
  );
}
