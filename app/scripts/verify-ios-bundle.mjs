// Fails the iOS build if the bundle copied into the native app still uses
// the GitHub Pages base path (/fitDad/). That happens when `npm run build`
// (web) runs instead of `npm run build:ios` before `cap sync` — the app then
// can't find its own JavaScript and opens to a white screen (1.2.1 (6)).
import { readFileSync } from 'node:fs'

const file = 'ios/App/App/public/index.html'
const html = readFileSync(file, 'utf8')
// Only real asset references count — comments may mention the path.
if (/(?:src|href)="\/fitDad\//.test(html)) {
  console.error(`\n✖ ${file} references /fitDad/ — this is the WEB build, not the iOS build.`)
  console.error('  Run `npm run sync:ios` (or `npm run ios`) instead of `npm run build` + `cap sync`.\n')
  process.exit(1)
}
console.log('✔ iOS bundle uses native paths')
