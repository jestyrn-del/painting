import Chief from "../../assets/Chief.svg?react";
import { Close } from "../../components/DeskControls";
import pen from "../../assets/AdminEdit.svg";
import eye from "../../../public/Assets/Common-ShowPass-YEA.svg";
import hidden from "../../../public/Assets/Common-ShowPass-NO.svg";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "../../adminData";
import { logout } from "../../api";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import Profile from "../../assets/Common-profile.svg?react";
import "./AdminMe.css";

function Password({ label, name }: { label: string; name: string }) {
  const [visible, toggle] = useState(false);
  return (
    <label>
      {label}
      <span className="me-secret">
        <input
          required
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={
            name === "current" ? "current-password" : "new-password"
          }
          placeholder={
            name === "current"
              ? "Пароль"
              : name === "next"
                ? "Придумайте новый пароль"
                : "Введите новый пароль еще раз"
          }
        />
        <button
          type="button"
          aria-pressed={visible}
          onClick={() => toggle(!visible)}
        >
          <img
            src={visible ? eye : hidden}
            alt={visible ? "Скрыть пароль" : "Показать пароль"}
          />
        </button>
      </span>
    </label>
  );
}
export default function AdminMe() {
  const { mail, role, displayName } = useAccount();
  const count = Object.keys(sessionStorage).filter((key) =>
    key.startsWith("news-draft:" + mail + ":"),
  ).length;
  const main = role.includes("SuperAdmin");
  const Icon = main ? Chief : Profile;
  const title = main ? "Главный администратор" : "Администратор";
  const navigate = useNavigate();
  const [editing, edit] = useState(false);
  const [message, setMessage] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <main className="desk">
      <AdminHeader />
      <section className="desk-stack">
        <div className="desk-line">
          <h1>{displayName || mail.split("@")[0]}</h1>
          <button
            className="desk-btn"
            onClick={() => {
              void logout();
              navigate("/admin-login", { replace: true });
            }}
          >
            выйти
          </button>
          <button
            className="desk-btn desk-danger"
            onClick={() => modal.current?.showModal()}
          >
            удалить аккаунт
          </button>
        </div>
        <div className="me-grid">
          <article>
            <Icon />

            <div>
              <h3>{title}</h3>
              {main && <span className="chief-tag">главный</span>}
              <p>{mail}</p>
              <p>•••••••••••</p>
              {main && <p>может управлять администраторами</p>}
              <p title="Сохранённые новости в этой вкладке">
                Отредактировано новостей: {count}
              </p>
            </div>
            <button
              type="button"
              aria-label="Редактировать профиль"
              aria-expanded={editing}
              onClick={() => {
                edit(!editing);
                setMessage("");
              }}
            >
              <img src={pen} alt="" />
            </button>
          </article>
          {editing && (
            <article>
              <Icon />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fields = new FormData(e.currentTarget);
                  setMessage(
                    fields.get("next") !== fields.get("repeat")
                      ? "Пароли не совпадают"
                      : "Смена пароля не подключена. Данные не отправлены.",
                  );
                  e.currentTarget.reset();
                }}
              >
                <h3>{title}</h3>
                <label>
                  Имя
                  <input defaultValue={displayName || mail.split("@")[0]} />
                </label>
                <label>
                  Привязанная почта
                  <input type="email" defaultValue={mail} required />
                </label>
                <h3>Изменение пароля</h3>
                <Password name="current" label="Старый пароль" />
                <Password name="next" label="Новый пароль" />
                <Password name="repeat" label="Подтвердите новый пароль" />
                <button className="desk-btn accent">сохранить</button>
                <small role="status">
                  {message ||
                    "Предпросмотр формы. Изменения не отправляются на сервер."}
                </small>
              </form>
            </article>
          )}
        </div>
      </section>
      <dialog className="desk-dialog" ref={modal}>
        <form method="dialog">
          <Close />
          <h3 className="desk-danger">Удалить аккаунт?</h3>
          <p>
            {main
              ? "Перед удалением аккаунта передайте права главного администратора другому сотруднику."
              : "После удаления аккаунта вы потеряете доступ к кабинету. Для удаления обратитесь к главному администратору."}
          </p>
          <div className="delete-actions">
            <button
              disabled
              title="Удаление не подключено"
              className="desk-btn desk-danger"
            >
              Удалить
            </button>
            <button className="desk-btn">назад</button>
          </div>
        </form>
      </dialog>
    </main>
  );
}
