<template>
  <CrudPage
    title="Quản lý bình luận"
    endpoint="/danhgia"
    :columns="columns"
    :can-create="false"
    :can-edit="false"
  />
</template>

<script>
import CrudPage from "@/components/CrudPage.vue";
import { formatDate } from "@/utils/format";

export default {
  name: "AdminComments",
  components: { CrudPage },
  data() {
    return {
      columns: [
        { title: "Độc giả", value: (r) => r.docGia?.hoTen },
        { title: "Sách", value: (r) => r.sach?.tenSach },
        { title: "Số sao", key: "tiLe" },
        { title: "Nội dung", key: "noiDung" },
        { title: "Ngày", key: "ngayTao", format: formatDate },
      ],
    };
  },
};
</script>
