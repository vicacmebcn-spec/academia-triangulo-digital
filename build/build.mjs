// Compila el CSS de Tailwind (antes se generaba en el navegador con cdn.tailwindcss.com)
// y prepara la carpeta dist/ que publica Netlify.
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";

const SKIP = new Set(["node_modules", "build", "dist", ".git", ".github", "package.json", "package-lock.json", "netlify.toml", "README.md", "AGENTS.md"]);
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets/css", { recursive: true });
for (const name of readdirSync(".")) {
  if (SKIP.has(name) || name.startsWith(".")) continue;
  cpSync(name, `dist/${name}`, { recursive: statSync(name).isDirectory() });
}
for (const cfg of readdirSync("build").filter((f) => f.startsWith("tw-") && f.endsWith(".config.cjs"))) {
  const name = cfg.slice(3, -".config.cjs".length);
  execSync(`npx tailwindcss -c build/${cfg} -i build/input.css -o dist/assets/css/${name}.css --minify`, { stdio: "inherit" });
}
console.log("dist listo");
