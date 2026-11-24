// The knowledge-base tools' Node host (plan 20 §2.2): a project's files, read and listed through node:fs. Every
// decision is in the pure code under hooks/kb/; this file only reads.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Entry, Host } from '../hooks/kb/files.ts'

export function nodeHost(root: string): Host {
  return {
    read: async path => {
      try {
        return readFileSync(join(root, path), 'utf8')
      } catch {
        return undefined
      }
    },
    list: async dir =>
      readdirSync(join(root, dir), { withFileTypes: true }).map((e): Entry => ({
        name: e.name,
        kind: e.isSymbolicLink() ? 'other' : e.isDirectory() ? 'dir' : e.isFile() ? 'file' : 'other',
      })),
  }
}
