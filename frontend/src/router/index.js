import { createRouter, createWebHistory } from "vue-router";
import { auth } from "@/stores/auth";
import PublicLayout from "@/layouts/PublicLayout.vue";
import AdminLayout from "@/layouts/AdminLayout.vue";

const staff = ["nhanvien", "admin"];

const routes = [
  {
    path: "/",
    component: PublicLayout,
    children: [
      { path: "", component: () => import("@/views/HomeView.vue") },
      { path: "books", component: () => import("@/views/BookListView.vue") },
      {
        path: "books/:id",
        component: () => import("@/views/BookDetailView.vue"),
        props: true,
      },
      { path: "register", component: () => import("@/views/RegisterView.vue") },
      { path: "login", component: () => import("@/views/LoginView.vue") },
      {
        path: "profile",
        component: () => import("@/views/ProfileView.vue"),
        meta: { roles: ["docgia"] },
      },
      {
        path: "profile/edit",
        component: () => import("@/views/ProfileEditView.vue"),
        meta: { roles: ["docgia"] },
      },
      {
        path: "borrowed-books",
        component: () => import("@/views/BorrowedBooksView.vue"),
        meta: { roles: ["docgia"] },
      },
    ],
  },
  {
    path: "/login-admin",
    component: () => import("@/views/LoginAdminView.vue"),
  },
  {
    path: "/admin",
    component: AdminLayout,
    meta: { roles: staff },
    redirect: "/admin/dashboard",
    children: [
      {
        path: "dashboard",
        component: () => import("@/views/AdminDashboard.vue"),
      },
      {
        path: "borrowings",
        component: () => import("@/views/AdminBorrowings.vue"),
      },
      { path: "books", component: () => import("@/views/AdminBooks.vue") },
      {
        path: "categories",
        component: () => import("@/views/AdminCatalog.vue"),
        props: { kind: "theloai" },
      },
      {
        path: "authors",
        component: () => import("@/views/AdminCatalog.vue"),
        props: { kind: "tacgia" },
      },
      {
        path: "publishers",
        component: () => import("@/views/AdminCatalog.vue"),
        props: { kind: "nhaxuatban" },
      },
      {
        path: "comments",
        component: () => import("@/views/AdminComments.vue"),
      },
      {
        path: "users",
        component: () => import("@/views/AdminPeople.vue"),
        props: { loai: "docgia" },
      },
      {
        path: "staff",
        component: () => import("@/views/AdminPeople.vue"),
        props: { loai: "nhanvien" },
        meta: { roles: ["admin"] },
      },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const roles = to.meta.roles;
  if (!roles) return true;
  if (!auth.token) {
    const login = to.path.startsWith("/admin") ? "/login-admin" : "/login";
    return { path: login, query: { redirect: to.fullPath } };
  }
  if (!roles.includes(auth.user?.vaiTro)) return "/";
  return true;
});

export default router;
