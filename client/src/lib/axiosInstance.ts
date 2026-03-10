import axios from "axios";

const TOKEN_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

const getAccessToken = (): string | null => localStorage.getItem(TOKEN_KEY);
const getRefreshToken = (): string | null => localStorage.getItem(REFRESH_KEY);

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
    headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

let isRefreshing = false;
let pendingQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null) => {
    for (const p of pendingQueue) {
        if (token) p.resolve(token);
        else p.reject(error);
    }
    pendingQueue = [];
};

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            const refresh = getRefreshToken();
            if (!refresh) {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_KEY);
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    pendingQueue.push({
                        resolve: (token: string) => {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            resolve(axiosInstance(originalRequest));
                        },
                        reject,
                    });
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
                const { data } = await axios.post(`${baseURL}/auth/refresh-token`, {
                    refreshToken: refresh,
                });

                const newAccess = data.data.accessToken;
                const newRefresh = data.data.refreshToken;

                localStorage.setItem(TOKEN_KEY, newAccess);
                localStorage.setItem(REFRESH_KEY, newRefresh);

                // Update zustand persisted store
                const stored = localStorage.getItem("auth-store");
                if (stored) {
                    const parsed = JSON.parse(stored);
                    parsed.state.accessToken = newAccess;
                    parsed.state.refreshToken = newRefresh;
                    localStorage.setItem("auth-store", JSON.stringify(parsed));
                }

                processQueue(null, newAccess);
                originalRequest.headers.Authorization = `Bearer ${newAccess}`;
                return axiosInstance(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_KEY);
                localStorage.removeItem("auth-store");
                window.location.href = "/login";
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export { axiosInstance, TOKEN_KEY, REFRESH_KEY };
