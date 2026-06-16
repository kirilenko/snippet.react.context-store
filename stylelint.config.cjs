module.exports = {
  "customSyntax": "@stylelint/postcss-css-in-js",
  extends: [
    'stylelint-config-recommended',
    'stylelint-order-config-standard',
  ],
  plugins: ['stylelint-order'],
  rules: {
    'order/order': ['custom-properties'],
  },
}
