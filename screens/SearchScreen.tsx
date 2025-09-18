// /screens/SearchScreen.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function SearchScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search</Text>
      <Text style={styles.label}>Find users, records, or attendance logs.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#8BDAD3" },
  title: { fontSize: 28, fontWeight: "bold", color: "#089A9A", marginBottom: 20 },
  label: { fontSize: 18, color: "#333" },
});
