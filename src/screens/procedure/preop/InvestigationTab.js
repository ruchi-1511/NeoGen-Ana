import React, { useEffect } from 'react';
import { agRatio } from '../../../utils/clinical';
import { View } from 'react-native';
import {
  Activity,
  Atom,
  Droplets,
  FileText,
  FlaskConical,
  ScanLine,
  TestTube,
  Zap,
} from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import { NORMAL_ABNORMAL as NORMAL_ABNORMAL_RULE } from '../../../utils/severity';
import { Row, Field, NoteField, bindText, bindOption, Panel } from '../common/formKit';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const NORMAL_ABNORMAL = [
  { value: 'Normal', label: 'Normal' },
  { value: 'AbNormal', label: 'Abnormal' },
];

// Scans and tests that take a free-text note.
const REPORT_FIELDS = [
  ['Echocardiography', 'AS_Echocardiography'],
  ['CT Scan', 'AS_CT_Scan'],
  ['Coronary Angiography', 'AS_Coronary_Angiography'],
  ['MRI Scan', 'AS_MRI_Scan'],
  ['ABG', 'AS_ABG'],
  ['Doppler Study', 'AS_Doppler_Study'],
  ['TMT', 'AS_TMT'],
  ['Other', 'AS_Other'],
];

// Upper limits for the lab values (impossible values and typos only).
const LAB_MAX = {
  AS_HB: 25,
  AS_Tc: 200000,
  AS_Platelet_Count: 50,
  AS_INR: 15,
  AS_PT_C: 200,
  AS_PT_T: 200,
  AS_APTT_C: 300,
  AS_APTT_T: 300,
  AS_BT: 60,
  AS_CT: 60,
  AS_Blood_Sugar: 2000,
  AS_Blood_Urea: 500,
  AS_Creatinine: 30,
  AS_hb1ac: 25,
  AS_SBTotal: 50,
  AS_SBDirect: 50,
  AS_SBIndirect: 50,
  AS_Albumin: 10,
  AS_Globulins: 10,
  AS_AGResio: 5,
  AS_SGPT: 5000,
  AS_SGOT: 5000,
  AS_Na_Plus: 200,
  AS_K: 15,
  AS_Cl: 150,
  AS_HCO3: 60,
};

