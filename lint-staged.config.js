module.exports = {
  '*.{ts,js}': ['eslint --fix', 'prettier --write'],
  '*.{html,scss,css}': ['prettier --write'],
  '*.{json,md}': ['prettier --write'],
};
