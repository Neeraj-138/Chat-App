import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "./firebaseConfig";

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("Current User at AuthContext", firebaseUser);
      if (firebaseUser) {
        setIsAuthenticated(true);
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
        });

        const token = await registerForPushNotificationsAsync();
        if (token) {
          await setDoc(
            doc(db, "users", firebaseUser.uid),
            { expoPushToken: token },
            { merge: true }
          );
        }
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setLoading(false);
      return unsubscribe;
    });
  }, []);

  //signup
  const signUp = async (username, email, password, referrerId) => {
    setError(null);
    try {
      const resp = await createUserWithEmailAndPassword(auth, email, password);
      console.log("Respose after signup", resp);
      await setDoc(doc(db, "users", resp.user.uid), {
        username,
        userId: resp.user.uid,
        email: resp.user.email,
        invitedBy: referrerId || null, // <-- save referrerId if provided
        createdAt: serverTimestamp(),
      });
      return resp;
    } catch (error) {
      setError(error);
      throw error;
    }
  };

  // login
  const login = async (email, password) => {
    setError(null);
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  // logout
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, error, signUp, logout, login, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};

// helper for push notifications
async function registerForPushNotificationsAsync() {
  let token;
  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      console.log("Failed to get push token");
      return null;
    }
    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("Expo push token:", token);
    return token;
  } else {
    console.log("Must use physical device for Push Notifications");
    return null;
  }
}
