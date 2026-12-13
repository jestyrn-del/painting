import { editorLinkEvents } from "../../components/editorLinks";
import {
  StatusMenu,
  ArchiveDialog,
} from "../../components/RequestActions/RequestActions";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";

import "./AdminRequestDetails.css";

import { EditorTools } from "../../components/EditorTools";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";

import {
  useData,
  types,
  statuses as labels,
  codes,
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
  return (
    <Card
      key={id + data.status + data.updatedAt}
      item={data}
      path={path}
      reload={reload}
    />
  );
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
  const [dialog, setDialog] = useState(false);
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
    setDialog(false);
    void run(async () => {
      await archiveRequest(item.id, !item.archivedAt);
      navigate("/admin/requests");
    });
  };
  const handleSave = () =>
    run(async () => {
      await changeStatus(item.id, codes[saved], status);
      window.dispatchEvent(new Event("requests-changed"));
      setSaved(status);
      if (status === "Завершено" || status === "Отменено") reload();
    });
  const handleSend = () =>
    run(async () => {
      if (!editor || !message.trim()) return;
      await admin(path + "/reply", "POST", {
        text: message,
        html: editor.getHTML(),
      });
      window.dispatchEvent(new Event("requests-changed"));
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
      handleDOMEvents: editorLinkEvents,
      attributes: {
        class: "request-editor-input",
        "aria-label": "Текст ответа на заявку",
      },
    },
  });

  return (
    <main className="admin-request-details">
      <AdminHeader />

      {dialog && (
        <ArchiveDialog
          restore={!!item.archivedAt}
          onCancel={() => setDialog(false)}
          onConfirm={handleDelete}
        />
      )}
      <section className="request-details-content">
        {/* Верхняя панель */}
        <div className="request-details-top">
          <h1>
            {item.formType === "calculation"
              ? "ЗАЯВКА РАСЧЕТ СТОИМОСТИ"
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
                <span>Текст запроса:</span>
                <p className="request-full-comment" tabIndex={0}>
                  {item.comment || "—"}
                </p>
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
                {f.fileName}
              </button>
            ))}
            {error && <p role="alert">{error}</p>}
            {!item.reply && (
              <button
                disabled={busy || item.status === "Sending"}
                className="request-delete-button"
                type="button"
                onClick={() => setDialog(true)}
              >
                {item.archivedAt ? "Восстановить заявку" : "Удалить заявку"}
              </button>
            )}
          </section>

          {/* Правая колонка */}
          <section className="request-response">
            {/* Статус */}
            <div className="request-status-details-block">
              <label>Задать тег</label>

              <StatusMenu
                detail
                value={status}
                onChange={setStatus}
                disabled={!editable || busy}
              />
            </div>
            {/* Редактор ответа */}
            <div className="request-reply-block">
              <label>
                {item.email
                  ? item.reply
                    ? "Ответ клиенту"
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
                {editable && <EditorTools editor={editor} />}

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
                  {item.email ? "ответить" : "Сохранить результат"}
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

export default AdminRequestDetails;
