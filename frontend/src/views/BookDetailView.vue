<template>
  <v-container v-if="book" style="max-width: 1000px">
    <v-btn to="/books" variant="text" prepend-icon="mdi-arrow-left" class="mb-2"
      >Quay lại</v-btn
    >

    <v-card class="pa-4">
      <v-row>
        <v-col cols="12" md="4">
          <v-img v-if="book.anhBia" :src="book.anhBia" max-height="360" cover />
          <div
            v-else
            class="d-flex align-center justify-center"
            style="height: 300px; background: #e3f2fd"
          >
            <v-icon icon="mdi-book-open-variant" size="96" color="primary" />
          </div>
        </v-col>
        <v-col cols="12" md="8">
          <h1 class="text-h5">{{ book.tenSach }}</h1>
          <div class="d-flex align-center my-1">
            <v-rating
              :model-value="average"
              readonly
              half-increments
              density="compact"
              size="small"
              color="amber"
            />
            <span class="ml-2 text-medium-emphasis"
              >({{ reviews.length }} đánh giá)</span
            >
          </div>
          <p>
            Tác giả: <strong>{{ book.tacGia?.tenTacGia }}</strong>
          </p>
          <p>Thể loại: {{ book.theLoai?.tenTheLoai }}</p>
          <p>
            Nhà xuất bản: {{ book.nhaxuatban?.tenNhaXuatBan }} — Năm {{ book.namXuatBan }}
          </p>
          <p>
            Còn lại: <strong>{{ book.soQuyen }}</strong> quyển
          </p>
          <p class="mt-3">{{ book.moTa }}</p>

          <v-divider class="my-4" />
          <div v-if="!auth.token">
            <v-btn
              :to="{ path: '/login', query: { redirect: $route.fullPath } }"
              color="primary"
              >Đăng nhập để mượn sách</v-btn
            >
          </div>
          <div v-else-if="docGia" class="d-flex align-center ga-3">
            <v-text-field
              v-model.number="soLuong"
              type="number"
              label="Số lượng"
              min="1"
              :max="book.soQuyen"
              density="compact"
              hide-details
              style="max-width: 130px"
            />
            <v-btn
              color="primary"
              :disabled="book.soQuyen < 1"
              :loading="borrowing"
              prepend-icon="mdi-book-plus"
              @click="borrow"
            >
              Đăng ký mượn
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <h2 class="text-h6 mt-6 mb-2">Đánh giá của độc giả</h2>
    <v-card v-if="docGia" class="pa-4 mb-4">
      <v-rating v-model="tiLe" color="amber" hover />
      <v-textarea
        v-model="noiDung"
        label="Viết nhận xét của bạn"
        rows="2"
        auto-grow
      />
      <v-btn color="primary" :loading="reviewing" @click="submitReview"
        >Gửi đánh giá</v-btn
      >
    </v-card>

    <v-alert v-if="!reviews.length" type="info" variant="tonal"
      >Chưa có đánh giá nào.</v-alert
    >
    <v-card v-for="r in reviews" :key="r._id" class="pa-3 mb-2">
      <div class="d-flex align-center">
        <strong>{{ r.docGia?.hoTen || "Ẩn danh" }}</strong>
        <v-rating
          :model-value="r.tiLe"
          readonly
          density="compact"
          size="x-small"
          color="amber"
          class="ml-2"
        />
        <v-spacer />
        <span class="text-caption text-medium-emphasis">{{
          formatDate(r.ngayTao)
        }}</span>
        <v-btn
          v-if="auth.user && auth.user._id === r.maDocGia"
          icon="mdi-delete"
          size="x-small"
          variant="text"
          color="error"
          @click="removeReview(r)"
        />
      </div>
      <p class="mt-1">{{ r.noiDung }}</p>
    </v-card>
  </v-container>
  <v-container v-else-if="!loading">
    <v-alert type="error">Không tìm thấy sách này.</v-alert>
  </v-container>
</template>

<script>
import api, { getError } from "@/services/api.service";
import { auth, isDocGia } from "@/stores/auth";
import { notify } from "@/stores/toast";
import { formatDate } from "@/utils/format";

export default {
  name: "BookDetailView",
  props: { id: { type: String, required: true } },
  data() {
    return {
      auth,
      book: null,
      reviews: [],
      loading: true,
      soLuong: 1,
      borrowing: false,
      tiLe: 5,
      noiDung: "",
      reviewing: false,
    };
  },
  computed: {
    docGia() {
      return isDocGia();
    },
    average() {
      if (!this.reviews.length) return 0;
      return (
        this.reviews.reduce((sum, r) => sum + r.tiLe, 0) / this.reviews.length
      );
    },
  },
  async mounted() {
    try {
      this.book = await api.get("/sach/" + this.id);
      await this.loadReviews();
    } catch (error) {
      this.book = null;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    formatDate,
    async loadReviews() {
      this.reviews = await api.get("/danhgia/sach/" + this.id);
    },
    async borrow() {
      this.borrowing = true;
      try {
        await api.post("/muonsach", { maSach: this.id, soLuong: this.soLuong });
        notify("Đã gửi yêu cầu mượn, vui lòng chờ nhân viên duyệt");
        this.$router.push("/borrowed-books");
      } catch (error) {
        notify(getError(error), "error");
      } finally {
        this.borrowing = false;
      }
    },
    async submitReview() {
      if (!this.tiLe) return notify("Hãy chọn số sao", "warning");
      this.reviewing = true;
      try {
        await api.post("/danhgia", {
          maSach: this.id,
          tiLe: this.tiLe,
          noiDung: this.noiDung,
        });
        this.noiDung = "";
        await this.loadReviews();
        notify("Cảm ơn bạn đã đánh giá");
      } catch (error) {
        notify(getError(error), "error");
      } finally {
        this.reviewing = false;
      }
    },
    async removeReview(review) {
      if (!window.confirm("Xoá đánh giá này?")) return;
      try {
        await api.delete("/danhgia/" + review._id);
        await this.loadReviews();
      } catch (error) {
        notify(getError(error), "error");
      }
    },
  },
};
</script>
