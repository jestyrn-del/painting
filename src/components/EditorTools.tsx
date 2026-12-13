import type { Editor } from "@tiptap/react";
import LinkIco from "../../public/Assets/Common-LinkIco.svg";
import ListIco from "../../public/Assets/Common-ListIco.svg";
import AlignCenterIco from "../../public/Assets/Common-AlignCenter.svg";
import AlignLeftIco from "../../public/Assets/Common-AlignLeft.svg";
import AlignRightIco from "../../public/Assets/Common-AlignRight.svg";

export function EditorTools({ editor }: { editor: Editor | null }) {
  return (
    <div className="request-editor-toolbar">
      <button
        type="button"
        className={editor?.isActive("bold") ? "active" : ""}
        title="Жирный"
        onClick={() => editor?.chain().focus().toggleBold().run()}
      >
        B
      </button>

      <button
        type="button"
        title="Увеличить размер"
        onClick={() =>
          editor?.chain().focus().toggleHeading({ level: 2 }).run()
        }
      >
        AA
      </button>

      <button
        type="button"
        title="Обычный текст"
        onClick={() => editor?.chain().focus().setParagraph().run()}
      >
        Aa
      </button>

      <button
        type="button"
        className={editor?.isActive("italic") ? "active" : ""}
        title="Курсив"
        onClick={() => editor?.chain().focus().toggleItalic().run()}
      >
        I
      </button>

      <button
        type="button"
        className={editor?.isActive("underline") ? "active" : ""}
        title="Подчеркнутый"
        onClick={() => editor?.chain().focus().toggleUnderline().run()}
      >
        U
      </button>

      <button
        type="button"
        className={editor?.isActive("strike") ? "active" : ""}
        title="Зачеркнутый"
        onClick={() => editor?.chain().focus().toggleStrike().run()}
      >
        S
      </button>

      <button
        type="button"
        title="Добавить ссылку"
        onClick={() => {
          if (!editor) return;

          const previousUrl = editor.getAttributes("link").href;
          const url = window.prompt(
            "Введите адрес ссылки:",
            previousUrl || "https://",
          );

          if (url === null) return;

          if (url.trim() === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
          }

          editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href: url.trim() })
            .run();
        }}
      >
        <img src={LinkIco} alt="" />
      </button>

      <button
        type="button"
        className={editor?.isActive({ textAlign: "left" }) ? "active" : ""}
        title="По левому краю"
        onClick={() => editor?.chain().focus().setTextAlign("left").run()}
      >
        <img src={AlignLeftIco} alt="" />
      </button>

      <button
        type="button"
        className={editor?.isActive({ textAlign: "center" }) ? "active" : ""}
        title="По центру"
        onClick={() => editor?.chain().focus().setTextAlign("center").run()}
      >
        <img src={AlignCenterIco} alt="" />
      </button>

      <button
        type="button"
        className={editor?.isActive({ textAlign: "right" }) ? "active" : ""}
        title="По правому краю"
        onClick={() => editor?.chain().focus().setTextAlign("right").run()}
      >
        <img src={AlignRightIco} alt="" />
      </button>

      <button
        type="button"
        className={editor?.isActive("bulletList") ? "active" : ""}
        title="Маркированный список"
        onClick={() => editor?.chain().focus().toggleBulletList().run()}
      >
        <img src={ListIco} alt="" />
      </button>
    </div>
  );
}
