import { loadEnv, type Plugin } from 'vite'

const MAX_DEV_BODY_BYTES = 64 * 1024

// Serves api/*.ts during `npm run dev`, so local work doesn't need the Vercel CLI.
export function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      // Server process only. The browser still sees nothing without a VITE_ prefix.
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''))

      server.middlewares.use(async (req, res, next) => {
        const route = /^\/api\/(gifts|debate)(\?|$)/.exec(req.url ?? '')?.[1]
        if (!route) return next()
        try {
          const chunks: Buffer[] = []
          let bytes = 0
          for await (const chunk of req) {
            const buf = chunk as Buffer
            bytes += buf.length
            if (bytes > MAX_DEV_BODY_BYTES) {
              res.statusCode = 413
              res.setHeader('content-type', 'application/json')
              res.end(
                JSON.stringify({
                  error: {
                    code: 'TOO_LARGE',
                    message: 'That request is too large.',
                    retryable: false,
                  },
                }),
              )
              return
            }
            chunks.push(buf)
          }
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const handler = await server.ssrLoadModule(`/api/${route}.ts`)
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value)
          }
          const response: Response = await handler.default.fetch(
            new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers,
              body: hasBody ? Buffer.concat(chunks).toString('utf8') : undefined,
            }),
          )
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
