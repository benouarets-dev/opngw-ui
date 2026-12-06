import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // shadcn/ui registry files stay as the registry ships them (useEffect included).
    files: ["components/ui/**", "hooks/**"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
  globalIgnores([".next/**", ".open-next/**", ".wrangler/**", "lib/generated/**", "public/src/**", "dist/**", "out/**", "build/**", "public/r/**", "next-env.d.ts", "native/**"]),
]);

export default eslintConfig;
