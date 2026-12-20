<template>
  <div class="main-layout">
    <Sidebar />

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import Sidebar from "./components/Sidebar.vue";
import { useUserStore } from "@/stores/user";

// 初始化本地匿名用户
const userStore = useUserStore();
userStore.initialize();
</script>

<style scoped lang="less">
.main-layout {
  display: flex;
  width: 100%;
  height: 100vh;
  min-width: 1200px;
  overflow: hidden;
}

.main-content {
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: auto;
}
</style>