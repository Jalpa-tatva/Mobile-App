import { StyleSheet } from "react-native";
import { color } from "@app/Theme/color";
import { font, fontSize, horizontalScale, verticalScale } from "@app/Theme";
import styleConfig from "@app/Theme/styleConfig";

export const styles = StyleSheet.create({
  wrapper: {
    height: verticalScale(40),
    borderWidth: fontSize(0.8),
    borderRadius: 4,
    flex: 1,
    backgroundColor: color.white,
    marginTop: 5,
  },
  LableText: {
    paddingBottom: styleConfig.isAndroid ? 1 : 2,

    fontSize: fontSize(14),
    fontFamily: font.Poppins_Medium,
    color: color.palette.black,
  },
  inputContainer: {
    paddingVertical: 10,
    marginHorizontal: fontSize(15),
  },
  wrapperDP: {
    borderWidth: 1,
    borderRadius: 4,
    height: verticalScale(40),
    marginTop: verticalScale(3),
  },

  textInput: {
    flex: 1,
    //width: '100%',
    borderRadius: 4,
    alignSelf: "stretch",
    color: color.palette.black,
    paddingHorizontal: horizontalScale(8),
    fontSize: fontSize(14),
    fontFamily: font.Poppins_Regular,
    paddingVertical: fontSize(2),
  },

  error: {
    color: color.red,
    paddingTop: 4,
    fontSize: 12,
  },
});
