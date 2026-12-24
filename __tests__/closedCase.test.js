import React from 'react';
import { TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/context/ThemeContext';
import { ReadOnlyContext } from '../src/components/form/ReadOnlyContext';
import ThemedInput from '../src/components/form/ThemedInput';
import TimeField from '../src/components/form/TimeField';
import OptionGroup from '../src/components/form/OptionGroup';
import ChipGroup from '../src/components/form/ChipGroup';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const render = (element, closed) => {
  let tree;
  act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={metrics}>
        <ThemeProvider restore={false}>
          <ReadOnlyContext.Provider value={closed}>{element}</ReadOnlyContext.Provider>
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  return tree;
};

const texts = tree =>
  tree.root
    .findAll(node => typeof node.type === 'string' && node.type === 'Text')
    .map(node => node.props.children)
    .flat();

const opacities = tree =>
  tree.root
    .findAllByType(TouchableOpacity)
    .map(node => StyleSheet.flatten(node.props.style).opacity);

describe('fields in a closed case', () => {
  test('an empty box shows a dash and a long value can wrap', () => {
    const closed = render(<ThemedInput compact label="Atropine" placeholder="mg" />, true);
    const input = closed.root.findByType(TextInput);
    expect(input.props.placeholder).toBe('–');
    expect(input.props.multiline).toBe(true);
    const open = render(<ThemedInput compact label="Atropine" placeholder="mg" />, false);
    expect(open.root.findByType(TextInput).props.placeholder).toBe('mg');
  });

  test('an empty time never looks like a recorded time', () => {
    const field = <TimeField compact label="OT In Time" value="" onChange={() => {}} />;
    expect(texts(render(field, true))).toContain('–');
    const open = texts(render(field, false));
    expect(open).toContain('Select time');
    expect(open).not.toContain('09:00 AM');
  });

  test('choices that were not picked are faded', () => {
    const group = <OptionGroup options={['Yes', 'No']} value="No" onChange={() => {}} />;
    expect(opacities(render(group, true))).toEqual([0.45, 1]);
    expect(opacities(render(group, false))).toEqual([1, 1]);
    const chips = <ChipGroup options={['Awake', 'Difficult']} selected={['Awake']} onToggle={() => {}} />;
    expect(opacities(render(chips, true))).toEqual([1, 0.45]);
  });
});
