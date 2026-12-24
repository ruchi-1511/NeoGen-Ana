import './global.css';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { registerReminderTaps } from './src/utils/reminders';
import { registerPushBackground } from './src/utils/push';

registerReminderTaps();
registerPushBackground();

AppRegistry.registerComponent(appName, () => App);
