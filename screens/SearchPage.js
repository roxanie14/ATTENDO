import React, { useContext, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { UserContext } from "../contexts/UserContext";

export default function SearchPage({ navigation }) {
  const { user } = useContext(UserContext);
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("desc"); // "desc" = latest first

  const records = user?.attendanceRecords || [];

  // 🔍 Filter by date, status, or location
  const filteredRecords = records
    .filter((record) => {
      const date = new Date(record.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const status = record.status || "";
      const location = record.location || "";
      return (
        date.toLowerCase().includes(query.toLowerCase()) ||
        status.toLowerCase().includes(query.toLowerCase()) ||
        location.toLowerCase().includes(query.toLowerCase())
      );
    })
    .sort((a, b) => {
      // 🔄 Sort by date
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  const toggleSort = () => {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  };

  return (
    <View style={styles.container}>
      {/* 🔙 Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Search Attendance</Text>
        <TouchableOpacity onPress={toggleSort}>
          <Ionicons
            name={sortOrder === "desc" ? "arrow-down" : "arrow-up"}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      {/* 🔍 Search Input */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#777" />
        <TextInput
          style={styles.input}
          placeholder="Search by date, status, or location..."
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* 📋 Results */}
      <ScrollView style={{ marginTop: 10 }}>
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record, index) => (
            <View key={index} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Date:</Text>
                <Text style={styles.value}>
                  {new Date(record.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Time In:</Text>
                <Text style={styles.value}>{record.timeIn || "--:--"}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Time Out:</Text>
                <Text style={styles.value}>{record.timeOut || "--:--"}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Status:</Text>
                <Text
                  style={[
                    styles.value,
                    { color: record.status === "Present" ? "green" : "red" },
                  ]}
                >
                  {record.status || "N/A"}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Location:</Text>
                <Text style={[styles.value, { color: "#444" }]}>
                  {record.location || "Unknown"}
                </Text>
              </View>

              {/* 🖼️ Photo Preview */}
              <View style={styles.photoRow}>
                {record.photoIn && (
                  <Image source={{ uri: record.photoIn }} style={styles.photo} />
                )}
                {record.photoOut && (
                  <Image source={{ uri: record.photoOut }} style={styles.photo} />
                )}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noResult}>No matching records found</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7", paddingTop: 40 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#089A9A",
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    margin: 15,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#089A9A",
  },
  input: { flex: 1, padding: 8, color: "#000" },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 3,
  },
  label: { fontWeight: "bold", color: "#089A9A" },
  value: { color: "#333" },
  photoRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
  photo: {
    width: 60,
    height: 60,
    borderRadius: 6,
    marginHorizontal: 5,
  },
  noResult: {
    textAlign: "center",
    marginTop: 40,
    color: "#555",
    fontSize: 16,
  },
});
