import React from 'react';
import { View } from 'react-native';
import { Brain, HeartPulse, Utensils, Wind } from 'lucide-react-native';
import OptionGroup from '../../components/OptionGroup';
import { YES_BAD, NORMAL_ABNORMAL as NORMAL_ABNORMAL_RULE, CONSCIOUS } from '../../utils/severity';
import { Row, Field, YES_NO, bindText, bindOption, Panel } from './shared';

const NORMAL_ABNORMAL = ['Normal', 'Abnormal'];

// Respiratory findings: each is Yes/No with a note when Yes.
const RESPIRATORY_FINDINGS = [
  { label: 'Ronchi', key: 'RS_Ronchi', noteKey: 'RS_RonchiText' },
  { label: 'Creps', key: 'RS_Creps', noteKey: 'RS_CrepsText' },
  {
    label: 'Reduced Air Entry',
    key: 'RS_Reduced_Air_Entry',
    noteKey: 'RS_Reduced_AirEntryText',
  },
];

export default function SystemicExamTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <Panel
        title="Cardio vascular system"
        icon={HeartPulse}
        tone="warning"
        large
      >
        <OptionGroup label="CVS" severity={NORMAL_ABNORMAL_RULE} options={NORMAL_ABNORMAL} {...o('CVC_Cvs')} />
        <Row>
          <Field
            label="Heart Sounds"
            placeholder="Heart sounds"
            {...t('CVC_HeartSounds')}
          />
        </Row>
      </Panel>

      <Panel title="Respiratory system" icon={Wind} tone="info" large>
        <OptionGroup
          label="Respiratory System"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('RS_RespiratorySystem')}
        />
        {data.RS_RespiratorySystem === 'Normal' ? (
          <Row>
            <Field
              label="Bilateral Air Entry Equal"
              placeholder="Notes"
              {...t('RS_Biletral_Air_Entry_equal')}
            />
          </Row>
        ) : null}
        {data.RS_RespiratorySystem === 'Abnormal' ? (
          <View>
            <Row>
              <Field
                label="Abnormal"
                placeholder="Describe"
                {...t('RS_AbnormalText')}
              />
            </Row>
            {RESPIRATORY_FINDINGS.map(({ label, key, noteKey }) => (
              <View key={key}>
                <OptionGroup
                  label={label}
                  severity={YES_BAD}
                  options={YES_NO}
                  {...o(key)}
                  marginBottom={data[key] === 'Yes' ? 8 : 12}
                />
                {data[key] === 'Yes' ? (
                  <Row>
                    <Field
                      label={`${label} Notes`}
                      placeholder="Notes"
                      {...t(noteKey)}
                    />
                  </Row>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </Panel>

      <Panel title="GI system" icon={Utensils} tone="secondary" large>
        <OptionGroup
          label="Abdomen"
          severity={{ Soft: 'good', Rigid: 'bad', Tender: 'warn' }}
          options={['Soft', 'Rigid', 'Tender']}
          {...o('AS_Abdomen')}
        />
        <OptionGroup
          label="GI System"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('AS_GI_System')}
        />
        {data.AS_GI_System === 'Abnormal' ? (
          <Row>
            <Field
              label="Abnormal GI System"
              placeholder="Describe"
              {...t('AS_GI_AbnormalText')}
            />
          </Row>
        ) : null}
        <OptionGroup
          label="Liver Spleen"
          severity={{ 'Non-Palpable': 'good', Palpable: 'bad' }}
          options={['Palpable', 'Non-Palpable']}
          {...o('AS_Normal_Liver_Spleen')}
        />
        <OptionGroup
          label="Ascites"
          severity={YES_BAD}
          options={YES_NO}
          {...o('AS_Normal_Ascites')}
        />
      </Panel>

      <Panel title="Central nervous system" icon={Brain} tone="closed" large>
        <OptionGroup
          label="CNS"
          severity={CONSCIOUS}
          options={['Conscious Oriented', 'Drowsy', 'Unconscious']}
          {...o('CNS_Cns')}
        />
        <Row marginBottom={0}>
          <Field
            label="Weakness"
            placeholder="Weakness"
            {...t('CNS_Weakness')}
          />
          <Field label="Others" placeholder="Others" {...t('CNS_Others')} />
        </Row>
      </Panel>
    </View>
  );
}
