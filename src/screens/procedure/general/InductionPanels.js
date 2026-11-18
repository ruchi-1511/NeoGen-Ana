import React from 'react';
import { Syringe, Zap } from 'lucide-react-native';
import { Row, Field, Panel } from '../common/formKit';

/** General anesthesia: induction agents and muscle relaxant. */
export default function InductionPanels({ t }) {
  return (
    <>
      <Panel
        title="Induction agents"
        note="mg"
        icon={Syringe}
        tone="warning"
        large
      >
        <Row>
          <Field
            kind="decimal"
            label="Propofol"
            placeholder="mg"
            {...t('GA_Propofol')}
          />
          <Field
            kind="decimal"
            label="Thiopentone"
            placeholder="mg"
            {...t('GA_Thiopentone')}
          />
        </Row>
        <Row>
          <Field
            kind="decimal"
            label="Ketamine"
            placeholder="mg"
            {...t('GA_Ketamine')}
          />
          <Field
            kind="decimal"
            label="Etomidate"
            placeholder="mg"
            {...t('GA_Etomidate')}
          />
        </Row>
        <Row>
          <Field
            label="Other: name (mg)"
            placeholder="Name"
            {...t('GA_InductionOther')}
          />
        </Row>
      </Panel>

      <Panel title="Muscle relaxant" note="mg" icon={Zap} tone="info" large>
        <Row>
          <Field
            kind="decimal"
            label="Atracurium"
            placeholder="mg"
            {...t('GA_Atracurium')}
          />
          <Field
            kind="decimal"
            label="Rocuronium"
            placeholder="mg"
            {...t('GA_Rocuronium')}
          />
        </Row>
        <Row>
          <Field
            kind="decimal"
            label="Suxamethonium"
            placeholder="mg"
            {...t('GA_Suxamethonium')}
          />
          <Field
            kind="decimal"
            label="Vecuronium"
            placeholder="mg"
            {...t('GA_Vecuronium')}
          />
        </Row>
      </Panel>
    </>
  );
}
