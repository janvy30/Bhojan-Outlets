import Config from 'react-native-config';

export const RUNTIME_ENV = {
  API_BASE_URL: Config.API_BASE_URL,
  API_URL: Config.API_BASE_URL,

  SEED_ADMIN_EMAIL: Config.SEED_ADMIN_EMAIL,
  SEED_ADMIN_USERNAME: Config.SEED_ADMIN_USERNAME,
  SEED_ADMIN_PHONE: Config.SEED_ADMIN_PHONE,
} as const;