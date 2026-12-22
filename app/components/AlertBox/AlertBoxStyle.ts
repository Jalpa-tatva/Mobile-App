import { StyleSheet } from "react-native";
import { color, font, fontSize } from "@app/Theme";

export const styles = StyleSheet.create({
  dialogStyle: {
    alignSelf: "center",
    width: "auto",
    borderRadius: fontSize(10),
  },
  contentStyle: {
    width: "auto",
    height: "auto",
    paddingBottom: fontSize(10),
  },
  titleStyle: {
    fontSize: fontSize(17),
    fontWeight: "bold",
  },
  messageStyle: {
    fontSize: fontSize(13),
  },
  messgaeText: {
    fontSize: fontSize(14),
    alignSelf: "center",
    marginBottom: fontSize(10),
    fontFamily: font.Poppins_Regular,
    color: color.palette.black,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: fontSize(20),
    // paddingHorizontal: fontSize(10),
  },
  cancelButton: {
    paddingHorizontal: fontSize(10),
    // padding: 5,
    borderWidth: 0.5,
    borderColor: color.palette.lightGrey,
    backgroundColor: color.white1,
    justifyContent: "center",
    height: fontSize(35),
    alignItems: "center",
    borderRadius: fontSize(5),
  },
  cancelText: {
    fontSize: fontSize(14),
    color: color.red,
    fontFamily: font.Poppins_Medium,
  },
  clearButton: {
    marginLeft: fontSize(15),
    paddingHorizontal: fontSize(10),
    // padding: 5,
    justifyContent: "center",
    height: fontSize(35),
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: color.palette.lightGrey,
    backgroundColor: color.secondaryLight,
    borderRadius: fontSize(5),
  },
  clearText: {
    fontSize: fontSize(14),
    color: color.white,
  },
  okayButton: {
    marginRight: fontSize(15),
    borderWidth: 0.5,
    paddingHorizontal: fontSize(10),
    borderColor: color.palette.lightGrey,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: color.secondary,
    height: fontSize(35),
    borderRadius: fontSize(5),
  },
  okayText: {
    fontSize: fontSize(14),
    color: color.white,
    fontFamily: font.Poppins_Medium,
  },
});
