import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "./../AuthContext.js";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { signUp } = useAuth();
  const { referrerId } = useLocalSearchParams();

  const handleSignup = async () => {
    try {
      const res = await signUp(username, email, password, referrerId);
      console.log("Signup successful!", res);
      if (referrerId) {
        router.replace(`/connect/${referrerId}`);
      } else {
        router.replace("/home"); // default home
      }
    } catch (err) {
      setError(err.message);
    }
    // try {
    //   const res = await signUp(username, email, password);
    //   console.log("Signup successful!", email, password, res);
    //   router.replace("/"); // go back to Home
    // } catch (err) {
    //   setError(err.message);
    // }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Signup</Text>
      {error ? <Text style={{ color: "red" }}>{error}</Text> : null}
      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        placeholderTextColor="gray"
      />
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        placeholderTextColor="gray"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />
      <Button title="Signup" onPress={handleSignup} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, marginBottom: 20, textAlign: "center" },
  input: { borderWidth: 1, marginBottom: 10, padding: 10, borderRadius: 5 },
});
