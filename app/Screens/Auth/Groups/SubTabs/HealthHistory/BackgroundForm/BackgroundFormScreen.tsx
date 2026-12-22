import React, { useState, useRef, useEffect } from "react";
import {
  Keyboard,
  Platform,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
  TextInput,
} from "react-native";

// import external libraries
import Snackbar from "react-native-snackbar";
import I18n from "i18n-js";
import moment from "moment";
import * as yup from "yup";
import { Formik, FormikProps } from "formik";

// import custom function
import { Button, InputHealth } from "@app/Components/index";
import { translate } from "@app/I18n/index";
import {
  getProfileBackground,
  postProfileBackground,
} from "@app/Services/Api/Groups";

// import custom styling & utils
import { styles } from "./styles";
import { color, fontSize } from "@app/Theme/index";
import RNKeyboardView from "@app/Components/CustomKeyboardView/CustomKeyboardView";
import { CheckBox } from "../../../../../../../Assets/svg/CheckBoxChecked";
import { CheckBoxUnCheck } from "../../../../../../../Assets/svg/CheckBoxUnChecked";
/**
 *  BackgroundValues Props
 */
interface BackgroundData {
  basicName?: string;
  basicEmail?: string;
  basicPhone?: string;
  basicAlt?: string;
  live_zipcode?: string;
  primary_physician?: string;
  primary_physician_phone?: string;
  primary_physician_phone_alt?: string;
  second_physician?: string;
  second_physician_phone?: string;
  second_physician_phone_alt?: string;
  emergency_contact?: string;
  emergency_contact_relationship?: string;
  emergency_contact_phone?: string;
  primary_caregiver?: string;
  primary_caregiver_phone?: string;
  primary_caregiver_phone_alt?: string;
  second_caregiver?: string;
  second_caregiver_phone?: string;
  second_caregiver_phone_alt?: string;
  primary_insurance?: string;
  primary_insurance_policy?: string;
  primary_insurance_phone?: string;
}

export interface BackgroundValues {
  basicName: string;
  basicEmail: string;
  basicPhone: string;
  basicAlt: string;
  live_zipcode: string;
  primaryName: string;
  primaryContact: string;
  primaryAlt: string;
  secondaryName: string;
  secondaryContact: string;
  secondaryAlt: string;
  emgName: string;
  emgRel: string;
  emgPhone: string;
  primaryCName: string;
  primaryCContact: string;
  primaryCAlt: string;
  secondaryCName: string;
  secondaryCContact: string;
  secondaryCAlt: string;
  policyIn: string;
  policy: string;
  policyPhone: string;
}
const CLEANABLE_BG_FIELDS: (keyof BackgroundData)[] = [
  "emergency_contact",
  "emergency_contact_phone",
  "emergency_contact_relationship",
  "live_zipcode",
  "primary_caregiver",
  "primary_caregiver_phone",
  "primary_caregiver_phone_alt",
  "primary_insurance",
  "primary_insurance_phone",
  "primary_insurance_policy",
  "primary_physician",
  "primary_physician_phone",
  "primary_physician_phone_alt",
  "second_caregiver",
  "second_caregiver_phone",
  "second_caregiver_phone_alt",
  "second_physician",
  "second_physician_phone",
  "second_physician_phone_alt",
];

const cleanBackgroundValue = (value: string | null | undefined): string =>
  value === "null" || value == null ? "" : value;

const sanitizeBackgroundItem = (val: BackgroundData): BackgroundData => {
  const sanitized: BackgroundData = { ...val };
  for (const field of CLEANABLE_BG_FIELDS) {
    sanitized[field] = cleanBackgroundValue(sanitized[field]);
  }
  return sanitized;
};

const re = /(\d{3})(\d{3})(\d{4})/;
const PHONE_RETURN_KEY: "done" | "next" = Platform.OS === "ios" ? "done" : "next";

const formatPhoneValue = (value: string | undefined): string =>
  (value ?? "").replace(re, (_, a, b, c) => `(${a}) ${b}-${c}`);

interface FieldConfig {
  name: keyof BackgroundValues;
  labelKey: string;
  placeholderKey: string;
  inputRef: React.RefObject<TextInput | null>;
  nextRef?: React.RefObject<TextInput | null>;
  isPhone?: boolean;
  returnKeyType?: "done" | "next";
  onSubmitExtra?: () => void;
}

