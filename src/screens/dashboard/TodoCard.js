import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import PrimaryButton from '../../components/ui/PrimaryButton';
import SearchBar from '../../components/form/SearchBar';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { useConfirm } from '../../components/feedback/ConfirmDialog';

/** To-Do card: add, tick and delete. `scrollRef` is the page scroll view, scrolled down when typing starts. */
export default function TodoCard({ scrollRef, initialTodos, onAddTodo }) {
  const { colors } = useTheme();
  // The list comes from the server; ticks and deletes stay on this device (kept here, so a refresh
  // does not undo them), and a just-added to-do shows at once until the next load brings it back.
  const [added, setAdded] = useState([]);
  const [ticks, setTicks] = useState({});
  const [removed, setRemoved] = useState([]);
  const [todoText, setTodoText] = useState('');
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    setAdded([]);
  }, [initialTodos]);

  // Items without text (an empty to-do saved earlier) are not shown.
  const todos = useMemo(
    () =>
      [...added, ...initialTodos]
        .filter(t => t.text && !removed.includes(t.id))
        .map(t => (t.id in ticks ? { ...t, done: ticks[t.id] } : t)),
    [added, initialTodos, ticks, removed],
  );

  const addTodo = () => {
    const text = todoText.trim();
    if (!text) return;
    setAdded(prev => [{ id: `new-${Date.now()}`, text, done: false }, ...prev]);
    setTodoText('');
    onAddTodo(text);
  };
  const toggleTodo = item =>
    setTicks(prev => ({ ...prev, [item.id]: !item.done }));
  const removeTodo = item =>
    confirm({
      title: 'Delete to-do?',
      message: item.text,
      confirmLabel: 'Delete',
      icon: 'delete',
      onConfirm: () => setRemoved(prev => [...prev, item.id]),
    });

  return (
    <SectionCard
      title="To-Do"
      subtitle="Quick notes for your day."
      toolbar={
        <View className="flex-row items-center" style={{ gap: 8 }}>
          <View className="flex-1">
            <SearchBar
              icon={Pencil}
              placeholder="Type a to-do here"
              value={todoText}
              onChangeText={setTodoText}
              onSubmitEditing={addTodo}
              onFocus={() =>
                setTimeout(
                  () => scrollRef.current?.scrollToEnd({ animated: true }),
                  250,
                )
              }
              returnKeyType="done"
            />
          </View>
          <PrimaryButton
            title="Add"
            variant="soft"
            size="md"
            style={{
              minHeight: 40,
              paddingHorizontal: 16,
              borderRadius: radius.sm,
            }}
            icon={Plus}
            onPress={addTodo}
          />
        </View>
      }
    >
      {todos.length === 0 ? (
        <EmptyState message="Nothing to do" />
      ) : (
        todos.map((item, index) => (
          <View
            key={item.id}
            className="flex-row items-center"
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderBottomWidth: index === todos.length - 1 ? 0 : 1,
              borderBottomColor: colors.divider,
            }}
          >
            <TouchableOpacity
              onPress={() => toggleTodo(item)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.done }}
              accessibilityLabel={item.text}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="flex-1 flex-row items-center"
            >
              {item.done ? (
                <CheckCircle2
                  size={20}
                  color={colors.closed}
                  strokeWidth={2.2}
                />
              ) : (
                <Circle size={20} color={colors.textMuted} strokeWidth={2.2} />
              )}
              <Text
                style={{
                  ...font(13.5, '500'),
                  flex: 1,
                  marginLeft: 10,
                  color: item.done ? colors.textMuted : colors.textPrimary,
                }}
              >
                {item.text}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => removeTodo(item)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.text}`}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Trash2 size={16} color={colors.error} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>
        ))
      )}
      {dialog}
    </SectionCard>
  );
}
