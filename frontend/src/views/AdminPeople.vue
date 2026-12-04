<template>
  <CrudPage
    :title="title"
    :endpoint="'/' + loai"
    :columns="columns"
    :fields="fields"
  />
</template>

<script>
import CrudPage from "@/components/CrudPage.vue";
import { formatDate } from "@/utils/format";

export default {
  name: "AdminPeople",
  components: { CrudPage },
  props: { loai: { type: String, required: true } }, // docgia | nhanvien
  computed: {
    title() {
      return this.loai === "docgia" ? "Quản lý độc giả" : "Quản lý nhân viên";
    },
    columns() {
      const cols = [
        { title: "Họ tên", key: "hoTen" },
        { title: "Email", key: "email" },
        { title: "SĐT", key: "soDienThoai" },
        { title: "Ngày sinh", key: "ngaySinh", format: formatDate },
        { title: "Trạng thái", key: "trangThai" },
      ];
      if (this.loai === "nhanvien")
        cols.push({ title: "Vai trò", key: "vaiTro" });
      return cols;
    },
    fields() {
      const fields = [
        { key: "hoTen", label: "Họ và tên", required: true },
        { key: "email", label: "Email", type: "email", required: true },
        { key: "matKhau", label: "Mật khẩu", type: "password", required: true },
        { key: "soDienThoai", label: "Số điện thoại" },
        { key: "ngaySinh", label: "Ngày sinh", type: "date" },
        {
          key: "phai",
          label: "Giới tính",
          type: "select",
          items: this.items(["Nam", "Nữ", "Khác"]),
        },
        { key: "diaChi", label: "Địa chỉ" },
        {
          key: "trangThai",
          label: "Trạng thái",
          type: "select",
          default: "Hoạt động",
          items: this.items(["Hoạt động", "Khóa"]),
        },
      ];
      if (this.loai === "nhanvien") {
        fields.push({
          key: "vaiTro",
          label: "Vai trò",
          type: "select",
          default: "nhanvien",
          items: this.items(["nhanvien", "admin"]),
        });
      }
      return fields;
    },
  },
  methods: {
    items: (list) => list.map((v) => ({ title: v, value: v })),
  },
};
</script>
