import React, { useState, useContext } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from "react-native";
import { UserContext } from "../contexts/UserContext";

export default function LoginScreen({ navigation }) {
  const { setUser } = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleLogin = () => {
    const validUsers = [
      { email: "admin@example.com", password: "admin123", name: "Admin", role: "admin" },
      { email: "user1@example.com", password: "user123", name: "User 1", role: "user" },
    ];

    const found = validUsers.find(u => u.email === email && u.password === password);

    if (found) {
      setUser(found);
      setStatus("Login successful!");
      navigation.replace("HomePage"); // ✅ Changed to match your actual homepage
    } else {
      setStatus("Invalid email or password.");
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo.png")} style={styles.logo} resizeMode="contain" />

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", padding: 16, backgroundColor: "#8BDAD3" },
  logo: { width: 150, height: 150, marginTop: 100, marginBottom: 5 },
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
  button: { backgroundColor: "#089A9A", padding: 14, borderRadius: 8, width: "80%", alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  status: { marginTop: 8, color: "red" },
});
