import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function AttendanceRecord() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Attendance Record Page</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#8BDAD3", justifyContent: "center", alignItems: "center" },
  text: { fontSize: 18, color: "#089A9A", fontWeight: "bold" },
});
