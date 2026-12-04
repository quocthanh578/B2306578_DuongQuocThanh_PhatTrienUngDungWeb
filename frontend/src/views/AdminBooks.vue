<template>
  <CrudPage
    v-if="ready"
    title="Quản lý sách"
    endpoint="/sach"
    :columns="columns"
    :fields="fields"
    :to-form="toForm"
  />
</template>

<script>
import api from "@/services/api.service";
import CrudPage from "@/components/CrudPage.vue";

export default {
  name: "AdminBooks",
  components: { CrudPage },
  data() {
    return { ready: false, tacGia: [], theLoai: [], nhaXuatBan: [] };
  },
  computed: {
    columns() {
      return [
        { title: "Tên sách", key: "tenSach" },
        { title: "Tác giả", value: (r) => r.tacGia?.tenTacGia },
        { title: "Thể loại", value: (r) => r.theLoai?.tenTheLoai },
        { title: "Nhà xuất bản", value: (r) => r.nhaxuatban?.tenNhaXuatBan },
        { title: "Năm", key: "namXuatBan" },
        { title: "Số quyển", key: "soQuyen" },
      ];
    },
    fields() {
      const pick = (list, title) =>
        list.map((x) => ({ title: x[title], value: x._id }));
      return [
        { key: "tenSach", label: "Tên sách", required: true },
        {
          key: "maTacGia",
          label: "Tác giả",
          type: "select",
          required: true,
          items: pick(this.tacGia, "tenTacGia"),
        },
        {
          key: "maTheLoai",
          label: "Thể loại",
          type: "select",
          required: true,
          items: pick(this.theLoai, "tenTheLoai"),
        },
        {
          key: "maNhaXuatBan",
          label: "Nhà xuất bản",
          type: "select",
          required: true,
          items: pick(this.nhaXuatBan, "tenNhaXuatBan"),
        },
        { key: "namXuatBan", label: "Năm xuất bản", type: "number" },
        { key: "soQuyen", label: "Số quyển", type: "number", required: true },
        { key: "anhBia", label: "Link ảnh bìa (tùy chọn)" },
        { key: "moTa", label: "Mô tả", type: "textarea" },
      ];
    },
  },
  async mounted() {
    [this.tacGia, this.theLoai, this.nhaXuatBan] = await Promise.all([
      api.get("/tacgia"),
      api.get("/theloai"),
      api.get("/nhaxuatban"),
    ]);
    this.ready = true;
  },
  methods: {
    toForm(row) {
      return {
        tenSach: row.tenSach || "",
        maTacGia: row.tacGia?._id || "",
        maTheLoai: row.theLoai?._id || "",
        maNhaXuatBan: row.nhaxuatban?._id || "",
        namXuatBan: row.namXuatBan ?? "",
        soQuyen: row.soQuyen ?? "",
        anhBia: row.anhBia || "",
        moTa: row.moTa || "",
      };
    },
  },
};
</script>
