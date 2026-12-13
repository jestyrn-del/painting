import { useEffect, useState } from "react";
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
  const editor = useEditor({
    shouldRerenderOnTransaction: true,
    extensions: [StarterKit],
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
        "Текст сохранён в этой вкладке. Обложка доступна только для просмотра.",
      );
    } catch {
      setNotice("Не удалось сохранить черновик в браузере");
    }
  };

  return (
    <main className="admin-news-create">
      <header className="admin-news-create-header">
        <Link to="/admin/news" className="admin-news-create-back">
          ← Новостной поток
        </Link>

        <div className="admin-news-create-header-actions">
          <Link to="/admin/news" className="admin-news-create-cancel">
            Отмена
          </Link>

          <button
            type="submit"
            form="admin-news-create-form"
            className="admin-news-create-publish"
          >
            Сохранить черновик
          </button>
        </div>
      </header>

      <section className="admin-news-create-section">
        <div className="admin-news-create-heading">
          <span>Кабинет администратора / Новости</span>
          <h1>{item ? "Редактирование новости" : "Новая новость"}</h1>
          <p>
            Черновик текста хранится в этой вкладке. Публикация на сайт не
            подключена.
          </p>
        </div>

        <form
          id="admin-news-create-form"
          className="admin-news-create-form"
          onSubmit={handleSubmit}
        >
          <label className="admin-news-image-upload">
            <input type="file" accept="image/*" onChange={handleImageChange} />

            {imagePreview ? (
              <div className="admin-news-image-preview">
                <img src={imagePreview} alt="Обложка новости" />

                <span className="admin-news-image-change">
                  Изменить изображение
                </span>
              </div>
            ) : (
              <div className="admin-news-image-empty">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="8"
                    y="8"
                    width="48"
                    height="48"
                    rx="5"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <circle
                    cx="23"
                    cy="23"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    d="M12 46L25 33L34 42L40 36L52 48"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <span>
                  Загрузить файл <b>→</b>
                </span>

                <small>Нажмите, чтобы выбрать изображение</small>
              </div>
            )}
          </label>

          <input
            className="admin-news-title-input"
            type="text"
            placeholder="Заголовок"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
            required
          />

          <div
            className="news-format"
            role="toolbar"
            aria-label="Форматирование"
          >
            {(
              ["bold", "italic", "underline", "strike", "bulletList"] as const
            ).map((mark, i) => (
              <button
                key={mark}
                type="button"
                aria-pressed={editor?.isActive(mark)}
                aria-label={
                  [
                    "Полужирный",
                    "Курсив",
                    "Подчёркнутый",
                    "Зачёркнутый",
                    "Список",
                  ][i]
                }
                onClick={() => {
                  const chain = editor?.chain().focus();
                  if (mark === "bulletList") chain?.toggleBulletList().run();
                  else chain?.toggleMark(mark).run();
                }}
              >
                {["B", "I", "U", "S", "• ≡"][i]}
              </button>
            ))}
          </div>
          <EditorContent editor={editor} className="news-body" />
          <small role="status">{notice}</small>
        </form>
      </section>
    </main>
  );
}
