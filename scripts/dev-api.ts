import { loadEnv, type Plugin } from 'vite'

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
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const handler = await server.ssrLoadModule(`/api/${route}.ts`)
          const response: Response = await handler.default.fetch(
            new Request(`http://localhost${req.url}`, {
              method: req.method,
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