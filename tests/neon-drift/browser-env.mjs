import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Preserve the QA defaults, with the same tools under the mapped workspace.
const mappedModule=fileURLToPath(new URL('../../../../tools/node_modules/playwright-core/index.mjs',import.meta.url));
export const {chromium}=await import(process.env.NEON_PLAYWRIGHT_MODULE||(existsSync('/workspace/stteak8/tools/node_modules/playwright-core/index.mjs')?'/workspace/stteak8/tools/node_modules/playwright-core/index.mjs':mappedModule));
export const browserExecutable=process.env.NEON_BROWSER_BIN||(existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':'/opt/meta-chromium/chrome');
