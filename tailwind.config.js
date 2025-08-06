/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './apps/frontend/src/**/*.{html,ts,scss,css}',
    './shared/src/**/*.{html,ts,scss,css}',
    './apps/**/*.{html,ts}',
    './shared/**/*.{html,ts}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
