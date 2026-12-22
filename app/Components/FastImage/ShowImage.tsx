import React, { useState } from "react";
import {
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from "react-native";
import ImageView from "react-native-image-viewing";
import FastImage from "react-native-fast-image";

type ShowImageProps = {
  imageList?: Array<{}>;
  index?: number;
  imageStyle?: any;
  containerStyle?: StyleProp<ViewStyle>;
  url?: string;
  source?: React.ComponentProps<typeof FastImage>["source"];
  resizeMode?: string;
  tintColor?: string;
};

const ShowImage = ({
  imageList = [],
  index = 0,
  imageStyle,
  containerStyle,
  url = "",
  source,
  resizeMode = "cover",
  tintColor,
}: ShowImageProps) => {
  const [visible, setVisible] = useState(false);

  const getResizeMode = () => {
    switch (resizeMode) {
      case "stretch":
        return FastImage.resizeMode.stretch;

      case "contain":
        return FastImage.resizeMode.contain;

      case "center":
        return FastImage.resizeMode.center;

      default:
        return FastImage.resizeMode.cover;
    }
  };

  const imageSource = source ?? {
    uri: url,
    headers: {
      Authorization: "someAuthToken",
    },
    priority: FastImage.priority.normal,
  };

  const renderImage = () => (
    <FastImage
      style={imageStyle}
      source={imageSource}
      resizeMode={getResizeMode()}
      tintColor={tintColor}
    />
  );

  if (imageList.length === 0) {
    return renderImage();
  }

  if (visible) {
    return (
      <ImageView
        images={imageList}
        imageIndex={index}
        visible={visible}
        onRequestClose={() => setVisible(false)}
      />
    );
  }

  return (
    <TouchableOpacity
      style={containerStyle}
      activeOpacity={0.8}
      onPress={() => setVisible(true)}
    >
      {renderImage()}
    </TouchableOpacity>
  );
};

export default ShowImage;
