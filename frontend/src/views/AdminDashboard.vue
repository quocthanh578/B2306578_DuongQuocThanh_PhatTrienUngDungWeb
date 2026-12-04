<template>
  <div>
    <h1 class="text-h5 mb-4">Tổng quan</h1>
    <v-row>
      <v-col v-for="c in cards" :key="c.title" cols="12" sm="6" md="3">
        <v-card class="pa-4">
          <div class="d-flex align-center">
            <v-avatar :color="c.color" size="48" class="mr-3"
              ><v-icon :icon="c.icon"
            /></v-avatar>
            <div>
              <div class="text-h5">{{ c.value }}</div>
              <div class="text-medium-emphasis">{{ c.title }}</div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="pa-4 mt-4">
      <h2 class="text-h6 mb-4">Lượt mượn sách 7 ngày gần nhất</h2>
      <div class="d-flex align-end justify-space-around" style="height: 180px">
        <div
          v-for="d in stats.muon7Ngay"
          :key="d.ngay"
          class="text-center"
          style="flex: 1"
        >
          <div class="text-caption">{{ d.soLuot }}</div>
          <div
            class="mx-auto"
            :style="{
              height: barHeight(d.soLuot) + 'px',
              width: '60%',
              background: '#1976d2',
              borderRadius: '4px 4px 0 0',
            }"
          />
          <div class="text-caption mt-1">{{ d.ngay.slice(5) }}</div>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script>
import api from "@/services/api.service";
import { formatMoney } from "@/utils/format";

export default {
  name: "AdminDashboard",
  data() {
    return {
      stats: {
        tongDocGia: 0,
        khoSach: 0,
        dangMuon: 0,
        tongTienPhat: 0,
        muon7Ngay: [],
      },
    };
  },
  computed: {
    cards() {
      return [
        {
          title: "Độc giả",
          value: this.stats.tongDocGia,
          icon: "mdi-account-group",
          color: "primary",
        },
        {
          title: "Đầu sách trong kho",
          value: this.stats.khoSach,
          icon: "mdi-book-multiple",
          color: "success",
        },
        {
          title: "Đang được mượn",
          value: this.stats.dangMuon,
          icon: "mdi-book-clock",
          color: "warning",
        },
        {
          title: "Tổng tiền phạt",
          value: formatMoney(this.stats.tongTienPhat),
          icon: "mdi-cash",
          color: "error",
        },
      ];
    },
    maxLuot() {
      return Math.max(1, ...this.stats.muon7Ngay.map((d) => d.soLuot));
    },
  },
  async mounted() {
    this.stats = await api.get("/thongke");
  },
  methods: {
    barHeight(n) {
      return Math.round((n / this.maxLuot) * 130);
    },
  },
};
</script>
