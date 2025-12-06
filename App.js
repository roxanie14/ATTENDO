import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "./screens/LoginScreen";
import HomePage from "./screens/HomePage";
import ProfileScreen from "./screens/ProfileScreen";
import FileLeave from "./screens/FileLeave";
import AttendanceRecord from "./screens/AttendanceRecord";
import Leaves from "./screens/Leaves";
import HolidayList from "./screens/HolidayList";
import AdminLogin from "./screens/AdminLogin";
import AdminScreen from "./screens/AdminScreen";
import SearchPage from "./screens/SearchPage";
import CameraView from "./screens/CameraView";

import { UserProvider } from "./contexts/UserContext";
import { LeavesProvider } from "./contexts/LeavesContext";

const Stack = createStackNavigator();

export default function App() {
  return (
    <UserProvider>
      <LeavesProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="LoginScreen" component={LoginScreen} />
            <Stack.Screen name="HomePage" component={HomePage} />
            <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
            <Stack.Screen name="FileLeave" component={FileLeave} />
            <Stack.Screen name="AttendanceRecord" component={AttendanceRecord} />
            <Stack.Screen name="Leaves" component={Leaves} />
            <Stack.Screen name="HolidayList" component={HolidayList} />
            <Stack.Screen name="SearchPage" component={SearchPage} />
            <Stack.Screen name="AdminLogin" component={AdminLogin} />
            <Stack.Screen name="AdminScreen" component={AdminScreen} />
            <Stack.Screen name="CameraView" component={CameraView} />
            
          </Stack.Navigator>
        </NavigationContainer>
      </LeavesProvider>
    </UserProvider>
  );
}
