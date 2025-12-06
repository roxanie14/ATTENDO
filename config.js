// config.js
import { Platform } from "react-native";
import * as Device from "expo-device";

const emulatorIP = "10.0.2.2";   // Android emulator
const networkIP = "10.202.124.16";  // ✅ LAN IP ng PC mo

export async function getBASE_URL() {
  if (__DEV__) {
    if (Platform.OS === "android" && !Device.isDevice) {
      return `http://${emulatorIP}:5000`;
    } else {
      return `http://${networkIP}:5000`;
    }
  } else {
    return "https://your-production-server.com";
  }
}
