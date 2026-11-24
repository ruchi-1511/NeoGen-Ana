import React, { useEffect } from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import TodoCard from '../src/screens/dashboard/TodoCard';

jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return { useFocusEffect: cb => R.useEffect(cb, [cb]) };
});
jest.mock('../src/api/endpoints', () => ({
  getPatients: jest.fn(),
  getAppointments: jest.fn(),
  getTodos: jest.fn(),
  getCreditHistory: jest.fn(),
}));

const endpoints = require('../src/api/endpoints');
const useDashboardData = require('../src/hooks/useDashboardData').default;

const flush = () => act(async () => { await Promise.resolve(); });

describe('useDashboardData', () => {
  const mount = () => {
    const seen = { current: null };
    const Probe = () => {
      const data = useDashboardData();
      useEffect(() => {
        seen.current = data;
      });
      return null;
    };
    act(() => {
      renderer.create(<Probe />);
    });
    return seen;
  };

  beforeEach(() => {
    endpoints.getPatients.mockResolvedValue([
      { ID: 'P1', PP_Name: 'Asha', PP_Age: '30', PP_Sex: 'Female' },
    ]);
    endpoints.getAppointments.mockResolvedValue([
      { ID: 'A1', patientName: 'Ravi', date: '2999-01-01', from: '09:00', to: '1', status: 'Open' },
    ]);
    endpoints.getTodos.mockResolvedValue([{ id: 1, taskText: 'Call lab', completed: false }]);
    endpoints.getCreditHistory.mockResolvedValue([{ credits: 10, type: 'Added' }]);
  });

  test('a failed call keeps that card\'s earlier list and names the card in the error', async () => {
    const seen = mount();
    await flush();
    await flush();
    expect(seen.current.appointments).toHaveLength(1);
    expect(seen.current.todos).toEqual([{ id: '1', text: 'Call lab', done: false }]);
    expect(seen.current.error).toBe('');

    endpoints.getAppointments.mockRejectedValue(new Error('The server took too long to respond.'));
    await act(async () => {
      await seen.current.reload();
    });
    await flush();
    expect(seen.current.appointments).toHaveLength(1);
    expect(seen.current.procedures).toHaveLength(1);
    expect(seen.current.error).toBe(
      'Could not refresh appointments. The server took too long to respond.',
    );
  });
});

describe('TodoCard', () => {
  const textOf = tree =>
    tree.root
      .findAll(n => n.type === 'Text')
      .map(n => n.props.children)
      .flat(3)
      .filter(t => typeof t === 'string')
      .join('|');

  const render = todos => {
    let tree;
    const el = list => (
      <ThemeProvider restore={false}>
        <TodoCard scrollRef={{ current: null }} initialTodos={list} onAddTodo={jest.fn()} />
      </ThemeProvider>
    );
    act(() => {
      tree = renderer.create(el(todos));
    });
    return { tree, update: list => act(() => tree.update(el(list))) };
  };

  test('an item with no text is not shown', () => {
    const { tree } = render([
      { id: '1', text: '', done: false },
      { id: '2', text: 'Check list', done: false },
    ]);
    expect(textOf(tree)).toContain('Check list');
    const rows = tree.root.findAll(
      n => typeof n.type === 'string' && n.props.accessibilityRole === 'checkbox',
    );
    expect(rows).toHaveLength(1);
  });

  test('a tick survives a refresh that brings a new list', () => {
    const first = [{ id: '2', text: 'Check list', done: false }];
    const { tree, update } = render(first);
    const box = () => tree.root.findByProps({ accessibilityRole: 'checkbox' });
    act(() => box().props.onPress());
    expect(box().props.accessibilityState.checked).toBe(true);
    update([{ id: '2', text: 'Check list', done: false }]);
    expect(box().props.accessibilityState.checked).toBe(true);
  });
});
