import React, { useState, useEffect } from 'react';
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
  // The API only lists and adds to-dos, so tick and delete stay on this device.
  const [todos, setTodos] = useState(initialTodos);
  const [todoText, setTodoText] = useState('');
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    setTodos(initialTodos);
  }, [initialTodos]);

  const addTodo = () => {
    const text = todoText.trim();
    if (!text) return;
    setTodos(prev => [{ id: `new-${Date.now()}`, text, done: false }, ...prev]);
    setTodoText('');
    onAddTodo(text);
  };
  const toggleTodo = id =>
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  const removeTodo = item =>
    confirm({
      title: 'Delete to-do?',
      message: item.text,
      confirmLabel: 'Delete',
      icon: 'delete',
      onConfirm: () => setTodos(prev => prev.filter(t => t.id !== item.id)),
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
              onPress={() => toggleTodo(item.id)}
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
