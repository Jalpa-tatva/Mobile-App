import React, { useState, useRef, Fragment, useEffect } from "react";
import {
  Keyboard,
  Platform,
  RefreshControl,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";

// import external libraries
import * as yup from "yup";
import Snackbar from "react-native-snackbar";
import I18n from "i18n-js";
import moment from "moment";

// import custom function
import { Button, Input } from "@app/Components";
import { translate } from "@app/I18n/index";
import { getManualDataEntry, postManualData } from "@app/Services/Api/Groups";

// import custom styling & utils
import { styles } from "./styles";
import { color, fontSize } from "@app/Theme/index";
import { SafeFormik } from "@app/Constants";
import RNKeyboardView from "@app/Components/CustomKeyboardView/CustomKeyboardView";

/**
 *  ManualMonitoring Props
 */
export interface ManualMonitoringProps {
  bpm: string;
  bloodOx: string;
  glucose: string;
  tempF: string;
  tempC: string;
  bpSystolic: string;
  bpDiastolic: string;
}

/**
 * Declare validation schema
 */
const validationSchema = yup.object().shape({
  weightLb: yup.string().required(translate("addManualHealthData.weightLb")),
  weightKg: yup.string().required(translate("addManualHealthData.weightKg")),
  heightCm: yup.string().required(translate("addManualHealthData.heightCm")),
  heightFt: yup.string().required(translate("addManualHealthData.heightFt")),
  age: yup
    .number()
    .required(translate("addManualHealthData.age"))
    .min(16, "Age must be greater than or equal to 16"),
  bpm: yup.string().required(translate("addManualHealthData.bpm")),
  bloodOx: yup.string().required(translate("addManualHealthData.bloodOx")),
  glucose: yup.string().required(translate("addManualHealthData.glucose")),
  tempF: yup.string().required(translate("addManualHealthData.tempF")),
  tempC: yup.string().required(translate("addManualHealthData.tempC")),
  bpSystolic: yup
    .string()
    .required(translate("addManualHealthData.bpSystolic")),
  bpDiastolic: yup
    .string()
    .required(translate("addManualHealthData.bpDiastolic")),
});

interface ManualData {
  deviceName: string;
  weightInKg?: string;
  weightLbs?: string;
  bloodOxygen?: string;
  heartRate?: string;
  temperatureInCelsius?: string;
  temperatureInFahrenheit?: string;
  systolic?: string;
  diastolic?: string;
  glucose?: string;
}

const MANUAL_RETURN_KEY: "done" | "next" = Platform.OS === "ios" ? "done" : "next";

interface ManualStatusBarProps {
  isLoader: boolean;
  editMode: boolean;
  isLoaderForm: boolean;
  bgTime: string;
  bgUpdateBy: string;
  onSave: () => void;
  onCancel: () => void;
  onEdit: () => void;
}

const ManualStatusBar: React.FC<ManualStatusBarProps> = ({
  isLoader,
  editMode,
  isLoaderForm,
  bgTime,
  bgUpdateBy,
  onSave,
  onCancel,
  onEdit,
}) => {
  if (isLoader) {
    return null;
  }

  return (
    <View style={styles.statusContainer}>
      {editMode ? (
        <View style={styles.saveWrapper}>
          <Button
            text="Save"
            style={styles.button}
            onPress={onSave}
            textStyle={styles.buttonTitle}
            isLoader={isLoaderForm}
            disabled={isLoaderForm}
          />
          <Button
            text="Cancel"
            style={styles.buttonEditCencel}
            onPress={onCancel}
            textStyle={styles.buttonTitle}
          />
        </View>
      ) : (
        <Button
          text="Edit"
          style={styles.buttonEdit}
          onPress={onEdit}
          textStyle={styles.buttonEditTitle}
        />
      )}

      {bgTime && bgUpdateBy ? (
        <View style={{ ...styles.status, ...styles.fullFlex }}>
          <Text style={styles.statusText}>
            {`${translate("groupDetails.LastUpdated")} ${bgTime}`}
          </Text>
          <Text style={styles.statusText}>
            {`${translate("groupDetails.By")} ${bgUpdateBy}`}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

interface ManualMetricInputProps {
  name: string;
  labelKey: string;
  placeholderKey: string;
  value: string;
  editMode: boolean;
  inputRef: React.RefObject<TextInput | null>;
  nextRef?: React.RefObject<TextInput | null>;
  inputContainerStyle?: any;
  returnKeyType?: "done" | "next";
  onChangeText: (val: string) => void;
  onFocus?: () => void;
  onSubmitExtra?: () => void;
  handleBlur: (field: string) => any;
  setFieldTouched: (field: string) => any;
}

const ManualMetricInput: React.FC<ManualMetricInputProps> = ({
  name,
  labelKey,
  placeholderKey,
  value,
  editMode,
  inputRef,
  nextRef,
  inputContainerStyle,
  returnKeyType = MANUAL_RETURN_KEY,
  onChangeText,
  onFocus,
  onSubmitExtra,
  handleBlur,
  setFieldTouched,
}) => (
  <Input
    editable={editMode}
    label={translate(labelKey)}
    style={editMode ? styles.darkInput : null}
    {...(inputContainerStyle ? { inputContainerStyle } : {})}
    value={value}
    onChangeText={onChangeText}
    onBlur={handleBlur(name)}
    {...(onFocus ? { onFocus } : {})}
    validation={() => {
      setFieldTouched(name);
    }}
    placeholderTextColor={color.palette.darkGray}
    ref={inputRef}
    onSubmitEditing={() => {
      nextRef?.current?.focus();
      onSubmitExtra?.();
    }}
    blurOnSubmit={false}
    returnKeyType={returnKeyType}
    keyboardType="numeric"
    placeholder={translate(placeholderKey)}
  />
);

/**
 * ManualMonitoringScreen component
 */
export const ManualMonitoringScreen: React.FC<{
  uniqueIds?: any;
}> = ({ uniqueIds }) => {
  const [isLoaderForm, setIsLoaderForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [lb, setLb] = useState(""); //weightLbs
  const [kg, setKg] = useState(""); //weightKg
  const [f, setF] = useState(""); //fahrenheit
  const [c, setC] = useState(""); //celsius
  const [Bpm, setBpm] = useState(""); //weightLbs
  const [spo, setSpo] = useState(""); //weightLbs
  const [sysBp, setSysBp] = useState(""); //weightLbs
  const [diaBp, setDiaBp] = useState(""); //weightLbs
  const [glucose, setGlucose] = useState(""); //weightLbs

  const [bgTime, setBgTime] = useState("");
  const [bgUpdateBy, setBgUpdateBy] = useState("");
  const [isLoader, setIsLoader] = useState(false);
  const weightLb = useRef<TextInput>(null);
  const bpm = useRef<TextInput>(null);
  const bloodOx = useRef<TextInput>(null);
  const glucoseRef = useRef<TextInput>(null);
  const tempF = useRef<TextInput>(null);
  const tempC = useRef<TextInput>(null);
  const bpSystolic = useRef<TextInput>(null);
  const bpDiastolic = useRef<TextInput>(null);
  const formikRef = useRef(null);

  const lbsToKgConvert = (value1) => {
    if (value1 != "" || null) {
      setLb(value1);
      setKg((value1 / 2.2046).toFixed(2).toString());
    } else {
      setLb("");
      setKg("");
    }
  };

  const fToCTempConvert = (value1) => {
    if (value1 != "" || null) {
      setF(value1);
      setC((((value1 - 32) * 5) / 9).toFixed(2).toString());
    } else {
      setF("");
      setC("");
    }
  };

  const cToFTempConvert = (value2) => {
    if (value2 != "" || null) {
      setC(value2);
      setF(((value2 * 9) / 5 + 32).toFixed(2).toString());
    } else {
      setF("");
      setC("");
    }
  };

  const bpmConvert = (value1) => {
    setBpm(value1);
  };

  const spoConvert = (value1) => {
    setSpo(value1);
  };

  const sysBpConvert = (value1) => {
    if (value1 != "" || null) {
      setSysBp(value1);
      if (diaBp == "") {
        setDiaBp("");
      }
    } else {
      setSysBp("");
    }
  };
  const diaBpConvert = (value1) => {
    if (value1 != "" || null) {
      setDiaBp(value1);
      if (sysBp == "") {
        setSysBp("");
      }
    } else {
      setDiaBp("");
    }
  };
  const glucoseConvert = (value1) => {
    setGlucose(value1);
  };
  useEffect(() => {
    manualMonitoringApiCall();
  }, []);

  const manualMonitoringApiCall = () => {
    setIsLoader(true);
    getManualDataEntry(uniqueIds)
      .then((res) => {
        setIsLoader(false);
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            setBgUpdateBy(res.data[0].objectList[0].userName);

            setBgTime(
              moment(res.data[0].objectList[0]?.lastUpdatedTime).format(
                "MMM DD, YYYY,HH:mm a",
              ),
            );
          } else {
            setIsLoader(false);
          }
        } else {
          setIsLoader(false);
        }
      })
      .catch((err) => {
        setIsLoader(false);
        Snackbar.show({
          text: I18n.t("EmptyView.somethingWentWrong"),
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.lightGreen,
          textColor: color.palette.white,
          numberOfLines: 5,
        });
      });
  };

  const callApi = (data: any) => {
    const formData = new FormData();
    formData.append("manualData", JSON.stringify(data));
    formData.append("profile", uniqueIds);

    setIsLoaderForm(true);
    postManualData(formData)
      .then((res) => {
        setIsLoaderForm(false);
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            Snackbar.show({
              text: "Manual data entry added successfully.",
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: color.palette.lightGreen,
              textColor: color.palette.white,
              numberOfLines: 5,
            });

            onRefresh();
          } else {
            Snackbar.show({
              text: res.data[0].status.errorText,
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: color.palette.red,
              textColor: color.palette.white,
              numberOfLines: 5,
            });
          }
        } else {
          Snackbar.show({
            text: res.data[0].status.errorText,
            duration: Snackbar.LENGTH_LONG,
            backgroundColor: color.palette.red,
            textColor: color.palette.white,
            numberOfLines: 5,
          });
        }
      })
      .catch((err) => {
        setIsLoaderForm(false);
        console.log("err==", err);
      });
  };

  const clearState = () => {
    setEditMode(false);
    setBgUpdateBy("");
    setBgTime("");
    setLb("");
    setKg("");
    setF("");
    setC("");
    setBpm("");
    setSpo("");
    setSysBp("");
    setDiaBp("");
    setGlucose("");
  };
  const onRefresh = () => {
    clearState();
    setRefreshing(false);
    setIsLoader(false);
    setIsLoaderForm(false);
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      manualMonitoringApiCall();
    }, 1000);
  };

  const checkValidation = (): void => {
    Keyboard.dismiss();

    const manualData: ManualData[] = [];

    if (lb !== "") {
      manualData.push({
        deviceName: "WeightScale",
        weightInKg: kg,
        weightLbs: lb,
      });
    }

    if (Bpm !== "" || spo !== "") {
      manualData.push({
        deviceName: "Spo2",
        bloodOxygen: spo || "0",
        heartRate: Bpm || "0",
      });
    }

    if (f !== "" || c !== "") {
      manualData.push({
        deviceName: "EarTemperature",
        temperatureInCelsius: c || "0",
        temperatureInFahrenheit: f || "0",
      });
    }

    if (sysBp !== "" || diaBp !== "") {
      const systolic = Number.parseInt(sysBp, 10);
      const diastolic = Number.parseInt(diaBp, 10);

      if (systolic < diastolic) {
        Snackbar.show({
          text: "Systolic blood pressure should be greater than diastolic blood pressure.",
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.red,
          textColor: color.palette.white,
          numberOfLines: 5,
        });

        return;
      }

      manualData.push({
        deviceName: "Bp",
        systolic: sysBp || "0",
        diastolic: diaBp || "0",
      });
    }

    if (glucose !== "") {
      manualData.push({
        deviceName: "BloodSugar",
        glucose,
      });
    }

    if (manualData.length === 0) {
      Snackbar.show({
        text: "Please enter any value...",
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: color.palette.red,
        textColor: color.palette.white,
        numberOfLines: 5,
      });

      return;
    }

    callApi(manualData);
  };
  const handleCancel = (): void => {
    clearState();
  };

  const handleEdit = (): void => {
    setEditMode(true);
  };

  const renderMonitoringForm = ({
    handleBlur,
    setFieldTouched,
  }: {
    handleBlur: any;
    setFieldTouched: any;
  }): React.JSX.Element => (
    <Fragment>
      <ManualStatusBar
        isLoader={isLoader}
        editMode={editMode}
        isLoaderForm={isLoaderForm}
        bgTime={bgTime}
        bgUpdateBy={bgUpdateBy}
        onSave={checkValidation}
        onCancel={handleCancel}
        onEdit={handleEdit}
      />
      <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {translate("groupDetails.WeightScale")}
          </Text>
          <ManualMetricInput
            name="weightLb"
            labelKey="addManualHealthDataLabel.weightLb"
            placeholderKey="addManualdataPlaceholder.weightLb"
            value={lb}
            editMode={editMode}
            inputRef={weightLb}
            nextRef={bpm}
            onChangeText={lbsToKgConvert}
            handleBlur={handleBlur}
            setFieldTouched={setFieldTouched}
          />

          <Text style={styles.sectionTitle}>
            {translate("groupDetails.SpO2")}
          </Text>
          <ManualMetricInput
            name="bpm"
            labelKey="addManualHealthDataLabel.bpm"
            placeholderKey="addManualdataPlaceholder.bpm"
            value={Bpm}
            editMode={editMode}
            inputRef={bpm}
            nextRef={bloodOx}
            onChangeText={bpmConvert}
            handleBlur={handleBlur}
            setFieldTouched={setFieldTouched}
          />
          <ManualMetricInput
            name="bloodOx"
            labelKey="addManualHealthDataLabel.bloodOx"
            placeholderKey="addManualdataPlaceholder.bloodOx"
            value={spo}
            editMode={editMode}
            inputRef={bloodOx}
            nextRef={tempF}
            onChangeText={spoConvert}
            handleBlur={handleBlur}
            setFieldTouched={setFieldTouched}
          />

          <Text style={styles.sectionTitle}>
            {translate("groupDetails.Temperature")}
          </Text>
          <View style={styles.horizontalContainer}>
            <ManualMetricInput
              name="tempF"
              labelKey="addManualHealthDataLabel.tempF"
              placeholderKey="addManualdataPlaceholder.tempF"
              value={f}
              editMode={editMode}
              inputRef={tempF}
              nextRef={tempC}
              inputContainerStyle={styles.inputFieldLeft}
              onChangeText={fToCTempConvert}
              handleBlur={handleBlur}
              setFieldTouched={setFieldTouched}
            />
            <ManualMetricInput
              name="tempC"
              labelKey="addManualHealthDataLabel.tempC"
              placeholderKey="addManualdataPlaceholder.tempC"
              value={c}
              editMode={editMode}
              inputRef={tempC}
              nextRef={bpSystolic}
              inputContainerStyle={styles.inputFieldRight}
              onChangeText={cToFTempConvert}
              handleBlur={handleBlur}
              setFieldTouched={setFieldTouched}
            />
          </View>

          <Text style={styles.sectionTitle}>
            {translate("groupDetails.BloodPressure")}
          </Text>
          <View style={styles.horizontalContainer}>
            <ManualMetricInput
              name="bpSystolic"
              labelKey="addManualHealthDataLabel.bpSystolic"
              placeholderKey="addManualdataPlaceholder.bpSystolic"
              value={sysBp}
              editMode={editMode}
              inputRef={bpSystolic}
              nextRef={bpDiastolic}
              inputContainerStyle={styles.inputFieldLeft}
              onChangeText={sysBpConvert}
              onFocus={() => {
                console.log("onFocus_sysBp", sysBp);
              }}
              handleBlur={handleBlur}
              setFieldTouched={setFieldTouched}
            />
            <ManualMetricInput
              name="bpDiastolic"
              labelKey="addManualHealthDataLabel.bpDiastolic"
              placeholderKey="addManualdataPlaceholder.bpDiastolic"
              value={diaBp}
              editMode={editMode}
              inputRef={bpDiastolic}
              nextRef={glucoseRef}
              inputContainerStyle={styles.inputFieldRight}
              returnKeyType="done"
              onChangeText={diaBpConvert}
              handleBlur={handleBlur}
              setFieldTouched={setFieldTouched}
            />
          </View>

          <Text style={styles.sectionTitle}>
            {translate("groupDetails.BloodSugar")}
          </Text>
          <ManualMetricInput
            name="glucose"
            labelKey="addManualHealthDataLabel.glucose"
            placeholderKey="addManualdataPlaceholder.glucose"
            value={glucose}
            editMode={editMode}
            inputRef={glucoseRef}
            onChangeText={glucoseConvert}
            onSubmitExtra={() => Keyboard.dismiss()}
            handleBlur={handleBlur}
            setFieldTouched={setFieldTouched}
          />
        </View>
      </TouchableWithoutFeedback>
    </Fragment>
  );

  return (
    <View style={styles.root}>
      <RNKeyboardView
        keyboardVerticalOffset={fontSize(180)}
        scrollProps={{
          refreshControl: (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ),
        }}
      >
        <SafeFormik
          validationSchema={validationSchema}
          enableReinitialize
          innerRef={formikRef}
          initialValues={{}}
        >
          {renderMonitoringForm}
        </SafeFormik>
      </RNKeyboardView>
    </View>
  );
};
