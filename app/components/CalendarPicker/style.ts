import { isTablet } from "react-native-device-info";
import { color, font, fontSize, responsiveFont } from "@app/Theme";
import { Dimensions, StyleSheet } from "react-native";
const { width, height } = Dimensions.get("screen");
const CLOCK_SIZE = width > height;
export const styles = StyleSheet.create({
  containerMain: { flex: 1, justifyContent: "center", alignItems: "center" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: color.textPlaceholder,
  },
  selectDateTxt: {
    fontSize: responsiveFont(fontSize(14), fontSize(15)),
    fontFamily: font.Poppins_Medium,
    color: color.white,
  },
  currentDateHighlight: {
    backgroundColor: color.white1,
  },
  dateWrapper: {
    backgroundColor: color.secondary,
    paddingHorizontal: 16,
    // paddingTop: 14,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    zIndex: 10,
    elevation: 10,
  },
  dateCircle: {
    width: isTablet() ? 50 : 38,
    height: isTablet() ? 50 : 38,
    borderRadius: isTablet() ? 25 : 19,
    justifyContent: "center",
    alignItems: "center",
  },
  calendarModal: {
    width: isTablet() ? "85%" : "90%",
    backgroundColor: color.white,
    borderRadius: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: responsiveFont(fontSize(20), fontSize(28)),
  },
  selectedDate: {
    marginBottom: responsiveFont(fontSize(6), fontSize(10)),
    marginTop: responsiveFont(fontSize(2), fontSize(6)),
  },
  pickerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: responsiveFont(fontSize(20), fontSize(28)),
  },
  picker: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.2,
    borderRadius: 8,
    padding: 8,
    borderColor: color.white,
  },
  padEnd: {
    flex: 2,
    marginRight: responsiveFont(fontSize(5), fontSize(9)),
  },
  padStart: {
    marginLeft: responsiveFont(fontSize(5), fontSize(9)),
    flex: 1.5,
  },
  pickerText: {
    fontSize: responsiveFont(fontSize(14), fontSize(18)),
    marginHorizontal: responsiveFont(fontSize(10), fontSize(14)),
    fontFamily: font.Poppins_Medium,
    color: color.white,
    flex: 1,
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    zIndex: 100,
    maxHeight: CLOCK_SIZE ? fontSize(150) : fontSize(230),
    backgroundColor: color.white,

    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowColor: color.white1,
    elevation: 10,
    borderColor: color.white1,
    borderBottomWidth: 1,
  },
  option: { padding: 12, paddingLeft: 16 },
  selectedOption: { backgroundColor: color.border, paddingLeft: 16 },
  optionText: {
    fontSize: responsiveFont(fontSize(15), fontSize(16)),
    fontFamily: font.Poppins_Regular,
    color: color.palette.black,
  },
  selectedOptionText: {
    fontSize: responsiveFont(fontSize(15), fontSize(16)),
    fontFamily: font.Poppins_Bold,
    color: color.palette.black,
  },
  calendar: {
    paddingHorizontal: isTablet() ? 20 : 16,
    paddingTop: 10,
    paddingBottom: 15,
  },
  weekDays: {
    flexDirection: "row",
    marginBottom: isTablet() ? 10 : 8,
  },
  weekDayContainer: { flex: 1, alignItems: "center" },
  weekDayText: {
    fontSize: responsiveFont(fontSize(11.5), fontSize(15)),
    marginHorizontal: responsiveFont(fontSize(6), fontSize(10)),
    fontFamily: font.Poppins_SemiBold,
    color: color.border,
  },
  dateBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: isTablet() ? 6 : 4,
  },
  todayBox: { backgroundColor: color.dullOrange },
  selectedDateBox: { backgroundColor: color.secondary },
  disabledDateBox: { backgroundColor: color.white1 },
  dateText: {
    fontSize: responsiveFont(fontSize(13), fontSize(14)),
    fontFamily: font.Poppins_Regular,
    color: color.palette.black,
    top: fontSize(1.1),
  },
  todayText: {
    fontSize: responsiveFont(fontSize(14), fontSize(15)),
    fontFamily: "Inter-Regular",
    color: color.white,
    textAlign: "center",
  },
  selectedDateText: {
    fontSize: responsiveFont(fontSize(13), fontSize(14)),
    fontFamily: font.Poppins_Regular,
    color: color.palette.offWhite,
    // textAlign: 'center',
  },
  disabledDateText: {
    fontSize: responsiveFont(fontSize(13), fontSize(14)),
    fontFamily: font.Poppins_Regular,
    color: "#a0a0a0",
  },
  title: {
    fontSize: responsiveFont(fontSize(16), fontSize(20)),
    fontFamily: "Inter-Bold",
    color: color.white,
  },
});