interface SectionConfig {
  titleKey: string;
  leadingSpace?: boolean;
  fields: FieldConfig[];
}

interface BackgroundFieldProps extends FieldConfig {
  editMode: boolean;
  formik: FormikProps<BackgroundValues>;
}

const BackgroundField: React.FC<BackgroundFieldProps> = ({
  name,
  labelKey,
  placeholderKey,
  editMode,
  formik,
  inputRef,
  nextRef,
  isPhone = false,
  returnKeyType,
  onSubmitExtra,
}) => {
  const rawValue = formik.values[name] ?? "";
  const displayValue = isPhone ? formatPhoneValue(rawValue) : rawValue;
  const resolvedReturnKey = returnKeyType ?? (isPhone ? PHONE_RETURN_KEY : "next");

  return (
    <InputHealth
      {...(isPhone ? { maxLength: 14, keyboardType: "numeric" as const } : {})}
      style={editMode ? styles.darkInput : null}
      label={translate(labelKey)}
      value={displayValue}
      onChangeText={formik.handleChange(name)}
      onBlur={formik.handleBlur(name)}
      validation={() => {
        void formik.setFieldTouched(name);
      }}
      placeholderTextColor={color.palette.darkGray}
      error={formik.touched[name] && formik.errors[name]}
      ref={inputRef}
      onSubmitEditing={() => {
        nextRef?.current?.focus();
        onSubmitExtra?.();
      }}
      blurOnSubmit={false}
      returnKeyType={resolvedReturnKey}
      placeholder={translate(placeholderKey)}
      editable={editMode}
    />
  );
};

interface StatusHeaderBarProps {
  isLoader: boolean;
  editMode: boolean;
  isLoaderForm: boolean;
  bgTime: string;
  bgUpdateBy: string;
  onSave: () => void;
  onEdit: () => void;
}

const StatusHeaderBar: React.FC<StatusHeaderBarProps> = ({
  isLoader,
  editMode,
  isLoaderForm,
  bgTime,
  bgUpdateBy,
  onSave,
  onEdit,
}) => {
  if (isLoader) {
    return null;
  }

  return (
    <View style={styles.statusContainer}>
      <View>
        {editMode ? (
          <Button
            text="Save"
            style={styles.button}
            onPress={onSave}
            textStyle={styles.buttonTitle}
            isLoader={isLoaderForm}
            disabled={isLoaderForm}
          />
        ) : (
          <Button
            text="Edit"
            style={styles.buttonEdit}
            onPress={onEdit}
            textStyle={styles.buttonEditTitle}
            isLoader={isLoaderForm}
            disabled={isLoaderForm}
          />
        )}
      </View>
      {bgTime ? (
        <View style={[styles.status, { flex: 1, marginLeft: 4 }]}>
          <Text style={styles.statusText}>Last Updated: {bgTime}</Text>
          <Text style={styles.statusText}>(by {bgUpdateBy})</Text>
        </View>
      ) : null}
    </View>
  );
};

interface BackgroundSectionsProps {
  sections: SectionConfig[];
  editMode: boolean;
  formik: FormikProps<BackgroundValues>;
}

const BackgroundSections: React.FC<BackgroundSectionsProps> = ({
  sections,
  editMode,
  formik,
}) => (
  <>
    {sections.map((section) => (
      <React.Fragment key={section.titleKey}>
        <Text style={styles.sectionTitle}>
          {section.leadingSpace ? " " : ""}
          {translate(section.titleKey)}
        </Text>
        {section.fields.map((field) => (
          <BackgroundField
            key={field.name}
            {...field}
            editMode={editMode}
            formik={formik}
          />
        ))}
      </React.Fragment>
    ))}
  </>
);

interface DirectiveCheckboxProps {
  labelKey: string;
  checked: boolean;
  editMode: boolean;
  onToggle: () => void;
}

