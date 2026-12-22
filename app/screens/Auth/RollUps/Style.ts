import { ViewStyle, Platform } from "react-native";
import { color, moderateScale } from "@app/Theme/index";

export const FULL: ViewStyle = { flex: 1, backgroundColor: color.secondary };

export const HEADERTOP: ViewStyle = {
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: color.secondary,
};

export const BODY: ViewStyle = {
  width: "100%",
  height: "88%",
  flex: 1,
  backgroundColor: color.white,
  borderTopLeftRadius: moderateScale(30),
  borderTopRightRadius: moderateScale(30),
  // marginTop: Platform.OS === 'android' ? '-1%' : '-3%',
};
