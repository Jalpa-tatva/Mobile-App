import * as React from "react";
import { Text as ReactNativeText } from "react-native";

// Screens types, props & function
import { presets } from "./Text.presets";
import { TextProps } from "./Text.props";
import { translate } from "@app/I18n/translate";

// import external libraries
import { flatten } from "ramda";

/**
 * For your text displaying needs.
 *
 * This component is a HOC over the built-in React Native one.
 */
export function Text(props: TextProps) {
  // grab the props
  const {
    preset = "default",
    tx,
    txOptions,
    text,
    children,
    style: styleOverride,
    ...rest
  } = props;

  // figure out which content to use
  const i18nText = tx && translate(tx, txOptions);
  const content = i18nText || text || children;

  const style = presets[preset] || presets.default;
  const styles = flatten([style, styleOverride]);

  return (
    <ReactNativeText {...rest} style={styles}>
      {content}
    </ReactNativeText>
  );
}
