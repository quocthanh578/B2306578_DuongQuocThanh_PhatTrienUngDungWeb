<template>
  <v-app>
    <router-view />
    <v-snackbar v-model="toast.show" :color="toast.color" timeout="3000">
      {{ toast.text }}
    </v-snackbar>
  </v-app>
</template>

<script>
import { toast } from "@/stores/toast";

export default {
  name: "App",
  data() {
    return { toast };
  },
};
</script>
