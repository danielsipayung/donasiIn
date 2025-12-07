export function getLogoPath() {
  try {
    const isDev = !!import.meta.env && !!import.meta.env.DEV;
    return isDev ? `/logo.svg?ts=${Date.now()}` : '/logo.svg';
  } catch (e) {
    return '/logo.svg';
  }
}
