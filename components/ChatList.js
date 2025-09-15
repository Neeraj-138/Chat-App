import { View, Text, FlatList } from "react-native";
import React from "react";
import ChatItem from "./ChatItem";

const ChatList = ({ users, currentUser }) => {
  return (
    <View style={{ flex: 1, width: "100%", padding: 12 }}>
      <FlatList
        data={users}
        renderItem={({ item, index }) => (
          <ChatItem item={item} index={index} currentUser={currentUser} />
        )}
      />
    </View>
  );
};

export default ChatList;
