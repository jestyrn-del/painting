import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { useState, type FormEvent } from "react";
import { useAccount, useData } from "../../adminData";
import { Link, Navigate } from "react-router-dom";
import "./AdminList.css";

type Admin = {
  id: string;
  draft?: boolean;
  name: string;
  email: string;
  isMain?: boolean;
  canManageAdmins: boolean;
};

type User = { userId: string; email: string; username: string; role: string };
export default function AdminList() {
  const { role } = useAccount();
  return role.includes("SuperAdmin") ? (
    <Directory />
  ) : (
    <Navigate replace to="/admin/home" />
  );
}
function Directory() {
  const { data, pending } = useData<User[]>("/users");
  const [editing, setEditing] = useState<string>();
  const [removing, remove] = useState(false);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const visible = [
    ...(data ?? []).map((u): Admin => ({
      id: u.userId,
      name: u.username === u.email ? u.email.split("@")[0] : u.username,
      email: u.email,
      isMain: u.role.includes("SuperAdmin"),
      canManageAdmins: u.role.includes("SuperAdmin"),
    })),
    ...admins,
  ];
  function open(item?: Admin) {
    setName(item?.name ?? "");
    setEmail(item?.email ?? "");
    setCanManageAdmins(item?.canManageAdmins ?? false);
    setEditing(item?.id);
    remove(false);
    setIsModalOpen(true);
  }
  const [filter, setFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [canManageAdmins, setCanManageAdmins] = useState(false);

  const togglePermission = (id: string) => {
    setAdmins((current) =>
      current.map((admin) =>
        admin.id === id
          ? { ...admin, canManageAdmins: !admin.canManageAdmins }
          : admin,
      ),
    );
  };

  const handleAddAdmin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newAdmin: Admin = {
      id: editing ?? crypto.randomUUID(),
      draft: true,
      name: name.trim(),
      email: email.trim(),
      canManageAdmins,
    };

    setAdmins((current) =>
      editing
        ? current.map((a) => (a.id === editing ? newAdmin : a))
        : [...current, newAdmin],
    );

    setName("");
    setEmail("");
    setCanManageAdmins(false);
    setIsModalOpen(false);
  };

  return (
    <main className="admin-users">
      <AdminHeader onSearch={setFilter} />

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
            onClick={() => open()}
          >
            <span>+</span>
            Добавить администратора
          </button>
        </div>

        <p className="desk-note">
          Черновики видны до выхода из раздела. Они не меняют права доступа и не
          отправляют приглашений.
        </p>
        {!data && pending}
        <div className="admin-users-grid">
          {visible
            .filter((a) =>
              (a.name + " " + a.email)
                .toLowerCase()
                .includes(filter.trim().toLowerCase()),
            )
            .map((admin) => (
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
                      {admin.draft && (
                        <button
                          className="desk-btn"
                          onClick={() => open(admin)}
                        >
                          Черновик ✎
                        </button>
                      )}

                      {admin.isMain && (
                        <span className="admin-user-main-label">главный</span>
                      )}
                    </div>

                    <p>{admin.email}</p>
                  </div>
                </div>

                <label className="admin-user-permission">
                  <input
                    type="checkbox"
                    checked={admin.canManageAdmins}
                    disabled={!admin.draft}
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

            <h2>{editing ? "Изменить черновик" : "Добавить администратора"}</h2>

            <p className="admin-users-modal-description">
              Предпросмотр без выдачи доступа.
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
                  onChange={(event) => setCanManageAdmins(event.target.checked)}
                />
                Может редактировать администраторов
              </label>

              <button type="submit" className="admin-users-modal-submit">
                Сохранить черновик
              </button>
            </form>
            {editing && (
              <button
                className="desk-btn desk-danger"
                onClick={() => {
                  if (!removing) {
                    remove(true);
                    return;
                  }
                  setAdmins((list) => list.filter((a) => a.id !== editing));
                  setIsModalOpen(false);
                }}
              >
                {removing ? "Подтвердить удаление" : "Удалить черновик"}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
