import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useParams,
} from "react-router-dom";
import { admin, logout } from "./api";
import "./Inbox.css";

type Item = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  comment?: string;
  formType: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  notifiedAt?: string;
  notifyAfter?: string;
  files: { id: string; fileName: string }[];
  calculation?: { direction: string; equipmentType?: string };
  productionVisit?: { visitDate: string; visitTime: string };
};
const types: Record<string, string> = {
  callback: "Обратный звонок",
  calculation: "Расчёт",
  production_visit: "Визит на производство",
};
const statuses: Record<string, string> = {
  New: "Новая",
  Called: "Звонок записан",
  Sending: "Отправляется",
  Answered: "Ответ отправлен",
};
const date = (v: string) =>
  new Date(v).toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  });
function useData<T>(path: string) {
  const [data, set] = useState<T>();
  const [error, fail] = useState("");
  const [version, refresh] = useState(0);
  useEffect(() => {
    let current = true;
    fail("");
    set(undefined);
    admin(path)
      .then((r) => r.json())
      .then((d) => {
        if (current) set(d);
      })
      .catch((e) => {
        if (current) fail(e.message);
      });
    return () => {
      current = false;
    };
  }, [path, version]);
  return {
    data,
    reload: () => refresh((n) => n + 1),
    pending: error ? (
      <p role="alert">
        {error} <button onClick={() => refresh((n) => n + 1)}>Повторить</button>
      </p>
    ) : (
      <p>Загрузка…</p>
    ),
  };
}

export function AdminGate() {
  const { data, pending } = useData<{ mail: string; role: string[] }>(
    "/auth/me",
  );
  if (!data) return <main className="inbox">{pending}</main>;
  if (!data.role.some((r) => r === "Admin" || r === "SuperAdmin"))
    return (
      <p>
        Нет доступа. <Link to="/admin-login">Сменить аккаунт</Link>
      </p>
    );
  return <Outlet />;
}
export function Desk() {
  const navigate = useNavigate();
  return (
    <div className="inbox">
      <nav>
        <Link to="/">Ветеран</Link>
        <NavLink to="/admin/requests">Заявки</NavLink>
        <NavLink to="/admin/services/email">Уведомления</NavLink>
        <button
          onClick={() => {
            void logout();
            navigate("/admin-login", { replace: true });
          }}
        >
          Выйти
        </button>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export function Inbox() {
  const { data, pending, reload } = useData<Item[]>("/requests");
  const [filter, set] = useState("");
  const [onlyNew, toggle] = useState(false);
  const items = data?.filter(
    (i) =>
      (!onlyNew || i.status === "New") &&
      [i.name, i.phone, i.email, i.id, types[i.formType]]
        .join(" ")
        .toLowerCase()
        .includes(filter.trim().toLowerCase()),
  );
  return (
    <>
      <h1>Заявки</h1>
      <div className="tools">
        <input
          type="search"
          aria-label="Поиск заявок"
          placeholder="Имя, телефон, почта или номер"
          value={filter}
          onChange={(e) => set(e.target.value)}
        />
        <label>
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Только новые
        </label>
        <button onClick={reload}>Обновить</button>
      </div>
      {!items ? (
        pending
      ) : items.length === 0 ? (
        <p>Нет заявок для отображения</p>
      ) : (
        items.map((i) => (
          <Link className="entry" key={i.id} to={i.id}>
            <time>{date(i.createdAt)}</time>
            <strong>{i.name}</strong>
            <span>{i.phone}</span>
            <span>{types[i.formType]}</span>
            <b data-new={i.status === "New"}>
              {statuses[i.status] || i.status}
            </b>
          </Link>
        ))
      )}
    </>
  );
}

export function Detail() {
  const { id } = useParams();
  return <Request key={id} path={"/requests/" + id} />;
}
function Request({ path }: { path: string }) {
  const { data: i, pending, reload } = useData<Item>(path);
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  const [text, set] = useState("");
  if (!i) return pending;
  const v = i.productionVisit,
    c = i.calculation;
  return (
    <>
      <Link to="/admin/requests">← Все заявки</Link>
      <h1>{types[i.formType]}</h1>
      <section>
        <small>
          № {i.id} · {date(i.createdAt)}
        </small>
        <h2>{i.name}</h2>
        <a href={"tel:" + i.phone}>{i.phone}</a> {i.email}
        {v && (
          <p>
            Визит · {v.visitDate.split("-").reverse().join(".")} ·{" "}
            {v.visitTime === "morning" ? "До обеда" : "После обеда"}
          </p>
        )}
        {c && (
          <p>{[c.direction, c.equipmentType].filter(Boolean).join(" · ")}</p>
        )}
        <p>{i.comment}</p>
        {i.files.map((f) => (
          <button
            key={f.id}
            onClick={async () => {
              try {
                const url = URL.createObjectURL(
                  await (await admin(path + "/files/" + f.id)).blob(),
                );
                const a = document.createElement("a");
                a.href = url;
                a.download = f.fileName;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 30000);
              } catch {
                fail("Не удалось скачать файл.");
              }
            }}
          >
            ↓ {f.fileName}
          </button>
        ))}
        <p>
          Уведомление администратору ·{" "}
          {i.notifiedAt
            ? date(i.notifiedAt)
            : i.notifyAfter
              ? "В очереди"
              : "Нет данных"}
        </p>
      </section>
      {i.status === "New" ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            lock(true);
            fail("");
            try {
              await admin(path + "/reply", "POST", { text });
              reload();
            } catch (e) {
              fail((e as Error).message);
            } finally {
              lock(false);
            }
          }}
        >
          <h2>{i.email ? "Ответить на " + i.email : "Результат звонка"}</h2>
          <textarea
            required
            maxLength={5000}
            aria-label="Текст ответа"
            value={text}
            onChange={(e) => set(e.target.value)}
            rows={5}
          />
          <button disabled={busy || !text.trim()}>
            {busy
              ? "Обработка…"
              : i.email
                ? "Отправить письмо"
                : "Сохранить результат"}
          </button>
        </form>
      ) : (
        <section>
          <h2>
            {statuses[i.status]} {i.updatedAt && date(i.updatedAt)}
          </h2>
          <p>{i.reply}</p>
          {i.status === "Sending" && <button onClick={reload}>Обновить</button>}
        </section>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}

export function Recipient() {
  const path = "/admin/email/recipient";
  const { data, pending } = useData<{ email: string | null }>(path);
  const [note, set] = useState("");
  const [busy, lock] = useState(false);
  return (
    <>
      <h1>Уведомления</h1>
      {!data ? (
        pending
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            lock(true);
            set("");
            const email = new FormData(e.currentTarget).get("email");
            try {
              await admin(path, "PUT", { email });
              set("Адрес сохранён.");
            } catch (e) {
              set((e as Error).message);
            } finally {
              lock(false);
            }
          }}
        >
          <label>
            На эту почту приходят новые заявки
            <input
              name="email"
              type="email"
              defaultValue={data.email || ""}
              required
              maxLength={254}
              onChange={() => set("")}
            />
          </label>
          <button disabled={busy}>Сохранить</button>
          <p role="status">{note}</p>
        </form>
      )}
    </>
  );
}