const DirectiveCheckbox: React.FC<DirectiveCheckboxProps> = ({
  labelKey,
  checked,
  editMode,
  onToggle,
}) => (
  <TouchableOpacity
    style={styles.checkBoxContainer}
    onPress={onToggle}
    activeOpacity={0.8}
    disabled={!editMode}
  >
    {checked ? (
      <CheckBox width={29} height={29} fill={color.secondary} />
    ) : (
      <CheckBoxUnCheck width={29} height={29} />
    )}
    <Text style={styles.checkBoxLabel}>{translate(labelKey)}</Text>
  </TouchableOpacity>
);
const validationSchema = yup.object().shape({
  primaryContact: yup.string().min(10, "Phone number is not valid"),
  primaryAlt: yup
    .string()

    .min(10, "Phone number is not valid"),
  secondaryContact: yup.string().min(10, "Phone number is not valid"),
  secondaryAlt: yup
    .string()

    .min(10, "Phone number is not valid"),
  emgPhone: yup
    .string()

    .min(10, "Phone number is not valid"),
  primaryCContact: yup
    .string()

    .min(10, "Phone number is not valid"),
  primaryCAlt: yup
    .string()

    .min(10, "Phone number is not valid"),
  secondaryCContact: yup
    .string()

    .min(10, "Phone number is not valid"),
  secondaryCAlt: yup.string().min(10, "Phone number is not valid"),
  policyPhone: yup
    .string()

    .min(10, "Phone number is not valid"),
});

/**
 * BackgroundFormScreen component
 */
