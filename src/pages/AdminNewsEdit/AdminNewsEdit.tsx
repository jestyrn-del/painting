import { editorLinkEvents } from "../../components/editorLinks";
import { EditorTools } from "../../components/EditorTools";
import TextAlign from "@tiptap/extension-text-align";
import picture from "../../assets/AdminImage.svg";
import arrow from "../../assets/AdminArrow.svg";
import { useEffect, useState, useRef } from "react";
import { useAccount } from "../../adminData";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { initialNews } from "../AdminNews/news";
import { Link, useParams } from "react-router-dom";
import "./AdminNewsEdit.css";

export default function AdminNewsEdit() {
  const { id } = useParams();
  const item = initialNews.find((n) => String(n.id) === id);
  const [notice, setNotice] = useState("");
  const draftKey = "news-draft:" + useAccount().mail + ":" + id;
  const [draft] = useState(() =>
    JSON.parse(sessionStorage.getItem(draftKey) || "null"),
  );
  const [format, setFormat] = useState(false);
  const editor = useEditor({
    editorProps: { handleDOMEvents: editorLinkEvents },
    shouldRerenderOnTransaction: true,
    onFocus: () => setFormat(true),
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: draft?.body ?? {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: item ? [{ type: "text", text: item.description }] : [],
        },
      ],
    },
  });

  const [title, setTitle] = useState<string>(draft?.title ?? item?.title ?? "");

  const upload = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState(item?.image);
  useEffect(
    () => () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    },
    [imagePreview],
  );

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Выберите изображение");
      event.target.value = "";
      return;
    }

    setImagePreview(URL.createObjectURL(file));
    event.target.value = "";
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editor || editor.isEmpty || !title.trim()) {
      setNotice("Заполните заголовок и текст");
      return;
    }
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ title, body: editor.getJSON() }),
      );
      setNotice(
        "Демо: текст сохранён в этой вкладке. Публикация и сохранение обложки не подключены.",
      );
    } catch {
      setNotice("Не удалось сохранить черновик в браузере");
    }
  };

  return (
    <main className="admin-news-create">
      <header className="admin-news-create-header">
        {format ? (
          <>
            <EditorTools editor={editor} />
            <button
              type="button"
              className="desk-btn"
              onClick={() => setFormat(false)}
            >
              ок
            </button>
          </>
        ) : (
          <>
            <button
              type="submit"
              form="admin-news-create-form"
              className="desk-btn accent"
            >
              опубликовать
            </button>
            <Link to="/admin/news" className="desk-btn">
              закрыть
            </Link>
          </>
        )}
      </header>
      <section className="admin-news-create-section">
        <form
          id="admin-news-create-form"
          className="admin-news-create-form"
          onSubmit={handleSubmit}
        >
          <div className="admin-news-image-upload">
            <input
              ref={upload}
              aria-label="Загрузить изображение"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {imagePreview ? (
              <div className="admin-news-image-preview">
                <img src={imagePreview} alt="Обложка новости" />

                <div className="cover-actions">
                  <button
                    type="button"
                    className="desk-btn accent"
                    onClick={() => upload.current?.click()}
                  >
                    изменить изображение
                  </button>
                  <button
                    type="button"
                    className="desk-btn"
                    onClick={() => setImagePreview(undefined)}
                  >
                    удалить
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-news-image-empty">
                <img src={picture} alt="" />
                <span>
                  загрузить файл <img src={arrow} alt="" />
                </span>
              </div>
            )}
          </div>
          <input
            className="admin-news-title-input"
            type="text"
            placeholder="Заголовок"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
            required
          />
          <EditorContent editor={editor} className="news-body" />
          {notice && <small role="status">{notice}</small>}
        </form>
      </section>
    </main>
  );
}
