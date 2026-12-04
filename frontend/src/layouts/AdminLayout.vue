<template>
  <v-navigation-drawer permanent>
    <v-list-item
      title="Quản trị thư viện"
      :subtitle="auth.user?.vaiTro"
      class="py-4"
    />
    <v-divider />
    <v-list nav density="compact">
      <v-list-item
        v-for="item in menu"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
      />
    </v-list>
  </v-navigation-drawer>

  <v-app-bar density="comfortable" flat border="b">
    <v-app-bar-title>{{ auth.user?.hoTen }}</v-app-bar-title>
    <v-btn to="/" variant="text" prepend-icon="mdi-home">Về trang chủ</v-btn>
    <v-btn variant="text" prepend-icon="mdi-logout" @click="onLogout"
      >Đăng xuất</v-btn
    >
  </v-app-bar>

  <v-main>
    <v-container fluid class="pa-6">
      <!-- key để trang được tạo lại khi đổi giữa các route dùng chung 1 file -->
      <router-view :key="$route.path" />
    </v-container>
  </v-main>
</template>

<script>
import { auth, isAdmin, logout } from "@/stores/auth";
import { notify } from "@/stores/toast";

export default {
  name: "AdminLayout",
  data() {
    return { auth };
  },
  computed: {
    menu() {
      const items = [
        {
          title: "Tổng quan",
          icon: "mdi-view-dashboard",
          to: "/admin/dashboard",
        },
        {
          title: "Theo dõi mượn sách",
          icon: "mdi-book-clock",
          to: "/admin/borrowings",
        },
        { title: "Sách", icon: "mdi-book-multiple", to: "/admin/books" },
        { title: "Thể loại", icon: "mdi-shape", to: "/admin/categories" },
        { title: "Tác giả", icon: "mdi-account-edit", to: "/admin/authors" },
        { title: "Nhà xuất bản", icon: "mdi-domain", to: "/admin/publishers" },
        {
          title: "Bình luận",
          icon: "mdi-comment-text-multiple",
          to: "/admin/comments",
        },
        { title: "Độc giả", icon: "mdi-account-group", to: "/admin/users" },
      ];
      if (isAdmin()) {
        items.push({
          title: "Nhân viên",
          icon: "mdi-account-tie",
          to: "/admin/staff",
        });
      }
      return items;
    },
  },
  methods: {
    onLogout() {
      logout();
      notify("Đã đăng xuất");
      this.$router.push("/login-admin");
    },
  },
};
</script>
