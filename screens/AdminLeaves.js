// /screens/AdminLeaves.js
import React, { useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from "react-native";
import { LeavesContext } from "../contexts/LeavesContext";

export default function AdminLeaves() {
  const { leaves, setLeaves } = useContext(LeavesContext);

  const handleStatusChange = (index, status) => {
    const updatedLeaves = [...leaves];
    updatedLeaves[index].status = status; // "Approved" or "Declined"
    setLeaves(updatedLeaves);
    Alert.alert("Success", `Leave ${status.toLowerCase()} successfully!`);
  };

  const renderLeave = ({ item, index }) => (
    <View style={styles.leaveCard}>
      <Text style={styles.leaveText}>Type: {item.leaveType}</Text>
      <Text style={styles.leaveText}>Reason: {item.reason}</Text>
      <Text style={styles.leaveText}>Date: {item.date}</Text>
      <Text style={[styles.leaveText, item.status && { fontWeight: "bold" }]}>
        Status: {item.status || "Pending"}
      </Text>

      {!item.status && (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#089A9A" }]}
            onPress={() => handleStatusChange(index, "Approved")}
          >
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "red" }]}
            onPress={() => handleStatusChange(index, "Declined")}
          >
            <Text style={styles.buttonText}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {leaves.length === 0 ? (
        <Text style={styles.noLeaves}>No leaves filed yet.</Text>
      ) : (
        <FlatList
          data={leaves}
          renderItem={renderLeave}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#8BDAD3", padding: 20 },
  leaveCard: {
    backgroundColor: "#F6FCFC",
    borderColor: "#089A9A",
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  leaveText: { fontSize: 16, marginBottom: 5, color: "#089A9A" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  button: { flex: 1, padding: 10, borderRadius: 8, alignItems: "center", marginHorizontal: 5 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  noLeaves: { color: "#089A9A", fontSize: 18, textAlign: "center", marginTop: 50 },
});
