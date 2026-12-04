const pad = (n) => String(n).padStart(2, "0");

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "";

export const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + "đ";

// Chuyển ngày sang "yyyy-mm-dd" cho <input type="date">
export const toInputDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Số ngày trễ so với hạn trả (tính theo ngày lịch); <= 0 là chưa trễ
export const soNgayTre = (hanTra) => {
  const homNay = new Date();
  const a = new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate());
  const h = new Date(hanTra);
  const b = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  return Math.round((a - b) / 86400000);
};

export const statusColor = (status) =>
  ({
    "Chờ duyệt": "warning",
    "Đang mượn": "info",
    "Đã trả": "success",
    "Hoạt động": "success",
    Khóa: "error",
  })[status] || "default";
