import axios from 'axios';
import { mockAdapter } from './mock';

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  adapter: import.meta.env.DEV ? mockAdapter : undefined,
});
