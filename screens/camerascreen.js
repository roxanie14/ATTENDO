import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function CameraScreen({ navigation }) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}></View>

      {/* Back */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color="black" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      {/* Face Icon */}
      <Ionicons
        name="happy-outline"
        size={100}
        color="black"
        style={{ alignSelf: "center", marginTop: 50 }}
      />
      <Text style={styles.text}>Align your face</Text>

      {/* Footer */}
      <View style={styles.footer}></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E8F8F7", padding: 16 },
  header: { backgroundColor: "#089A9A", height: 60 },
  backButton: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  backText: { marginLeft: 5, fontSize: 16 },
  text: { fontSize: 18, textAlign: "center", marginTop: 20 },
  footer: { backgroundColor: "#089A9A", height: 50, position: "absolute", bottom: 0, left: 0, right: 0 },
});