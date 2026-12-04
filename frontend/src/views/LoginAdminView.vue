<template>
  <v-main>
    <v-container style="max-width: 460px" class="mt-10">
      <v-card class="pa-6">
        <h1 class="text-h5 mb-1">Đăng nhập quản trị</h1>
        <p class="text-medium-emphasis mb-4">
          Dành cho nhân viên thư viện và admin
        </p>
        <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
        <v-form ref="form" @submit.prevent="onSubmit">
          <v-text-field
            v-model="form.email"
            label="Email"
            type="email"
            :rules="[required]"
          />
          <v-text-field
            v-model="form.matKhau"
            label="Mật khẩu"
            type="password"
            :rules="[required]"
          />
          <v-btn
            type="submit"
            color="primary"
            block
            size="large"
            :loading="loading"
            >Đăng nhập</v-btn
          >
        </v-form>
        <p class="mt-4 text-center">
          <router-link to="/login">Đăng nhập dành cho độc giả</router-link>
        </p>
      </v-card>
    </v-container>
  </v-main>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { setAuth } from "@/stores/auth";
import { notify } from "@/stores/toast";

export default {
  name: "LoginAdminView",
  data() {
    return { form: { email: "", matKhau: "" }, loading: false, error: "" };
  },
  methods: {
    required: (v) => !!v || "Không được để trống",
    async onSubmit() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.loading = true;
      this.error = "";
      try {
        const { token, user } = await api.post("/auth/login-admin", this.form);
        setAuth(token, user);
        notify("Xin chào " + user.hoTen);
        this.$router.push(this.$route.query.redirect || "/admin/dashboard");
      } catch (error) {
        this.error = getError(error);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
