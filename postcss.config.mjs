// Tailwind powers the employee portal (same stack as Schools24). Its CSS is
// imported only by the portal layout, so the public site's styles are untouched.
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

export default config;