export const BackgroundFormScreen: React.FC<{
  uniqueIds?: any;
  titles?: any;
  imageUrls?: any;
  activeTab?: any;
  setActiveTab: any;
}> = ({ uniqueIds, titles, imageUrls, activeTab, setActiveTab }) => {
  const [editMode, setEditMode] = useState(false);
  const [donor, setDonor] = useState(false);
  const [resus, setResus] = useState(false);
  const [transfusion, setTransfusion] = useState(false);
  const [isLoader, setIsLoader] = useState(false);
  const [isLoaderForm, setIsLoaderForm] = useState(false);
  const [bgData, setBgData] = useState<BackgroundData[]>([]);
  const [bgTime, setBgTime] = useState("");
  const [bgUpdateBy, setBgUpdateBy] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const basicName = useRef<TextInput>(null);
  const basicPhone = useRef<TextInput>(null);
  const basicEmail = useRef<TextInput>(null);
  const basicAlt = useRef<TextInput>(null);
  const live_zipcode = useRef<TextInput>(null);
  const primaryName = useRef<TextInput>(null);
  const primayPhone = useRef<TextInput>(null);
  const primaryAlt = useRef<TextInput>(null);
  const secondaryName = useRef<TextInput>(null);
  const secondaryPhone = useRef<TextInput>(null);
  const secondaryAlt = useRef<TextInput>(null);
  const emgName = useRef<TextInput>(null);
  const emgRel = useRef<TextInput>(null);
  const emgPhone = useRef<TextInput>(null);
  const primaryCName = useRef<TextInput>(null);
  const primaryCPhone = useRef<TextInput>(null);
  const primaryCAlt = useRef<TextInput>(null);
  const secondaryCName = useRef<TextInput>(null);
  const secondaryCPhone = useRef<TextInput>(null);
  const secondaryCAlt = useRef<TextInput>(null);
  const insurance = useRef<TextInput>(null);
  const policy = useRef<TextInput>(null);
  const policyPhone = useRef<TextInput>(null);

  let initialValue: BackgroundValues = {
    basicName: bgData[0]?.basicName?.trim() ?? "",
    basicEmail: bgData[0]?.basicEmail?.trim() ?? "",
    basicPhone: bgData[0]?.basicPhone?.trim() ?? "",
    basicAlt: bgData[0]?.basicAlt?.trim() ?? "",
    live_zipcode: bgData[0]?.live_zipcode?.trim() ?? "",

    primaryName: bgData[0]?.primary_physician?.trim() ?? "",
    primaryContact: bgData[0]?.primary_physician_phone?.trim() ?? "",
    primaryAlt: bgData[0]?.primary_physician_phone_alt?.trim() ?? "",

    secondaryName: bgData[0]?.second_physician?.trim() ?? "",
    secondaryContact: bgData[0]?.second_physician_phone?.trim() ?? "",
    secondaryAlt: bgData[0]?.second_physician_phone_alt?.trim() ?? "",

    emgName: bgData[0]?.emergency_contact?.trim() ?? "",
    emgRel: bgData[0]?.emergency_contact_relationship?.trim() ?? "",
    emgPhone: bgData[0]?.emergency_contact_phone?.trim() ?? "",

    primaryCName: bgData[0]?.primary_caregiver?.trim() ?? "",
    primaryCContact: bgData[0]?.primary_caregiver_phone?.trim() ?? "",
    primaryCAlt: bgData[0]?.primary_caregiver_phone_alt?.trim() ?? "",

    secondaryCName: bgData[0]?.second_caregiver?.trim() ?? "",
    secondaryCContact: bgData[0]?.second_caregiver_phone?.trim() ?? "",
    secondaryCAlt: bgData[0]?.second_caregiver_phone_alt?.trim() ?? "",

    policyIn: bgData[0]?.primary_insurance?.trim() ?? "",
    policy: bgData[0]?.primary_insurance_policy?.trim() ?? "",
    policyPhone: bgData[0]?.primary_insurance_phone?.trim() ?? "",
  };
  useEffect(() => {
    void profileBackgroundApiCall();
  }, []);

  const applyProfileBackgroundData = (objectList: any[]) => {
    const cleanedList = objectList.map(sanitizeBackgroundItem);
    const firstItem = objectList[0];

    setBgData(cleanedList);
    setBgUpdateBy(firstItem.userName);
    setDonor(firstItem.organ_donor == "true");
    setResus(firstItem.do_not_resuscitate == "true");
    setTransfusion(firstItem.no_blood_transfusion == "true");

    setBgTime(
      moment(firstItem.lastUpdatedTime).format("MMM DD, YYYY, hh:mm A"),
    );
  };

  const profileBackgroundApiCall = async () => {
    setIsLoader(true);

    try {
      const res = await getProfileBackground(uniqueIds);
      const objectList = res.data?.[0]?.objectList;

      if (!objectList?.length) {
        setBgData([]);
        return;
      }

      applyProfileBackgroundData(objectList);
    } catch {
      setBgData([]);
      Snackbar.show({
        text: I18n.t("EmptyView.somethingWentWrong"),
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: color.palette.lightGreen,
        textColor: color.palette.white,
        numberOfLines: 5,
      });
    } finally {
      setIsLoader(false);
    }
  };

  const callApi = (data: any) => {
    let ProfileData = {
      basicName: data.basicName,
      basicEmail: data.basicEmail,
      basicPhone: data.basicPhone,
      basicAlt: data.basicAlt,
      primary_physician: data.primaryName,
      primary_physician_phone: data.primaryContact,
      primary_physician_phone_alt: data.primaryAlt,
      second_physician: data.secondaryName,
      second_physician_phone: data.secondaryContact,
      second_physician_phone_alt: data.secondaryAlt,
      emergency_contact: data.emgName,
      emergency_contact_phone: data.emgPhone,
      emergency_contact_relationship: data.emgRel,
      primary_caregiver: data.primaryCName,
      primary_caregiver_phone: data.primaryCContact,
      primary_caregiver_phone_alt: data.primaryCAlt,
      second_caregiver: data.secondaryCName,
      second_caregiver_phone: data.secondaryCContact,
      second_caregiver_phone_alt: data.secondaryCAlt,
      primary_insurance: data.policyIn,
      primary_insurance_phone: data.policyPhone,
      primary_insurance_policy: data.policy,
      live_zipcode: data.live_zipcode,
      do_not_resuscitate: data.doNotResuscite,
      organ_donor: data.organDonor,
      no_blood_transfusion: data.noBloodTransfusion,
    };

    const formData = new FormData();
    formData.append("ProfileData", JSON.stringify(ProfileData));
    formData.append("profile", uniqueIds);

    setIsLoaderForm(true);

    postProfileBackground(formData)
      .then((res) => {
        setIsLoaderForm(false);
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            Snackbar.show({
              text: I18n.t("background.backgroundSuccessfully"),
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: color.palette.lightGreen,
              textColor: color.palette.white,
              numberOfLines: 5,
            });
            void profileBackgroundApiCall();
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
    setEditMode(false);
  };

  const clearState = () => {
    setRefreshing(false);
    setIsLoader(true);
    setBgData([]);
    setEditMode(false);
    setBgUpdateBy("");
    setBgTime("");

    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      void profileBackgroundApiCall();
    }, 1000);
  };

  const keyboardAction = () => {
    Keyboard.dismiss();
  };

  const sections: SectionConfig[] = [
    {
      titleKey: "background.basicSection",
      fields: [
        {
          name: "basicName",
          labelKey: "backgroundLabel.basicName",
          placeholderKey: "backgroundPlaceholder.basicName",
          inputRef: basicName,
          nextRef: basicEmail,
        },
        {
          name: "basicEmail",
          labelKey: "backgroundLabel.basicEmail",
          placeholderKey: "backgroundPlaceholder.basicEmail",
          inputRef: basicEmail,
          nextRef: basicPhone,
        },
        {
          name: "basicPhone",
          labelKey: "backgroundLabel.basicPhone",
          placeholderKey: "backgroundPlaceholder.basicPhone",
          inputRef: basicPhone,
          nextRef: basicAlt,
          isPhone: true,
        },
        {
          name: "basicAlt",
          labelKey: "backgroundLabel.basicAlt",
          placeholderKey: "backgroundPlaceholder.basicAlt",
          inputRef: basicAlt,
          nextRef: live_zipcode,
          isPhone: true,
        },
        {
          name: "live_zipcode",
          labelKey: "backgroundLabel.zip",
          placeholderKey: "backgroundPlaceholder.zip",
          inputRef: live_zipcode,
          nextRef: primaryName,
        },
      ],
    },
    {
      titleKey: "background.primary1",
      leadingSpace: true,
      fields: [
        {
          name: "primaryName",
          labelKey: "backgroundLabel.ph1",
          placeholderKey: "backgroundPlaceholder.ph1",
          inputRef: primaryName,
          nextRef: primayPhone,
        },
        {
          name: "primaryContact",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: primayPhone,
          nextRef: primaryAlt,
          isPhone: true,
        },
        {
          name: "primaryAlt",
          labelKey: "backgroundLabel.ph1Alt",
          placeholderKey: "backgroundPlaceholder.ph1Alt",
          inputRef: primaryAlt,
          nextRef: secondaryName,
          isPhone: true,
        },
      ],
    },
    {
      titleKey: "background.secondary1",
      leadingSpace: true,
      fields: [
        {
          name: "secondaryName",
          labelKey: "backgroundLabel.ph1",
          placeholderKey: "backgroundPlaceholder.ph2",
          inputRef: secondaryName,
          nextRef: secondaryPhone,
        },
        {
          name: "secondaryContact",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: secondaryPhone,
          nextRef: secondaryAlt,
          isPhone: true,
        },
        {
          name: "secondaryAlt",
          labelKey: "backgroundLabel.ph1Alt",
          placeholderKey: "backgroundPlaceholder.ph1Alt",
          inputRef: secondaryAlt,
          nextRef: emgName,
          isPhone: true,
        },
      ],
    },
    {
      titleKey: "background.emeregency",
      leadingSpace: true,
      fields: [
        {
          name: "emgName",
          labelKey: "backgroundLabel.emContact",
          placeholderKey: "backgroundPlaceholder.emContact",
          inputRef: emgName,
          nextRef: emgRel,
        },
        {
          name: "emgRel",
          labelKey: "backgroundLabel.rel",
          placeholderKey: "backgroundPlaceholder.rel",
          inputRef: emgRel,
          nextRef: emgPhone,
        },
        {
          name: "emgPhone",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: emgPhone,
          nextRef: primaryCName,
          isPhone: true,
        },
      ],
    },
    {
      titleKey: "background.primary2",
      fields: [
        {
          name: "primaryCName",
          labelKey: "backgroundLabel.ph1",
          placeholderKey: "backgroundPlaceholder.caregiver",
          inputRef: primaryCName,
          nextRef: primaryCPhone,
        },
        {
          name: "primaryCContact",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: primaryCPhone,
          nextRef: primaryCAlt,
          isPhone: true,
        },
        {
          name: "primaryCAlt",
          labelKey: "backgroundLabel.ph1Alt",
          placeholderKey: "backgroundPlaceholder.ph1Alt",
          inputRef: primaryCAlt,
          nextRef: secondaryCName,
          isPhone: true,
        },
      ],
    },
    {
      titleKey: "background.secondary2",
      fields: [
        {
          name: "secondaryCName",
          labelKey: "backgroundLabel.ph1",
          placeholderKey: "backgroundPlaceholder.caregiver2",
          inputRef: secondaryCName,
          nextRef: secondaryCPhone,
        },
        {
          name: "secondaryCContact",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: secondaryCPhone,
          nextRef: secondaryCAlt,
          isPhone: true,
        },
        {
          name: "secondaryCAlt",
          labelKey: "backgroundLabel.ph1Alt",
          placeholderKey: "backgroundPlaceholder.ph1Alt",
          inputRef: secondaryCAlt,
          nextRef: insurance,
          isPhone: true,
        },
      ],
    },
    {
      titleKey: "background.insurance",
      fields: [
        {
          name: "policyIn",
          labelKey: "backgroundLabel.policyPrimary",
          placeholderKey: "backgroundPlaceholder.policyIn",
          inputRef: insurance,
          nextRef: policy,
        },
        {
          name: "policy",
          labelKey: "backgroundLabel.policy",
          placeholderKey: "backgroundPlaceholder.policy",
          inputRef: policy,
          nextRef: policyPhone,
        },
        {
          name: "policyPhone",
          labelKey: "backgroundLabel.ph1Phone",
          placeholderKey: "backgroundPlaceholder.ph1Phone",
          inputRef: policyPhone,
          nextRef: policy,
          isPhone: true,
          returnKeyType: "done",
          onSubmitExtra: () => Keyboard.dismiss(),
        },
      ],
    },
  ];

  const renderFormContent = (formik: FormikProps<BackgroundValues>) => (
    <>
      <StatusHeaderBar
        isLoader={isLoader}
        editMode={editMode}
        isLoaderForm={isLoaderForm}
        bgTime={bgTime}
        bgUpdateBy={bgUpdateBy}
        onSave={() => {
          keyboardAction();
          formik.handleSubmit();
        }}
        onEdit={() => setEditMode(true)}
      />

      <View style={styles.section}>
        <BackgroundSections
          sections={sections}
          editMode={editMode}
          formik={formik}
        />

        <Text style={styles.sectionTitle}>
          {" "}
          {translate("background.advance")}
        </Text>
        <View style={styles.checkBoxSection}>
          <DirectiveCheckbox
            labelKey="backgroundLabel.resus"
            checked={resus}
            editMode={editMode}
            onToggle={() => setResus(!resus)}
          />
          <DirectiveCheckbox
            labelKey="backgroundLabel.donor"
            checked={donor}
            editMode={editMode}
            onToggle={() => setDonor(!donor)}
          />
          <DirectiveCheckbox
            labelKey="backgroundLabel.transfusion"
            checked={transfusion}
            editMode={editMode}
            onToggle={() => setTransfusion(!transfusion)}
          />
        </View>
        {editMode ? (
          <View style={styles.buttonContainer}>
            <Button
              text="Cancel"
              style={styles.cancel}
              onPress={() => {
                setEditMode(false);
                formik.resetForm();
              }}
              textStyle={styles.buttonTitle}
              isLoader={isLoaderForm}
              disabled={isLoaderForm}
            />
          </View>
        ) : null}
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      <RNKeyboardView
        keyboardVerticalOffset={fontSize(170)}
        scrollProps={{
          refreshControl: (
            <RefreshControl refreshing={refreshing} onRefresh={clearState} />
          ),
        }}
      >
        <Formik
          validationSchema={validationSchema}
          enableReinitialize
          initialValues={initialValue}
          onSubmit={(values: any) => {
            keyboardAction();
            const backgroundData = {
              ...values,
              doNotResuscite: resus,
              organDonor: donor,
              noBloodTransfusion: transfusion,
            };
            callApi(backgroundData);
          }}
        >
          {renderFormContent}
        </Formik>
      </RNKeyboardView>
    </View>
  );
};
