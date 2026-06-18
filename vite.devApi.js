import { loadEnv } from 'vite'
import generateHandler from './api/generate.js'

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString()
        resolve(raw ? JSON.parse(raw) : {})
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function createResAdapter(res) {
  return {
    status(code) {
      res.statusCode = code
      return {
        json(data) {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        },
      }
    },
  }
}

export function devApiPlugin(mode) {
  const env = loadEnv(mode, process.cwd(), '')
  Object.assign(process.env, env)

  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0]
        if (path !== '/api/generate') {
          next()
          return
        }

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          req.body = await readBody(req)
          await generateHandler(req, createResAdapter(res))
        } catch (error) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: error.message }))
        }
      })
    },
  }
}
