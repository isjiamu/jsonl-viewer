import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

/** Clean raw text into a usable title, returns empty string if unusable */
function cleanTitle(raw: string): string {
  let text = raw
  // Strip User:/Assistant: prefixes
  text = text.replace(/^User:\s*/i, '').trim()
  // Remove all XML-like tags and their content (e.g. <current_note>...</current_note>)
  text = text.replace(/<[^>]+>[^<]*<\/[^>]+>/g, '').trim()
  // Remove remaining tags
  text = text.replace(/<[^>]+>/g, '').trim()
  // Strip known prefixes
  text = text.replace(/^(User|Assistant|A):\s*/i, '').trim()
  text = text.replace(/^Caveat:\s*/i, '').trim()
  text = text.replace(/^Base directory for this skill:\s*\S+/i, '').trim()
  // Strip markdown headers (often from skill instructions)
  text = text.replace(/^#+\s*/, '').trim()

  // Skip meta content
  const skipPatterns = ['user exits', 'warmup', 'the messages below were generated']
  const isSkippable = text.startsWith('<') || skipPatterns.some(p => text.toLowerCase().startsWith(p))
  if (!text || text.length < 2 || isSkippable) return ''

  const firstLine = text.split('\n')[0].trim()
  return firstLine.length >= 2 ? firstLine.slice(0, 100) : ''
}

/**
 * Extract a human-readable title from a Claude Code JSONL file
 * by finding the first user message with text content.
 */
function extractTitleFromJSONL(filePath: string): string {
  const fallback = path.basename(filePath, '.jsonl')
  try {
    // Read up to 256KB to find first user message (some files have large snapshots at the start)
    const fd = fs.openSync(filePath, 'r')
    const buf = Buffer.alloc(256 * 1024)
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0)
    fs.closeSync(fd)
    const chunk = buf.toString('utf-8', 0, bytesRead)
    const lines = chunk.split('\n')

    for (const line of lines) {
      if (!line.trim()) continue
      let obj: any
      try { obj = JSON.parse(line) } catch { continue }

      // Skip non-message lines, meta messages, and non-user messages
      if (!obj.message) continue
      if (obj.isMeta) continue
      if (obj.message.role !== 'user') continue

      const content = obj.message.content
      let text = ''

      if (typeof content === 'string') {
        text = content
      } else if (Array.isArray(content)) {
        // Find first text block in the content array
        for (const block of content) {
          if (block.type === 'text' && block.text) {
            text = block.text
            break
          }
        }
      }

      const cleaned = cleanTitle(text)
      if (cleaned) return cleaned
      // If this user message yielded nothing useful, try the next one
    }
  } catch { /* fall through */ }
  return fallback
}

function claudeSessionsPlugin() {
  const claudeDir = path.join(os.homedir(), '.claude', 'projects')

  return {
    name: 'claude-sessions-api',
    configureServer(server: any) {
      server.middlewares.use('/api/sessions', async (_req: any, res: any) => {
        try {
          const projects: any[] = []
          if (!fs.existsSync(claudeDir)) {
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify([]))
            return
          }
          const dirs = fs.readdirSync(claudeDir).filter(d =>
            fs.statSync(path.join(claudeDir, d)).isDirectory()
          )

          for (const dir of dirs) {
            const dirPath = path.join(claudeDir, dir)
            const indexPath = path.join(dirPath, 'sessions-index.json')
            const sessions: any[] = []

            if (fs.existsSync(indexPath)) {
              try {
                const idx = JSON.parse(fs.readFileSync(indexPath, 'utf-8'))
                if (idx.entries) {
                  for (const entry of idx.entries) {
                    // Skip entries whose files no longer exist
                    if (entry.fullPath && !fs.existsSync(entry.fullPath)) continue
                    const rawTitle = entry.summary || entry.firstPrompt?.split('\n')[0]?.slice(0, 100) || ''
                    let title = cleanTitle(rawTitle)
                    // If no title from index, try to extract from the JSONL file itself
                    if (!title && entry.fullPath && fs.existsSync(entry.fullPath)) {
                      title = extractTitleFromJSONL(entry.fullPath)
                    }
                    sessions.push({
                      sessionId: entry.sessionId,
                      fullPath: entry.fullPath,
                      title: title || entry.sessionId,
                      messageCount: entry.messageCount || 0,
                      created: entry.created || '',
                      modified: entry.modified || '',
                      projectPath: entry.projectPath || '',
                    })
                  }
                }
              } catch { /* skip corrupted index */ }
            }

            // Also scan for JSONL files not in the index
            const indexedPaths = new Set(sessions.map(s => s.fullPath))
            const jsonlFiles = fs.readdirSync(dirPath).filter(f => f.endsWith('.jsonl'))
            for (const f of jsonlFiles) {
              const fp = path.join(dirPath, f)
              if (indexedPaths.has(fp)) continue
              try {
                const stat = fs.statSync(fp)
                const title = extractTitleFromJSONL(fp)
                sessions.push({
                  sessionId: f.replace('.jsonl', ''),
                  fullPath: fp,
                  title,
                  messageCount: 0,
                  created: stat.birthtime.toISOString(),
                  modified: stat.mtime.toISOString(),
                  projectPath: '',
                })
              } catch { /* skip */ }
            }

            if (sessions.length > 0) {
              // Derive a readable project name from dir name
              const projectName = dir
                .replace(/^-Users-[^-]+-/, '')
                .replace(/-/g, '/')
                .replace(/^\/+/, '')
                .replace(/\/+/g, '/')
                .replace(/\/+$/, '') || 'home'

              projects.push({ projectName, dirName: dir, sessions })
            }
          }

          // Sort projects by name, sessions by modified desc
          projects.sort((a, b) => a.projectName.localeCompare(b.projectName))
          for (const p of projects) {
            p.sessions.sort((a: any, b: any) =>
              (b.modified || '').localeCompare(a.modified || '')
            )
          }

          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(projects))
        } catch (e: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: e.message }))
        }
      })

      server.middlewares.use('/api/session-content', async (req: any, res: any) => {
        try {
          const url = new URL(req.url, 'http://localhost')
          const filePath = url.searchParams.get('path')
          if (!filePath || !filePath.endsWith('.jsonl')) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Invalid path' }))
            return
          }
          // Security: only allow files under ~/.claude/
          if (!filePath.startsWith(path.join(os.homedir(), '.claude'))) {
            res.writeHead(403, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Access denied' }))
            return
          }
          if (!fs.existsSync(filePath)) {
            res.writeHead(404, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'File not found' }))
            return
          }
          const content = fs.readFileSync(filePath, 'utf-8')
          res.writeHead(200, { 'Content-Type': 'text/plain' })
          res.end(content)
        } catch (e: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: e.message }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tsconfigPaths(), claudeSessionsPlugin()],
})
