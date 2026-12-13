import { recordFailure, clearFailures } from "./requestLog";
import { useState, type FormEvent } from "react";

const root = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const key = "painting.session";
type Session = { accessToken: string; refreshToken: string };
const session = (): Session | null =>
  JSON.parse(sessionStorage.getItem(key) || "null");

async function check(r: Response) {
  if (!r.ok) {
    const data = await r.json().catch(() => null);
    throw new Error(
      data?.message ||
        (r.status === 400
          ? "Проверьте заполненные поля."
          : "Ошибка сервера. Попробуйте позже."),
    );
  }
  return r;
}
function json(path: string, body: object) {
  return fetch(root + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(check);
}
async function authenticate(path: string, body: object, previous?: string) {
  const result = await (await json(path, body)).json();
  if (!result.accessToken) throw new Error("Не удалось войти");
  if (previous && session()?.refreshToken !== previous) return;
  sessionStorage.setItem(key, JSON.stringify(result));
}
export const login = (email: string, password: string) =>
  authenticate("/auth/login", { email, password });
export async function logout() {
  clearFailures();
  const refreshToken = session()?.refreshToken;
  sessionStorage.removeItem(key);
  if (refreshToken)
    await json("/auth/logout", { refreshToken }).catch(() => {});
}

let refreshing: Promise<void> | undefined;
export async function admin(
  path: string,
  method = "GET",
  body?: object | boolean,
) {
  const send = () =>
    fetch(root + path, {
      method,
      headers: {
        Authorization: "Bearer " + session()?.accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  const original = session();
  if (original) {
    let r = await send();
    if (r.status === 401) {
      try {
        if (original.accessToken === session()?.accessToken) {
          refreshing ??= authenticate(
            "/auth/refresh",
            {
              refreshToken: original.refreshToken,
            },
            original.refreshToken,
          ).finally(() => {
            refreshing = undefined;
          });
          await refreshing;
        }
        r = await send();
      } catch {
        sessionStorage.removeItem(key);
      }
    }
    if (r.status === 403 && path.startsWith("/users")) {
      location.replace(import.meta.env.BASE_URL + "admin/home");
      throw new Error("Нет доступа к управлению администраторами");
    }
    if (r.status !== 401 && r.status !== 403) {
      if (!r.ok && path.startsWith("/requests"))
        recordFailure(path, method, r.status);
      return check(r);
    }
  }
  sessionStorage.removeItem(key);
  const card = location.pathname.match(/\/admin\/requests\/([0-9a-f-]{36})$/i);
  if (card) sessionStorage.setItem("painting.returnRequest", card[1]);
  location.replace(import.meta.env.BASE_URL + "admin-login");
  throw new Error("Необходимо войти");
}

export function useApplication(
  type: string,
  reset: () => void,
  files: File[] = [],
) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("phone")).replace(/\D/g, "").length !== 11)
      return setNotice("Введите полный номер телефона.");
    setBusy(true);
    setNotice("Отправляем…");
    try {
      const privacyConsent = data.has("personalData"),
        advertisingConsent = data.has("advertising");
      let response: Response;
      if (type === "calculation") {
        data.set("privacyConsent", String(privacyConsent));
        data.set("advertisingConsent", String(advertisingConsent));
        files.forEach((file) => data.append("files", file));
        response = await check(
          await fetch(root + "/requests/calculation", {
            method: "POST",
            body: data,
          }),
        );
      } else {
        response = await json("/requests/" + type, {
          name: data.get("name"),
          phone: data.get("phone"),
          visitDate: data.get("date"),
          visitTime: data.get("time"),
          privacyConsent,
          advertisingConsent,
        });
      }
      if (!(await response.json()).id)
        throw new Error("Сервер не подтвердил приём заявки.");
      form.reset();
      reset();
      setNotice("Заявка принята. Мы свяжемся с вами.");
    } catch (e) {
      setNotice(
        e instanceof TypeError || e instanceof SyntaxError
          ? "Нет связи с сервером. Попробуйте позже."
          : (e as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }
  return { submit, busy, notice, clear: () => setNotice("") };
}
