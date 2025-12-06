// HomePage.js
import React, { useContext, useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { UserContext } from "../contexts/UserContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "http://10.0.3.134:5000/api";
const LEAVE_KEY = "@leave_requests";

export default function HomePage({ navigation }) {
  const { user, setUser } = useContext(UserContext);
  const [attendance, setAttendance] = useState(
    user?.attendance || { timeIn: null, timeOut: null, status: null, location: null }
  );
  const [cameraVisible, setCameraVisible] = useState(false);
  const [notifVisible, setNotifVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isFront, setIsFront] = useState(true);
  const cameraRef = useRef(null);
  const [notifications, setNotifications] = useState(user?.notifications || []);

  useEffect(() => {
    if (!user) {
      navigation.replace("LoginScreen");
    }
  }, [user]);

  useEffect(() => {
    fetchTodayAttendance();
    fetchLeaveNotifications();
    const interval = setInterval(() => {
      fetchLeaveNotifications();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchLeaveNotifications = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/leaves?email=${user.email}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) return;

      const notifs = data
        .filter((l) => l.status && l.status !== "Pending")
        .map((l) => {
          if (l.status === "Approved")
            return { message: `✅ Your leave request (${l.type}) is approved` };
          if (l.status === "Rejected")
            return { message: `❌ Your leave request (${l.type}) was rejected` };
          return null;
        })
        .filter((n) => n !== null);

      setNotifications(notifs);
    } catch (err) {
      console.warn("Failed to fetch leave notifications:", err);
    }
  };

  const fetchTodayAttendance = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/attendance/${user.id}`);
      const data = await res.json();
      if (res.ok) setAttendance(data);
    } catch (err) {
      console.warn("Failed to fetch attendance:", err);
    }
  };

  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Location access is required for attendance.");
      return null;
    }
    const loc = await Location.getCurrentPositionAsync({});
    const address = await Location.reverseGeocodeAsync(loc.coords);
    const place =
      address[0]?.city || address[0]?.district || address[0]?.region || "Unknown Area";
    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      area: place,
    };
  };

  const evaluateStatus = (area) => {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    let status = "Present";

    if (area.toLowerCase().includes("consolacion")) {
      if (hour > 8 || (hour === 8 && minute > 0)) status = "Late";
    } else {
      status = "Late (Wrong Area)";
    }
    return status;
  };

  const handleCameraScan = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert("Camera Permission Required");
        return;
      }
    }
    setCameraVisible(true);
  };

  const handleCapture = async () => {
    if (!cameraRef.current || !user) return;

    const photo = await cameraRef.current.takePictureAsync();
    setCameraVisible(false);

    const now = new Date();
    const currentTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const currentLocation = await getCurrentLocation();
    if (!currentLocation) return;

    const { area, latitude, longitude } = currentLocation;
    const status = evaluateStatus(area);

    try {
      if (attendance?.timeIn && attendance?.timeOut) {
        Alert.alert("Attendance Complete", "You already clocked out for today.");
        return;
      }

      if (!attendance?.timeIn) {
        const res = await fetch(`${API_BASE}/attendance`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employee_id: user.id,
            latitude,
            longitude,
            action: "time_in",
            photo: photo.uri,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          setAttendance(data.record || {});
          Alert.alert(
            "Time In Recorded",
            `Time In: ${currentTime}\nStatus: ${status}\nArea: ${area}`
          );
        } else {
          Alert.alert("Error", data.error || "Failed to mark Time In");
        }
      } else if (!attendance?.timeOut) {
        const res = await fetch(`${API_BASE}/attendance`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employee_id: user.id,
            latitude,
            longitude,
            action: "time_out",
            photo: photo.uri,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          setAttendance(data.record || {});
          Alert.alert(
            "Time Out Recorded",
            `Time Out: ${currentTime}\nArea: ${area}`
          );
        } else {
          Alert.alert("Error", data.error || "Failed to mark Time Out");
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Cannot connect to server.");
    }
  };

  const currentRoute =
    navigation.getState().routes[navigation.getState().index].name;

  const getFirstNameFromEmail = (email) => !email ? "Guest" : email.split("@")[0];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>ATTENDO</Text>
        </View>
        <View style={styles.icons}>
          <TouchableOpacity style={{ marginRight: 15 }} onPress={() => setNotifVisible(true)}>
            <Ionicons name="notifications-outline" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("FileLeave")}>
            <Ionicons name="add-circle-outline" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* CONTENT */}
      <View style={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.nameText}>
            {getGreeting()}, {getFirstNameFromEmail(user?.email)}!
          </Text>
          <Text style={styles.greetingText}>Have a great day at work 👋</Text>
        </View>

        <View style={styles.mainCard}>
          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => navigation.navigate("AttendanceRecord")}
          >
            <Ionicons name="calendar-outline" size={24} color="#000" />
            <Text style={styles.optionText}>Attendance Record</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => navigation.navigate("Leaves")}
          >
            <Ionicons name="person-outline" size={24} color="#000" />
            <Text style={styles.optionText}>Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => navigation.navigate("HolidayList")}
          >
            <Ionicons name="document-text-outline" size={24} color="#000" />
            <Text style={styles.optionText}>Holiday List</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerItem}
          onPress={() => navigation.navigate("HomePage")}
        >
          <Ionicons
            name="home-outline"
            size={24}
            color={currentRoute === "HomePage" ? "#FFD700" : "#fff"}
          />
          <Text
            style={[
              styles.footerText,
              { color: currentRoute === "HomePage" ? "#FFD700" : "#fff" },
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerItem} onPress={handleCameraScan}>
          <Ionicons name="camera-outline" size={24} color="#fff" />
          <Text style={styles.footerText}>Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerItem}
          onPress={() => navigation.navigate("ProfileScreen")}
        >
          <Ionicons
            name="person-outline"
            size={24}
            color={currentRoute === "ProfileScreen" ? "#FFD700" : "#fff"}
          />
          <Text
            style={[
              styles.footerText,
              { color: currentRoute === "ProfileScreen" ? "#FFD700" : "#fff" },
            ]}
          >
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* CAMERA MODAL */}
      <Modal visible={cameraVisible} animationType="slide">
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing={isFront ? "front" : "back"}
        />
        <TouchableOpacity
          style={styles.switchBtn}
          onPress={() => setIsFront(!isFront)}
        >
          <Ionicons name="camera-reverse-outline" size={30} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
          <Ionicons name="camera" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => setCameraVisible(false)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Close</Text>
        </TouchableOpacity>
      </Modal>

      {/* NOTIFICATIONS MODAL */}
      <Modal visible={notifVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Notifications</Text>
            <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled={true}>
              {notifications.length > 0 ? (
                notifications.map((n, i) => (
                  <Text key={i} style={styles.modalText}>
                    • {n.message}
                  </Text>
                ))
              ) : (
                <Text style={styles.modalText}>No new notifications</Text>
              )}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setNotifVisible(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Styles remain the same except we shrink infoCard
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#089A9A",
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  logoContainer: { flexDirection: "row", alignItems: "center" },
  logo: { width: 40, height: 40, marginRight: 8 },
  logoText: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  icons: { flexDirection: "row" },
  content: {
    flex: 1,
    padding: 15,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  infoCard: {
    backgroundColor: "#8BDAD3",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    width: "90%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  nameText: { fontSize: 22, fontWeight: "bold", marginBottom: 5, color: "#00796B" },
  greetingText: { fontSize: 16, color: "#004D40" },
  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    width: "90%",
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  optionRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  optionText: { fontSize: 16, marginLeft: 10, color: "#000" },
  footer: {
    flexDirection: "row",
    backgroundColor: "#089A9A",
    justifyContent: "space-around",
    paddingVertical: 16,
    marginBottom: 20,
  },
  footerItem: { alignItems: "center" },
  footerText: { fontSize: 12, marginTop: 2, color: "#fff" },
  switchBtn: {
    position: "absolute",
    bottom: 120,
    left: 20,
    backgroundColor: "#089A9A",
    padding: 10,
    borderRadius: 25,
  },
  captureBtn: {
    position: "absolute",
    bottom: 50,
    alignSelf: "center",
    backgroundColor: "#089A9A",
    padding: 15,
    borderRadius: 50,
  },
  closeBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "#089A9A",
    padding: 10,
    borderRadius: 25,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000088",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "80%",
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  modalText: { fontSize: 14, marginVertical: 2 },
  modalClose: {
    marginTop: 10,
    backgroundColor: "#089A9A",
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
});
