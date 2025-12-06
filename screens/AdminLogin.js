import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

export default function AdminLogin({ navigation }) {
  const [password, setPassword] = useState("");
  const ADMIN_PASSWORD = "admin123"; // change anytime

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setPassword("");
      navigation.replace("AdminScreen");
    } else {
      Alert.alert("Access Denied", "Incorrect admin password.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Access</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Admin Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>LOGIN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#8BDAD3" },
  title: { fontSize: 22, fontWeight: "bold", color: "#00796B", marginBottom: 20 },
  input: {
    width: "80%",
    backgroundColor: "#F6FCFC",
    borderWidth: 1,
    borderColor: "#089A9A",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#089A9A",
    padding: 12,
    borderRadius: 8,
    width: "80%",
    alignItems: "center",
  },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});