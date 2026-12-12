import {RequestCount} from "../../components/AdminHeader/AdminHeader";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./AdminList.css";

type Admin = {
  id: number;
  name: string;
  email: string;
  isMain?: boolean;
  canManageAdmins: boolean;
};

const initialAdmins: Admin[] = [
  {
    id: 1,
    name: "Геннадий К.",
    email: "menshikov@mail.ru",
    isMain: true,
    canManageAdmins: true,
  },
  {
    id: 2,
    name: "Александр М.",
    email: "alexander@mail.ru",
    canManageAdmins: false,
  },
  {
    id: 3,
    name: "Ирина С.",
    email: "irina@mail.ru",
    canManageAdmins: false,
  },
  {
    id: 4,
    name: "Дмитрий П.",
    email: "dmitry@mail.ru",
    canManageAdmins: false,
  },
  {
    id: 5,
    name: "Анна В.",
    email: "anna@mail.ru",
    canManageAdmins: false,
  },
  {
    id: 6,
    name: "Михаил Р.",
    email: "mikhail@mail.ru",
    canManageAdmins: false,
  },
];

export default function AdminList() {
  const [admins, setAdmins] = useState<Admin[]>(initialAdmins);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [canManageAdmins, setCanManageAdmins] = useState(false);

  const togglePermission = (id: number) => {
    setAdmins((current) =>
      current.map((admin) =>
        admin.id === id
          ? { ...admin, canManageAdmins: !admin.canManageAdmins }
          : admin
      )
    );
  };

  const handleAddAdmin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newAdmin: Admin = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      canManageAdmins,
    };

    setAdmins((current) => [...current, newAdmin]);

    setName("");
    setEmail("");
    setCanManageAdmins(false);
    setIsModalOpen(false);
  };

  return (
    <main className="admin-users">
      <header className="admin-users-header">
        <Link to="/admin/home" className="admin-users-logo">
          VETERAN
        </Link>

        <nav className="admin-users-nav">
          <Link to="/admin/requests">Формы</Link>
          <Link to="/admin/news">Новостной поток</Link>
          <Link to="/admin/users" className="active">
            Администраторы
          </Link>
          <Link className="header-requests" to="/admin/requests">Заявки<RequestCount/></Link>
        </nav>

        <div className="admin-users-profile">
          <span>Геннадий К.</span>
          <span className="admin-users-profile-icon">⌄</span>
        </div>
      </header>

      <section className="admin-users-content">
        <Link to="/admin/home" className="admin-users-back">
          <span>←</span>
          Назад
        </Link>

        <div className="admin-users-heading">
          <h1>Администраторы</h1>

          <button
            type="button"
            className="admin-users-add-button"
            onClick={() => setIsModalOpen(true)}
          >
            <span>+</span>
            Добавить администратора
          </button>
        </div>

        <div className="admin-users-grid">
          {admins.map((admin) => (
            <article className="admin-user-card" key={admin.id}>
              <div className="admin-user-main">
                <svg
                  className="admin-user-icon"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M4.5 20c.5-3.5 3.2-5.5 7.5-5.5s7 2 7.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="admin-user-info">
                  <div className="admin-user-name-row">
                    <h2>{admin.name}</h2>

                    {admin.isMain && (
                      <span className="admin-user-main-label">
                        главный
                      </span>
                    )}
                  </div>

                  <p>{admin.email}</p>
                </div>
              </div>

              <label className="admin-user-permission">
                <input
                  type="checkbox"
                  checked={admin.canManageAdmins}
                  disabled={admin.isMain}
                  onChange={() => togglePermission(admin.id)}
                />

                <span>может редактировать администраторов</span>
              </label>
            </article>
          ))}
        </div>
      </section>

      {isModalOpen && (
        <div
          className="admin-users-modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="admin-users-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="admin-users-modal-close"
              onClick={() => setIsModalOpen(false)}
              aria-label="Закрыть"
            >
              ×
            </button>

            <h2>Добавить администратора</h2>

            <p className="admin-users-modal-description">
              Укажите данные нового администратора.
            </p>

            <form onSubmit={handleAddAdmin}>
              <label>
                Имя
                <input
                  type="text"
                  placeholder="Имя администратора"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>

              <label>
                Электронная почта
                <input
                  type="email"
                  placeholder="example@mail.ru"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>

              <label className="admin-users-modal-permission">
                <input
                  type="checkbox"
                  checked={canManageAdmins}
                  onChange={(event) =>
                    setCanManageAdmins(event.target.checked)
                  }
                />
                Может редактировать администраторов
              </label>

              <button type="submit" className="admin-users-modal-submit">
                Добавить
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}