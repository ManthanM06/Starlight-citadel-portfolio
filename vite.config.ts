import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({ mode }) => {
  const site = loadEnv(mode, ".").VITE_SITE_URL;
  const base = site ? new URL(site).pathname.replace(/\/?$/, "/") : "/";
  return {
    base,
    plugins: [
      react(),
      tailwind(),
      {
        name: "citadel-og",
        transformIndexHtml(html) {
          return site
            ? html.replace(
                'content="' + base + 'og-starlight-citadel.png"',
                'content="' +
                  new URL(base + "og-starlight-citadel.png", site).href +
                  '"',
              )
            : html;
        },
      },
    ],
  };
});
