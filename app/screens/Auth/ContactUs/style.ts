import {
  color,
  font,
  fontSize,
  horizontalScale,
  isTablet,
  responsiveFont,
  verticalScale,
} from "@app/Theme";
import styleConfig from "@app/Theme/styleConfig";
import { Platform, StyleSheet } from "react-native";

export const style = StyleSheet.create({
  full: {
    backgroundColor: color.secondary,
    flex: 1,
  },
  headerTop: {
    marginTop: 5,
  },
  body: {
    flex: 1,
    backgroundColor: color.white,
    padding: responsiveFont(fontSize(5), fontSize(9)),
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: Platform.OS === "android" ? "-1%" : "-2%",
  },

  ButtonContainer: {
    borderRadius: fontSize(6),
    height: verticalScale(42),
    padding: 10,
    backgroundColor: color.secondary,
  },

  bottonTitle: {
    fontFamily: font.Poppins_Bold,
    color: color.palette.white,
    fontSize: fontSize(16),
  },
  uploadContainer: {
    paddingVertical: responsiveFont(fontSize(12), fontSize(20)),
    // marginHorizontal: responsiveFont(fontSize(15), fontSize(15)),
    marginBottom: 15,
  },

  uploadBox: {
    marginTop: 10,
    height: 140,
    borderWidth: 1,
    borderColor: "#ccc",
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: "#f9f9f9",
  },

  uploadPlaceholder: {
    alignItems: "center",
  },

  uploadText: {
    marginTop: 8,
    fontSize: 14,
    color: "#888",
  },

  uploadImage: {
    width: "100%",
    height: "100%",
  },

  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    padding: 4,
  },
  mainWrapper: {
    flex: 1,
    backgroundColor: color.white,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5,
    marginHorizontal: 10,
    marginVertical: 20,
    borderRadius: 10,
    width: isTablet ? styleConfig.width - horizontalScale(100) : "92%",
    alignSelf: "center",
    paddingHorizontal: fontSize(20),
  },
  inputLabel: {
    fontSize: responsiveFont(fontSize(12), fontSize(14)),
    color: color.palette.blackSecondary,
    fontFamily: font.Poppins_Regular,
  },
  buttonWrapper: {
    justifyContent: "flex-end",
    marginBottom: 20,
    marginHorizontal: responsiveFont(fontSize(5), fontSize(23)),
    // alignSelf: 'flex-end',
  },
  inputTitle: {
    fontSize: responsiveFont(fontSize(14), fontSize(16)),
    color: color.palette.blackSecondary,
    fontFamily: font.Poppins_Medium,
  },
  inputWrapper: {
    marginHorizontal: responsiveFont(fontSize(15), fontSize(23)),
  },

  // sheet style
  actionSheetContainer: {
    borderTopLeftRadius: fontSize(12),
    borderTopRightRadius: fontSize(12),
    backgroundColor: color.white1,
    height: undefined,
    paddingVertical: fontSize(14),
  },
  actionSheetWrapper: {
    marginTop: responsiveFont(fontSize(20), fontSize(28)),
  },
  actionSheetButtonText: {
    color: color.white,
    fontSize: fontSize(16),
  },
  wrapperRowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconStyle: {
    marginRight: fontSize(15),
  },
  wrapperContainer: {
    flexDirection: "row",
    width: "80%",
    height: fontSize(42),
    alignItems: "center",
    backgroundColor: color.palette.black,
    marginBottom: responsiveFont(fontSize(15), fontSize(23)),
    borderRadius: 8,
    alignSelf: "center",
    paddingLeft: responsiveFont(fontSize(20), fontSize(28)),
  },
  actionSheetCancel: {
    marginTop: responsiveFont(fontSize(1), fontSize(5)),
    alignItems: "center",
    paddingBottom: responsiveFont(fontSize(20), fontSize(28)),
  },
  cancelText: {
    color: color.red,
    fontSize: responsiveFont(fontSize(15), fontSize(16)),
    fontFamily: font.Poppins_Medium,
  },
  imageWrapper: {
    width: isTablet ? "20%" : "30%",
    aspectRatio: 1,
    margin: "1.5%",
  },
  imageStyle: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  touchableWrapper: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "red",
    padding: 4,
    width: fontSize(20),
    height: fontSize(20),
    borderRadius: fontSize(10),
    justifyContent: "center",
    alignItems: "center",
  },
  sheetWrapper: {
    width: isTablet ? "20%" : "30%",
    aspectRatio: 1,
    margin: "1.5%",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: color.linecolor,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    height: "100%",
  },
  disabledWrapper: {
    opacity: 0.6,
  },
  mainView: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
});
