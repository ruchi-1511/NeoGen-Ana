import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import { EmptyState } from '../src/components/ui/SectionCard';
import ConfirmDialog from '../src/components/feedback/ConfirmDialog';
import LoadingOverlay from '../src/components/feedback/LoadingOverlay';
import SignaturePad from '../src/components/ui/SignaturePad';
import ThemedInput from '../src/components/form/ThemedInput';
import OptionGroup from '../src/components/form/OptionGroup';

const render = element => {
  let tree;
  act(() => {
    tree = ReactTestRenderer.create(<ThemeProvider restore={false}>{element}</ThemeProvider>);
  });
  return tree;
};

const texts = tree =>
  tree.root
    .findAll(node => typeof node.type === 'string' && node.type === 'Text')
    .map(node => node.props.children)
    .flat();

describe('EmptyState', () => {
  test('shows its message', () => {
    const tree = render(<EmptyState message="Nothing to do" />);
    expect(texts(tree)).toContain('Nothing to do');
  });
});

describe('LoadingOverlay', () => {
  test('shows a busy loader with no text at once', () => {
    const tree = render(<LoadingOverlay visible message="Signing in" />);
    expect(texts(tree)).not.toContain('Signing in');
    const loader = tree.root.find(
      node => node.props.accessibilityRole === 'progressbar',
    );
    expect(loader.props.accessibilityState.busy).toBe(true);
    act(() => tree.unmount());
  });

  test('stays a short while after it ends, then goes', () => {
    jest.useFakeTimers();
    const tree = render(<LoadingOverlay visible message="Saving" />);
    act(() => {
      tree.update(
        <ThemeProvider restore={false}>
          <LoadingOverlay visible={false} message="Saving" />
        </ThemeProvider>,
      );
    });
    const loaders = () =>
      tree.root.findAll(node => node.props.accessibilityRole === 'progressbar');
    expect(loaders().length).toBeGreaterThan(0);
    act(() => {
      jest.advanceTimersByTime(600);
    });
    jest.useRealTimers();
    expect(loaders()).toHaveLength(0);
    act(() => tree.unmount());
  });

  test('renders nothing while hidden', () => {
    jest.useRealTimers();
    const tree = render(<LoadingOverlay visible={false} message="Hidden" />);
    expect(texts(tree)).not.toContain('Hidden');
    act(() => tree.unmount());
  });
});

describe('ConfirmDialog', () => {
  const props = {
    visible: true,
    title: 'Delete appointment?',
    message: 'This cannot be undone.',
    confirmLabel: 'Delete',
  };

  test('shows the title, message and both buttons', () => {
    const tree = render(
      <ConfirmDialog {...props} onConfirm={() => {}} onCancel={() => {}} />,
    );
    const all = texts(tree);
    expect(all).toContain('Delete appointment?');
    expect(all).toContain('This cannot be undone.');
    expect(all).toContain('Delete');
    expect(all).toContain('Cancel');
  });

  test('Cancel and confirm call their handlers', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const tree = render(
      <ConfirmDialog {...props} onConfirm={onConfirm} onCancel={onCancel} />,
    );
    const button = label =>
      tree.root.find(
        node =>
          node.props.accessibilityLabel === label &&
          typeof node.props.onPress === 'function',
      );
    act(() => button('Cancel').props.onPress());
    act(() => button('Delete').props.onPress());
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});


describe('SignaturePad', () => {
  test('shows a saved picture (a signature from the old panel) when given an image', () => {
    const uri = 'data:image/png;base64,iVBORw0KGgo=';
    const tree = render(<SignaturePad readOnly imageUri={uri} />);
    const images = tree.root.findAll(node => node.props && node.props.source && node.props.source.uri === uri);
    expect(images.length).toBeGreaterThan(0);
  });

  test('a touch cancelled by the system ends the stroke, so no dot stays stuck', () => {
    const { PanResponder } = require('react-native');
    let config;
    const create = jest.spyOn(PanResponder, 'create').mockImplementation(c => {
      config = c;
      return { panHandlers: {} };
    });
    const onChange = jest.fn();
    const tree = render(<SignaturePad onChange={onChange} />);
    const event = { nativeEvent: { locationX: 10, locationY: 20 } };
    act(() => config.onPanResponderGrant(event));
    act(() => config.onPanResponderMove({ nativeEvent: { locationX: 30, locationY: 40 } }));
    act(() => config.onPanResponderTerminate());
    expect(onChange).toHaveBeenCalledWith([[{ x: 10, y: 20 }, { x: 30, y: 40 }]]);
    // nothing is drawn any more once the parent clears the strokes
    const circles = tree.root.findAll(node => node.props && node.props.r === 1.2);
    expect(circles.length).toBe(0);
    create.mockRestore();
  });

  test('shows no picture for strokes only', () => {
    const tree = render(<SignaturePad readOnly strokes={[[{ x: 1, y: 1 }, { x: 5, y: 5 }]]} />);
    const images = tree.root.findAll(node => node.props && node.props.source && node.props.source.uri);
    expect(images.length).toBe(0);
  });
});

describe('values saved as numbers', () => {
  test('an input shows a number (age 32) as text', () => {
    const tree = render(<ThemedInput label="Age" value={32} onChangeText={() => {}} />);
    const input = tree.root.find(node => node.type === 'TextInput');
    expect(input.props.value).toBe('32');
  });
  test('an option pill is selected when the record holds the number', () => {
    const tree = render(<OptionGroup label="Score" options={['0', '1', '2']} value={2} onChange={() => {}} />);
    const selected = tree.root
      .findAll(node => node.props.accessibilityState && node.props.accessibilityState.selected)
      .filter(node => typeof node.type !== 'string');
    expect(selected.length).toBeGreaterThan(0);
  });
});
