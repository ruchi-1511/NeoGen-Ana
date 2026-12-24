/* eslint-disable no-undef */
jest.mock('react-native-safe-area-context', () => {
  const mock = require('react-native-safe-area-context/lib/commonjs/jest/mock').default;
  return {
    __esModule: true,
    ...mock,
    default: mock,
  };
});

jest.mock('react-native-reanimated', () => {
  const View = 'View';
  const Text = 'Text';
  const Image = 'Image';
  return {
    default: {
      View,
      Text,
      Image,
      createAnimatedComponent: (c) => c,
    },
    useSharedValue: (init) => ({ value: init }),
    useAnimatedStyle: (style) => (typeof style === 'function' ? style() : style),
    useDerivedValue: (fn) => ({ value: typeof fn === 'function' ? fn() : fn }),
    useAnimatedProps: (props) => (typeof props === 'function' ? props() : props),
    withTiming: (toValue) => toValue,
    withSpring: (toValue) => toValue,
    withDelay: (delay, anim) => anim,
    withSequence: (...anims) => anims[anims.length - 1],
    withRepeat: (anim) => anim,
    createAnimatedComponent: (c) => c,
    View,
    Text,
    Image,
    runOnJS: (fn) => fn,
    runOnUI: (fn) => fn,
    cancelAnimation: () => {},
    Easing: { out: (f) => f, inOut: (f) => f, quad: (t) => t },
    // Layout animations: chainable builders (FadeInDown.duration(..).delay(..)).
    FadeInDown: (() => {
      const builder = {};
      ['duration', 'delay', 'springify', 'easing'].forEach((k) => {
        builder[k] = () => builder;
      });
      return builder;
    })(),
  };
});

jest.mock('react-native-worklets', () => ({
  init: jest.fn(),
  runOnJS: (fn) => fn,
  runOnUI: (fn) => fn,
  runOnUISync: (fn) => (typeof fn === 'function' ? fn() : undefined),
}));

jest.mock('react-native-linear-gradient', () => 'LinearGradient');

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

// Offline mode: the phone database is replaced by an in-memory one, and the network watcher by NetInfo's own mock.
jest.mock('./src/offline/sqliteStore', () => ({
  createSqliteStore: () => require('./src/offline/memoryStore').createMemoryStore(),
}));
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
