import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import {
  color,
  font,
  fontSize,
  horizontalScale,
  isTablet,
  verticalScale,
} from "@app/Theme/index";
import { AntDesign, FontAwesome } from "@app/Utils/Icons/VectorIcons";

export interface CustomDrawerProps {
  readonly title?: string;
  readonly icon?: string;
  readonly selected?: boolean;
  readonly onPress?: () => void;
}

export function CustomDrawerItem({
  title,
  icon,
  selected,
  onPress,
}: CustomDrawerProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (selected) {
      Animated.spring(scaleAnim, {
        toValue: 1.1,
        friction: 3,
        useNativeDriver: true,
      }).start(() => {
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [selected]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={1}
      style={[
        styles.mainContainerStyle,
        {
          backgroundColor: !selected
            ? color.secondary
            : color.secondaryTransprent,
        },
      ]}
    >
      <View style={styles.sub1ContainerStyle}>
        <View style={styles.titleStyle}>
          {title === "Profile" ? (
            <FontAwesome
              name={icon ?? ""}
              color={color.palette.white}
              size={fontSize(21)}
            />
          ) : (
            <AntDesign
              name={icon ?? ""}
              color={color.palette.white}
              size={fontSize(21)}
            />
          )}

          <Text numberOfLines={1} style={styles.textStyle}>
            {title}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  mainContainerStyle: {
    alignItems: "center",
    backgroundColor: color.white,
    width: "100%",
    justifyContent: "center",
    marginVertical: 4,
    borderRadius: fontSize(10),
  },

  sub1ContainerStyle: {
    width: "100%",
    paddingHorizontal: horizontalScale(15),
    flexDirection: "row",
    alignSelf: "center",
    alignContent: "center",
    alignItems: "center",
    paddingVertical: isTablet ? verticalScale(10) : verticalScale(15),
    borderBottomColor: color.linecolor,
  },

  imageStyle: {
    flex: 0.7,
    justifyContent: "center",
  },

  ImageBg: {
    alignItems: "center",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    backgroundColor: color.imagebg,
  },

  titleStyle: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  checkboxStyle: {
    flex: 0.2,
    justifyContent: "center",
  },

  checkStyle: {
    alignSelf: "center",
    width: 24,
    height: 24,
  },

  textStyle: {
    fontSize: fontSize(14.5),
    marginLeft: 14,
    flex: 1,
    fontFamily: font.Poppins_Medium,
    color: color.palette.white,
  },
  text1Style: {
    fontSize: fontSize(12),
    color: color.detailscolor,
    marginLeft: 14,
    paddingRight: 10,
    fontFamily: font.Poppins_Regular,
  },
});
