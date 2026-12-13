import mark from "../../assets/AdminLoginMark.svg";
import { login } from "../../api";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./AdminAuth.css";

import Arrow from "../../../public/Assets/Common-Right-Arrow.svg";
import Logo from "../../../public/Assets/Common-Logo-Veteran.svg";

import NoShowPass from "../../../public/Assets/Common-ShowPass-NO.svg";
import YeaShowPass from "../../../public/Assets/Common-ShowPass-YEA.svg";

const Background = `${import.meta.env.BASE_URL}Assets/Hero-Backgrond.svg`;

export default function AdminAuth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      await login(email.trim(), password);
      const id = sessionStorage.getItem("painting.returnRequest");
      sessionStorage.removeItem("painting.returnRequest");
      navigate(id ? "/admin/requests/" + id : "/admin/home", { replace: true });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Не удалось выполнить вход. Проверьте данные.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <header className="admin-login-header">
        <img src={Logo} alt="logo" />
        <Link to="/">
          {" "}
          Открыть сайт <img src={Arrow} alt="arrow" />{" "}
        </Link>
      </header>

      <section className="admin-login-panel">
        <div className="admin-login-content">
          <h1 className="admin-login-title">
            Кабинет
            <br />
            администратора
          </h1>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="admin-email">почта</label>

              <input
                id="admin-email"
                type="email"
                placeholder="Ваш e-mail"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">пароль</label>

              <div className="admin-login-password">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Пароль"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  className="admin-login-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Скрыть пароль" : "Показать пароль"
                  }
                >
                  {showPassword ? (
                    <img src={YeaShowPass} alt="YA" />
                  ) : (
                    <img src={NoShowPass} alt="NO" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="admin-login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="admin-login-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Входим..." : "войти"}
            </button>
          </form>
        </div>
        <img className="login-mark" src={mark} alt="" />
      </section>

      <img className="admin-login-page-bgr" src={Background} alt="Background" />
    </main>
  );
}
