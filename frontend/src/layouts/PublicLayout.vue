<template>
  <v-app-bar color="primary" density="comfortable">
    <v-app-bar-title>
      <router-link to="/" class="text-white text-decoration-none">
        <v-icon icon="mdi-book-open-page-variant" class="mr-1" />Thư Viện Trực
        Tuyến
      </router-link>
    </v-app-bar-title>
    <v-btn to="/" variant="text">Trang chủ</v-btn>
    <v-btn to="/books" variant="text">Sách</v-btn>

    <template v-if="auth.token">
      <v-btn v-if="staff" to="/admin/dashboard" variant="text">Quản trị</v-btn>
      <v-btn v-else to="/borrowed-books" variant="text">Sách đã mượn</v-btn>
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            variant="text"
            prepend-icon="mdi-account-circle"
          >
            {{ auth.user?.hoTen }}
          </v-btn>
        </template>
        <v-list>
          <v-list-item v-if="!staff" to="/profile" title="Thông tin cá nhân" />
          <v-list-item title="Đăng xuất" @click="onLogout" />
        </v-list>
      </v-menu>
    </template>
    <template v-else>
      <v-btn to="/login" variant="text">Đăng nhập</v-btn>
      <v-btn to="/register" variant="outlined" class="ml-2">Đăng ký</v-btn>
    </template>
  </v-app-bar>

  <v-main>
    <router-view />
  </v-main>

  <v-footer class="justify-center text-medium-emphasis">
    © Thư Viện Trực Tuyến — Bài tập lớn CT449
  </v-footer>
</template>

<script>
import { auth, isStaff, logout } from "@/stores/auth";
import { notify } from "@/stores/toast";

export default {
  name: "PublicLayout",
  data() {
    return { auth };
  },
  computed: {
    staff() {
      return isStaff();
    },
  },
  methods: {
    onLogout() {
      logout();
      notify("Đã đăng xuất");
      this.$router.push("/login");
    },
  },
};
</script>
