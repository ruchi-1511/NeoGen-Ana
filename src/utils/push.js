import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import { registerPushToken, unregisterPushToken } from '../api/endpoints';
import { notificationScreen } from '../screens/notifications/notificationHelpers';
import { showNotification } from './reminders';

/**
 * Server alerts through Firebase. The phone's token is registered while a doctor is signed in and
 * removed at sign-out. With the app open the message is shown by us; otherwise Android shows it.
 * The library is native: a build made before it was installed (and Jest) does nothing.
 */

let lib; // undefined until looked up
let current = null; // the registered token

/** For tests: use this library object (null = not available, undefined = look it up again). */
export const setPushLib = value => {
  lib = value;
  current = null;
};

function getLib() {
  if (lib !== undefined) return lib;
  lib = null;
  try {
    // Asked first: requiring the library without its native part would raise a red screen.
    const has = name =>
      (TurboModuleRegistry.get && TurboModuleRegistry.get(name)) || NativeModules[name];
    if (has('NativeRNFBTurboApp') && has('NativeRNFBTurboMessaging')) {
      lib = require('@react-native-firebase/messaging');
    }
  } catch (e) {
    lib = null;
  }
  return lib;
}

/** The screen a push opens: what it is about, else the notification list. */
export const pushScreen = message =>
  notificationScreen(message && message.data && message.data.type) || 'Notifications';

async function send(token) {
  if (!token) return;
  current = token;
  // Offline, or a server without notifications: tried again at the next sign-in or launch.
  await registerPushToken(token, Platform.OS).catch(() => {});
}

/** Call while signed in. `open(screen)` shows the screen of a tapped push. Returns `stop()`. */
export function startPush(open) {
  const fcm = getLib();
  if (!fcm) return () => {};
  const messaging = fcm.getMessaging();
  fcm
    .getToken(messaging)
    .then(send)
    .catch(() => {});
  const stops = [
    fcm.onTokenRefresh(messaging, send),
    fcm.onMessage(messaging, async message => {
      const note = message.notification || {};
      const data = message.data || {};
      if (!note.title) return;
      await showNotification({
        // The server's id, so the same alert is never shown twice.
        id: `push-${data.notificationId || message.messageId}`,
        title: note.title,
        body: note.body,
        screen: pushScreen(message),
      });
    }),
    fcm.onNotificationOpenedApp(messaging, message => open(pushScreen(message))),
  ];
  // The app was closed and the tap started it.
  fcm
    .getInitialNotification(messaging)
    .then(message => message && open(pushScreen(message)))
    .catch(() => {});
  return () => stops.forEach(stop => stop && stop());
}

/**
 * At sign-out, called while the login token is still set (the request reads it before waiting).
 * Nothing is awaited, so signing out is never held up.
 */
export function stopPush() {
  const fcm = getLib();
  if (!fcm) return;
  if (current) unregisterPushToken(current).catch(() => {});
  current = null;
  // Also drops the token on the phone, in case the server could not be told.
  Promise.resolve(fcm.deleteToken(fcm.getMessaging())).catch(() => {});
}

/** Registered once at start-up. Android shows background messages itself; nothing to do here. */
export function registerPushBackground() {
  const fcm = getLib();
  if (fcm) fcm.setBackgroundMessageHandler(fcm.getMessaging(), async () => {});
}
