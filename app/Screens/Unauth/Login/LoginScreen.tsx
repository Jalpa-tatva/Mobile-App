import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Linking,
  Keyboard,
  TextInput,
  Platform,
  useWindowDimensions,
  View,
  StatusBar,
  TouchableOpacity,
  Image,
} from "react-native";

// External libraries
import InAppBrowser from "react-native-inappbrowser-reborn";
import { Config } from "react-native-config";
import { Formik } from "formik";
import * as yup from "yup";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import DeviceInfo from "react-native-device-info";
import * as Keychain from "react-native-keychain";
import ReactNativeBiometrics from "react-native-biometrics";
import { checkDeviceSecurity } from "@app/Utils/DeviceSecurity";

// Components & Context
import { Input, Button, Text } from "@app/Components";
import ShowImage from "@app/Components/FastImage/ShowImage";
import { useRedux } from "@app/Redux/hooks";
import { loginDetail } from "@app/Redux/Reducer/LoginReducer";
import {
  getAllBiometricUsers,
  getUserCredentials,
  removeBiometric,
  saveCredentials,
  saveotherUserDetail,
  saveUserIdentifier,
  setBiometricPromptShown,
  verifyBiometric,
  biometricPermission,
  checkBiometricAvailability,
} from "@app/Components/Biometric/Biometric";
import { BiometricEnableModal } from "@app/Components/AlertBox/BiometricAlert";

// Services & Utils
import { checkAuthorization, saveDeviceToken } from "@app/Services/Api/Auth";
import { showErrorMessage } from "@app/Utils/CommonFunction";
import { translate } from "@app/I18n/translate";

// Constants
import I18n from "@app/I18n/I18n";
import { MODULES, STACK } from "../../../Constants";
import { assets, splashScreenAssets } from "../../../../Assets/images";

// Styles & Theme
import {
  FullContainer,
  ScreenContainer,
  TopImageContainer1,
  LogoIcon,
  LogoIcon1,
  TitleContainer,
  TitleText,
  TextInputStyle,
  styleLable,
  ButtonContainer,
  BottonTitle,
  ForgotContainer,
  ForgotText,
  BottomContainer,
  BottomTextLeft,
  BottomTextRight,
  styles,
  ResponsiveView,
} from "./LoginScreenStyle";
import { color, fontSize } from "@app/Theme";
import styleConfig from "@app/Theme/styleConfig";
import { content } from "@app/Utils/String";
import { loadString, saveString } from "@app/Utils/Storage";
import {
  getSecureFCMToken,
  saveLoginUserCredentials,
} from "@app/Utils/Keychain";
import { requestNotificationPermission } from "@app/Utils/Permissions/Permission";
import { requestUserPermission } from "@app/Utils/PushnotificationsHelper";
import RNKeyboardView from "@app/Components/CustomKeyboardView/CustomKeyboardView";
import { KEYCHAIN_SERVICES } from "@app/Types/Biometric.type";

// Validation Schema
const validationSchema = yup.object().shape({
  email: yup
    .string()
    .label(I18n.t("signIn.email"))
    .email(I18n.t("signIn.enterEmailValid"))
    .required(I18n.t("signIn.emailRequired")),
  password: yup
    .string()
    .label(I18n.t("signIn.password"))
    .required(I18n.t("signIn.passwordRequired")),
});

// Types
interface LoginValues {
  email: string;
  password: string;
}

type browserRes = {
  type?: string;
  url?: string;
};

/**
 * LoginScreen Component
 */
