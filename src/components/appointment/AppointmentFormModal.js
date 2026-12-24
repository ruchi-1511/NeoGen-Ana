import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import {
  X,
  User,
  Stethoscope,
  Building2,
  UserRound,
  Hash,
  Hourglass,
  Flag,
  CalendarPlus,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getUsers } from '../../api/endpoints';
import { font } from '../../utils/typography';
import ThemedInput from '../form/ThemedInput';
import TimeField from '../form/TimeField';
import DateField from '../form/DateField';
import SelectField from '../form/SelectField';
import { toDateKey } from '../form/CalendarPicker';
import FilterChip from '../ui/FilterChip';
import {
  AccentBar,
  SheetBackdrop,
  SheetDecor,
  useSheetBottom,
} from '../layout/SheetHeader';
import PrimaryButton from '../ui/PrimaryButton';
import { useConfirm } from '../feedback/ConfirmDialog';
import { MAX_HOURS, endTime, hoursBetween } from '../../utils/timeMath';
import KeyboardAvoider from '../layout/KeyboardAvoider';
import { fullNameOf } from '../../utils/names';

export const STATUS_OPTIONS = ['Active', 'Close', 'Cancel'];
/** What each status is called on screen (the stored values stay as above). */
export const STATUS_LABELS = { Active: 'Active', Close: 'Closed', Cancel: 'Cancelled' };

export const EMPTY_APPOINTMENT = {
  patientName: '',
  title: '',
  hospitalName: '',
  accountId: '',
  associatedDoctor: '',
  date: '',
  from: '09:00 AM',
  hours: '1',
  status: 'Active',
};

const withDefaults = initial => ({
  ...EMPTY_APPOINTMENT,
  ...initial,
  date: initial.date || toDateKey(new Date()),
  hours: initial.hours || hoursBetween(initial.from, initial.to),
});

/**
 * Bottom sheet to add or edit an appointment, shared by Appointment and Dashboard.
 * `initial` fills the form each time the sheet opens; `onSave` receives the trimmed details.
 */
