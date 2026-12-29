import { Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { Toasts } from "#/components/Toasts.jsx";
import { Footer } from "./Footer.jsx";
import { Nav } from "./Nav.jsx";

// A city keeps its scroll position however you come back to it
const scrollKey = ({ pathname, key }) => (pathname.startsWith("/city/") ? pathname : key);

export const Layout = ({ children }) => (
  <>
    <Nav />
    <main>
      <Suspense fallback={<Message text="Just a moment" />}>{children || <Outlet />}</Suspense>
    </main>
    <Footer />
    <Toasts />
    <ScrollRestoration getKey={scrollKey} />
  </>
);
