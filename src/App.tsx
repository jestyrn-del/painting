import { AdminGate } from "./adminData";
import AdminHome from "./pages/AdminHome/AdminHome";
import AdminRequests from "./pages/AdminRequests/AdminRequests";
import AdminRequestDetails from "./pages/AdminRequestDetails/AdminRequestDetails";
import AdminEmailSettings from "./pages/ServiceSettings/AdminEmailSettings/AdminEmailSettings";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";
import AboutPage from "./pages/AboutPage/AboutPage";

import AdminAuth from "./pages/AdminAuth/AdminAuth";
import AdminNews from "./pages/AdminNews/AdminNews";
import AdminNewsEdit from "./pages/AdminNewsEdit/AdminNewsEdit";
import AdminMe from "./pages/AdminMe/AdminMe";
import AdminForms from "./pages/AdminForms/AdminForms";

import AdminList from "./pages/AdminList/AdminList";

import CookieBanner from "./components/CookieBanner/CookieBanner";

import "../public/Assets/Fonts/Onest/Onest-use.css";

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/development" element={<NotFoundPage />} />
        <Route path="/about" element={<AboutPage />} />

        <Route path="/admin-login" element={<AdminAuth />} />
        <Route element={<AdminGate />}>
          <Route path="/admin/home" element={<AdminHome />} />
          <Route path="/admin/requests" element={<AdminRequests />} />
          <Route path="/admin/requests/:id" element={<AdminRequestDetails />} />
          <Route
            path="/admin/services/email"
            element={<AdminEmailSettings />}
          />
          <Route path="/admin/news" element={<AdminNews />} />
          <Route path="/admin/news/:id" element={<AdminNewsEdit />} />
          <Route path="/admin/me" element={<AdminMe />} />
          <Route path="/admin/forms" element={<AdminForms />} />

          <Route path="/admin/list" element={<AdminList />} />
        </Route>
        <Route path="*" element={<Navigate to="/development" replace />} />
      </Routes>

      {!pathname.startsWith("/admin") && <CookieBanner />}
    </>
  );
}
