import { font, fontSize, responsiveFont } from "@app/Theme";
import { StyleSheet } from "react-native";
import { color } from "@app/Theme/color";

export const styles = StyleSheet.create({
  wrapper: {
    minHeight: fontSize(45),
    borderWidth: 1,
    borderRadius: 5,
    marginTop: responsiveFont(fontSize(5), fontSize(9)),
    flexDirection: "row",
    backgroundColor: color.searchBoxGrey,
  },
  textareaWrapper: {
    paddingTop: 5,
    paddingBottom: 5,
    minHeight: 150,
    borderWidth: 1,
    borderRadius: 5,
    alignItems: "flex-start",
    backgroundColor: color.searchBoxGrey,
  },
  alignContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  inputContainer: {
    paddingVertical: 10,
  },

  textInput: {
    flex: 1,
    color: color.palette.black,
    fontFamily: font.Poppins_Regular,
    // paddingVertical: 0,
    textAlignVertical: "center", // Android
    fontSize: fontSize(14),
    paddingHorizontal: 10,
  },
  removeBorder: {
    borderWidth: 0,
  },

  titleLabel: {
    fontSize: fontSize(14),
    fontFamily: font.Poppins_Medium,
    color: color.palette.black,
  },

  error: {
    color: color.red,
    paddingTop: 4,
    fontFamily: font.Poppins_Regular,
    fontSize: fontSize(12),
  },
  leftIconStyle: {
    height: fontSize(18),
    width: fontSize(18),
    resizeMode: "contain",
    marginLeft: fontSize(5),
  },
});
