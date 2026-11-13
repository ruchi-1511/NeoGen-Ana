module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Styles use theme colors at runtime, so inline style objects are intentional.
    'react-native/no-inline-styles': 'off',
  },
};
