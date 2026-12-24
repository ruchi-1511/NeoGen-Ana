import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  useWindowDimensions,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import LinearGradient from 'react-native-linear-gradient';
import { CheckCircle2, ArrowRight } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import PrimaryButton from '../../components/ui/PrimaryButton';
import typography from '../../utils/typography';
import { SLIDES } from './slides';
import TutorialSlide from './TutorialSlide';
import AppStatusBar from '../../components/layout/AppStatusBar';
import BrandLogo from '../../components/ui/BrandLogo';
import { setTutorialSeen } from '../../utils/onboarding';

export default function TutorialScreen({ navigation }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Horizontal translation for the continuous multi-slide ribbon
  const translateX = useRef(new Animated.Value(0)).current;

  // Touch gesture tracking for smooth real-time dragging
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isDragging = useRef(false);

  // Animate the ribbon whenever currentIndex changes
  useEffect(() => {
    Animated.spring(translateX, {
      toValue: -currentIndex * width,
      tension: 65,
      friction: 11,
      useNativeDriver: true,
    }).start();
  }, [currentIndex, width, translateX]);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleDotPress = index => {
    if (index >= 0 && index < SLIDES.length) {
      setCurrentIndex(index);
    }
  };

  const handleTouchStart = e => {
    touchStartX.current = e.nativeEvent.pageX;
    touchStartY.current = e.nativeEvent.pageY;
    isDragging.current = true;
  };

  const handleTouchMove = e => {
    if (!isDragging.current) return;
    const dx = e.nativeEvent.pageX - touchStartX.current;
    const dy = e.nativeEvent.pageY - touchStartY.current;

    // Track horizontal drag in real-time
    if (Math.abs(dx) > Math.abs(dy)) {
      const baseOffset = -currentIndex * width;
      translateX.setValue(baseOffset + dx);
    }
  };

  const handleTouchEnd = e => {
    isDragging.current = false;
    const dx = e.nativeEvent.pageX - touchStartX.current;
    const dy = e.nativeEvent.pageY - touchStartY.current;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      if (dx < 0 && currentIndex < SLIDES.length - 1) {
        // Swiped left -> advance
        setCurrentIndex(prev => prev + 1);
      } else if (dx > 0 && currentIndex > 0) {
        // Swiped right -> go back
        setCurrentIndex(prev => prev - 1);
      } else {
        // Snap back to current
        Animated.spring(translateX, {
          toValue: -currentIndex * width,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }).start();
      }
    } else {
      // Snap back to current
      Animated.spring(translateX, {
        toValue: -currentIndex * width,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }).start();
    }
  };

  // Finishing or skipping marks the tutorial as seen, so later launches open Login.
  const handleComplete = () => {
    setTutorialSeen();
    if (navigation?.replace) navigation.replace('Login');
    else if (navigation?.navigate) navigation.navigate('Login');
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar background={colors.background} />

      {/* Background Gradient */}
      <LinearGradient
        colors={[
          colors.background,
          colors.tint(colors.background, 0.5),
          colors.surface,
        ]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />

      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 12,
            paddingBottom: 4,
            position: 'relative',
            minHeight: 48,
          }}
        >
          <BrandLogo width={160} height={40} />

          {!isLastSlide && (
            <TouchableOpacity
              onPress={handleComplete}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel="Skip the tutorial"
              style={{
                position: 'absolute',
                right: 20,
                top: 12,
                paddingVertical: 8,
                paddingHorizontal: 12,
              }}
            >
              <Text
                style={{
                  ...typography.bodyBold,
                  color: colors.textSecondary,
                }}
              >
                Skip
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Continuous Horizontal Sliding Ribbon */}
        <View
          style={{
            flex: 1,
            width,
            overflow: 'hidden',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <Animated.View
            style={{
              flexDirection: 'row',
              width: width * SLIDES.length,
              flex: 1,
              transform: [{ translateX }],
            }}
          >
            {SLIDES.map((item, index) => (
              <TutorialSlide
                key={item.id}
                item={item}
                width={width}
                active={index === currentIndex}
              />
            ))}
          </Animated.View>
        </View>

        {/* Bottom Navigation */}
        <View
          style={{
            paddingHorizontal: 32,
            paddingBottom: 28,
            paddingTop: 12,
          }}
        >
          {/* Pagination Dots */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 24,
            }}
          >
            {SLIDES.map((_, index) => {
              const isActive = index === currentIndex;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleDotPress(index)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`Go to slide ${index + 1} of ${SLIDES.length}`}
                  accessibilityState={{ selected: isActive }}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                  style={{
                    height: 5,
                    width: isActive ? 26 : 6,
                    borderRadius: 3,
                    backgroundColor: isActive ? colors.primary : colors.border,
                    marginHorizontal: 4,
                  }}
                />
              );
            })}
          </View>

          {/* Primary Action Button */}
          <PrimaryButton
            title={isLastSlide ? 'Get Started' : 'Continue'}
            variant="soft"
            size="lg"
            icon={isLastSlide ? CheckCircle2 : ArrowRight}
            iconPosition="right"
            onPress={handleNext}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
