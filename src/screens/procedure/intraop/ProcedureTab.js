import React from 'react';
import { View } from 'react-native';
import { Activity, Droplets, Syringe, Pipette } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import {
  Row,
  Field,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';

const INTRACATH_SIZES = ['14', '16', '18', '20', '22', '24'];
const RYLE_SIZES = ['8', '10', '12', '14', '16', '18', '20'];

// Lines that open a detail field when set to Yes.
const LINES = [
  {
    label: 'Arterial Line',
    key: 'POP_Arterial_Line',
    detail: 'Place',
    detailKey: 'POP_ArterialSl_Place',
    icon: Activity,
    tone: 'warning',
  },
  {
    label: 'Central Line',
    key: 'POP_Central_Line',
    detail: 'Place',
    detailKey: 'POP_Central_Place',
    icon: Droplets,
    tone: 'info',
  },
  {
    label: "Foley's Catheter",
    key: 'POP_FoleysCatheter',
    detail: 'Size',
    detailKey: 'POP_FoleysCatheter_Size',
    icon: Syringe,
    tone: 'secondary',
    numeric: true,
  },
];

export default function ProcedureTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <Panel title="Intracath" icon={Syringe} tone="warning" large>
        <OptionGroup
          label="Intracath (G)"
          options={INTRACATH_SIZES}
          {...o('POP_Intracath')}
        />
        <Row>
          <Field
            label="Intracath Notes"
            placeholder="Notes"
            {...t('POA_Intracath_Notes')}
          />
        </Row>
        <OptionGroup
          label="Intracath 2 (G)"
          options={INTRACATH_SIZES}
          {...o('POP_Intracath_2')}
        />
        <Row>
          <Field
            label="Intracath 2 Notes"
            placeholder="Notes"
            {...t('POA_Intracath_Notes_2')}
          />
        </Row>
      </Panel>

      <Panel title="Ryle's tube" icon={Pipette} tone="info" large>
        <OptionGroup
          label="Size"
          options={RYLE_SIZES}
          marginBottom={0}
          {...o('POP_Ryle_Tube')}
        />
      </Panel>

      <FormHeading title="Lines and catheters" />
      {LINES.map(({ label, key, detail, detailKey, icon, tone, numeric }) => (
        <Panel key={key} title={label} icon={icon} tone={tone}>
          <OptionGroup
            options={YES_NO}
            marginBottom={data[key] === 'Yes' ? 12 : 0}
            {...o(key)}
          />
          {data[key] === 'Yes' ? (
            <Row marginBottom={0}>
              <Field
                label={detail}
                placeholder={detail}
                kind={numeric ? 'int' : undefined}
                {...t(detailKey)}
              />
            </Row>
          ) : null}
        </Panel>
      ))}
    </View>
  );
}
