// /screens/Leaves.js
import React, { useContext, useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, Alert } from "react-native";
import { LeavesContext } from "../contexts/LeavesContext";
import { UserContext } from "../contexts/UserContext";

export default function Leaves() {
  const { leaves } = useContext(LeavesContext);
  const { user } = useContext(UserContext);
  const [userLeaves, setUserLeaves] = useState([]);

  useEffect(() => {
    // Filter leaves by logged-in user
    const filtered = leaves.filter((l) => l.userEmail === user?.email);
    setUserLeaves(filtered);

    // Notify user about leave status changes
    filtered.forEach((leave) => {
      if (leave.status === "Approved" && !leave.notifiedApproved) {
        Alert.alert("Leave Approved", `Your ${leave.leaveType} leave on ${leave.date} has been approved.`);
        leave.notifiedApproved = true; // Prevent multiple alerts
      }
      if (leave.status === "Declined" && !leave.notifiedDeclined) {
        Alert.alert("Leave Declined", `Your ${leave.leaveType} leave on ${leave.date} has been declined.`);
        leave.notifiedDeclined = true;
      }
    });
  }, [leaves]);

  const renderItem = ({ item }) => (
    <View style={styles.leaveItem}>
      <Text style={styles.leaveText}>Type: {item.leaveType}</Text>
      <Text style={styles.leaveText}>Reason: {item.reason}</Text>
      <Text style={styles.leaveText}>Date: {item.date}</Text>
      <Text style={[styles.leaveText, item.status === "Approved" ? styles.approved : styles.declined]}>
        Status: {item.status}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {userLeaves.length === 0 ? (
        <Text style={styles.noLeaves}>No leaves filed yet.</Text>
      ) : (
        <FlatList
          data={userLeaves}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#8BDAD3" },
  leaveItem: { marginBottom: 15, padding: 15, backgroundColor: "#F6FCFC", borderRadius: 10 },
  leaveText: { fontSize: 16, color: "#089A9A", marginBottom: 5 },
  approved: { color: "green", fontWeight: "bold" },
  declined: { color: "red", fontWeight: "bold" },
  noLeaves: { fontSize: 18, color: "#089A9A", textAlign: "center", marginTop: 50 },
});
