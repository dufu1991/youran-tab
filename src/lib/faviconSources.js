export const remoteIconSources = {
  google: {
    name: 'Google',
    getUrl: (host) => `https://www.google.com/s2/favicons?domain=${host}&sz=128`,
  },
  extractor: {
    name: 'Extractor',
    getUrl: (host) => `https://www.faviconextractor.com/favicon/${host}`,
  },
  horse: {
    name: 'icon.horse',
    getUrl: (host) => `https://icon.horse/icon/${host}`,
  },
  faviconIm: {
    name: 'Favicon.im',
    getUrl: (host) => `https://a.favicon.im/${encodeURIComponent(host)}?larger=true&throw-error-on-404=true`,
  },
  favicondl: {
    name: 'favicondl',
    getUrl: (host) => `https://favicondl.com/api/extract?url=${encodeURIComponent(host)}`,
  },
}
