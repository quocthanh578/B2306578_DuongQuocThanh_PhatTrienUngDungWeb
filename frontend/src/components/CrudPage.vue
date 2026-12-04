<template>
  <div>
    <div class="d-flex align-center mb-4 flex-wrap ga-3">
      <h1 class="text-h5">{{ title }}</h1>
      <v-spacer />
      <v-text-field
        v-model="search"
        label="Tìm kiếm"
        prepend-inner-icon="mdi-magnify"
        density="compact"
        hide-details
        clearable
        style="max-width: 280px"
      />
      <v-btn
        v-if="canCreate"
        color="primary"
        prepend-icon="mdi-plus"
        @click="openCreate"
        >Thêm</v-btn
      >
    </div>

    <v-card :loading="loading">
      <v-table>
        <thead>
          <tr>
            <th>#</th>
            <th v-for="c in columns" :key="c.title">{{ c.title }}</th>
            <th class="text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in pageRows" :key="row._id">
            <td>{{ (page - 1) * perPage + i + 1 }}</td>
            <td v-for="c in columns" :key="c.title">{{ cell(row, c) }}</td>
            <td class="text-right">
              <v-btn
                v-if="canEdit"
                icon="mdi-pencil"
                size="small"
                variant="text"
                @click="openEdit(row)"
              />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="remove(row)"
              />
            </td>
          </tr>
          <tr v-if="!pageRows.length">
            <td
              :colspan="columns.length + 2"
              class="text-center text-medium-emphasis"
            >
              Không có dữ liệu
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
    <v-pagination
      v-if="pageCount > 1"
      v-model="page"
      :length="pageCount"
      class="mt-4"
    />

    <v-dialog v-model="dialog" max-width="640">
      <v-card class="pa-4">
        <h2 class="text-h6 mb-2">
          {{ editing ? "Sửa" : "Thêm" }} — {{ title }}
        </h2>
        <v-alert v-if="error" type="error" class="mb-3">{{ error }}</v-alert>
        <v-form ref="formRef" @submit.prevent="save">
          <template v-for="f in fields" :key="f.key">
            <v-select
              v-if="f.type === 'select'"
              v-model="form[f.key]"
              :items="f.items"
              item-title="title"
              item-value="value"
              :label="f.label"
              :rules="rulesFor(f)"
            />
            <v-textarea
              v-else-if="f.type === 'textarea'"
              v-model="form[f.key]"
              :label="f.label"
              rows="2"
              auto-grow
            />
            <v-text-field
              v-else
              v-model="form[f.key]"
              :type="f.type || 'text'"
              :label="labelOf(f)"
              :rules="rulesFor(f)"
            />
          </template>
          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="dialog = false">Huỷ</v-btn>
            <v-btn type="submit" color="primary" :loading="saving">Lưu</v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { notify } from "@/stores/toast";
import { toInputDate } from "@/utils/format";

export default {
  name: "CrudPage",
  props: {
    title: { type: String, required: true },
    endpoint: { type: String, required: true }, // ví dụ "/theloai"
    columns: { type: Array, required: true }, // [{ title, key | value(row), format(v) }]
    fields: { type: Array, default: () => [] }, // [{ key, label, type, required, items, default }]
    canCreate: { type: Boolean, default: true },
    canEdit: { type: Boolean, default: true },
    toForm: { type: Function, default: null }, // biến 1 dòng thành dữ liệu form (khi cần)
    perPage: { type: Number, default: 10 },
  },
  data() {
    return {
      rows: [],
      loading: false,
      search: "",
      page: 1,
      dialog: false,
      editing: null,
      form: {},
      saving: false,
      error: "",
    };
  },
  computed: {
    filtered() {
      const q = (this.search || "").trim().toLowerCase();
      if (!q) return this.rows;
      return this.rows.filter((row) =>
        this.columns.some((c) =>
          String(this.cell(row, c)).toLowerCase().includes(q),
        ),
      );
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filtered.length / this.perPage));
    },
    pageRows() {
      const start = (this.page - 1) * this.perPage;
      return this.filtered.slice(start, start + this.perPage);
    },
  },
  watch: {
    search() {
      this.page = 1;
    },
  },
  mounted() {
    this.load();
  },
  methods: {
    cell(row, c) {
      const v = c.value ? c.value(row) : row[c.key];
      const out = c.format ? c.format(v) : v;
      return out ?? "";
    },
    async load() {
      this.loading = true;
      try {
        this.rows = await api.get(this.endpoint);
      } catch (error) {
        notify(getError(error), "error");
      } finally {
        this.loading = false;
      }
    },
    blank() {
      const form = {};
      this.fields.forEach((f) => (form[f.key] = f.default ?? ""));
      return form;
    },
    fromRow(row) {
      if (this.toForm) return this.toForm(row);
      const form = {};
      this.fields.forEach((f) => {
        if (f.type === "password") form[f.key] = "";
        else if (f.type === "date") form[f.key] = toInputDate(row[f.key]);
        else form[f.key] = row[f.key] ?? "";
      });
      return form;
    },
    async openDialog() {
      this.error = "";
      this.dialog = true;
      await this.$nextTick();
      this.$refs.formRef?.resetValidation();
    },
    openCreate() {
      this.editing = null;
      this.form = this.blank();
      this.openDialog();
    },
    openEdit(row) {
      this.editing = row;
      this.form = this.fromRow(row);
      this.openDialog();
    },
    labelOf(f) {
      return f.type === "password" && this.editing
        ? f.label + " (bỏ trống nếu không đổi)"
        : f.label;
    },
    rulesFor(f) {
      const rules = [];
      const needed = f.required && !(f.type === "password" && this.editing);
      if (needed) {
        rules.push(
          (v) =>
            (v !== "" && v !== null && v !== undefined) ||
            "Không được để trống",
        );
      }
      if (f.type === "email")
        rules.push((v) => !v || /.+@.+\..+/.test(v) || "Email không hợp lệ");
      if (f.type === "password")
        rules.push((v) => !v || v.length >= 6 || "Tối thiểu 6 ký tự");
      if (f.type === "number") {
        rules.push(
          (v) =>
            v === "" ||
            v === null ||
            (Number.isInteger(Number(v)) && Number(v) >= 0) ||
            "Phải là số nguyên không âm",
        );
      }
      return rules;
    },
    async save() {
      const { valid } = await this.$refs.formRef.validate();
      if (!valid) return;
      this.saving = true;
      this.error = "";
      try {
        const payload = { ...this.form };
        if (!payload.matKhau) delete payload.matKhau; // trống = không đổi mật khẩu
        if (this.editing)
          await api.put(`${this.endpoint}/${this.editing._id}`, payload);
        else await api.post(this.endpoint, payload);
        this.dialog = false;
        notify(this.editing ? "Đã cập nhật" : "Đã thêm mới");
        await this.load();
      } catch (error) {
        this.error = getError(error);
      } finally {
        this.saving = false;
      }
    },
    async remove(row) {
      if (!window.confirm("Bạn chắc chắn muốn xoá mục này?")) return;
      try {
        await api.delete(`${this.endpoint}/${row._id}`);
        notify("Đã xoá");
        await this.load();
      } catch (error) {
        notify(getError(error), "error");
      }
    },
  },
};
</script>
