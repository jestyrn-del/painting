import type { Editor } from "@tiptap/react";
import LinkIco from "../../public/Assets/Common-LinkIco.svg";
import ListIco from "../../public/Assets/Common-ListIco.svg";
import AlignCenterIco from "../../public/Assets/Common-AlignCenter.svg";
import AlignLeftIco from "../../public/Assets/Common-AlignLeft.svg";
import AlignRightIco from "../../public/Assets/Common-AlignRight.svg";

// Replace text nodes in reverse order to keep positions and inline marks intact.
function changeCase(editor: Editor, initials: boolean) {
  const { state, view } = editor;
  const { from, to } = state.selection;
  if (from === to) return;
  const changes: { start: number; end: number; text: string }[] = [];
  let word = false;
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isText) {
      word = false;
      return;
    }
    const start = Math.max(pos, from),
      end = Math.min(pos + node.nodeSize, to);
    const part = node.text!.slice(start - pos, end - pos);
    let text = "";
    for (const ch of part) {
      const letter = /[\p{L}\p{N}\p{M}]/u.test(ch);
      text += !initials || (letter && !word) ? ch.toLocaleUpperCase("ru") : ch;
      word = letter;
    }
    if (text !== part) changes.push({ start, end, text });
  });
  const tr = state.tr;
  for (const { start, end, text } of changes.reverse()) {
    tr.replaceWith(
      start,
      end,
      state.schema.text(text, state.doc.nodeAt(start)?.marks),
    );
  }
  view.dispatch(tr.setSelection(state.selection.map(tr.doc, tr.mapping)));
  view.focus();
}

export function EditorTools({ editor }: { editor: Editor | null }) {
  return (
    <div
      className="request-editor-toolbar"
      onMouseDown={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (!editor || editor.state.selection.empty) e.stopPropagation();
      }}
    >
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
        title="Все буквы прописные"
        onClick={() => editor && changeCase(editor, false)}
      >
        AA
      </button>
      <button
        type="button"
        title="Каждое слово с прописной"
        onClick={() => editor && changeCase(editor, true)}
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
            editor.chain().focus().unsetLink().run();
            return;
          }

          const href = /^(https?:\/\/|mailto:)/i.test(url.trim())
            ? url.trim()
            : "https://" + url.trim();
          if (!URL.canParse(href)) return;
          editor.chain().focus().setLink({ href }).run();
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
