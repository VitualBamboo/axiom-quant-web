
import { createRouter, createWebHistory } from "vue-router";

const routes = [
    {
        path: "/",
        component: () => import("@/components/layout/MainLayout.vue"),
        redirect: "/quote",
        children: [
            {
                path: "quote",
                name: "QuoteWorkbench",
                component: () => import("@/views/QuoteWorkbench/index.vue"),
            },
            {
                path: "calendar",
                name: "MarketCalendar",
                component: () => import("@/views/MarketCalendar/index.vue"),
            },
            {
                path: "fundamental",
                name: "FundamentalAnalysis",
                component: () => import("@/views/FundamentalAnalysis/index.vue"),
            },
            {
                path: "strategy",
                name: "StrategyResearch",
                component: () => import("@/views/StrategyResearch/index.vue"),
            },
            {
                path: "portfolio",
                name: "Portfolio",
                component: () => import("@/views/Portfolio/index.vue"),
            },
        ],
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
