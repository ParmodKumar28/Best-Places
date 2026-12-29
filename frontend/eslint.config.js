import js from "@eslint/js";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";

// Which folders the code in one folder may not import from. It keeps the website in layers:
//   lib -> hooks -> components -> features -> pages -> app
// Features never import each other. When two are needed together, a page joins them.
const layer = (folder, forbidden, message) => ({
  files: [`src/${folder}/**`],
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [{ regex: `^(#/(${forbidden.join("|")})/|\\.\\./)`, message }] },
    ],
  },
});

export default [
  { ignores: ["dist"] },
  js.configs.recommended,
  {
    rules: {
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-unused-vars": ["error", { varsIgnorePattern: "^_", argsIgnorePattern: "^_", caughtErrors: "none" }],
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    files: ["test/**", "*.js"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["src/**"],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: { react: { version: "19" } },
    plugins: { react, "react-hooks": hooks },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      "react/prop-types": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  layer(
    "lib",
    ["hooks", "components", "features", "pages", "app"],
    "lib holds plain helpers and depends on nothing above it.",
  ),
  layer("hooks", ["components", "features", "pages", "app"], "Hooks may only use lib."),
  layer(
    "components",
    ["features", "pages", "app"],
    "Shared components must not know about features or pages.",
  ),
  layer("features", ["features", "pages", "app"], "Features don't import each other. Join them in a page."),
  layer("pages", ["pages", "app"], "Pages don't import each other. Share through features or components."),
];
