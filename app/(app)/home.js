import { useAuth } from "@/AuthContext";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  setDoc,
  Timestamp,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ChatList from "../../components/ChatList";
import { userRef } from "./../../firebaseConfig";

import * as Linking from "expo-linking"; // for invite link
import * as MailComposer from "expo-mail-composer"; // for sending email
import { useRouter } from "expo-router";
import { getRoomId } from "../../utility/common";
const Home = () => {
  const { user } = useAuth();

  const [connectedUsers, setConnectedUsers] = useState([]);
  const db = getFirestore();
  const router = useRouter();
  const [email, setEmail] = useState("");

  const [users, setUsers] = useState([1, 2, 3]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const backAction = () => {
      // Prevent going back
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);
  useEffect(() => {
    if (!user?.uid) return;

    // 🔎 Listen to rooms where current user is a member
    const roomsRef = collection(db, "rooms");
    const q = query(roomsRef, where("members", "array-contains", user.uid));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      let tempUsers = [];

      for (const docSnap of snapshot.docs) {
        const room = docSnap.data();
        const otherUserId = room.members.find((m) => m !== user.uid);

        if (otherUserId) {
          const userDoc = await getDoc(doc(db, "users", otherUserId));
          if (userDoc.exists()) {
            tempUsers.push({
              roomId: docSnap.id,
              ...userDoc.data(), // e.g. name, email
            });
          }
        }
      }

      setConnectedUsers(tempUsers);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (user?.uid) {
      getAllUsers();
    }
  }, []);
  const getAllUsers = async () => {
    //fetch users except me
    // fetch users except me
    const que = query(userRef, where("userId", "!=", user?.uid));
    const querySnapshot = await getDocs(que);

    let data = [];
    querySnapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() }); // spread object, not spread into array
    });

    setUsers(data);
  };

  const handleStartChat = async () => {
    console.log("start chat with", email);
    if (!email.trim()) return;
    try {
      // 🔹 Look for user in Firestore
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // ✅ User exists → create room
        const otherUser = querySnapshot.docs[0].data();
        const otherUserId = otherUser.userId;

        const roomId = getRoomId(user.uid, otherUserId);
        await setDoc(doc(db, "rooms", roomId), {
          roomId,
          users: [user.uid, otherUserId],
          createdAt: Timestamp.now(),
          lastMessage: null,
        });

        Alert.alert("Success", "Chat room created!");
        setVisible(false);
      } else {
        // const inviteLink = Linking.createURL("/invite", {
        //   queryParams: { referrerId: user.uid },
        // });

        // const rawLink = Linking.createURL("/invite/" + user.uid);
        // const inviteLink = Linking.createURL("invite/" + user.uid, {
        //   scheme: "chatapp",
        // });
        const rawLink = Linking.createURL(`/invite/${user.uid}`);

        const inviteLink = rawLink.replace("/--", ""); // trims /--/
        // console.log("invite link:", inviteLink);
        // const inviteLink = Linking.createURL("/", {
        //   queryParams: { referrer: user.uid },
        // });
        console.log("link:", inviteLink);

        const message = `Hi 👋, your friend invited you to join our chat app!\n\nJoin here: ${inviteLink}`;

        const isAvailable = await MailComposer.isAvailableAsync();
        if (isAvailable) {
          await MailComposer.composeAsync({
            recipients: [email],
            subject: "Chat App Invite",
            body: message,
          });
          Alert.alert("Invite Sent", `An invite was sent to ${email}`);
        } else {
          Alert.alert("Error", "Email not available on this device");
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Popup Modal */}
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.title}>Enter user email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="user@example.com"
              style={styles.input}
              keyboardType="email-address"
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.okBtn} onPress={handleStartChat}>
                <Text style={styles.btnText}>Send Invite</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={{
          width: "100%",
          flexDirection: "row",
          marginTop: 2,
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontSize: 18,
            flexDirection: "row",
            backgroundColor: "green",
            width: "97%",
            borderRadius: 10,
            alignItems: "center",
            textAlign: "center",
            justifyContent: "center",
            padding: 7,
          }}
        >
          Start Chat
        </Text>
      </TouchableOpacity>

      {users.length > 0 ? (
        <ChatList currentUser={user} users={connectedUsers} />
      ) : (
        <View>
          <ActivityIndicator size={"large"} />
        </View>
      )}
    </View>
  );
};

export default Home;
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  startChatBtn: {
    backgroundColor: "#4a90e2",
    padding: 12,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
  },
  title: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelBtn: {
    backgroundColor: "#999",
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  okBtn: {
    backgroundColor: "#4a90e2",
    padding: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
});
