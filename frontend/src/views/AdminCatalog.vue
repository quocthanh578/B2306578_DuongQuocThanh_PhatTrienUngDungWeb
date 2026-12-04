<template>
  <CrudPage v-bind="config" />
</template>

<script>
import CrudPage from "@/components/CrudPage.vue";

const CONFIG = {
  theloai: {
    title: "Quản lý thể loại",
    endpoint: "/theloai",
    columns: [
      { title: "Tên thể loại", key: "tenTheLoai" },
      { title: "Mô tả", key: "moTa" },
    ],
    fields: [
      { key: "tenTheLoai", label: "Tên thể loại", required: true },
      { key: "moTa", label: "Mô tả", type: "textarea" },
    ],
  },
  tacgia: {
    title: "Quản lý tác giả",
    endpoint: "/tacgia",
    columns: [
      { title: "Họ tên", key: "tenTacGia" },
      { title: "Quốc tịch", key: "quocTich" },
      { title: "Tiểu sử", key: "tieuSu" },
    ],
    fields: [
      { key: "tenTacGia", label: "Họ tên tác giả", required: true },
      { key: "tieuSu", label: "Tiểu sử", type: "textarea" },
    ],
  },
  nhaxuatban: {
    title: "Quản lý nhà xuất bản",
    endpoint: "/nhaxuatban",
    columns: [
      { title: "Tên nhà xuất bản", key: "tenNhaXuatBan" },
      { title: "Địa chỉ", key: "diaChi" },
    ],
    fields: [
      { key: "tenNhaXuatBan", label: "Tên nhà xuất bản", required: true },
      { key: "diaChi", label: "Địa chỉ" },
    ],
  },
};

export default {
  name: "AdminCatalog",
  components: { CrudPage },
  props: { kind: { type: String, required: true } }, // theloai | tacgia | nhaxuatban
  computed: {
    config() {
      return CONFIG[this.kind];
    },
  },
};
</script>
