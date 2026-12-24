import React from 'react';
import renderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '../src/context/ThemeContext';
import TodoCard from '../src/screens/dashboard/TodoCard';
import {
  todoKey,
  loadTodos,
  saveTodos,
  mergeImported,
  addItem,
  toggleItem,
  removeItem,
} from '../src/utils/todos';

jest.mock('../src/api/endpoints', () => ({ getTodos: jest.fn() }));
let mockUser = { userName: 'doc1' };
jest.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));

const endpoints = require('../src/api/endpoints');
const flush = () => act(async () => { await new Promise(r => setTimeout(r, 0)); });

beforeEach(async () => {
  await AsyncStorage.clear();
  endpoints.getTodos.mockReset();
  mockUser = { userName: 'doc1' };
});

describe('to-do list helpers', () => {
  test('add puts the new one on top; tick and delete change only that one', () => {
    let items = addItem([], 'Call lab', 1);
    items = addItem(items, 'Order blood', 2);
    expect(items.map(t => t.text)).toEqual(['Order blood', 'Call lab']);
    const [first, second] = items;
    items = toggleItem(items, second.id);
    expect(items[1].done).toBe(true);
    expect(items[0].done).toBe(false);
    items = removeItem(items, first.id);
    expect(items.map(t => t.text)).toEqual(['Call lab']);
  });

  test('server to-dos are added once, after the phone ones, without blanks or repeats', () => {
    const mine = addItem([], 'Call lab', 1);
    const merged = mergeImported(mine, [
      { id: '7', text: ' call LAB ', done: false },
      { id: '8', text: '', done: false },
      { id: '9', text: 'Check list', done: true },
    ]);
    expect(merged.map(t => [t.text, t.done])).toEqual([
      ['Call lab', false],
      ['Check list', true],
    ]);
  });

  test('stored per doctor; nothing stored reads as an empty list', async () => {
    await saveTodos(todoKey('doc1'), { items: addItem([], 'Call lab', 1), imported: true });
    expect((await loadTodos(todoKey('doc1'))).items).toHaveLength(1);
    expect(await loadTodos(todoKey('doc2'))).toEqual({ items: [], imported: false });
  });
});

describe('TodoCard', () => {
  const mount = () => {
    let tree;
    act(() => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <TodoCard scrollRef={{ current: null }} />
        </ThemeProvider>,
      );
    });
    return tree;
  };
  const boxes = tree =>
    tree.root.findAll(
      n => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function',
      { deep: false },
    );

  test('copies the server list once, then works from the phone only', async () => {
    endpoints.getTodos.mockResolvedValue([
      { id: 1, taskText: 'Call lab', completed: false },
      { id: 2, taskText: '', completed: false },
    ]);
    const tree = mount();
    await flush();
    await flush();
    expect(boxes(tree)).toHaveLength(1);
    act(() => boxes(tree)[0].props.onPress());
    await flush();
    act(() => tree.unmount());

    // Next time: the tick is still there and the server is not asked again.
    endpoints.getTodos.mockClear();
    const again = mount();
    await flush();
    await flush();
    expect(endpoints.getTodos).not.toHaveBeenCalled();
    expect(boxes(again)[0].props.accessibilityState.checked).toBe(true);
  });

  test('when the server cannot be read, the list still works and the copy is tried next time', async () => {
    endpoints.getTodos.mockRejectedValue(new Error('offline'));
    const tree = mount();
    await flush();
    await flush();
    const input = tree.root.findByProps({ placeholder: 'Type a to-do here' });
    act(() => input.props.onChangeText('Order blood'));
    act(() => input.props.onSubmitEditing());
    await flush();
    expect(boxes(tree)).toHaveLength(1);
    act(() => tree.unmount());

    endpoints.getTodos.mockResolvedValue([{ id: 5, taskText: 'Call lab', completed: false }]);
    const again = mount();
    await flush();
    await flush();
    expect(boxes(again).map(b => b.props.accessibilityLabel)).toEqual(['Order blood', 'Call lab']);
  });

  test('another doctor on the same phone has their own list', async () => {
    endpoints.getTodos.mockResolvedValue([]);
    await saveTodos(todoKey('doc1'), { items: addItem([], 'Call lab', 1), imported: true });
    mockUser = { userName: 'doc2' };
    const tree = mount();
    await flush();
    await flush();
    expect(boxes(tree)).toHaveLength(0);
  });
});