export default function AppointmentFormModal({
  visible,
  editing = false,
  initial = EMPTY_APPOINTMENT,
  dateLabel,
  onClose,
  onSave,
}) {
  const { colors } = useTheme();
  const sheetBottom = useSheetBottom();
  const { user, displayName } = useAuth();
  // Like the old app: a signed-in Doctor can only book for themselves (field fixed, no list); any other
  // role (Admin...) picks from every user of the hospital, with no filter on role.
  const isDoctor = String((user && user.role) || '').toLowerCase() === 'doctor';
  const fixedDoctor = isDoctor ? displayName : '';
  const [form, setForm] = useState(() => withDefaults(initial));
  const [errors, setErrors] = useState({});
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    if (visible) {
      const base = withDefaults(initial);
      setForm({
        ...base,
        hospitalName:
          base.hospitalName || (user && user.hospital && user.hospital.name) || '',
      });
      setErrors({});
      if (isDoctor) return;
      getUsers()
        .then(users =>
          setDoctors(
            Array.from(
              new Set(users.map(u => fullNameOf(u) || u.userName).filter(Boolean)),
            ),
          ),
        )
        .catch(() => setDoctors([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Editing a field clears its message.
  const setField = key => value => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => (prev[key] ? { ...prev, [key]: '' } : prev));
  };

  const { confirm, dialog } = useConfirm();
  const toast = useToast();

  const handleSave = () => {
    const nextErrors = {};
    const patient = form.patientName.trim();
    if (!patient) nextErrors.patientName = 'Patient name is required';
    else if (patient.length < 2)
      nextErrors.patientName = 'Use at least 2 characters';
    if (!form.title.trim()) nextErrors.title = 'Procedure name is required';
    if (!form.hospitalName.trim())
      nextErrors.hospitalName = 'Hospital name is required';
    if (!form.date) nextErrors.date = 'Pick a date';
    if (!form.from) nextErrors.from = 'Pick a start time';
    const hours = Number(form.hours);
    if (!hours || hours < 1 || hours > MAX_HOURS)
      nextErrors.hours = `Approximate time is 1 to ${MAX_HOURS} hours`;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    const save = () =>
      onSave({
        hospitalName: form.hospitalName.trim(),
        patientName: form.patientName.trim(),
        title: form.title.trim(),
        accountId: form.accountId,
        associatedDoctor: (fixedDoctor || form.associatedDoctor).trim(),
        // Sent when booking, or when the doctor changes: on every edit it would notify again.
        ...(fixedDoctor && (!editing || initial.associatedDoctor !== fixedDoctor)
          ? { associatedUser: user.userName }
          : {}),
        date: form.date,
        from: form.from,
        hours: form.hours,
        to: endTime(form.from, form.hours),
        status: form.status,
      });

    // Closing or cancelling an existing appointment changes the schedule: ask first.
    if (editing && form.status !== 'Active' && form.status !== initial.status) {
      confirm({
        title: `Mark as ${form.status === 'Close' ? 'closed' : 'cancelled'}?`,
        message: 'The schedule and the counts will update.',
        confirmLabel: 'Yes, continue',
        tone: form.status === 'Cancel' ? 'danger' : 'primary',
        onConfirm: save,
      });
      return;
    }
    save();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoider
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'flex-end',
        }}
      >
        <SheetBackdrop onPress={onClose} />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingHorizontal: 24,
            paddingTop: 18,
            paddingBottom: sheetBottom,
            maxHeight: '92%',
          }}
        >
          <SheetDecor icon={CalendarPlus} right={70} />
          <View
            className="flex-row items-center justify-between"
            style={{ marginBottom: 16 }}
          >
            <View className="flex-1" style={{ paddingRight: 8 }}>
              <Text style={{ ...font(18, '700'), color: colors.textPrimary }}>
                {editing ? 'Edit Appointment' : 'New Appointment'}
              </Text>
              <AccentBar marginTop={6} marginBottom={6} />
              <Text style={{ ...font(12, '400'), color: colors.textSecondary }}>
                {dateLabel} •{' '}
                {editing
                  ? 'Update the appointment details'
                  : 'Schedule an OT appointment'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              className="items-center justify-center"
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <X size={16} color={colors.textSecondary} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <ThemedInput
              label="Patient Name *"
              kind="name"
              strongIcon
              iconTone="warning"
              uppercaseLabel
              leftIcon={User}
              value={form.patientName}
              onChangeText={setField('patientName')}
              placeholder="e.g. Meera Nair"
              error={errors.patientName}
            />
            <ThemedInput
              label="Procedure Name *"
              strongIcon
              iconTone="info"
              uppercaseLabel
              leftIcon={Stethoscope}
              value={form.title}
              onChangeText={setField('title')}
              placeholder="e.g. Inguinal Hernia Repair"
              error={errors.title}
            />
            <ThemedInput
              label="Hospital Name *"
              strongIcon
              iconTone="secondary"
              uppercaseLabel
              leftIcon={Building2}
              value={form.hospitalName}
              onChangeText={setField('hospitalName')}
              error={errors.hospitalName}
              placeholder="e.g. Suriya Hospital"
            />
            {isDoctor ? (
              <ThemedInput
                label="Doctor"
                strongIcon
                iconTone="closed"
                uppercaseLabel
                leftIcon={UserRound}
                value={fixedDoctor}
                editable={false}
              />
            ) : (
              <SelectField
                tall
                label="Doctor"
                strongIcon
                iconTone="closed"
                leftIcon={UserRound}
                value={form.associatedDoctor}
                options={
                  doctors.includes(form.associatedDoctor) ||
                  !form.associatedDoctor
                    ? doctors
                    : [form.associatedDoctor, ...doctors]
                }
                onChange={setField('associatedDoctor')}
                placeholder="Select doctor"
              />
            )}
            <ThemedInput
              label="Account ID"
              strongIcon
              iconTone="warning"
              uppercaseLabel
              leftIcon={Hash}
              value={form.accountId}
              editable={false}
            />
            <DateField
              label="Date *"
              notPast={!editing}
              strongIcon
              iconTone="info"
              value={form.date}
              onChange={setField('date')}
              error={errors.date}
            />
            <TimeField
              label="Start Time *"
              strongIcon
              iconTone="secondary"
              value={form.from}
              onChange={setField('from')}
              error={errors.from}
            />
            <ThemedInput
              label="Approx Hours *"
              kind="int"
              min={1}
              max={MAX_HOURS}
              strongIcon
              iconTone="closed"
              uppercaseLabel
              leftIcon={Hourglass}
              value={form.hours}
              onChangeText={setField('hours')}
              placeholder="1 to 10"
              error={errors.hours}
            />
            <ThemedInput
              label="To Time"
              strongIcon
              iconTone="warning"
              uppercaseLabel
              leftIcon={Flag}
              value={endTime(form.from, form.hours)}
              editable={false}
            />

            {editing ? (
              <>
                <Text
                  style={{
                    ...font(12, '700'),
                    color: colors.primaryDark,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    marginBottom: 6,
                  }}
                >
                  Status
                </Text>
                <View className="flex-row" style={{ gap: 6, marginBottom: 20 }}>
                  {STATUS_OPTIONS.map(status => (
                    <FilterChip
                      soft
                      key={status}
                      label={STATUS_LABELS[status]}
                      selected={form.status === status}
                      onPress={() => setField('status')(status)}
                    />
                  ))}
                </View>
              </>
            ) : (
              // A new appointment always starts Active (as in the old panel); the status can change on edit.
              <ThemedInput
                label="Status"
                strongIcon
                iconTone="info"
                uppercaseLabel
                leftIcon={Flag}
                value="Active"
                editable={false}
                marginBottom={20}
              />
            )}

            <PrimaryButton
              title={editing ? 'Save Changes' : 'Save Appointment'}
              variant="soft"
              size="md"
              onPress={handleSave}
            />
          </ScrollView>
        </View>
      </KeyboardAvoider>
      {dialog}
    </Modal>
  );
}
