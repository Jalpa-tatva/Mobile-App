import i18n from 'i18n-js';

/**
 * Translates text using the configured i18n instance.
 *
 * @param key The i18n key.
 * @param options Optional interpolation / configuration options.
 */
export function translate(
  key: string,
  options?: Record<string, unknown>,
) {
  return key ? i18n.t(key, options) : null;
}
