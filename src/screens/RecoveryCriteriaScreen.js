import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import { radius } from '../utils/theme';
import { toneColors } from '../utils/toneColors';
import WizardShell from '../components/WizardShell';
import StatusPill from '../components/StatusPill';
import { goPrev, goNext } from '../navigation/flow';
import CriteriaCard from './recovery/CriteriaCard';
import { CRITERIA, MAX_SCORE } from './recovery/criteria';

export default function RecoveryCriteriaScreen({ navigation, route }) {
  const { colors } = useTheme();
  const [scores, setScores] = useState(() =>
    CRITERIA.reduce((acc, { field }) => ({ ...acc, [field]: '2' }), {}),
  );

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
            setScores(prev => ({ ...prev, [criterion.field]: val }))
          }
        />
      ))}
    </WizardShell>
  );
}
