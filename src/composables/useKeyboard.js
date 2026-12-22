import { onMounted, onBeforeUnmount } from "vue";

// 行情工作台键盘操作
export function useKeyboard(listRef, { onPrevious, onNext }) {

    // 键盘上下切换列表项目
    function handleKeyDown(event) {
        const tag = document.activeElement?.tagName;

        // 输入框内不响应方向键
        if (
            tag === "INPUT" ||
            tag === "TEXTAREA" ||
            tag === "SELECT" ||
            document.activeElement?.isContentEditable
        ) {
            return;
        }

        // 只有当前获得焦点的列表响应键盘事件
        if (!listRef.value?.contains(document.activeElement)) return;

        if (event.key === "ArrowUp") {
            event.preventDefault();
            onPrevious();
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            onNext();
        }
    }

    onMounted(() => {
        window.addEventListener("keydown", handleKeyDown);
    });

    onBeforeUnmount(() => {
        window.removeEventListener("keydown", handleKeyDown);
    });
}