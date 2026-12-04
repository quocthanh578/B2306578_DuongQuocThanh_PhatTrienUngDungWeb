<template>
  <v-container>
    <div class="d-flex align-center mb-4 flex-wrap ga-3">
      <h1 class="text-h5">Sách đã mượn</h1>
      <v-spacer />
      <v-select
        v-model="status"
        :items="statuses"
        label="Trạng thái"
        density="compact"
        hide-details
        style="max-width: 220px"
      />
    </div>

    <v-card :loading="loading">
      <v-table>
        <thead>
          <tr>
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
          <tr v-for="p in shown" :key="p._id">
            <td>
              <router-link :to="'/books/' + p.maSach">{{
                p.sach?.tenSach || "(sách đã xoá)"
              }}</router-link>
            </td>
            <td>{{ p.soLuong }}</td>
            <td>{{ formatDate(p.ngayMuon) }}</td>
            <td>{{ formatDate(p.hanTra) }}</td>
            <td>{{ formatDate(p.ngayTraThucTe) || "—" }}</td>
            <td>
              <span
                v-if="p.trangThai === 'Đang mượn' && tre(p) > 0"
                class="text-error"
              >
                Trễ {{ tre(p) }} ngày (tạm tính
                {{ formatMoney(tre(p) * PHAT_MOI_NGAY) }})
              </span>
              <span v-else>{{ formatMoney(p.tienPhat) }}</span>
            </td>
            <td>
              <v-chip size="small" :color="statusColor(p.trangThai)">{{
                p.trangThai
              }}</v-chip>
            </td>
            <td class="text-right">
              <v-btn
                v-if="p.trangThai === 'Đang mượn'"
                size="small"
                color="primary"
                @click="traSach(p)"
                >Trả sách</v-btn
              >
              <v-btn
                v-if="p.trangThai === 'Chờ duyệt'"
                size="small"
                color="error"
                variant="outlined"
                @click="huy(p)"
                >Huỷ</v-btn
              >
            </td>
          </tr>
          <tr v-if="!shown.length">
            <td colspan="8" class="text-center text-medium-emphasis">
              Không có phiếu mượn nào.
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </v-container>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { notify } from "@/stores/toast";
import {
  formatDate,
  formatMoney,
  soNgayTre,
  statusColor,
} from "@/utils/format";

export default {
  name: "BorrowedBooksView",
  data() {
    return {
      list: [],
      loading: true,
      status: "Tất cả",
      statuses: ["Tất cả", "Chờ duyệt", "Đang mượn", "Đã trả"],
      PHAT_MOI_NGAY: 5000, // phải trùng với backend (muonsach.service.js)
    };
  },
  computed: {
    shown() {
      return this.status === "Tất cả"
        ? this.list
        : this.list.filter((p) => p.trangThai === this.status);
    },
  },
  mounted() {
    this.load();
  },
  methods: {
    formatDate,
    formatMoney,
    statusColor,
    tre(p) {
      return soNgayTre(p.hanTra);
    },
    async load() {
      this.loading = true;
      try {
        this.list = await api.get("/muonsach/me");
      } finally {
        this.loading = false;
      }
    },
    async traSach(p) {
      try {
        const kq = await api.patch(`/muonsach/${p._id}/tra`);
        notify(
          kq.tienPhat > 0
            ? "Đã trả sách. Tiền phạt: " + formatMoney(kq.tienPhat)
            : "Đã trả sách",
        );
        await this.load();
      } catch (error) {
        notify(getError(error), "error");
      }
    },
    async huy(p) {
      if (!window.confirm("Huỷ yêu cầu mượn sách này?")) return;
      try {
        await api.delete("/muonsach/" + p._id);
        notify("Đã huỷ phiếu");
        await this.load();
      } catch (error) {
        notify(getError(error), "error");
      }
    },
  },
};
</script>
