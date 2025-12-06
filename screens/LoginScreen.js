import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import { UserContext } from "../contexts/UserContext";

// Replace with your PC's local IP on the same Wi-Fi
const API_BASE = "http://10.0.3.134:5000/api"; // <-- your Flask server IP

export default function LoginScreen({ navigation }) {
  const { setUser } = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.id) {
        // Save employee data to context
        setUser(data);

        // Optionally persist user for auto-login
        // await AsyncStorage.setItem("user", JSON.stringify(data));

        // Navigate to employee homepage
        navigation.replace("HomePage");
      } else {
        Alert.alert("Login Failed", data.error || "Invalid credentials");
      }
    } catch (err) {
      Alert.alert(
        "Error",
        "Cannot connect to server. Make sure your PC and device are on the same Wi-Fi network."
      );
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBottomBar} />
      <Image
        source={require("../assets/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.form}>
        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Password"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>LOG IN</Text>
        </TouchableOpacity>
        {status.length > 0 && <Text style={styles.status}>{status}</Text>}
      </View>

      <View style={[styles.topBottomBar, { bottom: 0, top: undefined }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", backgroundColor: "#8BDAD3" },
  topBottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "#00796B",
    top: 0,
  },
  logo: { width: 150, height: 150, marginTop: 120, marginBottom: 20 },
  form: { width: "100%", alignItems: "center" },
  input: {
    width: "80%",
    padding: 12,
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: 8,
    borderColor: "#089A9A",
    backgroundColor: "#F6FCFC",
  },
  button: {
    backgroundColor: "#089A9A",
    padding: 14,
    borderRadius: 8,
    width: "80%",
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  status: { marginTop: 8, color: "red" },
});