const biometrics = new ReactNativeBiometrics();
export const LoginScreen: React.FC = () => {
  const hasRequestedNotificationPermission = useRef(false);
  const { width, height } = useWindowDimensions();
  const isLandscapeTablet = width > height;
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { groups } = content;
  const { dispatches } = useRedux([groups.dispatch]);
  const deviceId = DeviceInfo.getDeviceId();
  const emailInput = useRef<TextInput>(null);
  const passwordInput = useRef<TextInput>(null);
  const [showBiometric, setShowBiometric] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [authStatus, setAuthStatus] = useState<any>("");
  const [isLoader, setIsLoader] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(true);
  const [biometricCred, setBiometricCred] = useState<any>();
  const initialValues: LoginValues = { email: "", password: "" };
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);
  const [isBiometricLocked, setIsBiometricLocked] = useState(false);

  // When iOS locks biometrics (LAError -8), show a 30s countdown on the login screen.
  // After countdown completes, re-enable the "Login with biometric" option.
  useEffect(() => {
    if (!isBiometricLocked || lockoutSecondsLeft <= 0) return () => {};

    const intervalId = setInterval(() => {
      setLockoutSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isBiometricLocked, lockoutSecondsLeft]);

  useEffect(() => {
    if (isBiometricLocked && lockoutSecondsLeft === 0) {
      setIsBiometricLocked(false);
      if (authStatus === "lock") setAuthStatus("");
    }
  }, [isBiometricLocked, lockoutSecondsLeft, authStatus]);

  const getUserCred = async () => {
    try {
      const security = await checkDeviceSecurity();
      if (!security.isSecure) {
        setBiometricCred({});
        return;
      }

      const creds = await Keychain.getGenericPassword({
        service: KEYCHAIN_SERVICES.USER_IDENTIFIER,
      });
      if (!creds) return;

      const last_user_login = JSON.parse(creds?.password);

      const res = await getUserCredentials(last_user_login?.email);
      if (res?.user?.biometric !== null) {
        setBiometricCred(res.user);
      }
    } catch (error) {
      console.log("error while storing biometric credentials", error);
      if (__DEV__) {
        console.log("Biometric credential retrieval error");
      }
      setBiometricCred({});
    }
  };

  // Lifecycle: Initial load and navigation listeners
  useEffect(() => {
    const unsubscribeBlur = navigation.addListener("blur", () => {
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );

      return () => backHandler.remove();
    });

    return unsubscribeBlur;
  }, []);

  const handlePermission = useCallback(() => {
    if (hasRequestedNotificationPermission.current) return;
    hasRequestedNotificationPermission.current = true;

    requestAnimationFrame(() => {
      setTimeout(async () => {
        try {
          const permissionGranted = await requestNotificationPermission();
          console.log("permissionGranted status", permissionGranted);
          if (__DEV__) {
            console.log("permissionGranted status", permissionGranted);
          }
          await requestUserPermission();
        } catch (error) {
          console.log("Error requesting notification permission:", error);
          if (__DEV__) {
            console.log("Error requesting notification permission");
          }
        }
      }, 600);
    });
  }, []);

  useEffect(() => {
    const unsubscribeFocus = navigation.addListener("focus", () => {
      handlePermission();
      void getUserCred();
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );

      return () => backHandler.remove();
    });

    return unsubscribeFocus;
  }, [handlePermission, navigation]);

  const backAction = () => {
    BackHandler.exitApp();
    return true;
  };

  const loginByFingerprint = async () => {
    const security = await checkDeviceSecurity();
    if (!security.isSecure) {
      setBiometricCred({});
      if (biometricCred?.email) {
        void removeBiometric(biometricCred.email);
      }
      showErrorMessage(
        translate("securityAlert.biometricDisabledMessage") ||
          "Biometric authentication is disabled on insecure/rooted devices.",
      );
      return;
    }

    const lockKey = `lock-${biometricCred?.email}`;
    const lockStatus = await loadString(lockKey);

    setAuthStatus("");

    const verifyStatus = await verifyBiometric(
      biometricCred?.public_key,
      biometricCred?.user_id,
      biometricCred?.email,
    );

    if (biometricCred?.biometric?.enabled && verifyStatus === true) {
      await loginApiCall(
        biometricCred?.email,
        biometricCred?.password,
        biometricCred?.biometric?.enabled,
      );
      return;
    }

    if (verifyStatus === "cancel") {
      setAuthStatus("cancel");
      setShowModel(true);
      return;
    }

    if (verifyStatus === "lock" && !lockStatus) {
      setAuthStatus("lock");
      setIsBiometricLocked(true);
      setLockoutSecondsLeft(30);

      // save lock only once

      await saveString(lockKey, "true");

      return;
    }

    setAuthStatus("");
  };

  useEffect(() => {
    const checkSecurity = async () => {
      try {
        const result = await checkDeviceSecurity();
        if (!result.isSecure && __DEV__) {
          console.warn(
            "[Security] Device security threats detected:",
            result.threats,
          );
        }
      } catch (_) {
        // Safe fallback
      }
    };
    void checkSecurity();
  }, []);

  const saveBiometric = async (biometricData: any) => {
    const { available, email } = biometricData;

    // Check device integrity before enrolling biometric authentication
    const security = await checkDeviceSecurity();
    if (!security.isSecure) {
      if (__DEV__) {
        console.warn(
          "[Security] Biometrics enrollment skipped due to unsecure/rooted environment",
        );
      }
      navigation.replace(STACK.RootStack);
      return;
    }

    const { user } = await getUserCredentials(email);

    if (!user?.email) {
      setBiometricCred(user);
    }

    const check = user?.biometric?.asked;

    if (available && !check) {
      await setBiometricPromptShown(email);
      setShowBiometric(true);
      setBiometricCred(biometricData);
    } else {
      navigation.replace(STACK.RootStack);
    }
  };

  // API Call
  const loginApiCall = async (
    email: string,
    password: string,
    biometric?: boolean,
  ) => {
    if (!biometric) {
      setIsLoader(true);
    }

    try {
      const response = await checkAuthorization(email, password);

      const data = response?.data?.[0]?.objectList?.[0];

      if (!data?.userUniqueId) {
        showErrorMessage(I18n.t("signIn.loginError"));
        return;
      }
      const fcmtoken = await getSecureFCMToken().catch(() => null);

      const userData = {
        email,
        password,
        isLogedIn: true,
        userUniqueId: data.userUniqueId,
        userImageUrl: data?.userImageUrl ?? "",
        user_name: data?.userName ?? "",
      };

      const security = await checkDeviceSecurity();
      if (security.isSecure) {
        await saveLoginUserCredentials(email, password);
      }
      dispatches(loginDetail(userData));

      // Save FCM token (do not block login if it fails)
      if (fcmtoken) {
        try {
          const tokenData = {
            uniqueId: data.userUniqueId,
            token: fcmtoken,
            type: "Login",
          };

          console.log("Token Request:", tokenData);

          const tokenResponse = await saveDeviceToken(tokenData);

          if (tokenResponse?.data?.length > 0) {
            console.log("Token saved successfully");
          } else {
            console.log("Token save response is empty");
          }
        } catch (tokenError) {
          console.log("saveDeviceToken Error:", tokenError);
        }
      }

      // Save biometric information (do not block login)
      try {
        if (!security.isSecure) {
          navigation.replace(STACK.RootStack);
        } else {
          const { available = false } = await checkBiometricAvailability();

          console.log("AVAILABLE BIOMETRIC:", available);

          const biometricData = {
            available,
            email,
            password,
            user_name: data?.userName ?? "",
            user_id: data.userUniqueId,
            device_id: deviceId ?? "",
            platform: Platform.OS,
          };

          await saveUserIdentifier(biometricData);
          void saveBiometric(biometricData);
        }
      } catch (biometricError) {
        console.log("Biometric Error:", biometricError);
      }

      // navigation.replace(STACK.RootStack);
    } catch (error: any) {
      console.log("Login Error:", error);

      showErrorMessage(
        error?.response?.data?.message || I18n.t("signIn.loginError"),
      );
    } finally {
      setIsLoader(false);
    }
  };

  // Handlers
  const onFormSubmit = useCallback(async (values: LoginValues) => {
    if (values.email && values.password) {
      Keyboard.dismiss();
      if (!__DEV__) {
        const security = await checkDeviceSecurity();
        if (!security.isSecure) {
          showErrorMessage(
            translate("securityAlert.description") ||
              "Login is blocked on rooted or jailbroken devices.",
          );
          return;
        }
      }
      await loginApiCall(values.email.toLowerCase(), values.password, false);
    }
  }, []);

  const onSubmitEditing = useCallback((type?: string) => {
    if (type === "email") {
      passwordInput.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }, []);

  const updatePinStatus = useCallback(() => {
    setPasswordVisible((prev) => !prev);
  }, []);

  const navigateToSignup = useCallback(() => {
    navigation.navigate(MODULES.SignUp);
  }, []);

  const resetPassword = async (resetLink: string) => {
    try {
      if (await InAppBrowser.isAvailable()) {
        const result: browserRes = await InAppBrowser.open(resetLink);
        if (result?.type === "success" && result?.url) {
          void Linking.openURL(result.url);
        }
      } else {
        void Linking.openURL(resetLink);
      }
    } catch (error: any) {
      showErrorMessage(error?.message);
    }
  };

  const onYes = async (active?: string) => {
    setAuthStatus("");
    setShowBiometric(false);
    const {
      available,
      email,
      password,
      user_name,
      user_id,
      device_id,
      platform,
    } = biometricCred;

    const status = await biometricPermission({
      available,
      email,
      password,
      user_name,
      user_id,
      device_id,
      platform,
      title: translate("BIOMETRIC.PROMPT_TITLE"),
    });
    setAuthStatus(status);

    if (status === true) {
      navigation.replace(STACK.RootStack);
    } else if (status === "cancel") {
      setShowModel(true);
    } else if (status === "lock") {
      setIsBiometricLocked(true);
      setLockoutSecondsLeft(30);
    }
  };

  const onYesOther = async () => {
    setShowModel(false);

    if (authStatus === "cancel") {
      const security = await checkDeviceSecurity();
      if (!security.isSecure) {
        setBiometricCred({});
        showErrorMessage(
          translate("securityAlert.biometricDisabledMessage") ||
            "Biometric authentication is disabled on insecure/rooted devices.",
        );
        return;
      }

      const permissionAsk = await biometrics.simplePrompt({
        promptMessage: translate("BIOMETRIC.AUTH_PROMPT"),
      });

      const { email, password, user_name, user_id, device_id, platform } =
        biometricCred;

      if (permissionAsk) {
        setAuthStatus("");
        await saveCredentials(
          email,
          password,
          user_name,
          user_id,
          device_id,
          platform,
        );
        if (
          biometricCred?.biometric?.enabled &&
          permissionAsk?.success === true
        ) {
          await loginApiCall(
            biometricCred?.email,
            biometricCred?.password,
            biometricCred?.biometric?.enabled,
          );
          return;
        }
      } else {
        console.log("my permission ask", permissionAsk);
        if (__DEV__) {
          console.log("biometric permission not granted");
        }
      }
    }
  };

  const onNoOther = () => {
    setShowModel(false);
  };

  const onNo = async () => {
    const existingStore = await getAllBiometricUsers(biometricCred?.email);
    void saveotherUserDetail(existingStore, biometricCred?.email, false);
    setShowBiometric(false);
    navigation.replace(STACK.RootStack);
  };

  // Render
  return (
    <View testID="LoginScreen" style={FullContainer}>
      <StatusBar backgroundColor={color.secondary} barStyle="dark-content" />
      {showBiometric && (
        <BiometricEnableModal
          visible={showBiometric}
          onYes={() => onYes()}
          onNo={() => onNo()}
          title={translate("BIOMETRIC.ENABLE_TITLE")}
          subTitle={translate("BIOMETRIC.ENABLE_MESSAGE")}
          yesText={translate("BIOMETRIC.ENABLE_BUTTON")}
          cancelText={translate("BIOMETRIC.CANCEL_BUTTON")}
        />
      )}
      {showModel && (
        <BiometricEnableModal
          visible={showModel}
          onYes={() => onYesOther()}
          onNo={() => onNoOther()}
          title={translate("BIOMETRIC.BIOMETRICCANCELTITLE")}
          subTitle={translate("BIOMETRIC.BIOMETRICCANCEL")}
          yesText={translate("BIOMETRIC.OK")}
        />
      )}
      <RNKeyboardView
        keyboardVerticalOffset={
          styleConfig?.isIphone ? fontSize(60) : fontSize(56)
        }
      >
        <View style={[isLandscapeTablet && ResponsiveView]}>
          <View style={ScreenContainer}>
            <View style={TopImageContainer1}>
              <ShowImage
                imageStyle={{ ...LogoIcon, ...LogoIcon1 }}
                source={splashScreenAssets.splashBottomImage}
                resizeMode="contain"
              />
            </View>
            <View style={TitleContainer}>
              <Text style={TitleText}>{`${
                biometricCred?.biometric?.enabled && biometricCred?.user_name
                  ? `${translate("signIn.hi")} ${
                      biometricCred?.user_name
                    }, ${translate("signIn.loginToApp")}`
                  : `${translate("signIn.loginToApp")}`
              }`}</Text>
            </View>

            <Formik
              validationSchema={validationSchema}
              initialValues={initialValues}
              onSubmit={onFormSubmit}
            >
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldTouched,
                touched,
                values,
                errors,
              }) => (
                <View style={styles.subWrapper}>
                  <Input
                    dataTestId="email"
                    label={translate("signIn.EmailLbl")}
                    mandatory={false}
                    leftIcon={assets.user}
                    style={TextInputStyle}
                    styleLable={styleLable}
                    styleWrapper={styles.inputWrapper}
                    value={values.email}
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    validation={() => setFieldTouched("email")}
                    error={touched.email && errors.email}
                    ref={emailInput}
                    onSubmitEditing={() => onSubmitEditing("email")}
                    blurOnSubmit={false}
                    returnKeyType="next"
                    placeholder={translate("signIn.enterEmailAddress")}
                  />

                  <Input
                    dataTestId="password"
                    label={translate("signIn.PasswordLbl")}
                    mandatory={false}
                    leftIcon={assets.lock}
                    style={TextInputStyle}
                    styleLable={styleLable}
                    styleWrapper={styles.inputWrapper}
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    validation={() => setFieldTouched("password")}
                    error={touched.password && errors.password}
                    ref={passwordInput}
                    onSubmitEditing={() => onSubmitEditing()}
                    blurOnSubmit={false}
                    secureTextEntry={passwordVisible}
                    passwordVisible={passwordVisible}
                    onPressPassword={updatePinStatus}
                    returnKeyType="done"
                    placeholder={translate("signIn.enterPassword")}
                  />
                  {biometricCred?.biometric?.enabled && (
                    <>
                      {isBiometricLocked && lockoutSecondsLeft > 0 ? (
                        <View style={styles.loginWithBio}>
                          <Image
                            source={assets.biometric}
                            style={styles.biometricImg}
                            tintColor={color.secondary}
                          />

                          <Text style={styles.biometricLabel}>
                            {`Try again in ${lockoutSecondsLeft}s`}
                          </Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          onPress={() => loginByFingerprint()}
                          style={styles.loginWithBio}
                        >
                          <Image
                            source={assets.biometric}
                            style={styles.biometricImg}
                            tintColor={color.secondary}
                          />
                          <Text style={styles.biometricLabel}>
                            {translate("signIn.loginUsingFingerprint")}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}

                  <Button
                    testID="login"
                    tx="signIn.login"
                    onPress={() => handleSubmit()}
                    isLoader={isLoader}
                    style={ButtonContainer}
                    textStyle={BottonTitle}
                  />

                  <TouchableOpacity
                    testID="forgotPassword"
                    style={ForgotContainer}
                    onPress={() =>
                      resetPassword(`${Config.BASE_URL}/login/reset?app=true`)
                    }
                  >
                    <Text tx="signIn.forgotPassword" style={ForgotText} />
                  </TouchableOpacity>
                </View>
              )}
            </Formik>
          </View>

          <View style={BottomContainer}>
            <Text tx="signIn.createAc" style={BottomTextLeft} />
            <TouchableOpacity onPress={navigateToSignup}>
              <Text tx="signIn.signUp" style={BottomTextRight} />
            </TouchableOpacity>
          </View>
        </View>
        {/* {biometricCred?.biometric?.enabled && (
            <View style={Fingerprint_view}>
              <Icon
                name="fingerprint"
                size={fontSize(22)}
                color={color.placeholder}
              />
              {/* onPress={() => loginByFingerprint()} */}
        {/* <TouchableOpacity
                onPress={() => loginByFingerprint()}
                activeOpacity={0.5}
              >
                <Text style={FingerprintTxt}>
                  {translate("signIn.loginUsingFingerprint")}
                </Text>
              </TouchableOpacity>
            </View>
          )} */}
      </RNKeyboardView>
    </View>
  );
};
