import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import { Entypo, Ionicons } from "@expo/vector-icons";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { Image } from "expo-image";

const ChatRoomHeader = ({ user, router }) => {
  console.log("user logged in", user);
  return (
    <Stack.Screen
      options={{
        title: "",
        headerShadowVisible: false,
        headerLeft: () => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <TouchableOpacity onPress={() => router.back()}>
              <Entypo name="chevron-left" size={hp(4.5)} />
            </TouchableOpacity>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Image
                source={require("../assets/images/imageMinar.jpeg")}
                style={{ height: 50, width: 50, borderRadius: 50 }}
              />
              <Text style={{ fontSize: 18, fontWeight: 500 }}>
                {user.username}
              </Text>
            </View>
          </View>
        ),
        headerRight: () => (
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Ionicons name="call" size={hp(2.9)} />
            <Ionicons name="videocam" size={hp(2.9)} />
          </View>
        ),
      }}
    />
  );
};

export default ChatRoomHeader;
