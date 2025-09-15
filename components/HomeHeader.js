import { View, Text, Platform, StyleSheet, Image } from "react-native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Menu,
  MenuOption,
  MenuOptions,
  MenuTrigger,
} from "react-native-popup-menu";
import CustomMenuItems from "../components/CustomMenuItems";
import { useAuth } from "@/AuthContext";

const ios = Platform.OS === "ios";

const HomeHeader = () => {
  const { top } = useSafeAreaInsets();
  const { logout } = useAuth();

  const handleProfile = () => {
    console.log("handle profile clicked");
  };
  const handleLogout = () => {
    logout();
    console.log("Logout Successfully");
  };
  return (
    <View style={[styles.header, { paddingTop: ios ? top : top + 10 }]}>
      <View>
        <Text style={styles.title}>My Chats</Text>
      </View>
      <Menu>
        <MenuTrigger>
          <View style={{ borderColor: "1px solid white" }}>
            <Image
              style={styles.avatar}
              source={{
                uri: "https://www.pngplay.com/wp-content/uploads/12/User-Avatar-Profile-Transparent-Free-PNG-Clip-Art.png",
              }}
            />
          </View>
        </MenuTrigger>
        <MenuOptions
          customStyles={{
            optionsContainer: {
              borderRadius: 10,
              shadowOpacity: 0.2,
              marginTop: 40,
            },
          }}
        >
          <CustomMenuItems
            text="Profile"
            action={handleProfile}
            value={null}
            icon={
              "https://www.pngplay.com/wp-content/uploads/12/User-Avatar-Profile-Transparent-Free-PNG-Clip-Art.png"
            }
          />
          <CustomMenuItems
            text="Logout"
            action={handleLogout}
            value={null}
            icon={
              "https://tse2.mm.bing.net/th/id/OIP.wJclAw0DbRok8LjkDgz-swHaHa?pid=Api&P=0&h=180"
            }
          />
        </MenuOptions>
      </Menu>
    </View>
  );
};
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    alignItems: "center",
    backgroundColor: "indigo",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderBottomEndRadius: 23,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5, // shadow for Android
  },
  title: {
    color: "white",
    fontWeight: "bold",
    fontSize: 24,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderColor: "white",
    borderWidth: 2,
  },
});

export default HomeHeader;
