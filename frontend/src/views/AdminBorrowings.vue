<template>
  <div>
    <div class="d-flex align-center mb-4 flex-wrap ga-3">
      <h1 class="text-h5">Theo dõi mượn sách</h1>
      <v-spacer />
      <v-select
        v-model="status"
        :items="statuses"
        label="Trạng thái"
        density="compact"
        hide-details
        style="max-width: 200px"
      />
      <v-text-field
        v-model="search"
        label="Tên độc giả hoặc tên sách"
        prepend-inner-icon="mdi-magnify"
        density="compact"
        hide-details
        clearable
        style="max-width: 280px"
      />
    </div>

    <v-card :loading="loading">
      <v-table>
        <thead>
          <tr>
            <th>Độc giả</th>
            <th>Sách</th>
            <th>SL</th>
            <th>Ngày mượn</th>
            <th>Hạn trả</th>
            <th>Ngày trả</th>
            <th>Tiền phạt</th>
            <th>Trạng thái</th>
            <th class="text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in pageRows" :key="p._id">
            <td>{{ p.docGia?.hoTen }}</td>
            <td>{{ p.sach?.tenSach }}</td>
            <td>{{ p.soLuong }}</td>
            <td>{{ formatDate(p.ngayMuon) }}</td>
            <td>{{ formatDate(p.hanTra) }}</td>
            <td>{{ formatDate(p.ngayTraThucTe) || "—" }}</td>
            <td>{{ formatMoney(p.tienPhat) }}</td>
            <td>
              <v-chip size="small" :color="statusColor(p.trangThai)">{{
                p.trangThai
              }}</v-chip>
            </td>
            <td class="text-right text-no-wrap">
              <v-btn
                v-if="p.trangThai === 'Chờ duyệt'"
                size="small"
                color="success"
                class="mr-1"
                @click="duyet(p)"
                >Duyệt</v-btn
              >
              <v-btn
                v-if="p.trangThai === 'Đang mượn'"
                size="small"
                color="primary"
                class="mr-1"
                @click="tra(p)"
                >Nhận trả</v-btn
              >
              <v-btn
                v-if="p.trangThai !== 'Đã trả'"
                icon="mdi-pencil"
                size="small"
                variant="text"
                @click="openEdit(p)"
              />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="remove(p)"
              />
            </td>
          </tr>
          <tr v-if="!pageRows.length">
            <td colspan="9" class="text-center text-medium-emphasis">
              Không có phiếu mượn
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

    <v-dialog v-model="dialog" max-width="440">
      <v-card class="pa-4">
        <h2 class="text-h6 mb-3">Sửa phiếu mượn</h2>
        <v-text-field v-model="form.hanTra" type="date" label="Hạn trả" />
        <v-text-field
          v-if="editing?.trangThai === 'Chờ duyệt'"
          v-model.number="form.soLuong"
          type="number"
          min="1"
          label="Số lượng"
        />
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" @click="dialog = false">Huỷ</v-btn>
          <v-btn color="primary" :loading="saving" @click="save">Lưu</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { notify } from "@/stores/toast";
import {
  formatDate,
  formatMoney,
  statusColor,
  toInputDate,
} from "@/utils/format";

export default {
  name: "AdminBorrowings",
  data() {
    return {
      list: [],
      loading: true,
      search: "",
      status: "Tất cả",
      statuses: ["Tất cả", "Chờ duyệt", "Đang mượn", "Đã trả"],
      page: 1,
      perPage: 10,
      dialog: false,
      editing: null,
      form: { hanTra: "", soLuong: 1 },
      saving: false,
    };
  },
  computed: {
    filtered() {
      const q = (this.search || "").trim().toLowerCase();
      return this.list.filter(
        (p) =>
          (this.status === "Tất cả" || p.trangThai === this.status) &&
          (!q ||
            (p.docGia?.hoTen || "").toLowerCase().includes(q) ||
            (p.sach?.tenSach || "").toLowerCase().includes(q)),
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
    status() {
      this.page = 1;
    },
  },
  mounted() {
    this.load();
  },
  methods: {
    formatDate,
    formatMoney,
    statusColor,
    async load() {
      this.loading = true;
      try {
        this.list = await api.get("/muonsach");
      } finally {
        this.loading = false;
      }
    },
    async act(fn, message) {
      try {
        await fn();
        notify(message);
        await this.load();
      } catch (error) {
        notify(getError(error), "error");
      }
    },
    duyet(p) {
      return this.act(
        () => api.patch(`/muonsach/${p._id}/duyet`),
        "Đã duyệt phiếu mượn",
      );
    },
    tra(p) {
      return this.act(
        () => api.patch(`/muonsach/${p._id}/tra`),
        "Đã nhận trả sách",
      );
    },
    remove(p) {
      if (!window.confirm("Xoá phiếu mượn này?")) return;
      return this.act(() => api.delete(`/muonsach/${p._id}`), "Đã xoá phiếu");
    },
    openEdit(p) {
      this.editing = p;
      this.form = { hanTra: toInputDate(p.hanTra), soLuong: p.soLuong };
      this.dialog = true;
    },
    async save() {
      this.saving = true;
      const body = { hanTra: this.form.hanTra };
      if (this.editing.trangThai === "Chờ duyệt")
        body.soLuong = this.form.soLuong;
      await this.act(
        () => api.put(`/muonsach/${this.editing._id}`, body),
        "Đã cập nhật phiếu",
      );
      this.saving = false;
      this.dialog = false;
    },
  },
};
</script>
