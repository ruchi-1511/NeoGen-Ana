import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import SafeAreaView from '../../../components/layout/SafeArea';
import { Printer, Lock, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import AppHeader from '../../../components/layout/AppHeader';
import StatusPill from '../../../components/ui/StatusPill';
import StatCard, { StatRow } from '../../../components/ui/StatCard';
import { useHardwareBack } from '../../../navigation/flow';
import ActionBar from '../../../components/layout/ActionBar';
import { toneColors } from '../../../utils/toneColors';
import { useConfirm } from '../../../components/feedback/ConfirmDialog';
import PreviewSection from './PreviewSection';
import { buildPreview } from './previewData';
import { animateNextLayout } from '../../../utils/motion';
import { buildPrintHtml } from './printHtml';
import { printReport } from '../../../utils/printReport';
import { useCase } from '../../../context/CaseContext';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import LoadingOverlay from '../../../components/feedback/LoadingOverlay';
import { SUCCESS_BURST_MS } from '../../../components/feedback/SuccessBurst';
import AppStatusBar from '../../../components/layout/AppStatusBar';

export default function PreviewScreen({ navigation }) {
  const { colors } = useTheme();
  const { confirm, dialog } = useConfirm();
  // Titles of the open sections; the first one starts open.
  const { record, patientId, loadPatient, savePatient } = useCase();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [closedDone, setClosedDone] = useState(false);
  // Always show the latest saved record (a case opened straight from the Dashboard loads it here).
  useEffect(() => {
    if (patientId) loadPatient().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);
  const { users } = useAuth();
  const preview = useMemo(() => buildPreview(record, { users }), [record, users]);
  const { PATIENT, HIGHLIGHTS, SECTIONS, closed, cancelled } = preview;
  // Opens the phone's print dialog (print, or Save as PDF) with the full report.
  const printCase = async () => {
    try {
      await printReport(
        buildPrintHtml(preview),
        `${PATIENT.name} anesthesia record`,
      );
    } catch (e) {
      toast.error(e.message || 'Could not open the print dialog.');
    }
  };
  const [openTitles, setOpenTitles] = useState([SECTIONS[0].title]);
  const allOpen = openTitles.length === SECTIONS.length;
  // One section opening or closing eases; Expand all / Collapse all (26 sections) stays instant.
  const toggle = title => {
    animateNextLayout();
    setOpenTitles(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title],
    );
  };
  // Closing finalises the record (read-only afterwards), then returns to the Dashboard.
  const closeCase = async () => {
    setClosedDone(false);
    setBusy(true);
    try {
      await savePatient({ procedureCompleted: true });
      // The loader card turns into a green check with a small burst, then the Dashboard opens.
      setClosedDone(true);
      await new Promise(resolve => setTimeout(resolve, SUCCESS_BURST_MS));
      toast.success('Case closed.');
      navigation.navigate('Dashboard');
    } catch (e) {
      toast.error(e.message || 'Could not close the case. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  useHardwareBack(() => {
    navigation.navigate('CommentAndClose');
    return true;
  });

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader
          title="Preview"
          subtitle={
            cancelled ? 'Cancelled case record' : closed ? 'Closed case record' : 'Review before closing'
          }
          decor="plus"
        />

        <ScrollView
          className="flex-1"
          style={{ backgroundColor: colors.surface }}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Patient summary */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 16,
              padding: 16,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <View className="flex-row items-center">
              <View
                className="items-center justify-center"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  marginRight: 12,
                  backgroundColor: colors.primary,
                }}
              >
                <Text
                  style={{ ...font(18, '700'), color: colors.textOnPrimary }}
                >
                  {PATIENT.initials}
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  style={{ ...font(17, '700'), color: colors.textPrimary }}
                >
                  {PATIENT.name}
                </Text>
                <Text
                  style={{
                    ...font(12.5, '500'),
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {PATIENT.meta}
                </Text>
              </View>
              <StatusPill
                label={cancelled ? 'Cancelled' : closed ? 'Closed' : 'Open'}
                tone={cancelled ? 'error' : closed ? 'success' : 'info'}
                dot
                bordered
              />
            </View>

            <View
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: colors.divider,
              }}
            >
              <Text
                style={{ ...font(12.5, '600'), color: colors.textSecondary }}
              >
                {PATIENT.place}
              </Text>
              <View className="flex-row" style={{ marginTop: 8, gap: 16 }}>
                <View>
                  <Text style={{ ...font(11, '600'), color: colors.textMuted }}>
                    Surgeon
                  </Text>
                  <Text style={{ ...font(13, '700'), color: colors.primary }}>
                    {PATIENT.surgeon}
                  </Text>
                </View>
                <View>
                  <Text style={{ ...font(11, '600'), color: colors.textMuted }}>
                    Anesthetist
                  </Text>
                  <Text
                    style={{ ...font(13, '700'), color: colors.textPrimary }}
                  >
                    {PATIENT.anesthetist}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Key figures */}
          <StatRow
            values={HIGHLIGHTS.map(item => item.value)}
            valueSize={13}
            style={{ marginHorizontal: 16, marginTop: 12 }}
          >
            {HIGHLIGHTS.map(item => (
              <StatCard
                key={item.label}
                value={item.value}
                label={item.label}
                icon={item.icon}
                tone={item.tone}
                valueSize={13}
              />
            ))}
          </StatRow>

          <View
            className="flex-row items-center justify-between"
            style={{ marginHorizontal: 16, marginTop: 16 }}
          >
            <Text style={{ ...font(13, '700'), color: colors.textSecondary }}>
              {SECTIONS.length} sections
            </Text>
            <TouchableOpacity
              onPress={() =>
                setOpenTitles(allOpen ? [] : SECTIONS.map(s => s.title))
              }
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={allOpen ? 'Collapse all' : 'Expand all'}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={{ ...font(13, '700'), color: colors.primaryDark }}>
                {allOpen ? 'Collapse all' : 'Expand all'}
              </Text>
            </TouchableOpacity>
          </View>

          {SECTIONS.map((section, index) => (
            <PreviewSection
              key={section.title}
              section={section}
              index={index}
              open={openTitles.includes(section.title)}
              onToggle={() => toggle(section.title)}
            />
          ))}
        </ScrollView>

        <ActionBar
          actions={[
            {
              label: 'Back',
              icon: ChevronLeft,
              color: colors.primary,
              onPress: () => navigation.navigate('CommentAndClose'),
            },
            {
              label: 'Print',
              icon: Printer,
              color: toneColors(colors, 'warning').color,
              onPress: printCase,
            },
            {
              label: closed ? 'Done' : 'Close',
              icon: Lock,
              color: toneColors(colors, 'closed').color,
              onPress: () =>
                closed
                  ? navigation.navigate('Dashboard')
                  : confirm({
                  title: 'Close this case?',
                  message:
                    'The record is finalised and cannot be edited afterwards.',
                  confirmLabel: 'Close case',
                  icon: 'lock',
                  tone: 'primary',
                  onConfirm: closeCase,
                }),
            },
          ]}
        />
        {dialog}
        <LoadingOverlay
          visible={busy}
          message={closedDone ? 'Case closed' : 'Closing case'}
          done={closedDone}
          doneLabel="Case closed"
        />
      </SafeAreaView>
    </View>
  );
}
