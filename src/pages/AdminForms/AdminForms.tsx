import { useState } from "react";
import { useData, useAccount } from "../../adminData";
import { Link } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";

import "./AdminForms.css";

import EmailIcon from "../../../public/Assets/Common-Share-Icon.svg";
import Service from "../../../public/Assets/Common-Service.svg";
import Danger from "../../../public/Assets/Common-Danger.svg";

type FormItem = {
  id: string;
  title: string;
};

export const forms: FormItem[] = [
  { id: "price", title: "Расчет стоимости" },
  { id: "price-popup", title: "Расчет стоимости попап" },
  { id: "callback", title: "Заказать звонок" },
  { id: "visit", title: "Приехать на производство" },
];

function AdminForms() {
  const { data, pending } = useData<{ email: string | null }>(
    "/admin/email/recipient",
  );
  const { mail } = useAccount();
  const [saved, setSaved] = useState(false);
  function saveSettings() {
    const settings = forms.map((form) => ({
      form: form.id,
      channels: JSON.parse(
        sessionStorage.getItem("form-draft:" + mail + ":" + form.id) ??
          '["e-mail"]',
      ),
    }));
    sessionStorage.setItem("forms-snapshot:" + mail, JSON.stringify(settings));
    setSaved(true);
  }
  const services = [{ id: "email", title: "E-mail", active: !!data?.email }];
  return (
    <div className="admin-forms-page">
      <AdminHeader />

      <main className="admin-forms-content">
        <div className="admin-forms-heading">
          <h1>ФОРМЫ</h1>

          <button className="admin-forms-primary-button" onClick={saveSettings}>
            сохранить изменения
          </button>
        </div>

        {saved && (
          <p role="status">Черновик настроек сохранён в этой вкладке.</p>
        )}
        <section className="admin-forms-section admin-forms-account">
          <h2>СЕРВИСЫ АККАУНТОВ</h2>

          <div className="admin-forms-account-list">
            <Link to="/admin/services/email" className="admin-forms-card">
              <img src={EmailIcon} alt="mail" />
              <span>E-mail</span>
            </Link>
          </div>
        </section>

        {/* Формы на сайте */}
        <section className="admin-forms-section admin-forms-website">
          <h2>ФОРМЫ НА САЙТЕ</h2>

          <div className="admin-forms-grid">
            {forms.map((form) => (
              <Link
                key={form.id}
                to={`/admin/forms/${form.id}`}
                className="admin-forms-card"
              >
                <img src={Service} alt="serv" />
                <span>{form.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Подключенные сервисы */}
        <section className="admin-forms-section admin-forms-connected">
          <h2>ПОДКЛЮЧЕННЫЕ СЕРВИСЫ</h2>

          <div className="admin-forms-services-list">
            {!data
              ? pending
              : services.map((service) => (
                  <div className="admin-forms-service-row" key={service.id}>
                    <div className="admin-forms-service-info">
                      <h3>{service.title}</h3>

                      <div className="admin-forms-service-status">
                        {!service.active && <img src={Danger} alt="dan" />}

                        <span>
                          {service.active ? "Активировано" : "Не активировано"}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/admin/services/${service.id}`}
                      className="admin-forms-service-button"
                    >
                      настройки
                    </Link>
                  </div>
                ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminForms;
