import React, { useState } from 'react';
import { View } from 'react-native';
import { Plus, Syringe, ShieldCheck } from 'lucide-react-native';
import WizardShell from '../../../components/layout/WizardShell';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_GOOD } from '../../../utils/severity';
import FilterChip from '../../../components/ui/FilterChip';
import PrimaryButton from '../../../components/ui/PrimaryButton';
import { Panel, YES_NO, bindText, bindOption } from '../common/formKit';
import { goPrev, goNext } from '../../../navigation/flow';
import { useCase } from '../../../context/CaseContext';
import { useToast } from '../../../context/ToastContext';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';
import SpinalSection from './SpinalSection';
import EpiduralSection from './EpiduralSection';
import NerveBlockSection from './NerveBlockSection';

// Fields follow the old admin panel's Regional Anesthesia page (RA_* keys).
const TYPES = ['Spinal Anesthesia', 'Epidural Anesthesia', 'Nerve Blocks'];
const NEXT_PLANS = ['General Anesthesia', 'Regional Anesthesia', 'Other'];

export default function RegionalAnesthesiaScreen({ navigation, route }) {
  // The record holds a list of blocks; the form shows one at a time.
  const { data: stage, set: setStage, save } = useStageForm({
    fromRecord,
    toPayload,
    initial: { blocks: [{}] },
  });
  const { savePatient, readOnly } = useCase();
  const toast = useToast();
  const [active, setActive] = useState(0);

  const blocks = stage.blocks && stage.blocks.length ? stage.blocks : [{}];
  const shown = Math.min(active, blocks.length - 1);
  const data = blocks[shown] || {};
  const set = (key, value) =>
    setStage(
      'blocks',
      blocks.map((block, i) =>
        i === shown ? { ...block, [key]: value } : block,
      ),
    );
  const t = bindText(data, set);
  const o = bindOption(data, set);

  const addBlock = () => {
    setStage('blocks', [...blocks, {}]);
    setActive(blocks.length);
  };

  // "If No, then plan of anesthesia" sends the user on, or starts another regional block.
  const choosePlan = async plan => {
    set('RA_RecursivePlan', plan);
    if (plan === 'General Anesthesia') {
      // Leaving the page: save what was entered first (the state has not updated yet).
      const updated = blocks.map((block, i) =>
        i === shown ? { ...block, RA_RecursivePlan: plan } : block,
      );
      try {
        await savePatient(toPayload({ blocks: updated }));
      } catch (e) {
        toast.error(e.message || 'Could not save. Please try again.');
        return;
      }
      navigation.navigate('GeneralAnesthesia', {
        from: undefined,
        prev: 'RegionalAnesthesia',
      });
    } else if (plan === 'Regional Anesthesia') {
      addBlock();
    }
  };

  const type = data.RA_Type;

  return (
    <WizardShell
      title="Regional Anesthesia"
      onPrevFromFirst={() =>
        goPrev(navigation, 'RegionalAnesthesia', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'RegionalAnesthesia')}
    >
      <View
        className="flex-row flex-wrap items-center"
        style={{ gap: 8, marginBottom: 14 }}
      >
        {blocks.map((_, index) => (
          <FilterChip
            soft
            key={index}
            label={`Block ${index + 1}`}
            selected={index === shown}
            onPress={() => setActive(index)}
          />
        ))}
        {readOnly ? null : (
          <PrimaryButton
            title="Add"
            variant="ghost"
            size="sm"
            icon={Plus}
            onPress={addBlock}
          />
        )}
      </View>

      <Panel
        title="Type of regional anesthesia"
        icon={Syringe}
        tone="secondary"
        large
      >
        <OptionGroup options={TYPES} marginBottom={0} {...o('RA_Type')} />
      </Panel>

      {type === 'Spinal Anesthesia' ? (
        <SpinalSection data={data} set={set} t={t} o={o} />
      ) : null}

      {type === 'Epidural Anesthesia' ? (
        <EpiduralSection data={data} set={set} t={t} o={o} />
      ) : null}

      {type === 'Nerve Blocks' ? (
        <NerveBlockSection data={data} set={set} t={t} o={o} />
      ) : null}

      {type ? (
        <View>
          <Panel title="Effect" icon={ShieldCheck} tone="closed" large>
            <OptionGroup
              label="Effect achieved"
              severity={YES_GOOD}
              options={YES_NO}
              marginBottom={data.RA_Effect === 'No' ? 12 : 0}
              {...o('RA_Effect')}
            />
            {data.RA_Effect === 'No' ? (
              <OptionGroup
                label="If No, then plan of anesthesia"
                options={NEXT_PLANS}
                value={data.RA_RecursivePlan || ''}
                onChange={choosePlan}
                marginBottom={0}
              />
            ) : null}
          </Panel>
        </View>
      ) : null}
    </WizardShell>
  );
}
