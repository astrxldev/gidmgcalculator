import path from "node:path";

export default {
  plugins: {
    "@tailwindcss/postcss": {},
    [path.resolve("postcss-shadcn.cjs")]: {},
  },
};
