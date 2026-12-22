import { StyleSheet, ViewStyle } from "react-native";
import { fontSize, color, verticalScale } from "@app/Theme/index";

export const ActionButtonWrapper: ViewStyle = {
  position: "absolute",
  // bottom: fontSize(140),
  bottom: fontSize(110),
  right: 20,
  alignItems: "center",
  justifyContent: "center",
};

export const AddButton: ViewStyle = {
  borderWidth: 1,
  width: fontSize(46),
  height: fontSize(46),
  borderColor: "color.blackBorderShade",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: color.secondary,
  borderRadius: fontSize(46 / 2),
};

export const Style = StyleSheet.create({
  listing: {
    paddingTop: verticalScale(10),
  },
});
