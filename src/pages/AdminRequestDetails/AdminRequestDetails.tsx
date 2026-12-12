import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";

import "./AdminRequestDetails.css";

import Arrow from "../../../public/Assets/Header-arrow-down-Dark.svg";

import LinkIco from "../../../public/Assets/Common-LinkIco.svg";
import ListIco from "../../../public/Assets/Common-ListIco.svg";
import AlignCenterIco from "../../../public/Assets/Common-AlignCenter.svg";
import AlignLeftIco from "../../../public/Assets/Common-AlignLeft.svg";
import AlignRightIco from "../../../public/Assets/Common-AlignRight.svg";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";

import {
  useData,
  types,
  statuses as labels,
  manualStatuses as statuses,
  type RequestStatus,
  type Item,
  archiveRequest,
  changeStatus,
} from "../../adminData";
import { admin } from "../../api";
export function AdminRequestDetails() {
  const { id } = useParams();
  const path = "/requests/" + id;
  const { data, pending, reload } = useData<Item>(path);
  if (!data || data.id !== id)
    return (
      <main className="admin-request-details">
        <AdminHeader />
        {pending}
      </main>
    );
  return <Card key={id} item={data} path={path} reload={reload} />;
}
function Card({
  item,
  path,
  reload,
}: {
  item: Item;
  path: string;
  reload: () => void;
}) {
  const navigate = useNavigate();
  const [busy, lock] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(labels[item.status]);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(labels[item.status]);
  const editable = !item.archivedAt && !item.reply && item.status !== "Sending";
  const canReply = editable && (saved === "Не начат" || saved === "В работе");
  const visit = item.productionVisit;
  async function run(action: () => Promise<void>) {
    if (busy) return;
    lock(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const handleDelete = () => {
    if (
      confirm(
        item.archivedAt ? "Восстановить заявку?" : "Убрать заявку в архив?",
      )
    )
      void run(async () => {
        await archiveRequest(item.id, !item.archivedAt);
        navigate("/admin/requests");
      });
  };
  const handleSave = () =>
    run(async () => {
      const previous = Object.keys(labels).find(
        (key) => labels[key] === saved,
      )!;
      await changeStatus(item.id, previous, status as RequestStatus);
      setSaved(status);
    });
  const handleSend = () =>
    run(async () => {
      if (!editor || !message.trim()) return;
      await admin(path + "/reply", "POST", {
        text: message,
        html: editor.getHTML(),
      });
      reload();
    });
  async function download(id: string, name: string) {
    try {
      const blob = await (await admin(path + "/files/" + id)).blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      setError("Не удалось скачать файл.");
    }
  }
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
        horizontalRule: false,
      }),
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
    editable: !item.reply && !item.archivedAt,
    content:
      item.replyHtml ||
      (item.reply
        ? {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: item.reply }],
              },
            ],
          }
        : ""),
    onUpdate: ({ editor }) => {
      setMessage(editor.getText());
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
          <h1>
            {item.formType === "calculation"
              ? "ЗАЯВКА РАСЧЁТ СТОИМОСТИ"
              : types[item.formType]}
          </h1>

          <div className="request-navigation">
            <button
              className="request-navigation-active"
              type="button"
              onClick={handleSave}
              disabled={!editable || busy || status === saved}
            >
              сохранить
            </button>

            <button
              className="request-navigation-next"
              type="button"
              onClick={() => navigate("/admin/requests")}
            >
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
                {new Date(item.createdAt).toLocaleString("ru-RU")} · {item.name}
              </p>

              <div className="request-info-row">
                <span>Вид работ:</span>
                <p>{item.calculation?.direction || types[item.formType]}</p>
              </div>

              <div className="request-info-row">
                <span>Имя заказчика:</span>
                <p>{item.name}</p>
              </div>

              <div className="request-info-row">
                <span>Телефон:</span>
                <p>{item.phone}</p>
              </div>

              <div className="request-info-row">
                <span>Почта для рассылки:</span>
                <p>{item.email || "Не указана"}</p>
              </div>

              <div className="request-info-row">
                <span>Дополнительная инфо:</span>
                <p>{item.comment || "—"}</p>
              </div>

              <div className="request-info-row">
                <span>{visit ? "Визит:" : "Тип для оборудования:"}</span>
                <p>
                  {visit
                    ? visit.visitDate.split("-").reverse().join(".") +
                      ", " +
                      (visit.visitTime === "morning"
                        ? "до обеда"
                        : "после обеда")
                    : item.calculation?.equipmentType || "—"}
                </p>
              </div>
            </div>

            <div className="request-info-row">
              <span>Уведомление:</span>
              <p>
                {item.notifiedAt
                  ? new Date(item.notifiedAt).toLocaleString("ru-RU")
                  : item.notifyAfter
                    ? "В очереди"
                    : "Нет данных"}
              </p>
            </div>
            {item.files.map((f) => (
              <button
                key={f.id}
                className="request-navigation-next attachment"
                onClick={() => download(f.id, f.fileName)}
              >
                ↓ {f.fileName}
              </button>
            ))}
            {error && <p role="alert">{error}</p>}
            <button
              disabled={busy || item.status === "Sending"}
              className="request-delete-button"
              type="button"
              onClick={handleDelete}
            >
              {item.archivedAt ? "Восстановить заявку" : "Удалить заявку"}
            </button>
          </section>

          {/* Правая колонка */}
          <section className="request-response">
            {/* Статус */}
            <div className="request-status-details-block">
              <label>Задать тег</label>

              <div className="request-status-details-wrapper">
                <button
                  type="button"
                  className={`request-status-details-select status-${statusClass(status)}`}
                  disabled={!editable || busy}
                  onClick={() => setIsStatusOpen((prev) => !prev)}
                >
                  <span>{status}</span>
                  <img
                    className={`request-status-details-arrow ${isStatusOpen ? "open" : ""}`}
                    src={Arrow}
                    alt="arrow"
                  />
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
              <label>
                {item.email
                  ? item.reply
                    ? labels[item.status]
                    : "Ответить"
                  : "Результат звонка"}
              </label>
              {status !== saved && (
                <p>Сохраните выбранный статус перед ответом.</p>
              )}
              {item.status === "Sending" && (
                <button onClick={reload}>Обновить</button>
              )}

              <div className="request-editor">
                {editable && (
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
                        editor
                          ?.chain()
                          .focus()
                          .toggleHeading({ level: 2 })
                          .run()
                      }
                    >
                      AA
                    </button>

                    <button
                      type="button"
                      title="Обычный текст"
                      onClick={() =>
                        editor?.chain().focus().setParagraph().run()
                      }
                    >
                      Aa
                    </button>

                    <button
                      type="button"
                      className={editor?.isActive("italic") ? "active" : ""}
                      title="Курсив"
                      onClick={() =>
                        editor?.chain().focus().toggleItalic().run()
                      }
                    >
                      I
                    </button>

                    <button
                      type="button"
                      className={editor?.isActive("underline") ? "active" : ""}
                      title="Подчеркнутый"
                      onClick={() =>
                        editor?.chain().focus().toggleUnderline().run()
                      }
                    >
                      U
                    </button>

                    <button
                      type="button"
                      className={editor?.isActive("strike") ? "active" : ""}
                      title="Зачеркнутый"
                      onClick={() =>
                        editor?.chain().focus().toggleStrike().run()
                      }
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
                          editor
                            .chain()
                            .focus()
                            .extendMarkRange("link")
                            .unsetLink()
                            .run();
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
                      className={
                        editor?.isActive({ textAlign: "left" }) ? "active" : ""
                      }
                      title="По левому краю"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("left").run()
                      }
                    >
                      <img src={AlignLeftIco} alt="" />
                    </button>

                    <button
                      type="button"
                      className={
                        editor?.isActive({ textAlign: "center" })
                          ? "active"
                          : ""
                      }
                      title="По центру"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("center").run()
                      }
                    >
                      <img src={AlignCenterIco} alt="" />
                    </button>

                    <button
                      type="button"
                      className={
                        editor?.isActive({ textAlign: "right" }) ? "active" : ""
                      }
                      title="По правому краю"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("right").run()
                      }
                    >
                      <img src={AlignRightIco} alt="" />
                    </button>

                    <button
                      type="button"
                      className={editor?.isActive("bulletList") ? "active" : ""}
                      title="Маркированный список"
                      onClick={() =>
                        editor?.chain().focus().toggleBulletList().run()
                      }
                    >
                      <img src={ListIco} alt="" />
                    </button>
                  </div>
                )}

                <div className="request-editor-area">
                  <EditorContent editor={editor} />
                </div>
              </div>

              {editable && (
                <button
                  type="button"
                  className="request-send-button"
                  onClick={handleSend}
                  disabled={
                    !canReply ||
                    busy ||
                    status !== saved ||
                    !message.trim() ||
                    message.length > 5000
                  }
                >
                  {item.email ? "Отправить" : "Сохранить результат"}
                </button>
              )}
              {message.length > 5000 && (
                <p role="alert">Максимум 5000 символов</p>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function statusClass(status: string) {
  switch (status) {
    case "Отправляется":
    case "В работе":
      return "in-progress";
    case "Не начат":
      return "not-started";
    case "Ответ отправлен":
    case "Звонок записан":
    case "Завершено":
      return "completed";
    case "Отменено":
      return "cancelled";
  }
}

export default AdminRequestDetails;
