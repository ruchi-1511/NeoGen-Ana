import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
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
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import ThemedInput from './ThemedInput';
import TimeField from './TimeField';
import DateField from './DateField';
import SelectField from './SelectField';
import { toDateKey } from './CalendarPicker';
import FilterChip from './FilterChip';
import { AccentBar, SheetBackdrop, useSheetBottom } from './SheetHeader';
import PrimaryButton from './PrimaryButton';
import { useConfirm } from './ConfirmDialog';
import { MAX_HOURS, endTime, hoursBetween } from '../utils/timeMath';

// Sample doctors until the list comes from the API.
export const DOCTORS = [
  'Dr. H. Patel',
  'Dr. S. Mehta',
  'Dr. R. Joshi',
  'Dr. V. Shah',
  'Dr. Suriya',
];

export const STATUS_OPTIONS = ['Active', 'Close', 'Cancel'];

export const EMPTY_APPOINTMENT = {
  patientName: '',
  title: '',
  hospitalName: 'Suriya Hospital',
  accountId: 'ACC-1001',
  associatedDoctor: 'Dr. H. Patel',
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
  const [form, setForm] = useState(() => withDefaults(initial));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (visible) {
      setForm(withDefaults(initial));
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const setField = key => value => setForm(prev => ({ ...prev, [key]: value }));

  const { confirm, dialog } = useConfirm();

  const handleSave = () => {
    const nextErrors = {};
    if (!form.patientName.trim())
      nextErrors.patientName = 'Patient name required';
    if (!form.title.trim()) nextErrors.title = 'Procedure name required';
    const hours = Number(form.hours);
    if (!hours || hours < 1 || hours > MAX_HOURS)
      nextErrors.hours = `Approximate time is 1 to ${MAX_HOURS} hours`;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const save = () =>
      onSave({
        hospitalName: form.hospitalName.trim(),
        patientName: form.patientName.trim(),
        title: form.title.trim(),
        accountId: form.accountId,
        associatedDoctor: form.associatedDoctor.trim(),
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
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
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
              label="Hospital Name"
              strongIcon
              iconTone="secondary"
              uppercaseLabel
              leftIcon={Building2}
              value={form.hospitalName}
              onChangeText={setField('hospitalName')}
              placeholder="e.g. Suriya Hospital"
            />
            <SelectField
              tall
              label="Doctor"
              strongIcon
              iconTone="closed"
              leftIcon={UserRound}
              value={form.associatedDoctor}
              options={
                DOCTORS.includes(form.associatedDoctor) ||
                !form.associatedDoctor
                  ? DOCTORS
                  : [form.associatedDoctor, ...DOCTORS]
              }
              onChange={setField('associatedDoctor')}
              placeholder="Select doctor"
            />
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
              strongIcon
              iconTone="info"
              value={form.date}
              onChange={setField('date')}
            />
            <TimeField
              label="Start Time *"
              strongIcon
              iconTone="secondary"
              value={form.from}
              onChange={setField('from')}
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
                      label={status}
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
      </KeyboardAvoidingView>
      {dialog}
    </Modal>
  );
}
