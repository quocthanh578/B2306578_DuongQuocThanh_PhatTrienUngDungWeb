import axios from "axios";
import { auth, logout } from "@/stores/auth";

const api = axios.create({ baseURL: "/api" });

// Trước mỗi request: có token thì tự gắn vào header
api.interceptors.request.use((config) => {
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

// Sau mỗi response: trả thẳng phần data; token hết hạn (401) thì đăng xuất
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && auth.token) {
      const admin = window.location.pathname.startsWith("/admin");
      logout();
      window.location.href = admin ? "/login-admin" : "/login";
    }
    return Promise.reject(error);
  },
);

// Lấy câu báo lỗi thân thiện từ response của backend
export const getError = (error) =>
  error.response?.data?.message || "Không kết nối được máy chủ";

export default api;
