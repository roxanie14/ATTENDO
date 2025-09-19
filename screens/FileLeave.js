import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

export default function FileLeave({ navigation }) {
  const [leaveType, setLeaveType] = useState("Sick Leave"); // default
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    // For now, just go back to homepage
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Type of Leave:</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={leaveType}
          onValueChange={(itemValue) => setLeaveType(itemValue)}
          style={{ height: 50 }}
        >
          <Picker.Item label="Sick Leave" value="Sick Leave" />
          <Picker.Item label="Vacation Leave" value="Vacation Leave" />
          <Picker.Item label="Emergency Leave" value="Emergency Leave" />
        </Picker>
      </View>

      <Text style={styles.label}>Reason:</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your reason"
        value={reason}
        onChangeText={setReason}
      />

      <Button title="Submit" onPress={handleSubmit} color="#089A9A" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#8BDAD3",
    padding: 20,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#089A9A",
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: "#3d8181ff",
    borderRadius: 5,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#089A9A",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
});
