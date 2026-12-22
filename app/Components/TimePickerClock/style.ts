import { color, font, fontSize, responsiveFont } from "@app/Theme";
import { Dimensions, StyleSheet } from "react-native";
const { width, height } = Dimensions.get("window");
const CLOCK_SIZE = width > height ? width * 0.27 : width * 0.7;
const CLOCK_RADIUS = CLOCK_SIZE / 2;
const POINTER_LENGTH = CLOCK_RADIUS * (width > height ? 1.36 : 1.42);

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
    justifyContent: "center",
  },
  footerWrapper: {
    padding:5
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: fontSize(20),
    backgroundColor: color.secondary,
    borderTopRightRadius: fontSize(10),
    borderTopLeftRadius: fontSize(10),
  },
  selectTimeWrap: {
    paddingLeft: fontSize(20),
    marginTop: fontSize(13),
    padding: fontSize(2),
  },
  selectTimeTxt: {
    fontFamily: font.Poppins_Medium,
    color: color.secondary,
    fontSize: fontSize(13),
  },
  selectedActionTxt: {
    color: color.white,
  },
  selectedWrap: {
    color: color.primary,
    fontSize: fontSize(15),
    top: 1,
  },
  timeSelection: {
    backgroundColor: color.white,
    color: color.primary,
    borderRadius: fontSize(5),
    width: fontSize(30),
    height: fontSize(30),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: color.primary,
  },
  minuteWrap: {
    marginLeft: fontSize(10),
  },
  hrWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  calendarModal: {
    width: "90%",
    backgroundColor: color.white,
    borderRadius: fontSize(10),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: color.textPlaceholder,
    justifyContent: "center",
    alignItems: "center",
  },
  timeText: {
    fontSize: fontSize(16),
    fontFamily: font.Poppins_SemiBold,
    color: color.white,
  },
  amPm: {
    fontSize: fontSize(15),
    fontFamily: font.Poppins_SemiBold,
    marginHorizontal: fontSize(5),
    color: color.white,
  },
  activeAmPm: {
    color: color.primary,
    backgroundColor: color.white,
    padding: 5,
    borderRadius: fontSize(5),
  },
  clockFace: {
    width: CLOCK_SIZE,
    height: CLOCK_SIZE,
    alignSelf: "center",
    justifyContent: "center",
    borderRadius: CLOCK_RADIUS,
    backgroundColor: color.white1,
    position: "relative",
    marginTop: fontSize(20),
    marginBottom: fontSize(20),

    // margin: fontSize(20),
  },
  hourContainer: {
    position: "absolute",
    width: responsiveFont(fontSize(29), fontSize(30)),
    height: responsiveFont(fontSize(29), fontSize(30)),
    borderRadius: responsiveFont(fontSize(29 / 2), fontSize(30 / 2)),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  defualtColor: {
    backgroundColor: color.white,
  },
  selectedHour: { backgroundColor: color.secondary },
  hourText: {
    fontSize: fontSize(12),
    fontFamily: font.Poppins_Medium,
    color: color.palette.black,
  },
  pointer: {
    position: "absolute",
    width: fontSize(5),
    height: POINTER_LENGTH,
    backgroundColor: color.white1,
    left: CLOCK_RADIUS - 2,
    top: CLOCK_RADIUS + fontSize(30) - POINTER_LENGTH,
  },
  pointerChild: {
    // position: 'absolute',
    // width: 4,
    alignItems: "center",
    height: POINTER_LENGTH / 2,
    backgroundColor: color.white1,
    borderWidth: 0,
    borderColor: color.white1,
    bottom: fontSize(11),
    // left: CLOCK_RADIUS - 5,
    // top: (CLOCK_RADIUS*5),
  },
  circleTime: {
    width: fontSize(15),
    height: fontSize(15),
    borderRadius: fontSize(15 / 2),
    backgroundColor: color.secondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: fontSize(20),
  },
  footerText: {
    fontSize: fontSize(14),
    fontFamily: font.Poppins_SemiBold,
    color: color.secondary,
  },
});
