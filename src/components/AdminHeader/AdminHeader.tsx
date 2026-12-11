import { NavLink, Link } from "react-router-dom";

import "./AdminHeader.css";

import Logo from "../../../public/Assets/Common-Logo-Veteran.svg";
import Profile from "../../../public/Assets/Common-profile.svg";
import Search from "../../../public/Assets/Common-SearchIco.svg";

export function AdminHeader() {
  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <Link to="/admin/home" className="admin-header-logo" aria-label="Главная">
          <img src={Logo} alt="Логотип" />
        </Link>

        <nav className="admin-header-nav" aria-label="Разделы кабинета">
          <NavLink to="/admin/forms">Формы</NavLink>
          <NavLink to="/admin/news">Новостной поток</NavLink>
          <NavLink to="/admin/list">Администраторы</NavLink>
          <NavLink to="/admin/requests">Заявки</NavLink>
        </nav>
      </div>

      <label className="admin-header-search">
				<img className="admin-header-search-icon" src={Search} alt="S"/>
        <input type="search" placeholder="Введите запрос для поиска" aria-label="Поиск"/>
      </label>

      <div className="admin-header-actions">
        <button type="button" className="admin-header-call-button">
          опубликовать все изменения
        </button>

        <Link to="/admin/me" className="admin-header-profile">
          <img src={Profile} alt="" />
          <span>Геннадий К.</span>
        </Link>
      </div>
    </header>
  );
}