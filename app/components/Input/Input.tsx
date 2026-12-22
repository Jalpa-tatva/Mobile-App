import React, { useState, useCallback, memo, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  Image,
} from "react-native";

// import custom styling & utils
import { fontSize, color } from "@app/Theme";
import { styles } from "./styles";
import AntDesign from "react-native-vector-icons/Feather";
/**
 * InputProps Props
 */
interface InputProps {
  onChangeText?: (text: string) => void;
  onBlur?: any;
  onFocus?: any;
  iconPosition?: string;
  icon?: any;
  style?: any;
  styleWrapper?: any;
  styleLable?: any;
  value?: string;
  label?: string;
  leftIcon?: any;
  error?: any;
  mandatory?: boolean;
  autoFocus?: boolean;
  editable?: boolean;
  secureTextEntry?: boolean;
  placeholder?: string;
  placeholderTextColor?: string;
  validation?: Function;
  dataTestId?: any;
  textarea?: boolean;
  multiline?: boolean;
  returnKeyType?: any;
  leftIconTintColor?: string;
  ref?: any;
  isReinitialize?: boolean;
  pointerEvents?: "auto" | "none" | "box-none" | "box-only";
  useRef?: Function;
  blurOnSubmit?: boolean;
  onSubmitEditing?: any;
  numberOfLines?: number;
  maxLength?: number;
  textAlignVertical?: "auto" | "top" | "bottom" | "center";
  selectionColor?: string;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  keyboardType?:
    | "default"
    | "number-pad"
    | "decimal-pad"
    | "numeric"
    | "email-address"
    | "phone-pad"
    | "url"
    | "ascii-capable"
    | "numbers-and-punctuation"
    | "name-phone-pad"
    | "twitter"
    | "web-search"
    | "visible-password";
  passwordVisible?: boolean;
  onPressPassword?: Function;
  inputContainerStyle?: StyleProp<ViewStyle>;
}
/**
 * Default config
 */

/**
 * Input component
 */

export const Input: React.FC<InputProps> = memo(
  React.forwardRef((props, ref) => {
    const {
      onChangeText,
      onBlur,
      autoFocus,
      editable,
      iconPosition,
      placeholderTextColor,
      icon,
      style,
      inputContainerStyle,
      styleLable,
      secureTextEntry,
      passwordVisible,
      onPressPassword,
      value,
      label,
      error,
      mandatory,
      validation,
      leftIcon,
      styleWrapper,
      leftIconTintColor,
      onFocus,
      isReinitialize,
      ...rest
    } = props;

    const [focused, setFocused] = useState(false);

    const borderColor = useMemo(() => {
      if (error) return color.red;
      return focused ? color.secondary : color.border;
    }, [focused, error]);

    const renderRightIcon = useCallback(() => {
      return passwordVisible == true || passwordVisible == false ? ( //NOSONAR
        <TouchableOpacity
          activeOpacity={0.8}
          style={{ paddingEnd: fontSize(10) }}
          onPress={() => onPressPassword?.()}
        >
          <AntDesign
            size={fontSize(20)}
            name={passwordVisible ? "eye-off" : "eye"}
            color={color.palette.darkGray}
          />
        </TouchableOpacity>
      ) : null;
    }, [secureTextEntry, passwordVisible]);
    const onHFocus = useCallback(() => {
      onFocus?.();
      setFocused(true);
    }, [onFocus]);

    const onOtherFocus = useCallback(() => {
      setFocused(true);
    }, []);
    return (
      <View style={[styles.inputContainer, inputContainerStyle]}>
        {Boolean(label) && (
          <Text style={{ ...styles.titleLabel, ...styleLable }}>
            <Text style={{ ...styles.titleLabel, ...styleLable }}>
              {label}
              {mandatory && "*"}
            </Text>
          </Text>
        )}

        <View
          style={[
            !(props.textarea || props.multiline) &&
              (styleWrapper
                ? { ...styles.wrapper, ...styleWrapper }
                : styles.wrapper
              ),
            styles.alignContent,
            { borderColor },
            (props.textarea || props.multiline) && styles.textareaWrapper,
          ]}
        >
          {leftIcon && (
            <Image
              source={leftIcon}
              style={styles.leftIconStyle}
              resizeMode="contain"
              tintColor={props?.leftIconTintColor ?? color.palette.black}
            />
          )}

          <TextInput
            style={[
              styles.textInput,
              !(props.textarea || props.multiline) && style,
              (props.textarea || props.multiline) && {
                textAlignVertical: "top",
              },
              styles.removeBorder,
            ]}
            onChangeText={onChangeText}
            pointerEvents="box-none"
            value={value}
            onFocus={() => {
              isReinitialize ? onHFocus() : onOtherFocus();
            }}
            placeholderTextColor={
              placeholderTextColor ?? color.palette.lightGrey
            }
            secureTextEntry={secureTextEntry}
            editable={editable}
            autoFocus={autoFocus}
            onBlur={() => {
              setFocused(false);
              validation && validation();
            }}
            selectionColor={color.palette.darkGray}
            ref={ref as any}
            autoCapitalize={"none"}
            autoCorrect={false}
            multiline={props.textarea || props.multiline}
            {...rest}
          />

          {renderRightIcon()}
        </View>

        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }),
);
