import { ViewStyle, Platform } from "react-native";
import { color } from "@app/Theme/index";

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
  borderTopLeftRadius: 30,
  borderTopRightRadius: 30,
  paddingHorizontal: 14,
  marginTop: Platform.OS === "android" ? "-1%" : "-3%",
};

export const WRAPPER: ViewStyle = { flex: 1, backgroundColor: color.palette.black };
