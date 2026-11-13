module.exports = function (api) {
  const isTest = api.env('test');

  return {
    presets: [
      isTest
        ? 'module:@react-native/babel-preset'
        : ['module:@react-native/babel-preset', { jsxImportSource: 'nativewind' }],
      ...(isTest ? [] : ['nativewind/babel']),
    ],
    plugins: [
      'react-native-reanimated/plugin',
    ],
  };
};
