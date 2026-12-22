import { StyleSheet } from "react-native";
import { color, font, fontSize, horizontalScale, isTablet } from "@app/Theme/index";

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.white,
  },
  sectionTitle: {
    marginTop: fontSize(4),
    fontFamily: font.Poppins_Medium,
    color: color.palette.black,
    fontSize: fontSize(14),
    marginLeft: horizontalScale(5),
  },
  keyboardWrapper: {
    flexGrow: 1,
  },
  saveWrapper: {
    marginRight: fontSize(5),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  section: {
    marginTop: fontSize(12),
    marginHorizontal: horizontalScale(isTablet ? 20 : 10),
    paddingHorizontal: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    backgroundColor: color.white,
    paddingVertical: fontSize(10),
    flexGrow: 1,
    borderRadius: 10,
    marginBottom: fontSize(60),
    elevation: 2,
  },

  horizontalContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: fontSize(5),
    width: "100%",
  },
  inputFieldLeft: {
    flex: 1,
    marginRight: horizontalScale(5),
  },
  inputFieldRight: {
    flex: 1,
    marginLeft: horizontalScale(5),
  },
  input: {
    flex: 1,
  },

  radioContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  radioLabel: {
    fontSize: fontSize(16),
    marginRight: fontSize(5),
  },
  radioButtonSection: {
    marginHorizontal: fontSize(15),
    flexDirection: "row",
    justifyContent: "space-around",
    flex: 1,
    // width: "100%",
  },
  subHeading: {
    marginTop: fontSize(5),
    marginHorizontal: fontSize(15),
  },
  buttonContainer: {
    marginVertical: fontSize(15),
    // width: "50%",
    alignItems: "center",
  },
  button: {
    paddingHorizontal: fontSize(10),
    backgroundColor: color.secondary,
    marginTop: fontSize(5),
    padding: fontSize(5),
    height: fontSize(50),
    width: fontSize(100),
  },
  cancel: {
    width: "90%",
    padding: fontSize(10),
    paddingHorizontal: fontSize(10),
    backgroundColor: color.red,
    height: fontSize(45),
    marginTop: fontSize(5),
    // marginBottom: fontSize(10),
  },
  buttonTitle: {
    fontFamily: font.Poppins_Bold,
    color: color.palette.white,
    fontSize: fontSize(14),
  },
  buttonEdit: {
    backgroundColor: color.palette.lightGrey,
    paddingHorizontal: fontSize(8),
    marginTop: fontSize(5),
    padding: fontSize(5),
    height: fontSize(50),
    marginRight: fontSize(10),
    width: fontSize(100),
  },
  buttonEditCencel: {
    paddingHorizontal: fontSize(8),
    backgroundColor: color.red,
    marginTop: fontSize(5),
    padding: fontSize(5),
    height: fontSize(50),
    width: fontSize(100),
    marginHorizontal: 10,
  },
  buttonEditTitle: {
    fontFamily: font.Poppins_Bold,
    color: color.palette.black,
    fontSize: fontSize(14),
  },
  BottonTitle: {
    fontFamily: font.Poppins_Bold,
    color: color.palette.white,
    fontSize: fontSize(16),
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: horizontalScale(isTablet ? 20 : 10),
    flex: 1,
  },
  saveRemove: {
    paddingHorizontal: fontSize(5),
  },
  status: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: fontSize(5),

    backgroundColor: color.palette.green,
    // marginHorizontal: fontSize(12),
    borderRadius: 8,
    padding: fontSize(5),
    // width: "90%",
    // alignSelf: "center",
  },
  statusText: {
    color: color.white,
    fontFamily: font.Poppins_Medium,
    fontSize: fontSize(12),
  },
  contentContainerStyle: {
    paddingBottom: fontSize(10),
  },
  darkInput: {
    flex: 1,
    // backgroundColor: color.palette.lightGrey,
  },
  darkInputHorizontal: {
    flex: 1,
    backgroundColor: color.palette.lightGrey,
    width: fontSize(120),
  },
  fullFlex: {
    flex: 1,
  },
});
