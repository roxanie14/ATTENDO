import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { registerEmployee } from "../services/api";

const EMPLOYEE_KEY = "@employee_accounts";
const LEAVE_KEY = "@leave_requests";
const USERS_KEY = "@users";

export default function AdminScreen({ navigation }) {
  const [employees, setEmployees] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [contact, setContact] = useState("");
  const [dateJoined, setDateJoined] = useState("");
  const [shift, setShift] = useState("");
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    loadEmployees();
    loadLeaves();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await AsyncStorage.getItem(EMPLOYEE_KEY);
      if (data) setEmployees(JSON.parse(data));
    } catch (err) {
      console.warn("Failed to load employees", err);
    }
  };

  const loadLeaves = async () => {
    try {
      const data = await AsyncStorage.getItem(LEAVE_KEY);
      if (data) setLeaveRequests(JSON.parse(data));
    } catch (err) {
      console.warn("Failed to load leaves", err);
    }
  };

  const saveEmployees = async (list) => {
    try {
      await AsyncStorage.setItem(EMPLOYEE_KEY, JSON.stringify(list));
    } catch (err) {
      console.warn("Failed to save employees", err);
    }
  };

  const pickImage = async (fromCamera = false) => {
    let permission;
    if (fromCamera) {
      permission = await ImagePicker.requestCameraPermissionsAsync();
    } else {
      permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    }

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow access to photos or camera.");
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 1 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 1,
        });

    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  const handleAdd = async () => {
    if (!email || !password || !department || !contact || !dateJoined || !shift) {
      Alert.alert("Input Error", "Please fill out all fields.");
      return;
    }

    const exists = employees.some((e) => e.email === email.trim().toLowerCase());
    if (exists) {
      Alert.alert("Duplicate", "This email already exists.");
      return;
    }

    const newEmployee = {
      email: email.trim().toLowerCase(),
      password,
      department,
      contact,
      date_joined: dateJoined,
      shift,
      photo,
      role: "employee",
    };

    try {
      const response = await registerEmployee(newEmployee);
      if (response.error) {
        Alert.alert("Backend Error", response.error);
        return;
      }
      newEmployee.id = response.id;
    } catch (err) {
      console.warn("Failed to register employee on backend", err);
    }

    const updatedList = [...employees, newEmployee];
    setEmployees(updatedList);
    await saveEmployees(updatedList);

    try {
      const existingUsers = await AsyncStorage.getItem(USERS_KEY);
      const users = existingUsers ? JSON.parse(existingUsers) : [];
      const updatedUsers = [...users, { ...newEmployee, notifications: [] }];
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    } catch (err) {
      console.warn("Failed to sync with USERS_KEY", err);
    }

    setEmail("");
    setPassword("");
    setDepartment("");
    setContact("");
    setDateJoined("");
    setShift("");
    setPhoto(null);

    Alert.alert("Success", "Employee added successfully!");
  };

  const handleDelete = async (emailToDelete) => {
    const updatedList = employees.filter((emp) => emp.email !== emailToDelete);
    setEmployees(updatedList);
    await saveEmployees(updatedList);
  };

  const handleLogout = () => {
    navigation.replace("AdminLogin");
  };

  const updateLeaveStatus = async (leaveId, status) => {
    try {
      const updatedLeaves = leaveRequests.map((l) =>
        l.id === leaveId ? { ...l, status } : l
      );

      const leave = leaveRequests.find((l) => l.id === leaveId);
      const userEmail = leave?.email;

      if (userEmail) {
        const usersDataRaw = await AsyncStorage.getItem(USERS_KEY);
        const usersData = usersDataRaw ? JSON.parse(usersDataRaw) : [];
        const updatedUsers = usersData.map((u) => {
          if (u.email === userEmail) {
            const notif = {
              message:
                status === "Approved"
                  ? `✅ Your leave request (${leave.type}) is approved`
                  : `❌ Your leave request (${leave.type}) was rejected`,
            };
            return { ...u, notifications: [...(u.notifications || []), notif] };
          }
          return u;
        });
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      }

      const remainingLeaves = updatedLeaves.filter((l) => l.id !== leaveId);
      setLeaveRequests(remainingLeaves);
      await AsyncStorage.setItem(LEAVE_KEY, JSON.stringify(remainingLeaves));

      Alert.alert("Success", `Leave ${status}`);
    } catch (err) {
      console.warn("Failed to update leave status", err);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <Text style={styles.title}>Admin Panel</Text>

          {/* 🟢 Add Employee Section */}
          <View style={styles.form}>
            <TextInput placeholder="Employee Email" style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
            <TextInput placeholder="Password" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
            <TextInput placeholder="Department" style={styles.input} value={department} onChangeText={setDepartment} />
            <TextInput placeholder="Contact" style={styles.input} value={contact} onChangeText={setContact} />
            <TextInput placeholder="Date Joined" style={styles.input} value={dateJoined} onChangeText={setDateJoined} />
            <TextInput placeholder="Shift" style={styles.input} value={shift} onChangeText={setShift} />

            <View style={styles.photoBtnRow}>
              <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: "#089A9A" }]} onPress={() => pickImage(false)}>
                <Text style={styles.uploadText}>Upload Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: "#00796B" }]} onPress={() => pickImage(true)}>
                <Text style={styles.uploadText}>Take Photo</Text>
              </TouchableOpacity>
            </View>

            {photo && <Image source={{ uri: photo }} style={styles.preview} />}

            <TouchableOpacity style={styles.button} onPress={handleAdd}>
              <Text style={styles.buttonText}>ADD EMPLOYEE</Text>
            </TouchableOpacity>
          </View>

          {/* 🟡 Employee List */}
          <Text style={styles.subtitle}>Employee List</Text>
          <FlatList
            data={employees}
            keyExtractor={(item) => item.email}
            renderItem={({ item }) => (
              <View style={styles.listItem}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  {item.photo && <Image source={{ uri: item.photo }} style={styles.smallPhoto} />}
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.itemText}>{item.email}</Text>
                    <Text style={styles.itemSub}>{item.department}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.email)}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          />

          {/* 🟠 Leave Requests */}
          <Text style={styles.subtitle}>Leave Requests</Text>
          {leaveRequests.length === 0 && <Text style={{ marginBottom: 10 }}>No leave requests yet.</Text>}
          {leaveRequests.map((l) => (
            <View key={l.id} style={styles.leaveCard}>
              <Text style={styles.leaveText}>Employee: {l.email}</Text>
              <Text style={styles.leaveText}>Type: {l.type}</Text>
              <Text style={styles.leaveText}>Reason: {l.reason}</Text>
              <Text style={styles.leaveText}>Days: {l.days}</Text>
              <Text style={styles.leaveText}>Status: {l.status}</Text>
              {l.status === "Pending" && (
                <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 10 }}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#4CAF50" }]} onPress={() => updateLeaveStatus(l.id, "Approved")}>
                    <Text style={styles.actionText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#F44336" }]} onPress={() => updateLeaveStatus(l.id, "Rejected")}>
                    <Text style={styles.actionText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          {/* 🔵 View Database Button */}
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: "#4CAF50", marginTop: 10 }]}
            onPress={() => navigation.navigate("DatabaseScreen")}
          >
            <Text style={styles.logoutText}>VIEW DATABASE</Text>
          </TouchableOpacity>

          {/* 🔴 Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>LOG OUT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------------------- Styles ----------------------
const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, justifyContent: "center", backgroundColor: "#8BDAD3", alignItems: "center", paddingVertical: 40 },
  container: { alignItems: "center", width: "100%" },
  title: { fontSize: 26, fontWeight: "bold", color: "#00796B", marginBottom: 20 },
  form: { width: "90%", alignItems: "center", marginBottom: 20 },
  input: { width: "100%", padding: 14, borderWidth: 1, borderRadius: 10, borderColor: "#089A9A", backgroundColor: "#F6FCFC", marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: "#089A9A", paddingVertical: 14, borderRadius: 10, width: "100%", alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
  subtitle: { fontWeight: "bold", fontSize: 20, color: "#00796B", marginBottom: 10 },
  listItem: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#F6FCFC", borderRadius: 10, padding: 14, marginVertical: 5, width: "90%" },
  itemText: { color: "#333", fontSize: 15, fontWeight: "bold" },
  itemSub: { color: "#555", fontSize: 13 },
  deleteText: { color: "red", fontWeight: "bold" },
  logoutBtn: { backgroundColor: "#00796B", paddingVertical: 12, borderRadius: 10, marginTop: 25, width: "50%", alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  uploadBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: "center", marginHorizontal: 4 },
  uploadText: { color: "#fff", fontWeight: "bold" },
  preview: { width: 100, height: 100, borderRadius: 10, marginVertical: 10 },
  smallPhoto: { width: 50, height: 50, borderRadius: 25 },
  photoBtnRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginBottom: 10 },
  leaveCard: { backgroundColor: "#F6FCFC", borderRadius: 8, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: "#089A9A", width: "90%" },
  leaveText: { fontSize: 16, marginBottom: 5 },
  actionBtn: { padding: 10, borderRadius: 5, minWidth: 100, alignItems: "center" },
  actionText: { color: "#fff", fontWeight: "bold" },
});
