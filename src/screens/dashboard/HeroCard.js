import React from 'react';
import { Activity } from 'lucide-react-native';
import HeroBanner from '../../components/ui/HeroBanner';
import { useAuth } from '../../context/AuthContext';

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
  const { user } = useAuth();
  const USER_NAME = (user && user.userName) || 'Doctor';
  return (
    <HeroBanner
      badge={`LIVE PRACTICE OVERVIEW • ${formatHeaderDate(now)}`}
      title={`${getGreeting(now)}, ${USER_NAME}.`}
      subtitle="Your care team is ready. Here is today's anesthesia overview."
      icon={Activity}
      tag={`${String(openCount).padStart(2, '0')} open`}
    />
  );
}
