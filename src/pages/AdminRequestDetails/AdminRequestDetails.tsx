
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./AdminRequestDetails.css";

type RequestStatus = "В работе" | "Не начат" | "Завершено" | "Отменено";

export default function AdminRequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tag, setTag] = useState("Оборудование");
  const [status, setStatus] = useState<RequestStatus>("В работе");
  const [workType, setWorkType] = useState("Оборудование");
  const [name, setName] = useState("Иванов Иван");
  const [phone, setPhone] = useState("89826922325");
  const [email, setEmail] = useState("ivanov@mail.ru");
  const [additionalInfo, setAdditionalInfo] = useState("Нужно 16м2");
  const [productType, setProductType] = useState(
    "Камеры порошковой окраски",
  );
  const [reply, setReply] = useState("");

  const handleSave = () => {
    console.log("Заявка сохранена:", {
      id,
      tag,
      status,
      workType,
      name,
      phone,
      email,
      additionalInfo,
      productType,
      reply,
    });

    alert("Изменения сохранены");
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      "Вы действительно хотите удалить эту заявку?",
    );

    if (!confirmed) return;

    alert("Заявка удалена");
    navigate("/admin/requests");
  };

  return (
    <main className="admin-request-details">
      <header className="admin-request-details-header">
        <nav className="admin-request-details-nav">
          <a href="/admin/forms">Формы</a>
          <a href="/admin/news">Новостной поток</a>
          <a href="/admin/users">Администраторы</a>
          <a href="/admin/requests" className="active">
            Заявки
          </a>
        </nav>

        <div className="admin-request-details-header-right">
          <span className="admin-request-details-count">13</span>
          <button className="admin-request-details-publish">
            Опубликовать все изменения
          </button>
          <span>Геннадий К.</span>
        </div>
      </header>

      <section className="admin-request-details-content">
        <div className="admin-request-details-heading">
          <div>
            <div className="admin-request-details-breadcrumb">
              <Link to="/admin/requests">Заявки</Link>
              <span>/</span>
              <span>Заявка #{id}</span>
            </div>

            <h1>Заявка расчет стоимости</h1>
          </div>

          <div className="admin-request-details-actions">
            <button onClick={handleSave} className="request-save">
              Сохранить
            </button>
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
              <span className="request-time">12:30</span>
              <strong>Иванов Иван Иванович</strong>
            </div>

            <label className="request-tag">
              Задать тег
              <select value={tag} onChange={(e) => setTag(e.target.value)}>
                <option>Оборудование</option>
                <option>Окраска</option>
                <option>Другое</option>
              </select>
            </label>
          </div>

          <div className="request-details-grid">
            <label>
              Вид работ:
              <select
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
              >
                <option>Оборудование</option>
                <option>Окраска</option>
                <option>Другое</option>
              </select>
            </label>

            <label>
              Статус:
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as RequestStatus)
                }
              >
                <option>В работе</option>
                <option>Не начат</option>
                <option>Завершено</option>
                <option>Отменено</option>
              </select>
            </label>

            <label>
              Имя заказчика:
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label>
              Телефон:
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>

            <label>
              Почта для рассылки:
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Тип для оборудования:
              <input
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
              />
            </label>

            <label className="request-additional-info">
              Дополнительная инфо:
              <textarea
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                rows={4}
              />
            </label>
          </div>

          <div className="request-reply">
            <div className="request-reply-title">Ответить</div>

            <div className="request-editor-toolbar">
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " **текст** ")}
                title="Жирный"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " ##заголовок## ")}
                title="Размер текста"
              >
                AA
              </button>
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " Aa ")}
                title="Стиль текста"
              >
                Aa
              </button>
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " *курсив* ")}
                title="Курсив"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " _подчеркнутый_ ")}
                title="Подчеркнутый"
              >
                U
              </button>
              <button
                type="button"
                onClick={() => setReply((prev) => prev + " ~~зачеркнутый~~ ")}
                title="Зачеркнутый"
              >
                S
              </button>
            </div>

            <textarea
              className="request-reply-editor"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Напишите сообщение в ответ на заявку..."
              rows={7}
            />

            <p className="request-reply-hint">
              Напишите сообщение в ответ на заявку. При сохранении сообщение
              будет отправлено заявителю на почту
            </p>

            <button
              className="request-reply-submit"
              onClick={handleSave}
              disabled={!reply.trim()}
            >
              Ответить
            </button>
          </div>

          <div className="request-delete">
            <button onClick={handleDelete}>Удалить заявку</button>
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
          <span>Адрес производства</span>
          <span>i@mail.ru</span>
          <span>Адрес офиса</span>
          <span>8 800 000 00 00</span>
          <span>Режим работы</span>
        </div>

        <div className="request-footer-column">
          <strong>Документы</strong>
          <span>ИНН/ОГРН</span>
          <span>КПП</span>
          <span>Юр адрес</span>
          <a href="/development">Политика конфиденциальности</a>
          <a href="/development">Согласие на получение рассылки</a>
          <a href="/development">Согласие на обработку ПД</a>
        </div>

        <div className="request-footer-bottom">
          ООО — все права защищены
        </div>
      </footer>
    </main>
  );
}
