import api from '@/lib/axios';

let interceptorAttached = false;

export function setupAxiosAuth(getToken) {
  if (interceptorAttached) return;
  interceptorAttached = true;

  api.interceptors.request.use(async (config) => {
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          console.warn("Unauthorized — backend rejected token.");
        }
        return Promise.reject(error);
      }
  );
}
