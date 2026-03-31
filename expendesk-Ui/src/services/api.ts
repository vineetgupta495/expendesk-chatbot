import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { getApiBaseUrl } from '../config';

const baseURL = getApiBaseUrl();
const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('employeeName');
  localStorage.removeItem('employeeId');
  localStorage.removeItem('tenantId');
  localStorage.removeItem('listOfRole');
  localStorage.removeItem('selectedRole');
  localStorage.removeItem('listOfRoleId');
  localStorage.removeItem('configurationProperties');
  localStorage.removeItem('firstTimeQueries');
  localStorage.removeItem('tabbedQueryViewer_activeTab');
  localStorage.removeItem('allRoles');
  localStorage.removeItem('subscriptionMode');
  localStorage.removeItem('maxWithBill');
  localStorage.removeItem('maxWithoutBill');
  localStorage.removeItem('trialDays');
  localStorage.removeItem('seatNumber');
  localStorage.removeItem('trialStartDate');
  localStorage.removeItem('trialWithBillVoucherCount');
  localStorage.removeItem('trialWithoutBillVoucherCount');
  localStorage.removeItem('isDeleted');
  localStorage.removeItem('companyName');
};

let isRefreshing = false;

let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    const tenantId = localStorage.getItem('tenantId');

    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (tenantId) config.headers['X-Tenant-Id'] = tenantId;

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    const errorData = error.response?.data as any;

    const isLoginRequest = originalRequest?.url?.includes('/auth/login');
    const isRefreshRequest = originalRequest?.url?.includes('/auth/refresh');
    const isSessionExpired = errorData?.error === 'SESSION_EXPIRED';
    const isInvalidToken = errorData?.error === 'INVALID_TOKEN';

    if (
      error.response?.status === 401 &&
      isSessionExpired &&
      !isLoginRequest &&
      !isRefreshRequest &&
      !originalRequest._retry
    ) {
      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        clearSession();
        window.location.href = '/auth/login?reason=session_expired';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const tenantId = localStorage.getItem('tenantId');

        const refreshResponse = await axios.post(
          `${baseURL}/auth/refresh`,
          {},
          {
            headers: {
              'X-Refresh-Token': refreshToken,
              'X-Tenant-Id': tenantId || '',
            },
          }
        );

        const newToken = refreshResponse.data.token;
        localStorage.setItem('token', newToken);
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);

      } catch (refreshError: any) {
        const refreshErrorData = refreshError.response?.data as any;

        processQueue(refreshError, null);
        clearSession();

        const reason = refreshErrorData?.error === 'REFRESH_TOKEN_EXPIRED'
          ? 'session_expired'
          : 'unauthorized';

        window.location.href = `/auth/login?reason=${reason}`;
        return Promise.reject(refreshError);

      } finally {
        isRefreshing = false;
      }
    }

    if (
      error.response?.status === 401 &&
      isInvalidToken &&
      !isLoginRequest
    ) {
      clearSession();
      window.location.href = '/auth/login?reason=unauthorized';
    }

    return Promise.reject(error);
  }
);

export const authService = {
  login: async (tenantId: string, email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', {
        client_code: tenantId,
        user_name: email,
        password: password,
      });

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('refreshToken', response.data.refresh_token);
        localStorage.setItem('employeeId', response.data.employee_id);
        localStorage.setItem('employeeName', response.data.employee_name);
        localStorage.setItem('tenantId', tenantId);
        localStorage.setItem('listOfRole', JSON.stringify(response.data.list_of_role));
        localStorage.setItem('listOfRoleId', JSON.stringify(response.data.list_of_role_id));
        localStorage.setItem('selectedRole', '1');
        localStorage.setItem('configurationProperties', JSON.stringify(response.data.configuration_properties));
        localStorage.setItem('subscriptionMode', response.data.subscription_mode);
        localStorage.setItem('maxWithBill', response.data.max_with_bill_invoice);
        localStorage.setItem('maxWithoutBill', response.data.max_without_bill_invoice);
        localStorage.setItem('trialDays', response.data.trial_days);
        localStorage.setItem('seatNumber', response.data.no_of_seats);
        localStorage.setItem('trialStartDate', response.data.trial_start_date);
        localStorage.setItem('isDeleted', response.data.is_deleted);
        localStorage.setItem('companyName', response.data.company_name);
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    try {
      const token = localStorage.getItem('token');
      const tenantId = localStorage.getItem('tenantId');
      if (token && tenantId) {
        await api.post(
          '/auth/logout',
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'X-Tenant-Id': tenantId,
            },
          }
        );
      }
    } catch (error) {
      console.error('Logout API failed:', error);
    } finally {
      clearSession();
      window.location.href = '/auth/login';
    }
  },

  // ✅ Change Password — no auth token needed (user may not be logged in)
  changePassword: async (
    tenantId: string,
    userName: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> => {
    await axios.post(
      `${baseURL}/auth/change-password`,
      {
        client_code: tenantId,
        user_name: userName,
        old_password: oldPassword,
        new_password: newPassword,
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },

  // ✅ Forgot Password — Step 1: Send OTP to email
  forgotPassword: async (
    tenantId: string,
    emailId: string
  ): Promise<void> => {
    await axios.post(
      `${baseURL}/auth/forgot-password`,
      {
        client_code: tenantId,
        email_id: emailId,
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },

  // ✅ Forgot Password — Step 2: Verify OTP
  verifyOtp: async (
    tenantId: string,
    emailId: string,
    otp: string
  ): Promise<void> => {
    await axios.post(
      `${baseURL}/auth/verify-otp`,
      {
        client_code: tenantId,
        email_id: emailId,
        otp: otp,
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },

  // ✅ Forgot Password — Step 3: Reset Password
  resetPassword: async (
    tenantId: string,
    emailId: string,
    otp: string,
    newPassword: string
  ): Promise<void> => {
    await axios.post(
      `${baseURL}/auth/reset-password`,
      {
        client_code: tenantId,
        email_id: emailId,
        otp: otp,
        new_password: newPassword,
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },

  isAuthenticated: () => !!localStorage.getItem('token') && !!localStorage.getItem('employeeId'),
  getToken: () => localStorage.getItem('token'),
  getRefreshToken: () => localStorage.getItem('refreshToken'),
  getEmployeeName: () => localStorage.getItem('employeeName'),
  getEmployeeId: () => localStorage.getItem('employeeId'),
  getCompanyName: () => localStorage.getItem('companyName'),
  getTenantId: () => localStorage.getItem('tenantId'),
  getListOfRole: () => localStorage.getItem('listOfRole'),
  getSelectedRole: () => parseInt(localStorage.getItem('selectedRole') || '0'),
  getListOfRoleId: () => localStorage.getItem('listOfRoleId'),
  getConfigurationProperties: () => {
    const data = localStorage.getItem('configurationProperties');
    return data ? JSON.parse(data) : [];
  },
};

export default api;