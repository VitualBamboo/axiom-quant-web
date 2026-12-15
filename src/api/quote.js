import axios from "axios";

const quoteHttp = axios.create({
    timeout: 15000,
});

quoteHttp.interceptors.response.use(
    (response) => response.data,
    (error) => Promise.reject(error)
);

export function fetchStockLatestValue(stockCode) {
    return quoteHttp.get("/stock/latestValue", {
        params: { stockCode },
    });
}

export function fetchIndexComponents(indexCode) {
    return quoteHttp.get("/stock/componentsOfIndex", {
        params: { indexCode },
    });
}

export function fetchKlineHistory(stockCode) {
    return quoteHttp.get("/stock/klineHistory", {
        params: { stockCode },
    });
}

export function fetchAnnouncementInfo(stockCode) {
    return quoteHttp.get("/stock/announcementInfo", {
        params: { stockCode },
    });
}

export default quoteHttp;