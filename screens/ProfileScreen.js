import React, { useContext, useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import { UserContext } from "../contexts/UserContext";
import { useFocusEffect } from "@react-navigation/native";

const API_BASE = "http://10.0.3.134:5000/api"; // Update with your actual API

export default function ProfileScreen({ navigation }) {
  const { user, setUser } = useContext(UserContext);
  const [profile, setProfile] = useState({});

  // Fetch profile from API
  const fetchProfile = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/employees`);
      const data = await res.json();
      const emp = data.find((e) => e.email === user.email); // find employee by logged in email
      if (emp) setProfile(emp);
    } catch (err) {
      console.warn("Failed to fetch profile", err);
    }
  };

  // Redirect to login if user is null
  useEffect(() => {
    if (!user) {
      navigation.replace("LoginScreen");
    }
  }, [user]);

  // Fetch profile when screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  // Logout handler
  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            setUser(null);
            navigation.replace("LoginScreen");
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Function to filter out any image-related fields
  const filteredProfileEntries = Object.entries(profile).filter(
    ([key, value]) =>
      !["photo", "face", "id", "name", "email"].includes(key) &&
      !(typeof value === "string" && (value.startsWith("http://") || value.startsWith("https://") || value.endsWith(".jpeg") || value.endsWith(".jpg") || value.endsWith(".png")))
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Name and email */}
        <Text style={styles.name}>{profile.name || user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        {/* Other profile details (excluding images) */}
        {filteredProfileEntries.length > 0 ? (
          filteredProfileEntries.map(([key, value]) => (
            <Text style={styles.info} key={key}>
              {key.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}: {value || "--"}
            </Text>
          ))
        ) : (
          <Text style={styles.info}>No additional info available</Text>
        )}

        {/* Logout button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7" },
  header: { padding: 15, backgroundColor: "#089A9A", alignItems: "center" },
  title: { fontSize: 22, color: "#fff", fontWeight: "bold" },
  content: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  name: { fontSize: 22, fontWeight: "bold", marginBottom: 5, color: "#00796B" },
  email: { fontSize: 16, marginBottom: 10, color: "#004D40" },
  info: { fontSize: 16, marginVertical: 2, color: "#004D40" },
  logoutButton: {
    marginTop: 30,
    backgroundColor: "#089A9A",
    paddingVertical: 12,
    paddingHorizontal: 50,
    borderRadius: 25,
  },
  logoutText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
