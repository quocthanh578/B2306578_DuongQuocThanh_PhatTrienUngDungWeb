<template>
  <v-card :to="'/books/' + book._id" height="100%">
    <v-img v-if="book.anhBia" :src="book.anhBia" height="200" cover />
    <div
      v-else
      class="d-flex align-center justify-center"
      style="height: 200px; background: #e3f2fd"
    >
      <v-icon icon="mdi-book-open-variant" size="64" color="primary" />
    </div>
    <v-card-title class="text-wrap">{{ book.tenSach }}</v-card-title>
    <v-card-subtitle>{{ book.tacGia?.tenTacGia }}</v-card-subtitle>
    <v-card-text>
      <v-chip size="small" class="mr-1 mb-1">{{
        book.theLoai?.tenTheLoai
      }}</v-chip>
      <v-chip size="small" :color="book.soQuyen > 0 ? 'success' : 'error'">
        {{ book.soQuyen > 0 ? "Còn " + book.soQuyen : "Hết sách" }}
      </v-chip>
    </v-card-text>
    <v-card-actions>
      <v-btn color="primary" variant="text">Chi tiết</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: "BookCard",
  props: { book: { type: Object, required: true } },
};
</script>
