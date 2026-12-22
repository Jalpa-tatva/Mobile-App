import { ViewStyle, TextStyle, Dimensions } from "react-native";
import {
  color,
  font,
  fontSize,
  isTablet,
} from "@app/Theme/index";

export const MainContainer: ViewStyle = {
  width: "100%",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: color.secondary,
  paddingBottom: fontSize(8),
};

export const SearchContainer: ViewStyle = {
  width: "90%",
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "row",
  borderRadius: 10,
  backgroundColor: color.white,
  marginVertical: fontSize(4),
  borderBottomWidth: 2,
  paddingVertical: 4,
  borderBottomColor: color.white,
  marginTop: 12,
};

export const SearchTextInput: TextStyle = {
  color: color.palette.black,
  fontFamily: font.Poppins_Medium,
  fontSize: fontSize(16),
  height: fontSize(24),
  flex: 1,
  marginHorizontal: 10,
  textAlign: "left",
};

export const SubContainer: ViewStyle = {
  width: "100%",
  alignItems: "center",
  flexDirection: "row",
};
export const LeftContainer: ViewStyle = {
  width: Dimensions.get("window").width * (isTablet ? 0.1 : 0.18),
  padding: fontSize(8),
  justifyContent: "center",
  alignItems: "center",
  alignSelf: "center",
};
export const CenterContainer: ViewStyle = {
  // width: '60%',
  flex: 1,
  justifyContent: "center",
};

export const CenterText: TextStyle = {
  fontSize: fontSize(21),
  color: color.white,
  textAlign: "left",
  fontFamily: font.Poppins_Medium,
};
