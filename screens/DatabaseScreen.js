import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { getEmployees, getLeaves, getAttendance } from "../services/api";

export default function DatabaseScreen() {
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const empData = await getEmployees();
        const leaveData = await getLeaves();
        const attData = await getAttendance();
        setEmployees(empData);
        setLeaves(leaveData);
        setAttendance(attData);
      } catch (err) {
        console.warn(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Employees</Text>
      {employees.map((emp) => (
        <View key={emp.id} style={styles.card}>
          <Text>Email: {emp.email}</Text>
          <Text>Department: {emp.department}</Text>
          <Text>Shift: {emp.shift}</Text>
        </View>
      ))}
      <Text style={styles.title}>Leaves</Text>
      {leaves.map((l) => (
        <View key={l.id} style={styles.card}>
          <Text>Email: {l.email}</Text>
          <Text>Type: {l.type}</Text>
          <Text>Status: {l.status}</Text>
        </View>
      ))}
      <Text style={styles.title}>Attendance</Text>
      {attendance.map((a) => (
        <View key={a.id} style={styles.card}>
          <Text>Email: {a.email}</Text>
          <Text>Date: {a.date}</Text>
          <Text>Status: {a.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#8BDAD3" },
  title: { fontSize: 22, fontWeight: "bold", marginVertical: 10, color: "#00796B" },
  card: { backgroundColor: "#F6FCFC", borderRadius: 10, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: "#089A9A" },
});
