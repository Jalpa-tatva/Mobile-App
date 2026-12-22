import React, {useMemo} from 'react';
import {StyleSheet, Pressable, Platform} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import {MaterialTabItemProps} from './types';
import {TabName} from '../types';
import {color, font, fontSize} from '@app/Theme';

export const TABBAR_HEIGHT = 65;
const DEFAULT_COLOR = 'black';

/**
 * Any additional props are passed to the pressable component.
 */
export const MaterialTabItem = <T extends TabName = string>(
  props: MaterialTabItemProps<T>,
): React.ReactElement => {
  const {
    name,
    index,
    onPress,
    onLayout,
    scrollEnabled,
    indexDecimal,
    label,
    style,
    labelStyle,
    activeColor = DEFAULT_COLOR,
    inactiveColor = DEFAULT_COLOR,
    inactiveOpacity = 0.7,
    pressColor = '#DDDDDD',
    pressOpacity = Platform.OS === 'ios' ? 0.2 : 1,
    ...rest
  } = props;

  const stylez = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        indexDecimal.value,
        [index - 1, index, index + 1],
        [inactiveOpacity, 1, inactiveOpacity],
        Extrapolation.CLAMP,
      ),
      color: Math.abs(index - indexDecimal.value) < 0.5 ? color.secondary : '#696969',
    };
  });

  const renderedLabel = useMemo(() => {
    if (typeof label === 'string') {
      return (
        <Animated.Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[styles.label, stylez, labelStyle]}>
          {label}
        </Animated.Text>
      );
    }

    return label(props);
  }, [label, labelStyle, props, stylez]);

  return (
    <Pressable
      onLayout={onLayout}
      style={({pressed}) => [
        {opacity: pressed ? pressOpacity : 1},
        !scrollEnabled && styles.grow,
        styles.item,
        style,
      ]}
      onPress={() => onPress(name)}
      android_ripple={{
        borderless: true,
        color: pressColor,
      }}
      {...rest}>
      {renderedLabel}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  grow: {
    flexGrow: 1,
    flexShrink: 1,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: fontSize(6),
    height: TABBAR_HEIGHT,
  },
  label: {
    maxWidth: '100%',
    fontSize: fontSize(12),
    fontFamily: font.Poppins_SemiBold,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
});
