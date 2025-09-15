import { View, Text, TouchableOpacity, Image } from "react-native";
import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../AuthContext";
import { formateDate, getRoomId } from "../utility/common";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebaseConfig";

const ChatItem = ({ item, index, currentUser }) => {
  const router = useRouter();
  const [lastMessage, setLastMessage] = useState(undefined);

  useEffect(() => {
    console.log("userIdies->", currentUser, item.userId);

    let roomId = getRoomId(currentUser.uid, item.userId);
    console.log("roomid->", roomId);
    const docRef = doc(db, "rooms", roomId);
    const messageRef = collection(docRef, "messages");
    const q = query(messageRef, orderBy("createdAt", "desc"));
    let unsubs = onSnapshot(q, (snapshot) => {
      let allMessages = snapshot.docs.map((doc) => {
        return doc.data();
      });
      console.log("ussubs", allMessages);
      setLastMessage(allMessages[0] ? allMessages[0] : null);
    });
    return unsubs;
  }, [currentUser, item]);
  console.log("last messages", lastMessage);
  const openChatRoom = () => {
    router.push({
      pathname: "/chatRoom",
      params: item,
    });
  };
  const renderTime = () => {
    if (lastMessage) {
      let data = lastMessage?.createdAt;
      return formateDate(new Date(data?.seconds * 1000));
    }
  };
  const renderLastMessage = () => {
    if (typeof lastMessage === "undefined") return "Loading...";
    if (lastMessage) {
      if (currentUser.uid === lastMessage.userId)
        return "You: " + lastMessage?.text;
      return lastMessage?.text;
    } else {
      return "Say Hii...";
    }
  };

  return (
    <TouchableOpacity
      onPress={openChatRoom}
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        marginBottom: 10,
        borderBottomColor: "black", // color
        borderBottomWidth: 1, // width is required
        paddingBottom: 5,
      }}
    >
      <Image
        source={require("../assets/images/imageMinar.jpeg")}
        style={{ height: 65, width: 65, borderRadius: 50 }}
      />
      <View style={{ flex: 1, gap: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ height: 30, fontWeight: 700 }}>{item.username}</Text>
          <Text style={{ height: 25, fontWeight: "100" }}>{renderTime()}</Text>
        </View>
        <Text style={{ fontWeight: 200 }}>{renderLastMessage()}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default ChatItem;
