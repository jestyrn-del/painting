import { useEffect, useState, useRef } from "react";
import { admin, logout } from "../../api";
import { useAccount } from "../../adminData";
import { useNavigate } from "react-router-dom";
import { NavLink, Link } from "react-router-dom";

import "./AdminHeader.css";

import Logo from "../../../public/Assets/Common-Logo-Veteran.svg";
import Profile from "../../../public/Assets/Common-profile.svg";
import Search from "../../../public/Assets/Common-SearchIco.svg";

export function RequestCount({ value }: { value?: number }) {
  const [count, setCount] = useState<number>();
  useEffect(() => {
    if (value !== undefined) return;
    let generation = 0;
    const refresh = async () => {
      const current = ++generation;
      try {
        const result = await (await admin("/requests/new-count")).json();
        if (current === generation) setCount(result.count);
      } catch {
        if (current === generation) setCount(undefined);
      }
    };
    void refresh();
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    window.addEventListener("focus", refresh);
    window.addEventListener("requests-changed", refresh);
    return () => {
      ++generation;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("requests-changed", refresh);
    };
  }, [value]);
  const total = value ?? count;
  return total === undefined ? null : (
    <span
      className="request-count"
      aria-live="polite"
      aria-label={"Не начат: " + total}
      title="Не начат"
    >
      {total}
    </span>
  );
}
export function AdminHeader({
  newCount,
  onSearch,
}: {
  newCount?: number;
  onSearch?: (value: string) => void;
}) {
  const { mail: email, role } = useAccount();
  const navigate = useNavigate();
  const publish = useRef<HTMLDialogElement>(null);
  function signOut() {
    void logout();
    navigate("/admin-login", { replace: true });
  }
  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <Link
          to="/admin/home"
          className="admin-header-logo"
          aria-label="Главная"
        >
          <img src={Logo} alt="Логотип" />
        </Link>

        <nav className="admin-header-nav" aria-label="Разделы кабинета">
          <NavLink to="/admin/forms">Формы</NavLink>
          <NavLink to="/admin/news">Новостной поток</NavLink>
          {role.includes("SuperAdmin") && (
            <NavLink to="/admin/list">Администраторы</NavLink>
          )}
          <NavLink className="header-requests" to="/admin/requests">
            Заявки
            <RequestCount value={newCount} />
          </NavLink>
        </nav>
      </div>

      <form
        className="admin-header-search"
        onSubmit={(e) => {
          e.preventDefault();
          if (onSearch) return;
          navigate("/admin/requests", {
            state: {
              query: String(new FormData(e.currentTarget).get("q") || ""),
            },
          });
        }}
      >
        <img className="admin-header-search-icon" src={Search} alt="S" />
        <input
          type="search"
          name="q"
          onChange={(e) => onSearch?.(e.target.value)}
          placeholder="Введите запрос для поиска"
          aria-label="Поиск"
        />
      </form>

      <div className="admin-header-actions">
        <button
          type="button"
          className="admin-header-call-button"
          onClick={() => publish.current?.showModal()}
        >
          опубликовать все изменения
        </button>
        <dialog
          className="desk-dialog"
          ref={publish}
          aria-label="Публикация изменений"
        >
          <form method="dialog">
            <button className="desk-btn" aria-label="Закрыть">
              ×
            </button>
            <h3>Публикация изменений</h3>
            <p>
              Публикация новостей пока недоступна. Черновики остаются в этой
              вкладке. Изменения заявок и адреса уведомлений сохраняются
              отдельно.
            </p>
            <button className="desk-btn">Понятно</button>
          </form>
        </dialog>
        <details
          className="desk-menu"
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.open = false;
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
        >
          <summary className="admin-header-profile">
            <img src={Profile} alt="" />
            <span>{email}</span>
          </summary>
          <div>
            <Link to="/admin/me">Профиль</Link>
            <button type="button" onClick={signOut}>
              Выйти
            </button>
          </div>
        </details>
      </div>
    </header>
  );
}
