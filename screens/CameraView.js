// ===============================
// FULL IMPLEMENTATION (OPTION A)
// WATERMARKED IMAGE SAVED IN BACKEND
// ===============================

// NOTE: This file will contain the final working versions of:
// 1. CameraView.js
// 2. AttendanceRecord.js (fixed image loading)
// 3. Backend watermarked attendance route
// The user can paste these directly into their project.

// =====================================
// ========== CameraView.js ============
// =====================================

import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Image, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { Camera } from "expo-camera";
import * as Location from "expo-location";

const CameraView = ({ navigation }) => {
  const cameraRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      const pic = await cameraRef.current.takePictureAsync({ base64: true });
      setPhoto(pic);
    }
  };

  const retake = () => setPhoto(null);

  const submitWithWatermark = async (type) => {
    if (!photo) return;
    setLoading(true);

    try {
      const payload = {
        photo: photo.base64,
        type: type, // "time_in" or "time_out"
        email: "employee@test.com", // replace with actual logged user
      };

      const res = await fetch("http://10.0.3.134:5000/attendance_with_watermark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        Alert.alert("Success", "Attendance recorded!");
        navigation.goBack();
      } else {
        Alert.alert("Error", data.message || "Failed to record attendance.");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Network or server error.");
    }

    setLoading(false);
  };

  if (hasPermission === null) return <View />;
  if (hasPermission === false) return <Text>No access to camera</Text>;

  return (
    <View style={{ flex: 1 }}>
      {!photo ? (
        <Camera style={{ flex: 1 }} ref={cameraRef} />
      ) : (
        <Image source={{ uri: photo.uri }} style={{ flex: 1 }} />
      )}

      <View style={styles.bottomBar}>
        {!photo ? (
          <TouchableOpacity style={styles.captureBtn} onPress={takePicture} />
        ) : (
          <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
            <TouchableOpacity style={styles.retryBtn} onPress={retake}>
              <Text style={styles.retryText}>Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => submitWithWatermark("time_in")}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Time In</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => submitWithWatermark("time_out")}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Time Out</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBar: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  captureBtn: {
    width: 70,
    height: 70,
    backgroundColor: "white",
    borderRadius: 50,
    alignSelf: "center",
  },
  retryBtn: {
    backgroundColor: "#f44336",
    padding: 15,
    borderRadius: 10,
  },
  retryText: { color: "white", fontWeight: "bold" },
  submitBtn: {
    backgroundColor: "#00796B",
    padding: 15,
    borderRadius: 10,
  },
  submitText: { color: "white", fontWeight: "bold" },
});

export default CameraView;

