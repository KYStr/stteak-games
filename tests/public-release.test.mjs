import test from 'node:test'; // 使用 Node 內建測試器，不安裝新測試套件。
import assert from 'node:assert/strict'; // 對公開身分及隱私邊界使用嚴格斷言。
import {readdir,readFile} from 'node:fs/promises'; // 僅讀取新公開候選，不寫入任何原始來源。
import {createHash} from 'node:crypto'; // 以 SHA256 檢查每款 runtime 的實際位元身分。
const root=new URL('../',import.meta.url),status=JSON.parse(await readFile(new URL('release-status.json',root),'utf8')); // 不讀私人驗收報告或雲端帳號。
const digest=bytes=>createHash('sha256').update(bytes).digest('hex'); // 雜湊不替代功能測試，只用於身分核對。
async function identity(directory){const files=[];async function walk(relative=''){for(const entry of await readdir(new URL(relative,directory),{withFileTypes:true})){const name=relative+entry.name;assert.notEqual(entry.name,'evidence');assert.ok(!entry.isSymbolicLink());if(entry.isDirectory())await walk(name+'/');else if(entry.isFile()){const bytes=await readFile(new URL(name,directory));files.push({path:name,bytes:bytes.length,sha256:digest(bytes)});}}}await walk();files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);return{hash:digest(JSON.stringify(files)),files};} // 掃描 runtime 閉包，同時拒絕 evidence 與符號連結。
test('公開中繼資料如實標示八款尚未完成整體驗收',()=>{assert.deepEqual(status.overallGameQualityAcceptance,{passed:0,total:8});assert.equal(status.games.length,8);for(const game of status.games){assert.equal(game.stage,'development');assert.equal(game.independentlyAccepted,false);}}); // 開源、編譯與單元測試不得冒充品質通過。
for(const game of status.games)test(game.game+' 的公開 runtime hash 與對應基準差異一致',async()=>{const actual=await identity(new URL('public/games/'+game.game+'/',root));assert.equal(actual.hash,game.runtimeHash);assert.equal(actual.files.length,game.runtimeFiles);assert.equal(game.baselineByteIdentical,game.runtimeHash===game.baselineRuntimeHash);}); // 對八款分別核對，不讓一款結果代表全部。
test('Aether 公開 source 使用全新 development 身分',async()=>{const{BUILD}=await import('../games/aetherwake/src/version.js');assert.equal(BUILD.id,'aetherwake-open-source-20261027');assert.equal(BUILD.stage,'development');const text=await readFile(new URL('public/games/aetherwake/game.js',root),'utf8');assert.ok(text.includes(BUILD.id));}); // 不沿用 frozen 0008 的候選標籤。
test('Orbit 公開檔案保留顯著變更標示與獨立 distribution hash',async()=>{
 const text=await readFile(new URL('public/games/orbit-fall/vendor/rapier.mjs',root),'utf8');
 const notice=await readFile(new URL('games/orbit-fall/rapier-distribution-notice.txt',root),'utf8');
 assert.ok(text.startsWith(notice));
 assert.match(notice,/^\/\*!\s+\* MODIFIED FILE/);
 assert.ok(notice.includes('compat-0.19.0-init-object-1'));
 assert.ok(notice.includes('rbTranslationInto/rbLinvelInto'));
 const manifest=JSON.parse(await readFile(new URL('assets/games/orbit-fall/vendor-sources/manifest.json',root),'utf8'));
 const patches=JSON.parse(await readFile(new URL('assets/games/orbit-fall/vendor-sources/allocation-patches.json',root),'utf8'));
 assert.equal(patches.rapier.inputSha256,manifest.patchedRuntimeSha256);
 assert.equal(digest(text.slice(notice.length)),patches.rapier.outputSha256);
 assert.equal(digest(text),manifest.publicDistributionSha256);
 assert.equal(manifest.publicDistributionSha256,patches.rapierPublicDistributionSha256);
 assert.notEqual(manifest.publicDistributionSha256,manifest.patchedRuntimeSha256);
});
test('launcher 無帳號 UI、外部字型請求或虛構通過分數',async()=>{const html=await readFile(new URL('launcher/index.html',root),'utf8'),css=await readFile(new URL('launcher/style.css',root),'utf8');assert.ok(html.includes('0/8'));assert.equal((html.match(/href="\.\/games\//g)||[]).length,8);assert.doesNotMatch(html+css,/(?:src|href)=["']https?:|fonts\.googleapis|type=["']password/);}); // 靜態檢查不冒充瀏覽器可用性或視覺驗收。
test('Signal 音訊配方保留可攜瀏覽器選擇且未冒稱重建成功',async()=>{const text=await readFile(new URL('assets/games/signal-zero/recipes/export-audio.mjs',root),'utf8');assert.ok(text.includes('STTEAK_CHROMIUM_PATH'));assert.doesNotMatch(text,/channel\s*:\s*['"]msedge/);assert.ok(status.checks.assetRebuild.audioRecipes.includes('blocked'));}); // 這只是配方及報告契約檢查，不是受阻瀏覽器的實際音訊重建。
