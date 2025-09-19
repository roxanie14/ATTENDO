import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function Homepage({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>

        {/* Right: Bell and Plus icons */}
        <View style={styles.icons}>
          <TouchableOpacity onPress={() => alert("Notifications")}>
            <Ionicons name="notifications-outline" size={28} color="#089A9A" />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginLeft: 15 }}
            onPress={() => navigation.navigate("FileLeave")}
          >
            <Ionicons name="add-circle-outline" size={28} color="#089A9A" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("AttendanceRecord")}
        >
          <Text style={styles.buttonText}>Go to Attendance Record</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("Leaves")}
        >
          <Text style={styles.buttonText}>Go to Leaves</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("HolidayList")}
        >
          <Text style={styles.buttonText}>Go to Holiday List</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#8BDAD3" }, // ✅ always fills screen
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 15,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 20, // ✅ safe spacing
    backgroundColor: "#fff",
    elevation: 3, // shadow for Android
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#089A9A" },
  icons: { flexDirection: "row", alignItems: "center" },
  content: { flex: 1, alignItems: "center", justifyContent: "center" }, // ✅ fills remaining space
  button: {
    backgroundColor: "#089A9A",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
    minWidth: 220, // ✅ makes buttons equal size (optional)
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});
