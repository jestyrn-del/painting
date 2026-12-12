import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./AdminRequestDetails.css";

import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { useData, types, statuses, type Item } from "../../adminData";
import { admin } from "../../api";

export default function AdminRequestDetails() {
  const { id } = useParams();
  return <Card key={id} path={"/requests/" + id} />;
}
function Card({ path }: { path: string }) {
  const navigate = useNavigate();
  const { data: item, pending, reload } = useData<Item>(path);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function handleSave() {
    if (busy || !reply.trim()) return;
    setBusy(true);
    setError("");
    try {
      await admin(path + "/reply", "POST", { text: reply });
      reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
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
  if (!item)
    return (
      <main className="admin-request-details">
        <AdminHeader />
        {pending}
        <Link to="/admin/requests">К заявкам</Link>
      </main>
    );
  const visit = item.productionVisit;
  const editable = item.status === "New";
  return (
    <main className="admin-request-details">
      <AdminHeader />
      <section className="admin-request-details-content">
        <div className="admin-request-details-heading">
          <div>
            <div className="admin-request-details-breadcrumb">
              <Link to="/admin/requests">Заявки</Link>
              <span>/</span>
              <span>Заявка #{item.id}</span>
            </div>
            <h1>{types[item.formType]}</h1>
          </div>
          <div className="admin-request-details-actions">
            {item.status === "Sending" && (
              <button className="request-save" onClick={reload}>
                Обновить
              </button>
            )}
            <button
              onClick={() => navigate("/admin/requests")}
              className="request-close"
            >
              Закрыть
            </button>
          </div>
        </div>
        <div className="admin-request-details-card">
          <div className="admin-request-details-top">
            <div className="request-author">
              <span className="request-time">
                {new Date(item.createdAt).toLocaleString("ru-RU")}
              </span>
              <strong>{item.name}</strong>
            </div>
            <span className="request-tag">
              Уведомление ·{" "}
              {item.notifiedAt
                ? new Date(item.notifiedAt).toLocaleString("ru-RU")
                : item.notifyAfter
                  ? "В очереди"
                  : "Нет данных"}
            </span>
          </div>
          <div className="request-details-grid">
            <label>
              {visit ? "Дата визита" : "Вид работ"}
              <input
                readOnly
                value={
                  visit
                    ? visit.visitDate.split("-").reverse().join(".")
                    : item.calculation?.direction || types[item.formType]
                }
              />
            </label>
            <label>
              Статус
              <input readOnly value={statuses[item.status] || item.status} />
            </label>
            <label>
              Имя заказчика
              <input readOnly value={item.name} />
            </label>
            <label>
              Телефон
              <input readOnly value={item.phone} />
            </label>
            <label>
              Почта заказчика
              <input readOnly value={item.email || "Не указана"} />
            </label>
            <label>
              {visit ? "Время визита" : "Тип продукции"}
              <input
                readOnly
                value={
                  visit
                    ? visit.visitTime === "morning"
                      ? "До обеда"
                      : "После обеда"
                    : item.calculation?.equipmentType || "—"
                }
              />
            </label>
            <label className="request-additional-info">
              Дополнительная информация
              <textarea readOnly value={item.comment || "—"} rows={4} />
            </label>
          </div>
          {item.files.map((f) => (
            <button
              key={f.id}
              className="request-close"
              onClick={() => download(f.id, f.fileName)}
            >
              ↓ {f.fileName}
            </button>
          ))}
          <div className="request-reply">
            <div className="request-reply-title">
              {item.email
                ? editable
                  ? "Ответить"
                  : statuses[item.status]
                : "Результат звонка"}
            </div>
            <textarea
              aria-label="Текст ответа"
              className="request-reply-editor"
              readOnly={!editable || busy}
              value={editable ? reply : item.reply || ""}
              onChange={(e) => setReply(e.target.value)}
              maxLength={5000}
              placeholder={
                item.email
                  ? "Напишите сообщение в ответ на заявку…"
                  : "Запишите результат разговора…"
              }
              rows={7}
            />
            {editable ? (
              <>
                <p className="request-reply-hint">
                  {item.email
                    ? "Ответ будет отправлен на " + item.email
                    : "Запись будет видна только администраторам."}
                </p>
                <button
                  className="request-reply-submit"
                  onClick={handleSave}
                  disabled={!reply.trim() || busy}
                >
                  {busy
                    ? "Обработка…"
                    : item.email
                      ? "Ответить"
                      : "Сохранить результат"}
                </button>
              </>
            ) : (
              <p className="request-reply-hint">
                {item.updatedAt &&
                  new Date(item.updatedAt).toLocaleString("ru-RU")}
              </p>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </div>
      </section>
      <footer className="admin-request-details-footer">
        <div className="request-footer-column">
          <strong>Услуги</strong>
          <a href="/development">Порошковая окраска</a>
          <a href="/development">Крупногабарит</a>
          <a href="/development">Изделия заказчика</a>
          <a href="/development">Декор</a>
          <a href="/development">Пескоструй</a>
          <a href="/development">Металлообработка</a>
        </div>

        <div className="request-footer-column">
          <strong>Оборудование</strong>
          <a href="/development">Камеры</a>
          <a href="/development">Печи</a>
          <a href="/development">Линии под ключ</a>
        </div>

        <div className="request-footer-column">
          <strong>Продукция</strong>
          <a href="/development">Мебель</a>
          <a href="/development">Бытовки</a>
        </div>

        <div className="request-footer-column">
          <strong>Компания</strong>
          <a href="/about">О компании</a>
          <a href="/development">Производство</a>
          <a href="/development">Проекты</a>
          <a href="/development">Документы</a>
          <a href="/development">Условия</a>
          <a href="/development">Реквизиты</a>
          <a href="/development">Вакансии</a>
        </div>

        <div className="request-footer-column">
          <strong>Контакты</strong>
          <a href="mailto:si@gk-veteran.ru">si@gk-veteran.ru</a>
        </div>
        <div className="request-footer-column">
          <strong>Документы</strong>
          <Link to="/development">Политика конфиденциальности</Link>
        </div>
        <div className="request-footer-bottom">ООО «Ветеран»</div>
      </footer>
    </main>
  );
}
