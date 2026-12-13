import { lazy, Suspense } from "react";
import { AdminGate } from "./adminData";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";



import "./desk.css";

const Home = lazy(() => import("./pages/Home"));
const CookieBanner = lazy(() => import("./components/CookieBanner/CookieBanner"));
const AdminHome = lazy(() => import("./pages/AdminHome/AdminHome"));
const AdminRequests = lazy(() => import("./pages/AdminRequests/AdminRequests"));
const AdminRequestDetails = lazy(
  () => import("./pages/AdminRequestDetails/AdminRequestDetails"),
);
const AdminEmailSettings = lazy(
  () => import("./pages/ServiceSettings/AdminEmailSettings/AdminEmailSettings"),
);
const NotFoundPage = lazy(() => import("./pages/NotFoundPage/NotFoundPage"));
const AboutPage = lazy(() => import("./pages/AboutPage/AboutPage"));
const AdminAuth = lazy(() => import("./pages/AdminAuth/AdminAuth"));
const AdminNews = lazy(() => import("./pages/AdminNews/AdminNews"));
const AdminNewsEdit = lazy(() => import("./pages/AdminNewsEdit/AdminNewsEdit"));
const AdminMe = lazy(() => import("./pages/AdminMe/AdminMe"));
const FormSettings = lazy(() => import("./pages/AdminForms/FormSettings"));
const ErrorLog = lazy(() => import("./pages/AdminRequests/ErrorLog"));
const AdminForms = lazy(() => import("./pages/AdminForms/AdminForms"));
const AdminList = lazy(() => import("./pages/AdminList/AdminList"));

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <Suspense fallback={<div role="status">Загрузка…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/development" element={<NotFoundPage />} />
          <Route path="/about" element={<AboutPage />} />

          <Route path="/admin-login" element={<AdminAuth />} />
          <Route element={<AdminGate />}>
            <Route path="/admin/home" element={<AdminHome />} />
            <Route path="/admin/requests" element={<AdminRequests />} />
            <Route
              path="/admin/requests/:id"
              element={<AdminRequestDetails />}
            />
            <Route
              path="/admin/services/email"
              element={<AdminEmailSettings />}
            />
            <Route path="/admin/news" element={<AdminNews />} />
            <Route path="/admin/news/:id" element={<AdminNewsEdit />} />
            <Route path="/admin/me" element={<AdminMe />} />
            <Route path="/admin/forms/:formId" element={<FormSettings />} />
            <Route path="/admin/requests/errors" element={<ErrorLog />} />
            <Route path="/admin/forms" element={<AdminForms />} />

            <Route path="/admin/list" element={<AdminList />} />
          </Route>
          <Route path="*" element={<Navigate to="/development" replace />} />
        </Routes>
      </Suspense>

      {!pathname.startsWith("/admin") && <Suspense fallback={null}><CookieBanner /></Suspense>}
    </>
  );
}
