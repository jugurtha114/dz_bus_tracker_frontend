const isDev = __DEV__;

export const logger = {
  log: (...args: unknown[]) => isDev && console.log('[LOG]', ...args),
  info: (...args: unknown[]) => isDev && console.info('[INFO]', ...args),
  warn: (...args: unknown[]) => isDev && console.warn('[WARN]', ...args),
  error: (...args: unknown[]) => console.error('[ERROR]', ...args),
  ws: (...args: unknown[]) => isDev && console.log('[WS]', ...args),
};
