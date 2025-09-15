import { View, Text, Image } from "react-native";
import React from "react";
import { Menu, MenuOption } from "react-native-popup-menu";

const CustomMenuItems = ({ text, action, value, icon }) => {
  return (
    <MenuOption onSelect={() => action(value)}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 10,
          paddingVertical: 5,
        }}
      >
        <Image
          //   style={styles.avatar}
          style={{ height: 20, width: 20 }}
          source={{
            uri: icon,
          }}
        />
        <Text>{text}</Text>
      </View>
    </MenuOption>
  );
};

export default CustomMenuItems;
