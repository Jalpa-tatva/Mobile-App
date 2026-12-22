import { View, Text, FlatList, TouchableOpacity } from "react-native";
import React from "react";
import { styles } from "./styles";
import { emojiList } from "@app/Constants";
import { color, fontSize } from "@app/Theme";
import { FontAwesome } from "@app/Utils/Icons/VectorIcons";

type emojiProps = {
  setVisible: any;
  items: any;
  reactMessage: any;
};
const ShowEmoji = (props: emojiProps) => {
  return (
    <View style={styles.modelWrapper}>
      <View style={styles.closeEmojis}>
        <FontAwesome
          name={`times-circle`}
          size={fontSize(16)}
          onPress={() => props?.setVisible(false)}
          color={color.palette.blackSecondary}
        />
      </View>
      <FlatList
        data={emojiList}
        style={styles.modelStyle}
        keyExtractor={(item) => item?.id?.toString()}
        renderItem={({ item }) => {
          return (
            <TouchableOpacity
              style={styles.spaceBothPad}
              onPress={() => {
                props?.reactMessage(
                  item?.id,
                  props?.items?.activtyId,
                  props?.items?.userId,
                  [],
                );
              }}
            >
              <Text style={styles.emojiFont}>{item.emoji}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default ShowEmoji;
