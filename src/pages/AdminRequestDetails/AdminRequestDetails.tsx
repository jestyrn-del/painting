import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";

import "./AdminRequestDetails.css";

import Arrow from '../../../public/Assets/Header-arrow-down-Dark.svg';

import LinkIco from '../../../public/Assets/Common-LinkIco.svg';
import ListIco from '../../../public/Assets/Common-ListIco.svg';
import AlignCenterIco from '../../../public/Assets/Common-AlignCenter.svg';
import AlignLeftIco from '../../../public/Assets/Common-AlignLeft.svg';
import AlignRightIco from '../../../public/Assets/Common-AlignRight.svg';

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";

type RequestStatus = "В работе" | "Не начат" | "Завершено" | "Отменено";

const statuses: RequestStatus[] = [
  "В работе",
  "Не начат",
  "Завершено",
  "Отменено",
];

export const AdminRequestDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [status, setStatus] = useState<RequestStatus>("В работе");
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [message, setMessage] = useState("");

  const handleDelete = () => {
    const confirmed = window.confirm(
      "Вы действительно хотите удалить эту заявку?",
    );

    if (!confirmed) return;

    // Здесь позднее подключим DELETE-запрос к API.
    navigate("/admin/requests");
  };

  const handleSend = () => {
    if (!message.trim()) return;

    // Здесь позднее подключим отправку ответа через API.
    console.log("Ответ на заявку:", id, message);
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      TextAlign.configure({
        types: ["paragraph", "heading"],
      }),
    ],
    content: message,
    onUpdate: ({ editor }) => {
      setMessage(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "request-editor-input",
        "aria-label": "Текст ответа на заявку",
      },
    },
  });

  return (
    <main className="admin-request-details">
      <AdminHeader />

      <section className="request-details-content">
        {/* Верхняя панель */}
        <div className="request-details-top">
          <h1>ЗАЯВКА РАСЧЁТ СТОИМОСТИ</h1>

          <div className="request-navigation">
            <button className="request-navigation-active" type="button" onClick={() => navigate("/admin/requests")}>
              сохранить
            </button>

            <button className="request-navigation-next" type="button" onClick={() => navigate("/admin/requests")}>
              закрыть
            </button>
          </div>
        </div>

        {/* Основная область */}
        <div className="request-details-columns">
          {/* Левая колонка */}
          <section className="request-customer-info">
            <div className="request-customer-fields">
              <p className="request-customer-date">
                12:30 Иванов Иван Иванович
              </p>

              <div className="request-info-row">
                <span>Вид работ:</span>
                <p>Оборудование</p>
              </div>

              <div className="request-info-row">
                <span>Имя заказчика:</span>
                <p>Иванов Иван</p>
              </div>

              <div className="request-info-row">
                <span>Телефон:</span>
                <p>89826922325</p>
              </div>

              <div className="request-info-row">
                <span>Почта для рассылки:</span>
                <p>ivanov@mail.ru</p>
              </div>

              <div className="request-info-row">
                <span>Дополнительная инфо:</span>
                <p>Нужно 16м2</p>
              </div>

              <div className="request-info-row">
                <span>Тип для оборудования:</span>
                <p>Камеры порошковой окраски</p>
              </div>
            </div>

            <button className="request-delete-button" type="button" onClick={handleDelete}>
              Удалить заявку
            </button>
          </section>

          {/* Правая колонка */}
          <section className="request-response">
            {/* Статус */}
            <div className="request-status-details-block">
              <label>Задать тег</label>

              <div className="request-status-details-wrapper">
                <button type="button" className={`request-status-details-select status-${statusClass(status)}`} onClick={() => setIsStatusOpen((prev) => !prev)}>
                  <span>{status}</span>
                  <img className={`request-status-details-arrow ${isStatusOpen ? "open" : ""}`} src={Arrow} alt="arrow" />
                </button>

                {isStatusOpen && (
                  <div className="request-status-details-options">
                    {statuses.map((item) => (
                      <button
                        type="button"
                        key={item}
                        className={`request-status-details-option status-${statusClass(item)}`}
                        onClick={() => {
                          setStatus(item);
                          setIsStatusOpen(false);
                        }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Редактор ответа */}
            <div className="request-reply-block">
              <label>Ответить</label>

              <div className="request-editor">
                <div className="request-editor-toolbar">
                  <button type="button" className={editor?.isActive("bold") ? "active" : ""} title="Жирный" onClick={() => editor?.chain().focus().toggleBold().run()}>
                    B
                  </button>

                  <button type="button" title="Увеличить размер" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
                    AA
                  </button>

                  <button type="button" title="Обычный текст" onClick={() => editor?.chain().focus().setParagraph().run()}>
                    Aa
                  </button>

                  <button type="button" className={editor?.isActive("italic") ? "active" : ""} title="Курсив" onClick={() => editor?.chain().focus().toggleItalic().run()}>
                    I
                  </button>

                  <button type="button" className={editor?.isActive("underline") ? "active" : ""} title="Подчеркнутый" onClick={() => editor?.chain().focus().toggleUnderline().run()} >
                    U
                  </button>

                  <button type="button" className={editor?.isActive("strike") ? "active" : ""} title="Зачеркнутый" onClick={() => editor?.chain().focus().toggleStrike().run()} >
                    S
                  </button>

                  <button
                    type="button"
                    title="Добавить ссылку"
                    onClick={() => {
                      if (!editor) return;

                      const previousUrl = editor.getAttributes("link").href;
                      const url = window.prompt("Введите адрес ссылки:", previousUrl || "https://");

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

                  <button type="button" className={editor?.isActive({ textAlign: "left" }) ? "active" : ""} title="По левому краю" onClick={() => editor?.chain().focus().setTextAlign("left").run()}>
                    <img src={AlignLeftIco} alt="" />
                  </button>

                  <button type="button" className={editor?.isActive({ textAlign: "center" }) ? "active" : ""} title="По центру" onClick={() => editor?.chain().focus().setTextAlign("center").run()}>
                    <img src={AlignCenterIco} alt="" />
                  </button>

                  <button type="button" className={editor?.isActive({ textAlign: "right" }) ? "active" : ""} title="По правому краю" onClick={() => editor?.chain().focus().setTextAlign("right").run()}>
                    <img src={AlignRightIco} alt="" />
                  </button>

                  <button type="button" className={editor?.isActive("bulletList") ? "active" : ""} title="Маркированный список" onClick={() => editor?.chain().focus().toggleBulletList().run()}>
                    <img src={ListIco} alt="" />
                  </button>
                </div>

                <div className="request-editor-area">
                  <EditorContent editor={editor} />
                </div>
              </div>

              <button type="button" className="request-send-button" onClick={handleSend} disabled={!editor || editor.isEmpty}>
                Отправить
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
};

function statusClass(status: RequestStatus) {
  switch (status) {
    case "В работе":
      return "in-progress";
    case "Не начат":
      return "not-started";
    case "Завершено":
      return "completed";
    case "Отменено":
      return "cancelled";
  }
}

export default AdminRequestDetails;