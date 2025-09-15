// app/invite/[referrerId].js
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Text, View } from "react-native";
import { useAuth } from "../../AuthContext";

export default function InviteScreen() {
  const { referrerId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const handleContinue = () => {
    console.log("user is", user);
    try {
      if (user) {
        router.push(`/connect/${referrerId}`);
      } else {
        // User not logged in → navigate to signup and pass referrerId
        router.push({
          pathname: "/signup",
          params: { referrerId },
        });
      }
    } catch (error) {
      console.log("getting error", error);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>You were invited by {referrerId}</Text>
      <Button title="Continue" onPress={handleContinue} />
    </View>
  );
}
