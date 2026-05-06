import { Platform } from 'react-native';
import { RUNTIME_ENV } from "./runtime-env.web";

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const env = (typeof process !== 'undefined' && process.env) ? process.env : {} as Record<string, string | undefined>;

const envBaseUrl =
  RUNTIME_ENV.API_URL ||
  env.API_BASE_URL ||
  env.EXPO_PUBLIC_API_URL ||
  env.API_URL ||
  env.REACT_APP_API_URL;

const getDefaultUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000/api';
  if (Platform.OS === 'android') return 'http://10.0.2.2:5000/api'; // emulator host alias
  return 'http://localhost:5000/api'; // iOS simulator
};

const BASE_URL = trimTrailingSlash(envBaseUrl || getDefaultUrl());

if (!envBaseUrl) {
  console.warn(`API URL not set in env. Using platform default: ${BASE_URL}`);
}

console.log("FINAL API URL:", BASE_URL);

export default BASE_URL;
