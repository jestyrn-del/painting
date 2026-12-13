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
          placeholder="Пароль"
        />
        <button
          type="button"
          aria-pressed={visible}
          onClick={() => toggle(!visible)}
        >
          {visible ? "Скрыть" : "Показать"}
        </button>
      </span>
    </label>
  );
}
export default function AdminMe() {
  const { mail, role } = useAccount();
  const main = role.includes("SuperAdmin");
  const navigate = useNavigate();
  const [editing, edit] = useState(false);
  const [message, setMessage] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <main className="desk">
      <AdminHeader />
      <section className="desk-stack">
        <div className="desk-line">
          <h1>{mail.split("@")[0]}</h1>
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
            <Profile />
            <div>
              <h3>{main ? "Главный администратор" : "Администратор"}</h3>
              <p>{mail}</p>
              <p>•••••••••••</p>
              {main && <p>может управлять администраторами</p>}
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
              ✎
            </button>
          </article>
          {editing && (
            <article>
              <Profile />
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
                <h3>Администратор</h3>
                <label>
                  Имя
                  <input defaultValue={mail.split("@")[0]} />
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
          <button className="desk-btn" aria-label="Закрыть">
            ×
          </button>
          <h3 className="desk-danger">Удалить аккаунт?</h3>
          <p>
            Для удаления аккаунта {mail} обратитесь к главному администратору.
            Самостоятельное удаление пока недоступно.
          </p>
          <button className="desk-btn">Назад</button>
        </form>
      </dialog>
    </main>
  );
}
