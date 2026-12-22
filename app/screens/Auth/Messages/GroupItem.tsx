import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";

// External libraries
import moment from "moment";
import Animated from "react-native-reanimated";

// Components & styles
import ShowImage from "@app/Components/FastImage/ShowImage";
import { styles } from "./Styles";

/*
  GroupsProps
*/
type GroupProps = Readonly<{
  title?: string;
  description?: string | boolean;
  status?: string | boolean;
  imageUrl?: string;
  onPress?: Function;
  dateTime?: string | number;
}>;

/*
  GroupItem Component
*/
export function GroupItem(props: GroupProps) {
  const [lastMsgDate, setLastMsgDate] = useState<string | null>(null);

  useEffect(() => {
    const timestampDate = new Date(
      typeof props.dateTime === "string"
        ? Number.parseInt(props.dateTime, 10)
        : Number(props.dateTime),
    );
    const currentDate = new Date();
    const differenceInTime = Number(currentDate) - Number(timestampDate);
    const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24));
    let dateUpdate = moment(Number(props.dateTime)).format("DD/MM/YY");
    let todayTime = moment(Number(props.dateTime)).format("h:mm a");

    if (differenceInDays == 1) {
      setLastMsgDate("Yesterday");
    } else if (differenceInDays == 0) {
      setLastMsgDate(todayTime);
    } else {
      setLastMsgDate(dateUpdate);
    }
  }, []);

  return (
    <Animated.View style={[styles.mainContainerStyle]}>
      <TouchableOpacity onPress={() => props.onPress?.()}>
        <View style={styles.subWrapper}>
          <View style={styles.ImageBg}>
            <ShowImage
              url={props.imageUrl}
              imageStyle={styles.profileStyle}
              resizeMode="cover"
            />
          </View>
          <View style={styles.detailBox}>
            <View style={styles.userNamebox}>
              <Text numberOfLines={1} style={styles.userName}>
                {props.title}
              </Text>

              {props.dateTime != undefined && (
                <View style={styles.dateTimeBox}>
                  <Text style={styles.dateTime}>{lastMsgDate}</Text>
                </View>
              )}
            </View>
            {props.description && (
              <View style={styles.userDetailWrap}>
                <Text style={styles.userDetailLbl} numberOfLines={1}>
                  {props.description}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
