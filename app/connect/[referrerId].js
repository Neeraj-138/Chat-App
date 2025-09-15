import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../../AuthContext";

export default function ConnectScreen() {
  const router = useRouter();
  const { referrerId } = useLocalSearchParams();
  const { user } = useAuth();
  const db = getFirestore();

  useEffect(() => {
    const connectUsers = async () => {
      try {
        if (!user || !referrerId) return;

        // Step 1: check if a room already exists with both users
        const roomsRef = collection(db, "rooms");
        const q = query(roomsRef, where("members", "array-contains", user.uid));
        const snapshot = await getDocs(q);

        let existingRoom = null;
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.members.includes(referrerId)) {
            existingRoom = { id: docSnap.id, ...data };
          }
        });

        // Step 2: If exists → redirect
        if (existingRoom) {
          router.replace(`/home`);
          return;
        }

        // Step 3: Else create a new room
        const newRoomRef = await addDoc(roomsRef, {
          members: [user.uid, referrerId],
          createdAt: serverTimestamp(),
        });

        router.replace(`/home`);
      } catch (err) {
        console.error("Error connecting users:", err);
      }
    };

    connectUsers();
  }, [user, referrerId]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
