import { logout } from "../../api";
import { useAccount } from "../../adminData";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useState } from "react";

import "./AdminHome.css";

import Arrow from "../../../public/Assets/Common-Right-Arrow.svg";
import Logo from "../../../public/Assets/Common-Logo-Veteran.svg";

import Profile from "../../assets/Common-profile.svg?react";

const Background = `${import.meta.env.BASE_URL}Assets/Hero-Backgrond.svg`;

function ArrowIcon() {
  return (
    <img className="admin-arrow" aria-hidden="true" src={Arrow} alt="arrow" />
  );
}

export default function AdminHome() {
  const { mail: email, role } = useAccount();
  const navigate = useNavigate();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <main className="admin-page">
      <img
        className="admin-page-background"
        src={Background}
        alt="background"
      />

      <header className="admin-home-header">
        <Link to="/admin/home" className="admin-logo" aria-label="Главная">
          <img src={Logo} alt="logo" />
        </Link>

        <div className="admin-home-header-actions">
          <div className="admin-profile-wrapper">
            <button
              type="button"
              className={`admin-profile ${isProfileMenuOpen ? "is-open" : ""}`}
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="true"
            >
              <Profile className="admin-profile-icon" aria-label="profile" />
              <span title={email}>{email}</span>
            </button>

            {isProfileMenuOpen && (
              <div className="admin-profile-dropdown">
                <Link
                  to="/admin/me"
                  onClick={() => setIsProfileMenuOpen(false)}
                >
                  Профиль
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    void logout();
                    navigate("/admin-login", { replace: true });
                  }}
                >
                  Выйти
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="admin-hero">
        <div className="admin-hero-content">
          <div className="admin-hero-copy">
            <h1>
              Кабинет
              <br />
              администратора
            </h1>

            <p>
              Вносите необходимые изменения в сайт,
              <br />
              управляйте заявками, предоставляйте доступ
              <br />
              сотрудникам для работы с сайтом
            </p>

            <div className="admin-hero-buttons">
              <Link
                to="/admin/requests"
                className="admin-button admin-button-yellow"
              >
                открыть заявки
              </Link>

              <Link
                to="/admin/services/email"
                className="admin-button admin-button-blue"
              >
                уведомления
              </Link>
            </div>
          </div>

          <div className="admin-hero-note">
            <p>Заявки со всех форм доступны в кабинете</p>
            <a href={import.meta.env.BASE_URL}>
              Открыть сайт <ArrowIcon />
            </a>
          </div>
        </div>

        <div className="admin-start-label">Начать работу</div>

        <div className="admin-quick-links">
          <Link to={`/admin/forms`}>
            Формы
            <ArrowIcon />
          </Link>

          <Link to={`/admin/news`}>
            Новостной поток
            <ArrowIcon />
          </Link>

          {role.includes("SuperAdmin") && (
            <Link to="/admin/list">
              Администраторы
              <ArrowIcon />
            </Link>
          )}

          <Link to={`/admin/requests`}>
            Заявки
            <ArrowIcon />
          </Link>
        </div>
      </section>
    </main>
  );
}
