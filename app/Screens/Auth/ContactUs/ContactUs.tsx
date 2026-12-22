import {
  View,
  Platform,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  Image,
  BackHandler,
  TextInput,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";

// Import the external libraries
import DeviceInfo from "react-native-device-info";
import { Formik } from "formik";
import * as yup from "yup";
import md5 from "md5";

import ImagePicker from "react-native-image-crop-picker";
import Icon from "react-native-vector-icons/FontAwesome";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import RNFetchBlob from "rn-fetch-blob";
import uuid from "react-native-uuid";
import NetInfo from "@react-native-community/netinfo";

// Import the styles, theme and component
import Config from "react-native-config";
import { Button, Header, Input } from "@app/Components";
import { translate } from "@app/I18n";
import { SafeRBSheet, useRBSheetRef } from "@app/Constants";
import { style } from "./style";
import { color, fontSize } from "@app/Theme";
import { content } from "@app/Utils/String";
import I18n from "@app/I18n/I18n";
import useAppNavigation from "@app/Navigation/navigation";
import { useRedux } from "@app/Redux/hooks";
import { showErrorMessage, showSuccessMessage } from "@app/Utils/CommonFunction";
import { tabStatus } from "@app/Redux/Reducer/ActiveTabReducer";

export interface RegionValues {
  title: string;
  description: string;
  userName: string;
  email: string;
  deviceType: string;
  model: string;
}

interface ContactImage {
  id: string;
  uri: string;
  uploadPath: string;
  width?: number;
  height?: number;
  mime?: string;
  filename: string;
}

const MAX_ATTACHMENTS = 5;
const IMAGE_MAX_WIDTH = 1280;
const IMAGE_MAX_HEIGHT = 1280;
const IMAGE_QUALITY = 0.72;
const CONTACT_US_TIMEOUT = 90000;

const validationSchema = yup.object().shape({
  title: yup.string().trim().required(translate("contactUsValidation.title")),
  description: yup
    .string()
    .trim()
    .required(translate("contactUsValidation.desc")),
  email: yup
    .string()
    .email()
    .required(translate("signUpFormsValidation.emailAddress")),
});
const { groups } = content;
const ContactUs = () => {
  const navigation = useAppNavigation();
  const actionSheetRef = useRBSheetRef();
  const [isLoader, setIsLoader] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { groups } = content;
  const { login_detail, dispatches, profile_detail, drawer_status } = useRedux([
    groups.loginDetail,
    groups.dispatch,
    groups.profileDetail,
    groups.drawerStatus,
  ]);
  const [images, setImages] = useState<ContactImage[]>([]);
  const [extraHeight, setExtraHeight] = useState(20);
  const isSubmittingRef = useRef(false);
  const imagesRef = useRef<ContactImage[]>([]);
  const backHandlerRef = useRef<any>(null);
  const initialValue: RegionValues = {
    title: "",
    description: "",
    userName: login_detail?.user_name,
    email: login_detail?.email,
    deviceType: Platform.OS,
    model: DeviceInfo.getModel(),
  };

  const title = useRef(null);
  const detail = useRef<TextInput>(null);

  const getDisplayUri = (path: string) => {
    if (
      path.startsWith("file://") ||
      path.startsWith("content://") ||
      path.startsWith("http")
    ) {
      return path;
    }

    return `file://${path}`;
  };

  const getUploadPath = (path: string) =>
    path.startsWith("file://") ? path.replace("file://", "") : path;

  const getImageExtension = (image: any) => {
    const path = image?.path || image?.uri || "";
    const pathExtension = path.split("?")[0].split(".").pop();

    if (pathExtension && pathExtension.length <= 5) {
      return pathExtension.toLowerCase();
    }

    return image?.mime?.split("/")[1] || "jpg";
  };

  const buildImageObject = (image: any): ContactImage | null => {
    const path = image?.path || image?.uri;

    if (!path) {
      return null;
    }

    const extension = getImageExtension(image);

    return {
      id: String(uuid.v4()),
      uri: getDisplayUri(path),
      uploadPath: getUploadPath(path),
      width: image?.width,
      height: image?.height,
      mime: image?.mime || "image/jpeg",
      filename: `${uuid.v4()}.${extension}`,
    };
  };

  const addImages = (selectedImages: any[]) => {
    const newImages = selectedImages
      .map(buildImageObject)
      .filter(Boolean) as ContactImage[];

    if (!newImages.length) {
      showErrorMessage(translate("contactUsValidation.imageProcessingError"));
      return;
    }

    setImages((prev) => {
      const existingPaths = new Set(prev.map((image) => image.uploadPath));
      const uniqueImages = newImages.filter(
        (image) => !existingPaths.has(image.uploadPath),
      );
      const duplicateImages = newImages.filter((image) =>
        existingPaths.has(image.uploadPath),
      );
      const availableSlots = MAX_ATTACHMENTS - prev.length;
      const acceptedImages = uniqueImages.slice(0, availableSlots);
      const droppedImages = [
        ...duplicateImages,
        ...uniqueImages.slice(availableSlots),
      ];
      const nextImages = [...prev, ...acceptedImages];

      if (prev.length + uniqueImages.length > MAX_ATTACHMENTS) {
        showErrorMessage(translate("contactUsValidation.imageLimit"));
      }

      cleanImageFiles(droppedImages);

      imagesRef.current = nextImages;
      return nextImages;
    });
  };

  const cleanImageFiles = (imageList: ContactImage[]) => {
    imageList.forEach((image) => {
      if (image.uploadPath) {
        ImagePicker.cleanSingle(image.uploadPath).catch(() => {});
      }
    });
  };

  const getContactErrorMessage = (error: any) => {
    const message = `${error?.message || error || ""}`.toLowerCase();

    if (message.includes("timed out") || message.includes("timeout")) {
      return translate("contactUsValidation.timeout");
    }

    if (
      message.includes("network") ||
      message.includes("unable to resolve host")
    ) {
      return translate("common.NoInternet");
    }

    return translate("common.somethingWentWrong");
  };

  const removeImage = (imageId: string) => {
    setImages((prev) => {
      const imageToRemove = prev.find((image) => image.id === imageId);

      if (imageToRemove?.uploadPath) {
        cleanImageFiles([imageToRemove]);
      }

      const nextImages = prev.filter((image) => image.id !== imageId);
      imagesRef.current = nextImages;

      return nextImages;
    });
  };

  const contactUsApiCall = async (
    values: RegionValues,
    selectedImages: ContactImage[],
  ) => {
    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;

    try {
      setIsLoader(true);

      const networkState = await NetInfo.fetch();

      if (!networkState.isConnected) {
        showErrorMessage(translate("common.NoInternet"));
        return;
      }

      const date = new Date().getDate();
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      const currentDate = `${date}/${month}/${year}`;

      const email = login_detail.email ?? "";
      const password = login_detail.password ?? "";

      const ha1 = md5(`${email}:${Config.REALM}:${password}`);
      const ha2 = md5("POST:/api/contactUs");
      const responseAuth = md5(`${ha1}:${currentDate}:${ha2}`);

      const multipartData: any[] = [
        { name: "title", data: values?.title?.trim() || "" },
        { name: "description", data: values?.description?.trim() || "" },
        { name: "firstName", data: profile_detail?.firstName || "" },
        { name: "lastName", data: profile_detail?.lastName || "" },
        { name: "email", data: values?.email || "" },
        { name: "deviceType", data: values?.deviceType || "" },
        { name: "deviceModel", data: values?.model || "" },
      ];

      if (Array.isArray(selectedImages) && selectedImages.length > 0) {
        selectedImages.forEach((img) => {
          try {
            if (!img?.uploadPath) {
              return;
            }

            multipartData.push({
              name: "attachment",
              filename: img.filename,
              type: img?.mime || "image/jpeg",
              data: RNFetchBlob.wrap(img.uploadPath),
            });
          } catch (e) {
            console.log("Image processing error:", e);
          }
        });
      }

      const res = await RNFetchBlob.config({
        timeout: CONTACT_US_TIMEOUT,
      }).fetch(
        "POST",
        `${Config.BASE_URL}/api/contactUs`,
        {
          Accept: "application/json",
          "X-Concursive-Key": Config.AUTH_KEY ?? "",
          "X-Concursive-Platform": Platform.OS,
          "Content-Type": "multipart/form-data",
          Authorization: `Digest username="${email}", realm="${Config.REALM}", nonce="${currentDate}", uri="/api/contactUs", algorithm="MD5", response="${responseAuth}"`,
        },
        multipartData,
      );

      let tempObj;

      try {
        tempObj = JSON.parse(res.data);
      } catch (parseError) {
        showErrorMessage(translate("contactUsValidation.invalidResponse"));
        return;
      }

      const status = tempObj?.[0]?.status;

      if (status?.code === 201) {
        showSuccessMessage(
          status?.errorText || translate("common.contactRequestSubmitted"),
        );

        cleanImageFiles(selectedImages);
        imagesRef.current = [];
        setImages([]);
        navigation.goBack();
      } else {
        showErrorMessage(
          status?.errorText || translate("common.somethingWentWrong"),
        );
      }
    } catch (error: any) {
      showErrorMessage(getContactErrorMessage(error));
    } finally {
      isSubmittingRef.current = false;
      setIsLoader(false);
    }
  };

  useEffect(() => {
    const removeBackHandler = () => {
      backHandlerRef.current?.remove?.();
      backHandlerRef.current = null;
    };

    const unsubscribeFocus = navigation.addListener("focus", () => {
      removeBackHandler();
      backHandlerRef.current = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );
    });

    const unsubscribeBlur = navigation.addListener("blur", () => {
      removeBackHandler();
    });

    return () => {
      removeBackHandler();
      cleanImageFiles(imagesRef.current);
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation]);

  const backAction = () => {
    onPressLeft();
    return true;
  };

  const onCamera = () => {
    ImagePicker.openCamera({
      width: IMAGE_MAX_WIDTH,
      height: IMAGE_MAX_HEIGHT,
      cropping: false,
      mediaType: "photo",
      compressImageMaxWidth: IMAGE_MAX_WIDTH,
      compressImageMaxHeight: IMAGE_MAX_HEIGHT,
      compressImageQuality: IMAGE_QUALITY,
      forceJpg: true,
    })
      .then((image) => {
        actionSheetRef.current?.close();
        addImages([image]);
      })
      .catch((error) => {
        console.log("Camera Error:", error);
        showErrorMessage(translate("contactUsValidation.imagePickerError"));
        actionSheetRef.current?.close();
      });
  };

  const onGallery = async () => {
    await ImagePicker.openPicker({
      multiple: true,
      mediaType: "photo",
      maxFiles: MAX_ATTACHMENTS - images.length,
      compressImageMaxWidth: IMAGE_MAX_WIDTH,
      compressImageMaxHeight: IMAGE_MAX_HEIGHT,
      compressImageQuality: IMAGE_QUALITY,
      forceJpg: true,
    })
      .then((image) => {
        actionSheetRef.current?.close();

        addImages(Array.isArray(image) ? image : [image]);
      })
      .catch((error) => {
        console.log("Camera Error:", error);
        showErrorMessage(translate("contactUsValidation.imagePickerError"));
        actionSheetRef.current?.close();
      });
  };

  const onPressLeft = () => {
    dispatches(
      tabStatus({
        id: "groups",
        selected: false,
        title: I18n.t("AppDrawer.Home"),
        icon: "home",
      }),
    );
    navigation.goBack();
  };

  return (
    <View style={style.full}>
      <View style={style.headerTop}>
        <Header
          title={translate("AppDrawer.ContactUs")}
          icon={drawer_status?.isDrawerOpen ? "circle-with-cross" : "menu"}
          onPressLeft={() => {
            navigation.openDrawer();
          }}
        />
      </View>
      <View style={style.body}>
        <KeyboardAwareScrollView
          enableOnAndroid
          extraScrollHeight={extraHeight}
          keyboardShouldPersistTaps="handled"
          keyboardOpeningTime={0}
          enableAutomaticScroll={true}
        >
          <Formik
            validationSchema={validationSchema}
            enableReinitialize
            initialValues={initialValue}
            onSubmit={(values: any) => {
              if (!isLoader) {
                void contactUsApiCall(values, images);
              }
            }}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              touched,
              values,
              errors,
              setFieldTouched,
            }) => (
              <View style={style.mainWrapper}>
                <ScrollView
                  alwaysBounceVertical={false}
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                >
                  <View>
                    {/* -------- Inputs (UNCHANGED) -------- */}
                    {/* <Input
                      mandatory={false}
                      style={style.inputLabel}
                      titleStyle={style.inputTitle}
                      value={values.deviceType}
                      editable={false}
                      label={translate("contactUs.deviceType")}
                    />
                    <Input
                      mandatory={false}
                      style={style.inputLabel}
                      titleStyle={style.inputTitle}
                      value={values.model}
                      editable={false}
                      label={translate("contactUs.model")}
                    /> */}
                    <Input
                      mandatory={false}
                      style={style.inputLabel}
                      styleLable={style.inputTitle}
                      value={values.userName}
                      editable={false}
                      label={translate("contactUs.userName")}
                    />
                    <Input
                      mandatory={false}
                      style={style.inputLabel}
                      styleLable={style.inputTitle}
                      value={values.email}
                      editable={false}
                      label={translate("contactUs.email")}
                    />

                    {/* -------- FORM -------- */}
                    <Input
                      mandatory={true}
                      style={style.inputLabel}
                      styleLable={style.inputTitle}
                      value={values.title}
                      onChangeText={handleChange("title")}
                      onBlur={handleBlur("title")}
                      validation={() => setFieldTouched("title")}
                      error={touched.title && errors.title}
                      ref={title}
                      onSubmitEditing={() => detail.current?.focus()}
                      blurOnSubmit={false}
                      returnKeyType="done"
                      placeholder={translate("contactUs.titlePlace")}
                      label={translate("contactUs.title")}
                    />

                    <Input
                      mandatory={true}
                      textarea={true}
                      style={style.inputLabel}
                      styleLable={style.inputTitle}
                      value={values.description}
                      onChangeText={handleChange("description")}
                      error={touched.description && errors.description}
                      onBlur={handleBlur("description")}
                      validation={() => setFieldTouched("description")}
                      ref={detail}
                      onSubmitEditing={() => Keyboard.dismiss()}
                      blurOnSubmit={false}
                      returnKeyType="next"
                      placeholder={translate("contactUs.descriptionDesc")}
                      label={translate("contactUs.description")}
                      onFocus={() => setExtraHeight(130)}
                    />

                    {/* -------- MULTI IMAGE UI -------- */}
                    <View style={style.uploadContainer}>
                      <Text style={style.inputTitle}>
                        {translate("contactUsValidation.attachment")}
                      </Text>

                      <View style={style.mainView}>
                        {images.map((img) => (
                          <View key={img.id} style={style.imageWrapper}>
                            <Image
                              source={{ uri: img.uri }}
                              style={style.imageStyle}
                              resizeMode="cover"
                            />

                            <TouchableOpacity
                              style={style.touchableWrapper}
                              disabled={isLoader}
                              onPress={() => removeImage(img.id)}
                            >
                              <Icon
                                name="close"
                                size={fontSize(15)}
                                color={color.white}
                              />
                            </TouchableOpacity>
                          </View>
                        ))}

                        {/* Upload Button */}
                        {images.length < MAX_ATTACHMENTS && (
                          <TouchableOpacity
                            style={[
                              style.sheetWrapper,
                              isLoader && style.disabledWrapper,
                            ]}
                            disabled={isLoader}
                            onPress={() => actionSheetRef.current?.open()}
                          >
                            <Icon
                              name="plus"
                              size={fontSize(20)}
                              color={color.primary}
                            />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                </ScrollView>

                {!isSheetOpen && (
                  <View style={style.buttonWrapper}>
                    <Button
                      text={translate("contactUs.submit")}
                      onPress={handleSubmit}
                      isLoader={isLoader}
                      disabled={isLoader}
                      textStyle={style.bottonTitle}
                      style={style.ButtonContainer}
                    />
                  </View>
                )}
              </View>
            )}
          </Formik>
        </KeyboardAwareScrollView>
      </View>
      {/* -------- ACTION SHEET (UNCHANGED) -------- */}
      <SafeRBSheet
        ref={actionSheetRef}
        openDuration={250}
        closeOnDragDown={true}
        onOpen={() => setIsSheetOpen(true)}
        onClose={() => setIsSheetOpen(false)}
        customStyles={{
          container: style.actionSheetContainer,
        }}
      >
        <View style={style.actionSheetWrapper}>
          <TouchableOpacity
            style={style.wrapperContainer}
            disabled={isLoader}
            onPress={onCamera}
          >
            <View style={style.wrapperRowContainer}>
              <Icon
                name="camera"
                size={fontSize(18)}
                color={color.white}
                style={style.iconStyle}
              />
              <Text style={style.actionSheetButtonText}>
                {translate("contactUs.takePhoto")}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={style.wrapperContainer}
            disabled={isLoader}
            onPress={onGallery}
          >
            <View style={style.wrapperRowContainer}>
              <Icon
                name="image"
                size={fontSize(18)}
                color={color.white}
                style={style.iconStyle}
              />
              <Text style={style.actionSheetButtonText}>
                {translate("contactUs.chooseImage")}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => actionSheetRef.current?.close()}
            style={style.actionSheetCancel}
          >
            <Text style={style.cancelText}>
              {translate("contactUs.Cancel")}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeRBSheet>
    </View>
  );
};

export default ContactUs;
