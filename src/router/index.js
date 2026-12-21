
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
                component: () => import("@/modules/quote/views/index.vue"),
            },
            {
                path: "calendar",
                name: "MarketCalendar",
                component: () => import("@/modules/market-calendar/views/index.vue"),
            },
            {
                path: "fundamental",
                name: "FundamentalAnalysis",
                component: () => import("@/modules/fundamental/views/index.vue"),
            },
            {
                path: "strategy",
                name: "StrategyResearch",
                component: () => import("@/modules/strategy/views/index.vue"),
            },
            {
                path: "portfolio",
                name: "Portfolio",
                component: () => import("@/modules/portfolio/views/index.vue"),
            },
        ],
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
