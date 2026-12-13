import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { useRef, useState, type FormEvent } from "react";
import { useAccount, useData } from "../../adminData";
import { Navigate } from "react-router-dom";
import { Back, Close } from "../../components/DeskControls";
import person from "../../../public/Assets/Common-profile.svg";
import add from "../../../public/Assets/Common-Add-Dark.svg";
import arrow from "../../../public/Assets/Common-Right-Arrow.svg";
import "./AdminList.css";

type User = { userId: string; email: string; username: string; role: string };
type Draft = { email: string; canManageAdmins: boolean };
export default function AdminList() {
  const { role, mail } = useAccount();
  return role.includes("SuperAdmin") ? (
    <Directory owner={mail} />
  ) : (
    <Navigate replace to="/admin/home" />
  );
}
function Directory({ owner }: { owner: string }) {
  const { data, pending } = useData<User[]>("/users");
  const [filter, search] = useState("");
  const [adding, show] = useState(false);
  const [error, setError] = useState("");
  const notice = useRef<HTMLDialogElement>(null);
  const key = "admin-drafts:" + owner;
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    JSON.parse(sessionStorage.getItem(key) ?? "[]"),
  );
  const chiefKey = "chief-draft:" + owner;
  const [chief, setChief] = useState(
    () => sessionStorage.getItem(chiefKey) ?? owner,
  );
  function transfer(email: string) {
    sessionStorage.setItem(chiefKey, email);
    setChief(email);
    notice.current?.showModal();
  }
  const list = [
    ...(data ?? []).map((u) => ({
      email: u.email,
      name: u.username === u.email ? u.email.split("@")[0] : u.username,
      draft: false,
    })),
    ...drafts.map((d) => ({
      email: d.email,
      name: d.email.split("@")[0],
      draft: true,
    })),
  ];
  const visible = list.filter((u) =>
    (u.name + " " + u.email)
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  function save(next: Draft[]) {
    sessionStorage.setItem(key, JSON.stringify(next));
    setDrafts(next);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get("email")).trim().toLowerCase();
    if (list.some((x) => x.email.toLowerCase() === email)) {
      setError("Этот адрес уже добавлен");
      return;
    }
    const canManageAdmins = fields.has("canManageAdmins");
    save([
      ...drafts.map((d) =>
        canManageAdmins ? { ...d, canManageAdmins: false } : d,
      ),
      { email, canManageAdmins },
    ]);
    show(false);
    search("");
    if (canManageAdmins) transfer(email);
  }
  return (
    <main className="admin-users desk">
      <AdminHeader onSearch={search} />
      <section className="desk-stack">
        <Back to="/admin/home" />
        <div className="desk-line">
          <h1>Администраторы</h1>
          <button
            className="desk-btn accent add-admin"
            aria-expanded={adding}
            onClick={() => {
              show(!adding);
              setError("");
            }}
          >
            <img src={add} alt="" />
            добавить администратора
          </button>
        </div>
        {adding && (
          <form className="invite-panel" onSubmit={submit}>
            <img src={person} alt="" />
            <div>
              <label>
                E-mail
                <input
                  type="email"
                  name="email"
                  autoFocus
                  required
                  maxLength={256}
                  placeholder="Почта нового администратора"
                />
              </label>
              <label>
                <input type="checkbox" name="canManageAdmins" />
                может редактировать администраторов
              </label>
              {error && <p role="alert">{error}</p>}
              <div>
                <button type="button" onClick={() => show(false)}>
                  Отмена
                </button>
                <button type="submit" disabled={!data}>
                  Добавить
                  <img src={arrow} alt="" />
                </button>
              </div>
            </div>
          </form>
        )}
        <div className="admin-users-grid">
          {visible.map((u) => (
            <article key={u.email}>
              <img src={person} alt="" />
              <div>
                <div className="desk-line">
                  <h2>{u.name}</h2>
                  <strong>
                    {u.email === chief ? "главный" : u.draft ? "черновик" : ""}
                  </strong>
                </div>
                <p>{u.email}</p>
                <label>
                  <input
                    type="checkbox"
                    checked={u.email === chief}
                    disabled={u.email === chief}
                    onChange={() => {
                      save(
                        drafts.map((d) => ({
                          ...d,
                          canManageAdmins: d.email === u.email,
                        })),
                      );
                      transfer(u.email);
                    }}
                  />
                  может редактировать администраторов
                </label>
              </div>
            </article>
          ))}
        </div>
        {!data ? pending : !visible.length && <p>Администраторы не найдены</p>}
        <small>
          Демо · добавление и права проверяются локально. Приглашения не
          отправляются.
        </small>
      </section>
      <dialog className="desk-dialog" ref={notice}>
        <form method="dialog">
          <Close />
          <h3>Права выданы</h3>
          <small>Демо · права переданы новому главному администратору</small>
        </form>
      </dialog>
    </main>
  );
}
