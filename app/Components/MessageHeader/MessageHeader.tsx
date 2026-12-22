import React from "react";
import { View, TouchableOpacity, TextInput } from "react-native";

// import external libraries
import Icons from "react-native-vector-icons/Entypo";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import Ionicons from "react-native-vector-icons/Ionicons";

// import custom styling & utils

import {
  MainContainer,
  SubContainer,
  LeftContainer,
  CenterContainer,
  CenterText,
  SearchContainer,
  SearchTextInput,
  Style,
  RightContainer,
} from "./styles";
import { Text } from "../Text/Text";
import { color, fontSize } from "@app/Theme";
import ShowImage from "../FastImage/ShowImage";

/**
 * Header Props
 */
export interface HeaderProps {
 readonly title?: string;
 readonly icon?: string;
 readonly iconRightother?: string;
 readonly searchTextplaceholder?: string;
 readonly searchText?: string;
 readonly onPressLeft?: () => void;
 readonly onPressRightOther?: () => void;
 readonly onChangeText?: () => void;
 readonly onPressCross?: () => void;
 readonly isOpen?: boolean;
 readonly other?: boolean;
 readonly leftImage?: any;
}

/**
 * Header component
 */
export function MessageHeader(props: HeaderProps) {
  return (
    <View style={[MainContainer]}>
      {props.isOpen ? (
        <View style={SearchContainer}>
          <TextInput
            placeholder={props.searchTextplaceholder}
            placeholderTextColor={color.white}
            returnKeyType="default"
            style={SearchTextInput}
            onChangeText={props.onChangeText}
            selectionColor={color.selectionColor}
            value={props.searchText}
            autoCorrect={false}
            autoCapitalize="none"
          />

          {props.searchText != "" ? (
            <Icons
              name={"circle-with-cross"}
              size={fontSize(20)}
              style={{ marginRight: 10 }}
              color={color.secondary}
              onPress={props.onPressCross}
            />
          ) : null}
        </View>
      ) : (
        <View style={SubContainer}>
          <TouchableOpacity style={LeftContainer} onPress={props.onPressLeft}>
            <Icons name={props.icon ?? ""} color={color.white} size={fontSize(28)} />
          </TouchableOpacity>

          <View style={CenterContainer}>
            <View style={Style.imageCalStyle}>
              <ShowImage url={props?.leftImage} imageStyle={Style.imageStyle} />
            </View>
            <Text numberOfLines={2} style={CenterText}>
              {props.title}
            </Text>
          </View>

          <View style={RightContainer}>
            {props.other ? (
              <TouchableOpacity
                style={LeftContainer}
                onPress={props.onPressRightOther}
              >
                {props?.iconRightother == "search-circle" ? (
                  <Ionicons
                    name={props.iconRightother}
                    color={color.white}
                    size={fontSize(28)}
                  />
                ) : (
                  <FontAwesome
                    name={props.iconRightother ?? "question-circle"}
                    color={color.white}
                    size={fontSize(22)}
                  />
                )}
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}
