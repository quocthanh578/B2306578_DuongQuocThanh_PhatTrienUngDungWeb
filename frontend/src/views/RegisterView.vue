<template>
  <v-container style="max-width: 560px">
    <v-card class="pa-6">
      <h1 class="text-h5 mb-4">Đăng ký tài khoản độc giả</h1>
      <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
      <v-form ref="form" @submit.prevent="onSubmit">
        <v-text-field
          v-model="form.hoTen"
          label="Họ và tên"
          :rules="[rules.required]"
        />
        <v-text-field
          v-model="form.email"
          label="Email"
          type="email"
          :rules="[rules.required, rules.email]"
        />
        <v-text-field
          v-model="form.matKhau"
          label="Mật khẩu"
          type="password"
          :rules="[rules.required, rules.min6]"
        />
        <v-text-field
          v-model="form.nhapLai"
          label="Nhập lại mật khẩu"
          type="password"
          :rules="[rules.required, rules.khop]"
        />
        <v-text-field v-model="form.soDienThoai" label="Số điện thoại" />
        <v-text-field v-model="form.ngaySinh" label="Ngày sinh" type="date" />
        <v-select
          v-model="form.phai"
          :items="['Nam', 'Nữ', 'Khác']"
          label="Giới tính"
        />
        <v-text-field v-model="form.diaChi" label="Địa chỉ" />
        <v-btn
          type="submit"
          color="primary"
          block
          size="large"
          :loading="loading"
          >Đăng ký</v-btn
        >
      </v-form>
      <p class="mt-4 text-center">
        Đã có tài khoản? <router-link to="/login">Đăng nhập</router-link>
      </p>
    </v-card>
  </v-container>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { notify } from "@/stores/toast";

export default {
  name: "RegisterView",
  data() {
    return {
      form: {
        hoTen: "",
        email: "",
        matKhau: "",
        nhapLai: "",
        soDienThoai: "",
        ngaySinh: "",
        phai: "",
        diaChi: "",
      },
      loading: false,
      error: "",
    };
  },
  computed: {
    rules() {
      return {
        required: (v) => !!v || "Không được để trống",
        email: (v) => /.+@.+\..+/.test(v) || "Email không hợp lệ",
        min6: (v) => (v && v.length >= 6) || "Tối thiểu 6 ký tự",
        khop: (v) => v === this.form.matKhau || "Mật khẩu nhập lại không khớp",
      };
    },
  },
  methods: {
    async onSubmit() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.loading = true;
      this.error = "";
      try {
        const { nhapLai, ...payload } = this.form; // bỏ "nhập lại" trước khi gửi
        await api.post("/auth/register", payload);
        notify("Đăng ký thành công, hãy đăng nhập");
        this.$router.push("/login");
      } catch (error) {
        this.error = getError(error);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
