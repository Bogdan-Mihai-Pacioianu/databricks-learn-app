// Verificarea codului aplicației (rulată în CI): variabile nedeclarate, chei duplicate, cod de neatins.
// Scripturile din app/assets comunică prin window.*; cele folosite direct, fără window., sunt listate aici.
import globals from "globals";
export default [
  { ignores: ["app/assets/cards.js", "app/assets/seed-lazy162.js", "app/assets/brython.min.js", "app/assets/sql-wasm-inline.js",
              "content/**", "tools/**", "node_modules/**", "dist/**"] },
  {
    files: ["app/assets/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022, sourceType: "script",
      globals: { ...globals.browser, Bridge: "readonly", Android: "readonly", initSqlJs: "readonly",
                 brython: "readonly", __BRYTHON__: "readonly", PYLAB: "readonly", GLOSSARY133: "readonly", __t: "readonly" },
    },
    rules: {
      "no-undef": "error", "no-dupe-keys": "error", "no-dupe-args": "error", "no-const-assign": "error",
      "no-unreachable": "error", "no-func-assign": "error", "no-self-assign": "error", "valid-typeof": "error",
      // var redeclarat în aceeași funcție e intenționat în codul vechi; nu e o eroare.
      "no-redeclare": "off",
      // Cod mort: funcții și variabile declarate, dar niciodată folosite. Parametrii și variabilele din catch
      // rămân permise (semnături de callback, fallback-uri intenționate).
      "no-unused-vars": ["error", { vars: "all", args: "none", caughtErrors: "none" }],
    },
  },
];
