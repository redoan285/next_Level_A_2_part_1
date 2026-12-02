// tsup.config.ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "esnext",
  outDir: "dist",
  clean: true,
  bundle: true,
  sourcemap: true,
  // মূল পরিবর্তন এখানে: esm আউটপুট ফাইলের এক্সটেনশন জোরপূর্বক .js করুন
  outExtension({ format }) {
    return {
      js: `.js`,
    };
  },
  banner: {
    js: `
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    `,
  },
});