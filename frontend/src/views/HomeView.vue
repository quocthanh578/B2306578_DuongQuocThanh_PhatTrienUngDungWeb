<template>
  <div>
    <v-sheet color="primary" class="pa-10 text-center">
      <h1 class="text-h4 mb-2">Chào mừng đến Thư Viện Trực Tuyến</h1>
      <p class="mb-6">Tìm sách, đăng ký mượn trực tuyến, nhận sách tại quầy.</p>
      <v-text-field
        v-model="search"
        placeholder="Nhập tên sách hoặc tác giả..."
        prepend-inner-icon="mdi-magnify"
        bg-color="white"
        hide-details
        style="max-width: 560px; margin: 0 auto"
        @keyup.enter="goSearch"
      />
    </v-sheet>

    <v-container>
      <h2 class="text-h5 my-4">Sách mới</h2>
      <v-progress-linear v-if="loading" indeterminate />
      <v-row>
        <v-col v-for="book in latest" :key="book._id" cols="12" sm="6" md="3">
          <BookCard :book="book" />
        </v-col>
      </v-row>
      <div class="text-center my-4">
        <v-btn to="/books" color="primary" variant="outlined"
          >Xem tất cả sách</v-btn
        >
      </div>

      <h2 class="text-h5 my-4">Cách mượn sách</h2>
      <v-row>
        <v-col v-for="(step, i) in steps" :key="i" cols="12" md="4">
          <v-card class="pa-4 text-center" height="100%">
            <v-icon :icon="step.icon" size="40" color="primary" />
            <h3 class="text-subtitle-1 my-2">{{ i + 1 }}. {{ step.title }}</h3>
            <p class="text-medium-emphasis">{{ step.text }}</p>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import api from "@/services/api.service";
import BookCard from "@/components/BookCard.vue";

export default {
  name: "HomeView",
  components: { BookCard },
  data() {
    return {
      books: [],
      loading: false,
      search: "",
      steps: [
        {
          icon: "mdi-account-plus",
          title: "Đăng ký / đăng nhập",
          text: "Tạo tài khoản độc giả miễn phí.",
        },
        {
          icon: "mdi-book-plus",
          title: "Đăng ký mượn",
          text: "Chọn sách, gửi yêu cầu và chờ nhân viên duyệt.",
        },
        {
          icon: "mdi-book-check",
          title: "Nhận và trả sách",
          text: "Thời hạn 14 ngày, trễ hạn phạt 5.000đ/ngày.",
        },
      ],
    };
  },
  computed: {
    latest() {
      return this.books.slice(0, 4); // backend đã sắp xếp mới nhất lên đầu
    },
  },
  async mounted() {
    this.loading = true;
    try {
      this.books = await api.get("/sach");
    } finally {
      this.loading = false;
    }
  },
  methods: {
    goSearch() {
      this.$router.push({ path: "/books", query: { search: this.search } });
    },
  },
};
</script>
