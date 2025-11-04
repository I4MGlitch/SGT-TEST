import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "/api/products",
  headers: { "Content-Type": "application/json" }
});

export default axiosInstance;
