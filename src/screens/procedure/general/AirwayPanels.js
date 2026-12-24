import React from 'react';
import { View } from 'react-native';
import {
  BedDouble,
  Cable,
  Gauge,
  Stethoscope,
  Wind,
} from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import ChipGroup from '../../../components/form/ChipGroup';
import { Row, Field, Panel } from '../common/formKit';

// Fields follow the old admin panel's General Anesthesia page.
const AIRWAY_DEVICES = ['ETT', 'LMA/IGEL'];
const REFLEX_DRUGS = ['Lignocaine 10% Spray', 'Lignocaine (Xylocard) 2%'];
const AIRWAY_FLAGS = [
  'Rapid Seque',
  'Awake',
  'Difficult',
  'Attempt',
  'Oral Pack',
];
// The saved value keeps the old panel's spelling; only the text on screen is corrected.
const FLAG_LABELS = { 'Rapid Seque': 'Rapid Sequence' };
const POSITION_CHECKS = [
  'Eye Protected',
  'Pressure Point Checked',
  'Machine & Equipment Checked',
];
const VENTILATION = ['Spontaneous', 'Assisted', 'Controlled'];
const CIRCUITS = ['Bain', 'Circle Absorber', 'Jackson Rees'];

// Agents that open a value field when selected (percentage, or a rate for propofol).
const AGENTS = [
  { label: 'Sevoflurane', field: 'Sevoflurane %' },
  { label: 'Desflurane', field: 'Desflurane %' },
  { label: 'Isoflurane', field: 'Isoflurane %' },
  { label: 'Halothane', field: 'Halothane %' },
  { label: 'Propofol Infusion', field: 'Rate (ml/hr)' },
  { label: 'Other', field: 'Other' },
];

/** General anesthesia: airway, position, maintenance, ventilation and circuit. */
export default function AirwayPanels({ data, t, o, chips, toggle }) {
  const agents = data.GA_Agents || [];
  const flags = data.GA_Flags || [];
  return (
    <>
      <Panel
        title="Laryngoscopy reflex attenuation"
        icon={Stethoscope}
        tone="secondary"
        large
      >
        <View style={{ marginBottom: 12 }}>
          <ChipGroup options={REFLEX_DRUGS} {...chips('GA_ReflexDrugs')} />
        </View>
        <OptionGroup
          label="Airway device"
          options={AIRWAY_DEVICES}
          {...o('GA_Device')}
        />
        <Row>
          <Field
            kind="decimal"
            label="Size"
            placeholder="Size"
            {...t('GA_Size')}
          />
          <Field label="Kind" placeholder="Kind" {...t('GA_Kind')} />
        </Row>
        <Row>
          <Field
            kind="decimal"
            label="OT/NT (Cm)"
            placeholder="Cm"
            {...t('GA_Otnt')}
          />
          <Field label="Cuff" placeholder="Cuff" {...t('GA_Cuff')} />
        </Row>
        <View style={{ marginBottom: 12 }}>
          <ChipGroup options={AIRWAY_FLAGS} labels={FLAG_LABELS} severity={{ Difficult: 'bad' }} {...chips('GA_Flags')} />
        </View>
        <Row>
          <Field
            label="Oralpack Before"
            placeholder="Before"
            {...t('GA_OralPackBefore')}
          />
          {flags.includes('Oral Pack') ? (
            <Field
              label="Oralpack After"
              placeholder="After"
              {...t('GA_OralPackAfter')}
            />
          ) : null}
        </Row>
        <Row>
          <Field label="Note" placeholder="Note" {...t('GA_AirwayNote')} />
        </Row>
      </Panel>

      <Panel title="Position" icon={BedDouble} tone="closed" large>
        <Row>
          <Field
            label="Position"
            placeholder="Position"
            {...t('GA_Position')}
          />
        </Row>
        <View style={{ marginBottom: 12 }}>
          <ChipGroup
            severity="good"
            options={POSITION_CHECKS}
            {...chips('GA_PositionChecks')}
          />
        </View>
        <Row>
          <Field label="Note" placeholder="Note" {...t('GA_PositionNote')} />
        </Row>
      </Panel>

      <Panel
        title="Maintenance of anesthesia"
        icon={Gauge}
        tone="warning"
        large
      >
        <Row>
          <Field
            kind="decimal"
            label="O₂ ltr/min"
            placeholder="ltr"
            {...t('GA_O2')}
          />
          <Field
            kind="decimal"
            label="Air ltr/min"
            placeholder="ltr"
            {...t('GA_Air')}
          />
          <Field
            kind="decimal"
            label="N₂O ltr/min"
            placeholder="ltr"
            {...t('GA_N2O')}
          />
        </Row>
        <View style={{ marginBottom: 12 }}>
          <ChipGroup
            options={AGENTS.map(agent => agent.label)}
            selected={agents}
            onToggle={option => toggle('GA_Agents', option)}
          />
        </View>
        {AGENTS.filter(agent => agents.includes(agent.label)).map(agent => (
          <Row key={agent.label}>
            <Field
              label={agent.label}
              placeholder={agent.field}
              kind={agent.label === 'Other' ? undefined : 'decimal'}
              {...t(`GA_${agent.label}`)}
            />
          </Row>
        ))}
      </Panel>

      <Panel title="Ventilation" icon={Wind} tone="info" large>
        <OptionGroup options={VENTILATION} {...o('GA_Ventilation')} />
      </Panel>

      <Panel title="Circuit" icon={Cable} tone="secondary" large>
        <ChipGroup options={CIRCUITS} {...chips('GA_Circuit')} />
      </Panel>
    </>
  );
}
