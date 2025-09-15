import AuthProvider from "@/AuthContext";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { MenuProvider } from "react-native-popup-menu";

import * as Notifications from "expo-notifications";
export default function Layout() {
  const router = useRouter();
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const roomId = response.notification.request.content.data.roomId;
        if (roomId) {
          router.push({
            pathname: "/chatRoom",
            params: roomId,
          });
          // router.push(`/chat/${roomId}`);
        }
      }
    );

    return () => sub.remove();
  }, []);

  return (
    <AuthProvider>
      <MenuProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" options={{ title: "Chat" }} />
          <Stack.Screen name="login" options={{ title: "Login" }} />
          <Stack.Screen name="signup" options={{ title: "Signup" }} />
        </Stack>
      </MenuProvider>
    </AuthProvider>
  );
}
