import React, { useState } from 'react';
import { View } from 'react-native';
import { Plus, Syringe, ShieldCheck } from 'lucide-react-native';
import WizardShell from '../components/WizardShell';
import OptionGroup from '../components/OptionGroup';
import { YES_GOOD } from '../utils/severity';
import FilterChip from '../components/FilterChip';
import PrimaryButton from '../components/PrimaryButton';
import { Panel, YES_NO, bindText, bindOption } from './preop/shared';
import { goPrev, goNext } from '../navigation/flow';
import SpinalSection from './regional/SpinalSection';
import EpiduralSection from './regional/EpiduralSection';
import NerveBlockSection from './regional/NerveBlockSection';

// Fields follow the old admin panel's Regional Anesthesia page (RA_* keys).
const TYPES = ['Spinal Anesthesia', 'Epidural Anesthesia', 'Nerve Blocks'];
const NEXT_PLANS = ['General Anesthesia', 'Regional Anesthesia', 'Other'];

export default function RegionalAnesthesiaScreen({ navigation, route }) {
  const [blocks, setBlocks] = useState([{}]);
  const [active, setActive] = useState(0);

  const data = blocks[active] || {};
  const set = (key, value) =>
    setBlocks(prev =>
      prev.map((block, i) =>
        i === active ? { ...block, [key]: value } : block,
      ),
    );
  const t = bindText(data, set);
  const o = bindOption(data, set);

  const addBlock = () => {
    setBlocks(prev => [...prev, {}]);
    setActive(blocks.length);
  };

  // "If No, then plan of anesthesia" sends the user on, or starts another regional block.
  const choosePlan = plan => {
    set('RA_RecursivePlan', plan);
    if (plan === 'General Anesthesia') {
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
            selected={index === active}
            onPress={() => setActive(index)}
          />
        ))}
        <PrimaryButton
          title="Add"
          variant="ghost"
          size="sm"
          icon={Plus}
          onPress={addBlock}
        />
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
