import { createBrowserRouter } from "react-router-dom";
import { HomePage } from "#/pages/home/HomePage.jsx";
import { CrashPage, NotFoundPage } from "./ErrorPages.jsx";
import { Layout } from "./Layout.jsx";
import { RequireAccount } from "./RequireAccount.jsx";

// Each page is its own download, fetched when it is first opened
const page = (load, name) => async () => ({ Component: (await load())[name] });
const formPages = () => import("#/pages/place-form/PlaceFormPages.jsx");

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <></>,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/city/:slug", lazy: page(() => import("#/pages/city/CityPage.jsx"), "CityPage") },
      { path: "/place/:id", lazy: page(() => import("#/pages/place/PlacePage.jsx"), "PlacePage") },
      { path: "/walk", lazy: page(() => import("#/pages/walk/WalkPage.jsx"), "WalkPage") },
      { path: "/sign-in", lazy: page(() => import("#/pages/account/SignInPage.jsx"), "SignInPage") },
      {
        element: <RequireAccount />,
        children: [
          { path: "/me", lazy: page(() => import("#/pages/account/MePage.jsx"), "MePage") },
          { path: "/add", lazy: page(formPages, "AddPlacePage") },
          { path: "/edit/:id", lazy: page(formPages, "EditPlacePage") },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
