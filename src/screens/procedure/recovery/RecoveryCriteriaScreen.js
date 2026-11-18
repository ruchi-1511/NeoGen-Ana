import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors } from '../../../utils/toneColors';
import WizardShell from '../../../components/layout/WizardShell';
import StatusPill from '../../../components/ui/StatusPill';
import { goPrev, goNext } from '../../../navigation/flow';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload, answeredCount, assessedTotal } from './apiMap';
import CriteriaCard from './CriteriaCard';
import { CRITERIA, MAX_SCORE } from './criteria';

export default function RecoveryCriteriaScreen({ navigation, route }) {
  const { colors } = useTheme();
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  // Nothing is chosen at first: a score is only recorded once every criterion has been assessed.
  const { data, set, save } = useStageForm({
    fromRecord,
    toPayload,
    initial: { scores: {} },
  });
  const scores = data.scores;

  const total = assessedTotal(scores); // null until all criteria are answered
  const answered = answeredCount(scores);
  const assessed = total !== null;
  const good = assessed && total === MAX_SCORE;
  const totalTone = toneColors(
    colors,
    !assessed ? 'info' : good ? 'success' : 'warning',
  );

  return (
    <WizardShell
      title="Recovery Criteria"
      onPrevFromFirst={() =>
        goPrev(navigation, 'RecoveryCriteria', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'RecoveryCriteria')}
      finishLabel="Next"
    >
      <View
        className="flex-row items-center justify-between"
        style={{
          marginBottom: 14,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: totalTone.border,
          backgroundColor: totalTone.bg,
        }}
      >
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={{ ...font(12, '700'), color: colors.textSecondary }}>
            Total score
          </Text>
          {/* Same height as a real score, so the box does not jump. Until all are chosen the dash is
              a drawn bar centred on the "/ 14" (a "–" character sits higher than the smaller text). */}
          {assessed ? (
            <Text
              style={{ ...font(24, '700'), lineHeight: 30, color: totalTone.color }}
            >
              {total}
              <Text style={{ ...font(14, '600'), color: colors.textSecondary }}>
                {' '}
                / {MAX_SCORE}
              </Text>
            </Text>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 30 }}>
              <View
                style={{
                  width: 14,
                  height: 3,
                  borderRadius: 2,
                  backgroundColor: colors.textMuted,
                }}
              />
              <Text
                style={{
                  ...font(14, '600'),
                  color: colors.textSecondary,
                  marginLeft: 8,
                }}
              >
                / {MAX_SCORE}
              </Text>
            </View>
          )}
          {assessed ? null : (
            <Text
              style={{ ...font(12, '500'), color: colors.textSecondary, marginTop: 2 }}
            >
              Shown once all {CRITERIA.length} are chosen
            </Text>
          )}
        </View>
        <StatusPill
          label={
            !assessed
              ? `${answered} of ${CRITERIA.length} chosen`
              : good
              ? 'Good recovery'
              : 'Needs review'
          }
          tone={!assessed ? 'info' : good ? 'success' : 'warning'}
          dot
          bordered
        />
      </View>

      {CRITERIA.map((criterion, index) => (
        <CriteriaCard
          key={criterion.field}
          index={index}
          criterion={criterion}
          value={scores[criterion.field]}
          onChange={val =>
            set('scores', { ...scores, [criterion.field]: val })
          }
        />
      ))}
    </WizardShell>
  );
}
