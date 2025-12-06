import React, { useContext, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { UserContext } from "../contexts/UserContext";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Leaves({ navigation }) {
  const { user } = useContext(UserContext);
  const [leaves, setLeaves] = useState([]);
  const [availableLeaves, setAvailableLeaves] = useState({ sick: 10, vacation: 10, emergency: 10 });

  useEffect(() => {
    if (user) fetchLeaves();
  }, [user]);

  const fetchLeaves = async () => {
    try {
      const res = await axios.get("http://10.0.3.134:5000/api/leaves");
      const userLeaves = res.data.filter(l => l.employee_id === user.id);
      setLeaves(userLeaves);

      // Compute available leaves including pending deductions
      let used = { sick: 0, vacation: 0, emergency: 0 };
      userLeaves.forEach(l => {
        if (l.status !== "Rejected") {
          const key = l.type.toLowerCase();
          used[key] += Number(l.days || 0);
        }
      });

      const stored = await AsyncStorage.getItem(`pendingLeaves_${user.id}`);
      const pendingLeaves = stored ? JSON.parse(stored) : [];
      pendingLeaves.forEach(l => {
        const key = l.type.toLowerCase();
        used[key] += Number(l.days || 0);
      });

      setAvailableLeaves({
        sick: 10 - used.sick,
        vacation: 10 - used.vacation,
        emergency: 10 - used.emergency
      });

    } catch (err) {
      console.warn("Failed to fetch leaves", err);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Image source={require("../assets/logo.png")} style={styles.logo} resizeMode="contain" />
          <Text style={styles.logoText}>ATTENDO</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="black" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.titleBox}>
        <Text style={styles.titleText}>Leave List</Text>
      </View>

      <TouchableOpacity style={styles.newLeaveButton} onPress={() => navigation.navigate("FileLeave")}>
        <Ionicons name="add-circle" size={20} color="#fff" />
        <Text style={styles.newLeaveText}>File New Leave</Text>
      </TouchableOpacity>

      <View style={styles.tableHeader}>
        <Text style={styles.tableCol}>Date</Text>
        <Text style={styles.tableCol}>Type</Text>
        <Text style={styles.tableCol}>Reason</Text>
        <Text style={styles.tableCol}>Days</Text>
        <Text style={styles.tableCol}>Status</Text>
      </View>

      <ScrollView style={{ marginHorizontal: 10, marginTop: 5 }}>
        {leaves.length > 0 ? (
          leaves.map((leave, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.tableCol}>
                {formatDate(leave.start_date)}{leave.days > 1 ? ` - ${formatDate(leave.end_date)}` : ""}
              </Text>
              <Text style={styles.tableCol}>{leave.type}</Text>
              <Text style={styles.tableCol}>{leave.reason}</Text>
              <Text style={styles.tableCol}>{leave.days}</Text>
              <Text style={styles.tableCol}>{leave.status}</Text>
            </View>
          ))
        ) : (
          <Text style={{ textAlign: "center", marginTop: 20 }}>No leave records found</Text>
        )}
      </ScrollView>

      <View style={styles.footer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7" },
  header: { backgroundColor: "#089A9A", padding: 10, flexDirection: "row", alignItems: "center" },
  logoRow: { flexDirection: "row", alignItems: "center" },
  logo: { width: 30, height: 30, marginRight: 5 },
  logoText: { fontWeight: "bold", fontSize: 14, color: "#fff" },
  backRow: { flexDirection: "row", alignItems: "center", marginTop: 10, marginLeft: 10 },
  backText: { marginLeft: 5, fontSize: 16 },
  titleBox: { backgroundColor: "#089A9A", alignSelf: "center", paddingVertical: 8, paddingHorizontal: 40, marginVertical: 15, borderRadius: 3 },
  titleText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  newLeaveButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#089A9A", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 5, alignSelf: "center", marginBottom: 15 },
  newLeaveText: { color: "#fff", fontWeight: "bold", marginLeft: 8 },
  tableHeader: { flexDirection: "row", justifyContent: "space-around", marginTop: 10, paddingHorizontal: 10 },
  tableRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  tableCol: { fontSize: 14, fontWeight: "bold", color: "#333", flex: 1, textAlign: "center", flexWrap: "wrap" },
  footer: { height: 50, backgroundColor: "#089A9A", marginTop: "auto" },
});
