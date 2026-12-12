import { logout } from "../../api";
import { useAdminEmail } from "../../adminData";
import { useNavigate } from "react-router-dom";
import { NavLink, Link } from "react-router-dom";

import "./AdminHeader.css";

import Logo from "../../../public/Assets/Common-Logo-Veteran.svg";
import Profile from "../../../public/Assets/Common-profile.svg";
import Search from "../../../public/Assets/Common-SearchIco.svg";

export function AdminHeader() {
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
          <NavLink to="/admin/requests">Заявки</NavLink>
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
