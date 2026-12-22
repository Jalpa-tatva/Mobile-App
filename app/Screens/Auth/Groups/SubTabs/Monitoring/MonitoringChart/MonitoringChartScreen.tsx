import React, { useState, useEffect, useCallback } from "react";
import {
  TouchableOpacity,
  BackHandler,
  Dimensions,
  Keyboard,
  View,
  Text,
  ScrollView,
  RefreshControl,
} from "react-native";

// import external libraries
import { LineChart } from "react-native-chart-kit";
import { Dialog } from "react-native-simple-dialogs";
import Entypo from "react-native-vector-icons/Entypo";
import Snackbar from "react-native-snackbar";
import I18n from "i18n-js";
import momentZone from "moment-timezone";
import moment from "moment";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { assets } from "../../../../../../../Assets/images";

// import custom function & components
import { EmptyView, Loader, Header, Input } from "@app/Components/index";
import { color, fontSize } from "@app/Theme";
import {
  getUserFitnessHistoryData,
  getUserFitnessHistoryDataPage,
} from "@app/Services/Api/Groups";
import { MonitoringItem } from "./MonitoringItem";
import { RNCalendarPicker } from "@app/Components/CalendarPicker/RNCalendarPicker";

// import custom styling & utils
import commonStyle from "@app/Theme/commonStyle";
import {
  FULL,
  HEADERTOP,
  BODY,
  DialogViewWraper,
  childView,
  mainView,
  styles,
} from "./Style";
import { translate } from "@app/I18n";

type LineChartDynamicProps = {
  dataSpo: number[];
  dataBpm: number[];
  lablesource: string[];
  legendsource: string[];
  sDate: string;
  pageNo: number;
  totalRecords: number;
  deviceName: string;
  refreshing: boolean;
  mainView: any;
  childView: any;
  color: any;
  styles: any;
  fontSize: typeof fontSize;
  assets: any;
  translate: typeof translate;
  showDatePicker: (date?: any) => void;
  clearState: () => void;
  setSDate: React.Dispatch<React.SetStateAction<string>>;
  setIsLoader: React.Dispatch<React.SetStateAction<boolean>>;
  setDataSpo: React.Dispatch<React.SetStateAction<number[]>>;
  setDataBpm: React.Dispatch<React.SetStateAction<number[]>>;
  setLablesource: React.Dispatch<React.SetStateAction<string[]>>;
  setLegendsource: React.Dispatch<React.SetStateAction<string[]>>;
  getUserFitnessDataApiCallPage: (
    date: string,
    type: string,
    userFitnessType: string,
  ) => void;
  getUserFitnessDataApiCall: (
    date: string,
    type: string,
    targetPage?: number,
  ) => void;
  diaLogValue: (data: any) => void;
  setPageNo: React.Dispatch<React.SetStateAction<number>>;
  setP: React.Dispatch<React.SetStateAction<number>>;
};

/**
 * LineChartDynamic
 *
 * Moved outside MonitoringChartScreen to resolve SonarQube S6478.
 */
