import { toDateKey } from '../../components/CalendarPicker';
import { STATUS_OPTIONS } from '../../components/AppointmentFormModal';

// Sample data. Dates are relative to today so the calendar always has something to show.
export const dayKey = offset => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return toDateKey(d);
};

// Fields and statuses follow the old admin panel: Active / Close / Cancel.
export const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-101',
    hospitalName: 'Suriya Hospital',
    patientName: 'Rahul Verma',
    title: 'Arthroscopic ACL Reconstruction',
    associatedDoctor: 'Dr. H. Patel',
    date: dayKey(0),
    from: '10:30 AM',
    to: '12:00 PM',
    status: 'Active',
  },
  {
    id: 'APT-102',
    hospitalName: 'Main OT Complex',
    patientName: 'Anita Desai',
    title: 'Emergency Laparoscopic Appendectomy',
    associatedDoctor: 'Dr. R. Joshi',
    date: dayKey(0),
    from: '01:15 PM',
    to: '02:30 PM',
    status: 'Active',
  },
  {
    id: 'APT-103',
    hospitalName: 'Suriya Hospital',
    patientName: 'Kavita Sharma',
    title: 'Laparoscopic Cholecystectomy',
    associatedDoctor: 'Dr. S. Mehta',
    date: dayKey(0),
    from: '08:30 AM',
    to: '10:00 AM',
    status: 'Close',
  },
  {
    id: 'APT-104',
    hospitalName: 'Apollo Specialty',
    patientName: 'Vikram Singhania',
    title: 'Coronary Artery Bypass Graft (CABG)',
    associatedDoctor: 'Dr. V. Shah',
    date: dayKey(1),
    from: '04:00 PM',
    to: '07:00 PM',
    status: 'Active',
  },
  {
    id: 'APT-105',
    hospitalName: 'Main OT Complex',
    patientName: 'Priya Sundaram',
    title: 'Total Thyroidectomy',
    associatedDoctor: 'Dr. S. Mehta',
    date: dayKey(3),
    from: '09:00 AM',
    to: '11:30 AM',
    status: 'Active',
  },
  {
    id: 'APT-106',
    hospitalName: 'Suriya Hospital',
    patientName: 'Mohammed Al-Harbi',
    title: 'Total Hip Arthroplasty (Right)',
    associatedDoctor: 'Dr. H. Patel',
    date: dayKey(-1),
    from: '02:00 PM',
    to: '04:30 PM',
    status: 'Cancel',
  },
];

export const STATUS_FILTERS = ['All', ...STATUS_OPTIONS];
export const STATUS_TONE = {
  Active: 'info',
  Close: 'success',
  Cancel: 'error',
};
