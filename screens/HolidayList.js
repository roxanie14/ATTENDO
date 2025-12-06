import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker"; // npm install @react-native-picker/picker

export default function HolidayList({ navigation }) {
  const [selectedYear, setSelectedYear] = useState("2025");

  const holidaysData = {
    2025: [
      { date: "2025-01-01", name: "New Year's Day" },
      { date: "2025-04-09", name: "Araw ng Kagitingan" },
      { date: "2025-04-17", name: "Maundy Thursday" },
      { date: "2025-04-18", name: "Good Friday" },
      { date: "2025-05-01", name: "Labor Day" },
      { date: "2025-06-12", name: "Independence Day" },
      { date: "2025-08-25", name: "National Heroes Day" },
      { date: "2025-11-30", name: "Bonifacio Day" },
      { date: "2025-12-25", name: "Christmas Day" },
      { date: "2025-12-30", name: "Rizal Day" },
    ],
    2026: [
      { date: "2026-01-01", name: "New Year's Day" },
      { date: "2026-04-09", name: "Araw ng Kagitingan" },
      { date: "2026-04-02", name: "Maundy Thursday" },
      { date: "2026-04-03", name: "Good Friday" },
      { date: "2026-05-01", name: "Labor Day" },
      { date: "2026-06-12", name: "Independence Day" },
      { date: "2026-08-21", name: "Ninoy Aquino Day" },
      { date: "2026-08-31", name: "National Heroes Day" },
      { date: "2026-11-30", name: "Bonifacio Day" },
      { date: "2026-12-25", name: "Christmas Day" },
      { date: "2026-12-30", name: "Rizal Day" },
    ],
    2027: [
      { date: "2027-01-01", name: "New Year's Day" },
      { date: "2027-04-09", name: "Araw ng Kagitingan" },
      { date: "2027-04-17", name: "Maundy Thursday" },
      { date: "2027-04-18", name: "Good Friday" },
      { date: "2027-05-01", name: "Labor Day" },
      { date: "2027-06-12", name: "Independence Day" },
      { date: "2027-08-21", name: "Ninoy Aquino Day" },
      { date: "2027-08-30", name: "National Heroes Day" },
      { date: "2027-11-30", name: "Bonifacio Day" },
      { date: "2027-12-25", name: "Christmas Day" },
      { date: "2027-12-30", name: "Rizal Day" },
    ],
  };

  const holidays = holidaysData[selectedYear] || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Image source={require("../assets/logo.png")} style={styles.logo} resizeMode="contain" />
          <Text style={styles.logoText}>ATTENDO</Text>
        </View>
      </View>

      {/* Back */}
      <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="black" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      {/* Title */}
      <View style={styles.titleBox}>
        <Text style={styles.titleText}>Holiday List</Text>
      </View>

      {/* Year Picker */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedYear}
          onValueChange={(itemValue) => setSelectedYear(itemValue)}
          style={{ color: "#089A9A" }}
        >
          <Picker.Item label="2025" value="2025" />
          <Picker.Item label="2026" value="2026" />
          <Picker.Item label="2027" value="2027" />
        </Picker>
      </View>

      {/* Table */}
      <View style={styles.tableHeader}>
        <Text style={styles.tableCol}>Date</Text>
        <Text style={styles.tableCol}>Holiday</Text>
      </View>
      <ScrollView style={{ flex: 1, marginTop: 5 }}>
        {holidays.map((holiday, index) => (
          <View key={index} style={styles.tableRow}>
            <Text style={styles.tableColData}>{holiday.date}</Text>
            <Text style={styles.tableColData}>{holiday.name}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Footer */}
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
  pickerContainer: { borderWidth: 1, borderColor: "#089A9A", borderRadius: 5, width: 120, alignSelf: "center", marginBottom: 10 },
  tableHeader: { flexDirection: "row", justifyContent: "space-around", marginTop: 10, paddingHorizontal: 10 },
  tableCol: { fontSize: 14, fontWeight: "bold", color: "#333" },
  tableRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  tableColData: { fontSize: 14, color: "#444", width: "45%", textAlign: "center" },
  footer: { height: 50, backgroundColor: "#089A9A", marginTop: "auto" },
});