const LineChartDynamic: React.FC<LineChartDynamicProps> = ({
  dataSpo,
  dataBpm,
  lablesource,
  legendsource,
  sDate,
  pageNo,
  totalRecords,
  deviceName,
  refreshing,
  mainView,
  childView,
  color,
  styles,
  fontSize,
  assets,
  translate,
  showDatePicker,
  clearState,
  setSDate,
  setIsLoader,
  setDataSpo,
  setDataBpm,
  setLablesource,
  setLegendsource,
  getUserFitnessDataApiCallPage,
  getUserFitnessDataApiCall,
  diaLogValue,
  setPageNo,
  setP,
}) => {
  const navigateToPage = (targetPage: number, type: string, date = sDate) => {
    const safePage = Math.max(1, targetPage);
    setPageNo(safePage);
    setP(safePage);

    setIsLoader(false);
    setDataSpo([]);
    setDataBpm([]);
    setLablesource([]);
    setLegendsource([]);

    getUserFitnessDataApiCall(date, type, safePage);
  };

  if (dataSpo.length > 0) {
    return (
      <ScrollView
        style={styles.contentSelf}
        contentContainerStyle={styles.crossAlign}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={clearState} />
        }
      >
        <View style={mainView}>
          <View style={childView}>
            <TouchableOpacity
              onPress={showDatePicker}
              style={styles.dateWrapper}
            >
              <Input
                value={sDate}
                placeholderTextColor={color.palette.blackSecondary}
                style={styles.selectDate}
                leftIcon={assets.calendar}
                onFocus={showDatePicker}
                onChangeText={() => {}}
                returnKeyType="next"
                editable={false}
                blurOnSubmit={false}
                leftIconTintColor={color.grayOne}
                placeholder={translate("common.datePlaceholder")}
              />
            </TouchableOpacity>

            {sDate ? (
              <View style={styles.crossAlignWrapper}>
                <Entypo
                  name="cross"
                  color={color.white}
                  size={fontSize(28)}
                  onPress={() => {
                    setPageNo(1);
                    setP(1);
                    setSDate("");
                    setIsLoader(false);
                    setDataSpo([]);
                    setDataBpm([]);
                    setLablesource([]);
                    setLegendsource([]);

                    getUserFitnessDataApiCallPage("", "reset", "reset");
                  }}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.legendContainer}>
            {legendsource.map((item, index) => (
              <View key={index?.toString()} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    {
                      backgroundColor:
                        index === 0
                          ? color.chartColorOne
                          : color.chartColorSecond,
                    },
                  ]}
                />

                <Text style={styles.legendText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.chartWraper}>
            {deviceName === "BloodSugar" ? (
              <LineChart
                data={{
                  labels: lablesource,
                  datasets: [
                    {
                      data: dataSpo,
                      color: () => color.chartColorOne,
                      strokeWidth: 2,
                    },
                  ],
                }}
                verticalLabelRotation={12}
                onDataPointClick={(data) => {
                  diaLogValue(data);
                }}
                width={Dimensions.get("window").width * 0.96}
                height={350}
                yAxisInterval={1}
                chartConfig={{
                  verticalLabelsHeightPercentage: 100,
                  decimalPlaces: 2,
                  color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  labelColor: () => color.white,
                  style: styles.borderChart,
                  propsForDots: {
                    r: "7",
                    strokeWidth: "2",
                    stroke: color.white,
                  },
                  propsForVerticalLabels: styles.chartOne,
                }}
                bezier
                style={styles.chartSecond}
              />
            ) : (
              <LineChart
                data={{
                  labels: lablesource,
                  datasets: [
                    {
                      data: dataSpo,
                      color: () => color.chartColorOne,
                      strokeWidth: 2,
                    },
                    {
                      data: dataBpm,
                      color: () => color.chartColorSecond,
                      strokeWidth: 2.1,
                    },
                  ],
                }}
                verticalLabelRotation={15}
                onDataPointClick={(data) => {
                  diaLogValue(data);
                }}
                width={Dimensions.get("window").width * 0.96}
                height={350}
                yAxisInterval={1}
                chartConfig={{
                  verticalLabelsHeightPercentage: 100,
                  decimalPlaces: 2,
                  color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  labelColor: () => color.white,
                  style: styles.borderChart,
                  propsForDots: {
                    r: "7",
                    strokeWidth: "2",
                    stroke: color.white,
                  },
                  propsForVerticalLabels: styles.chartOne,
                  propsForHorizontalLabels: {
                    wordSpacing: 0,
                  },
                }}
                bezier
                style={styles.chartSecond}
              />
            )}
          </View>

          <View style={styles.chartParentPage}>
            <View style={styles.chartPageView}>
              <Text style={styles.chartPage}>Current Page : {pageNo}</Text>
            </View>

            <View style={styles.chartThird}>
              <View style={styles.chartFourth}>
                {pageNo > 1 ? (
                  <MaterialIcons
                    name="navigate-before"
                    color={color.secondaryLight}
                    size={fontSize(28)}
                    onPress={() => navigateToPage(pageNo - 1, "previous")}
                  />
                ) : null}
              </View>

              <View style={styles.chartFourth}>
                {pageNo > 1 ? (
                  <MaterialCommunityIcons
                    name="lock-reset"
                    color={color.secondaryLight}
                    size={fontSize(28)}
                    onPress={() =>
                      navigateToPage(1, sDate === "" ? "reset" : "", sDate)
                    }
                  />
                ) : null}
              </View>

              <View style={styles.chartFourth}>
                {pageNo * 4 < totalRecords && dataSpo.length === 4 ? (
                  <MaterialIcons
                    name="navigate-next"
                    color={color.secondaryLight}
                    size={fontSize(28)}
                    onPress={() => navigateToPage(pageNo + 1, "next")}
                  />
                ) : null}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <EmptyView
      title={I18n.t("EmptyView.EmptyData")}
      onPressRefresh={clearState}
    />
  );
};

/**
 * MonitoringChartScreen
 */
export const MonitoringChartScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route: any = useRoute();

  const deviceName = route?.params?.deviceName;
  const userName = route?.params?.userName;
  const profile = route?.params?.profile;
  const userId = route?.params?.userId;

  const [isLoader, setIsLoader] = useState(false);
  const [dataSpo, setDataSpo] = useState<number[]>([]);
  const [dataBpm, setDataBpm] = useState<number[]>([]);
  const [lablesource, setLablesource] = useState<string[]>([]);
  const [legendsource, setLegendsource] = useState<string[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [diaValue, setDiaValue] = useState(0);
  const [diaValueType, setDiaValueType] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [p, setP] = useState(1);
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [sDate, setSDate] = useState("");

  let time: string[] = [];
  let data1: number[] = [];
  let data2: number[] = [];

  useEffect(() => {
    const focus = navigation.addListener("focus", () => {
      setP(1);
      Keyboard.dismiss();
      hideDatePicker();

      const subscibe = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );

      return () => subscibe.remove();
    });

    return focus;
  }, []);

  const backAction = () => {
    navigation.goBack(null);
    return true;
  };

  useEffect(() => {
    const focus = navigation.addListener("focus", () => {
      Keyboard.dismiss();

      time = [];
      data1 = [];
      data2 = [];

      getUserFitnessDataApiCallPage(sDate, "reset", "reset");
    });

    return focus;
  }, [sDate, pageNo]);

  const getUserFitnessDataApiCallPage = (
    date: string,
    type: string,
    userFitnessType: string,
  ) => {
    setDataSpo([]);
    setDataBpm([]);
    setLablesource([]);
    setLegendsource([]);

    setIsLoader(true);

    getUserFitnessHistoryDataPage(
      profile,
      deviceName,
      userId,
      date ?? "",
      date ?? "",
      "asc",
    )
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          if (res.data[0]?.objectList && res.data[0].objectList.length > 0) {
            // let val = res.data[0].status.total / 4;
            // pageNo = Math.ceil(val);

            setPageNo(1);
            setP(1);

            return getUserFitnessDataApiCall(date, userFitnessType, 1);
          }

          setIsLoader(false);
          setDataSpo([]);
          setDataBpm([]);
          setLablesource([]);
          setLegendsource([]);
          setSDate("");

          return null;
        }

        return null;
      })
      .catch(() => {
        setIsLoader(false);
        setDataSpo([]);
        setDataBpm([]);
        setLablesource([]);
        setLegendsource([]);
        setSDate("");
      });
  };

  //10 1
  const getUserFitnessDataApiCall = (
    date: string,
    type: string,
    targetPage = p,
  ) => {
    time = [];
    data1 = [];
    data2 = [];
    resetChartStates();
    setIsLoader(true);

    const fromDate = date && type !== "reset" ? date : "";

    getUserFitnessHistoryData(
      profile,
      deviceName,
      userId,
      targetPage,
      fromDate,
      fromDate,
      "asc",
    )
      .then((res) => {
        const isPagination = targetPage > 1;
        const list = res?.data?.[0]?.objectList ?? [];

        if (!res?.data?.length || !list.length) {
          handleNoData(isPagination, targetPage);
          return null;
        }

        setTotalRecords(res.data[0].status?.total ?? 0);

        processFitnessList(list);
        applyLegendByDevice();

        setIsLoader(false);

        return null;
      })
      .catch(() => {
        handleError();
      });
  };

  const resetChartStates = () => {
    setDataSpo([]);
    setDataBpm([]);
    setLablesource([]);
    setLegendsource([]);
  };

  const handleNoData = (isPagination: boolean, currentTargetPage: number) => {
    setIsLoader(false);

    if (isPagination) {
      const fallbackPage = Math.max(1, currentTargetPage - 1);
      setPageNo(fallbackPage);
      setP(fallbackPage);

      getUserFitnessDataApiCall(
        sDate,
        sDate === "" ? "reset" : "",
        fallbackPage,
      );

      Snackbar.show({
        text: "No more data available...",
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: color.palette.red,
        textColor: color.white,
        numberOfLines: 5,
      });

      return;
    }

    resetChartStates();
    setSDate("");
  };

  const sanitizeData = (str: string) =>
    str
      .replace(/[\x5B\]'(){}"]/g, "")
      .replace(/\s+/g, "")
      .replace(/[a-z]/gi, "")
      .replace(/:\s*/g, "");

  const convertToNumberArray = (csv: string): number[] =>
    csv.split(",").map((val) => Number(Number.parseFloat(val).toFixed(2)));

  const pushDatasetByDevice = (arr: number[]) => {
    if (deviceName === "BloodSugar") {
      data1.push(arr[0]);
    }

    if (deviceName === "WeightScale") {
      data1.push(arr[1]);
      data2.push(arr[3]);
    }

    if (["Spo2", "Bp", "EarTemperature"].includes(deviceName)) {
      data1.push(arr[0]);
      data2.push(arr[1]);
    }
  };

  const processFitnessList = (list: any[]) => {
    list.forEach((val) => {
      const timeCut = momentZone(Number(val.reportTime))
        .tz("America/New_York")
        .format("DD-MM-YYYY HH:mm");

      const myArray = convertToNumberArray(sanitizeData(val.data));

      time.push(timeCut);
      pushDatasetByDevice(myArray);
    });
  };

  const applyLegendByDevice = () => {
    const legendMap = {
      Spo2: ["SpO2", "BPM"],
      Bp: ["Sys.Bp", "Dia.Bp"],
      EarTemperature: ["Celsius", "Fahrenheit"],
      WeightScale: ["WeightInKg", "WeightLb"],
      BloodSugar: ["Blood Sugar"],
    };

    setLegendsource(legendMap[deviceName] ?? []);

    setDataSpo(data1);

    if (data2.length) {
      setDataBpm(data2);
    }

    setLablesource(time);
  };

  const handleError = () => {
    setIsLoader(false);
    resetChartStates();
    setSDate("");
  };

  const showDatePicker = (date?: any) => {
    setIsDatePickerVisible(true);
  };

  const handleConfirm = useCallback(
    (date: any) => {
      setPageNo(1);
      setP(1);

      const dates = moment(date).format("YYYY-MM-DD");

      setSDate(dates);

      getUserFitnessDataApiCallPage(dates, "reset", "");

      Keyboard.dismiss();
      hideDatePicker();
    },
    [isDatePickerVisible],
  );

  const hideDatePicker = () => {
    setIsDatePickerVisible(false);
  };

  const clearState = () => {
    setPageNo(1);
    setP(1);
    setRefreshing(false);

    setIsLoader(true);
    setDataSpo([]);
    setDataBpm([]);
    setLablesource([]);
    setLegendsource([]);
    setSDate("");

    getUserFitnessDataApiCallPage("", "reset", "reset");
  };

  const diaLogValue = (data: any) => {
    const stroke = data?.dataset?.strokeWidth;

    const value = data?.value;

    const deviceTypeMap = {
      Spo2: {
        2: "SpO2",
        2.1: "BPM",
      },
      Bp: {
        2: "SystolicBp",
        2.1: "DiastolicBp",
      },
      WeightScale: {
        2: "WeightInKg",
        2.1: "WeightLb",
      },
      EarTemperature: {
        2: "Celsius",
        2.1: "Fahrenheit",
      },
      BloodSugar: "SugarLevel",
    };

    const typeConfig = deviceTypeMap[deviceName];

    if (!typeConfig) {
      return;
    }

    // BloodSugar has no stroke switch
    const type =
      typeof typeConfig === "string" ? typeConfig : typeConfig[stroke];

    if (!type) {
      return;
    }

    setDiaValueType(type);
    setDiaValue(value);
    setDialogVisible(true);
  };

  return (
    <View testID="MonitoringChartScreen" style={FULL}>
      <View style={HEADERTOP}>
        <Header
          title={I18n.t("monitoring.MonitoringChart")}
          icon="chevron-left"
          onPressLeft={() => {
            navigation.goBack(null);
          }}
        />
      </View>

      <View style={BODY}>
        <RNCalendarPicker
          isVisible={isDatePickerVisible}
          onClose={hideDatePicker}
          onDateSelect={handleConfirm}
          selectedDate={
            sDate === "" ? "" : moment(sDate, "YYYY-MM-DD").format("DD-MM-YYYY")
          }
          mode={"both"}
        />

        <Dialog
          visible={dialogVisible}
          contentStyle={commonStyle.DialogChartStyle}
          dialogStyle={commonStyle.contentStyleChart}
          onTouchOutside={() => {
            setDialogVisible(false);
          }}
          onRequestClose={() => {
            setDialogVisible(false);
          }}
          contentInsetAdjustmentBehavior="always"
        >
          <View style={DialogViewWraper}>
            <View style={styles.crossStyle}>
              <Entypo
                name="circle-with-cross"
                size={25}
                onPress={() => setDialogVisible(false)}
                color={color.palette.blackSecondary}
              />
            </View>

            <MonitoringItem
              title={deviceName}
              userName={userName}
              value={`${diaValueType} : ${diaValue}`}
            />
          </View>
        </Dialog>

        {isLoader ? (
          <Loader />
        ) : (
          <LineChartDynamic
            dataSpo={dataSpo}
            dataBpm={dataBpm}
            lablesource={lablesource}
            legendsource={legendsource}
            sDate={sDate}
            pageNo={pageNo}
            totalRecords={totalRecords}
            deviceName={deviceName}
            refreshing={refreshing}
            mainView={mainView}
            childView={childView}
            color={color}
            styles={styles}
            fontSize={fontSize}
            assets={assets}
            translate={translate}
            showDatePicker={showDatePicker}
            clearState={clearState}
            setSDate={setSDate}
            setIsLoader={setIsLoader}
            setDataSpo={setDataSpo}
            setDataBpm={setDataBpm}
            setLablesource={setLablesource}
            setLegendsource={setLegendsource}
            getUserFitnessDataApiCallPage={getUserFitnessDataApiCallPage}
            getUserFitnessDataApiCall={getUserFitnessDataApiCall}
            diaLogValue={diaLogValue}
            setPageNo={setPageNo}
            setP={setP}
          />
        )}
      </View>
    </View>
  );
};
