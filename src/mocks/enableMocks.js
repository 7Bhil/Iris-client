export async function startMocks() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') {
    return false
  }
  if (import.meta.env.PROD) {
    return false
  }
  const { worker } = await import('./browser.js')
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  })
  return true
}
