import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function HomePage({ navigation }) {
  const handleNotificationPress = () => {
    Alert.alert("Notifications", "You have no new notifications.");
  };

  const handlePlusPress = () => {
    Alert.alert(
      "Choose Action",
      "What would you like to do?",
      [
        {
          text: "File a Leave",
          onPress: () => navigation.navigate("FileLeave"),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: "row", marginRight: 10 }}>
          <TouchableOpacity onPress={handleNotificationPress} style={{ marginRight: 15 }}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handlePlusPress}>
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      ),
      headerTitle: "Dashboard",
      headerStyle: { backgroundColor: "#089A9A" },
      headerTintColor: "#fff",
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("AttendanceRecord")}
      >
        <Text style={styles.buttonText}>Attendance Record</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Leaves")}
      >
        <Text style={styles.buttonText}>Leaves</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("HolidayList")}
      >
        <Text style={styles.buttonText}>Holiday List</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#8BDAD3", alignItems: "center", justifyContent: "center", padding: 20 },
  button: { width: "80%", padding: 15, backgroundColor: "#089A9A", borderRadius: 10, alignItems: "center", marginBottom: 20 },
  buttonText: { fontSize: 18, color: "#fff", fontWeight: "600" },
});
