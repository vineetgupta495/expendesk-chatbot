import api from './api';
import { AxiosResponse, AxiosError } from 'axios';

const handleError = (error: AxiosError) => {
  if (error.response) {
    return {
      error: true,
      status: error.response.status,
      message: `Error: ${error.response.status} - ${error.response.statusText}`,
      data: error.response.data
    };
  } else if (error.request) {
    return {
      error: true,
      status: 0,
      message: 'Error: No response received from the server.',
      data: null
    };
  } else {
    return {
      error: true,
      status: 0,
      message: `Error: ${error.message}`,
      data: null
    };
  }
};

export const httpService = {
//   get: async (url: string): Promise<AxiosResponse> => {
//     try {
//       const response = await api.get(url);
//       return response;
//     // } catch (error) {
//     //   return Promise.reject(handleError(error as AxiosError));
//     // }
//     } catch (error) {
//   throw handleError(error as AxiosError);
// }
//   },
get: async (url: string, config?: any): Promise<AxiosResponse> => {
  try {
    const response = await api.get(url, config);
    return response;
  } catch (error) {
    throw handleError(error as AxiosError);
  }
},

  post: async (url: string, data: any) => {
    try {
      const response = await api.post(url, data);
      return {
        error: false,
        status: response.status,
        data: response.data,
        message: null
      };
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  uploadFiles: async (
    url: string,
    files?: File[],
    tripId?: number,
    employeeId?: number
  ): Promise<AxiosResponse> => {
    try {
      const formData = new FormData();
      
      if (files) {
        files.forEach((file) => {
          formData.append("file", file, file.name);
        });
      }

      if (tripId !== undefined && tripId !== null) {
        formData.append("tripId", tripId.toString());
      }

      if (employeeId !== undefined && employeeId !== null) {
        formData.append("employeeId", employeeId.toString());
      }

      const response = await api.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response;
    // } catch (error) {
    //   return Promise.reject(handleError(error as AxiosError));
    // }
    } catch (error) {
  throw handleError(error as AxiosError);
}
  },

  };
