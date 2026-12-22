import { ViewStyle } from "react-native";
import { color, moderateScale } from "@app/Theme/index";

export const Full: ViewStyle = { flex: 1, backgroundColor: color.secondary };

export const HeaderTop: ViewStyle = {
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: color.secondary,
};

export const Body: ViewStyle = {
  width: "100%",
  height: "88%",
  flex: 1,
  backgroundColor: color.white,
  borderTopLeftRadius: moderateScale(30),
  borderTopRightRadius: moderateScale(30),
  paddingHorizontal: 14,
  // marginTop: Platform.OS === 'android' ? '-1%' : '-3%',
};
