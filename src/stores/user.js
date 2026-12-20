import { defineStore } from "pinia";

const USER_STORAGE_KEY = "axiom-quant-user";

// 根据用户 ID 生成固定的头像颜色
function getAvatarColor(userId) {
    const colors = [
        "#2563EB",
        "#0D9488",
        "#7C3AED",
        "#D97706",
        "#DB2777",
        "#0891B2",
    ];

    let hash = 0;

    for (let i = 0; i < userId.length; i++) {
        hash = (hash * 31 + userId.charCodeAt(i)) | 0;
    }

    return colors[Math.abs(hash) % colors.length];
}

export const useUserStore = defineStore("user", {
    state: () => ({
        user: null,
    }),

    actions: {
        initialize() {
            // 读取localStorage中的用户信息
            const storedUser = localStorage.getItem(USER_STORAGE_KEY);
            if (storedUser) {
                try {
                    this.user = JSON.parse(storedUser);
                    return;
                } catch {
                    localStorage.removeItem(USER_STORAGE_KEY);
                }
            }

            // 不存在，新建一个用户
            const userId = crypto.randomUUID();
            this.user = {
                userId,
                userType: "anonymous",
                avatarColor: getAvatarColor(userId),
            };
            localStorage.setItem(
                USER_STORAGE_KEY,
                JSON.stringify(this.user)
            );
        },
    },
});