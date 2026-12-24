import { LayoutAnimation } from 'react-native';
import { FadeInDown } from 'react-native-reanimated';

// Shared motion settings: short, once, never in the way. Reanimated follows the phone's
// "Remove animations" setting by itself.

/** Call right before a state change that opens or closes a section: the next layout eases in 0.22 s. */
export const animateNextLayout = () =>
  LayoutAnimation.configureNext(
    LayoutAnimation.create(
      220,
      LayoutAnimation.Types.easeInEaseOut,
      LayoutAnimation.Properties.opacity,
    ),
  );

/** List rows fade up as they first appear, 50 ms apart (the first seven; later rows come at once). */
export const rowEntering = index =>
  FadeInDown.duration(260).delay(Math.min(index, 6) * 50);
