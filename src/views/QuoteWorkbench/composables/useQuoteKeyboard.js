import { onMounted, onBeforeUnmount } from "vue";

// 行情工作台键盘操作
export function useQuoteKeyboard(indexNavRef) {

    // 键盘左右切换指数成分股
    function handleKeyDown(event) {
        const tag = document.activeElement?.tagName;

        // 输入框内不响应方向键
        if (tag === "INPUT" || tag === "TEXTAREA") {
            return;
        }

        if (!indexNavRef.value) return;

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            indexNavRef.value.goPre();
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            indexNavRef.value.goNext();
        }
    }

    onMounted(() => {
        window.addEventListener("keydown", handleKeyDown);
    });

    onBeforeUnmount(() => {
        window.removeEventListener("keydown", handleKeyDown);
    });
}
