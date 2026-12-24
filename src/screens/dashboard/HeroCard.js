import React from 'react';
import { Activity } from 'lucide-react-native';
import HeroBanner from '../../components/ui/HeroBanner';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../context/SyncContext';
import { firstNameOf, fullNameOf } from '../../utils/names';

const getGreeting = date => {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const formatHeaderDate = date =>
  date
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase();

/** Greeting banner at the top of the Dashboard. */
export default function HeroCard({ now, openCount }) {
  const { profile } = useAuth();
  // Offline (by choice or with no connection) the numbers come from the phone's copy, not live.
  const { online } = useSync();
  // First name only, so a long name never wraps the greeting over several lines. Until the doctor's
  // record arrives the greeting has no name (the login name, e.g. "Admin", flashed there before).
  const USER_NAME = firstNameOf(fullNameOf(profile));
  return (
    <HeroBanner
      badge={`${online ? 'LIVE PRACTICE OVERVIEW' : 'OFFLINE OVERVIEW'} • ${formatHeaderDate(now)}`}
      badgeTone={online ? 'closed' : 'warning'}
      title={USER_NAME ? `${getGreeting(now)}, ${USER_NAME}.` : `${getGreeting(now)}.`}
      subtitle="Your care team is ready. Here is today's anesthesia overview."
      icon={Activity}
      tag={openCount == null ? '– open' : `${String(openCount).padStart(2, '0')} open`}
    />
  );
}
