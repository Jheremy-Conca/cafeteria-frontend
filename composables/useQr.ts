import QRCode from 'qrcode';

export function urlMesa(token: string) {
  const { public: cfg } = useRuntimeConfig();
  return `${cfg.siteUrl.replace(/\/$/, '')}/m/${token}`;
}

export function qrSvg(token: string): Promise<string> {
  return QRCode.toString(urlMesa(token), { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
}