export default function InvestigationTab({ data, set }) {
  const t = bindText(data, set);
  // A/G ratio follows Albumin and Globulin (it can still be edited by hand).
  useEffect(() => {
    const ratio = agRatio(data.AS_Albumin, data.AS_Globulins);
    if (ratio && ratio !== data.AS_AGResio) set('AS_AGResio', ratio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.AS_Albumin, data.AS_Globulins]);
  const o = bindOption(data, set);
  const num = key => ({ kind: 'decimal', max: LAB_MAX[key], ...t(key) });

  return (
    <View>
      <Panel title="Blood counts" icon={Droplets} tone="warning" large>
        <Row>
          <Field label="HB (gm%)" placeholder="0" {...num('AS_HB')} />
          <Field label="TC (cmm)" placeholder="0" {...num('AS_Tc')} />
        </Row>
        <Row>
          <Field
            label="Platelet Count (lakhs)"
            placeholder="0"
            {...num('AS_Platelet_Count')}
          />
          <Field label="INR" placeholder="0" {...num('AS_INR')} />
        </Row>
        <OptionGroup
          label="Blood Group"
          options={BLOOD_GROUPS}
          {...o('AS_Blood_Group')}
        />
      </Panel>

      <Panel title="Coagulation" icon={Activity} tone="info" large>
        <Row>
          <Field label="PT  C / sec" placeholder="0" {...num('AS_PT_C')} />
          <Field label="PT  T / sec" placeholder="0" {...num('AS_PT_T')} />
        </Row>
        <Row>
          <Field label="APTT  C / sec" placeholder="0" {...num('AS_APTT_C')} />
          <Field label="APTT  T / sec" placeholder="0" {...num('AS_APTT_T')} />
        </Row>
        <Row>
          <Field label="BT (/min)" placeholder="0" {...num('AS_BT')} />
          <Field label="CT (/min)" placeholder="0" {...num('AS_CT')} />
        </Row>
      </Panel>

      <Panel title="Biochemistry" icon={FlaskConical} tone="secondary" large>
        <Row>
          <Field
            label="Blood Sugar (mg%)"
            placeholder="0"
            {...num('AS_Blood_Sugar')}
          />
          <Field label="Blood Urea" placeholder="0" {...num('AS_Blood_Urea')} />
        </Row>
        <Row>
          <Field
            label="S. Creatinine (mg%)"
            placeholder="0"
            {...num('AS_Creatinine')}
          />
          <Field label="Hb1Ac" placeholder="0" {...num('AS_hb1ac')} />
        </Row>
        <Row>
          <Field
            label="Cardiac Enzymes"
            placeholder="Value"
            {...t('AS_Cardiac_Enzymes')}
          />
        </Row>
      </Panel>

      <Panel title="S. Bilirubin" icon={TestTube} tone="closed" large>
        <Row>
          <Field label="Total (mg%)" placeholder="0" {...num('AS_SBTotal')} />
          <Field label="Direct (mg%)" placeholder="0" {...num('AS_SBDirect')} />
        </Row>
        <Row>
          <Field label="Indirect" placeholder="0" {...num('AS_SBIndirect')} />
        </Row>
      </Panel>

      <Panel title="S. Proteins and enzymes" icon={Atom} tone="warning" large>
        <Row>
          <Field label="Albumin (gl%)" placeholder="0" {...num('AS_Albumin')} />
          <Field
            label="Globulin (mg%)"
            placeholder="0"
            {...num('AS_Globulins')}
          />
        </Row>
        <Row>
          <Field label="A/G Ratio" placeholder="0" {...num('AS_AGResio')} />
          <Field label="SGPT (u/l)" placeholder="0" {...num('AS_SGPT')} />
        </Row>
        <Row>
          <Field label="SGOT (u/l)" placeholder="0" {...num('AS_SGOT')} />
        </Row>
      </Panel>

      <Panel title="Electrolytes" icon={Zap} tone="info" large>
        <Row>
          <Field label="Na+ (mcq/l)" placeholder="0" {...num('AS_Na_Plus')} />
          <Field label="K+ (mcq/l)" placeholder="0" {...num('AS_K')} />
        </Row>
        <Row>
          <Field label="Cl- (mcq/l)" placeholder="0" {...num('AS_Cl')} />
          <Field label="HCO3- (mcq/l)" placeholder="0" {...num('AS_HCO3')} />
        </Row>
      </Panel>

      <Panel title="ECG and X-ray" icon={ScanLine} tone="secondary" large>
        <OptionGroup
          label="ECG"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('AS_ECG')}
          marginBottom={data.AS_ECG === 'AbNormal' ? 8 : 12}
        />
        {data.AS_ECG === 'AbNormal' ? (
          <Row>
            <Field label="ECG Notes" placeholder="Notes" {...t('PMH_ECG')} />
          </Row>
        ) : null}
        <OptionGroup
          label="X Ray Chest"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('AS_X_Ray_Chest')}
          marginBottom={data.AS_X_Ray_Chest === 'AbNormal' ? 8 : 12}
        />
        {data.AS_X_Ray_Chest === 'AbNormal' ? (
          <Row>
            <Field label="X Ray Notes" placeholder="Notes" {...t('PMH_XRAY')} />
          </Row>
        ) : null}
      </Panel>

      <Panel
        title="Scans and other tests"
        note="Optional"
        icon={FileText}
        tone="closed"
        large
      >
        {REPORT_FIELDS.map(([label, key]) => (
          <Row key={key}>
            <NoteField
              label={label}
              placeholder={`${label} findings`}
              {...t(key)}
            />
          </Row>
        ))}
      </Panel>
    </View>
  );
}
