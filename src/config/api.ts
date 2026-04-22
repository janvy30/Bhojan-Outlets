import { Platform } from 'react-native';
import { RUNTIME_ENV } from "./runtime-env";

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const processEnv =
  typeof process !== "undefined" && process.env ? process.env : {};

const envBaseUrl =
  processEnv.API_BASE_URL ||
  processEnv.EXPO_PUBLIC_API_URL ||
  processEnv.API_URL ||
  processEnv.REACT_APP_API_URL ||
  RUNTIME_ENV.EXPO_PUBLIC_API_URL ||
  RUNTIME_ENV.API_URL;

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
