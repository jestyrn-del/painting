import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminNewsEdit.css";

export default function AdminNewsEdit() {
  const [image, setImage] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Выберите изображение");
      event.target.value = "";
      return;
    }

    setImage(file);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!image || !title.trim() || !content.trim()) {
      alert("Заполните все поля и добавьте изображение");
      return;
    }

    // Пока данные остаются на фронтенде.
    console.log({
      image,
      title: title.trim(),
      content: content.trim(),
    });

    alert("Новость подготовлена. Отправка на сервер пока не подключена.");
  };

  return (
    <main className="admin-news-create">
      <header className="admin-news-create-header">
        <Link to="/admin/news" className="admin-news-create-back">
          ← Новостной поток
        </Link>

        <div className="admin-news-create-header-actions">
          <Link to="/admin/home" className="admin-news-create-cancel">
            Отмена
          </Link>

          <button
            type="submit"
            form="admin-news-create-form"
            className="admin-news-create-publish"
          >
            Опубликовать
          </button>
        </div>
      </header>

      <section className="admin-news-create-section">
        <div className="admin-news-create-heading">
          <span>Кабинет администратора / Новости</span>
          <h1>Новая новость</h1>
          <p>Заполните информацию для публикации новости на сайте.</p>
        </div>

        <form
          id="admin-news-create-form"
          className="admin-news-create-form"
          onSubmit={handleSubmit}
        >
          <label className="admin-news-image-upload">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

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

          <textarea
            className="admin-news-content-input"
            placeholder="Основной текст"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />
        </form>
      </section>
    </main>
  );
}
