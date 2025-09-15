import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP,
} from "react-native-responsive-screen";
import ChatRoomHeader from "../../components/ChatRoomHeader";
import MessageList from "../../components/MessageList";
import { db } from "../../firebaseConfig";
import { getRoomId } from "../../utility/common";
import { useAuth } from "./../../AuthContext";

const ChatRoom = () => {
  const router = useRouter();
  const { user } = useAuth(); //first user
  const item = useLocalSearchParams(); //second user
  const [message, setMessage] = useState([]);
  const textRef = useRef("");
  const inputRef = useRef(null);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (user?.uid && item?.id) {
      createRoomIfNotExist();
    }

    let roomId = getRoomId(user.uid, item.userId);
    const docRef = doc(db, "rooms", roomId);
    const messageRef = collection(docRef, "messages");
    const q = query(messageRef, orderBy("createdAt", "asc"));
    let unsubs = onSnapshot(q, (snapshot) => {
      let allMessages = snapshot.docs.map((doc) => {
        return doc.data();
      });
      setMessage(allMessages);
    });
    // ✅ subscribe to keyboard
    const keyboardListener = Keyboard.addListener(
      "keyboardDidShow",
      handleScrollView
    );

    // ✅ cleanup
    return () => {
      unsubs();
      keyboardListener.remove();
    };
  }, [user, item]);

  const createRoomIfNotExist = async () => {
    try {
      const secondUserId = item.userId || item.id;
      if (!user?.uid || !secondUserId) return;

      const roomId = getRoomId(user.uid, secondUserId);
      console.log("creating room id", roomId);

      const roomRef = doc(db, "rooms", roomId);
      const roomSnap = await getDoc(roomRef);

      if (!roomSnap.exists()) {
        await setDoc(roomRef, {
          roomId,
          users: [user.uid, secondUserId],
          createdAt: Timestamp.now(),
          lastMessage: null,
        });
        console.log("✅ Room created:", roomId);
      } else {
        console.log("⚠️ Room already exists:", roomId);
      }
    } catch (err) {
      console.error("❌ Firestore error:", err);
    }
  };

  const handleSendMessage = async () => {
    let message = textRef.current.trim();
    console.log("message =>", message);
    try {
      let roomId = getRoomId(user.uid, item.userId);
      const docRef = doc(db, "rooms", roomId);
      const messageRef = collection(docRef, "messages");
      textRef.current = "";
      if (inputRef) inputRef.current.clear();
      const newDoc = await addDoc(messageRef, {
        userId: user.uid,
        text: message,
        createdAt: Timestamp.fromDate(new Date()),
      });
      console.log("new message Id", newDoc.id);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    handleScrollView();
  }, [message]);
  const handleScrollView = () => {
    scrollViewRef?.current?.scrollToEnd({ animated: true });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <ChatRoomHeader user={item} router={router} />

      <View style={{ height: 1, width: "100%", backgroundColor: "gray" }} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? hp(10) : 0} // adjust for header height
      >
        <View style={{ flex: 1 }}>
          <MessageList
            scrollViewRef={scrollViewRef}
            messages={message}
            currentUser={user}
          />
        </View>

        {/* Input box */}
        <View
          style={{
            marginBottom: hp(1.5),
            paddingHorizontal: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              borderRadius: 30,
              borderColor: "#c8c8c8ff",
              borderWidth: 2,
              paddingHorizontal: 10,
              height: hp(5.5),
            }}
          >
            <TextInput
              ref={inputRef}
              style={{
                flex: 1,
                fontSize: 18,
                fontWeight: "500",
                color: "black",
              }}
              onChangeText={(value) => (textRef.current = value)}
              placeholder="Type message..."
              placeholderTextColor="#888"
            />
            <TouchableOpacity
              onPress={handleSendMessage}
              style={{
                backgroundColor: "#dadadaff",
                borderRadius: 20,
                height: hp(4),
                width: widthPercentageToDP(9),
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 8,
              }}
            >
              <Feather name="send" size={hp(2.7)} color="gray" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatRoom;
