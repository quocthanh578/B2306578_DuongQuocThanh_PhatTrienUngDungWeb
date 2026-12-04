<template>
  <v-container style="max-width: 560px">
    <v-card class="pa-6" :loading="loading">
      <h1 class="text-h5 mb-4">Chỉnh sửa thông tin cá nhân</h1>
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
        <v-text-field v-model="form.soDienThoai" label="Số điện thoại" />
        <v-text-field v-model="form.ngaySinh" label="Ngày sinh" type="date" />
        <v-select
          v-model="form.phai"
          :items="['Nam', 'Nữ', 'Khác']"
          label="Giới tính"
        />
        <v-text-field v-model="form.diaChi" label="Địa chỉ" />
        <v-text-field
          v-model="form.matKhau"
          label="Mật khẩu mới (bỏ trống nếu không đổi)"
          type="password"
          :rules="[rules.min6]"
        />
        <div class="d-flex ga-3">
          <v-btn type="submit" color="primary" :loading="saving">Lưu</v-btn>
          <v-btn to="/profile" variant="outlined">Huỷ</v-btn>
        </div>
      </v-form>
    </v-card>
  </v-container>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { updateUser } from "@/stores/auth";
import { notify } from "@/stores/toast";
import { toInputDate } from "@/utils/format";

export default {
  name: "ProfileEditView",
  data() {
    return {
      form: {
        hoTen: "",
        email: "",
        soDienThoai: "",
        ngaySinh: "",
        phai: "",
        diaChi: "",
        matKhau: "",
      },
      loading: true,
      saving: false,
      error: "",
    };
  },
  computed: {
    rules() {
      return {
        required: (v) => !!v || "Không được để trống",
        email: (v) => /.+@.+\..+/.test(v) || "Email không hợp lệ",
        min6: (v) => !v || v.length >= 6 || "Tối thiểu 6 ký tự",
      };
    },
  },
  async mounted() {
    try {
      const me = await api.get("/auth/me");
      this.form = {
        hoTen: me.hoTen || "",
        email: me.email || "",
        soDienThoai: me.soDienThoai || "",
        ngaySinh: toInputDate(me.ngaySinh),
        phai: me.phai || "",
        diaChi: me.diaChi || "",
        matKhau: "",
      };
    } finally {
      this.loading = false;
    }
  },
  methods: {
    async onSubmit() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
      this.saving = true;
      this.error = "";
      try {
        const payload = { ...this.form };
        if (!payload.matKhau) delete payload.matKhau;
        const user = await api.put("/docgia/me", payload);
        updateUser({
          _id: user._id,
          hoTen: user.hoTen,
          email: user.email,
          vaiTro: user.vaiTro,
        });
        notify("Đã cập nhật thông tin");
        this.$router.push("/profile");
      } catch (error) {
        this.error = getError(error);
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>
