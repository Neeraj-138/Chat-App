import { View, Text } from "react-native";
import React from "react";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";

export default function MessageItem({ message, currentUser }) {
  const isCurrentUser = message.userId === currentUser.uid;

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: isCurrentUser ? "flex-end" : "flex-start",
        marginVertical: 4,
        paddingHorizontal: 8,
      }}
    >
      <View
        style={{
          maxWidth: wp(70),
          backgroundColor: isCurrentUser ? "#DCF8C6" : "#E5E5EA", // greenish for self, gray for others
          padding: 10,
          borderRadius: 10,
        }}
      >
        <Text style={{ fontSize: 16, color: "black" }}>{message.text}</Text>
      </View>
    </View>
  );
}
