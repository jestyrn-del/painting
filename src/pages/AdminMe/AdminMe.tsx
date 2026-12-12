import {RequestCount} from "../../components/AdminHeader/AdminHeader";

import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./AdminMe.css";

export default function AdminMe() {
  const [name, setName] = useState("Геннадий Калинов");
  const [email, setEmail] = useState("menshikov@mail.ru");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSave = () => {
    console.log({ name, email });
    alert("Изменения сохранены. Отправка на сервер пока не подключена.");
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("Новый пароль и подтверждение не совпадают");
      return;
    }

    console.log({ oldPassword, newPassword });
    alert("Изменение пароля пока не подключено.");

    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      "Вы действительно хотите удалить свой аккаунт?"
    );

    if (confirmed) {
      alert("Удаление аккаунта пока не подключено.");
    }
  };

  return (
    <main className="admin-me">
      <header className="admin-me-header">
        <Link to="/admin/home" className="admin-me-logo">
          V
        </Link>

        <nav className="admin-me-nav">
          <Link to="/admin/forms">Формы</Link>
          <Link to="/admin/news">Новостной поток</Link>
          <Link to="/admin/users">Администраторы</Link>
          <Link className="header-requests" to="/admin/requests">Заявки<RequestCount/></Link>
        </nav>

        <div className="admin-me-header-actions">
          <input
            type="search"
            placeholder="Введите запрос для поиска"
            className="admin-me-search"
          />

          <button
            type="button"
            className="admin-me-save-all"
            onClick={handleSave}
          >
            Опубликовать все изменения
          </button>

          <Link to="/admin/me" className="admin-me-user">
            <span>Геннадий К.</span>
            <span className="admin-me-avatar-small">ГК</span>
          </Link>
        </div>
      </header>

      <section className="admin-me-content">
        <div className="admin-me-heading">
          <div>
            <span>Кабинет администратора</span>
            <h1>Мой профиль</h1>
          </div>

          <button
            type="button"
            className="admin-me-logout"
            onClick={() => alert("Выход пока не подключён")}
          >
            Выйти
          </button>
        </div>

        <div className="admin-me-layout">
          <section className="admin-me-profile">
            <div className="admin-me-profile-top">
              <div className="admin-me-avatar">ГК</div>

              <div>
                <span className="admin-me-role">Главный администратор</span>
                <h2>Геннадий К.</h2>
                <p>{email}</p>
              </div>
            </div>

            <div className="admin-me-divider" />

            <div className="admin-me-info">
              <label className="admin-me-field">
                <span>Роль</span>
                <input value="Администратор" readOnly />
              </label>

              <label className="admin-me-field">
                <span>Имя</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>

              <div className="admin-me-field">
                <span>Права доступа</span>
                <strong>Может управлять администраторами</strong>
              </div>

              <label className="admin-me-field">
                <span>Привязанная почта</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <div className="admin-me-field">
                <span>Отредактировано новостей</span>
                <strong>20 новостей</strong>
              </div>
            </div>

            <div className="admin-me-divider" />

            <div className="admin-me-account">
              <div>
                <span className="admin-me-role">Главный</span>
                <h3>Геннадий Калинов</h3>
                <p>{email}</p>
              </div>

              <span className="admin-me-account-status">Активен</span>
            </div>

            <button
              type="button"
              className="admin-me-delete"
              onClick={handleDelete}
            >
              Удалить аккаунт
            </button>
          </section>

          <section className="admin-me-password">
            <div className="admin-me-password-heading">
              <h2>Изменение пароля</h2>
              <p>Для смены пароля заполните все поля ниже.</p>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <label>
                Старый пароль
                <input
                  type="password"
                  placeholder="Пароль"
                  value={oldPassword}
                  onChange={(event) => setOldPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>

              <label>
                Новый пароль
                <input
                  type="password"
                  placeholder="Придумайте новый пароль"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>

              <label>
                Подтвердите новый пароль
                <input
                  type="password"
                  placeholder="Введите новый пароль еще раз"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>

              <button type="submit" className="admin-me-password-save">
                Сохранить
              </button>
            </form>
          </section>
        </div>
      </section>

      <footer className="admin-me-footer">
        <div className="admin-me-footer-top">
          <div className="admin-me-footer-brand">
            <span className="admin-me-footer-logo">V</span>
            <p>Производство и решения для вашего бизнеса</p>
          </div>

          <div className="admin-me-footer-column">
            <h3>Услуги</h3>
            <Link to="/development">Порошковая окраска</Link>
            <Link to="/development">Крупногабарит</Link>
            <Link to="/development">Изделия заказчика</Link>
            <Link to="/development">Декор</Link>
            <Link to="/development">Пескоструй</Link>
            <Link to="/development">Металлообработка</Link>
          </div>

          <div className="admin-me-footer-column">
            <h3>Оборудование</h3>
            <Link to="/development">Камеры</Link>
            <Link to="/development">Печи</Link>
            <Link to="/development">Линии под ключ</Link>
            <Link to="/development">Калькулятор</Link>
          </div>

          <div className="admin-me-footer-column">
            <h3>Продукция</h3>
            <Link to="/development">Мебель</Link>
            <Link to="/development">Бытовки</Link>
            <Link to="/development">Производство под вашей маркой</Link>
            <Link to="/development">Проекты</Link>
          </div>

          <div className="admin-me-footer-column">
            <h3>Компания</h3>
            <Link to="/about">О компании</Link>
            <Link to="/development">Производство</Link>
            <Link to="/development">Документы</Link>
            <Link to="/development">Условия</Link>
            <Link to="/development">Реквизиты</Link>
            <Link to="/development">Прайс</Link>
            <Link to="/development">Вакансии</Link>
            <Link to="/development">Блог</Link>
            <Link to="/development">Цены</Link>
          </div>
        </div>

        <div className="admin-me-footer-details">
          <div>
            <span>Адрес производства</span>
            <strong>Ростов-на-Дону</strong>
            <span>Адрес офиса</span>
            <strong>Ростов-на-Дону</strong>
            <span>Режим работы</span>
            <strong>Пн–Пт</strong>
          </div>

          <div>
            <span>Контакты</span>
            <strong>i@mail.ru</strong>
            <strong>8 800 000 00 00</strong>
          </div>

          <div>
            <span>Реквизиты</span>
            <strong>ООО</strong>
            <strong>ИНН / ОГРН</strong>
            <strong>КПП</strong>
            <strong>Юр. адрес</strong>
          </div>

          <div className="admin-me-footer-consents">
            <Link to="/development">Политика конфиденциальности</Link>
            <Link to="/development">Согласие на получение рассылки</Link>
            <Link to="/development">Согласие на обработку ПД</Link>
          </div>
        </div>

        <div className="admin-me-footer-bottom">
          <span>© ООО «Ветеран». Все права защищены</span>
          <span>ИНН / ОГРН</span>
        </div>
      </footer>
    </main>
  );
}
