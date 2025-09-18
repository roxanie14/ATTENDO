import React, { useState, useContext } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { LeavesContext } from "../contexts/LeavesContext";
import { UserContext } from "../contexts/UserContext"; // ✅ Added to get current user

export default function FileLeave({ navigation }) {
  const { leaves, setLeaves } = useContext(LeavesContext);
  const { user } = useContext(UserContext); // ✅ Get logged-in user
  const [leaveType, setLeaveType] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    if (!leaveType || !reason) {
      Alert.alert("Error", "Please select a leave type and enter a reason.");
      return;
    }

    // ✅ Add userEmail and status
    const newLeave = {
      leaveType,
      reason,
      date: new Date().toLocaleDateString(),
      status: "Pending",
      userEmail: user?.email || "",
    };

    setLeaves([...leaves, newLeave]);
    Alert.alert("Success", "Leave filed successfully!");
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Leave Type</Text>
      <Picker
        selectedValue={leaveType}
        style={styles.input}
        onValueChange={(itemValue) => setLeaveType(itemValue)}
      >
        <Picker.Item label="Select leave type" value="" />
        <Picker.Item label="Sick" value="Sick" />
        <Picker.Item label="Vacation" value="Vacation" />
        <Picker.Item label="Emergency" value="Emergency" />
      </Picker>

      <Text style={styles.label}>Reason</Text>
      <TextInput
        placeholder="Enter reason"
        style={styles.input}
        value={reason}
        onChangeText={setReason}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#8BDAD3" },
  label: { fontSize: 16, fontWeight: "bold", color: "#089A9A", marginBottom: 5 },
  input: { width: "100%", padding: 12, borderWidth: 1, borderColor: "#089A9A", borderRadius: 8, marginBottom: 20, backgroundColor: "#F6FCFC" },
  button: { backgroundColor: "#089A9A", padding: 14, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
