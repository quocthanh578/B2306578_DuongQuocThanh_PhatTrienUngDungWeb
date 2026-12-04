import { reactive } from "vue";

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem("auth")) || {};
  } catch (error) {
    return {};
  }
})();

export const auth = reactive({
  token: saved.token || null,
  user: saved.user || null,
});

const save = () => {
  try {
    localStorage.setItem(
      "auth",
      JSON.stringify({ token: auth.token, user: auth.user }),
    );
  } catch (error) {}
};

export function setAuth(token, user) {
  auth.token = token;
  auth.user = user;
  save();
}

export function updateUser(user) {
  auth.user = user;
  save();
}

export function logout() {
  auth.token = null;
  auth.user = null;
  try {
    localStorage.removeItem("auth");
  } catch (error) {}
}

export const isStaff = () => ["nhanvien", "admin"].includes(auth.user?.vaiTro);
export const isAdmin = () => auth.user?.vaiTro === "admin";
export const isDocGia = () => auth.user?.vaiTro === "docgia";
