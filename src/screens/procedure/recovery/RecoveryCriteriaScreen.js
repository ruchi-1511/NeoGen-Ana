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
import { fromRecord, toPayload } from './apiMap';
import CriteriaCard from './CriteriaCard';
import { CRITERIA, MAX_SCORE } from './criteria';

export default function RecoveryCriteriaScreen({ navigation, route }) {
  const { colors } = useTheme();
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  // Every criterion starts at the best score (2), as in the old panel.
  const { data, set, save } = useStageForm({
    fromRecord,
    toPayload,
    initial: {
      scores: CRITERIA.reduce((acc, { field }) => ({ ...acc, [field]: '2' }), {}),
    },
  });
  const scores = data.scores;

  const total = CRITERIA.reduce(
    (sum, { field }) => sum + Number(scores[field]),
    0,
  );
  const good = total === MAX_SCORE;
  const totalTone = toneColors(colors, good ? 'success' : 'warning');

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
        <View>
          <Text style={{ ...font(12, '700'), color: colors.textSecondary }}>
            Total score
          </Text>
          <Text style={{ ...font(24, '700'), color: totalTone.color }}>
            {total}
            <Text style={{ ...font(14, '600'), color: colors.textSecondary }}>
              {' '}
              / {MAX_SCORE}
            </Text>
          </Text>
        </View>
        <StatusPill
          label={good ? 'Good recovery' : 'Needs review'}
          tone={good ? 'success' : 'warning'}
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
