import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API || "https://exam-management-backend-5s1p.onrender.com",
  timeout: 15000,
});

export default api;
