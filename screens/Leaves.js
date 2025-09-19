import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Leaves() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>This is the Leaves Page</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 18,
    color: "#089A9A",
    fontWeight: "bold",
  },
});
