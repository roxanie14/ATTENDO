import axios from "axios";

// 🔹 Replace with your PC's IP and Flask port
const API_BASE_URL = "http://10.202.124.16:5000/api"; 

// -----------------------
// Employee Endpoints
// -----------------------
// Get all employees
export const getEmployees = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees`);
    return response.data || [];
  } catch (error) {
    console.warn(error);
    return [];
  }
};

// -----------------------
// Get all leaves
export const getLeaves = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/leaves`);
    return response.data || [];
  } catch (error) {
    console.warn(error);
    return [];
  }
};

// -----------------------
// Get all attendance
export const getAttendance = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendance`);
    return response.data || [];
  } catch (error) {
    console.warn(error);
    return [];
  }
};

// -----------------------
// Register Employee
export const registerEmployee = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/register`, data);
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};

// -----------------------
// Login Employee
export const loginEmployee = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, data);
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};

// -----------------------
// Upload Photo
export const uploadPhoto = async (employeeId, photo) => {
  try {
    const formData = new FormData();
    formData.append("photo", {
      uri: photo.uri,
      name: photo.fileName || "photo.jpg",
      type: photo.type || "image/jpeg",
    });

    const response = await axios.post(
      `${API_BASE_URL}/upload/${employeeId}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};

// -----------------------
// Request Leave
export const requestLeave = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/leaves`, data);
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};

// -----------------------
// Mark Attendance
export const markAttendance = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/attendance`, data);
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};

// -----------------------
// Get Notifications
export const getNotifications = async (employeeId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/notifications/${employeeId}`);
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || error.message };
  }
};
