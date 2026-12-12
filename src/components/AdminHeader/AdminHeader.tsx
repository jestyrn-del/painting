import { useEffect, useState } from "react";
import { admin, logout } from "../../api";
import { useAdminEmail } from "../../adminData";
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
export function AdminHeader({ newCount }: { newCount?: number }) {
  const email = useAdminEmail();
  const navigate = useNavigate();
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
          <NavLink to="/admin/list">Администраторы</NavLink>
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
          placeholder="Введите запрос для поиска"
          aria-label="Поиск"
        />
      </form>

      <div className="admin-header-actions">
        <button
          type="button"
          className="admin-header-call-button"
          onClick={signOut}
        >
          выйти
        </button>

        <Link to="/admin/me" className="admin-header-profile">
          <img src={Profile} alt="" />
          <span>{email}</span>
        </Link>
      </div>
    </header>
  );
}
