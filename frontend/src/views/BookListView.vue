<template>
  <v-container>
    <h1 class="text-h5 mb-4">Danh sách sách</h1>
    <v-row class="mb-2">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="search"
          label="Tìm theo tên sách hoặc tác giả"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-select
          v-model="theLoai"
          :items="categories"
          item-title="tenTheLoai"
          item-value="_id"
          label="Thể loại"
          clearable
          hide-details
        />
      </v-col>
    </v-row>

    <v-progress-linear v-if="loading" indeterminate />
    <v-alert v-if="!loading && !filtered.length" type="info" class="my-4"
      >Không tìm thấy sách phù hợp.</v-alert
    >

    <v-row>
      <v-col v-for="book in pageBooks" :key="book._id" cols="12" sm="6" md="3">
        <BookCard :book="book" />
      </v-col>
    </v-row>
    <v-pagination
      v-if="pageCount > 1"
      v-model="page"
      :length="pageCount"
      class="mt-4"
    />
  </v-container>
</template>

<script>
import api from "@/services/api.service";
import BookCard from "@/components/BookCard.vue";

export default {
  name: "BookListView",
  components: { BookCard },
  data() {
    return {
      books: [],
      categories: [],
      search: this.$route.query.search || "",
      theLoai: null,
      page: 1,
      perPage: 8,
      loading: false,
    };
  },
  computed: {
    filtered() {
      const q = (this.search || "").trim().toLowerCase();
      return this.books.filter(
        (b) =>
          (!this.theLoai || b.theLoai?._id === this.theLoai) &&
          (!q ||
            b.tenSach.toLowerCase().includes(q) ||
            (b.tacGia?.tenTacGia || "").toLowerCase().includes(q)),
      );
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filtered.length / this.perPage));
    },
    pageBooks() {
      const start = (this.page - 1) * this.perPage;
      return this.filtered.slice(start, start + this.perPage);
    },
  },
  watch: {
    // Đổi bộ lọc thì về trang 1
    search() {
      this.page = 1;
    },
    theLoai() {
      this.page = 1;
    },
  },
  async mounted() {
    this.loading = true;
    try {
      const [books, categories] = await Promise.all([
        api.get("/sach"),
        api.get("/theloai"),
      ]);
      this.books = books;
      this.categories = categories;
    } finally {
      this.loading = false;
    }
  },
};
</script>
