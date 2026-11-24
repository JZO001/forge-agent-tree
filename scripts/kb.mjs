// The knowledge-base skills' Node entry (plan 20 §2.3): `node scripts/kb.mjs check prompt|report|machine <project>`.
// Plain JavaScript, so that an old Node can still say what it lacks. The pure code under hooks/kb/ imports its
// neighbours without an extension, as the mod does; Node needs one, so a resolve hook adds `.ts` where a relative
// import is not found. Nothing here reaches the network; the only file it writes is the report under AI/.kb/.
import * as module from 'node:module'

if (typeof module.registerHooks !== 'function' || !process.features?.typescript) {
  console.log(`The knowledge-base script needs Node 22.18 or newer, which runs TypeScript directly; this is Node ${process.versions.node}.`)
  process.exit(3)
}

module.registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context)
    } catch (err) {
      if (/^\.\.?\//.test(specifier) && !/\.[cm]?[jt]sx?$/.test(specifier)) return nextResolve(specifier + '.ts', context)
      throw err
    }
  },
})

const { main } = await import('./cli.ts')
process.exitCode = await main(process.argv.slice(2))
