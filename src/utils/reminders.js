import { NativeModules, TurboModuleRegistry } from 'react-native';
import { toMinutes } from './timeMath';
import { doctorLabel } from './names';

/**
 * Reminders the phone shows by itself (no server): an appointment an hour before it starts, and
 * changes still waiting to upload. They never carry a patient's name, as they show on a locked screen.
 * The library (`react-native-notify-kit`) is native: a build made before it was installed does nothing.
 */

export const LEAD_MS = 60 * 60 * 1000;
export const UNSYNCED_AFTER_MS = 2 * 60 * 60 * 1000;
export const UNSYNCED_ID = 'unsynced';
const APPOINTMENT_PREFIX = 'appt-';
const MAX_APPOINTMENTS = 50;
const CHANNEL = 'reminders';
// Where a tap goes.
export const REMINDER_SCREENS = [
  'Appointment',
  'SyncStatus',
  'ProcedureList',
  'Profile',
  'Notifications',
];

let kit; // undefined until looked up
let tapped = null;
let queue = Promise.resolve();

/** For tests: use this library object (null = not available, undefined = look it up again). */
export const setReminderKit = value => {
  kit = value;
};

function getKit() {
  if (kit !== undefined) return kit;
  kit = null;
  try {
    // Asked first: requiring the library without its native part would raise a red screen.
    const native =
      (TurboModuleRegistry.get && TurboModuleRegistry.get('NotifeeApiModule')) ||
      NativeModules.NotifeeApiModule;
    if (native) {
      const mod = require('react-native-notify-kit');
      kit = {
        api: mod.default || mod,
        timestamp: mod.TriggerType.TIMESTAMP,
        high: mod.AndroidImportance.HIGH,
        press: mod.EventType.PRESS,
      };
    }
  } catch (e) {
    kit = null;
  }
  return kit;
}

// One change at a time, and a failure never reaches the screen: a reminder is extra help.
const run = job => {
  queue = queue.then(async () => {
    const lib = getKit();
    if (lib) await job(lib);
  });
  queue = queue.catch(() => {});
  return queue;
};

const plain = value =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^dr\.?\s+/, '');

/** `mine` = the signed-in doctor's names and e-mail; an appointment with no doctor is nobody's. */
export const isMine = (appointment, mine, users = []) => {
  const raw = appointment.associatedDoctor;
  const known = (mine || []).map(plain).filter(Boolean);
  return [raw, doctorLabel(raw, users)].map(plain).some(v => v && known.includes(v));
};

/** The reminders due for these appointments (app shape), soonest first. */
export function appointmentReminders(appointments, { mine, users = [], now = Date.now() }) {
  return (appointments || [])
    .filter(a => a.status === 'Active' && isMine(a, mine, users))
    .map(a => {
      const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(a.date || '');
      const minutes = toMinutes(a.from);
      if (!day || minutes == null) return null;
      const start = new Date(+day[1], +day[2] - 1, +day[3], 0, minutes).getTime();
      return {
        id: `${APPOINTMENT_PREFIX}${a.id}`,
        at: start - LEAD_MS,
        title: 'Appointment in 1 hour',
        body: `Starts at ${a.from}. Open the app for details.`,
        screen: 'Appointment',
      };
    })
    .filter(r => r && r.at > now)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_APPOINTMENTS);
}

async function schedule(lib, reminder) {
  await lib.api.createTriggerNotification(
    {
      id: reminder.id,
      title: reminder.title,
      body: reminder.body,
      data: { screen: reminder.screen },
      android: { channelId: CHANNEL, pressAction: { id: 'default' } },
    },
    { type: lib.timestamp, timestamp: reminder.at },
  );
}

/** Asks for the permission (Android 13+, iOS) and creates the Android channel. */
export const prepareReminders = () =>
  run(async lib => {
    await lib.api.requestPermission();
    await lib.api.createChannel({ id: CHANNEL, name: 'Reminders', importance: lib.high });
  });

/** Replaces the waiting appointment reminders with these. */
export const setAppointmentReminders = reminders =>
  run(async lib => {
    const ids = await lib.api.getTriggerNotificationIds();
    const old = ids.filter(id => id.startsWith(APPOINTMENT_PREFIX));
    if (old.length) await lib.api.cancelTriggerNotifications(old);
    for (const reminder of reminders) await schedule(lib, reminder);
  });

/** One reminder two hours after changes start waiting; removed once they are all sent. */
export const setUnsyncedReminder = count =>
  run(async lib => {
    if (!count) {
      await lib.api.cancelNotification(UNSYNCED_ID);
      return;
    }
    // Left alone when already set, so later changes do not keep pushing it away.
    const ids = await lib.api.getTriggerNotificationIds();
    if (ids.includes(UNSYNCED_ID)) return;
    await schedule(lib, {
      id: UNSYNCED_ID,
      at: Date.now() + UNSYNCED_AFTER_MS,
      title: 'Changes not uploaded',
      body: 'Some changes are still on this phone. Open the app to upload them.',
      screen: 'SyncStatus',
    });
  });

/** Shows one notification now (a server alert that arrived with the app open). */
export const showNotification = ({ id, title, body, screen }) =>
  run(lib =>
    lib.api.displayNotification({
      id,
      title,
      body,
      data: { screen },
      android: { channelId: CHANNEL, pressAction: { id: 'default' } },
    }),
  );

export const clearReminders = () => run(lib => lib.api.cancelAllNotifications());

const screenOf = notification => {
  const screen = notification && notification.data && notification.data.screen;
  return REMINDER_SCREENS.includes(screen) ? screen : null;
};

/** Registered once at start-up: keeps a tap made while the app was in the background. */
export function registerReminderTaps() {
  const lib = getKit();
  if (!lib) return;
  lib.api.onBackgroundEvent(async ({ type, detail }) => {
    if (type === lib.press) tapped = screenOf(detail.notification) || tapped;
  });
}

/** Calls `open(screen)` for a tapped reminder. Returns `{check, stop}`; `check` reads a waiting tap. */
export function watchReminderTaps(open) {
  const lib = getKit();
  if (!lib) return { check: () => {}, stop: () => {} };
  const stop = lib.api.onForegroundEvent(({ type, detail }) => {
    const screen = type === lib.press && screenOf(detail.notification);
    if (screen) open(screen);
  });
  const check = () => {
    if (tapped) {
      open(tapped);
      tapped = null;
    }
  };
  // The app was closed and the tap started it.
  lib.api
    .getInitialNotification()
    .then(first => {
      const screen = first && screenOf(first.notification);
      if (screen) open(screen);
    })
    .catch(() => {});
  check();
  return { check, stop };
}
