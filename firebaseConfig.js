// firebaseConfig.js
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

// 🔹 Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCTVjkP86tKCjIn8Ck3C_2_ClcpEVKxC3I",
  authDomain: "chatapp-ac7a6.firebaseapp.com",
  projectId: "chatapp-ac7a6",
  storageBucket: "chatapp-ac7a6.firebasestorage.app",
  messagingSenderId: "176202050212",
  appId: "1:176202050212:web:41e266e5dd3f975e141431",
  measurementId: "G-SDQFR60EV0",
};

const app = initializeApp(firebaseConfig);

// 🔹 Use proper persistence based on platform
let auth;
if (Platform.OS === "web") {
  auth = getAuth(app); // Web
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage), // Mobile
  });
}

export { auth, app };

// ✅ Firestore
export const db = getFirestore(app);
export const userRef = collection(db, "users");
export const roomRef = collection(db, "rooms");
