import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";

// Import the external lib.

// Import the external lib.
import moment from "moment";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

// Import styles and theme
import { styles } from "./style";
import { color, fontSize, responsiveFont } from "@app/Theme";
import { translate } from "@app/I18n";

/**
 * TimePickerProps
 */
interface TimePickerProps {
  currentTimeStamp?: any;
  onConfirm: any;
  onClose: any;
  isVisible: any;
}
const { width, height } = Dimensions.get("window");
const CLOCK_SIZE = width > height ? width * 0.3 : width * 0.8;
const CLOCK_RADIUS = CLOCK_SIZE / 2;
const POINTER_LENGTH =
  width > height ? CLOCK_RADIUS * 0.43 : CLOCK_RADIUS * 0.6;

const HOURS = [...new Array(12).keys()].map((i) => i + 1);
const MINUTE = [...new Array(61).keys()];

const TimePickerClock = ({
  isVisible,
  onClose,
  onConfirm,
  currentTimeStamp,
}: TimePickerProps) => {
  const [selectedHour, setSelectedHour] = useState(10);
  const [selectedMinute, setSelectedMinute] = useState(20);
  const [selectedPeriod, setSelectedPeriod] = useState(
    moment(Number(currentTimeStamp)).format("A"),
  ); // Default to 10
  const [isHourOpen, setHourOpen] = useState(true);
  const [isMinuteOpen, setMinuteOpen] = useState(false);
  const pointerX = useSharedValue(0);
  const pointerY = useSharedValue(0);
  const handleHourSelection = (hour: number) => setSelectedHour(hour);

  useEffect(() => {
    setSelectedPeriod(moment(Number(currentTimeStamp)).format("A"));
  }, []);

  const handleMinuteSelection = (min: number) => {
    if (min == 60) {
      setSelectedMinute(0);
    } else {
      setSelectedMinute(min);
    }
  };

  const panGesture = Gesture.Pan().onUpdate((e) => {
    if (!isMinuteOpen) {
      return;
    }

    const dx = e.x - CLOCK_RADIUS;
    const dy = e.y - CLOCK_RADIUS;

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    angle = (angle + 450) % 360; // normalize

    const minute = Math.round(angle / 6) % 60;
    scheduleOnRN(setSelectedMinute, minute);
  });

  useEffect(() => {
    setSelectedPeriod(moment(Number(currentTimeStamp)).format("A"));
  }, []);

  const currentTime = currentTimeStamp
    ? moment(currentTimeStamp.slice(0, -3) * 1000)
    : moment();
  let currentHour = currentTime.hours();
  const currentPeriod = currentHour >= 12 ? "PM" : "AM";

  // Convert to 12-hour format
  if (currentHour > 12) currentHour -= 12;
  if (currentHour === 0) currentHour = 12;

  const isDisabledHour = (hour) => {
    if (selectedPeriod !== currentPeriod) return false;
    return hour < currentHour;
  };

  // Position calculation for hour numbers
  const getPositionHour = (index: number) => {
    const angle = (index * 30 - 90) * (Math.PI / 180);
    const x = CLOCK_RADIUS + CLOCK_RADIUS * 0.72 * Math.cos(angle);
    const y = CLOCK_RADIUS + CLOCK_RADIUS * 0.72 * Math.sin(angle);
    return {
      top: y - responsiveFont(fontSize(32), fontSize(width > height ? 26 : 38)),
      left:
        x - responsiveFont(fontSize(32), fontSize(width > height ? 27 : 40)),
    };
  };

  const getPositionMin = (index: number) => {
    const angle = (index * 6 - 90) * (Math.PI / 180); // Adjust for 60 minutes
    const x = CLOCK_RADIUS + CLOCK_RADIUS * 0.71 * Math.cos(angle);
    const y = CLOCK_RADIUS + CLOCK_RADIUS * 0.71 * Math.sin(angle);
    return {
      top: y - responsiveFont(fontSize(32), fontSize(width > height ? 26 : 38)),
      left:
        x - responsiveFont(fontSize(32), fontSize(width > height ? 27 : 40)),
    };
  };

  const closeAll = () => {
    onClose();
    closeOtherAll();
  };

  const closeOtherAll = () => {
    setHourOpen(false);
    setMinuteOpen(false);
  };
  useEffect(() => {
    setHourOpen(isVisible);
  }, [isVisible]);

  useEffect(() => {
    isDisabledHour(selectedHour);
    let hour = currentTime.hours();
    const minute = currentTime.minutes();

    if (hour > 12) hour -= 12; // Convert to 12-hour format
    if (hour === 0) hour = 12;
    const nextMultipleOfFive = Math.ceil(minute / 5) * 5;

    // Set the initial selected values
    setSelectedHour(nextMultipleOfFive === 60 ? (hour % 12) + 1 : hour);
    setSelectedMinute(minute);
  }, []);

  const toggleAMPM = (val: any, period1: string) => {
    setSelectedPeriod(period1);
  };

  //@ts-ignore

  //@ts-ignore
  const panStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: withSpring(pointerX.value) },
        { translateY: withSpring(pointerY.value) },
      ],
    };
  });

  return (
    <Modal
      key={currentTimeStamp}
      visible={isVisible}
      transparent={true}
      animationType="slide"
      statusBarTranslucent
      onRequestClose={closeAll}
    >
      <TouchableWithoutFeedback onPress={closeAll}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            {/* Header Digital Clock */}
            <View style={styles.calendarModal}>
              <View style={styles.header}>
                <TouchableOpacity
                  style={styles.hrWrapper}
                  onPress={() => {
                    setHourOpen(true);
                    setMinuteOpen(false);
                  }}
                >
                  <Text style={styles.timeText}>{`${translate(
                    "common.hour",
                  )} : `}</Text>
                  <View
                    style={[
                      styles.timeSelection,
                      {
                        borderColor: isHourOpen
                          ? color.palette.darkGray
                          : color.primary,
                      },
                    ]}
                  >
                    <Text
                      style={{ ...styles.timeText, ...styles.selectedWrap }}
                    >
                      {selectedHour.toString().padStart(2, "0")}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ ...styles.hrWrapper, ...styles.minuteWrap }}
                  onPress={() => {
                    setHourOpen(false);
                    setMinuteOpen(true);
                  }}
                >
                  <Text style={styles.timeText}>{`${translate(
                    "common.min",
                  )} : `}</Text>
                  <View
                    style={[
                      styles.timeSelection,
                      {
                        borderColor: isMinuteOpen
                          ? color.palette.darkGray
                          : color.primary,
                      },
                    ]}
                  >
                    <Text
                      style={{ ...styles.timeText, ...styles.selectedWrap }}
                    >
                      {selectedMinute.toString().padStart(2, "0")}
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.hrWrapper}>
                  <TouchableOpacity onPress={() => toggleAMPM(true, "AM")}>
                    <Text
                      style={[
                        styles.amPm,
                        selectedPeriod == "AM" && styles.activeAmPm,
                      ]}
                    >
                      {"AM"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => toggleAMPM(false, "PM")}>
                    <Text
                      style={[
                        styles.amPm,
                        selectedPeriod === "PM" && styles.activeAmPm,
                      ]}
                    >
                      PM
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.selectTimeWrap}>
                <Text style={styles.selectTimeTxt}>{`Please select ${
                  isHourOpen ? "hour" : "minute"
                }`}</Text>
              </View>
              {/* Clock Face */}

              <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.clockFace, panStyle]}>
                  {/* Hours */}
                  {isHourOpen && (
                    <>
                      {HOURS.map((hour, index) => {
                        const position = getPositionHour(index + 1);
                        const isSelected = hour === selectedHour;
                        return (
                          <TouchableOpacity
                            key={hour}
                            style={[
                              styles.hourContainer,
                              {
                                top: position.top,
                                left: position.left,
                              },

                              isSelected && styles.selectedHour,
                              // isDisabled && {opacity: 0.5},
                            ]}
                            onPress={() => {
                              handleHourSelection(hour);
                              setHourOpen(false);
                              setMinuteOpen(true);
                            }}
                          >
                            <Text
                              style={[
                                styles.hourText,
                                isSelected && styles.selectedActionTxt,
                              ]}
                            >
                              {hour}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                      <View
                        style={[
                          styles.pointer,
                          {
                            transform: [
                              // {translateX: POINTER_LENGTH /15},
                              {
                                translateY:
                                  POINTER_LENGTH / responsiveFont(1.45, 1.2),
                              }, // Center the pointer

                              { rotate: `${(selectedHour % 12) * 30}deg` }, // Calculate angle
                            ],
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.pointerChild,
                            {
                              backgroundColor: color.secondary,
                            },
                          ]}
                        />
                        <View style={styles.pointerChild}>
                          <View style={styles.circleTime} />
                        </View>
                      </View>
                    </>
                  )}
                  {/* Minutes */}
                  {isMinuteOpen && (
                    <>
                      {MINUTE.map((minute, index) => {
                        const updateMinute =
                          minute === 60
                            ? "00"
                            : String(minute).padStart(2, "0");

                        const position = getPositionMin(index);

                        const isSelected =
                          (minute === 60 && selectedMinute === 0) ||
                          minute === selectedMinute;

                        const isVisible = minute % 5 === 0;

                        return (
                          <TouchableOpacity
                            key={minute}
                            style={[
                              styles.hourContainer,
                              { top: position.top, left: position.left },
                              isSelected && styles.selectedHour,
                            ]}
                            onPress={() => {
                              handleMinuteSelection(minute === 60 ? 0 : minute);
                            }}
                          >
                            <Text
                              style={[
                                styles.hourText,
                                isSelected && styles.selectedActionTxt,
                              ]}
                            >
                              {isVisible && updateMinute}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}

                      <View
                        style={[
                          styles.pointer,
                          {
                            transform: [
                              // {translateX: POINTER_LENGTH /15},
                              {
                                translateY:
                                  POINTER_LENGTH / responsiveFont(1.45, 1.2),
                              }, // Center the pointer

                              {
                                rotate: `${selectedMinute * 6}deg`,
                              }, // Calculate angle
                            ],
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.pointerChild,
                            {
                              backgroundColor: color.secondary,
                            },
                          ]}
                        />
                        <View style={styles.pointerChild}>
                          <View style={styles.circleTime} />
                        </View>
                      </View>
                    </>
                  )}
                  {/* Pointer */}
                </Animated.View>
              </GestureDetector>

              {/* Footer Buttons */}
              <View style={styles.footer}>
                <TouchableOpacity
                  onPress={() => {
                    closeAll();
                  }}
                  style={styles.footerWrapper}
                >
                  <Text style={styles.footerText}>
                    {translate("common.cancel")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    onConfirm({ selectedHour, selectedMinute, selectedPeriod });
                    closeOtherAll();
                  }}
                  style={styles.footerWrapper}
                >
                  <Text style={styles.footerText}>
                    {translate("common.okOther")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default TimePickerClock;
