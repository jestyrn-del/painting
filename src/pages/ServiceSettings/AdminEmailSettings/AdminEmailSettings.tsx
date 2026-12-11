
import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminHeader } from "../../../components/AdminHeader/AdminHeader";

import "./AdminEmailSettings.css";

import Arrow from '../../../../public/Assets/Common-Right-Arrow-Dark.svg';

type EmailStep = "input" | "confirmation" | "success";

export default function AdminEmailSettings() {
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [step, setStep] = useState<EmailStep>("input");
  const [message, setMessage] = useState("");

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setMessage("Введите адрес электронной почты");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setMessage("Введите корректный адрес электронной почты");
      return;
    }

    setSavedEmail(normalizedEmail);
    setEmail(normalizedEmail);
    setMessage("");
    setStep("confirmation");
  };

  const handleCancel = () => {
    setEmail(savedEmail);
    setMessage("");
  };

  const handleEdit = () => {
    setStep("input");
    setMessage("");
  };

  return (
    <div className="admin-email-page">
      <AdminHeader />

      <main className="admin-email-content">
        <div className="admin-email-top">
          <Link to="/admin/forms" className="admin-email-back">
            <img className="admin-email-back-arrow" src={Arrow} alt="arrow" />
            <span>Назад</span>
          </Link>

          <div className="admin-email-title-row">
            <h1>СЕРВИС EMAIL</h1>

            <button
              type="button"
              className="admin-email-call-button"
              onClick={() => {
                window.location.href = "tel:+79282896222";
              }}
            >
              сохранить изменения
            </button>
          </div>
        </div>

        <section className="admin-email-settings">
          {step === "input" && (
            <>
              <p className="admin-email-description">
                Введите адрес почты, на которую должен осуществляться
                прием данных с сайта.
              </p>

              <form className="admin-email-form" onSubmit={handleSave}>
                <div className="admin-email-field">
                  <label htmlFor="admin-email-input">E-mail</label>

                  <input
                    id="admin-email-input"
                    type="email"
                    placeholder="example@mail.ru"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setMessage("");
                    }}
                  />
                </div>

                <button type="submit" className="admin-email-save">
                  далее
                </button>

                <button type="button" className="admin-email-cancel" onClick={handleCancel}>
                  назад
                </button>
              </form>

              {message && (
                <p className="admin-email-message error">{message}</p>
              )}
            </>
          )}

          {step === "confirmation" && (
            <>
              <p className="admin-email-description">
                Откройте письмо от 1602vkg, пришедшее на почту{" "}
                <strong>{savedEmail}</strong>. Перейдите в нем по указанной
                ссылке.
              </p>

              <button type="button" className="admin-email-cancel" onClick={handleEdit}>
                Изменить почту
              </button>
            </>
          )}

          {step === "success" && (
            <>
              <p className="admin-email-description">
                Сервис успешно интегрирован и подключен ко всем формам на сайте
              </p>

              <button type="button" className="admin-email-cancel" onClick={handleEdit}>
                Изменить
              </button>
            </>
           )}
        </section>
      </main>
    </div>
  );
}
