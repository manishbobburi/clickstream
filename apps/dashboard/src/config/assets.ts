const ASSETS_BASE_URL = (
  import.meta.env.VITE_ASSETS_URL ?? 'https://assets.clickstream.manishb.in'
).replace(/\/+$/, '');

export function getAssetUrl(objectKey?: string | null): string | undefined {
  if (!objectKey) {
    return undefined;
  }

  return `${ASSETS_BASE_URL}/${objectKey.replace(/^\/+/, '')}`;
}

export const ASSETS = {
  logo: {
    light: `${ASSETS_BASE_URL}/assets/clickstream_logo_light_mode.svg`,
    dark: `${ASSETS_BASE_URL}/assets/clickstream_logo_dark_mode.svg`,
  },
};
