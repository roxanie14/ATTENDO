import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function HolidayList() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Holiday List</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#8BDAD3", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "bold", color: "#089A9A" },
});
