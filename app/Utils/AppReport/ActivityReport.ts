// utils/trackApiEvent.ts
import crashlytics from "@react-native-firebase/crashlytics";
import analytics from "@react-native-firebase/analytics";

interface TrackApiEventParams {
  screen: string;
  endpoint: string;
  method?: string;
  status: number;
  response?: any;
  email?: string;
  messageKey?: string; // for i18n error translation
}

const safeStringify = (value: any): string => {
  try {
    return JSON.stringify(value) ?? "";
  } catch {
    return String(value ?? "");
  }
};

export const trackApiEvent = async ({
  screen,
  endpoint,
  method = "GET",
  status,
  response,
  messageKey,
}: TrackApiEventParams) => {
  try {
    const responseData = response?.data;
    const firstItem = Array.isArray(responseData) ? responseData[0] : undefined;
    const checkError = firstItem?.status?.code;

    console.log("======Analytics Section======");
    const isError = checkError === 1 ? "Error" : "No Error";
    const errorMessage = messageKey ?? "API Error";
    const resultStatus = checkError === 1 ? "Failure" : "Success";
    const cleanScreen = (screen ?? "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

    //  2. If error, log it in Crashlytics too
    if (
      (typeof responseData !== "string" &&
        firstItem?.status?.errorText === undefined) ||
      (Array.isArray(responseData) &&
        responseData.length > 0 &&
        firstItem?.objectList?.length > 0)
    ) {
      await analytics().setAnalyticsCollectionEnabled(true);
      await analytics().logEvent(`apicall_${cleanScreen}`, {
        screen,
        endpoint,
        method,
        resultStatus: `${status} - ${resultStatus}`,
        is_error: isError,
      });
    } else {
      console.log("======Crarsh Section======");

      crashlytics().log(`${endpoint} failed on ${screen} with status ${status}`);
      await crashlytics().setAttributes({
        screen,
        endpoint,
        method,
        status: `${String(status)} - ${resultStatus}`,
      });

      crashlytics().recordError(
        new Error(`${errorMessage}, ${safeStringify(response)}`),
      );
    }

    crashlytics().log(`${endpoint} failed on ${screen} with status ${status}`);
    await crashlytics().setAttributes({
      screen,
      endpoint,
      method,
      status: `${String(status)} - ${resultStatus}`,
    });

    crashlytics().recordError(
      new Error(`${errorMessage}, ${safeStringify(response)}`),
    );
  } catch {
    // Telemetry errors must never cause unhandled promise rejections
  }
};
