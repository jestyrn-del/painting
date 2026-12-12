import { admin } from "../../../api";
import { useData } from "../../../adminData";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminHeader } from "../../../components/AdminHeader/AdminHeader";

import "./AdminEmailSettings.css";

import Arrow from "../../../../public/Assets/Common-Right-Arrow-Dark.svg";

type EmailStep = "input" | "confirmation" | "success";

export default function AdminEmailSettings() {
  const { data, pending } = useData<{ email: string | null }>(
    "/admin/email/recipient",
  );
  return data ? (
    <Settings initial={data.email || ""} />
  ) : (
    <div className="admin-email-page">
      <AdminHeader />
      {pending}
    </div>
  );
}
function Settings({ initial }: { initial: string }) {
  const [email, setEmail] = useState(initial);
  const [busy, lock] = useState(false);
  async function save() {
    lock(true);
    try {
      await admin("/admin/email/recipient", "PUT", { email });
      setSavedEmail(email);
      setStep("success");
      setMessage("");
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const [savedEmail, setSavedEmail] = useState(initial);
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

            {step === "input" && (
              <button
                className="admin-email-call-button"
                form="recipient"
                type="submit"
              >
                далее
              </button>
            )}
          </div>
        </div>

        <section className="admin-email-settings">
          {step === "input" && (
            <>
              <p className="admin-email-description">
                Введите адрес почты, на которую должен осуществляться прием
                данных с сайта.
              </p>

              <form
                id="recipient"
                className="admin-email-form"
                onSubmit={handleSave}
              >
                <div className="admin-email-field">
                  <label htmlFor="admin-email-input">E-mail</label>

                  <input
                    id="admin-email-input"
                    required
                    maxLength={254}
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

                <button
                  type="button"
                  className="admin-email-cancel"
                  onClick={handleCancel}
                >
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
                Подтвердите отправку уведомлений о новых заявках на{" "}
                <strong>{email}</strong>.
              </p>
              <button
                className="admin-email-save"
                disabled={busy}
                onClick={save}
              >
                Сохранить изменения
              </button>
              {message && (
                <p role="alert" className="admin-email-message error">
                  {message}
                </p>
              )}
              <button
                type="button"
                className="admin-email-cancel"
                disabled={busy}
                onClick={handleEdit}
              >
                Изменить почту
              </button>
            </>
          )}

          {step === "success" && (
            <>
              <p className="admin-email-description">
                Адрес сохранён. Уведомления будут отправляться на {savedEmail}.
              </p>

              <button
                type="button"
                className="admin-email-cancel"
                disabled={busy}
                onClick={handleEdit}
              >
                Изменить
              </button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
