import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { useState, useRef, type FormEvent } from "react";
import { useAccount, useData } from "../../adminData";
import { admin } from "../../api";
import { Navigate } from "react-router-dom";
import { Back, Close } from "../../components/DeskControls";
import person from "../../../public/Assets/Common-profile.svg";
import chief from "../../assets/Chief.svg";
import "./AdminList.css";

type User = {
  userId: string;
  email: string;
  username: string;
  displayName?: string;
  role: string;
};
export default function AdminList() {
  return useAccount().role.includes("SuperAdmin") ? (
    <Directory />
  ) : (
    <Navigate replace to="/admin/home" />
  );
}

function Directory() {
  const { data, pending, reload } = useData<User[]>("/users");
  const [filter, search] = useState("");
  const [adding, show] = useState(false);
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  const [choice, choose] = useState<{ user: User; transfer: boolean }>();
  const [done, finish] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  async function perform(action: () => Promise<void>) {
    if (busy) return;
    lock(true);
    fail("");
    try {
      await action();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    void perform(async () => {
      await admin("/users/local", "POST", {
        displayName: String(fields.get("displayName")).trim(),
        email: String(fields.get("email")).trim(),
        password: fields.get("password"),
      });
      show(false);
      search("");
      reload();
    });
  }
  function confirm(user: User, transfer: boolean) {
    fail("");
    choose({ user, transfer });
    dialog.current?.showModal();
  }
  function apply() {
    if (!choice) return;
    void perform(async () => {
      const path = "/users/" + choice.user.userId;
      if (choice.transfer) {
        await admin(path + "/transfer", "POST");
        finish(true);
      } else {
        await admin(path, "DELETE");
        dialog.current?.close();
        reload();
      }
    });
  }
  const visible = data?.filter((u) =>
    [u.displayName, u.username, u.email]
      .join(" ")
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  return (
    <main className="admin-users desk">
      {!done && (
        <>
          <AdminHeader onSearch={search} />
          <section className="desk-stack">
            <Back to="/admin/home" />
            <div className="desk-line">
              <h1>Администраторы</h1>
              <button
                className="desk-btn accent add-admin"
                disabled={busy}
                aria-expanded={adding}
                onClick={() => {
                  show(!adding);
                  fail("");
                }}
              >
                добавить администратора
              </button>
            </div>
            {adding && (
              <form className="invite-panel" onSubmit={submit}>
                <img src={person} alt="" />
                <div>
                  <label>
                    Имя
                    <input
                      type="text"
                      name="displayName"
                      required
                      autoComplete="off"
                      maxLength={100}
                      pattern=".*\S.*"
                      placeholder="Имя администратора"
                    />
                  </label>
                  <label>
                    E-mail
                    <input
                      type="email"
                      name="email"
                      autoComplete="off"
                      required
                      maxLength={256}
                      placeholder="Почта нового администратора"
                    />
                  </label>
                  <label>
                    Пароль
                    <input
                      type="password"
                      autoComplete="new-password"
                      name="password"
                      required
                      minLength={8}
                      placeholder="Пароль для входа"
                    />
                  </label>
                  <small>
                    Локальный MVP. Минимум 8 символов, строчная и заглавная
                    латинские буквы и цифра. Приглашение не отправляется.
                  </small>
                  <div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => show(false)}
                    >
                      Отмена
                    </button>
                    <button type="submit" disabled={!data || busy}>
                      Добавить
                    </button>
                  </div>
                </div>
              </form>
            )}
            {error && !choice && <p role="alert">{error}</p>}
            <div className="admin-users-grid">
              {visible?.map((u) => {
                const main = u.role.includes("SuperAdmin");
                return (
                  <article key={u.userId}>
                    <img src={main ? chief : person} alt="" />
                    <div>
                      <div className="admin-name-row">
                        <h2>
                          {u.displayName ||
                            (u.username && u.username !== u.email
                              ? u.username
                              : u.email.split("@")[0])}
                        </h2>
                        {main && <strong>главный</strong>}
                      </div>
                      <p>{u.email}</p>
                      {!main && (
                        <div className="desk-line">
                          <button
                            className="desk-btn"
                            disabled={busy}
                            onClick={() => confirm(u, true)}
                          >
                            передать права
                          </button>
                          <button
                            className="desk-btn desk-danger"
                            disabled={busy}
                            onClick={() => confirm(u, false)}
                          >
                            удалить
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            {!data
              ? pending
              : !visible?.length && <p>Администраторы не найдены</p>}
          </section>
        </>
      )}
      <dialog
        ref={dialog}
        className="desk-dialog"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => {
          choose(undefined);
          fail("");
          if (done) location.replace(import.meta.env.BASE_URL + "admin/home");
        }}
      >
        <form method="dialog">
          {!busy && <Close />}
          {done ? (
            <>
              <h3>Права выданы</h3>
              <p>Главный администратор — {choice?.user.email}</p>
              <button className="desk-btn">На главную</button>
            </>
          ) : (
            <>
              <h3>
                {choice?.transfer
                  ? "Передать права?"
                  : "Удалить администратора?"}
              </h3>
              <p>{choice?.user.email}</p>
              <p>
                {choice?.transfer
                  ? "Вы потеряете доступ к управлению администраторами."
                  : "Администратор потеряет доступ к кабинету. История сохранится."}
              </p>
              {error && <p role="alert">{error}</p>}
              <div className="delete-actions">
                <button
                  type="button"
                  className="desk-btn desk-danger"
                  disabled={busy}
                  onClick={apply}
                >
                  {choice?.transfer ? "Передать" : "Удалить"}
                </button>
                <button className="desk-btn" disabled={busy}>
                  Отмена
                </button>
              </div>
            </>
          )}
        </form>
      </dialog>
    </main>
  );
}
