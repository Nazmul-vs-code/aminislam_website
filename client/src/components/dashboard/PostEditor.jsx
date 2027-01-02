import { Button, Card, CardBody, CardHeader, Input, Select, SelectItem, Textarea } from "@heroui/react";
import { FiEdit3, FiImage, FiSave, FiSend } from "react-icons/fi";

export default function PostEditor({ lang, form, setForm, editing, onSubmit, saving }) {
  return (
    <Card className="editor-card">
      <CardHeader className="editor-card-header">
        <div className="editor-heading-icon"><FiEdit3 /></div>
        <div>
          <h2>{editing ? (lang === "en" ? "Edit story" : "গল্প সম্পাদনা") : (lang === "en" ? "Write a story" : "একটি গল্প লিখুন")}</h2>
          <p>{lang === "en" ? "Fill in the details below to publish your next update." : "পরবর্তী গল্প প্রকাশ করতে নিচের তথ্য পূরণ করুন।"}</p>
        </div>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} className="post-editor">
          <Input
            variant="bordered"
            size="lg"
            label={lang === "en" ? "Title" : "শিরোনাম"}
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            isRequired
          />
          <Textarea
            variant="bordered"
            size="lg"
            label={lang === "en" ? "Content" : "কন্টেন্ট"}
            value={form.content}
            onChange={(event) => setForm({ ...form, content: event.target.value })}
            minRows={10}
            isRequired
          />
          <Input
            variant="bordered"
            size="lg"
            startContent={<FiImage />}
            label={lang === "en" ? "Featured image URL" : "ফিচার্ড ছবির URL"}
            value={form.featuredImage}
            onChange={(event) => setForm({ ...form, featuredImage: event.target.value })}
            description={lang === "en" ? "Optional: paste a direct Pexels or image URL." : "ঐচ্ছিক: সরাসরি Pexels বা ছবির URL দিন।"}
          />
          <Select
            variant="bordered"
            size="lg"
            label={lang === "en" ? "Status" : "স্ট্যাটাস"}
            selectedKeys={[form.status]}
            onSelectionChange={(keys) => setForm({ ...form, status: [...keys][0] })}
          >
            <SelectItem key="draft">{lang === "en" ? "Draft" : "খসড়া"}</SelectItem>
            <SelectItem key="published">{lang === "en" ? "Publish" : "প্রকাশ"}</SelectItem>
          </Select>
          <Button type="submit" className="editor-submit" isLoading={saving} startContent={editing ? <FiSave /> : <FiSend />}>
            {editing
              ? (lang === "en" ? "Update post" : "পোস্ট আপডেট")
              : (lang === "en" ? "Save post" : "পোস্ট সংরক্ষণ")}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
