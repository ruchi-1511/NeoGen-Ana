import React from 'react';
import { View } from 'react-native';
import { Pill, Syringe, Activity, FlaskConical } from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import TimeField from '../../../components/form/TimeField';
import FormHeading from '../../../components/ui/FormHeading';
import { Row, Field } from '../common/formKit';
import { SelectField, RowList, DOSAGE_UNITS } from '../common/rowList';
import { missingName } from './apiMap';

const DRUG_NAMES = [
  'Adrenaline',
  'CaCl2/Calcium Gluconate',
  'Carboprost',
  'Cordarone',
  'Ditor',
  'Dobutamine',
  'Dopamine',
  'Heparin',
  'Human Actrapid',
  'Lasix',
  'Labatalol',
  'Mannitol',
  'Methargine',
  'NaHCO3',
  'Noradrenaline',
  'NSAID',
  'NTG',
  'Oxytocin',
  'Paracetamol',
  'Protamine',
  'SNP',
  'Steroid',
  'Tranxemic Acid',
];
const ANESTHESIA_DRUGS = [
  'Atracurium',
  'Cis Atracurium',
  'Dexmedetomidine',
  'Fentanyl',
  'Propofol',
  'Rocuronium',
  'Vecuronium',
];

const EMPTY_DOSE = { name: '', Dosage: '', unit: '', Frequency: '' };
const EMPTY_TIMED = { name: '', Dosage: '', unit: '', time: '' };

/** One drug row: name (typed or picked), dosage, unit pills, then frequency or time of giving. */
function DrugRow({ row, update, nameOptions, timed, check }) {
  const error = check && missingName(row) ? 'Name is required' : undefined;
  return (
    <View>
      <Row>
        {nameOptions ? (
          <SelectField
            label="Name"
            value={row.name}
            options={nameOptions}
            error={error}
            onChange={v => update('name', v)}
          />
        ) : (
          <Field
            label="Name"
            placeholder="Name"
            error={error}
            value={row.name}
            onChangeText={v => update('name', v)}
          />
        )}
      </Row>
      <Row>
        <Field
          kind="decimal"
          label="Dosage"
          placeholder="Dosage"
          value={row.Dosage}
          onChangeText={v => update('Dosage', v)}
        />
        {timed ? null : (
          <Field
            kind="frequency"
            label="Frequency"
            placeholder="e.g. 1-0-1"
            value={row.Frequency}
            onChangeText={v => update('Frequency', v)}
          />
        )}
      </Row>
      <OptionGroup
        label="Unit"
        options={DOSAGE_UNITS}
        value={row.unit}
        onChange={v => update('unit', v)}
        marginBottom={timed ? 12 : 0}
      />
      {timed ? (
        <TimeField
          compact
          label="Time"
          value={row.time}
          onChange={v => update('time', v)}
        />
      ) : null}
    </View>
  );
}

export default function DrugsTab({ data, set, check }) {
  const list = (key, empty) => (data[key]?.length ? data[key] : [empty]);

  return (
    <View>
      <FormHeading title="Intraoperative antibiotic" />
      <RowList
        title="Antibiotic"
        icon={Pill}
        tone="warning"
        items={list('antibiotic', EMPTY_DOSE)}
        onChange={rows => set('antibiotic', rows)}
        emptyRow={EMPTY_DOSE}
        renderRow={(row, update) => <DrugRow row={row} update={update} check={check} />}
      />

      <FormHeading title="Intraoperative medicines" />
      <RowList
        title="Medicine"
        icon={Syringe}
        tone="info"
        items={list('intraMeds', EMPTY_TIMED)}
        onChange={rows => set('intraMeds', rows)}
        emptyRow={EMPTY_TIMED}
        renderRow={(row, update) => (
          <DrugRow row={row} update={update} nameOptions={DRUG_NAMES} timed check={check} />
        )}
      />

      <FormHeading title="Anesthesia drugs entry" />
      <RowList
        title="Drug"
        icon={Activity}
        tone="secondary"
        items={list('aneDrugs', EMPTY_TIMED)}
        onChange={rows => set('aneDrugs', rows)}
        emptyRow={EMPTY_TIMED}
        renderRow={(row, update) => (
          <DrugRow
            row={row}
            update={update}
            nameOptions={ANESTHESIA_DRUGS}
            timed
            check={check}
          />
        )}
      />

      <FormHeading title="Other drugs" />
      <RowList
        title="Other drug"
        icon={FlaskConical}
        tone="closed"
        items={list('others', EMPTY_DOSE)}
        onChange={rows => set('others', rows)}
        emptyRow={EMPTY_DOSE}
        renderRow={(row, update) => <DrugRow row={row} update={update} check={check} />}
      />
    </View>
  );
}
