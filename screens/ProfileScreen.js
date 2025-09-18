// /screens/ProfileScreen.js
import React, { useContext } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { UserContext } from "../contexts/UserContext";

export default function ProfileScreen({ navigation }) {
  const { user, setUser } = useContext(UserContext);

  const handleLogout = () => {
    setUser(null);
    navigation.replace("Login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {user ? (
        <>
          <Text style={styles.info}>Name: {user.name}</Text>
          <Text style={styles.info}>Email: {user.email}</Text>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>LOG OUT</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={styles.info}>No user logged in.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#8BDAD3", padding: 16 },
  title: { fontSize: 24, fontWeight: "bold", color: "#089A9A", marginBottom: 20 },
  info: { fontSize: 16, color: "#333", marginBottom: 8 },
  logoutButton: { marginTop: 20, backgroundColor: "#089A9A", padding: 12, borderRadius: 8, width: "60%", alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "bold" },
});
