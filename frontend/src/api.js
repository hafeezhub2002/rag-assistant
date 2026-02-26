import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000"
});

export const askQuestion = async (question) => {
  try {
    const response = await API.post("/ask", { question });
    return response.data;
  } catch (error) {
    console.error("Backend error:", error);
    throw error;
  }
};