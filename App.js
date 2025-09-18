import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { UserProvider } from "./contexts/UserContext";
import { LeavesProvider } from "./contexts/LeavesContext"; // ✅ Import LeavesProvider

import LoginScreen from "./screens/LoginScreen";
import Homepage from "./screens/HomePage";
import SearchScreen from "./screens/SearchScreen";
import CameraView from "./screens/CameraView";
import ProfileScreen from "./screens/ProfileScreen";

// Screens
import AttendanceRecord from "./screens/AttendanceRecord";
import Leaves from "./screens/Leaves";
import HolidayList from "./screens/HolidayList";
import FileLeave from "./screens/FileLeave";
import AdminLeaves from "./screens/AdminLeaves";


const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Home") iconName = "home";
          if (route.name === "Search") iconName = "search";
          if (route.name === "Camera") iconName = "camera";
          if (route.name === "Profile") iconName = "person";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#089A9A",
        tabBarInactiveTintColor: "gray",
        headerStyle: { backgroundColor: "#089A9A" },
        headerTintColor: "#fff",
      })}
    >
      <Tab.Screen name="Home" component={Homepage} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Camera" component={CameraView} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <UserProvider>
      <LeavesProvider> {/* ✅ Wrap with LeavesProvider */}
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="HomeTabs" component={HomeTabs} />
            <Stack.Screen name="AttendanceRecord" component={AttendanceRecord} />
            <Stack.Screen name="Leaves" component={Leaves} />
            <Stack.Screen name="HolidayList" component={HolidayList} />
            <Stack.Screen name="FileLeave" component={FileLeave} />
            <Stack.Screen name="AdminLeaves" component={AdminLeaves} />
          </Stack.Navigator>
        </NavigationContainer>
      </LeavesProvider>
    </UserProvider>
  );
}
