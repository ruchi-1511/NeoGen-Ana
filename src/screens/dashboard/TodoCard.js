import React, { useState, useEffect, useRef } from 'react';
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
import useTodos from '../../hooks/useTodos';
import SkeletonRows from '../../components/feedback/SkeletonRows';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/** The tick circle: pops (a quick grow and settle) when it is ticked or unticked, not on first draw. */
function TodoCheck({ done }) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.value = withSequence(
      withTiming(1.25, { duration: 110 }),
      withTiming(1, { duration: 150 }),
    );
  }, [done, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={pop}>
      {done ? (
        <CheckCircle2 size={20} color={colors.closed} strokeWidth={2.2} />
      ) : (
        <Circle size={20} color={colors.textMuted} strokeWidth={2.2} />
      )}
    </Animated.View>
  );
}

/**
 * To-Do card: add, tick and delete, kept on this phone (`useTodos`). `scrollRef` is the page scroll
 * view, scrolled down when typing starts.
 */
export default function TodoCard({ scrollRef }) {
  const { colors } = useTheme();
  const { items, loaded, add, toggle, remove } = useTodos();
  const [todoText, setTodoText] = useState('');
  const { confirm, dialog } = useConfirm();
  // Items without text (an empty to-do saved on the server earlier) are not shown.
  const todos = items.filter(t => t.text);

  const addTodo = () => {
    const text = todoText.trim();
    if (!text) return;
    add(text);
    setTodoText('');
  };
  const toggleTodo = item => toggle(item.id);
  const removeTodo = item =>
    confirm({
      title: 'Delete to-do?',
      message: item.text,
      confirmLabel: 'Delete',
      icon: 'delete',
      onConfirm: () => remove(item.id),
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
      {!loaded && todos.length === 0 ? (
        <SkeletonRows rows={2} label="Loading to-dos" />
      ) : todos.length === 0 ? (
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
              <TodoCheck done={item.done} />
              <Text
                style={{
                  ...font(13.5, '500'),
                  flex: 1,
                  marginLeft: 10,
                  color: item.done ? colors.textMuted : colors.textPrimary,
                  textDecorationLine: item.done ? 'line-through' : 'none',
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
