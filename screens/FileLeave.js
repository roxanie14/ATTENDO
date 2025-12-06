import React, { useState, useContext } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../contexts/UserContext";

export default function FileLeave({ navigation }) {
  const { user, setUser } = useContext(UserContext);
  const [leaveType, setLeaveType] = useState("");
  const [reason, setReason] = useState("");
  const [days, setDays] = useState("");

  const handleSubmit = async () => {
    const leaveDays = parseInt(days);

    if (!leaveType || !reason) {
      Alert.alert("Error", "Please select a leave type and enter a reason.");
      return;
    }
    if (isNaN(leaveDays) || leaveDays <= 0) {
      Alert.alert("Error", "Enter a valid number of leave days.");
      return;
    }

    const startDate = new Date().toISOString().split("T")[0];
    const endDate = new Date(new Date().setDate(new Date().getDate() + leaveDays - 1))
      .toISOString()
      .split("T")[0];

    const newLeave = {
      employee_id: user.id,
      type: leaveType,
      reason,
      days: leaveDays,
      start_date: startDate,
      end_date: endDate,
      status: "Pending",
    };

    try {
      await axios.post("http://10.0.3.134:5000/api/file_leave", newLeave);
    } catch (err) {
      console.warn("Failed to submit leave", err);
      Alert.alert("Error", "Failed to submit leave request.");
      return;
    }

    // Save pending leave in AsyncStorage
    const stored = await AsyncStorage.getItem(`pendingLeaves_${user.id}`);
    const pendingLeaves = stored ? JSON.parse(stored) : [];
    pendingLeaves.push(newLeave);
    await AsyncStorage.setItem(`pendingLeaves_${user.id}`, JSON.stringify(pendingLeaves));

    // Update front-end user leaves
    const updatedUser = { 
      ...user, 
      leaves: [...(user.leaves || []), newLeave]
    };
    setUser(updatedUser);

    Alert.alert("Success", "Leave filed successfully!");
    setLeaveType("");
    setReason("");
    setDays("");
    navigation.navigate("Leaves", { refresh: true });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}></View>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="black" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Leave Type</Text>
      <View style={styles.pickerBox}>
        <Picker selectedValue={leaveType} onValueChange={(value) => setLeaveType(value)}>
          <Picker.Item label="Select leave type" value="" />
          <Picker.Item label="Sick Leave" value="Sick Leave" />
          <Picker.Item label="Vacation Leave" value="Vacation Leave" />
          <Picker.Item label="Emergency Leave" value="Emergency Leave" />
        </Picker>
      </View>

      <Text style={styles.label}>Number of Days</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter number of leave days"
        keyboardType="numeric"
        value={days}
        onChangeText={setDays}
      />

      <Text style={styles.label}>Reason</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter reason"
        value={reason}
        onChangeText={setReason}
      />

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>SUBMIT</Text>
      </TouchableOpacity>

      <View style={styles.footer}></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7", padding: 16 },
  header: { backgroundColor: "#089A9A", height: 60 },
  backButton: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  backText: { marginLeft: 5, fontSize: 16 },
  label: { marginTop: 20, marginBottom: 5, marginLeft: 5, fontSize: 16 },
  pickerBox: { borderWidth: 1, borderColor: "#089A9A", borderRadius: 5, marginBottom: 15, backgroundColor: "#8BDAD3" },
  input: { borderWidth: 1, borderColor: "#089A9A", borderRadius: 5, padding: 10, marginBottom: 15, backgroundColor: "#8BDAD3" },
  submitButton: { backgroundColor: "#089A9A", padding: 12, borderRadius: 5, alignItems: "center", marginTop: 10, alignSelf: "center", width: "60%" },
  submitText: { color: "#fff", fontWeight: "bold" },
  footer: { backgroundColor: "#089A9A", height: 50, position: "absolute", bottom: 0, left: 0, right: 0 },
});
