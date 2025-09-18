import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function AttendanceRecord() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance Record</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#8BDAD3", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "bold", color: "#089A9A" },
});
