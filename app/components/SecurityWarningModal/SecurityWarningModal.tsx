import React, { useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  BackHandler,
  ScrollView,
  Platform,
} from "react-native";
import { MaterialIcons } from "@app/Utils/Icons/VectorIcons";
import { styles } from "./Style";
import { color } from "@app/Theme";
import { translate } from "@app/I18n";

export interface SecurityWarningModalProps {
  visible: boolean;
  threats?: string[];
  onExit?: () => void;
  onAcknowledge?: () => void;
  canBypass?: boolean;
}

export const SecurityWarningModal: React.FC<SecurityWarningModalProps> = ({
  visible,
  threats = [],
  onExit,
  onAcknowledge,
  canBypass = __DEV__,
}) => {
  useEffect(() => {
    if (!visible) {
      return () => {};
    }

    const onHardwareBack = () => {
      if (onExit) {
        onExit();
      } else {
        BackHandler.exitApp();
      }
      return true;
    };

    const backHandlerSubscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onHardwareBack,
    );

    return () => {
      backHandlerSubscription.remove();
    };
  }, [visible, onExit]);

  const handleExit = () => {
    if (onExit) {
      onExit();
    } else {
      BackHandler.exitApp();
    }
  };

  const titleText =
    translate("securityAlert.unsecuredDevice") || "Device Security Compromised";
  const descText =
    translate("securityAlert.description") ||
    "This device appears to be jailbroken, rooted, or running in an unverified state. Running this healthcare application on an unsecure device poses significant security risks to your personal and medical information.";
  const threatHeaderText =
    translate("securityAlert.threatsDetected") || "Detected Security Issues:";
  const exitButtonText =
    translate("securityAlert.exitApp") || "Exit Application";
  const proceedButtonText =
    translate("securityAlert.acknowledgeAndProceed") ||
    "Acknowledge Risk & Proceed";
  const devNoticeText =
    translate("securityAlert.devModeNotice") || "Development Mode";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleExit}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.iconWrapper}>
            <MaterialIcons
              name="security"
              size={36}
              color={color.palette.red}
            />
          </View>

          {__DEV__ && (
            <View style={styles.devBadge}>
              <Text style={styles.devBadgeText}>{devNoticeText}</Text>
            </View>
          )}

          <Text style={styles.title}>{titleText}</Text>
          <Text style={styles.description}>{descText}</Text>

          {threats.length > 0 && (
            <View style={styles.threatBox}>
              <Text style={styles.threatHeader}>{threatHeaderText}</Text>
              <ScrollView
                style={{ maxHeight: 120 }}
                nestedScrollEnabled
                showsVerticalScrollIndicator
              >
                {threats.map((threat, index) => (
                  <View key={`threat-${index}`} style={styles.threatItem}>
                    <Text style={styles.threatBullet}>•</Text>
                    <Text style={styles.threatText}>{threat}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.actionsContainer}>
            {Platform.OS === "android" ? (
              <TouchableOpacity
                style={styles.exitButton}
                activeOpacity={0.8}
                onPress={handleExit}
              >
                <Text style={styles.exitButtonText}>{exitButtonText}</Text>
              </TouchableOpacity>
            ) : (
              !canBypass && (
                <Text style={styles.description}>
                  Access is restricted on jailbroken or compromised devices.
                  Please close the application.
                </Text>
              )
            )}

            {canBypass && onAcknowledge && (
              <TouchableOpacity
                style={styles.proceedButton}
                activeOpacity={0.8}
                onPress={onAcknowledge}
              >
                <Text style={styles.proceedButtonText}>
                  {proceedButtonText}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};
