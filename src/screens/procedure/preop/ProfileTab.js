import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { bmiInfo } from '../../../utils/clinical';
import {
  User,
  CalendarDays,
  Weight,
  Ruler,
  Hash,
  Building2,
  BedDouble,
  Stethoscope,
  Scissors,
  ClipboardList,
  FileText,
  UserCheck,
} from 'lucide-react-native';
import ThemedInput from '../../../components/form/ThemedInput';
import DateField from '../../../components/form/DateField';
import OptionGroup from '../../../components/form/OptionGroup';
import { Row, bindText, bindOption, Panel } from '../common/formKit';

const AGE_UNITS = ['Years', 'Months', 'Days'];
// Largest sensible age for each unit.
export const AGE_MAX = { Years: 120, Months: 60, Days: 365 };
const GENDER = ['Male', 'Female'];

export default function ProfileTab({ data, set, errors = {} }) {
  const { colors } = useTheme();
  const bmi = bmiInfo(data.PP_Weight, data.PP_Height);
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <Panel title="Patient details" icon={User} tone="warning" large>
        <ThemedInput
          kind="name"
          label="Name *"
          plainLabel
          strongIcon
          iconTone="warning"
          marginBottom={10}
          leftIcon={User}
          placeholder="Patient name"
          error={errors.PP_Name}
          {...t('PP_Name')}
        />
        <ThemedInput
          kind="age"
          max={AGE_MAX[data.PP_Age_Unit] || 120}
          label="Age *"
          plainLabel
          strongIcon
          iconTone="info"
          marginBottom={10}
          leftIcon={CalendarDays}
          placeholder="Age"
          error={errors.PP_Age}
          {...t('PP_Age')}
        />
        <OptionGroup
          label="Age in *"
          options={AGE_UNITS}
          error={errors.PP_Age_Unit}
          {...o('PP_Age_Unit')}
        />
        <OptionGroup label="Gender *" options={GENDER} error={errors.PP_Sex}
          {...o('PP_Sex')}
        />
        <Row marginBottom={0}>
          <ThemedInput
            kind="weight"
            label="Weight (KG) *"
            plainLabel
            strongIcon
            iconTone="secondary"
            marginBottom={10}
            leftIcon={Weight}
            placeholder="Kg"
            error={errors.PP_Weight}
          {...t('PP_Weight')}
          />
          <ThemedInput
            kind="height"
            label="Height (CM) *"
            plainLabel
            strongIcon
            iconTone="warning"
            marginBottom={10}
            leftIcon={Ruler}
            placeholder="Cm"
            error={errors.PP_Height}
          {...t('PP_Height')}
          />
        </Row>
        {bmi ? (
          <Text
            style={{
              ...font(12, '600'),
              color: colors.textSecondary,
              marginBottom: 10,
            }}
          >
            BMI {bmi.value} ({bmi.label})
          </Text>
        ) : null}
        <ThemedInput
          kind="id"
          label="Patient ID No *"
          plainLabel
          strongIcon
          iconTone="closed"
          marginBottom={10}
          leftIcon={Hash}
          placeholder="Patient hospital ID (MRN)"
          error={errors.PP_Id_No}
          {...t('PP_Id_No')}
        />
        <Row marginBottom={0}>
          <ThemedInput
            label="Department"
            plainLabel
            strongIcon
            iconTone="warning"
            marginBottom={10}
            leftIcon={Building2}
            placeholder="Dept"
            {...t('PP_Dept')}
          />
          <ThemedInput
            label="Ward"
            plainLabel
            strongIcon
            iconTone="info"
            marginBottom={10}
            leftIcon={BedDouble}
            placeholder="Ward"
            {...t('PP_Ward')}
          />
        </Row>
      </Panel>

      <Panel title="Procedure details" icon={ClipboardList} tone="info" large>
        <ThemedInput
          kind="name"
          label="Anesthesiologist"
          plainLabel
          strongIcon
          iconTone="secondary"
          marginBottom={10}
          leftIcon={Stethoscope}
          placeholder="Dr. name"
          {...t('PP_Anesthesiologist')}
        />
        <ThemedInput
          kind="name"
          label="Surgeon"
          plainLabel
          strongIcon
          iconTone="warning"
          marginBottom={10}
          leftIcon={Scissors}
          placeholder="Dr. name"
          {...t('PP_Surgeon')}
        />
        <ThemedInput
          label="Diagnosis"
          plainLabel
          strongIcon
          iconTone="closed"
          marginBottom={10}
          leftIcon={ClipboardList}
          placeholder="Diagnosis"
          {...t('PP_Diagnosis')}
        />
        <ThemedInput
          label="Name of Procedure"
          plainLabel
          strongIcon
          iconTone="warning"
          marginBottom={10}
          leftIcon={FileText}
          placeholder="Procedure"
          {...t('PP_NameOfProcedure')}
        />
        <ThemedInput
          label="Name of Hospital"
          plainLabel
          strongIcon
          iconTone="info"
          marginBottom={10}
          leftIcon={Building2}
          placeholder="Hospital"
          {...t('PP_NameOfHospital')}
        />
        <ThemedInput
          kind="name"
          label="Pre-Op Assessment by"
          plainLabel
          strongIcon
          iconTone="secondary"
          marginBottom={10}
          leftIcon={UserCheck}
          placeholder="Dr. name"
          {...t('PP_pre_op_done_by')}
        />
        <DateField
          slash
          notFuture
          yearButtons
          label="Date of Pre-op Assessment *"
          plainLabel
          strongIcon
          iconTone="success"
          marginBottom={10}
          placeholder="DD/MM/YYYY"
          error={errors.PP_DateOfProcedure}
          value={data.PP_DateOfProcedure || ''}
          onChange={value => set('PP_DateOfProcedure', value)}
        />
      </Panel>
    </View>
  );
}
