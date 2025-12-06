import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Linking,
  Alert,
  RefreshControl,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

// -------------------------
// CONFIG - update if needed
// -------------------------
const API_BASE = "http://10.0.3.134:5000/api";
const PHOTO_BASE = "http://10.0.3.134:5000/attendance_photos/";

export default function AttendanceRecord({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  // Helper: return a safe URI that Image can use
  const getPhotoUri = (value) => {
    if (!value) return null;

    // If full data URI (base64) already
    if (typeof value === "string" && value.startsWith("data:image")) return value;

    // Sometimes the server already returns a full URL
    if (typeof value === "string" && (value.startsWith("http") || value.startsWith("file://"))) return value;

    // Some clients accidentally saved raw base64 string (without prefix) — detect length
    if (typeof value === "string" && value.length > 1000 && !value.includes("/")) {
      // assume it's raw base64, prefix it
      return `data:image/jpeg;base64,${value}`;
    }

    // Otherwise assume it's a filename stored on the backend
    return `${PHOTO_BASE}${value}`;
  };

  // Local-only record detection
  const isLocalRecord = (record) => {
    // your backend provides id for synced records; local lastAttendance has no id
    return !record || !record.id;
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", fetchAttendance);
    fetchAttendance();
    return unsubscribe;
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const saved = await AsyncStorage.getItem("lastAttendance");
      let localRecord = saved ? JSON.parse(saved) : null;

      // normalize field names for local record
      if (localRecord) {
        if (!localRecord.employee_name && localRecord.name) localRecord.employee_name = localRecord.name;
        // ensure photo fields follow snake_case so UI can read them
        if (localRecord.timeInPhoto && !localRecord.time_in_photo) localRecord.time_in_photo = localRecord.timeInPhoto;
        if (localRecord.timeOutPhoto && !localRecord.time_out_photo) localRecord.time_out_photo = localRecord.timeOutPhoto;
      }

      const res = await fetch(`${API_BASE}/attendance`);
      const data = await res.json();

      if (res.ok) {
        // make sure server data uses snake_case fallback mapping
        const normalized = (data || []).map((r) => ({
          ...r,
          time_in_photo: r.time_in_photo || r.timeInPhoto || r.timeInphoto || r.timeIn || null,
          time_out_photo: r.time_out_photo || r.timeOutPhoto || r.timeOut || null,
        }));

        if (localRecord && !normalized.find((r) => r.id === localRecord.id)) {
          setRecords([localRecord, ...normalized]);
        } else {
          setRecords(normalized);
        }
      } else {
        if (localRecord) setRecords([localRecord]);
        else Alert.alert("Error", "Failed to fetch attendance data");
      }
    } catch (err) {
      console.log("fetchAttendance error:", err);
      const saved = await AsyncStorage.getItem("lastAttendance");
      if (saved) setRecords([JSON.parse(saved)]);
      else Alert.alert("Error", "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAttendance();
    setRefreshing(false);
  };

  const openMap = (record) => {
    let url = "";
    if (record.location) {
      const [lat, lng] = record.location.split(",");
      url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lat + "," + lng)}`;
    } else if (record.location_name) {
      url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(record.location_name)}`;
    } else {
      Alert.alert("No location available");
      return;
    }
    Linking.openURL(url).catch((err) => console.error("Error opening map", err));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "--/--/----";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const openModal = (uri) => {
    setModalImage(uri);
    setModalVisible(true);
  };

  const getStatus = (record) => {
    const scheduledIn = "08:00";
    const scheduledOut = "17:00";

    if (!record.time_in && !record.time_out) return "Absent";
    if (!record.time_in || !record.time_out) return "Undertime";

    const toMinutes = (t) => t.split(":").reduce((acc, val, i) => acc + val * (i === 0 ? 60 : 1), 0);
    const timeOut = record.time_out ? toMinutes(record.time_out) : 0;
    if (timeOut > toMinutes(scheduledOut)) return "Overtime";
    return "Present";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present":
        return "#2E7D32";
      case "Overtime":
        return "#1B5E20";
      case "Undertime":
        return "#EF6C00";
      case "Absent":
        return "#D32F2F";
      default:
        return "#000";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logoText}>ATTENDO</Text>
      </View>

      <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="black" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.titleBox}>
        <Text style={styles.titleText}>Attendance Record</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#089A9A" style={{ marginTop: 20 }} />
      ) : (
        <ScrollView
          style={{ marginHorizontal: 10 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {records.length > 0 ? (
            records.map((record, idx) => {
              const status = record.status || getStatus(record);

              // prefer snake_case fields (time_in_photo / time_out_photo) but support camelCase too
              const timeInPhotoField = record.time_in_photo || record.timeInPhoto || null;
              const timeOutPhotoField = record.time_out_photo || record.timeOutPhoto || null;

              const timeInUri = getPhotoUri(timeInPhotoField);
              const timeOutUri = getPhotoUri(timeOutPhotoField);

              return (
                <View
                  key={idx}
                  style={[
                    styles.recordCard,
                    isLocalRecord(record) && { borderColor: "#FF9800", borderWidth: 1 },
                  ]}
                >
                  {isLocalRecord(record) && (
                    <View style={styles.localBadge}>
                      <Text style={{ fontSize: 12, color: "#E65100", fontWeight: "600" }}>
                        📍 Local Record (Not Synced)
                      </Text>
                    </View>
                  )}

                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <View>
                      <Text style={styles.nameText}>{record.employee_name || "Unknown"}</Text>
                      <Text style={styles.deptText}>{record.department || ""}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: "#666" }}>{formatDate(record.date)}</Text>
                  </View>

                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      marginBottom: 4,
                      color: getStatusColor(status),
                    }}
                  >
                    Status: {status}
                  </Text>

                  <View style={styles.timeContainer}>
                    <View style={styles.timeBlock}>
                      <Text style={styles.timeLabel}>Time In</Text>
                      <Text style={styles.timeValue}>{record.time_in || "--:--"}</Text>
                    </View>
                    <View style={styles.timeBlock}>
                      <Text style={styles.timeLabel}>Time Out</Text>
                      <Text style={styles.timeValue}>{record.time_out || "--:--"}</Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    {timeInUri && (
                      <TouchableOpacity
                        style={{ alignItems: "center", marginRight: 10 }}
                        onPress={() => openModal(timeInUri)}
                      >
                        <Text style={{ fontSize: 12, color: "#555" }}>Time In Photo</Text>
                        <Image source={{ uri: timeInUri }} style={{ width: 80, height: 80, borderRadius: 6 }} />
                      </TouchableOpacity>
                    )}

                    {timeOutUri && (
                      <TouchableOpacity style={{ alignItems: "center" }} onPress={() => openModal(timeOutUri)}>
                        <Text style={{ fontSize: 12, color: "#555" }}>Time Out Photo</Text>
                        <Image source={{ uri: timeOutUri }} style={{ width: 80, height: 80, borderRadius: 6 }} />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 13, color: "#333", marginBottom: 4 }}>
                      {record.location_name || "Location not available"}
                    </Text>
                    <TouchableOpacity onPress={() => openMap(record)} style={styles.mapButton}>
                      <Text style={{ color: "#fff", textAlign: "center" }}>View on Map</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          ) : (
            <Text style={{ textAlign: "center", marginTop: 20 }}>No attendance records found</Text>
          )}
        </ScrollView>
      )}

      <Modal animationType="fade" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={{ color: "#fff", fontSize: 16 }}>Close</Text>
            </Pressable>
            {modalImage && (
              <Image source={{ uri: modalImage }} style={{ width: 250, height: 250, borderRadius: 8 }} resizeMode="contain" />
            )}
          </View>
        </View>
      </Modal>

      <View style={styles.footer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7" },
  header: { backgroundColor: "#089A9A", padding: 10 },
  logoText: { fontWeight: "bold", fontSize: 18, color: "#fff", textAlign: "center" },
  backRow: { flexDirection: "row", alignItems: "center", marginTop: 10, marginLeft: 10 },
  backText: { marginLeft: 5, fontSize: 16 },
  titleBox: {
    backgroundColor: "#089A9A",
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 40,
    marginVertical: 15,
    borderRadius: 3,
  },
  titleText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  recordCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    marginVertical: 6,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  timeContainer: { flexDirection: "row", justifyContent: "space-around", marginTop: 6 },
  timeBlock: { alignItems: "center", flex: 1 },
  timeLabel: { fontSize: 13, fontWeight: "600", color: "#555", marginBottom: 2 },
  timeValue: { fontSize: 16, fontWeight: "bold", color: "#333" },
  footer: { height: 50, backgroundColor: "#089A9A", marginTop: "auto" },
  mapButton: { backgroundColor: "#089A9A", padding: 6, marginTop: 5, borderRadius: 4 },
  nameText: { fontSize: 18, fontWeight: "600", color: "#00796B" },
  deptText: { fontSize: 14, color: "#444" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: { backgroundColor: "#fff", padding: 20, borderRadius: 8, alignItems: "center" },
  closeButton: {
    backgroundColor: "#089A9A",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginBottom: 10,
  },
  localBadge: {
    backgroundColor: "#FFE0B2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 5,
  },
});