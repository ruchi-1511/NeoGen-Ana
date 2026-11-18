import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react-native';
import { useTheme } from './ThemeContext';
import { font } from '../utils/typography';
import { radius, shadow } from '../utils/theme';

const DURATION = { success: 2600, info: 2800, error: 4000 };

const ToastContext = createContext({
  success: () => {},
  error: () => {},
  info: () => {},
});

function ToastCard({ toast, onClose }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(onClose, DURATION[toast.type]);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.id]);

  const tone = {
    success: { Icon: CheckCircle2, color: colors.closed, bg: colors.closedBg, border: colors.closedBorder },
    error: { Icon: CircleAlert, color: colors.error, bg: colors.errorSoft, border: colors.errorBorder },
    info: { Icon: Info, color: colors.primary, bg: colors.infoSoft, border: colors.infoBorder },
  }[toast.type];
  const { Icon } = tone;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 8,
        left: 16,
        right: 16,
        opacity: slide,
        transform: [
          { translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
        ],
      }}
    >
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className="flex-row items-center"
        style={[
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: tone.border,
            borderRadius: radius.md,
            paddingVertical: 10,
            paddingLeft: 10,
            paddingRight: 6,
            gap: 10,
          },
          shadow(colors.textPrimary, 'md'),
        ]}
      >
        <View
          className="items-center justify-center"
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: tone.bg,
          }}
        >
          <Icon size={18} color={tone.color} strokeWidth={2.4} />
        </View>
        <Text
          style={[font(13.5, '600'), { flex: 1, color: colors.textPrimary }]}
        >
          {toast.message}
        </Text>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="items-center justify-center"
          style={{ width: 32, height: 32 }}
        >
          <X size={16} color={colors.textMuted} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

/** One toast at a time (a new one replaces the old). `useToast()` -> `{ success, error, info }(message)`. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const counter = useRef(0);

  const show = useCallback(
    type => message => {
      if (!message) return;
      counter.current += 1;
      setToast({ id: counter.current, type, message: String(message) });
    },
    [],
  );
  const close = useCallback(() => setToast(null), []);

  const api = useMemo(
    () => ({
      success: show('success'),
      error: show('error'),
      info: show('info'),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <ToastCard key={toast.id} toast={toast} onClose={close} />
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
