import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import { EmptyState } from '../src/components/SectionCard';
import ConfirmDialog from '../src/components/ConfirmDialog';
import LoadingOverlay from '../src/components/LoadingOverlay';

const render = element => {
  let tree;
  act(() => {
    tree = ReactTestRenderer.create(<ThemeProvider>{element}</ThemeProvider>);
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
  test('shows its message and a busy loader while visible', () => {
    const tree = render(<LoadingOverlay visible message="Signing in..." />);
    expect(texts(tree)).toContain('Signing in...');
    const loader = tree.root.find(
      node => node.props.accessibilityRole === 'progressbar',
    );
    expect(loader.props.accessibilityState.busy).toBe(true);
    act(() => tree.unmount());
  });

  test('renders nothing while hidden', () => {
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
