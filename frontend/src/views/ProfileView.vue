<template>
  <v-container style="max-width: 640px">
    <v-card class="pa-6" :loading="loading">
      <div class="d-flex align-center mb-4">
        <v-avatar color="primary" size="64" class="mr-4">
          <v-icon icon="mdi-account" size="40" />
        </v-avatar>
        <div>
          <h1 class="text-h5">{{ user.hoTen }}</h1>
          <span class="text-medium-emphasis">Độc giả</span>
        </div>
        <v-spacer />
        <v-btn to="/profile/edit" color="primary" prepend-icon="mdi-pencil"
          >Chỉnh sửa</v-btn
        >
      </div>
      <v-list>
        <v-list-item
          v-for="row in rows"
          :key="row.label"
          :title="row.value || '—'"
          :subtitle="row.label"
        />
      </v-list>
    </v-card>
  </v-container>
</template>

<script>
import api from "@/services/api.service";
import { formatDate } from "@/utils/format";

export default {
  name: "ProfileView",
  data() {
    return { user: {}, loading: true };
  },
  computed: {
    rows() {
      return [
        { label: "Email", value: this.user.email },
        { label: "Số điện thoại", value: this.user.soDienThoai },
        { label: "Ngày sinh", value: formatDate(this.user.ngaySinh) },
        { label: "Giới tính", value: this.user.phai },
        { label: "Địa chỉ", value: this.user.diaChi },
      ];
    },
  },
  async mounted() {
    try {
      this.user = await api.get("/auth/me");
    } finally {
      this.loading = false;
    }
  },
};
</script>
