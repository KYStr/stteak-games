function wt(i,e){i=Math.abs(i),e=Math.abs(e);let t=Math.max(i,e);return t?t===1/0?1/0:(i/=t,e/=t,Math.sqrt(i*i+e*e)*t):0}function Hc(i,e,t){i=Math.abs(i),e=Math.abs(e),t=Math.abs(t);let n=Math.max(i,e,t);if(!n)return 0;if(n===1/0)return 1/0;i/=n,e/=n,t/=n;let s=i*i,r=e*e,a=s+r,o=a-s-r;return Math.sqrt(a+(t*t-o))*n}var $m=(i,e,t)=>({x:i,y:e,z:t}),ji=(i,e)=>i.find(t=>t.id===`island-${e}`),zr=(i,e=26)=>$m(i.x,i.y+e,i.z),zs=(i,e)=>{let t=Math.hypot(e.x-i.x,e.z-i.z)||1;return{x:(e.x-i.x)/t,z:(e.z-i.z)/t}},Vc=i=>Math.round(i.slice(1).reduce((e,t,n)=>e+Math.hypot(t.x-i[n].x,t.y-i[n].y,t.z-i[n].z),0)),Ym=[{mission:1,from:"camp",to:"reed",type:"survey",title:"\u6821\u6E96\u8606\u5149\u98A8\u6A19",roles:["\u8D77\u98A8\u57FA\u6E96","\u4E0A\u5347\u5256\u9762","\u9AD8\u5C64\u98A8\u901F","\u71B1\u6D41\u51FA\u6D41","\u5074\u98A8\u88DC\u511F","\u4F4E\u5C64\u56DE\u6D41","\u5B9A\u5411\u5FA9\u6838","\u6821\u6E96\u4EA4\u4ED8"],safe:[[-60,32,-150],[-280,55,-300],[-520,82,-360],[-690,72,-510],[-680,44,-700],[-530,40,-875],[-350,38,-885],[-308,34,-712]],shortcut:[[60,30,-125],[20,60,-260],[-70,86,-375],[-150,58,-490],[-265,42,-580],[-390,52,-650],[-410,34,-760],[-308,34,-712]],decisions:["\u5728\u4F4E\u5C64\u5148\u5C0D\u9F4A\u98A8\u5411\u518D\u8D77\u901F","\u85C9\u71B1\u6D41\u53D6\u5F97\u9AD8\u8655\u6A23\u672C\u800C\u975E\u76F4\u63A5\u8D8A\u5CF6","\u7A7F\u904E\u5074\u98A8\u5F8C\u4FEE\u6B63\u822A\u5411\u518D\u904E\u9580","\u964D\u56DE\u4EA4\u4ED8\u9AD8\u5EA6\uFF0C\u4FDD\u7559\u843D\u5730\u80FD\u91CF"],descriptions:{safe:"\u6CBF\u5916\u5074\u5BEC\u98A8\u5ECA\u53D6\u5F97\u516B\u4EFD\u98A8\u5C64\u6A23\u672C\uFF1B\u88DC\u80FD\u71B1\u6D41\u591A\u3001\u6025\u964D\u5C11\uFF0C\u8DEF\u7A0B\u8F03\u9577\u3002",shortcut:"\u6CBF\u4E2D\u592E\u7A84\u98A8\u5ECA\u53D6\u5F97\u76F8\u540C\u516B\u4EFD\u6A23\u672C\uFF1B\u8F03\u77ED\u4F46\u9AD8\u4F4E\u8F49\u63DB\u3001\u822A\u5411\u53CA\u80FD\u91CF\u8981\u6C42\u8F03\u9AD8\u3002"}},{mission:2,from:"reed",to:"storm",type:"carry",title:"\u904B\u9001\u5B9A\u5411\u661F\u5100",roles:["\u661F\u5100\u63A5\u8F09","\u7B2C\u4E00\u6BB5\u5B9A\u5411","\u65B7\u6A4B\u8F49\u904B","\u9AD8\u5C64\u907F\u96F7","\u5E73\u7A69\u51FA\u6D41","\u7B2C\u4E8C\u6BB5\u5B9A\u5411","\u964D\u843D\u524D\u5FA9\u6838","\u661F\u5100\u4EA4\u4ED8"],safe:[[-170,40,-870],[70,50,-1080],[300,58,-1260],[510,72,-1410],[755,64,-1290],[1e3,58,-1100],[1120,48,-930],[1008,54,-792]],shortcut:[[-155,42,-700],[10,70,-660],[190,90,-660],[390,94,-610],[580,72,-680],[775,62,-730],[935,54,-875],[1008,54,-792]],decisions:["\u8D77\u822A\u5F8C\u5148\u7A69\u4F4F\u9AD8\u5EA6\u518D\u904B\u9001","\u9078\u65B7\u6A4B\u5916\u7DE3\u6216\u96F7\u5FC3\u4E0A\u5C64","\u9810\u7559\u8F49\u5F4E\u8DDD\u96E2\uFF0C\u907F\u514D\u6025\u964D\u5F8C\u624D\u627E\u4EA4\u4ED8\u9580","\u5E36\u8457\u9918\u80FD\u8207\u6B63\u78BA\u822A\u5411\u62B5\u9054\u5929\u6587\u53F0"],descriptions:{safe:"\u7E5E\u65B7\u6A4B\u5916\u7DE3\u904B\u9001\u516B\u6BB5\u5B9A\u5411\u7D00\u9304\uFF1B\u8F49\u5F4E\u8F03\u5BEC\u3001\u7A69\u5B9A\u5EA6\u9580\u6ABB\u8F03\u5BEC\u9B06\u3002",shortcut:"\u5F9E\u96F7\u810A\u9AD8\u5C64\u904B\u9001\u540C\u4E00\u661F\u5100\uFF1B\u8DEF\u77ED\uFF0C\u4F46\u5FC5\u9808\u63D0\u65E9\u722C\u5347\u4E26\u5E73\u7A69\u7A7F\u904E\u7A84\u98A8\u9580\u3002"}},{mission:3,from:"storm",to:"dawn",type:"observe",title:"\u91CD\u5EFA\u6B78\u661F\u65B9\u4F4D",roles:["\u5317\u65B9\u57FA\u7DDA","\u7B2C\u4E00\u689D\u8996\u7DDA","\u9727\u908A\u8FA8\u5411","\u66F8\u5EAB\u65B9\u4F4D","\u7B2C\u4E8C\u689D\u8996\u7DDA","\u4EA4\u6703\u9EDE\u9A57\u8B49","\u6B78\u661F\u822A\u5411","\u661F\u5716\u4EA4\u4ED8"],safe:[[1130,60,-600],[1220,72,-350],[1080,52,-90],[930,44,90],[850,58,260],[690,46,470],[440,36,650],[272,30,728]],shortcut:[[860,60,-650],[720,82,-440],[660,66,-210],[560,50,25],[455,68,220],[325,48,425],[180,34,600],[272,30,728]],decisions:["\u5F9E\u5169\u500B\u4E0D\u540C\u65B9\u4F4D\u8FA8\u8A8D\u540C\u4E00\u7247\u822A\u57DF","\u5728\u4F4E\u5C64\u7BC0\u80FD\u8207\u9AD8\u5C64\u8996\u91CE\u9593\u53D6\u6368","\u5148\u5C0D\u9F4A\u53EF\u898B\u7684\u5BE6\u9AD4\u822A\u6A19\uFF0C\u518D\u9032\u5165\u9727\u5E36","\u4F9D\u4EA4\u6703\u65B9\u4F4D\u5B8C\u6210\u5357\u5411\u8FD4\u7A0B"],descriptions:{safe:"\u6CBF\u66F8\u5EAB\u5916\u7DE3\u53D6\u5F97\u516B\u500B\u65B9\u4F4D\u7BC0\u9EDE\uFF1B\u822A\u6A19\u6E05\u695A\u3001\u88DC\u80FD\u8F03\u5145\u8DB3\uFF0C\u4F46\u8DDD\u96E2\u8F03\u9577\u3002",shortcut:"\u5F9E\u4E2D\u592E\u9727\u5ECA\u53D6\u5F97\u540C\u7FA9\u65B9\u4F4D\u7BC0\u9EDE\uFF1B\u8F03\u77ED\u4F46\u5FC5\u9808\u66F4\u6E96\u78BA\u5C0D\u9F4A\u822A\u5411\u4E26\u63A7\u5236\u9AD8\u5EA6\u3002"}}];function Zm(i,e,t){let n=t==="safe";return i===1?{...[0,2,4].includes(e)?{minSpeed:n?10:13}:{},...[2,5].includes(e)?{minEnergy:n?30:45}:{},...e===6?{maxVerticalSpeed:n?4:3}:{}}:i===2?{maxVerticalSpeed:n?3.5:2.7,...[3,6,7].includes(e)?{minEnergy:n?25:40}:{}}:{...[1,3,5,6].includes(e)?{maxVerticalSpeed:n?3.5:2.8}:{},...e===4?{minEnergy:n?25:40}:{}}}function Ku(i){return[i.minSpeed?`\u901F\u5EA6\u81F3\u5C11 ${i.minSpeed} m/s`:"",i.minEnergy?`\u5E06\u80FD\u91CF\u81F3\u5C11 ${i.minEnergy}%`:"",i.maxVerticalSpeed?`\u5782\u76F4\u901F\u5EA6\u4E0D\u8D85\u904E ${i.maxVerticalSpeed} m/s`:"",i.heading?"\u6CBF\u98A8\u5ECA\u65B9\u5411\u5C0D\u9F4A\u5165\u9580":"\u7A7F\u904E\u7ACB\u9AD4\u6A19\u8A18"].filter(Boolean).join("\uFF1B")}function ju(i){let e=[];for(let s of Ym)for(let r of["safe","shortcut"]){let a=ji(i,s.from),o=ji(i,s.to),l=zr(a),c=[];s[r].forEach(([u,f,d],p)=>{let y={id:`sample-main-${s.mission}-${p+1}`,name:s.roles[p],type:s.type,x:u,y:f,z:d,radius:15,...Zm(s.mission,p,r)};(s.mission===1&&[4,6].includes(p)||s.mission===2&&[1,3,5,6].includes(p)||s.mission===3&&p!==0&&p!==7)&&(y.heading={...zs(c[p-1]||l,y),minDot:r==="safe"?.65:.82}),y.instruction=`${y.name}\uFF1A${Ku(y)}\u3002${p===7?"\u53D6\u5F97\u5F8C\u5728\u5CF6\u4E2D\u592E\u843D\u5730\u6309 E \u4EA4\u4ED8\u3002":"\u53D6\u6A23\u4E0D\u9700\u7B49\u5F85\uFF0C\u5B8C\u6210\u5F8C\u7ACB\u5373\u98DB\u5F80\u4E0B\u4E00\u7BC0\u9EDE\u3002"}`,c.push(y)});let h=[l,...c,zr(o)];e.push({id:`route-${s.mission}-${r}`,mission:s.mission,style:r,from:a.id,to:o.id,name:`\u7B2C ${s.mission} \u822A\u7DDA \xB7 ${r==="safe"?"\u5B89\u5168\u98A8\u9053":"\u7A7F\u96F2\u6377\u5F91"}`,title:s.title,theme:s.type,description:s.descriptions[r],samples:c,waypoints:h,distanceMeters:Vc(h),decisions:s.decisions,designBudgetMinutes:[2.3,3.5]})}let t=ji(i,"dawn"),n=ji(i,"camp");for(let s of["safe","shortcut"]){let r=zr(t),a=zr(n),o=Array.from({length:6},(c,h)=>{let u=(h+1)/7;return{id:`sample-return-${h+1}`,name:`\u8FD4\u822A\u822A\u6A19 ${h+1}/6`,type:"return",x:r.x+(a.x-r.x)*u,y:r.y+(a.y-r.y)*u,z:r.z+(a.z-r.z)*u,radius:15,instruction:`\u8FD4\u822A\u822A\u6A19 ${h+1}/6\uFF1A\u6CBF\u98A8\u5ECA\u4E2D\u5FC3\u901A\u904E\uFF1B\u5B8C\u6210\u5F8C\u5728\u71DF\u5730\u4E2D\u592E\u843D\u5730\u6309 E\u3002`}}),l=[r,...o,a];e.push({id:`route-4-${s}`,mission:4,style:s,from:t.id,to:n.id,name:`\u8FD4\u822A \xB7 ${s==="safe"?"\u5B89\u5168\u98A8\u9053":"\u7A7F\u96F2\u6377\u5F91"}`,title:"\u5E36\u661F\u5716\u56DE\u5BB6",theme:"return",samples:o,waypoints:l,description:s==="safe"?"\u6CBF\u5BEC\u5EE3\u3001\u88DC\u80FD\u5145\u8DB3\u7684\u6B78\u822A\u98A8\u5ECA\uFF0C\u8FD4\u56DE\u71DF\u5730\u4E2D\u592E\u843D\u5730\u6309 E \u7D50\u7B97\u3002":"\u6CBF\u8F03\u5FEB\u7684\u7A84\u98A8\u5ECA\u8FD4\u822A\uFF1B\u9810\u7559\u964D\u843D\u80FD\u91CF\uFF0C\u56DE\u71DF\u5730\u4E2D\u592E\u6309 E \u7D50\u7B97\u3002",distanceMeters:Vc(l),decisions:["\u9078\u5BEC\u98A8\u5ECA\u7A69\u5B9A\u8FD4\u822A\uFF0C\u6216\u7A84\u98A8\u5ECA\u5FEB\u901F\u8FD4\u822A","\u63D0\u65E9\u4E0B\u964D\uFF0C\u907F\u514D\u8D8A\u904E\u71DF\u5730\u5F8C\u56DE\u982D"],designBudgetMinutes:[.8,1.3]})}return e}function Qu(i,e,t,n={}){let s=Math.min(e.y,t.y)-26;return{id:i,type:"tailwind",name:n.name||"\u5206\u5C64\u822A\u9053",start:{...e},end:{...t},x:(e.x+t.x)/2,y:s,z:(e.z+t.z)/2,radius:26,height:Math.abs(t.y-e.y)+58,ceiling:t.y+1,strength:2.4,charge:4.8,liftCap:6,direction:{...zs(e,t),y:0},...n}}function ed(i,e,t={}){return{id:i,type:"thermal",name:"\u822A\u6BB5\u88DC\u7D66\u71B1\u6D41",x:e.x,y:e.y-35,z:e.z,radius:24,height:70,ceiling:e.y+2,strength:7.5,charge:8,direction:{x:0,y:1,z:0},...t}}function td(i,e,t,n={}){let s=zs(e,t);return{id:i,type:"crosswind",name:"\u53EF\u8B80\u7684\u8108\u52D5\u5074\u6D41",x:(e.x+t.x)/2,y:Math.min(e.y,t.y)-24,z:(e.z+t.z)/2,radius:64,height:Math.abs(t.y-e.y)+64,strength:4.5,period:8,direction:{x:-s.z,y:0,z:s.x},...n}}function nd(i){let e=[];for(let t of i)for(let n=1;n<t.waypoints.length;n++){let s=t.waypoints[n-1],r=t.waypoints[n];if(Math.hypot(r.x-s.x,r.z-s.z)<.1)continue;let a=t.style==="safe",o={routeId:t.id,mission:t.mission,sample:n-1,style:t.style};e.push(Qu(`wind-${t.id}-${n}`,s,r,{...o,radius:a?26:17,strength:a?2.8:4,charge:a?5.2:3.9,liftCap:a?6:7})),(r.y-s.y>=10||a&&n%3===1)&&e.push(ed(`wind-${t.id}-thermal-${n}`,r,{...o,radius:a?26:21,charge:a?8:6.5})),(t.mission===1&&n===5||t.mission===2&&[4,7].includes(n))&&e.push(td(`wind-${t.id}-side-${n}`,s,r,{...o,strength:a?3.3:5.2,radius:a?50:60}))}return e}var Jm={lee:[0,.32,.74,1,.95,.62,.28,.08,0],rim:[0,-.36,-.78,-1,-.82,-.5,-.18,-.06,0],shear:[0,.58,.95,.48,-.32,-.82,-.6,-.2,0],ridge:[0,.5,.95,.9,.5,0,-.32,-.18,0],descent:[0,-.3,-.72,-.9,-.55,0,.24,.1,0]},Gc=[.06,.16,.29,.43,.57,.71,.84,.94,1],Km={sweep:[28,36,42,46,43,36,30,26,24],high:[32,50,72,85,76,60,42,30,24],rising:[25,43,68,86,90,76,54,34,24],shelves:[29,47,48,73,74,51,50,32,24],descending:[38,65,82,72,55,39,30,25,24],low:[25,29,32,34,31,28,27,25,24]},jm=[[["camp","bridge","\u5C55\u5E06\u52A0\u901F","\u8B80\u53D6\u9806\u98A8\u9032\u5165\u9EDE\uFF0C\u5148\u5C0D\u6E96\u518D\u52A0\u901F\uFF1B\u5728\u65B7\u6A4B\u4EA4\u4ED8\u8D77\u901F\u7D00\u9304\u3002","lee","sweep",.3,"accelerate"],["bridge","dawn","\u9577\u5F4E\u4FDD\u901F","\u6CBF\u5916\u5F4E\u6301\u7E8C\u4FEE\u6B63\u822A\u5411\uFF1B\u6BD4\u8F03\u5207\u5167\u7DDA\u8207\u4FDD\u7559\u98A8\u5E36\u901F\u5EA6\u3002","shear","low",.25,"corner"],["dawn","storm","\u9AD8\u5C64\u885D\u7DDA","\u5148\u722C\u5347\u518D\u63A5\u9AD8\u901F\u98A8\u5C64\uFF0C\u52FF\u70BA\u6436\u901F\u5EA6\u932F\u904E\u71B1\u6D41\u51FA\u53E3\u3002","ridge","high",.28,"climb-fast"],["storm","camp","\u5E36\u901F\u8FD4\u822A","\u5728\u9577\u4E0B\u964D\u6BB5\u4FDD\u901F\uFF0C\u672B\u9580\u524D\u63D0\u65E9\u6E1B\u901F\uFF0C\u56DE\u71DF\u5730\u4EA4\u4ED8\u3002","descent","descending",.25,"finish"]],[["reed","archive","\u8B80\u53D6\u84C4\u98A8\u9EDE","\u4EA4\u66FF\u7D93\u904E\u88DC\u80FD\u6BB5\u8207\u4F4E\u4F9B\u80FD\u6BB5\uFF1B\u5230\u66F8\u5EAB\u6642\u4FDD\u6709\u5145\u8DB3\u9918\u80FD\u3002","lee","shelves",.4,"harvest"],["archive","bridge","\u6709\u9650\u80FD\u91CF\u8D8A\u810A","\u7528\u524D\u534A\u6BB5\u84C4\u80FD\u7A7F\u904E\u9AD8\u5C64\u5F31\u98A8\uFF0C\u907F\u514D\u6025\u8F49\u9020\u6210\u984D\u5916\u6D88\u8017\u3002","shear","high",.4,"budget"],["bridge","reed","\u9918\u80FD\u56DE\u6536","\u5E36\u8457\u5269\u9918\u80FD\u91CF\u6CBF\u80CC\u98A8\u5074\u964D\u8FD4\u8606\u5149\u5EAD\uFF1B\u4E0D\u4EE5\u5931\u901F\u88DC\u6EFF\u80FD\u91CF\u3002","rim","descending",.42,"reserve"]],[["bridge","camp","\u8FA8\u8A8D\u968E\u68AF\u71B1\u6D41","\u5148\u4F4E\u5F8C\u9AD8\u5730\u63A5\u4E0A\u4E09\u500B\u71B1\u6D41\u5C64\uFF0C\u8B80\u61C2\u4E0B\u4E00\u500B\u4E0A\u5347\u51FA\u53E3\u3002","ridge","rising",.3,"rise"],["camp","storm","\u932F\u5C64\u63DB\u6D41","\u5728\u4E2D\u9AD8\u5C64\u98A8\u5ECA\u4E4B\u9593\u63DB\u6D41\uFF0C\u907F\u514D\u76F4\u63A5\u62C9\u76F4\u822A\u7DDA\u3002","shear","shelves",.32,"transfer"],["storm","archive","\u63D0\u524D\u6536\u5E06","\u5F9E\u9AD8\u8655\u4E0B\u964D\u81F3\u66F8\u5EAB\uFF1B\u63D0\u65E9\u6E1B\u901F\uFF0C\u672B\u9580\u524D\u6062\u5FA9\u5E73\u7A69\u5782\u76F4\u901F\u5EA6\u3002","descent","descending",.35,"descend"],["archive","bridge","\u8D8A\u810A\u6B78\u6A4B","\u5C07\u722C\u5347\u3001\u63DB\u6D41\u8207\u4E0B\u964D\u63A5\u6210\u4E00\u6B21\u5B8C\u6574\u8D8A\u810A\uFF0C\u518D\u56DE\u65B7\u6A4B\u4EA4\u4ED8\u3002","lee","high",.3,"combine"]],[["storm","reed","\u5074\u6D41\u5B9A\u5411","\u5148\u5C0D\u9F4A\u98A8\u9580\uFF0C\u518D\u88DC\u511F\u4F86\u81EA\u5DE6\u5074\u7684\u8108\u52D5\uFF0C\u4E0D\u7B49\u5F85\u98A8\u505C\u3002","lee","sweep",.3,"left-shear"],["reed","dawn","\u53CD\u5411\u98A8\u5207","\u5F8C\u534A\u6BB5\u5074\u98A8\u65B9\u5411\u53CD\u8F49\uFF1B\u89C0\u5BDF\u7BAD\u982D\u800C\u975E\u6CBF\u7528\u4E0A\u4E00\u6BB5\u4FEE\u6B63\u91CF\u3002","shear","shelves",.28,"reverse-shear"],["dawn","bridge","\u8F09\u5100\u904E\u98A8\u810A","\u4FDD\u6301\u5B9A\u5411\u548C\u9AD8\u5EA6\u901A\u904E\u8F03\u5F37\u5074\u6D41\uFF0C\u6CBF\u65B7\u6A4B\u5916\u5074\u9032\u5834\u3002","rim","high",.26,"loaded-shear"],["bridge","storm","\u80CC\u98A8\u8FD4\u53F0","\u5148\u5229\u7528\u80CC\u98A8\u5340\u84C4\u80FD\uFF0C\u518D\u7A69\u5B9A\u6A6B\u8D8A\u6700\u5F8C\u5074\u6D41\u4EA4\u4ED8\u3002","ridge","descending",.32,"lee-return"]],[["archive","reed","\u5C0B\u627E\u7B2C\u4E00\u689D\u8996\u7DDA","\u7528\u5BE6\u9AD4\u822A\u6A19\u9010\u6B21\u78BA\u8A8D\u897F\u5317\u65B9\u4F4D\uFF0C\u4E0D\u628A\u672A\u77E5\u9727\u5340\u7576\u4F5C\u76F4\u7DDA\u6377\u5F91\u3002","lee","sweep",.36,"sightline"],["reed","storm","\u9AD8\u4F4E\u5C64\u4EA4\u53C9\u5B9A\u4F4D","\u5F9E\u5169\u500B\u4E0D\u540C\u9AD8\u5EA6\u91CD\u8B80\u822A\u5411\uFF0C\u5EFA\u7ACB\u53EF\u898B\u98A8\u5ECA\u7684\u4EA4\u6703\u9EDE\u3002","ridge","shelves",.34,"triangulate"],["storm","camp","\u5931\u53BB\u8FD1\u666F\u4E4B\u5F8C","\u8F49\u5165\u4F4E\u5C64\u8584\u9727\uFF0C\u4F9D\u4E0B\u4E00\u500B\u822A\u6A19\u53CA\u98A8\u5E36\u65B9\u5411\u63A5\u56DE\u71DF\u5730\u3002","shear","low",.35,"fog-channel"],["camp","archive","\u5E36\u56DE\u5B8C\u6574\u98A8\u5716","\u5F9E\u76F8\u53CD\u65B9\u5411\u8FA8\u8A8D\u5148\u524D\u5730\u6A19\uFF0C\u4FEE\u6B63\u65B9\u4F4D\u5F8C\u8FD4\u56DE\u66F8\u5EAB\u4EA4\u4ED8\u3002","rim","high",.38,"chart-return"]],[["dawn","bridge","\u7A7A\u8F09\u5B9A\u7DDA","\u5148\u7528\u5BEC\u98A8\u5ECA\u5EFA\u7ACB\u7A69\u5B9A\u8DEF\u7DDA\uFF0C\u89C0\u5BDF\u4E0B\u964D\u524D\u9700\u8981\u7684\u6E96\u5099\u8DDD\u96E2\u3002","lee","low",.28,"empty-run"],["bridge","camp","\u6EFF\u8F09\u7A7F\u96F2","\u651C\u5E36\u661F\u5100\u7A7F\u904E\u932F\u5C64\u96F2\u5ECA\uFF0C\u907F\u514D\u6025\u5347\u6025\u964D\u5F8C\u624D\u6821\u6B63\u3002","ridge","shelves",.3,"loaded-run"],["camp","archive","\u4EA4\u4ED8\u524D\u5E73\u822A","\u5728\u9577\u8F49\u5F4E\u5F8C\u6062\u5FA9\u5E73\u822A\uFF0C\u5E36\u8DB3\u9918\u80FD\u62B5\u9054\u66F8\u5EAB\u4EA4\u4ED8\u9EDE\u3002","shear","sweep",.35,"handover"],["archive","dawn","\u5B9A\u5411\u8FD4\u5BB6","\u6CBF\u4E0B\u6C89\u98A8\u5C64\u63D0\u65E9\u6536\u5E06\uFF0C\u5728\u6B78\u661F\u81FA\u4E0A\u65B9\u91CD\u65B0\u7A69\u5B9A\u5F8C\u843D\u5730\u3002","descent","descending",.35,"precision-return"]]],Qm=["speed","energy","thermal","crosswind","fog","stability"],eg=["\u521D\u5E06\u7AF6\u901F","\u8606\u5149\u84C4\u98A8","\u65B7\u6A4B\u5347\u964D","\u96F7\u810A\u5B9A\u5411","\u66F8\u5EAB\u63A2\u9727","\u6B78\u661F\u5E73\u822A"],tg=["camp","reed","bridge","storm","archive","dawn"];function ng(i,e,t){let n=t===Gc.length-1;return i==="speed"?n?{maxVerticalSpeed:3.5}:{minSpeed:t===0?12:e==="corner"?15:16}:i==="energy"?{minEnergy:n?e==="budget"?35:48:[2,5].includes(t)?e==="budget"?42:55:25}:i==="thermal"?[3,6,8].includes(t)?{maxVerticalSpeed:e==="descend"?3:4}:{}:i==="crosswind"?{...[2,4,6,8].includes(t)?{maxVerticalSpeed:e==="loaded-shear"?2.8:3.5}:{},...n?{minEnergy:25}:{}}:i==="fog"?[2,5,8].includes(t)?{maxVerticalSpeed:3.2}:{}:{maxVerticalSpeed:e==="empty-run"?3.5:2.8,...n?{minEnergy:30}:{}}}function ig(i,e,t,n){let s=[];for(let r=0;r<e.gates.length;r++){let a=r?e.gates[r-1]:e.launch,o=e.gates[r],l={challengeId:i,stageId:e.id,gate:r,style:"challenge"},c=t==="energy"&&[0,1,4,7].includes(r),h=t==="energy"?c?7:2.6:t==="stability"?5.2:4.8;if(s.push(Qu(`wind-${e.id}-leg-${r+1}`,a,o,{...l,name:c?"\u84C4\u98A8\u88DC\u7D66\u6BB5":t==="energy"?"\u6709\u9650\u4F9B\u80FD\u6BB5":`${e.name}\u98A8\u5ECA`,radius:t==="energy"?17:20,strength:t==="speed"?3.4:1.8,charge:h,liftCap:t==="thermal"?8:6})),(o.y-a.y>12||t==="thermal"&&r%3===1||c)&&s.push(ed(`wind-${e.id}-rise-${r+1}`,o,{...l,radius:t==="thermal"?26:22,charge:c?9:7})),t==="crosswind"&&r>0&&r<8){let u=zs(a,o),f=n==="reverse-shear"&&r>=4?-1:1;s.push(td(`wind-${e.id}-cross-${r+1}`,a,o,{...l,radius:74,strength:n==="loaded-shear"?5.6:4.6,period:r%2?7:9,direction:{x:-u.z*f,y:0,z:u.x*f}}))}}return s}function id({id:i,fromId:e,toId:t,name:n,description:s,profile:r,altitude:a,widthRatio:o,focus:l,kind:c},h){let u=ji(h,e),f=ji(h,t),d=zs(u,f),p={x:-d.z,z:d.x},y=Math.hypot(f.x-u.x,f.z-u.z),g=Math.min(620,Math.max(260,y*o)),m={id:i,name:n,description:s,fromIslandId:u.id,toIslandId:f.id,focus:l,landing:!0,launch:zr(u),gates:[],winds:[],decisions:[s,"\u6700\u5F8C\u4E00\u9580\u4F4D\u65BC\u843D\u9EDE\u4E0A\u65B9\uFF1B\u901A\u904E\u5F8C\u4ECD\u9700\u5728\u5CF6\u4E2D\u592E\u843D\u5730\u6309 E \u4EA4\u4ED8\u3002"]};for(let x=0;x<Gc.length;x++){let v=Gc[x],_=Jm[r][x]*g,E={id:`${m.id}-gate-${x+1}`,name:x===8?`${f.name}\u9032\u5834\u78BA\u8A8D`:`${n} \xB7 ${x+1}`,type:c==="stability"||l==="loaded-shear"?"carry":c==="fog"?"observe":"survey",x:u.x+(f.x-u.x)*v+p.x*_,y:u.y+(f.y-u.y)*v+Km[a][x],z:u.z+(f.z-u.z)*v+p.z*_,radius:15,...ng(c,l,x)};(c==="crosswind"&&[1,3,5,7].includes(x)||c==="fog"&&x!==0&&x!==8||c==="stability"&&[2,5,7].includes(x))&&(E.heading={...zs(m.gates[x-1]||m.launch,E),minDot:c==="fog"?.78:.7}),E.instruction=`${E.name}\uFF1A${Ku(E)}\u3002${x===8?"\u964D\u843D\u5CF6\u4E2D\u592E\u5F8C\u6309 E\uFF0C\u624D\u6703\u4FDD\u5B58\u672C\u968E\u6BB5\u3002":s}`,m.gates.push(E)}return m.winds=ig(i.split("-stage-")[0],m,c,l),m.waypoints=[m.launch,...m.gates,f],m.distanceMeters=Vc([m.launch,...m.gates]),m.designBudgetMinutes=[1.3,2.2],m}var sg=[[["reed","bridge","\u84C4\u98A8\u8B80\u5C64","\u6CBF\u88DC\u7D66\u71B1\u6D41\u84C4\u80FD\uFF0C\u5E36\u9918\u80FD\u4EA4\u4ED8\u65B7\u6A4B\u3002","lee","shelves",.4,"harvest"],["bridge","archive","\u8D8A\u810A\u9810\u7B97","\u7528\u524D\u6BB5\u84C4\u80FD\u8D8A\u904E\u9AD8\u5C64\u5F31\u98A8\uFF0C\u4FDD\u7559\u81F3\u5C11 35% \u9918\u80FD\u3002","shear","high",.4,"budget"],["archive","reed","\u9918\u80FD\u6B78\u5EAD","\u6CBF\u80CC\u98A8\u9577\u5F4E\u56DE\u6536\u80FD\u91CF\uFF0C\u8FD4\u56DE\u8606\u5149\u5EAD\u4EA4\u4ED8\u3002","rim","descending",.42,"reserve"]],[["storm","reed","\u5DE6\u5074\u98A8\u5207","\u5C0D\u9F4A\u7BAD\u982D\uFF0C\u88DC\u511F\u5DE6\u5074\u8108\u52D5\uFF0C\u5728\u8606\u5149\u5EAD\u4EA4\u4ED8\u3002","lee","sweep",.3,"left-shear"],["reed","dawn","\u53CD\u5411\u526A\u6D41","\u5F8C\u534A\u6BB5\u5074\u98A8\u53CD\u8F49\uFF0C\u91CD\u65B0\u8B80\u53D6\u7BAD\u982D\u4E26\u63A7\u5236\u5782\u76F4\u901F\u5EA6\u3002","shear","shelves",.28,"reverse-shear"],["dawn","storm","\u80CC\u98A8\u8FD4\u53F0","\u6CBF\u80CC\u98A8\u810A\u7A69\u5B9A\u8F09\u5100\uFF0C\u8FD4\u56DE\u5929\u6587\u53F0\u4EA4\u4ED8\u3002","ridge","descending",.32,"lee-return"]],[["dawn","archive","\u8996\u7DDA\u4EA4\u6703","\u4F9D\u5BE6\u9AD4\u91D1\u74B0\u9010\u6B21\u5B9A\u4F4D\uFF0C\u7A7F\u9727\u524D\u78BA\u8A8D\u65B9\u5411\u3002","lee","sweep",.36,"sightline"],["archive","camp","\u4F4E\u9727\u822A\u9053","\u4F4E\u5C64\u9727\u4E2D\u6CBF\u98A8\u5ECA\u5C0E\u822A\uFF0C\u5E73\u7A69\u901A\u904E\u65B9\u5411\u74B0\u3002","shear","low",.35,"fog-channel"],["camp","dawn","\u98A8\u5716\u5FA9\u6838","\u5F9E\u9AD8\u5C64\u91CD\u8B80\u5730\u6A19\uFF0C\u8FD4\u56DE\u6B78\u661F\u81FA\u4EA4\u4ED8\u5B8C\u6574\u661F\u5716\u3002","rim","high",.38,"chart-return"]]];function sd(i){return sg.map((e,t)=>{let n=`campaign-circuit-${t+1}`,s=["energy","crosswind","fog"][t],r=e.map(([a,o,l,c,h,u,f,d],p)=>id({id:`${n}-stage-${p+1}`,fromId:a,toId:o,name:l,description:c,profile:h,altitude:u,widthRatio:f,focus:d,kind:s},i));return{id:n,kind:s,campaignIndex:t,name:["\u84C4\u98A8\u5DE1\u6E2C","\u5074\u6D41\u5B9A\u5411","\u9727\u6D77\u5FA9\u6838"][t],stages:r}})}function rd(i){return jm.map((e,t)=>{let n=`challenge-${t+1}`,s=Qm[t],r=ji(i,tg[t]),a=e.map(([o,l,c,h,u,f,d,p],y)=>id({id:`${n}-stage-${y+1}`,fromId:o,toId:l,name:c,description:h,profile:u,altitude:f,widthRatio:d,focus:p,kind:s},i));return{id:n,islandId:r.id,kind:s,name:eg[t],courseRevision:2,description:`${a.length} \u6BB5\u8DE8\u5CF6\u822A\u7A0B\uFF1A${a.map(o=>o.name).join(" \u2192 ")}\u3002\u6BCF\u6BB5\u5B8C\u6210\u5F8C\u5728\u76EE\u7684\u5CF6\u4E2D\u592E\u843D\u5730\u6309 E\uFF1B\u5931\u901F\u6216\u91CD\u8F09\u53EA\u91CD\u8A66\u7576\u524D\u6BB5\u3002`,x:r.x+(t%2?-18:18),y:r.y+22,z:r.z-18,radius:10,minEnergy:0,minSpeed:0,stages:a,distanceMeters:a.reduce((o,l)=>o+l.distanceMeters,0),designBudgetMinutes:[6,8],timingStatus:"design-budget-not-measured"}})}var kr=2700,Wc=4,Nn=Object.freeze([{id:"turn",name:"\u71D5\u7FFC\u8235",description:"\u9748\u6D3B\u8F49\u5411\u3001\u7CBE\u6E96\u843D\u5CF6\uFF1B\u5DE1\u822A\u8F03\u6162\u3002",speed:.92,turn:1.6,energy:1},{id:"reserve",name:"\u84C4\u98A8\u56CA",description:"\u96E2\u958B\u98A8\u5E36\u66F4\u8010\u98DB\uFF1B\u8F49\u5411\u8207\u9806\u98A8\u52A0\u901F\u8F03\u5F31\u3002",speed:.97,turn:.86,energy:.7},{id:"tailwind",name:"\u9010\u98A8\u9C2D",description:"\u9806\u98A8\u52A0\u901F\u6700\u5F37\uFF1B\u504F\u96E2\u98A8\u5E36\u6642\u66F4\u8017\u80FD\u3002",speed:1.08,turn:1,energy:1.18}]),ci=[{id:"island-camp",name:"\u6668\u98A8\u71DF\u5730",region:"\u8D77\u98A8",x:0,y:0,z:0,radius:38,color:"#9aab74",station:!1},{id:"island-reed",name:"\u8606\u5149\u5EAD",region:"\u8D77\u98A8",x:-80,y:8,z:-180,radius:34,color:"#88ad82",station:!0},{id:"island-bridge",name:"\u65B7\u6A4B\u4E4B\u74B0",region:"\u65B7\u6A4B",x:90,y:18,z:-335,radius:34,color:"#baa17a",station:!1},{id:"island-storm",name:"\u96F7\u96F2\u5929\u6587\u53F0",region:"\u96F7\u96F2",x:255,y:28,z:-195,radius:41,color:"#8b9d9a",station:!0},{id:"island-archive",name:"\u6D6E\u5149\u66F8\u5EAB",region:"\u65B7\u6A4B",x:220,y:18,z:25,radius:34,color:"#9da984",station:!1},{id:"island-dawn",name:"\u6B78\u661F\u81FA",region:"\u96F7\u96F2",x:65,y:4,z:185,radius:38,color:"#b4ab80",station:!0}].map(i=>({...i,x:i.x*Wc,z:i.z*Wc})),lo=(i,e,t)=>({x:i,y:e,z:t}),od=ju(ci),co=[];for(let i of ci)co.push({id:`wind-lift-${i.id}`,type:"thermal",name:"\u8D77\u822A\u71B1\u6D41",x:i.x,y:i.y-14,z:i.z,radius:i.radius+11,height:86,ceiling:i.y+33,strength:7,direction:lo(0,1,0)});co.push(...nd(od));co.push({id:"wind-cross-reed",type:"crosswind",name:"\u8108\u52D5\u5074\u98A8",x:-168,y:-25,z:-384,radius:74,height:100,strength:4.5,period:8,direction:lo(1,0,.2)},{id:"wind-cross-storm",type:"crosswind",name:"\u96F7\u810A\u5074\u98A8",x:376,y:-20,z:-752,radius:92,height:120,strength:6,period:10,direction:lo(.2,0,1)},{id:"wind-cross-dawn",type:"crosswind",name:"\u6B78\u661F\u5074\u98A8",x:640,y:-20,z:-16,radius:88,height:120,strength:5,period:9,direction:lo(-1,0,.1)});var ad=[["\u7B2C\u4E00\u5C01\u822A\u4FE1","\u6211\u5011\u628A\u5BB6\u7BC9\u5728\u98A8\u4E0A\uFF0C\u4ECD\u9858\u6BCF\u500B\u51FA\u767C\u7684\u4EBA\u90FD\u6709\u4E00\u689D\u56DE\u5BB6\u7684\u8DEF\u3002"],["\u5E06\u5320\u7684\u523B\u5EA6","\u4E0D\u662F\u628A\u5E06\u62C9\u5F97\u6700\u7DCA\uFF0C\u800C\u662F\u77E5\u9053\u4F55\u6642\u8B93\u98A8\u7A7F\u904E\u3002"],["\u8606\u8466\u7684\u8A18\u61B6","\u98A8\u7D93\u904E\u8606\u8466\uFF0C\u7559\u4E0B\u4E86\u7B2C\u4E00\u9996\u80FD\u88AB\u770B\u898B\u7684\u6B4C\u3002"],["\u5F15\u98A8\u8005\u7684\u7B46\u8A18","\u91D1\u8272\u4E0A\u5347\u74B0\u662F\u71B1\u6D41\uFF0C\u5F4E\u66F2\u9577\u5E36\u662F\u9806\u98A8\u3002\u4E0D\u8981\u53EA\u9760\u984F\u8272\u8FA8\u8A8D\u3002"],["\u6A4B\u4E0A\u7684\u7D04\u5B9A","\u6A4B\u66FE\u9023\u63A5\u5169\u5EA7\u5CF6\u3002\u6A4B\u65B7\u5F8C\uFF0C\u4FE1\u4EF6\u4ECD\u7136\u62B5\u9054\u3002"],["\u820A\u65E5\u6E2C\u98A8\u5C3A","\u5F9E\u7B49\u5F85\u98A8\u5230\u8B80\u61C2\u98A8\uFF0C\u6587\u660E\u8D70\u904E\u7684\u8DDD\u96E2\u6BD4\u5CF6\u8207\u5CF6\u66F4\u9060\u3002"],["\u5929\u6587\u53F0\u661F\u5716","\u661F\u5716\u4E0D\u662F\u70BA\u4E86\u77E5\u9053\u6211\u5011\u5728\u54EA\uFF0C\u800C\u662F\u63D0\u9192\u6211\u5011\u8981\u53BB\u4F55\u65B9\u3002"],["\u96F7\u5B63\u89C0\u6E2C\u8A8C","\u96F7\u5FC3\u4EAE\u8D77\u6642\uFF0C\u7E5E\u884C\u5916\u7DE3\uFF1B\u98A8\u5F9E\u4E0D\u8981\u6C42\u83BD\u649E\u7684\u52C7\u6562\u3002"],["\u6D6E\u5149\u66F8\u9801","\u6BCF\u4E00\u672C\u66F8\u90FD\u66FE\u662F\u4E00\u500B\u4EBA\u7559\u4E0B\u7684\u5CB8\u3002"],["\u7121\u540D\u8FD4\u822A\u8005","\u4ED6\u5E36\u56DE\u7684\u4E0D\u662F\u5BF6\u7269\uFF0C\u800C\u662F\u6240\u6709\u4EBA\u90FD\u80FD\u8D70\u7684\u822A\u7DDA\u3002"],["\u6B78\u661F\u5EA7\u6A19","\u7B2C\u4E09\u675F\u5149\u9EDE\u4EAE\u6642\uFF0C\u9060\u65B9\u7D42\u65BC\u6210\u70BA\u53EF\u4EE5\u56DE\u53BB\u7684\u5730\u65B9\u3002"],["\u7D66\u4E0B\u4E00\u4F4D\u65C5\u4EBA","\u4F60\u7684\u822A\u8DE1\u4E5F\u6703\u6210\u70BA\u5225\u4EBA\u7684\u5730\u5716\u3002\u73FE\u5728\uFF0C\u56DE\u5BB6\u5427\u3002"]],rg=[[[-.76,-.2,1.4,"\u71DF\u5730\u897F\u5317\u5074\u8349\u5730\uFF0C\u6CBF\u5CF6\u9762\u8D70\u5230\u5916\u7DE3\u5167\u5074\u3002"],[.45,.45,20,"\u71DF\u5730\u6771\u5357\u5074\u4E0A\u7A7A 20 \u516C\u5C3A\uFF0C\u501F\u4E2D\u592E\u71B1\u6D41\u5347\u8D77\u5F8C\u8F49\u5411\u3002"]],[[-.55,.58,1.4,"\u8606\u5149\u5EAD\u897F\u5357\u5074\u8349\u5730\uFF0C\u7559\u5728\u5CF6\u7DE3\u77F3\u677F\u5167\u5074\u3002"],[.65,-.35,24,"\u8606\u5149\u5EAD\u6771\u5317\u5074\u4E0A\u7A7A 24 \u516C\u5C3A\uFF0C\u5F9E\u71B1\u6D41\u51FA\u53E3\u5411\u6771\u504F\u8F49\u3002"]],[[.72,.1,1.4,"\u65B7\u6A4B\u6771\u5074\u5CF6\u9762\uFF0C\u65B7\u6A4B\u907A\u8DE1\u5167\u5074\u7684\u53EF\u7AD9\u7ACB\u77F3\u677F\u3002"],[-.5,-.55,26,"\u65B7\u6A4B\u897F\u5317\u5074\u4E0A\u7A7A 26 \u516C\u5C3A\uFF0C\u5148\u5347\u81F3\u6A4B\u9802\u822A\u6A19\u9644\u8FD1\u3002"]],[[-.72,.18,1.4,"\u5929\u6587\u53F0\u897F\u5074\u8349\u5730\uFF0C\u4E2D\u592E\u74B0\u5EA7\u5916\u5074\u4F46\u4ECD\u5728\u5CF6\u9762\u4E0A\u3002"],[.5,-.5,25,"\u5929\u6587\u53F0\u6771\u5317\u5074\u4E0A\u7A7A 25 \u516C\u5C3A\uFF0C\u96E2\u958B\u71B1\u6D41\u6642\u6CBF\u5317\u5074\u7E5E\u904E\u67F1\u51A0\u3002"]],[[-.2,.78,1.4,"\u66F8\u5EAB\u5357\u5074\u5CF6\u9762\uFF0C\u74B0\u5F62\u66F8\u67B6\u5916\u7684\u8349\u5730\u3002"],[.58,-.48,23,"\u66F8\u5EAB\u6771\u5317\u5074\u4E0A\u7A7A 23 \u516C\u5C3A\uFF0C\u501F\u4E2D\u592E\u71B1\u6D41\u8D8A\u904E\u74B0\u5F62\u67F1\u9802\u3002"]],[[.72,.15,1.4,"\u6B78\u661F\u81FA\u6771\u5074\u8349\u5730\uFF0C\u671D\u6668\u5149\u8DEF\u6A19\u8D70\u5230\u5CF6\u7DE3\u5167\u5074\u3002"],[-.58,-.45,22,"\u6B78\u661F\u81FA\u897F\u5317\u5074\u4E0A\u7A7A 22 \u516C\u5C3A\uFF0C\u56DE\u5230\u71B1\u6D41\u5F8C\u5411\u5317\u96E2\u6D41\u3002"]]],ag=ci.flatMap((i,e)=>rg[e].map(([t,n,s,r],a)=>({id:`relic-${String(e*2+a+1).padStart(2,"0")}`,islandId:i.id,name:ad[e*2+a][0],text:ad[e*2+a][1],hint:r,x:i.x+t*i.radius,y:i.y+s,z:i.z+n*i.radius,radius:3.6}))),og=rd(ci),Z=Object.freeze({mapScale:Wc,boundsRadius:2600,islands:ci,winds:co,routes:od,relics:ag,challenges:og,campaignCircuits:sd(ci),hazards:[{id:"hazard-thunder",type:"thunder",name:"\u96F7\u96F2\u6838\u5FC3",x:360,y:10,z:-680,radius:80,height:100,period:10,description:"\u96F7\u5FC3\u6BCF 10 \u79D2\u8108\u52D5\uFF1B\u6CBF\u4E0A\u5C64\u98A8\u5ECA\u7E5E\u958B\u96F7\u5FC3\uFF0C\u9583\u5149\u671F\u9593\u9760\u8FD1\u6703\u52A0\u5FEB\u8017\u80FD\u3002"},{id:"hazard-fog",type:"fog",name:"\u6D6E\u5149\u9727\u6D77",x:868,y:-8,z:-12,radius:175,height:100,description:"\u6CBF\u66F8\u5EAB\u65B9\u4F4D\u8207\u4E0B\u4E00\u500B\u5BE6\u9AD4\u822A\u6A19\u8FA8\u5411\uFF1B\u9727\u53EA\u906E\u64CB\u8996\u91CE\uFF0C\u4E0D\u76F4\u63A5\u6263\u80FD\u91CF\u3002"},{id:"hazard-fog-central",type:"fog",name:"\u4E2D\u592E\u9727\u5ECA",x:560,y:-8,z:35,radius:185,height:100,description:"\u9032\u9727\u524D\u8B80\u53D6\u98A8\u5ECA\u65B9\u5411\uFF1B\u4F4E\u5C64\u7BC0\u80FD\uFF0C\u9AD8\u5C64\u8996\u91CE\u8F03\u6E05\u695A\u3002"},{id:"hazard-fog-west",type:"fog",name:"\u897F\u810A\u96F2\u5E55",x:250,y:-8,z:-490,radius:215,height:90,description:"\u897F\u5411\u822A\u6BB5\u7684\u96F2\u5E55\u906E\u4F4F\u8FD1\u666F\uFF0C\u6CBF\u6709\u65B9\u5411\u7684\u89C0\u6E2C\u9580\u9010\u6BB5\u5B9A\u4F4D\u3002"},{id:"hazard-fog-north",type:"fog",name:"\u5317\u810A\u8584\u9727",x:680,y:-8,z:-610,radius:170,height:100,description:"\u96E2\u958B\u66F8\u5EAB\u5F8C\u7684\u7B2C\u4E00\u6BB5\u9727\u5E36\uFF1B\u5148\u78BA\u8A8D\u4E0B\u4E00\u9580\u65B9\u5411\u518D\u9032\u5165\u96F2\u5E55\u3002"}],dialogues:[{id:"dialogue-1",station:"island-reed",title:"\u7B2C\u4E00\u675F\u5149",text:"\u516B\u4EFD\u98A8\u5C64\u6A23\u672C\u6821\u6E96\u4E86\u8606\u5149\u98A8\u6A19\u3002\u73FE\u5728\u7A69\u5B9A\u904B\u9001\u5B9A\u5411\u661F\u5100\uFF1A\u53EF\u7E5E\u65B7\u6A4B\u5916\u7DE3\uFF0C\u4E5F\u53EF\u63A5\u4E0A\u96F7\u810A\u9AD8\u5C64\u7A84\u98A8\u5ECA\u3002"},{id:"dialogue-2",station:"island-storm",title:"\u88AB\u8A18\u4F4F\u7684\u822A\u7DDA",text:"\u5B9A\u5411\u661F\u5100\u5B89\u5168\u62B5\u9054\uFF0C\u516B\u6BB5\u7D00\u9304\u8B93\u9060\u661F\u91CD\u65B0\u6E05\u6670\u3002\u63A5\u8457\u5F9E\u4E0D\u540C\u9AD8\u5EA6\u548C\u65B9\u4F4D\u89C0\u6E2C\u9727\u6D77\uFF0C\u91CD\u5EFA\u5357\u65B9\u6B78\u661F\u81FA\u7684\u5EA7\u6A19\u3002"},{id:"dialogue-3",station:"island-dawn",title:"\u5BB6\u7684\u5EA7\u6A19",text:"\u516B\u500B\u65B9\u4F4D\u7BC0\u9EDE\u5DF2\u4EA4\u6703\u6210\u661F\u5716\u3002\u73FE\u5728\u6CBF\u6B78\u822A\u98A8\u5E36\u8FD4\u56DE\u6668\u98A8\u71DF\u5730\uFF0C\u8B93\u6240\u6709\u65C5\u4EBA\u90FD\u80FD\u627E\u5230\u56DE\u5BB6\u7684\u65B9\u5411\u3002"}],ending:{title:"\u98A8\u8A18\u5F97\u4F60\u7684\u6B78\u9014",text:"\u5929\u6587\u53F0\u91CD\u65B0\u4EAE\u8D77\u3002\u516D\u5EA7\u5CF6\u4E0D\u518D\u662F\u6563\u843D\u7684\u5CB8\uFF0C\u800C\u662F\u4E00\u5F35\u53EF\u4EE5\u91CD\u8D70\u3001\u53EF\u4EE5\u5206\u4EAB\u7684\u822A\u5716\u3002\u4E0B\u4E00\u8D9F\uFF0C\u8A66\u8457\u66F4\u5E73\u7A69\u3001\u66F4\u8FC5\u901F\uFF0C\u6216\u8B80\u5B8C\u98A8\u7559\u4E0B\u7684\u5341\u4E8C\u5C01\u4FE1\u3002"}}),ks=ci.filter(i=>i.station).map(i=>i.id),Yt=i=>ci.find(e=>e.id===i)||ci[0],ld=(i,e)=>!i.routeId||!e.activeChallenge&&e.activeCampaignCircuit==null&&i.style===(e.trackedHint||e.mainTransit?.[e.mainTransitIndex]?"safe":e.routeStyle);var Xc=23;function qc(i){let e=new Float64Array(i.length*Xc);for(let t=0;t<i.length;t++){let n=i[t],s=t*Xc,r=n.type==="thermal"?0:n.type==="tailwind"?1:2;e[s]=r,e[s+1]=n.x,e[s+2]=n.y,e[s+3]=n.z,e[s+4]=n.radius,e[s+5]=n.height,e[s+6]=n.ceiling||0,e[s+7]=n.strength,e[s+8]=n.charge??(r===0?9:n.style==="safe"?4.5:2.1),e[s+9]=n.liftCap??4.4,e[s+10]=n.direction.x,e[s+11]=n.direction.z,e[s+12]=n.period||1,e[s+13]=n.gate??-1,e[s+14]=n.start?1:0,n.start&&(e[s+15]=n.start.x,e[s+16]=n.start.z,e[s+17]=n.end.x-n.start.x,e[s+18]=n.end.z-n.start.z,e[s+19]=e[s+17]**2+e[s+18]**2)}return e}var Qi=0,es=1,ho=2,uo=3,Hr=4,Vr=5,$c=6,Yc=7,Zc=8,Jc=9,lg=["thermal","tailwind","crosswind"];function Kc(i,e,t,n,s,r){let a=s[$c],o=s[Yc],l=s[Zc],c=s[Jc];for(let h=0;h<i.length;h+=Xc){if(t>=0&&i[h+13]!==t)continue;let u=i[h+2];if(e.y<u||e.y>u+i[h+5])continue;let f;if(i[h+14]){let x=i[h+15],v=i[h+16],_=i[h+17],E=i[h+18],A=((e.x-x)*_+(e.z-v)*E)/i[h+19],C=A<0?0:A>1?1:A;f=wt(e.x-x-C*_,e.z-v-C*E)}else f=wt(e.x-i[h+1],e.z-i[h+3]);let d=i[h+4],p=Math.max(0,1-Math.max(0,f-d*.65)/(d*.35));if(p<=0)continue;let y=i[h],g=lg[y],m=!1;for(let x=0;x<s[Vr];x++)if(r[x]===g){m=!0;break}if(m||(r[s[Vr]++]=g),y===0){let x=(i[h+6]-e.y)*.38+1.7,v=i[h+7];s[Qi]=Math.max(s[Qi],(x<-1.2?-1.2:x>v?v:x)*p),s[es]=Math.max(s[es],i[h+8]*p)}else if(y===1){let x=a*i[h+10]+o*i[h+11],v=x>0?x:0;s[Hr]=Math.max(s[Hr],i[h+7]*v*p*(n?1.75:1));let _=(i[h+6]-e.y)*.18+1.7,E=i[h+9];s[Qi]=Math.max(s[Qi],(_<-1.2?-1.2:_>E?E:_)*p),s[es]=Math.max(s[es],i[h+8]*p)}else{let x=Math.sin(l/i[h+12]*Math.PI*2+c),v=x>0?x:0;s[ho]+=i[h+10]*i[h+7]*v*p,s[uo]+=i[h+11]*i[h+7]*v*p}}}var ns=4,cg="aetherwake-save",ts=i=>JSON.parse(JSON.stringify(i)),pn=(i,e=0,t=1e9)=>Number.isFinite(i)&&i>=0?Math.min(t,i):e,fo=(i,e)=>Array.isArray(i)?[...new Set(i.filter(t=>e.includes(t)))]:[],Vs=i=>i!==null&&typeof i=="object"&&!Array.isArray(i),po=(i,e)=>Math.trunc(pn(i,0,e)),jc=i=>Array.isArray(i.stages)?i.stages.length:0,hg=i=>Math.max(0,...Z.routes.filter(e=>e.mission===i).map(e=>Array.isArray(e.samples)?e.samples.length:0)),mo=i=>Array.isArray(i)?[...new Set(i.filter(e=>typeof e=="string"&&e.length>0))]:[];function Pi(i,e,t=!1){return Vs(i)?Object.fromEntries(Object.entries(i).flatMap(([n,s])=>{if(e&&!e.includes(n)||!Vs(s)||!Number.isFinite(s.time)||s.time<0)return[];let r=t?{time:pn(s.time),assisted:s.assisted===!0,module:Nn.some(a=>a.id===s.module)?s.module:"turn",seed:Math.trunc(pn(s.seed,1,4294967295))>>>0}:{time:pn(s.time),score:pn(s.score),stalls:Math.trunc(pn(s.stalls)),assisted:s.assisted===!0};return[[n,r]]})):{}}function is(){return{schemaVersion:ns,seed:1,module:"turn",checkpoint:"island-camp",unlocked:["island-camp"],activated:[],relics:[],mainSamples:[0,0,0],returnSamples:0,campaignCircuitStages:[0,0,0],activeCampaignCircuit:null,mode:"expedition",activeSeconds:0,failed:!1,failureReason:null,courseStages:Object.fromEntries(Z.challenges.map(i=>[i.id,0])),challenges:[],completedChallenges:[],cargoStability:100,cargoDamage:0,elapsed:0,segmentStart:0,stalls:0,assist:!1,usedAssist:!1,routeStyle:"safe",completed:!1,records:{},routeRecords:{},legacyRecords:{},legacyRouteRecords:{},legacyChallenges:[],settings:{music:.35,sfx:.7,reducedMotion:!1,camera:"follow",quality:"auto"}}}function Hs(i){if(!i||typeof i!="object"||Array.isArray(i)||i.schemaVersion!==ns||!Z.islands.some(n=>n.id===i.checkpoint)||!Array.isArray(i.relics)||!Array.isArray(i.activated))return null;let e=is();e.seed=Math.trunc(pn(i.seed,1,4294967295))>>>0,e.module=Nn.some(n=>n.id===i.module)?i.module:"turn",e.checkpoint=i.checkpoint,e.unlocked=fo(i.unlocked,Z.islands.map(n=>n.id)),e.unlocked=[...new Set(["island-camp",...e.unlocked,i.checkpoint])],e.relics=fo(i.relics,Z.relics.map(n=>n.id)),e.mainSamples=e.mainSamples.map((n,s)=>po(Array.isArray(i.mainSamples)?i.mainSamples[s]:0,hg(s+1))),e.returnSamples=po(i.returnSamples,6),e.campaignCircuitStages=[0,1,2].map(n=>po(i.campaignCircuitStages?.[n],3)),e.activeCampaignCircuit=[0,1,2].includes(i.activeCampaignCircuit)&&e.campaignCircuitStages[i.activeCampaignCircuit]<3?i.activeCampaignCircuit:null,e.mode=i.mode==="exploration"?"exploration":"expedition",e.activeSeconds=pn(i.activeSeconds,0,1e9),e.failed=e.mode==="expedition"&&(i.failed===!0||e.activeSeconds>=2700),e.failureReason=e.failed?"weather-window":null;for(let n of Z.challenges)e.courseStages[n.id]=po(Vs(i.courseStages)?i.courseStages[n.id]:0,jc(n));let t=Z.challenges.filter(n=>jc(n)>0&&e.courseStages[n.id]===jc(n)).map(n=>n.id);e.challenges=fo(i.challenges,t),e.completedChallenges=[...new Set([...fo(i.completedChallenges,Z.challenges.map(n=>n.id)),...t])];for(let n of ks)if(i.activated.includes(n))e.activated.push(n);else break;e.activeCampaignCircuit=null;for(let n=0;n<e.activated.length&&n<3;n++)if(e.campaignCircuitStages[n]<3){e.activeCampaignCircuit=n;break}if(e.elapsed=pn(i.elapsed),e.stalls=Math.trunc(pn(i.stalls)),e.segmentStart=Number.isFinite(i.elapsed)&&i.elapsed>=0&&i.elapsed<=1e9&&Number.isFinite(i.segmentStart)&&i.segmentStart>=0&&i.segmentStart<=e.elapsed?i.segmentStart:null,e.cargoStability=pn(i.cargoStability,100,100),e.cargoDamage=pn(i.cargoDamage),e.assist=i.assist===!0,e.routeStyle=i.routeStyle==="shortcut"?"shortcut":"safe",e.usedAssist=i.usedAssist===!0||e.assist,e.completed=i.completed===!0&&e.activated.length===ks.length&&i.checkpoint==="island-camp"&&!e.failed&&e.returnSamples===6&&e.mainSamples.every(n=>n===8)&&e.campaignCircuitStages.every(n=>n===3),Vs(i.settings)){let n=i.settings;e.settings.music=pn(n.music,.35,1),e.settings.sfx=pn(n.sfx,.7,1),e.settings.reducedMotion=n.reducedMotion===!0,e.settings.camera=n.camera==="overhead"?"overhead":"follow",e.settings.quality=["auto","low","high"].includes(n.quality)?n.quality:"auto"}return e.records=Pi(i.records,Nn.map(n=>n.id)),e.routeRecords=Pi(i.routeRecords,Z.routes.map(n=>n.id),!0),e.legacyRecords=Pi(i.legacyRecords),e.legacyRouteRecords=Pi(i.legacyRouteRecords,null,!0),e.legacyChallenges=mo(i.legacyChallenges),e}function ug(i){if(i?.schemaVersion===ns)return{save:Hs(i),migrated:!1};if(Vs(i)&&i.schemaVersion===3){let t=is(),n=s=>Object.fromEntries(Object.entries(s||{}).map(([r,a])=>[`v3:${r}`,a]));return{migrated:!0,save:Hs({...i,...t,seed:i.seed,module:i.module,settings:i.settings,relics:i.relics,unlocked:i.unlocked,courseStages:i.courseStages,challenges:i.challenges,completedChallenges:i.completedChallenges,legacyRecords:{...i.legacyRecords,...n(i.records)},legacyRouteRecords:{...i.legacyRouteRecords,...n(i.routeRecords)},legacyChallenges:i.legacyChallenges})}}let e=i?.schemaVersion===1||i?.schemaVersion===void 0&&i?.version===1;if(Vs(i)&&(e||i.schemaVersion===2)){let t=is(),n=e?{...t,...i,checkpoint:i.checkpoint??i.island??t.checkpoint,relics:i.relics??i.fragments??[],activated:i.activated??[]}:i,s=Hs({...n,schemaVersion:ns,activated:[],completed:!1,segmentStart:null,mainSamples:t.mainSamples,courseStages:t.courseStages,cargoStability:100,cargoDamage:0,challenges:[],completedChallenges:[],records:{},routeRecords:{},legacyRecords:{...Pi(i.legacyRecords),...Pi(i.records)},legacyRouteRecords:{...Pi(i.legacyRouteRecords,null,!0),...Pi(i.routeRecords,null,!0)},legacyChallenges:[...mo(i.legacyChallenges),...mo(i.completedChallenges),...mo(i.challenges)]});return{save:s,migrated:s!==null}}return{save:null,migrated:!1}}var go=class{constructor(e,t=cg){if(this.key=t,this.memory=is(),this.storage=e,this.pendingWriteWarning=null,e===void 0)try{this.storage=globalThis.localStorage}catch{this.storage=null}}load(){if(this.pendingWriteWarning)return{save:ts(this.memory),warning:this.pendingWriteWarning,migrated:!1};if(!this.storage)return{save:ts(this.memory),warning:"\u700F\u89BD\u5668\u5132\u5B58\u4E0D\u53EF\u7528\uFF1B\u672C\u6B21\u9032\u5EA6\u50C5\u4FDD\u7559\u5728\u8A18\u61B6\u9AD4\u3002",migrated:!1};try{let e=this.storage.getItem(this.key);if(!e)return{save:ts(this.memory),warning:null,migrated:!1};let t;try{t=JSON.parse(e)}catch{t=null}let n=ug(t);return n.save?(this.memory=n.save,{save:ts(this.memory),warning:n.migrated?"\u820A\u7248\u7D00\u9304\u5DF2\u6B78\u6A94\uFF1B\u65B0\u7248\u52A0\u5165\u4E09\u5340\u5FC5\u4FEE\u5DE1\u6E2C\u8207\u516D\u5EA7\u8FD4\u822A\u822A\u6A19\u3002\u4E3B\u7DDA\u7531\u71DF\u5730\u91CD\u65B0\u958B\u59CB\uFF0C\u788E\u7247\u3001\u8A2D\u5B9A\u8207\u5DF2\u4EA4\u4ED8\u7684\u65B0\u7248\u9078\u4FEE\u968E\u6BB5\u4FDD\u7559\u3002":null,migrated:n.migrated}):{save:ts(this.memory),warning:"\u5B58\u6A94\u5DF2\u640D\u58DE\u6216\u7248\u672C\u4E0D\u652F\u63F4\uFF1B\u539F\u59CB\u5B58\u6A94\u4ECD\u4FDD\u7559\uFF0C\u73FE\u5728\u4F7F\u7528\u5B89\u5168\u7684\u65B0\u9032\u5EA6\u3002",migrated:!1}}catch{return{save:ts(this.memory),warning:"\u7121\u6CD5\u8B80\u53D6\u700F\u89BD\u5668\u5132\u5B58\uFF1B\u672C\u6B21\u9032\u5EA6\u50C5\u4FDD\u7559\u5728\u8A18\u61B6\u9AD4\u3002",migrated:!1}}}save(e){let t=Hs({...this.memory,...e,schemaVersion:ns,settings:{...this.memory.settings,...e?.settings}});if(!t)return{ok:!1,warning:"\u5B58\u6A94\u8CC7\u6599\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u4FDD\u7559\u4E0A\u4E00\u500B\u5B89\u5168\u5B58\u6A94\u3002"};if(this.memory=t,!this.storage)return this.pendingWriteWarning="\u700F\u89BD\u5668\u5132\u5B58\u4E0D\u53EF\u7528\uFF1B\u672C\u6B21\u9032\u5EA6\u50C5\u4FDD\u7559\u5728\u8A18\u61B6\u9AD4\u3002",{ok:!1,warning:this.pendingWriteWarning};try{return this.storage.setItem(this.key,JSON.stringify(t)),this.pendingWriteWarning=null,{ok:!0,warning:null}}catch{return this.pendingWriteWarning="\u5132\u5B58\u7A7A\u9593\u4E0D\u8DB3\u6216\u88AB\u5C01\u9396\uFF1B\u76EE\u524D\u9032\u5EA6\u4ECD\u5728\u8A18\u61B6\u9AD4\uFF0C\u96E2\u958B\u524D\u8ACB\u4FDD\u7559\u6B64\u9801\u3002",{ok:!1,warning:this.pendingWriteWarning}}}clearProgress(){let e=ts(this.memory.settings);return this.save({...is(),settings:e})}};var cd=({x:i,y:e,z:t})=>`${i},${e},${t}`,dg=({x:i,y:e,z:t})=>({x:i,y:e,z:t}),fg=({x:i,y:e,z:t})=>({x:i,y:e+26,z:t}),Qc=(i,e)=>Math.hypot(i.x-e.x,i.y-e.y,i.z-e.z);function pg(){let i=new Map,e=new Map,t=r=>{let a=cd(r);return i.has(a)||i.set(a,{position:dg(r),edges:new Map}),a},n=(r,a)=>{if(r===a)return;let o=Qc(i.get(r).position,i.get(a).position);i.get(r).edges.set(a,o),i.get(a).edges.set(r,o)};for(let r of Z.routes.filter(a=>a.style==="safe")){let a;for(let o of r.waypoints){let l=t(o);a!==void 0&&n(a,l),a=l}}let s=[...i.keys()];for(let r of Z.islands){let a=fg(r),o=cd(a);if(e.set(r.id,o),i.has(o))continue;let l=s.reduce((c,h)=>c===void 0||Qc(a,i.get(h).position)<Qc(a,i.get(c).position)?h:c,void 0);if(l===void 0)throw new Error("The safe transit network has no route waypoints.");t(a),n(o,l)}return{nodes:i,terminals:e}}var Gr=pg();function yo(i,e){let t=Gr.terminals.get(i),n=Gr.terminals.get(e);if(t===void 0||n===void 0)throw new RangeError("Safe transit requires two known island IDs.");if(t===n)return[];let s=new Map([[t,0]]),r=new Map,a=new Set(Gr.nodes.keys());for(;a.size;){let o,l=1/0;for(let c of a){let h=s.get(c)??1/0;h<l&&(o=c,l=h)}if(o===void 0)break;if(o===n){let c=[];for(let h=n;h!==t;h=r.get(h))c.push(Gr.nodes.get(h).position);return c.reverse().map(h=>({...h,radius:24,name:"\u5B89\u5168\u63A5\u99C1\u98A8\u6A19",instruction:"\u6CBF\u5BEC\u98A8\u5ECA\u98DB\u5411\u63A5\u99C1\u6A19\uFF1B\u62B5\u5CF6\u5F8C\u518D\u524D\u5F80\u9060\u5F81\u5165\u53E3\u3002"}))}a.delete(o);for(let[c,h]of Gr.nodes.get(o).edges){if(!a.has(c))continue;let u=l+h;u<(s.get(c)??1/0)&&(s.set(c,u),r.set(c,o))}}throw new Error(`No safe transit route connects ${i} to ${e}.`)}var Wr=(i,e,t)=>Math.max(e,Math.min(t,i)),hd=i=>JSON.parse(JSON.stringify(i)),ss=(i,e)=>{let t=i.x-e.x,n=i.z-e.z;return t*t+n*n},mg=i=>{if(Number.isFinite(Number(i)))return Math.trunc(Number(i))>>>0;let e=2166136261;for(let t of String(i))e=Math.imul(e^t.charCodeAt(0),16777619);return e>>>0},Gs=class{constructor({seed:e=1,module:t="turn",save:n}={}){this.playerMirror=new Float64Array(9),this.events=[],this._totalEvents=0,this.persisted=Hs(n)||is(),this._setup({seed:n?this.persisted.seed:e,module:n?this.persisted.module:t,resume:!!n})}_setup({seed:e,module:t,resume:n=!1}){let s=this.persisted,r=n?s.activeCampaignCircuit!=null?Z.campaignCircuits[s.activeCampaignCircuit].stages[s.campaignCircuitStages[s.activeCampaignCircuit]].fromIslandId:s.checkpoint:"island-camp",a=Yt(r);this.state={seed:mg(e),module:Nn.some(o=>o.id===t)?t:"turn",player:{x:a.x,y:a.y,z:a.z,vx:0,vy:0,vz:0,heading:0,grounded:!0,gliding:!1,energy:100,braking:!1},elapsed:n?s.elapsed:0,checkpoint:r,activated:n?[...s.activated]:[],relics:[...s.relics],challenges:n?[...s.challenges]:[],completedChallenges:[...s.completedChallenges],unlocked:[...s.unlocked],stalls:n?s.stalls:0,status:n&&s.failed?"failed":n&&s.completed?"complete":"ready",assist:s.assist,usedAssist:n?s.usedAssist:s.assist,routeStyle:s.routeStyle,segmentFailures:0,distance:0,wind:[],hazard:null,lowEnergy:!1,lastLanding:{islandId:a.id,precise:!0},score:0,rating:null,nearby:null,objective:null,routeTimes:[],segmentStart:n?s.segmentStart:0,airTime:0,challengeProgress:{},activeChallenge:null,challengeHint:null,mainSamples:n?[...s.mainSamples||[0,0,0]]:[0,0,0],returnSamples:n?s.returnSamples:0,campaignCircuitStages:n?[...s.campaignCircuitStages]:[0,0,0],activeCampaignCircuit:n?s.activeCampaignCircuit:null,campaignGate:0,mode:s.mode,activeSeconds:n?s.activeSeconds:0,failureReason:n?s.failureReason:null,surveyHint:null,trackedHint:null,transitWaypoints:[],transitIndex:0,courseStages:{...s.courseStages||{}},cargoStability:n?s.cargoStability??100:100,cargoDamage:n&&s.cargoDamage||0,navigationMessage:null},this.events.length=0,this.eventSpare||=[],this.eventSpare.length=0,this.routePhysics=["safe","shortcut",null].map(o=>qc(Z.winds.filter(l=>!l.routeId||l.style===o))),this.stagePhysics=new Map;for(let o of[...Z.challenges,...Z.campaignCircuits])for(let l of o.stages)this.stagePhysics.set(l.id,qc(l.winds));this.windForces=new Float64Array(10),this.module=Nn.find(o=>o.id===this.state.module),this.nearbyRecord={islandId:"",station:!1,name:"",canInteract:!1,message:""},this.courseEntries=new Map;for(let o of Z.challenges)for(let l of o.stages){let c=Yt(l.fromIslandId);this.courseEntries.set(l.id,{id:o.id,name:o.name,radius:o.radius,minSpeed:o.minSpeed||0,minEnergy:o.minEnergy||0,x:c.x+18,y:c.y+22,z:c.z-18})}this.state.mainTransit=[],this.state.mainTransitIndex=0,this.state.rejoinIndex=null,n&&this._planMainRejoin(),this.suppressedChallengeEntries=new Set,this._nearby(),this._objective(),this.state.status==="complete"&&this._rating(),this.syncPlayerMirror()}syncPlayerMirror(){let e=this.state.player,t=this.playerMirror;t[0]=e.x,t[1]=e.z,t[2]=e.heading,t[3]=e.vx,t[4]=e.vz,t[5]=e.vy,t[6]=e.y,t[7]=e.energy,t[8]=0}get player(){return this.state.player}get elapsed(){return this.state.elapsed}get checkpoint(){return this.state.checkpoint}get activated(){return this.state.activated}get relics(){return this.state.relics}get challenges(){return this.state.challenges}get stalls(){return this.state.stalls}get status(){return this.state.status}set status(e){["ready","running","paused","complete","failed"].includes(e)&&(this.state.status=e)}get assist(){return this.state.assist}set assist(e){this.setAssist(e)}get routeStyle(){return this.state.routeStyle}set routeStyle(e){this.setRouteStyle(e)}get totalEvents(){return this._totalEvents}emit(e,t={}){this._totalEvents++,this.events.push({type:e,emittedAt:performance.now(),...t})}launch(){return this.state.status==="ready"||this.state.status==="paused"?(this.state.status="running",this.emit("start"),!0):!1}setPaused(e){e&&this.state.status==="running"?(this.state.status="paused",this.emit("pause")):!e&&this.state.status==="paused"&&(this.state.status="running",this.emit("resume"))}setAssist(e){this.state.assist=!!e,this.state.usedAssist||=!!e,this.emit("assist",{enabled:!!e})}setRouteStyle(e){this.state.routeStyle=e==="shortcut"?"shortcut":"safe",this._objective()}reset({seed:e=this.state.seed,module:t=this.state.module,mode:n=this.state.mode}={}){let s=this.saveData();this.persisted={...s,mode:n==="exploration"?"exploration":"expedition"},this._setup({seed:e,module:t}),this.emit("reset")}snapshot(){return hd(this.state)}drainEvents(){let e=this.events;return this.events=this.eventSpare,this.eventSpare=e,this.events.length=0,e}campaignStage(){let e=this.state;return e.activeCampaignCircuit==null?null:Z.campaignCircuits[e.activeCampaignCircuit].stages[e.campaignCircuitStages[e.activeCampaignCircuit]]}campaignComplete(){let e=this.state;return e.activated.length===3&&e.mainSamples.every(t=>t===8)&&e.campaignCircuitStages.every(t=>t===3)&&e.returnSamples===6&&!e.surveyHint}setExploration(){this.state.mode="exploration",this.status==="failed"&&(this.state.status="paused",this.state.failureReason=null),this.emit("save")}_fail(e){let t=this.state;t.status==="running"&&(t.status="failed",t.failureReason=e,this.emit("failed",{reason:e}),this.emit("save"))}courseStage(e){if(!e?.stages?.length)return null;let t=this.state.courseStages[e.id]||0;return e.stages[t>=e.stages.length?0:t]}courseEntry(e){let t=this.courseStage(e);return t?this.courseEntries.get(t.id):e}trackChallenge(e){let t=Z.challenges.find(s=>s.id===e);if(this.state.activeCampaignCircuit!=null||!t||this.state.challenges.includes(e)||!this.player.grounded)return!1;this.state.activeChallenge&&this.cancelChallenge();let n=this.courseStage(t);return this.state.transitWaypoints=yo(this.state.checkpoint,n?.fromIslandId||t.islandId),this.state.transitIndex=0,this._trackedTarget(t),!0}_trackedTarget(e){let t=this.state,n=this.courseStage(e),s=t.transitWaypoints[t.transitIndex];t.trackedHint={id:e.id,name:e.name,...s||this.courseEntry(e),stageName:n?.name,stage:(t.courseStages[e.id]||0)%(e.stages?.length||1)+1,stageTotal:e.stages?.length||1,entry:!s,transit:!!s,transitStep:t.transitIndex+1,transitTotal:t.transitWaypoints.length,step:0,total:(n?.gates?.length||8)+1,instruction:s?`\u6CBF\u5B89\u5168\u63A5\u99C1\u98A8\u6A19\u524D\u5F80${Yt(n?.fromIslandId||e.islandId).name}\u3002\u4E0D\u9700\u505C\u7559\u7B49\u5F85\u3002`:`\u5230${Yt(n?.fromIslandId||e.islandId).name}\u7684\u91D1\u74B0\u958B\u59CB\u672C\u968E\u6BB5\u3002\u5DF2\u4EA4\u4ED8\u968E\u6BB5\u4E0D\u7528\u91CD\u8DD1\u3002`},t.trackedHint.id=e.id}_returnToCheckpoint(){let e=this.state,t=Yt(e.checkpoint);Object.assign(e.player,{x:t.x,y:t.y,z:t.z,vx:0,vy:0,vz:0,heading:0,grounded:!0,gliding:!1,braking:!1,energy:100}),e.wind.length=0,e.hazard=null,e.lowEnergy=!1,this.syncPlayerMirror()}cancelChallenge(){let e=this.state,t=e.activeChallenge||e.trackedHint?.id;return t?(this.suppressedChallengeEntries.add(t),e.cargoDamage+=100-e.cargoStability,e.cargoStability=100,delete e.challengeProgress[t],e.activeChallenge=null,e.challengeHint=null,e.trackedHint=null,e.transitWaypoints=[],e.transitIndex=0,this._returnToCheckpoint(),this._planMainRejoin(),this._objective(),this._nearby(),this.emit("challenge-reset",{id:t,reason:"cancel",message:"\u5DF2\u9000\u51FA\u4E26\u8FD4\u56DE\u6700\u5F8C\u5B89\u5168\u5CF6\uFF1B\u4E3B\u7DDA\u6A23\u672C\u8207\u5DF2\u4EA4\u4ED8\u968E\u6BB5\u4FDD\u7559\uFF0C\u4E0D\u52A0\u5931\u901F\u61F2\u7F70\u3002"}),this.emit("save"),!0):!1}saveData(){let e=this.state,t={...this.persisted,schemaVersion:ns,seed:e.seed,module:e.module,checkpoint:e.checkpoint,unlocked:[...e.unlocked],activated:[...e.activated],relics:[...e.relics],challenges:[...e.challenges],completedChallenges:[...e.completedChallenges],mainSamples:[...e.mainSamples],returnSamples:e.returnSamples,campaignCircuitStages:[...e.campaignCircuitStages],activeCampaignCircuit:e.activeCampaignCircuit,mode:e.mode,activeSeconds:e.activeSeconds,failed:e.status==="failed",failureReason:e.failureReason,courseStages:{...e.courseStages},cargoStability:e.cargoStability,cargoDamage:e.cargoDamage,elapsed:e.elapsed,segmentStart:e.segmentStart,stalls:e.stalls,assist:e.assist,usedAssist:e.usedAssist,routeStyle:e.routeStyle,completed:e.status==="complete"};if(e.status==="complete"&&this.campaignComplete()&&e.mode==="expedition"){let n=t.records[e.module];(!n||n.assisted&&!e.usedAssist||n.assisted===e.usedAssist&&e.elapsed<n.time)&&(t.records={...t.records,[e.module]:{time:e.elapsed,score:e.score,stalls:e.stalls,assisted:e.usedAssist}})}t.routeRecords={...t.routeRecords};for(let n of e.mode==="expedition"?e.routeTimes:[]){let s=`route-${n.mission}-${n.style}`,r=t.routeRecords[s];(!r||r.assisted&&!e.usedAssist||r.assisted===e.usedAssist&&n.seconds<r.time)&&(t.routeRecords[s]={time:n.seconds,assisted:e.usedAssist,module:e.module,seed:e.seed})}return this.persisted=hd(t),t}_planMainRejoin(){let e=this.state;if(e.activeCampaignCircuit!=null||e.status==="complete"||e.status==="failed")return;let t=Z.routes.find(s=>s.id===`route-${e.activated.length+1}-${e.routeStyle}`),n=e.activated.length===3?e.returnSamples:e.mainSamples[e.activated.length];if(n>=t.samples.length){e.mainTransit=e.checkpoint===t.to?[]:yo(e.checkpoint,t.to),e.mainTransitIndex=0,e.rejoinIndex=null;return}e.mainTransit=e.checkpoint===t.from?[]:yo(e.checkpoint,t.from),e.mainTransitIndex=0,e.rejoinIndex=n>0?0:null}_objective(){let e=this.state,t=Yt(ks[e.activated.length]||"island-camp");e.objective={islandId:t.id,name:t.name,step:e.activated.length+1,total:4,x:t.x,y:t.y,z:t.z,routeId:`route-${e.activated.length+1}-${e.routeStyle}`,text:e.activated.length<3?`\u62B5\u9054${t.name}\uFF0C\u5728\u89C0\u6E2C\u53F0\u65C1\u6309 E \u555F\u52D5`:"\u8FD4\u56DE\u6668\u98A8\u71DF\u5730\uFF0C\u5728\u71DF\u706B\u65C1\u6309 E \u5B8C\u6210\u9060\u5F81"};let n=e.mainTransit[e.mainTransitIndex];if(n&&e.activeCampaignCircuit==null){e.surveyHint={...n,mainTransit:!0,name:"\u4E3B\u7DDA\u5B89\u5168\u63A5\u99C1",step:e.mainTransitIndex+1,total:e.mainTransit.length,instruction:"\u6CBF\u5B89\u5168\u98A8\u6A19\u56DE\u5230\u71DF\u5730\u51FA\u767C\u7A7A\u57DF\uFF0C\u518D\u958B\u59CB\u65B0\u7248\u89C0\u6E2C\u3002"};return}let s=this.campaignStage();if(s){let c=Z.campaignCircuits[e.activeCampaignCircuit],h=e.campaignGate,u=h>=s.gates.length,f=u?Yt(s.toIslandId):s.gates[h];Object.assign(e.objective,{islandId:s.toIslandId,name:Yt(s.toIslandId).name,text:`\u7B2C ${e.activeCampaignCircuit+1} \u822A\u5340 / \u6E2C\u98A8 ${e.campaignCircuitStages[e.activeCampaignCircuit]+1}/3 / ${u?"\u843D\u5CF6\u4EA4\u4ED8":`\u822A\u9580 ${h+1}/9`}`}),e.surveyHint={...f,radius:u?12:f.radius,campaign:!0,landing:u,stageName:s.name,stage:e.campaignCircuitStages[e.activeCampaignCircuit]+1,stageTotal:3,step:h+1,total:10,instruction:u?"\u843D\u5230\u5CF6\u4E2D\u592E\u6309 E \u4EA4\u4ED8\u672C\u6BB5\u3002":f.instruction};return}let r=Z.routes.find(c=>c.id===e.objective.routeId),a=e.activated.length===3?e.returnSamples:e.mainSamples[e.activated.length]||0,o=e.rejoinIndex!=null&&e.rejoinIndex<a,l=r?.samples?.[o?e.rejoinIndex:a];e.surveyHint=l?{...l,step:a+1,total:r.samples.length,mission:e.activated.length+1}:null,e.surveyHint&&o&&Object.assign(e.surveyHint,{rejoin:!0,step:e.rejoinIndex+1,name:`\u98A8\u5ECA\u63A5\u56DE ${e.rejoinIndex+1}/${a}`,minSpeed:0,minEnergy:0,maxVerticalSpeed:void 0,heading:null,instruction:"\u6CBF\u5DF2\u5B8C\u6210\u7684\u4E2D\u5FC3\u7DDA\u822A\u6A19\u63A5\u56DE\u98A8\u5ECA\uFF1B\u65E2\u6709\u89C0\u6E2C\u4FDD\u7559\uFF0C\u4E0D\u9700\u91CD\u505A\u689D\u4EF6\u3002"}),e.surveyHint&&(e.objective.text=`${e.surveyHint.name} ${a+1}/${r.samples.length} \xB7 ${l.instruction}`)}_nearby(){let e=this.state,t=e.player;if(!t.grounded){e.nearby=null;return}let n=null;for(let o=0;o<Z.islands.length;o++){let l=Z.islands[o];if(ss(l,t)<(l.radius-1)**2&&Math.abs(t.y-l.y)<2.5){n=l;break}}let s=null;for(let o=0;o<Z.challenges.length;o++){let l=Z.challenges[o];if(l.id===e.activeChallenge){s=l;break}}let r=this.campaignStage()||this.courseStage(s),a=r&&(e.activeCampaignCircuit!=null?e.campaignGate:e.challengeProgress[s.id]||0)>=r.gates.length;if(n&&t.grounded&&ss(n,t)<169){let o=this.nearbyRecord;o.islandId=n.id,o.station=n.station,o.name=n.name,o.canInteract=r?!!a&&n.id===r.toIslandId:n.id===e.objective?.islandId&&!e.surveyHint&&!e.trackedHint,o.message=r?"E \xB7 \u4EA4\u4ED8\u6E2C\u98A8\u8CC7\u6599":n.id==="island-camp"?"E \xB7 \u8FD4\u56DE\u71DF\u5730":n.station?"E \xB7 \u555F\u52D5\u89C0\u6E2C\u53F0":"\u5B89\u5168\u88DC\u7D66\u5CF6",e.nearby=o}else e.nearby=null}interact(){let e=this.state;if(e.status!=="running")return!1;if(this._nearby(),!e.nearby)return this.emit("hint",{message:"\u5148\u5B89\u5168\u843D\u5730\uFF0C\u518D\u9760\u8FD1\u5CF6\u4E2D\u592E\u7684\u89C0\u6E2C\u53F0\u3002"}),!1;if(e.activeCampaignCircuit!=null){if(!e.nearby.canInteract)return this.emit("hint",{message:"\u5148\u5B8C\u6210\u4E5D\u5EA7\u5DE1\u6E2C\u822A\u9580\uFF0C\u518D\u5728\u6307\u5B9A\u5CF6\u4E2D\u592E\u843D\u5730\u6309 E\u3002"}),!1;let n=e.activeCampaignCircuit,s=this.campaignStage();return e.campaignCircuitStages[n]++,e.campaignGate=0,e.cargoDamage+=100-e.cargoStability,e.cargoStability=100,e.campaignCircuitStages[n]===3&&(e.activeCampaignCircuit=null,e.segmentStart=e.elapsed),this._objective(),this._nearby(),this._score(),this.emit("campaign-stage",{message:`${s.name}\u5DF2\u4EA4\u4ED8\u3002${this.campaignStage()?.description||"\u5DE1\u6E2C\u5B8C\u6210\uFF0C\u63A5\u7E8C\u4E3B\u7DDA\u91D1\u8272\u822A\u6A19\u3002"}`}),this.emit("save"),!0}if(e.activeChallenge){let n=Z.challenges.find(r=>r.id===e.activeChallenge),s=this.courseStage(n);return!s||!e.nearby.canInteract?(this.emit("hint",{message:"\u5148\u4F9D\u5E8F\u5B8C\u6210\u672C\u6BB5\u89C0\u6E2C\uFF0C\u518D\u843D\u5230\u4EA4\u4ED8\u5CF6\u4E2D\u592E\u3002"}),!1):(e.courseStages[n.id]=(e.courseStages[n.id]||0)+1,delete e.challengeProgress[n.id],e.activeChallenge=null,e.challengeHint=null,e.courseStages[n.id]>=n.stages.length?(e.challenges.includes(n.id)||e.challenges.push(n.id),e.completedChallenges.includes(n.id)||e.completedChallenges.push(n.id),this.emit("challenge",{id:n.id,name:n.name}),this._planMainRejoin()):(this.trackChallenge(n.id),this.emit("challenge-stage",{id:n.id,name:n.name,step:e.courseStages[n.id],total:n.stages.length,message:`${s.name}\u5DF2\u4EA4\u4ED8\u4E26\u4FDD\u5B58\u3002\u5F9E\u672C\u5CF6\u7684\u91D1\u74B0\u63A5\u7E8C\u4E0B\u4E00\u6BB5\uFF0C\u6216\u5148\u56DE\u4E3B\u7DDA\u3002`})),e.cargoDamage+=100-e.cargoStability,e.cargoStability=100,this._objective(),this._nearby(),this._score(),this.emit("save"),!0)}if(e.trackedHint)return this.emit("hint",{message:"\u76EE\u524D\u6B63\u524D\u5F80\u6E2C\u98A8\u9060\u5F81\u3002\u5148\u5B8C\u6210\u9060\u5F81\uFF0C\u6216\u9000\u51FA\u4E26\u8FD4\u56DE\u5B89\u5168\u5CF6\u5F8C\u4EA4\u4ED8\u4E3B\u7DDA\u3002"}),!1;let t=ks[e.activated.length];return e.nearby.islandId===t?e.surveyHint?(this.emit("hint",{message:`\u5C1A\u7F3A\u89C0\u6E2C ${e.surveyHint.step}/${e.surveyHint.total}\uFF1A${e.surveyHint.name}\u3002\u6CBF\u91D1\u8272\u822A\u6A19\u5B8C\u6210\u5F8C\u518D\u4EA4\u4ED8\u3002`}),!1):(e.activated.length===1&&(e.cargoDamage+=100-e.cargoStability),e.cargoStability=100,e.activated.push(t),e.segmentFailures=0,Number.isFinite(e.segmentStart)&&e.routeTimes.push({mission:e.activated.length,style:e.routeStyle,seconds:e.elapsed-e.segmentStart}),e.segmentStart=e.elapsed,e.activeCampaignCircuit=e.activated.length-1,e.campaignGate=0,this.emit("station",{islandId:t,index:e.activated.length,dialogue:Z.dialogues[e.activated.length-1]}),this._objective(),this._nearby(),this._score(),this.emit("save"),!0):e.nearby.islandId==="island-camp"&&this.campaignComplete()?(Number.isFinite(e.segmentStart)&&e.routeTimes.push({mission:4,style:e.routeStyle,seconds:e.elapsed-e.segmentStart}),e.status="complete",this._rating(),this.emit("complete",{rating:e.rating,score:e.score,ending:Z.ending}),this.emit("save"),!0):(this.emit("hint",{message:`\u4E0B\u4E00\u500B\u76EE\u6A19\uFF1A${e.objective.name}\u3002\u5DF2\u9EDE\u4EAE\u7684\u89C0\u6E2C\u53F0\u4E0D\u9700\u518D\u6B21\u555F\u52D5\u3002`}),!1)}_score(){let e=this.state;e.score=Math.max(0,Math.round(e.activated.length*300+e.relics.length*100+e.challenges.length*250+(e.status==="complete"?1500:0)-e.stalls*75-e.elapsed*.7))}_rating(){let e=this.state;this._score();let t=Z.relics.length,n=Z.challenges.length,r=e.relics.length>=t&&e.challenges.length>=n?"S":e.relics.length*3>=t*2?"A":e.relics.length*3>=t?"B":"C",a=e.relics.length<t?`\u518D\u627E\u51FA ${t-e.relics.length} \u4EFD\u6587\u660E\u788E\u7247`:e.challenges.length<n?`\u518D\u5B8C\u6210 ${n-e.challenges.length} \u500B\u6E2C\u98A8\u6311\u6230`:e.stalls?"\u6311\u6230\u96F6\u5931\u901F\u8FD4\u822A":"\u63DB\u4E0A\u53E6\u4E00\u500B\u6A21\u7D44\uFF0C\u6539\u5584\u822A\u7A0B\u6642\u9593";e.rating={speed:e.elapsed<1400?"S":e.elapsed<1700?"A":e.elapsed<2100?"B":"C",stability:e.stalls===0&&e.cargoDamage<20?"S":e.stalls<=2&&e.cargoDamage<65?"A":e.stalls<=5?"B":"C",exploration:r,assisted:e.usedAssist,next:a}}_recover(e){let t=this.state;t.activeCampaignCircuit!=null&&(t.checkpoint=this.campaignStage().fromIslandId);let n=Yt(t.checkpoint),s=t.activeChallenge||t.trackedHint?.id;if(t.cargoDamage+=100-t.cargoStability,t.cargoStability=100,t.activeChallenge){let r=t.activeChallenge;delete t.challengeProgress[r],t.activeChallenge=null,t.challengeHint=null,this.emit("challenge-reset",{id:r,reason:"stall",message:"\u672C\u6BB5\u6E2C\u98A8\u4E2D\u65B7\uFF1B\u5DF2\u4EA4\u4ED8\u968E\u6BB5\u4FDD\u7559\uFF0C\u56DE\u91D1\u74B0\u91CD\u8A66\u76EE\u524D\u968E\u6BB5\u3002"})}t.activeCampaignCircuit!=null&&(t.checkpoint=this.campaignStage().fromIslandId,t.campaignGate=0,this._objective()),this._returnToCheckpoint(),s?this.trackChallenge(s):t.activeCampaignCircuit==null&&(this._planMainRejoin(),this._objective()),t.stalls++,t.segmentFailures++,t.elapsed+=8,t.wind.length=0,t.hazard=null,t.lowEnergy=!1,this.emit("stall",{reason:e,islandId:n.id,penalty:8,message:`${e}\uFF0C\u5DF2\u56DE\u5230${n.name}\uFF1B\u672C\u6BB5\u52A0\u8A08 8 \u79D2\uFF0C\u788E\u7247\u4FDD\u7559\u3002`}),t.segmentFailures===3&&!t.assist&&this.emit("assist-offer",{message:"\u9019\u4E00\u6BB5\u5DF2\u5931\u901F\u4E09\u6B21\uFF0C\u53EF\u5728\u8A2D\u5B9A\u958B\u555F\u98A8\u7DDA\u8F14\u52A9\u3002"}),this._nearby(),this._score(),this.emit("save")}_collect(){let e=this.state,t=e.player;for(let l=0;l<Z.relics.length;l++){let c=Z.relics[l];!e.relics.includes(c.id)&&ss(t,c)<c.radius*c.radius&&Math.abs(t.y-c.y)<4&&(e.relics.push(c.id),this.emit("relic",{id:c.id,name:c.name,text:c.text}),this.emit("save"))}if(!t.gliding)return;if(e.activeCampaignCircuit!=null){let l=this.campaignStage();e.campaignGate<l.gates.length&&this._sampleSatisfied(l.gates[e.campaignGate])&&(e.campaignGate++,this.emit("challenge-gate",{id:l.id,step:e.campaignGate,total:9,message:[1,4,7].includes(e.campaignGate)?`${l.name} ${e.campaignGate}/9 \xB7 ${l.description}`:null}),this._objective());return}if(!e.activeChallenge){if(e.trackedHint?.transit&&this._sampleSatisfied(e.trackedHint)){let h=Z.challenges.find(u=>u.id===e.trackedHint.id);e.transitIndex++,this._trackedTarget(h)}if(!e.trackedHint&&e.surveyHint&&this._sampleSatisfied(e.surveyHint)){let h=e.surveyHint;h.mainTransit?e.mainTransitIndex++:h.rejoin?e.rejoinIndex++:e.activated.length===3?e.returnSamples++:e.mainSamples[e.activated.length]++,this.emit("survey",{id:h.id,name:h.name,step:h.step,total:h.total,message:`${h.name}\u5DF2\u8A18\u9304 \xB7 ${h.step}/${h.total}`}),this._objective(),this.emit("save")}if(this.suppressedChallengeEntries.size)for(let h of this.suppressedChallengeEntries){let u=Z.challenges.find(d=>d.id===h),f=this.courseEntry(u);(t.x-f.x)**2+(t.y-f.y)**2+(t.z-f.z)**2>(f.radius+4)**2&&this.suppressedChallengeEntries.delete(h)}let l=null;if(e.trackedHint?.entry){for(let h of Z.challenges)if(h.id===e.trackedHint.id&&!e.challenges.includes(h.id)&&!this.suppressedChallengeEntries.has(h.id)&&this._sampleSatisfied(this.courseEntry(h))){l=h;break}}if(!l)return;(e.courseStages[l.id]||0)>=(l.stages?.length||1/0)&&(e.courseStages[l.id]=0),e.activeChallenge=l.id,e.challengeProgress[l.id]=0,e.trackedHint=null,e.transitWaypoints=[],e.transitIndex=0,e.cargoDamage+=100-e.cargoStability,e.cargoStability=100,this._challengeHint(l);let c=this.courseStage(l);this.emit("challenge-start",{id:l.id,name:l.name,step:0,total:(c?.gates||l.gates).length+1,message:c?`${c.name}\uFF1A${c.description}`:l.description});return}let n=null;for(let l of Z.challenges)if(l.id===e.activeChallenge){n=l;break}let s=this.courseStage(n),r=s?.gates||n.gates,a=e.challengeProgress[n.id],o=r[a]||(s?null:n);o&&this._sampleSatisfied(o)&&(a<r.length?(e.challengeProgress[n.id]++,this.emit("challenge-gate",{id:n.id,name:n.name,step:a+1,total:r.length+1}),this._challengeHint(n)):(e.challengeProgress[n.id]=r.length+1,e.challenges.push(n.id),e.completedChallenges.includes(n.id)||e.completedChallenges.push(n.id),t.energy=Math.min(100,t.energy+15),e.activeChallenge=null,e.challengeHint=null,this.emit("challenge",{id:n.id,name:n.name}),this.emit("save")))}_sampleSatisfied(e){if(!e)return!1;let t=this.player,n=t.x-e.x,s=t.y-e.y,r=t.z-e.z;if(n*n+s*s+r*r>=e.radius*e.radius)return!1;let a=wt(t.vx,t.vz);if(a<(e.minSpeed||0)||a>(e.maxSpeed??1/0)||t.energy<(e.minEnergy||0)||Number.isFinite(e.maxVerticalSpeed)&&Math.abs(t.vy)>e.maxVerticalSpeed)return!1;if(e.heading){let o=wt(e.heading.x,e.heading.z);if(a<1||(t.vx*e.heading.x+t.vz*e.heading.z)/(a*o)<(e.heading.minDot??.5))return!1}return!0}_challengeHint(e){let t=this.state,n=this.courseStage(e),s=n?.gates||e.gates,r=t.challengeProgress[e.id],a=n&&r>=s.length,o=s[r]||(a?{...Yt(n.toIslandId),radius:12,instruction:"\u5B89\u5168\u843D\u5730\uFF0C\u8D70\u5230\u5CF6\u4E2D\u592E\u6309 E \u4EA4\u4ED8\u3002"}:e);t.challengeHint={...o,id:e.id,name:e.name,stageName:n?.name,stage:(t.courseStages[e.id]||0)+1,stageTotal:e.stages?.length||1,step:r+1,total:s.length+1,returning:r===s.length,landing:!!a}}step(e={},t=1/60){let n=this.state,s=n.player;if(n.status!=="running"||!Number.isFinite(t)||t<=0){this.syncPlayerMirror();return}if(t=Math.min(t,.1),n.activeSeconds+=t,n.elapsed+=t,n.mode==="expedition"&&n.activeSeconds+1e-8>=kr){n.activeSeconds=kr,this._fail("weather-window"),this.syncPlayerMirror();return}let r=this.module,a=Wr(Number(e.x)||0,-1,1),o=Wr(Number(e.z)||0,-1,1),l=wt(a,o);l>1&&(a/=l,o/=l,l=1),e.glide&&(s.grounded?(s.grounded=!1,s.gliding=!0,s.vy=15,s.y+=.15,this.emit("glide",{open:!0,requestId:e.requestId||0})):(s.gliding=!s.gliding,this.emit("glide",{open:s.gliding,requestId:e.requestId||0})));let c=s.x,h=s.z,u=s.y,f=s.vx,d=s.vz,p=wt(s.vx,s.vz),y=n.stalls;if(s.braking=!!e.brake,s.grounded){s.vx=a*10,s.vz=o*10,s.vy=0,s.energy=Math.min(100,s.energy+t*28),s.x+=s.vx*t,s.z+=s.vz*t;let g=null;for(let m=0;m<Z.islands.length;m++){let x=Z.islands[m];if(ss(x,s)<=(x.radius-1.5)**2&&Math.abs(s.y-x.y)<2){g=x;break}}g||(s.grounded=!1,s.gliding=!1,s.vy=0,this.emit("edge",{message:"\u5DF2\u96E2\u958B\u5CF6\u7DE3\uFF0C\u6309\u5C55\u5E06\u63A5\u4F4F\u98A8\uFF01"})),n.wind.length=0,n.hazard=null}else{n.airTime+=t;let g=null;if(n.activeCampaignCircuit!=null)g=Z.campaignCircuits[n.activeCampaignCircuit];else for(let ne=0;ne<Z.challenges.length;ne++)if(Z.challenges[ne].id===n.activeChallenge){g=Z.challenges[ne];break}let m=this.campaignStage()||this.courseStage(g),x=n.activeCampaignCircuit!=null?n.campaignGate:g?n.challengeProgress[g.id]:-1,v=n.wind[0],_=this.windForces;_[Qi]=_[es]=_[ho]=_[uo]=_[Hr]=_[Vr]=0;let E=l>.06?a/l:Math.sin(s.heading),A=l>.06?o/l:-Math.cos(s.heading),C=g?2:n.trackedHint||n.mainTransit[n.mainTransitIndex]||n.routeStyle==="safe"?0:1,P=n.seed%1009/1009*Math.PI*2;_[$c]=E,_[Yc]=A,_[Zc]=n.elapsed,_[Jc]=P,Kc(this.routePhysics[C],s,-1,r.id==="tailwind",_,n.wind),m&&Kc(this.stagePhysics.get(m.id),s,x,r.id==="tailwind",_,n.wind),n.wind.length=_[Vr];let b=_[Qi],S=_[es],I=_[ho],N=_[uo],H=_[Hr];n.wind[0]&&n.wind[0]!==v&&this.emit("wind",{wind:n.wind[0]}),n.hazard=null;let X=0,D=m?.hazard||g?.hazard;for(let ne=0;ne<Z.hazards.length+(D?1:0);ne++){let se=ne<Z.hazards.length?Z.hazards[ne]:D;ss(se,s)<se.radius*se.radius&&s.y>=se.y&&s.y<=se.y+se.height&&(n.hazard=se.type,se.type==="thunder"&&Math.sin(n.elapsed/se.period*Math.PI*2+n.seed%19)>.15&&(X=9))}let z=s.braking?5.2:s.gliding?16.2*r.speed+H:10,Y=1-Math.exp(-t*(s.braking?7:2.8*r.turn));if(s.vx+=(E*z+(s.braking?0:I)-s.vx)*Y,s.vz+=(A*z+(s.braking?0:N)-s.vz)*Y,s.gliding){let ne=s.braking?-7:-1.75+b+(n.assist&&s.y<n.objective.y+8?3:0);s.vy+=(ne-s.vy)*(1-Math.exp(-t*2));let se=l>.06&&p>5?Math.abs(s.vx/Math.max(1,p)-E)*1.5:0,De=(3.2*r.energy+se+X)*(n.assist?.6:1);s.energy=Wr(s.energy+((s.braking?0:S)-De)*t,0,100);let ke=s.energy<=Math.max(6.4,(De-S)*2);ke&&!n.lowEnergy&&this.emit("low-energy",{message:"\u5E06\u80FD\u91CF\u4E0D\u8DB3\uFF1A\u7ACB\u5373\u9032\u5165\u71B1\u6D41\uFF0C\u6216\u6E1B\u901F\u843D\u5CF6\u3002"}),n.lowEnergy=ke}else s.vy-=16*t,s.vy=Math.max(-25,s.vy);s.x+=s.vx*t,s.z+=s.vz*t,s.y+=s.vy*t;let k=null;for(let ne=0;ne<Z.islands.length;ne++){let se=Z.islands[ne];if(ss(se,s)<=(se.radius-1.5)**2&&u>=se.y-.4&&s.y<=se.y+.1&&s.vy<=0){k=se;break}}if(k){let ne=wt(s.vx,s.vz)<8.5;Object.assign(s,{y:k.y,vy:0,grounded:!0,gliding:!1,energy:Math.min(100,s.energy+(ne?20:7))}),this.syncPlayerMirror(),n.checkpoint=k.id,n.lastLanding={islandId:k.id,precise:ne},n.unlocked.includes(k.id)||n.unlocked.push(k.id),this.emit("land",{islandId:k.id,name:k.name,precise:ne}),this.emit("save")}else for(let ne=0;ne<Z.islands.length;ne++){let se=Z.islands[ne],De=se.y-s.y;if(De<=.1||De>=38)continue;let ke=se.radius*Math.max(.15,1-Math.max(0,De-2)/43)+.75,Qe=ss(s,se);if(Qe>=ke*ke)continue;let Xe=Math.sqrt(Qe),$=Xe>.001?(s.x-se.x)/Xe:1,ee=Xe>.001?(s.z-se.z)/Xe:0;s.x=se.x+$*ke,s.z=se.z+ee*ke;let Me=s.vx*$+s.vz*ee;Me<0&&(s.vx-=Me*$,s.vz-=Me*ee),this.syncPlayerMirror()}if((g?g.kind==="crosswind"||g.kind==="stability":n.activated.length===1)&&s.gliding&&p>5){let ne=wt(s.vx,s.vz),se=Math.acos(Wr((f*s.vx+d*s.vz)/Math.max(.01,p*ne),-1,1))/t,De=Math.max(0,se-.85)*4+Math.max(0,-s.vy-5)*.5;n.cargoStability=Wr(n.cargoStability-De*t,0,100)}!s.grounded&&(s.y<-55||s.energy<=0||s.x*s.x+s.z*s.z>(Z.boundsRadius||1e3)**2)&&this._recover(s.energy<=0?"\u5E06\u80FD\u91CF\u8017\u76E1":"\u96E2\u958B\u5B89\u5168\u822A\u57DF")}s.vx*s.vx+s.vz*s.vz>.25&&(s.heading=Math.atan2(s.vx,-s.vz)),n.stalls===y&&(n.distance+=wt(s.x-c,s.z-h)),this._collect(),this._nearby(),this._score(),this.syncPlayerMirror()}};var Kd=0,zh=1,jd=2;var kh=1,vl=2,ni=3,gi=0,Zt=1,Dn=2,bi=0,fs=1,Hh=2,Vh=3,Gh=4,Qd=5,ki=100,ef=101,tf=102,nf=103,sf=104,rf=200,af=201,of=202,lf=203,$o=204,Yo=205,cf=206,hf=207,uf=208,df=209,ff=210,pf=211,mf=212,gf=213,yf=214,Ml=0,Sl=1,bl=2,ps=3,wl=4,El=5,Tl=6,Al=7,Wh=0,xf=1,_f=2,wi=0,vf=1,Mf=2,Sf=3,Cl=4,bf=5,wf=6,Ef=7,Ch="attached",Tf="detached",Xh=300,ws=301,Es=302,Rl=303,Il=304,Va=306,Zo=1e3,zi=1001,Jo=1002,mn=1003,Af=1004;var Ga=1005;var kn=1006,Pl=1007;var Gi=1008;var qn=1009,qh=1010,$h=1011,xr=1012,Ll=1013,Wi=1014,Un=1015,_r=1016,Dl=1017,Ul=1018,vr=1020,Yh=35902,Zh=35899,Jh=1021,Kh=1022,Cn=1023,rr=1026,Mr=1027,Nl=1028,Fl=1029,jh=1030,Ol=1031;var Bl=1033,Wa=33776,Xa=33777,qa=33778,$a=33779,zl=35840,kl=35841,Hl=35842,Vl=35843,Gl=36196,Wl=37492,Xl=37496,ql=37808,$l=37809,Yl=37810,Zl=37811,Jl=37812,Kl=37813,jl=37814,Ql=37815,ec=37816,tc=37817,nc=37818,ic=37819,sc=37820,rc=37821,ac=36492,oc=36494,lc=36495,cc=36283,hc=36284,uc=36285,dc=36286,fc=2200,Cf=2201,Rf=2202,ia=2300,Ko=2301,qo=2302,hs=2400,us=2401,sa=2402,pc=2500,If=2501;var Pf=3200,Lf=3201;var Qh=0,Df=1,Ei="",ln="srgb",ms="srgb-linear",ra="linear",ct="srgb";var cs=7680;var Rh=519,Uf=512,Nf=513,Ff=514,eu=515,Of=516,Bf=517,zf=518,kf=519,Ih=35044;var tu="300 es",zn=2e3,aa=2001;var Kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ud=1234567,Qr=Math.PI/180,ar=180/Math.PI;function Ti(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(jt[i&255]+jt[i>>8&255]+jt[i>>16&255]+jt[i>>24&255]+"-"+jt[e&255]+jt[e>>8&255]+"-"+jt[e>>16&15|64]+jt[e>>24&255]+"-"+jt[t&63|128]+jt[t>>8&255]+"-"+jt[t>>16&255]+jt[t>>24&255]+jt[n&255]+jt[n>>8&255]+jt[n>>16&255]+jt[n>>24&255]).toLowerCase()}function je(i,e,t){return Math.max(e,Math.min(t,i))}function nu(i,e){return(i%e+e)%e}function gg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function yg(i,e,t){return i!==e?(t-i)/(e-i):0}function ea(i,e,t){return(1-t)*i+t*e}function xg(i,e,t,n){return ea(i,e,1-Math.exp(-t*n))}function _g(i,e=1){return e-Math.abs(nu(i,e*2)-e)}function vg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Mg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Sg(i,e){return i+Math.floor(Math.random()*(e-i+1))}function bg(i,e){return i+Math.random()*(e-i)}function wg(i){return i*(.5-Math.random())}function Eg(i){i!==void 0&&(ud=i);let e=ud+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Tg(i){return i*Qr}function Ag(i){return i*ar}function Cg(i){return(i&i-1)===0&&i!==0}function Rg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ig(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Pg(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),f=a((e-n)/2),d=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*d,o*c);break;case"YXY":i.set(l*d,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ir(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function on(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var mc={DEG2RAD:Qr,RAD2DEG:ar,generateUUID:Ti,clamp:je,euclideanModulo:nu,mapLinear:gg,inverseLerp:yg,lerp:ea,damp:xg,pingpong:_g,smoothstep:vg,smootherstep:Mg,randInt:Sg,randFloat:bg,randFloatSpread:wg,seededRandom:Eg,degToRad:Tg,radToDeg:Ag,isPowerOfTwo:Cg,ceilPowerOfTwo:Rg,floorPowerOfTwo:Ig,setQuaternionFromProperEuler:Pg,normalize:on,denormalize:ir},ge=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},cn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],d=r[a+1],p=r[a+2],y=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=d,e[t+2]=p,e[t+3]=y;return}if(u!==y||l!==f||c!==d||h!==p){let g=1-o,m=l*f+c*d+h*p+u*y,x=m>=0?1:-1,v=1-m*m;if(v>Number.EPSILON){let E=Math.sqrt(v),A=Math.atan2(E,m*x);g=Math.sin(g*A)/E,o=Math.sin(o*A)/E}let _=o*x;if(l=l*g+f*_,c=c*g+d*_,h=h*g+p*_,u=u*g+y*_,g===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-o*d,e[t+2]=c*p+h*d+o*f-l*u,e[t+3]=h*p-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),f=l(n/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return eh.copy(this).projectOnVector(e),this.sub(eh)}reflect(e){return this.sub(eh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},eh=new L,dd=new cn,qe=class i{constructor(e,t,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],y=s[0],g=s[3],m=s[6],x=s[1],v=s[4],_=s[7],E=s[2],A=s[5],C=s[8];return r[0]=a*y+o*x+l*E,r[3]=a*g+o*v+l*A,r[6]=a*m+o*_+l*C,r[1]=c*y+h*x+u*E,r[4]=c*g+h*v+u*A,r[7]=c*m+h*_+u*C,r[2]=f*y+d*x+p*E,r[5]=f*g+d*v+p*A,r[8]=f*m+d*_+p*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=t*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return e[0]=u*y,e[1]=(s*c-h*n)*y,e[2]=(o*n-s*a)*y,e[3]=f*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=d*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(th.makeScale(e,t)),this}rotate(e){return this.premultiply(th.makeRotation(-e)),this}translate(e,t){return this.premultiply(th.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},th=new qe;function iu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function oa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hf(){let i=oa("canvas");return i.style.display="block",i}var fd={};function or(i){i in fd||(fd[i]=!0,console.warn(i))}function Vf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var pd=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),md=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Lg(){let i={enabled:!0,workingColorSpace:ms,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=sr(s.r),s.g=sr(s.g),s.b=sr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ei?ra:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return or("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return or("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ms]:{primaries:e,whitePoint:n,transfer:ra,toXYZ:pd,fromXYZ:md,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:pd,fromXYZ:md,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),i}var rt=Lg();function mi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function sr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ws,jo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ws===void 0&&(Ws=oa("canvas")),Ws.width=e.width,Ws.height=e.height;let s=Ws.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ws}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=oa("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=mi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(mi(t[n]/255)*255):t[n]=mi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Dg=0,lr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Dg++}),this.uuid=Ti(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(nh(s[a].image)):r.push(nh(s[a]))}else r=nh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function nh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Ug=0,ih=new L,gn=class i extends Kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=zi,s=zi,r=kn,a=Gi,o=Cn,l=qn,c=i.DEFAULT_ANISOTROPY,h=Ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ug++}),this.uuid=Ti(),this.name="",this.source=new lr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ge(0,0),this.repeat=new ge(1,1),this.center=new ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ih).x}get height(){return this.source.getSize(ih).y}get depth(){return this.source.getSize(ih).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Zo:e.x=e.x-Math.floor(e.x);break;case zi:e.x=e.x<0?0:1;break;case Jo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Zo:e.y=e.y-Math.floor(e.y);break;case zi:e.y=e.y<0?0:1;break;case Jo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=Xh;gn.DEFAULT_ANISOTROPY=1;var vt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],y=l[2],g=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+y)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(c+1)/2,_=(d+1)/2,E=(m+1)/2,A=(h+f)/4,C=(u+y)/4,P=(p+g)/4;return v>_&&v>E?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=A/n,r=C/n):_>E?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=A/s,r=P/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=C/r,s=P/r),this.set(n,s,r,t),this}let x=Math.sqrt((g-p)*(g-p)+(u-y)*(u-y)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(g-p)/x,this.y=(u-y)/x,this.z=(f-h)/x,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Qo=class extends Kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new vt(0,0,e,t),this.scissorTest=!1,this.viewport=new vt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new gn(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:kn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new lr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},jn=class extends Qo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},la=class extends gn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=mn,this.minFilter=mn,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var el=class extends gn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=mn,this.minFilter=mn,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Hn=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Fn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Fn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Fn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Fn):Fn.fromBufferAttribute(r,a),Fn.applyMatrix4(e.matrixWorld),this.expandByPoint(Fn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),xo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),xo.copy(n.boundingBox)),xo.applyMatrix4(e.matrixWorld),this.union(xo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Fn),Fn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Xr),_o.subVectors(this.max,Xr),Xs.subVectors(e.a,Xr),qs.subVectors(e.b,Xr),$s.subVectors(e.c,Xr),Li.subVectors(qs,Xs),Di.subVectors($s,qs),rs.subVectors(Xs,$s);let t=[0,-Li.z,Li.y,0,-Di.z,Di.y,0,-rs.z,rs.y,Li.z,0,-Li.x,Di.z,0,-Di.x,rs.z,0,-rs.x,-Li.y,Li.x,0,-Di.y,Di.x,0,-rs.y,rs.x,0];return!sh(t,Xs,qs,$s,_o)||(t=[1,0,0,0,1,0,0,0,1],!sh(t,Xs,qs,$s,_o))?!1:(vo.crossVectors(Li,Di),t=[vo.x,vo.y,vo.z],sh(t,Xs,qs,$s,_o))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Fn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Fn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},hi=[new L,new L,new L,new L,new L,new L,new L,new L],Fn=new L,xo=new Hn,Xs=new L,qs=new L,$s=new L,Li=new L,Di=new L,rs=new L,Xr=new L,_o=new L,vo=new L,as=new L;function sh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){as.fromArray(i,r);let o=s.x*Math.abs(as.x)+s.y*Math.abs(as.y)+s.z*Math.abs(as.z),l=e.dot(as),c=t.dot(as),h=n.dot(as);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ng=new Hn,qr=new L,rh=new L,yn=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Ng.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qr.subVectors(e,this.center);let t=qr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(qr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(rh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qr.copy(e.center).add(rh)),this.expandByPoint(qr.copy(e.center).sub(rh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ui=new L,ah=new L,Mo=new L,Ui=new L,oh=new L,So=new L,lh=new L,Qn=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ui)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ui.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ui.copy(this.origin).addScaledVector(this.direction,t),ui.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ah.copy(e).add(t).multiplyScalar(.5),Mo.copy(t).sub(e).normalize(),Ui.copy(this.origin).sub(ah);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Mo),o=Ui.dot(this.direction),l=-Ui.dot(Mo),c=Ui.lengthSq(),h=Math.abs(1-a*a),u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let y=1/h;u*=y,f*=y,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ah).addScaledVector(Mo,f),d}intersectSphere(e,t){ui.subVectors(e.center,this.origin);let n=ui.dot(this.direction),s=ui.dot(ui)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ui)!==null}intersectTriangle(e,t,n,s,r){oh.subVectors(t,e),So.subVectors(n,e),lh.crossVectors(oh,So);let a=this.direction.dot(lh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ui.subVectors(this.origin,e);let l=o*this.direction.dot(So.crossVectors(Ui,So));if(l<0)return null;let c=o*this.direction.dot(oh.cross(Ui));if(c<0||l+c>a)return null;let h=-o*Ui.dot(lh);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ze=class i{constructor(e,t,n,s,r,a,o,l,c,h,u,f,d,p,y,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,f,d,p,y,g)}set(e,t,n,s,r,a,o,l,c,h,u,f,d,p,y,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Ys.setFromMatrixColumn(e,0).length(),r=1/Ys.setFromMatrixColumn(e,1).length(),a=1/Ys.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-y*c,t[9]=-o*l,t[2]=y-f*c,t[6]=p+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,y=c*u;t[0]=f+y*o,t[4]=p*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-p,t[6]=y+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,y=c*u;t[0]=f-y*o,t[4]=-a*u,t[8]=p+d*o,t[1]=d+p*o,t[5]=a*h,t[9]=y-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+y,t[1]=l*u,t[5]=y*c+f,t[9]=d*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=y-f*u,t[8]=p*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-y*u}else if(e.order==="XZY"){let f=a*l,d=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+y,t[5]=a*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=o*h,t[10]=y*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Fg,e,Og)}lookAt(e,t,n){let s=this.elements;return Mn.subVectors(e,t),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),Ni.crossVectors(n,Mn),Ni.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),Ni.crossVectors(n,Mn)),Ni.normalize(),bo.crossVectors(Mn,Ni),s[0]=Ni.x,s[4]=bo.x,s[8]=Mn.x,s[1]=Ni.y,s[5]=bo.y,s[9]=Mn.y,s[2]=Ni.z,s[6]=bo.z,s[10]=Mn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],y=n[6],g=n[10],m=n[14],x=n[3],v=n[7],_=n[11],E=n[15],A=s[0],C=s[4],P=s[8],b=s[12],S=s[1],I=s[5],N=s[9],H=s[13],X=s[2],D=s[6],z=s[10],Y=s[14],k=s[3],ae=s[7],ne=s[11],se=s[15];return r[0]=a*A+o*S+l*X+c*k,r[4]=a*C+o*I+l*D+c*ae,r[8]=a*P+o*N+l*z+c*ne,r[12]=a*b+o*H+l*Y+c*se,r[1]=h*A+u*S+f*X+d*k,r[5]=h*C+u*I+f*D+d*ae,r[9]=h*P+u*N+f*z+d*ne,r[13]=h*b+u*H+f*Y+d*se,r[2]=p*A+y*S+g*X+m*k,r[6]=p*C+y*I+g*D+m*ae,r[10]=p*P+y*N+g*z+m*ne,r[14]=p*b+y*H+g*Y+m*se,r[3]=x*A+v*S+_*X+E*k,r[7]=x*C+v*I+_*D+E*ae,r[11]=x*P+v*N+_*z+E*ne,r[15]=x*b+v*H+_*Y+E*se,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],y=e[7],g=e[11],m=e[15];return p*(+r*l*u-s*c*u-r*o*f+n*c*f+s*o*d-n*l*d)+y*(+t*l*d-t*c*f+r*a*f-s*a*d+s*c*h-r*l*h)+g*(+t*c*u-t*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+m*(-s*o*h-t*l*u+t*o*f+s*a*u-n*a*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],y=e[13],g=e[14],m=e[15],x=u*g*c-y*f*c+y*l*d-o*g*d-u*l*m+o*f*m,v=p*f*c-h*g*c-p*l*d+a*g*d+h*l*m-a*f*m,_=h*y*c-p*u*c+p*o*d-a*y*d-h*o*m+a*u*m,E=p*u*l-h*y*l-p*o*f+a*y*f+h*o*g-a*u*g,A=t*x+n*v+s*_+r*E;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/A;return e[0]=x*C,e[1]=(y*f*r-u*g*r-y*s*d+n*g*d+u*s*m-n*f*m)*C,e[2]=(o*g*r-y*l*r+y*s*c-n*g*c-o*s*m+n*l*m)*C,e[3]=(u*l*r-o*f*r-u*s*c+n*f*c+o*s*d-n*l*d)*C,e[4]=v*C,e[5]=(h*g*r-p*f*r+p*s*d-t*g*d-h*s*m+t*f*m)*C,e[6]=(p*l*r-a*g*r-p*s*c+t*g*c+a*s*m-t*l*m)*C,e[7]=(a*f*r-h*l*r+h*s*c-t*f*c-a*s*d+t*l*d)*C,e[8]=_*C,e[9]=(p*u*r-h*y*r-p*n*d+t*y*d+h*n*m-t*u*m)*C,e[10]=(a*y*r-p*o*r+p*n*c-t*y*c-a*n*m+t*o*m)*C,e[11]=(h*o*r-a*u*r-h*n*c+t*u*c+a*n*d-t*o*d)*C,e[12]=E*C,e[13]=(h*y*s-p*u*s+p*n*f-t*y*f-h*n*g+t*u*g)*C,e[14]=(p*o*s-a*y*s-p*n*l+t*y*l+a*n*g-t*o*g)*C,e[15]=(a*u*s-h*o*s+h*n*l-t*u*l-a*n*f+t*o*f)*C,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,y=a*h,g=a*u,m=o*u,x=l*c,v=l*h,_=l*u,E=n.x,A=n.y,C=n.z;return s[0]=(1-(y+m))*E,s[1]=(d+_)*E,s[2]=(p-v)*E,s[3]=0,s[4]=(d-_)*A,s[5]=(1-(f+m))*A,s[6]=(g+x)*A,s[7]=0,s[8]=(p+v)*C,s[9]=(g-x)*C,s[10]=(1-(f+y))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Ys.set(s[0],s[1],s[2]).length(),a=Ys.set(s[4],s[5],s[6]).length(),o=Ys.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],On.copy(this);let c=1/r,h=1/a,u=1/o;return On.elements[0]*=c,On.elements[1]*=c,On.elements[2]*=c,On.elements[4]*=h,On.elements[5]*=h,On.elements[6]*=h,On.elements[8]*=u,On.elements[9]*=u,On.elements[10]*=u,t.setFromRotationMatrix(On),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=zn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),p,y;if(l)p=r/(a-r),y=a*r/(a-r);else if(o===zn)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===aa)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=zn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),p,y;if(l)p=1/(a-r),y=a/(a-r);else if(o===zn)p=-2/(a-r),y=-(a+r)/(a-r);else if(o===aa)p=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ys=new L,On=new Ze,Fg=new L(0,0,0),Og=new L(1,1,1),Ni=new L,bo=new L,Mn=new L,gd=new Ze,yd=new cn,bn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yd.setFromEuler(this),this.setFromQuaternion(yd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};bn.DEFAULT_ORDER="XYZ";var cr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Bg=0,xd=new L,Zs=new cn,di=new Ze,wo=new L,$r=new L,zg=new L,kg=new cn,_d=new L(1,0,0),vd=new L(0,1,0),Md=new L(0,0,1),Sd={type:"added"},Hg={type:"removed"},Js={type:"childadded",child:null},ch={type:"childremoved",child:null},Mt=class i extends Kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bg++}),this.uuid=Ti(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new bn,n=new cn,s=new L(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ze},normalMatrix:{value:new qe}}),this.matrix=new Ze,this.matrixWorld=new Ze,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new cr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.multiply(Zs),this}rotateOnWorldAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.premultiply(Zs),this}rotateX(e){return this.rotateOnAxis(_d,e)}rotateY(e){return this.rotateOnAxis(vd,e)}rotateZ(e){return this.rotateOnAxis(Md,e)}translateOnAxis(e,t){return xd.copy(e).applyQuaternion(this.quaternion),this.position.add(xd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(_d,e)}translateY(e){return this.translateOnAxis(vd,e)}translateZ(e){return this.translateOnAxis(Md,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wo.copy(e):wo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),$r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt($r,wo,this.up):di.lookAt(wo,$r,this.up),this.quaternion.setFromRotationMatrix(di),s&&(di.extractRotation(s.matrixWorld),Zs.setFromRotationMatrix(di),this.quaternion.premultiply(Zs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sd),Js.child=e,this.dispatchEvent(Js),Js.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Hg),ch.child=e,this.dispatchEvent(ch),ch.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sd),Js.child=e,this.dispatchEvent(Js),Js.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,e,zg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,kg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Mt.DEFAULT_UP=new L(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Bn=new L,fi=new L,hh=new L,pi=new L,Ks=new L,js=new L,bd=new L,uh=new L,dh=new L,fh=new L,ph=new vt,mh=new vt,gh=new vt,Bi=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Bn.subVectors(e,t),s.cross(Bn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Bn.subVectors(s,t),fi.subVectors(n,t),hh.subVectors(e,t);let a=Bn.dot(Bn),o=Bn.dot(fi),l=Bn.dot(hh),c=fi.dot(fi),h=fi.dot(hh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,pi)===null?!1:pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,pi.x),l.addScaledVector(a,pi.y),l.addScaledVector(o,pi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return ph.setScalar(0),mh.setScalar(0),gh.setScalar(0),ph.fromBufferAttribute(e,t),mh.fromBufferAttribute(e,n),gh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(ph,r.x),a.addScaledVector(mh,r.y),a.addScaledVector(gh,r.z),a}static isFrontFacing(e,t,n,s){return Bn.subVectors(n,t),fi.subVectors(e,t),Bn.cross(fi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Bn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),Bn.cross(fi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Ks.subVectors(s,n),js.subVectors(r,n),uh.subVectors(e,n);let l=Ks.dot(uh),c=js.dot(uh);if(l<=0&&c<=0)return t.copy(n);dh.subVectors(e,s);let h=Ks.dot(dh),u=js.dot(dh);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Ks,a);fh.subVectors(e,r);let d=Ks.dot(fh),p=js.dot(fh);if(p>=0&&d<=p)return t.copy(r);let y=d*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(js,o);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return bd.subVectors(r,s),o=(u-h)/(u-h+(d-p)),t.copy(s).addScaledVector(bd,o);let m=1/(g+y+f);return a=y*m,o=f*m,t.copy(n).addScaledVector(Ks,a).addScaledVector(js,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Gf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fi={h:0,s:0,l:0},Eo={h:0,s:0,l:0};function yh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ve=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,rt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=rt.workingColorSpace){if(e=nu(e,1),t=je(t,0,1),n=je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=yh(a,r,e+1/3),this.g=yh(a,r,e),this.b=yh(a,r,e-1/3)}return rt.colorSpaceToWorking(this,s),this}setStyle(e,t=ln){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ln){let n=Gf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=mi(e.r),this.g=mi(e.g),this.b=mi(e.b),this}copyLinearToSRGB(e){return this.r=sr(e.r),this.g=sr(e.g),this.b=sr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ln){return rt.workingToColorSpace(Qt.copy(this),e),Math.round(je(Qt.r*255,0,255))*65536+Math.round(je(Qt.g*255,0,255))*256+Math.round(je(Qt.b*255,0,255))}getHexString(e=ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=rt.workingColorSpace){rt.workingToColorSpace(Qt.copy(this),t);let n=Qt.r,s=Qt.g,r=Qt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=rt.workingColorSpace){return rt.workingToColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=ln){rt.workingToColorSpace(Qt.copy(this),e);let t=Qt.r,n=Qt.g,s=Qt.b;return e!==ln?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Fi),this.setHSL(Fi.h+e,Fi.s+t,Fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Fi),e.getHSL(Eo);let n=ea(Fi.h,Eo.h,t),s=ea(Fi.s,Eo.s,t),r=ea(Fi.l,Eo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qt=new Ve;Ve.NAMES=Gf;var Vg=0,ei=class extends Kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Vg++}),this.uuid=Ti(),this.name="",this.type="Material",this.blending=fs,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$o,this.blendDst=Yo,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cs,this.stencilZFail=cs,this.stencilZPass=cs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==fs&&(n.blending=this.blending),this.side!==gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==$o&&(n.blendSrc=this.blendSrc),this.blendDst!==Yo&&(n.blendDst=this.blendDst),this.blendEquation!==ki&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ps&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Rh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==cs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==cs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==cs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},wn=class extends ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.combine=Wh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Nt=new L,To=new ge,Gg=0,Lt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ih,this.updateRanges=[],this.gpuType=Un,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)To.fromBufferAttribute(this,t),To.applyMatrix3(e),this.setXY(t,To.x,To.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix3(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix4(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.applyNormalMatrix(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Nt.fromBufferAttribute(this,t),Nt.transformDirection(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ir(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=on(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ir(t,this.array)),t}setX(e,t){return this.normalized&&(t=on(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ir(t,this.array)),t}setY(e,t){return this.normalized&&(t=on(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ir(t,this.array)),t}setZ(e,t){return this.normalized&&(t=on(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ir(t,this.array)),t}setW(e,t){return this.normalized&&(t=on(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=on(t,this.array),n=on(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=on(t,this.array),n=on(n,this.array),s=on(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=on(t,this.array),n=on(n,this.array),s=on(s,this.array),r=on(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ih&&(e.usage=this.usage),e}};var ca=class extends Lt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ha=class extends Lt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var it=class extends Lt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Wg=0,Ln=new Ze,xh=new Mt,Qs=new L,Sn=new Hn,Yr=new Hn,Gt=new L,Et=class i extends Kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wg++}),this.uuid=Ti(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(iu(e)?ha:ca)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Ln.makeRotationFromQuaternion(e),this.applyMatrix4(Ln),this}rotateX(e){return Ln.makeRotationX(e),this.applyMatrix4(Ln),this}rotateY(e){return Ln.makeRotationY(e),this.applyMatrix4(Ln),this}rotateZ(e){return Ln.makeRotationZ(e),this.applyMatrix4(Ln),this}translate(e,t,n){return Ln.makeTranslation(e,t,n),this.applyMatrix4(Ln),this}scale(e,t,n){return Ln.makeScale(e,t,n),this.applyMatrix4(Ln),this}lookAt(e){return xh.lookAt(e),xh.updateMatrix(),this.applyMatrix4(xh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new it(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Gt.addVectors(this.boundingBox.min,Sn.min),this.boundingBox.expandByPoint(Gt),Gt.addVectors(this.boundingBox.max,Sn.max),this.boundingBox.expandByPoint(Gt)):(this.boundingBox.expandByPoint(Sn.min),this.boundingBox.expandByPoint(Sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(Sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Yr.setFromBufferAttribute(o),this.morphTargetsRelative?(Gt.addVectors(Sn.min,Yr.min),Sn.expandByPoint(Gt),Gt.addVectors(Sn.max,Yr.max),Sn.expandByPoint(Gt)):(Sn.expandByPoint(Yr.min),Sn.expandByPoint(Yr.max))}Sn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Gt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Gt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Gt.fromBufferAttribute(o,c),l&&(Qs.fromBufferAttribute(e,c),Gt.add(Qs)),s=Math.max(s,n.distanceToSquared(Gt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Lt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new L,l[P]=new L;let c=new L,h=new L,u=new L,f=new ge,d=new ge,p=new ge,y=new L,g=new L;function m(P,b,S){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,S),f.fromBufferAttribute(r,P),d.fromBufferAttribute(r,b),p.fromBufferAttribute(r,S),h.sub(c),u.sub(c),d.sub(f),p.sub(f);let I=1/(d.x*p.y-p.x*d.y);isFinite(I)&&(y.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(I),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(I),o[P].add(y),o[b].add(y),o[S].add(y),l[P].add(g),l[b].add(g),l[S].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let P=0,b=x.length;P<b;++P){let S=x[P],I=S.start,N=S.count;for(let H=I,X=I+N;H<X;H+=3)m(e.getX(H+0),e.getX(H+1),e.getX(H+2))}let v=new L,_=new L,E=new L,A=new L;function C(P){E.fromBufferAttribute(s,P),A.copy(E);let b=o[P];v.copy(b),v.sub(E.multiplyScalar(E.dot(b))).normalize(),_.crossVectors(A,b);let I=_.dot(l[P])<0?-1:1;a.setXYZW(P,v.x,v.y,v.z,I)}for(let P=0,b=x.length;P<b;++P){let S=x[P],I=S.start,N=S.count;for(let H=I,X=I+N;H<X;H+=3)C(e.getX(H+0)),C(e.getX(H+1)),C(e.getX(H+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Lt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),y=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Gt.fromBufferAttribute(e,t),Gt.normalize(),e.setXYZ(t,Gt.x,Gt.y,Gt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?d=l[y]*o.data.stride+o.offset:d=l[y]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Lt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},wd=new Ze,os=new Qn,Ao=new yn,Ed=new L,Co=new L,Ro=new L,Io=new L,_h=new L,Po=new L,Td=new L,Lo=new L,pt=class extends Mt{constructor(e=new Et,t=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Po.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(_h.fromBufferAttribute(u,e),a?Po.addScaledVector(_h,h):Po.addScaledVector(_h.sub(t),h))}t.add(Po)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(r),os.copy(e.ray).recast(e.near),!(Ao.containsPoint(os.origin)===!1&&(os.intersectSphere(Ao,Ed)===null||os.origin.distanceToSquared(Ed)>(e.far-e.near)**2))&&(wd.copy(r).invert(),os.copy(e.ray).applyMatrix4(wd),!(n.boundingBox!==null&&os.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,os)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=a[g.materialIndex],x=Math.max(g.start,d.start),v=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let _=x,E=v;_<E;_+=3){let A=o.getX(_),C=o.getX(_+1),P=o.getX(_+2);s=Do(this,m,e,n,c,h,u,A,C,P),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let g=p,m=y;g<m;g+=3){let x=o.getX(g),v=o.getX(g+1),_=o.getX(g+2);s=Do(this,a,e,n,c,h,u,x,v,_),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=a[g.materialIndex],x=Math.max(g.start,d.start),v=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let _=x,E=v;_<E;_+=3){let A=_,C=_+1,P=_+2;s=Do(this,m,e,n,c,h,u,A,C,P),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),y=Math.min(l.count,d.start+d.count);for(let g=p,m=y;g<m;g+=3){let x=g,v=g+1,_=g+2;s=Do(this,a,e,n,c,h,u,x,v,_),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Xg(i,e,t,n,s,r,a,o){let l;if(e.side===Zt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===gi,o),l===null)return null;Lo.copy(o),Lo.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Lo);return c<t.near||c>t.far?null:{distance:c,point:Lo.clone(),object:i}}function Do(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Co),i.getVertexPosition(l,Ro),i.getVertexPosition(c,Io);let h=Xg(i,e,t,n,Co,Ro,Io,Td);if(h){let u=new L;Bi.getBarycoord(Td,Co,Ro,Io,u),s&&(h.uv=Bi.getInterpolatedAttribute(s,o,l,c,u,new ge)),r&&(h.uv1=Bi.getInterpolatedAttribute(r,o,l,c,u,new ge)),a&&(h.normal=Bi.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new L,materialIndex:0};Bi.getNormal(Co,Ro,Io,f.normal),h.face=f,h.barycoord=u}return h}var Bt=class i extends Et{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new it(c,3)),this.setAttribute("normal",new it(h,3)),this.setAttribute("uv",new it(u,2));function p(y,g,m,x,v,_,E,A,C,P,b){let S=_/C,I=E/P,N=_/2,H=E/2,X=A/2,D=C+1,z=P+1,Y=0,k=0,ae=new L;for(let ne=0;ne<z;ne++){let se=ne*I-H;for(let De=0;De<D;De++){let ke=De*S-N;ae[y]=ke*x,ae[g]=se*v,ae[m]=X,c.push(ae.x,ae.y,ae.z),ae[y]=0,ae[g]=0,ae[m]=A>0?1:-1,h.push(ae.x,ae.y,ae.z),u.push(De/C),u.push(1-ne/P),Y+=1}}for(let ne=0;ne<P;ne++)for(let se=0;se<C;se++){let De=f+se+D*ne,ke=f+se+D*(ne+1),Qe=f+(se+1)+D*(ne+1),Xe=f+(se+1)+D*ne;l.push(De,ke,Xe),l.push(ke,Qe,Xe),k+=6}o.addGroup(d,k,b),d+=k,f+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ts(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function tn(i){let e={};for(let t=0;t<i.length;t++){let n=Ts(i[t]);for(let s in n)e[s]=n[s]}return e}function qg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function su(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:rt.workingColorSpace}var Wf={clone:Ts,merge:tn},$g=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Yg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,En=class extends ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$g,this.fragmentShader=Yg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ts(e.uniforms),this.uniformsGroups=qg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},ua=class extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ze,this.projectionMatrix=new Ze,this.projectionMatrixInverse=new Ze,this.coordinateSystem=zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Oi=new L,Ad=new ge,Cd=new ge,en=class extends ua{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ar*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Qr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ar*2*Math.atan(Math.tan(Qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z),Oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z)}getViewSize(e,t){return this.getViewBounds(e,Ad,Cd),t.subVectors(Cd,Ad)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Qr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},er=-90,tr=1,tl=class extends Mt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(er,tr,e,t);s.layers=this.layers,this.add(s);let r=new en(er,tr,e,t);r.layers=this.layers,this.add(r);let a=new en(er,tr,e,t);a.layers=this.layers,this.add(a);let o=new en(er,tr,e,t);o.layers=this.layers,this.add(o);let l=new en(er,tr,e,t);l.layers=this.layers,this.add(l);let c=new en(er,tr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===zn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===aa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},da=class extends gn{constructor(e=[],t=ws,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},nl=class extends jn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new da(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Bt(5,5,5),r=new En({name:"CubemapFromEquirect",uniforms:Ts(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Zt,blending:bi});r.uniforms.tEquirect.value=t;let a=new pt(s,r),o=t.minFilter;return t.minFilter===Gi&&(t.minFilter=kn),new tl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},It=class extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zg={type:"move"},hr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new It,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new It,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new It,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let g=t.getJointPose(y,n),m=this._getHandJoint(c,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Zg)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new It;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},fa=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ve(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var pa=class extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bn,this.environmentIntensity=1,this.environmentRotation=new bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Uo=new L,Rd=new L,ma=class extends Mt{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(e){super.copy(e,!1);let t=e.levels;for(let n=0,s=t.length;n<s;n++){let r=t[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=e.autoUpdate,this}addLevel(e,t=0,n=0){t=Math.abs(t);let s=this.levels,r;for(r=0;r<s.length&&!(t<s[r].distance);r++);return s.splice(r,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let s=t.splice(n,1);return this.remove(s[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,s;for(n=1,s=t.length;n<s;n++){let r=t[n].distance;if(t[n].object.visible&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){Uo.setFromMatrixPosition(this.matrixWorld);let s=e.ray.origin.distanceTo(Uo);this.getObjectForDistance(s).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){Uo.setFromMatrixPosition(e.matrixWorld),Rd.setFromMatrixPosition(this.matrixWorld);let n=Uo.distanceTo(Rd)/e.zoom;t[0].object.visible=!0;let s,r;for(s=1,r=t.length;s<r;s++){let a=t[s].distance;if(t[s].object.visible&&(a-=a*t[s].hysteresis),n>=a)t[s-1].object.visible=!1,t[s].object.visible=!0;else break}for(this._currentLevel=s-1;s<r;s++)t[s].object.visible=!1}}toJSON(e){let t=super.toJSON(e);this.autoUpdate===!1&&(t.object.autoUpdate=!1),t.object.levels=[];let n=this.levels;for(let s=0,r=n.length;s<r;s++){let a=n[s];t.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return t}},Id=new L,Pd=new vt,Ld=new vt,Jg=new L,Dd=new Ze,No=new L,vh=new yn,Ud=new Ze,Mh=new Qn,ga=class extends pt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Ch,this.bindMatrix=new Ze,this.bindMatrixInverse=new Ze,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Hn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,No),this.boundingBox.expandByPoint(No)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new yn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,No),this.boundingSphere.expandByPoint(No)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vh.copy(this.boundingSphere),vh.applyMatrix4(s),e.ray.intersectsSphere(vh)!==!1&&(Ud.copy(s).invert(),Mh.copy(e.ray).applyMatrix4(Ud),!(this.boundingBox!==null&&Mh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Mh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new vt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Ch?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Tf?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Pd.fromBufferAttribute(s.attributes.skinIndex,e),Ld.fromBufferAttribute(s.attributes.skinWeight,e),Id.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Ld.getComponent(r);if(a!==0){let o=Pd.getComponent(r);Dd.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Jg.copy(Id).applyMatrix4(Dd),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},Tn=class extends Mt{constructor(){super(),this.isBone=!0,this.type="Bone"}},ya=class extends gn{constructor(e=null,t=1,n=1,s,r,a,o,l,c=mn,h=mn,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Nd=new Ze,Kg=new Ze,xa=class i{constructor(e=[],t=[]){this.uuid=Ti(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Ze)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ze;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Kg;Nd.multiplyMatrices(o,t[r]),Nd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ya(t,e,e,Cn,Un);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Tn),this.bones.push(a),this.boneInverses.push(new Ze().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},_a=class extends Lt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},nr=new Ze,Fd=new Ze,Fo=[],Od=new Hn,jg=new Ze,Zr=new pt,Jr=new yn,ti=class extends pt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new _a(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,jg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Hn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,nr),Od.copy(e.boundingBox).applyMatrix4(nr),this.boundingBox.union(Od)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new yn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,nr),Jr.copy(e.boundingSphere).applyMatrix4(nr),this.boundingSphere.union(Jr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Zr.geometry=this.geometry,Zr.material=this.material,Zr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Jr.copy(this.boundingSphere),Jr.applyMatrix4(n),e.ray.intersectsSphere(Jr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,nr),Fd.multiplyMatrices(n,nr),Zr.matrixWorld=Fd,Zr.raycast(e,Fo);for(let a=0,o=Fo.length;a<o;a++){let l=Fo[a];l.instanceId=r,l.object=this,t.push(l)}Fo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new _a(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ya(new Float32Array(s*this.count),s,this.count,Nl,Un));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Sh=new L,Qg=new L,e0=new qe,Jn=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Sh.subVectors(n,t).cross(Qg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Sh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||e0.getNormalMatrix(e),s=this.coplanarPoint(Sh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ls=new yn,t0=new ge(.5,.5),Oo=new L,Hi=class{constructor(e=new Jn,t=new Jn,n=new Jn,s=new Jn,r=new Jn,a=new Jn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=zn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],y=r[9],g=r[10],m=r[11],x=r[12],v=r[13],_=r[14],E=r[15];if(s[0].setComponents(c-a,d-h,m-p,E-x).normalize(),s[1].setComponents(c+a,d+h,m+p,E+x).normalize(),s[2].setComponents(c+o,d+u,m+y,E+v).normalize(),s[3].setComponents(c-o,d-u,m-y,E-v).normalize(),n)s[4].setComponents(l,f,g,_).normalize(),s[5].setComponents(c-l,d-f,m-g,E-_).normalize();else if(s[4].setComponents(c-l,d-f,m-g,E-_).normalize(),t===zn)s[5].setComponents(c+l,d+f,m+g,E+_).normalize();else if(t===aa)s[5].setComponents(l,f,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ls.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ls.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ls)}intersectsSprite(e){ls.center.set(0,0,0);let t=t0.distanceTo(e.center);return ls.radius=.7071067811865476+t,ls.applyMatrix4(e.matrixWorld),this.intersectsSphere(ls)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Oo.x=s.normal.x>0?e.max.x:e.min.x,Oo.y=s.normal.y>0?e.max.y:e.min.y,Oo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Oo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var va=class extends ei{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ve(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},il=new L,sl=new L,Bd=new Ze,Kr=new Qn,Bo=new yn,bh=new L,zd=new L,ur=class extends Mt{constructor(e=new Et,t=new va){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)il.fromBufferAttribute(t,s-1),sl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=il.distanceTo(sl);e.setAttribute("lineDistance",new it(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Bo.copy(n.boundingSphere),Bo.applyMatrix4(s),Bo.radius+=r,e.ray.intersectsSphere(Bo)===!1)return;Bd.copy(s).invert(),Kr.copy(e.ray).applyMatrix4(Bd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=d,g=p-1;y<g;y+=c){let m=h.getX(y),x=h.getX(y+1),v=zo(this,e,Kr,l,m,x,y);v&&t.push(v)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(d),m=zo(this,e,Kr,l,y,g,p-1);m&&t.push(m)}}else{let d=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let y=d,g=p-1;y<g;y+=c){let m=zo(this,e,Kr,l,y,y+1,y);m&&t.push(m)}if(this.isLineLoop){let y=zo(this,e,Kr,l,p-1,d,p-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function zo(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(il.fromBufferAttribute(o,s),sl.fromBufferAttribute(o,r),t.distanceSqToSegment(il,sl,bh,zd)>n)return;bh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(bh);if(!(c<e.near||c>e.far))return{distance:c,point:zd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var dr=class extends ei{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ve(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},kd=new Ze,Ph=new Qn,ko=new yn,Ho=new L,Ma=class extends Mt{constructor(e=new Et,t=new dr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ko.copy(n.boundingSphere),ko.applyMatrix4(s),ko.radius+=r,e.ray.intersectsSphere(ko)===!1)return;kd.copy(s).invert(),Ph.copy(e.ray).applyMatrix4(kd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=f,y=d;p<y;p++){let g=c.getX(p);Ho.fromBufferAttribute(u,g),Hd(Ho,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=f,y=d;p<y;p++)Ho.fromBufferAttribute(u,p),Hd(Ho,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Hd(i,e,t,n,s,r,a){let o=Ph.distanceSqToPoint(i);if(o<t){let l=new L;Ph.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Sa=class extends gn{constructor(e,t,n=Wi,s,r,a,o=mn,l=mn,c,h=rr,u=1){if(h!==rr&&h!==Mr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new lr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ba=class extends gn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var gs=class i extends Et{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new L,h=new ge;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*s;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new it(a,3)),this.setAttribute("normal",new it(o,3)),this.setAttribute("uv",new it(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},yi=class i extends Et{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,y=[],g=n/2,m=0;x(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new it(u,3)),this.setAttribute("normal",new it(f,3)),this.setAttribute("uv",new it(d,2));function x(){let _=new L,E=new L,A=0,C=(t-e)/n;for(let P=0;P<=r;P++){let b=[],S=P/r,I=S*(t-e)+e;for(let N=0;N<=s;N++){let H=N/s,X=H*l+o,D=Math.sin(X),z=Math.cos(X);E.x=I*D,E.y=-S*n+g,E.z=I*z,u.push(E.x,E.y,E.z),_.set(D,C,z).normalize(),f.push(_.x,_.y,_.z),d.push(H,1-S),b.push(p++)}y.push(b)}for(let P=0;P<s;P++)for(let b=0;b<r;b++){let S=y[b][P],I=y[b+1][P],N=y[b+1][P+1],H=y[b][P+1];(e>0||b!==0)&&(h.push(S,I,H),A+=3),(t>0||b!==r-1)&&(h.push(I,N,H),A+=3)}c.addGroup(m,A,0),m+=A}function v(_){let E=p,A=new ge,C=new L,P=0,b=_===!0?e:t,S=_===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,g*S,0),f.push(0,S,0),d.push(.5,.5),p++;let I=p;for(let N=0;N<=s;N++){let X=N/s*l+o,D=Math.cos(X),z=Math.sin(X);C.x=b*z,C.y=g*S,C.z=b*D,u.push(C.x,C.y,C.z),f.push(0,S,0),A.x=D*.5+.5,A.y=z*.5*S+.5,d.push(A.x,A.y),p++}for(let N=0;N<s;N++){let H=E+N,X=I+N;_===!0?h.push(X,X+1,H):h.push(X+1,X,H),P+=3}c.addGroup(m,P,_===!0?1:2),m+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Vn=class i extends yi{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},fr=class i extends Et{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new it(r,3)),this.setAttribute("normal",new it(r.slice(),3)),this.setAttribute("uv",new it(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){let v=new L,_=new L,E=new L;for(let A=0;A<t.length;A+=3)d(t[A+0],v),d(t[A+1],_),d(t[A+2],E),l(v,_,E,x)}function l(x,v,_,E){let A=E+1,C=[];for(let P=0;P<=A;P++){C[P]=[];let b=x.clone().lerp(_,P/A),S=v.clone().lerp(_,P/A),I=A-P;for(let N=0;N<=I;N++)N===0&&P===A?C[P][N]=b:C[P][N]=b.clone().lerp(S,N/I)}for(let P=0;P<A;P++)for(let b=0;b<2*(A-P)-1;b++){let S=Math.floor(b/2);b%2===0?(f(C[P][S+1]),f(C[P+1][S]),f(C[P][S])):(f(C[P][S+1]),f(C[P+1][S+1]),f(C[P+1][S]))}}function c(x){let v=new L;for(let _=0;_<r.length;_+=3)v.x=r[_+0],v.y=r[_+1],v.z=r[_+2],v.normalize().multiplyScalar(x),r[_+0]=v.x,r[_+1]=v.y,r[_+2]=v.z}function h(){let x=new L;for(let v=0;v<r.length;v+=3){x.x=r[v+0],x.y=r[v+1],x.z=r[v+2];let _=g(x)/2/Math.PI+.5,E=m(x)/Math.PI+.5;a.push(_,1-E)}p(),u()}function u(){for(let x=0;x<a.length;x+=6){let v=a[x+0],_=a[x+2],E=a[x+4],A=Math.max(v,_,E),C=Math.min(v,_,E);A>.9&&C<.1&&(v<.2&&(a[x+0]+=1),_<.2&&(a[x+2]+=1),E<.2&&(a[x+4]+=1))}}function f(x){r.push(x.x,x.y,x.z)}function d(x,v){let _=x*3;v.x=e[_+0],v.y=e[_+1],v.z=e[_+2]}function p(){let x=new L,v=new L,_=new L,E=new L,A=new ge,C=new ge,P=new ge;for(let b=0,S=0;b<r.length;b+=9,S+=6){x.set(r[b+0],r[b+1],r[b+2]),v.set(r[b+3],r[b+4],r[b+5]),_.set(r[b+6],r[b+7],r[b+8]),A.set(a[S+0],a[S+1]),C.set(a[S+2],a[S+3]),P.set(a[S+4],a[S+5]),E.copy(x).add(v).add(_).divideScalar(3);let I=g(E);y(A,S+0,x,I),y(C,S+2,v,I),y(P,S+4,_,I)}}function y(x,v,_,E){E<0&&x.x===1&&(a[v]=x.x-1),_.x===0&&_.z===0&&(a[v]=E/2/Math.PI+.5)}function g(x){return Math.atan2(x.z,-x.x)}function m(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},ys=class i extends fr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var An=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ge:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new L,s=[],r=[],a=[],o=new L,l=new Ze;for(let d=0;d<=e;d++){let p=d/e;s[d]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(je(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(je(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},pr=class extends An{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ge){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},rl=class extends pr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ru(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Vo=new L,wh=new ru,Eh=new ru,Th=new ru,Vi=class extends An{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new L){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Vo.subVectors(s[0],s[1]).add(s[0]),c=Vo);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Vo.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Vo),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),y=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);y<1e-4&&(y=1),p<1e-4&&(p=y),g<1e-4&&(g=y),wh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,y,g),Eh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,y,g),Th.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,y,g)}else this.curveType==="catmullrom"&&(wh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Eh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Th.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(wh.calc(l),Eh.calc(l),Th.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Vd(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function n0(i,e){let t=1-i;return t*t*e}function i0(i,e){return 2*(1-i)*i*e}function s0(i,e){return i*i*e}function ta(i,e,t,n){return n0(i,e)+i0(i,t)+s0(i,n)}function r0(i,e){let t=1-i;return t*t*t*e}function a0(i,e){let t=1-i;return 3*t*t*i*e}function o0(i,e){return 3*(1-i)*i*i*e}function l0(i,e){return i*i*i*e}function na(i,e,t,n,s){return r0(i,e)+a0(i,t)+o0(i,n)+l0(i,s)}var wa=class extends An{constructor(e=new ge,t=new ge,n=new ge,s=new ge){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ge){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(na(e,s.x,r.x,a.x,o.x),na(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},al=class extends An{constructor(e=new L,t=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(na(e,s.x,r.x,a.x,o.x),na(e,s.y,r.y,a.y,o.y),na(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ea=class extends An{constructor(e=new ge,t=new ge){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ge){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ge){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ol=class extends An{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ta=class extends An{constructor(e=new ge,t=new ge,n=new ge){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ge){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ta(e,s.x,r.x,a.x),ta(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Aa=class extends An{constructor(e=new L,t=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ta(e,s.x,r.x,a.x),ta(e,s.y,r.y,a.y),ta(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ca=class extends An{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ge){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Vd(o,l.x,c.x,h.x,u.x),Vd(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ge().fromArray(s))}return this}},ll=Object.freeze({__proto__:null,ArcCurve:rl,CatmullRomCurve3:Vi,CubicBezierCurve:wa,CubicBezierCurve3:al,EllipseCurve:pr,LineCurve:Ea,LineCurve3:ol,QuadraticBezierCurve:Ta,QuadraticBezierCurve3:Aa,SplineCurve:Ca}),cl=class extends An{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ll[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new ll[s.type]().fromJSON(s))}return this}},Ra=class extends cl{constructor(e){super(),this.type="Path",this.currentPoint=new ge,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ea(this.currentPoint.clone(),new ge(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Ta(this.currentPoint.clone(),new ge(e,t),new ge(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new wa(this.currentPoint.clone(),new ge(e,t),new ge(n,s),new ge(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ca(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new pr(e,t,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},mr=class extends Ra{constructor(e){super(e),this.uuid=Ti(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Ra().fromJSON(s))}return this}};function c0(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Xf(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=p0(i,e,r,t)),i.length>80*t){o=1/0,l=1/0;let h=-1/0,u=-1/0;for(let f=t;f<s;f+=t){let d=i[f],p=i[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Ia(r,a,t,o,l,c,0),a}function Xf(i,e,t,n,s){let r;if(s===E0(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=Gd(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=Gd(a/n|0,i[a],i[a+1],r);return r&&gr(r,r.next)&&(La(r),r=r.next),r}function xs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(gr(t,t.next)||Ct(t.prev,t,t.next)===0)){if(La(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Ia(i,e,t,n,s,r,a){if(!i)return;!a&&r&&_0(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?u0(i,n,s,r):h0(i)){e.push(l.i,i.i,c.i),La(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=d0(xs(i),e),Ia(i,e,t,n,s,r,2)):a===2&&f0(i,e,t,n,s,r):Ia(xs(i),e,t,n,s,r,1);break}}}function h0(i){let e=i.prev,t=i,n=i.next;if(Ct(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),f=Math.max(s,r,a),d=Math.max(o,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&jr(s,o,r,l,a,c,p.x,p.y)&&Ct(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function u0(i,e,t,n){let s=i.prev,r=i,a=i.next;if(Ct(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),y=Math.max(o,l,c),g=Math.max(h,u,f),m=Lh(d,p,e,t,n),x=Lh(y,g,e,t,n),v=i.prevZ,_=i.nextZ;for(;v&&v.z>=m&&_&&_.z<=x;){if(v.x>=d&&v.x<=y&&v.y>=p&&v.y<=g&&v!==s&&v!==a&&jr(o,h,l,u,c,f,v.x,v.y)&&Ct(v.prev,v,v.next)>=0||(v=v.prevZ,_.x>=d&&_.x<=y&&_.y>=p&&_.y<=g&&_!==s&&_!==a&&jr(o,h,l,u,c,f,_.x,_.y)&&Ct(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;v&&v.z>=m;){if(v.x>=d&&v.x<=y&&v.y>=p&&v.y<=g&&v!==s&&v!==a&&jr(o,h,l,u,c,f,v.x,v.y)&&Ct(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;_&&_.z<=x;){if(_.x>=d&&_.x<=y&&_.y>=p&&_.y<=g&&_!==s&&_!==a&&jr(o,h,l,u,c,f,_.x,_.y)&&Ct(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function d0(i,e){let t=i;do{let n=t.prev,s=t.next.next;!gr(n,s)&&$f(n,t,t.next,s)&&Pa(n,s)&&Pa(s,n)&&(e.push(n.i,t.i,s.i),La(t),La(t.next),t=i=s),t=t.next}while(t!==i);return xs(t)}function f0(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&S0(a,o)){let l=Yf(a,o);a=xs(a,a.next),l=xs(l,l.next),Ia(a,e,t,n,s,r,0),Ia(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function p0(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=Xf(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(M0(c))}s.sort(m0);for(let r=0;r<s.length;r++)t=g0(s[r],t);return t}function m0(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function g0(i,e){let t=y0(i,e);if(!t)return e;let n=Yf(t,i);return xs(n,n.next),xs(t,t.next)}function y0(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(gr(i,t))return t;do{if(gr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&qf(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);Pa(t,i)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&x0(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function x0(i,e){return Ct(i.prev,i,e.prev)<0&&Ct(e.next,i,i.next)<0}function _0(i,e,t,n){let s=i;do s.z===0&&(s.z=Lh(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,v0(s)}function v0(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function Lh(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function M0(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function qf(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function jr(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&qf(i,e,t,n,s,r,a,o)}function S0(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!b0(i,e)&&(Pa(i,e)&&Pa(e,i)&&w0(i,e)&&(Ct(i.prev,i,e.prev)||Ct(i,e.prev,e))||gr(i,e)&&Ct(i.prev,i,i.next)>0&&Ct(e.prev,e,e.next)>0)}function Ct(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function gr(i,e){return i.x===e.x&&i.y===e.y}function $f(i,e,t,n){let s=Wo(Ct(i,e,t)),r=Wo(Ct(i,e,n)),a=Wo(Ct(t,n,i)),o=Wo(Ct(t,n,e));return!!(s!==r&&a!==o||s===0&&Go(i,t,e)||r===0&&Go(i,n,e)||a===0&&Go(t,i,n)||o===0&&Go(t,e,n))}function Go(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Wo(i){return i>0?1:i<0?-1:0}function b0(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&$f(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Pa(i,e){return Ct(i.prev,i,i.next)<0?Ct(i,e,i.next)>=0&&Ct(i,i.prev,e)>=0:Ct(i,e,i.prev)<0||Ct(i,i.next,e)<0}function w0(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Yf(i,e){let t=Dh(i.i,i.x,i.y),n=Dh(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Gd(i,e,t,n){let s=Dh(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function La(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Dh(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function E0(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Uh=class{static triangulate(e,t,n=2){return c0(e,t,n)}},ds=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Wd(e),Xd(n,e);let a=e.length;t.forEach(Wd);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Xd(n,t[l]);let o=Uh.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Wd(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Xd(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Da=class i extends Et{constructor(e=new mr([new ge(.5,.5),new ge(-.5,.5),new ge(-.5,-.5),new ge(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new it(s,3)),this.setAttribute("uv",new it(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:d-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:T0,v,_=!1,E,A,C,P;m&&(v=m.getSpacedPoints(h),_=!0,f=!1,E=m.computeFrenetFrames(h,!1),A=new L,C=new L,P=new L),f||(g=0,d=0,p=0,y=0);let b=o.extractPoints(c),S=b.shape,I=b.holes;if(!ds.isClockWise(S)){S=S.reverse();for(let ie=0,j=I.length;ie<j;ie++){let K=I[ie];ds.isClockWise(K)&&(I[ie]=K.reverse())}}function H(ie){let K=10000000000000001e-36,J=ie[0];for(let fe=1;fe<=ie.length;fe++){let re=fe%ie.length,pe=ie[re],Ge=pe.x-J.x,He=pe.y-J.y,T=Ge*Ge+He*He,M=Math.max(Math.abs(pe.x),Math.abs(pe.y),Math.abs(J.x),Math.abs(J.y)),B=K*M*M;if(T<=B){ie.splice(re,1),fe--;continue}J=pe}}H(S),I.forEach(H);let X=I.length,D=S;for(let ie=0;ie<X;ie++){let j=I[ie];S=S.concat(j)}function z(ie,j,K){return j||console.error("THREE.ExtrudeGeometry: vec does not exist"),ie.clone().addScaledVector(j,K)}let Y=S.length;function k(ie,j,K){let J,fe,re,pe=ie.x-j.x,Ge=ie.y-j.y,He=K.x-ie.x,T=K.y-ie.y,M=pe*pe+Ge*Ge,B=pe*T-Ge*He;if(Math.abs(B)>Number.EPSILON){let W=Math.sqrt(M),te=Math.sqrt(He*He+T*T),q=j.x-Ge/W,Ie=j.y+pe/W,de=K.x-T/te,Ae=K.y+He/te,Ce=((de-q)*T-(Ae-Ie)*He)/(pe*T-Ge*He);J=q+pe*Ce-ie.x,fe=Ie+Ge*Ce-ie.y;let oe=J*J+fe*fe;if(oe<=2)return new ge(J,fe);re=Math.sqrt(oe/2)}else{let W=!1;pe>Number.EPSILON?He>Number.EPSILON&&(W=!0):pe<-Number.EPSILON?He<-Number.EPSILON&&(W=!0):Math.sign(Ge)===Math.sign(T)&&(W=!0),W?(J=-Ge,fe=pe,re=Math.sqrt(M)):(J=pe,fe=Ge,re=Math.sqrt(M/2))}return new ge(J/re,fe/re)}let ae=[];for(let ie=0,j=D.length,K=j-1,J=ie+1;ie<j;ie++,K++,J++)K===j&&(K=0),J===j&&(J=0),ae[ie]=k(D[ie],D[K],D[J]);let ne=[],se,De=ae.concat();for(let ie=0,j=X;ie<j;ie++){let K=I[ie];se=[];for(let J=0,fe=K.length,re=fe-1,pe=J+1;J<fe;J++,re++,pe++)re===fe&&(re=0),pe===fe&&(pe=0),se[J]=k(K[J],K[re],K[pe]);ne.push(se),De=De.concat(se)}let ke;if(g===0)ke=ds.triangulateShape(D,I);else{let ie=[],j=[];for(let K=0;K<g;K++){let J=K/g,fe=d*Math.cos(J*Math.PI/2),re=p*Math.sin(J*Math.PI/2)+y;for(let pe=0,Ge=D.length;pe<Ge;pe++){let He=z(D[pe],ae[pe],re);Le(He.x,He.y,-fe),J===0&&ie.push(He)}for(let pe=0,Ge=X;pe<Ge;pe++){let He=I[pe];se=ne[pe];let T=[];for(let M=0,B=He.length;M<B;M++){let W=z(He[M],se[M],re);Le(W.x,W.y,-fe),J===0&&T.push(W)}J===0&&j.push(T)}}ke=ds.triangulateShape(ie,j)}let Qe=ke.length,Xe=p+y;for(let ie=0;ie<Y;ie++){let j=f?z(S[ie],De[ie],Xe):S[ie];_?(C.copy(E.normals[0]).multiplyScalar(j.x),A.copy(E.binormals[0]).multiplyScalar(j.y),P.copy(v[0]).add(C).add(A),Le(P.x,P.y,P.z)):Le(j.x,j.y,0)}for(let ie=1;ie<=h;ie++)for(let j=0;j<Y;j++){let K=f?z(S[j],De[j],Xe):S[j];_?(C.copy(E.normals[ie]).multiplyScalar(K.x),A.copy(E.binormals[ie]).multiplyScalar(K.y),P.copy(v[ie]).add(C).add(A),Le(P.x,P.y,P.z)):Le(K.x,K.y,u/h*ie)}for(let ie=g-1;ie>=0;ie--){let j=ie/g,K=d*Math.cos(j*Math.PI/2),J=p*Math.sin(j*Math.PI/2)+y;for(let fe=0,re=D.length;fe<re;fe++){let pe=z(D[fe],ae[fe],J);Le(pe.x,pe.y,u+K)}for(let fe=0,re=I.length;fe<re;fe++){let pe=I[fe];se=ne[fe];for(let Ge=0,He=pe.length;Ge<He;Ge++){let T=z(pe[Ge],se[Ge],J);_?Le(T.x,T.y+v[h-1].y,v[h-1].x+K):Le(T.x,T.y,u+K)}}}$(),ee();function $(){let ie=s.length/3;if(f){let j=0,K=Y*j;for(let J=0;J<Qe;J++){let fe=ke[J];Te(fe[2]+K,fe[1]+K,fe[0]+K)}j=h+g*2,K=Y*j;for(let J=0;J<Qe;J++){let fe=ke[J];Te(fe[0]+K,fe[1]+K,fe[2]+K)}}else{for(let j=0;j<Qe;j++){let K=ke[j];Te(K[2],K[1],K[0])}for(let j=0;j<Qe;j++){let K=ke[j];Te(K[0]+Y*h,K[1]+Y*h,K[2]+Y*h)}}n.addGroup(ie,s.length/3-ie,0)}function ee(){let ie=s.length/3,j=0;Me(D,j),j+=D.length;for(let K=0,J=I.length;K<J;K++){let fe=I[K];Me(fe,j),j+=fe.length}n.addGroup(ie,s.length/3-ie,1)}function Me(ie,j){let K=ie.length;for(;--K>=0;){let J=K,fe=K-1;fe<0&&(fe=ie.length-1);for(let re=0,pe=h+g*2;re<pe;re++){let Ge=Y*re,He=Y*(re+1),T=j+J+Ge,M=j+fe+Ge,B=j+fe+He,W=j+J+He;tt(T,M,B,W)}}}function Le(ie,j,K){l.push(ie),l.push(j),l.push(K)}function Te(ie,j,K){yt(ie),yt(j),yt(K);let J=s.length/3,fe=x.generateTopUV(n,s,J-3,J-2,J-1);R(fe[0]),R(fe[1]),R(fe[2])}function tt(ie,j,K,J){yt(ie),yt(j),yt(J),yt(j),yt(K),yt(J);let fe=s.length/3,re=x.generateSideWallUV(n,s,fe-6,fe-3,fe-2,fe-1);R(re[0]),R(re[1]),R(re[3]),R(re[1]),R(re[2]),R(re[3])}function yt(ie){s.push(l[ie*3+0]),s.push(l[ie*3+1]),s.push(l[ie*3+2])}function R(ie){r.push(ie.x),r.push(ie.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return A0(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new ll[s.type]().fromJSON(s)),new i(n,e.options)}},T0={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new ge(r,a),new ge(o,l),new ge(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],f=e[s*3],d=e[s*3+1],p=e[s*3+2],y=e[r*3],g=e[r*3+1],m=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ge(a,1-l),new ge(c,1-u),new ge(f,1-p),new ge(y,1-m)]:[new ge(o,1-l),new ge(h,1-u),new ge(d,1-p),new ge(g,1-m)]}};function A0(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var xi=class i extends fr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Gn=class i extends fr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Ua=class i extends Et{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],p=[],y=[],g=[];for(let m=0;m<h;m++){let x=m*f-a;for(let v=0;v<c;v++){let _=v*u-r;p.push(_,-x,0),y.push(0,0,1),g.push(v/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){let v=x+c*m,_=x+c*(m+1),E=x+1+c*(m+1),A=x+1+c*m;d.push(v,_,A),d.push(_,E,A)}this.setIndex(d),this.setAttribute("position",new it(p,3)),this.setAttribute("normal",new it(y,3)),this.setAttribute("uv",new it(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var _i=class i extends Et{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,f=new L,d=[],p=[],y=[],g=[];for(let m=0;m<=n;m++){let x=[],v=m/n,_=0;m===0&&a===0?_=.5/t:m===n&&l===Math.PI&&(_=-.5/t);for(let E=0;E<=t;E++){let A=E/t;u.x=-e*Math.cos(s+A*r)*Math.sin(a+v*o),u.y=e*Math.cos(a+v*o),u.z=e*Math.sin(s+A*r)*Math.sin(a+v*o),p.push(u.x,u.y,u.z),f.copy(u).normalize(),y.push(f.x,f.y,f.z),g.push(A+_,1-v),x.push(c++)}h.push(x)}for(let m=0;m<n;m++)for(let x=0;x<t;x++){let v=h[m][x+1],_=h[m][x],E=h[m+1][x],A=h[m+1][x+1];(m!==0||a>0)&&d.push(v,_,A),(m!==n-1||l<Math.PI)&&d.push(_,E,A)}this.setIndex(d),this.setAttribute("position",new it(p,3)),this.setAttribute("normal",new it(y,3)),this.setAttribute("uv",new it(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Wn=class i extends Et{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],l=[],c=[],h=new L,u=new L,f=new L;for(let d=0;d<=n;d++)for(let p=0;p<=s;p++){let y=p/s*r,g=d/n*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(y),u.y=(e+t*Math.cos(g))*Math.sin(y),u.z=t*Math.sin(g),o.push(u.x,u.y,u.z),h.x=e*Math.cos(y),h.y=e*Math.sin(y),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(p/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let p=1;p<=s;p++){let y=(s+1)*d+p-1,g=(s+1)*(d-1)+p-1,m=(s+1)*(d-1)+p,x=(s+1)*d+p;a.push(y,g,x),a.push(g,m,x)}this.setIndex(a),this.setAttribute("position",new it(o,3)),this.setAttribute("normal",new it(l,3)),this.setAttribute("uv",new it(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var _s=class i extends Et{constructor(e=new Aa(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new L,l=new L,c=new ge,h=new L,u=[],f=[],d=[],p=[];y(),this.setIndex(p),this.setAttribute("position",new it(u,3)),this.setAttribute("normal",new it(f,3)),this.setAttribute("uv",new it(d,2));function y(){for(let v=0;v<t;v++)g(v);g(r===!1?t:0),x(),m()}function g(v){h=e.getPointAt(v/t,h);let _=a.normals[v],E=a.binormals[v];for(let A=0;A<=s;A++){let C=A/s*Math.PI*2,P=Math.sin(C),b=-Math.cos(C);l.x=b*_.x+P*E.x,l.y=b*_.y+P*E.y,l.z=b*_.z+P*E.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function m(){for(let v=1;v<=t;v++)for(let _=1;_<=s;_++){let E=(s+1)*(v-1)+(_-1),A=(s+1)*v+(_-1),C=(s+1)*v+_,P=(s+1)*(v-1)+_;p.push(E,A,P),p.push(A,C,P)}}function x(){for(let v=0;v<=t;v++)for(let _=0;_<=s;_++)c.x=v/t,c.y=_/s,d.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new ll[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var Dt=class extends ei{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ve(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Qh,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var hl=class extends ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ul=class extends ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var yr=class extends va{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Xo(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function C0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function R0(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function qd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Zf(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var vs=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},dl=class extends vs{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hs,endingEnd:hs}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case us:r=e,o=2*t-n;break;case sa:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case us:a=e,l=2*n-t;break;case sa:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(s-t),y=p*p,g=y*p,m=-f*g+2*f*y-f*p,x=(1+f)*g+(-1.5-2*f)*y+(-.5+f)*p+1,v=(-1-d)*g+(1.5+d)*y+.5*p,_=d*g-d*y;for(let E=0;E!==o;++E)r[E]=m*a[h+E]+x*a[c+E]+v*a[l+E]+_*a[u+E];return r}},Na=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},fl=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},xn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Xo(t,this.TimeBufferType),this.values=Xo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Xo(e.times,Array),values:Xo(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Na(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new dl(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ia:t=this.InterpolantFactoryMethodDiscrete;break;case Ko:t=this.InterpolantFactoryMethodLinear;break;case qo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ia;case this.InterpolantFactoryMethodLinear:return Ko;case this.InterpolantFactoryMethodSmooth:return qo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&C0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===qo,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let y=t[u+p];if(y!==t[f+p]||y!==t[d+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=Ko;var vi=class extends xn{constructor(e,t,n){super(e,t,n)}};vi.prototype.ValueTypeName="bool";vi.prototype.ValueBufferType=Array;vi.prototype.DefaultInterpolation=ia;vi.prototype.InterpolantFactoryMethodLinear=void 0;vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Fa=class extends xn{constructor(e,t,n,s){super(e,t,n,s)}};Fa.prototype.ValueTypeName="color";var Ms=class extends xn{constructor(e,t,n,s){super(e,t,n,s)}};Ms.prototype.ValueTypeName="number";var pl=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)cn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Mi=class extends xn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new pl(this.times,this.values,this.getValueSize(),e)}};Mi.prototype.ValueTypeName="quaternion";Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var Si=class extends xn{constructor(e,t,n){super(e,t,n)}};Si.prototype.ValueTypeName="string";Si.prototype.ValueBufferType=Array;Si.prototype.DefaultInterpolation=ia;Si.prototype.InterpolantFactoryMethodLinear=void 0;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var Ss=class extends xn{constructor(e,t,n,s){super(e,t,n,s)}};Ss.prototype.ValueTypeName="vector";var Xn=class{constructor(e="",t=-1,n=[],s=pc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Ti(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(P0(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(xn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=R0(l);l=qd(l,1,h),c=qd(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Ms(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,d,p,y){if(d.length!==0){let g=[],m=[];Zf(d,g,m,p),g.length!==0&&y.push(new u(f,g,m))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let f=c[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},p;for(p=0;p<f.length;p++)if(f[p].morphTargets)for(let y=0;y<f[p].morphTargets.length;y++)d[f[p].morphTargets[y]]=-1;for(let y in d){let g=[],m=[];for(let x=0;x!==f[p].morphTargets.length;++x){let v=f[p];g.push(v.time),m.push(v.morphTarget===y?1:0)}s.push(new Ms(".morphTargetInfluence["+y+"]",g,m))}l=d.length*a}else{let d=".bones["+t[u].name+"]";n(Ss,d+".position",f,"pos",s),n(Mi,d+".quaternion",f,"rot",s),n(Ss,d+".scale",f,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function I0(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ms;case"vector":case"vector2":case"vector3":case"vector4":return Ss;case"color":return Fa;case"quaternion":return Mi;case"bool":case"boolean":return vi;case"string":return Si}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function P0(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=I0(i.type);if(i.times===void 0){let t=[],n=[];Zf(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var ml=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Jf=new ml,gl=class{constructor(e){this.manager=e!==void 0?e:Jf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};gl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Oa=class extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ve(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Ba=class extends Oa{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ve(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Ah=new Ze,$d=new L,Yd=new L,Nh=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ge(512,512),this.mapType=qn,this.map=null,this.mapPass=null,this.matrix=new Ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hi,this._frameExtents=new ge(1,1),this._viewportCount=1,this._viewports=[new vt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;$d.setFromMatrixPosition(e.matrixWorld),t.position.copy($d),Yd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Yd),t.updateMatrixWorld(),Ah.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ah,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ah)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var za=class extends ua{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fh=class extends Nh{constructor(){super(new za(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ka=class extends Oa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new Fh}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var yl=class extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var xl=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){o.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){cn.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let a=this._workIndex*r;cn.multiplyQuaternionsFlat(e,a,e,t,e,n),cn.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let l=t+o;e[l]=e[l]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*s}}},au="\\[\\]\\.:\\/",L0=new RegExp("["+au+"]","g"),ou="[^"+au+"]",D0="[^"+au.replace("\\.","")+"]",U0=/((?:WC+[\/:])*)/.source.replace("WC",ou),N0=/(WCOD+)?/.source.replace("WCOD",D0),F0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ou),O0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ou),B0=new RegExp("^"+U0+N0+F0+O0+"$"),z0=["material","materials","bones","map"],Oh=class{constructor(e,t,n){let s=n||_t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},_t=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(L0,"")}static parseTrackName(e){let t=B0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);z0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_t.Composite=Oh;_t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_t.prototype.GetterByBindingType=[_t.prototype._getValue_direct,_t.prototype._getValue_array,_t.prototype._getValue_arrayElement,_t.prototype._getValue_toArray];_t.prototype.SetterByBindingTypeAndVersioning=[[_t.prototype._setValue_direct,_t.prototype._setValue_direct_setNeedsUpdate,_t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_array,_t.prototype._setValue_array_setNeedsUpdate,_t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_arrayElement,_t.prototype._setValue_arrayElement_setNeedsUpdate,_t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_fromArray,_t.prototype._setValue_fromArray_setNeedsUpdate,_t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var _l=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),l={endingStart:hs,endingEnd:hs};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Cf,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case If:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case pc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,a=n===Rf;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===fc){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings;n?(s.endingStart=us,s.endingEnd=us):(e?s.endingStart=this.zeroSlopeAtStart?us:hs:s.endingStart=sa,t?s.endingEnd=this.zeroSlopeAtEnd?us:hs:s.endingEnd=sa)}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=t,o[1]=r+e,l[1]=n,this}},k0=new Float32Array(1),Ha=class extends Kn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){let f=s[u],d=f.name,p=h[d];if(p!==void 0)++p.referenceCount,a[u]=p;else{if(p=a[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,d));continue}let y=t&&t._propertyBindings[u].binding.parsedPath;p=new xl(_t.create(n,d,y),f.ValueTypeName,f.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,d),a[u]=p}o[u].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,f=(e._localRoot||this._root).uuid;delete u[f],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Na(new Float32Array(2),new Float32Array(2),1,k0),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,a=typeof e=="string"?Xn.findByName(s,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=pc),l!==void 0){let u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new _l(this,a,t,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Xn.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Zd=new Ze,bs=class{constructor(e,t,n=0,s=1/0){this.ray=new Qn(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new cr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Zd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Zd),this}intersectObject(e,t=!0,n=[]){return Bh(e,this,n,t),n.sort(Jd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Bh(e[s],this,n,t);return n.sort(Jd),n}};function Jd(i,e){return i.distance-e.distance}function Bh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Bh(r[a],e,t,!0)}}function lu(i,e,t,n){let s=H0(n);switch(t){case Jh:return i*e;case Nl:return i*e/s.components*s.byteLength;case Fl:return i*e/s.components*s.byteLength;case jh:return i*e*2/s.components*s.byteLength;case Ol:return i*e*2/s.components*s.byteLength;case Kh:return i*e*3/s.components*s.byteLength;case Cn:return i*e*4/s.components*s.byteLength;case Bl:return i*e*4/s.components*s.byteLength;case Wa:case Xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case qa:case $a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case kl:case Vl:return Math.max(i,16)*Math.max(e,8)/4;case zl:case Hl:return Math.max(i,8)*Math.max(e,8)/2;case Gl:case Wl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ql:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $l:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Yl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Jl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Kl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case jl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ql:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ec:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case tc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case nc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ic:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case sc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case rc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ac:case oc:case lc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case cc:case hc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case uc:case dc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function H0(i){switch(i){case qn:case qh:return{byteLength:1,components:1};case xr:case $h:case _r:return{byteLength:2,components:1};case Dl:case Ul:return{byteLength:2,components:4};case Wi:case Ll:case Un:return{byteLength:4,components:1};case Yh:case Zh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function vp(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function G0(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],y=u[d];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++f,u[f]=y)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let y=u[d];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var W0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,X0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,q0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Y0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Z0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,J0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,K0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,j0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Q0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ey=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ty=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ny=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iy=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,sy=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ry=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,ay=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,oy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ly=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,cy=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,hy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,uy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,dy=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,fy=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,py=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,my=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,gy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,xy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_y=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vy="gl_FragColor = linearToOutputTexel( gl_FragColor );",My=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Sy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,by=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,wy=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ey=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ty=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ay=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Cy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ry=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Iy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Py=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ly=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Uy=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ny=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Fy=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Oy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,By=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,zy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ky=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Hy=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Vy=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Gy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Wy=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Xy=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,qy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$y=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Jy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ky=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,jy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Qy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ex=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ix=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,sx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ax=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ox=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,lx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,cx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ux=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,dx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,fx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,px=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,mx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,xx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,_x=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,vx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Mx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ex=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Tx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ax=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Cx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Rx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ix=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Px=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Lx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Dx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ux=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Nx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ox=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Bx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,zx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Hx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Vx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Gx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Wx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qx=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$x=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Jx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Kx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,jx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Qx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,e_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,n_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,i_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,s_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,a_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,l_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,c_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,h_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,u_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,d_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,p_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,g_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,x_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,__=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,M_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,S_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Je={alphahash_fragment:W0,alphahash_pars_fragment:X0,alphamap_fragment:q0,alphamap_pars_fragment:$0,alphatest_fragment:Y0,alphatest_pars_fragment:Z0,aomap_fragment:J0,aomap_pars_fragment:K0,batching_pars_vertex:j0,batching_vertex:Q0,begin_vertex:ey,beginnormal_vertex:ty,bsdfs:ny,iridescence_fragment:iy,bumpmap_pars_fragment:sy,clipping_planes_fragment:ry,clipping_planes_pars_fragment:ay,clipping_planes_pars_vertex:oy,clipping_planes_vertex:ly,color_fragment:cy,color_pars_fragment:hy,color_pars_vertex:uy,color_vertex:dy,common:fy,cube_uv_reflection_fragment:py,defaultnormal_vertex:my,displacementmap_pars_vertex:gy,displacementmap_vertex:yy,emissivemap_fragment:xy,emissivemap_pars_fragment:_y,colorspace_fragment:vy,colorspace_pars_fragment:My,envmap_fragment:Sy,envmap_common_pars_fragment:by,envmap_pars_fragment:wy,envmap_pars_vertex:Ey,envmap_physical_pars_fragment:Fy,envmap_vertex:Ty,fog_vertex:Ay,fog_pars_vertex:Cy,fog_fragment:Ry,fog_pars_fragment:Iy,gradientmap_pars_fragment:Py,lightmap_pars_fragment:Ly,lights_lambert_fragment:Dy,lights_lambert_pars_fragment:Uy,lights_pars_begin:Ny,lights_toon_fragment:Oy,lights_toon_pars_fragment:By,lights_phong_fragment:zy,lights_phong_pars_fragment:ky,lights_physical_fragment:Hy,lights_physical_pars_fragment:Vy,lights_fragment_begin:Gy,lights_fragment_maps:Wy,lights_fragment_end:Xy,logdepthbuf_fragment:qy,logdepthbuf_pars_fragment:$y,logdepthbuf_pars_vertex:Yy,logdepthbuf_vertex:Zy,map_fragment:Jy,map_pars_fragment:Ky,map_particle_fragment:jy,map_particle_pars_fragment:Qy,metalnessmap_fragment:ex,metalnessmap_pars_fragment:tx,morphinstance_vertex:nx,morphcolor_vertex:ix,morphnormal_vertex:sx,morphtarget_pars_vertex:rx,morphtarget_vertex:ax,normal_fragment_begin:ox,normal_fragment_maps:lx,normal_pars_fragment:cx,normal_pars_vertex:hx,normal_vertex:ux,normalmap_pars_fragment:dx,clearcoat_normal_fragment_begin:fx,clearcoat_normal_fragment_maps:px,clearcoat_pars_fragment:mx,iridescence_pars_fragment:gx,opaque_fragment:yx,packing:xx,premultiplied_alpha_fragment:_x,project_vertex:vx,dithering_fragment:Mx,dithering_pars_fragment:Sx,roughnessmap_fragment:bx,roughnessmap_pars_fragment:wx,shadowmap_pars_fragment:Ex,shadowmap_pars_vertex:Tx,shadowmap_vertex:Ax,shadowmask_pars_fragment:Cx,skinbase_vertex:Rx,skinning_pars_vertex:Ix,skinning_vertex:Px,skinnormal_vertex:Lx,specularmap_fragment:Dx,specularmap_pars_fragment:Ux,tonemapping_fragment:Nx,tonemapping_pars_fragment:Fx,transmission_fragment:Ox,transmission_pars_fragment:Bx,uv_pars_fragment:zx,uv_pars_vertex:kx,uv_vertex:Hx,worldpos_vertex:Vx,background_vert:Gx,background_frag:Wx,backgroundCube_vert:Xx,backgroundCube_frag:qx,cube_vert:$x,cube_frag:Yx,depth_vert:Zx,depth_frag:Jx,distanceRGBA_vert:Kx,distanceRGBA_frag:jx,equirect_vert:Qx,equirect_frag:e_,linedashed_vert:t_,linedashed_frag:n_,meshbasic_vert:i_,meshbasic_frag:s_,meshlambert_vert:r_,meshlambert_frag:a_,meshmatcap_vert:o_,meshmatcap_frag:l_,meshnormal_vert:c_,meshnormal_frag:h_,meshphong_vert:u_,meshphong_frag:d_,meshphysical_vert:f_,meshphysical_frag:p_,meshtoon_vert:m_,meshtoon_frag:g_,points_vert:y_,points_frag:x_,shadow_vert:__,shadow_frag:v_,sprite_vert:M_,sprite_frag:S_},ye={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},ii={basic:{uniforms:tn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:Je.meshbasic_vert,fragmentShader:Je.meshbasic_frag},lambert:{uniforms:tn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Je.meshlambert_vert,fragmentShader:Je.meshlambert_frag},phong:{uniforms:tn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30}}]),vertexShader:Je.meshphong_vert,fragmentShader:Je.meshphong_frag},standard:{uniforms:tn([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag},toon:{uniforms:tn([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Je.meshtoon_vert,fragmentShader:Je.meshtoon_frag},matcap:{uniforms:tn([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:Je.meshmatcap_vert,fragmentShader:Je.meshmatcap_frag},points:{uniforms:tn([ye.points,ye.fog]),vertexShader:Je.points_vert,fragmentShader:Je.points_frag},dashed:{uniforms:tn([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Je.linedashed_vert,fragmentShader:Je.linedashed_frag},depth:{uniforms:tn([ye.common,ye.displacementmap]),vertexShader:Je.depth_vert,fragmentShader:Je.depth_frag},normal:{uniforms:tn([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:Je.meshnormal_vert,fragmentShader:Je.meshnormal_frag},sprite:{uniforms:tn([ye.sprite,ye.fog]),vertexShader:Je.sprite_vert,fragmentShader:Je.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Je.background_vert,fragmentShader:Je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Je.backgroundCube_vert,fragmentShader:Je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Je.cube_vert,fragmentShader:Je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Je.equirect_vert,fragmentShader:Je.equirect_frag},distanceRGBA:{uniforms:tn([ye.common,ye.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Je.distanceRGBA_vert,fragmentShader:Je.distanceRGBA_frag},shadow:{uniforms:tn([ye.lights,ye.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:Je.shadow_vert,fragmentShader:Je.shadow_frag}};ii.physical={uniforms:tn([ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag};var gc={r:0,b:0,g:0},As=new bn,b_=new Ze;function w_(i,e,t,n,s,r,a){let o=new Ve(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function p(v){let _=v.isScene===!0?v.background:null;return _&&_.isTexture&&(_=(v.backgroundBlurriness>0?t:e).get(_)),_}function y(v){let _=!1,E=p(v);E===null?m(o,l):E&&E.isColor&&(m(E,1),_=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(v,_){let E=p(_);E&&(E.isCubeTexture||E.mapping===Va)?(h===void 0&&(h=new pt(new Bt(1,1,1),new En({name:"BackgroundCubeMaterial",uniforms:Ts(ii.backgroundCube.uniforms),vertexShader:ii.backgroundCube.vertexShader,fragmentShader:ii.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,C,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),As.copy(_.backgroundRotation),As.x*=-1,As.y*=-1,As.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(As.y*=-1,As.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(b_.makeRotationFromEuler(As)),h.material.toneMapped=rt.getTransfer(E.colorSpace)!==ct,(u!==E||f!==E.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=E,f=E.version,d=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new pt(new Ua(2,2),new En({name:"BackgroundMaterial",uniforms:Ts(ii.background.uniforms),vertexShader:ii.background.vertexShader,fragmentShader:ii.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=rt.getTransfer(E.colorSpace)!==ct,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||f!==E.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=E,f=E.version,d=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function m(v,_){v.getRGB(gc,su(i)),n.buffers.color.setClear(gc.r,gc.g,gc.b,_,a)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,_=1){o.set(v),l=_,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,m(o,l)},render:y,addToRenderList:g,dispose:x}}function E_(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(S,I,N,H,X){let D=!1,z=u(H,N,I);r!==z&&(r=z,c(r.object)),D=d(S,H,N,X),D&&p(S,H,N,X),X!==null&&e.update(X,i.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,_(S,I,N,H),X!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(X).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,I,N){let H=N.wireframe===!0,X=n[S.id];X===void 0&&(X={},n[S.id]=X);let D=X[I.id];D===void 0&&(D={},X[I.id]=D);let z=D[H];return z===void 0&&(z=f(l()),D[H]=z),z}function f(S){let I=[],N=[],H=[];for(let X=0;X<t;X++)I[X]=0,N[X]=0,H[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:N,attributeDivisors:H,object:S,attributes:{},index:null}}function d(S,I,N,H){let X=r.attributes,D=I.attributes,z=0,Y=N.getAttributes();for(let k in Y)if(Y[k].location>=0){let ne=X[k],se=D[k];if(se===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(se=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(se=S.instanceColor)),ne===void 0||ne.attribute!==se||se&&ne.data!==se.data)return!0;z++}return r.attributesNum!==z||r.index!==H}function p(S,I,N,H){let X={},D=I.attributes,z=0,Y=N.getAttributes();for(let k in Y)if(Y[k].location>=0){let ne=D[k];ne===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(ne=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(ne=S.instanceColor));let se={};se.attribute=ne,ne&&ne.data&&(se.data=ne.data),X[k]=se,z++}r.attributes=X,r.attributesNum=z,r.index=H}function y(){let S=r.newAttributes;for(let I=0,N=S.length;I<N;I++)S[I]=0}function g(S){m(S,0)}function m(S,I){let N=r.newAttributes,H=r.enabledAttributes,X=r.attributeDivisors;N[S]=1,H[S]===0&&(i.enableVertexAttribArray(S),H[S]=1),X[S]!==I&&(i.vertexAttribDivisor(S,I),X[S]=I)}function x(){let S=r.newAttributes,I=r.enabledAttributes;for(let N=0,H=I.length;N<H;N++)I[N]!==S[N]&&(i.disableVertexAttribArray(N),I[N]=0)}function v(S,I,N,H,X,D,z){z===!0?i.vertexAttribIPointer(S,I,N,X,D):i.vertexAttribPointer(S,I,N,H,X,D)}function _(S,I,N,H){y();let X=H.attributes,D=N.getAttributes(),z=I.defaultAttributeValues;for(let Y in D){let k=D[Y];if(k.location>=0){let ae=X[Y];if(ae===void 0&&(Y==="instanceMatrix"&&S.instanceMatrix&&(ae=S.instanceMatrix),Y==="instanceColor"&&S.instanceColor&&(ae=S.instanceColor)),ae!==void 0){let ne=ae.normalized,se=ae.itemSize,De=e.get(ae);if(De===void 0)continue;let ke=De.buffer,Qe=De.type,Xe=De.bytesPerElement,$=Qe===i.INT||Qe===i.UNSIGNED_INT||ae.gpuType===Ll;if(ae.isInterleavedBufferAttribute){let ee=ae.data,Me=ee.stride,Le=ae.offset;if(ee.isInstancedInterleavedBuffer){for(let Te=0;Te<k.locationSize;Te++)m(k.location+Te,ee.meshPerAttribute);S.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let Te=0;Te<k.locationSize;Te++)g(k.location+Te);i.bindBuffer(i.ARRAY_BUFFER,ke);for(let Te=0;Te<k.locationSize;Te++)v(k.location+Te,se/k.locationSize,Qe,ne,Me*Xe,(Le+se/k.locationSize*Te)*Xe,$)}else{if(ae.isInstancedBufferAttribute){for(let ee=0;ee<k.locationSize;ee++)m(k.location+ee,ae.meshPerAttribute);S.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let ee=0;ee<k.locationSize;ee++)g(k.location+ee);i.bindBuffer(i.ARRAY_BUFFER,ke);for(let ee=0;ee<k.locationSize;ee++)v(k.location+ee,se/k.locationSize,Qe,ne,se*Xe,se/k.locationSize*ee*Xe,$)}}else if(z!==void 0){let ne=z[Y];if(ne!==void 0)switch(ne.length){case 2:i.vertexAttrib2fv(k.location,ne);break;case 3:i.vertexAttrib3fv(k.location,ne);break;case 4:i.vertexAttrib4fv(k.location,ne);break;default:i.vertexAttrib1fv(k.location,ne)}}}}x()}function E(){P();for(let S in n){let I=n[S];for(let N in I){let H=I[N];for(let X in H)h(H[X].object),delete H[X];delete I[N]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;let I=n[S.id];for(let N in I){let H=I[N];for(let X in H)h(H[X].object),delete H[X];delete I[N]}delete n[S.id]}function C(S){for(let I in n){let N=n[I];if(N[S.id]===void 0)continue;let H=N[S.id];for(let X in H)h(H[X].object),delete H[X];delete N[S.id]}}function P(){b(),a=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:b,dispose:E,releaseStatesOfGeometry:A,releaseStatesOfProgram:C,initAttributes:y,enableAttribute:g,disableUnusedAttributes:x}}function T_(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let p=0;p<u;p++)d+=h[p];t.update(d,n,1)}function l(c,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<c.length;p++)a(c[p],h[p],f[p]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let p=0;for(let y=0;y<u;y++)p+=h[y]*f[y];t.update(p,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function A_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==Cn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let P=C===_r&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==qn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==Un&&!P)}function l(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=p>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:v,maxFragmentUniforms:_,vertexTextures:E,maxSamples:A}}function C_(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Jn,o=new qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,y=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let x=r?0:n,v=x*4,_=m.clippingState||null;l.value=_,_=h(p,f,v,d);for(let E=0;E!==v;++E)_[E]=t[E];m.clippingState=_,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,p){let y=u!==null?u.length:0,g=null;if(y!==0){if(g=l.value,p!==!0||g===null){let m=d+y*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let v=0,_=d;v!==y;++v,_+=4)a.copy(u[v]).applyMatrix4(x,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,g}}function R_(i){let e=new WeakMap;function t(a,o){return o===Rl?a.mapping=ws:o===Il&&(a.mapping=Es),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Rl||o===Il)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new nl(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var br=4,Kf=[.125,.215,.35,.446,.526,.582],Is=20,cu=new za,jf=new Ve,hu=null,uu=0,du=0,fu=!1,Rs=(1+Math.sqrt(5))/2,Sr=1/Rs,Qf=[new L(-Rs,Sr,0),new L(Rs,Sr,0),new L(-Sr,0,Rs),new L(Sr,0,Rs),new L(0,Rs,-Sr),new L(0,Rs,Sr),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],I_=new L,_c=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=I_}=r;hu=this._renderer.getRenderTarget(),uu=this._renderer.getActiveCubeFace(),du=this._renderer.getActiveMipmapLevel(),fu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=np(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(hu,uu,du),this._renderer.xr.enabled=fu,e.scissorTest=!1,yc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ws||e.mapping===Es?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),hu=this._renderer.getRenderTarget(),uu=this._renderer.getActiveCubeFace(),du=this._renderer.getActiveMipmapLevel(),fu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:kn,minFilter:kn,generateMipmaps:!1,type:_r,format:Cn,colorSpace:ms,depthBuffer:!1},s=ep(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ep(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=P_(r)),this._blurMaterial=L_(r,e,t)}return s}_compileMaterial(e){let t=new pt(this._lodPlanes[0],e);this._renderer.compile(t,cu)}_sceneToCubeUV(e,t,n,s,r){let l=new en(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(jf),u.toneMapping=wi,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let y=new wn({name:"PMREM.Background",side:Zt,depthWrite:!1,depthTest:!1}),g=new pt(new Bt,y),m=!1,x=e.background;x?x.isColor&&(y.color.copy(x),e.background=null,m=!0):(y.color.copy(jf),m=!0);for(let v=0;v<6;v++){let _=v%3;_===0?(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[v],r.y,r.z)):_===1?(l.up.set(0,0,c[v]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[v],r.z)):(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[v]));let E=this._cubeSize;yc(s,_*E,v>2?E:0,E,E),u.setRenderTarget(s),m&&u.render(g,l),u.render(e,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=d,u.autoClear=f,e.background=x}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===ws||e.mapping===Es;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=np()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new pt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;yc(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,cu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Qf[(s-r-1)%Qf.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new pt(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Is-1),y=r/p,g=isFinite(r)?1+Math.floor(h*y):Is;g>Is&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Is}`);let m=[],x=0;for(let C=0;C<Is;++C){let P=C/y,b=Math.exp(-P*P/2);m.push(b),C===0?x+=b:C<g&&(x+=2*b)}for(let C=0;C<m.length;C++)m[C]=m[C]/x;f.envMap.value=e.texture,f.samples.value=g,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:v}=this;f.dTheta.value=p,f.mipInt.value=v-n;let _=this._sizeLods[s],E=3*_*(s>v-br?s-v+br:0),A=4*(this._cubeSize-_);yc(t,E,A,3*_,2*_),l.setRenderTarget(t),l.render(u,cu)}};function P_(i){let e=[],t=[],n=[],s=i,r=i-br+1+Kf.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let l=1/o;a>i-br?l=Kf[a-i+br-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,p=6,y=3,g=2,m=1,x=new Float32Array(y*p*d),v=new Float32Array(g*p*d),_=new Float32Array(m*p*d);for(let A=0;A<d;A++){let C=A%3*2/3-1,P=A>2?0:-1,b=[C,P,0,C+2/3,P,0,C+2/3,P+1,0,C,P,0,C+2/3,P+1,0,C,P+1,0];x.set(b,y*p*A),v.set(f,g*p*A);let S=[A,A,A,A,A,A];_.set(S,m*p*A)}let E=new Et;E.setAttribute("position",new Lt(x,y)),E.setAttribute("uv",new Lt(v,g)),E.setAttribute("faceIndex",new Lt(_,m)),e.push(E),s>br&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function ep(i,e,t){let n=new jn(i,e,t);return n.texture.mapping=Va,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function yc(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function L_(i,e,t){let n=new Float32Array(Is),s=new L(0,1,0);return new En({name:"SphericalGaussianBlur",defines:{n:Is,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function tp(){return new En({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function np(){return new En({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function bu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function D_(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Rl||l===Il,h=l===ws||l===Es;if(c||h){let u=e.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new _c(i)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new _c(i)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function U_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&or("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function N_(i,e,t,n){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let p in f.attributes)e.remove(f.attributes[p]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)e.update(f[d],i.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,p=u.attributes.position,y=0;if(d!==null){let x=d.array;y=d.version;for(let v=0,_=x.length;v<_;v+=3){let E=x[v+0],A=x[v+1],C=x[v+2];f.push(E,A,A,C,C,E)}}else if(p!==void 0){let x=p.array;y=p.version;for(let v=0,_=x.length/3-1;v<_;v+=3){let E=v+0,A=v+1,C=v+2;f.push(E,A,A,C,C,E)}}else return;let g=new(iu(f)?ha:ca)(f,1);g.version=y;let m=r.get(u);m&&e.remove(m),r.set(u,g)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function F_(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*a),t.update(d,n,1)}function c(f,d,p){p!==0&&(i.drawElementsInstanced(n,d,r,f*a,p),t.update(d,n,p))}function h(f,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,p);let g=0;for(let m=0;m<p;m++)g+=d[m];t.update(g,n,1)}function u(f,d,p,y){if(p===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<f.length;m++)c(f[m]/a,d[m],y[m]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,y,0,p);let m=0;for(let x=0;x<p;x++)m+=d[x]*y[x];t.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function O_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function B_(i,e,t){let n=new WeakMap,s=new vt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let b=function(){C.dispose(),n.delete(o),o.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),y===!0&&(v=3);let _=o.attributes.position.count*v,E=1;_>e.maxTextureSize&&(E=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let A=new Float32Array(_*E*4*u),C=new la(A,_,E,u);C.type=Un,C.needsUpdate=!0;let P=v*4;for(let S=0;S<u;S++){let I=g[S],N=m[S],H=x[S],X=_*E*4*S;for(let D=0;D<I.count;D++){let z=D*P;d===!0&&(s.fromBufferAttribute(I,D),A[X+z+0]=s.x,A[X+z+1]=s.y,A[X+z+2]=s.z,A[X+z+3]=0),p===!0&&(s.fromBufferAttribute(N,D),A[X+z+4]=s.x,A[X+z+5]=s.y,A[X+z+6]=s.z,A[X+z+7]=0),y===!0&&(s.fromBufferAttribute(H,D),A[X+z+8]=s.x,A[X+z+9]=s.y,A[X+z+10]=s.z,A[X+z+11]=H.itemSize===4?s.w:1)}}f={count:u,texture:C,size:new ge(_,E)},n.set(o,f),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let y=0;y<c.length;y++)d+=c[y];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function z_(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Mp=new gn,ip=new Sa(1,1),Sp=new la,bp=new el,wp=new da,sp=[],rp=[],ap=new Float32Array(16),op=new Float32Array(9),lp=new Float32Array(4);function Er(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=sp[s];if(r===void 0&&(r=new Float32Array(s),sp[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function zt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function kt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Mc(i,e){let t=rp[e];t===void 0&&(t=new Int32Array(e),rp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function k_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function H_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2fv(this.addr,e),kt(t,e)}}function V_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zt(t,e))return;i.uniform3fv(this.addr,e),kt(t,e)}}function G_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4fv(this.addr,e),kt(t,e)}}function W_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),kt(t,e)}else{if(zt(t,n))return;lp.set(n),i.uniformMatrix2fv(this.addr,!1,lp),kt(t,n)}}function X_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),kt(t,e)}else{if(zt(t,n))return;op.set(n),i.uniformMatrix3fv(this.addr,!1,op),kt(t,n)}}function q_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),kt(t,e)}else{if(zt(t,n))return;ap.set(n),i.uniformMatrix4fv(this.addr,!1,ap),kt(t,n)}}function $_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Y_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2iv(this.addr,e),kt(t,e)}}function Z_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;i.uniform3iv(this.addr,e),kt(t,e)}}function J_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4iv(this.addr,e),kt(t,e)}}function K_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function j_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2uiv(this.addr,e),kt(t,e)}}function Q_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;i.uniform3uiv(this.addr,e),kt(t,e)}}function ev(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4uiv(this.addr,e),kt(t,e)}}function tv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ip.compareFunction=eu,r=ip):r=Mp,t.setTexture2D(e||r,s)}function nv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||bp,s)}function iv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||wp,s)}function sv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Sp,s)}function rv(i){switch(i){case 5126:return k_;case 35664:return H_;case 35665:return V_;case 35666:return G_;case 35674:return W_;case 35675:return X_;case 35676:return q_;case 5124:case 35670:return $_;case 35667:case 35671:return Y_;case 35668:case 35672:return Z_;case 35669:case 35673:return J_;case 5125:return K_;case 36294:return j_;case 36295:return Q_;case 36296:return ev;case 35678:case 36198:case 36298:case 36306:case 35682:return tv;case 35679:case 36299:case 36307:return nv;case 35680:case 36300:case 36308:case 36293:return iv;case 36289:case 36303:case 36311:case 36292:return sv}}function av(i,e){i.uniform1fv(this.addr,e)}function ov(i,e){let t=Er(e,this.size,2);i.uniform2fv(this.addr,t)}function lv(i,e){let t=Er(e,this.size,3);i.uniform3fv(this.addr,t)}function cv(i,e){let t=Er(e,this.size,4);i.uniform4fv(this.addr,t)}function hv(i,e){let t=Er(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function uv(i,e){let t=Er(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function dv(i,e){let t=Er(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function fv(i,e){i.uniform1iv(this.addr,e)}function pv(i,e){i.uniform2iv(this.addr,e)}function mv(i,e){i.uniform3iv(this.addr,e)}function gv(i,e){i.uniform4iv(this.addr,e)}function yv(i,e){i.uniform1uiv(this.addr,e)}function xv(i,e){i.uniform2uiv(this.addr,e)}function _v(i,e){i.uniform3uiv(this.addr,e)}function vv(i,e){i.uniform4uiv(this.addr,e)}function Mv(i,e,t){let n=this.cache,s=e.length,r=Mc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Mp,r[a])}function Sv(i,e,t){let n=this.cache,s=e.length,r=Mc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||bp,r[a])}function bv(i,e,t){let n=this.cache,s=e.length,r=Mc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||wp,r[a])}function wv(i,e,t){let n=this.cache,s=e.length,r=Mc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Sp,r[a])}function Ev(i){switch(i){case 5126:return av;case 35664:return ov;case 35665:return lv;case 35666:return cv;case 35674:return hv;case 35675:return uv;case 35676:return dv;case 5124:case 35670:return fv;case 35667:case 35671:return pv;case 35668:case 35672:return mv;case 35669:case 35673:return gv;case 5125:return yv;case 36294:return xv;case 36295:return _v;case 36296:return vv;case 35678:case 36198:case 36298:case 36306:case 35682:return Mv;case 35679:case 36299:case 36307:return Sv;case 35680:case 36300:case 36308:case 36293:return bv;case 36289:case 36303:case 36311:case 36292:return wv}}var mu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=rv(t.type)}},gu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ev(t.type)}},yu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},pu=/(\w+)(\])?(\[|\.)?/g;function cp(i,e){i.seq.push(e),i.map[e.id]=e}function Tv(i,e,t){let n=i.name,s=n.length;for(pu.lastIndex=0;;){let r=pu.exec(n),a=pu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){cp(t,c===void 0?new mu(o,i,e):new gu(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new yu(o),cp(t,u)),t=u}}}var wr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Tv(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function hp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Av=37297,Cv=0;function Rv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var up=new qe;function Iv(i){rt._getMatrix(up,rt.workingColorSpace,i);let e=`mat3( ${up.elements.map(t=>t.toFixed(4))} )`;switch(rt.getTransfer(i)){case ra:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function dp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Rv(i.getShaderSource(e),o)}else return r}function Pv(i,e){let t=Iv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Lv(i,e){let t;switch(e){case vf:t="Linear";break;case Mf:t="Reinhard";break;case Sf:t="Cineon";break;case Cl:t="ACESFilmic";break;case wf:t="AgX";break;case Ef:t="Neutral";break;case bf:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var xc=new L;function Dv(){rt.getLuminanceCoefficients(xc);let i=xc.x.toFixed(4),e=xc.y.toFixed(4),t=xc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Uv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ya).join(`
`)}function Nv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Fv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Ya(i){return i!==""}function fp(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function pp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Ov=/^[ \t]*#include +<([\w\d./]+)>/gm;function xu(i){return i.replace(Ov,zv)}var Bv=new Map;function zv(i,e){let t=Je[e];if(t===void 0){let n=Bv.get(e);if(n!==void 0)t=Je[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return xu(t)}var kv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mp(i){return i.replace(kv,Hv)}function Hv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function gp(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Vv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===kh?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===vl?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ni&&(e="SHADOWMAP_TYPE_VSM"),e}function Gv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ws:case Es:e="ENVMAP_TYPE_CUBE";break;case Va:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Wv(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Es:e="ENVMAP_MODE_REFRACTION";break}return e}function Xv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Wh:e="ENVMAP_BLENDING_MULTIPLY";break;case xf:e="ENVMAP_BLENDING_MIX";break;case _f:e="ENVMAP_BLENDING_ADD";break}return e}function qv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function $v(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=Vv(t),c=Gv(t),h=Wv(t),u=Xv(t),f=qv(t),d=Uv(t),p=Nv(r),y=s.createProgram(),g,m,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ya).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ya).join(`
`),m.length>0&&(m+=`
`)):(g=[gp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ya).join(`
`),m=[gp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==wi?"#define TONE_MAPPING":"",t.toneMapping!==wi?Je.tonemapping_pars_fragment:"",t.toneMapping!==wi?Lv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Je.colorspace_pars_fragment,Pv("linearToOutputTexel",t.outputColorSpace),Dv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ya).join(`
`)),a=xu(a),a=fp(a,t),a=pp(a,t),o=xu(o),o=fp(o,t),o=pp(o,t),a=mp(a),o=mp(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===tu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===tu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=x+g+a,_=x+m+o,E=hp(s,s.VERTEX_SHADER,v),A=hp(s,s.FRAGMENT_SHADER,_);s.attachShader(y,E),s.attachShader(y,A),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function C(I){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(y)||"",H=s.getShaderInfoLog(E)||"",X=s.getShaderInfoLog(A)||"",D=N.trim(),z=H.trim(),Y=X.trim(),k=!0,ae=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,E,A);else{let ne=dp(s,E,"vertex"),se=dp(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+D+`
`+ne+`
`+se)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(z===""||Y==="")&&(ae=!1);ae&&(I.diagnostics={runnable:k,programLog:D,vertexShader:{log:z,prefix:g},fragmentShader:{log:Y,prefix:m}})}s.deleteShader(E),s.deleteShader(A),P=new wr(s,y),b=Fv(s,y)}let P;this.getUniforms=function(){return P===void 0&&C(this),P};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(y,Av)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Cv++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=E,this.fragmentShader=A,this}var Yv=0,_u=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new vu(e),t.set(e,n)),n}},vu=class{constructor(e){this.id=Yv++,this.code=e,this.usedTimes=0}};function Zv(i,e,t,n,s,r,a){let o=new cr,l=new _u,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(b){return c.add(b),b===0?"uv":`uv${b}`}function g(b,S,I,N,H){let X=N.fog,D=H.geometry,z=b.isMeshStandardMaterial?N.environment:null,Y=(b.isMeshStandardMaterial?t:e).get(b.envMap||z),k=Y&&Y.mapping===Va?Y.image.height:null,ae=p[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));let ne=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,se=ne!==void 0?ne.length:0,De=0;D.morphAttributes.position!==void 0&&(De=1),D.morphAttributes.normal!==void 0&&(De=2),D.morphAttributes.color!==void 0&&(De=3);let ke,Qe,Xe,$;if(ae){let lt=ii[ae];ke=lt.vertexShader,Qe=lt.fragmentShader}else ke=b.vertexShader,Qe=b.fragmentShader,l.update(b),Xe=l.getVertexShaderID(b),$=l.getFragmentShaderID(b);let ee=i.getRenderTarget(),Me=i.state.buffers.depth.getReversed(),Le=H.isInstancedMesh===!0,Te=H.isBatchedMesh===!0,tt=!!b.map,yt=!!b.matcap,R=!!Y,ie=!!b.aoMap,j=!!b.lightMap,K=!!b.bumpMap,J=!!b.normalMap,fe=!!b.displacementMap,re=!!b.emissiveMap,pe=!!b.metalnessMap,Ge=!!b.roughnessMap,He=b.anisotropy>0,T=b.clearcoat>0,M=b.dispersion>0,B=b.iridescence>0,W=b.sheen>0,te=b.transmission>0,q=He&&!!b.anisotropyMap,Ie=T&&!!b.clearcoatMap,de=T&&!!b.clearcoatNormalMap,Ae=T&&!!b.clearcoatRoughnessMap,Ce=B&&!!b.iridescenceMap,oe=B&&!!b.iridescenceThicknessMap,ve=W&&!!b.sheenColorMap,Be=W&&!!b.sheenRoughnessMap,Pe=!!b.specularMap,xe=!!b.specularColorMap,Ye=!!b.specularIntensityMap,U=te&&!!b.transmissionMap,he=te&&!!b.thicknessMap,me=!!b.gradientMap,we=!!b.alphaMap,le=b.alphaTest>0,Q=!!b.alphaHash,Re=!!b.extensions,We=wi;b.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(We=i.toneMapping);let xt={shaderID:ae,shaderType:b.type,shaderName:b.name,vertexShader:ke,fragmentShader:Qe,defines:b.defines,customVertexShaderID:Xe,customFragmentShaderID:$,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:Te,batchingColor:Te&&H._colorsTexture!==null,instancing:Le,instancingColor:Le&&H.instanceColor!==null,instancingMorph:Le&&H.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ee===null?i.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:ms,alphaToCoverage:!!b.alphaToCoverage,map:tt,matcap:yt,envMap:R,envMapMode:R&&Y.mapping,envMapCubeUVHeight:k,aoMap:ie,lightMap:j,bumpMap:K,normalMap:J,displacementMap:f&&fe,emissiveMap:re,normalMapObjectSpace:J&&b.normalMapType===Df,normalMapTangentSpace:J&&b.normalMapType===Qh,metalnessMap:pe,roughnessMap:Ge,anisotropy:He,anisotropyMap:q,clearcoat:T,clearcoatMap:Ie,clearcoatNormalMap:de,clearcoatRoughnessMap:Ae,dispersion:M,iridescence:B,iridescenceMap:Ce,iridescenceThicknessMap:oe,sheen:W,sheenColorMap:ve,sheenRoughnessMap:Be,specularMap:Pe,specularColorMap:xe,specularIntensityMap:Ye,transmission:te,transmissionMap:U,thicknessMap:he,gradientMap:me,opaque:b.transparent===!1&&b.blending===fs&&b.alphaToCoverage===!1,alphaMap:we,alphaTest:le,alphaHash:Q,combine:b.combine,mapUv:tt&&y(b.map.channel),aoMapUv:ie&&y(b.aoMap.channel),lightMapUv:j&&y(b.lightMap.channel),bumpMapUv:K&&y(b.bumpMap.channel),normalMapUv:J&&y(b.normalMap.channel),displacementMapUv:fe&&y(b.displacementMap.channel),emissiveMapUv:re&&y(b.emissiveMap.channel),metalnessMapUv:pe&&y(b.metalnessMap.channel),roughnessMapUv:Ge&&y(b.roughnessMap.channel),anisotropyMapUv:q&&y(b.anisotropyMap.channel),clearcoatMapUv:Ie&&y(b.clearcoatMap.channel),clearcoatNormalMapUv:de&&y(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ae&&y(b.clearcoatRoughnessMap.channel),iridescenceMapUv:Ce&&y(b.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&y(b.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&y(b.sheenColorMap.channel),sheenRoughnessMapUv:Be&&y(b.sheenRoughnessMap.channel),specularMapUv:Pe&&y(b.specularMap.channel),specularColorMapUv:xe&&y(b.specularColorMap.channel),specularIntensityMapUv:Ye&&y(b.specularIntensityMap.channel),transmissionMapUv:U&&y(b.transmissionMap.channel),thicknessMapUv:he&&y(b.thicknessMap.channel),alphaMapUv:we&&y(b.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(J||He),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!D.attributes.uv&&(tt||we),fog:!!X,useFog:b.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Me,skinning:H.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:se,morphTextureStride:De,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:We,decodeVideoTexture:tt&&b.map.isVideoTexture===!0&&rt.getTransfer(b.map.colorSpace)===ct,decodeVideoTextureEmissive:re&&b.emissiveMap.isVideoTexture===!0&&rt.getTransfer(b.emissiveMap.colorSpace)===ct,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Dn,flipSided:b.side===Zt,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Re&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Re&&b.extensions.multiDraw===!0||Te)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return xt.vertexUv1s=c.has(1),xt.vertexUv2s=c.has(2),xt.vertexUv3s=c.has(3),c.clear(),xt}function m(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let I in b.defines)S.push(I),S.push(b.defines[I]);return b.isRawShaderMaterial===!1&&(x(S,b),v(S,b),S.push(i.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function x(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function v(b,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),S.gradientMap&&o.enable(22),b.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),b.push(o.mask)}function _(b){let S=p[b.type],I;if(S){let N=ii[S];I=Wf.clone(N.uniforms)}else I=b.uniforms;return I}function E(b,S){let I;for(let N=0,H=h.length;N<H;N++){let X=h[N];if(X.cacheKey===S){I=X,++I.usedTimes;break}}return I===void 0&&(I=new $v(i,S,b,r),h.push(I)),I}function A(b){if(--b.usedTimes===0){let S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function C(b){l.remove(b)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:_,acquireProgram:E,releaseProgram:A,releaseShaderCache:C,programs:h,dispose:P}}function Jv(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Kv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function yp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,f,d,p,y,g){let m=i[e];return m===void 0?(m={id:u.id,object:u,geometry:f,material:d,groupOrder:p,renderOrder:u.renderOrder,z:y,group:g},i[e]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=d,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=y,m.group=g),e++,m}function o(u,f,d,p,y,g){let m=a(u,f,d,p,y,g);d.transmission>0?n.push(m):d.transparent===!0?s.push(m):t.push(m)}function l(u,f,d,p,y,g){let m=a(u,f,d,p,y,g);d.transmission>0?n.unshift(m):d.transparent===!0?s.unshift(m):t.unshift(m)}function c(u,f){t.length>1&&t.sort(u||Kv),n.length>1&&n.sort(f||yp),s.length>1&&s.sort(f||yp)}function h(){for(let u=e,f=i.length;u<f;u++){let d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function jv(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new xp,i.set(n,[a])):s>=r.length?(a=new xp,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Qv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Ve};break;case"SpotLight":t={position:new L,direction:new L,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":t={color:new Ve,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function eM(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var tM=0;function nM(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function iM(i){let e=new Qv,t=eM(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);let s=new L,r=new Ze,a=new Ze;function o(c){let h=0,u=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,p=0,y=0,g=0,m=0,x=0,v=0,_=0,E=0,A=0,C=0;c.sort(nM);for(let b=0,S=c.length;b<S;b++){let I=c[b],N=I.color,H=I.intensity,X=I.distance,D=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=N.r*H,u+=N.g*H,f+=N.b*H;else if(I.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(I.sh.coefficients[z],H);C++}else if(I.isDirectionalLight){let z=e.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,k=t.get(I);k.shadowIntensity=Y.intensity,k.shadowBias=Y.bias,k.shadowNormalBias=Y.normalBias,k.shadowRadius=Y.radius,k.shadowMapSize=Y.mapSize,n.directionalShadow[d]=k,n.directionalShadowMap[d]=D,n.directionalShadowMatrix[d]=I.shadow.matrix,x++}n.directional[d]=z,d++}else if(I.isSpotLight){let z=e.get(I);z.position.setFromMatrixPosition(I.matrixWorld),z.color.copy(N).multiplyScalar(H),z.distance=X,z.coneCos=Math.cos(I.angle),z.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),z.decay=I.decay,n.spot[y]=z;let Y=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,Y.updateMatrices(I),I.castShadow&&A++),n.spotLightMatrix[y]=Y.matrix,I.castShadow){let k=t.get(I);k.shadowIntensity=Y.intensity,k.shadowBias=Y.bias,k.shadowNormalBias=Y.normalBias,k.shadowRadius=Y.radius,k.shadowMapSize=Y.mapSize,n.spotShadow[y]=k,n.spotShadowMap[y]=D,_++}y++}else if(I.isRectAreaLight){let z=e.get(I);z.color.copy(N).multiplyScalar(H),z.halfWidth.set(I.width*.5,0,0),z.halfHeight.set(0,I.height*.5,0),n.rectArea[g]=z,g++}else if(I.isPointLight){let z=e.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),z.distance=I.distance,z.decay=I.decay,I.castShadow){let Y=I.shadow,k=t.get(I);k.shadowIntensity=Y.intensity,k.shadowBias=Y.bias,k.shadowNormalBias=Y.normalBias,k.shadowRadius=Y.radius,k.shadowMapSize=Y.mapSize,k.shadowCameraNear=Y.camera.near,k.shadowCameraFar=Y.camera.far,n.pointShadow[p]=k,n.pointShadowMap[p]=D,n.pointShadowMatrix[p]=I.shadow.matrix,v++}n.point[p]=z,p++}else if(I.isHemisphereLight){let z=e.get(I);z.skyColor.copy(I.color).multiplyScalar(H),z.groundColor.copy(I.groundColor).multiplyScalar(H),n.hemi[m]=z,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ye.LTC_FLOAT_1,n.rectAreaLTC2=ye.LTC_FLOAT_2):(n.rectAreaLTC1=ye.LTC_HALF_1,n.rectAreaLTC2=ye.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let P=n.hash;(P.directionalLength!==d||P.pointLength!==p||P.spotLength!==y||P.rectAreaLength!==g||P.hemiLength!==m||P.numDirectionalShadows!==x||P.numPointShadows!==v||P.numSpotShadows!==_||P.numSpotMaps!==E||P.numLightProbes!==C)&&(n.directional.length=d,n.spot.length=y,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=_+E-A,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=C,P.directionalLength=d,P.pointLength=p,P.spotLength=y,P.rectAreaLength=g,P.hemiLength=m,P.numDirectionalShadows=x,P.numPointShadows=v,P.numSpotShadows=_,P.numSpotMaps=E,P.numLightProbes=C,n.version=tM++)}function l(c,h){let u=0,f=0,d=0,p=0,y=0,g=h.matrixWorldInverse;for(let m=0,x=c.length;m<x;m++){let v=c[m];if(v.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),u++}else if(v.isSpotLight){let _=n.spot[d];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),d++}else if(v.isRectAreaLight){let _=n.rectArea[p];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),_.halfWidth.set(v.width*.5,0,0),_.halfHeight.set(0,v.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),p++}else if(v.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let _=n.hemi[y];_.direction.setFromMatrixPosition(v.matrixWorld),_.direction.transformDirection(g),y++}}}return{setup:o,setupView:l,state:n}}function _p(i){let e=new iM(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function sM(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new _p(i),e.set(s,[o])):r>=a.length?(o=new _p(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var rM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,aM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function oM(i,e,t){let n=new Hi,s=new ge,r=new ge,a=new vt,o=new hl({depthPacking:Lf}),l=new ul,c={},h=t.maxTextureSize,u={[gi]:Zt,[Zt]:gi,[Dn]:Dn},f=new En({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ge},radius:{value:4}},vertexShader:rM,fragmentShader:aM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Et;p.setAttribute("position",new Lt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new pt(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kh;let m=this.type;this.render=function(A,C,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;let b=i.getRenderTarget(),S=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),N=i.state;N.setBlending(bi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let H=m!==ni&&this.type===ni,X=m===ni&&this.type!==ni;for(let D=0,z=A.length;D<z;D++){let Y=A[D],k=Y.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let ae=k.getFrameExtents();if(s.multiply(ae),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ae.x),s.x=r.x*ae.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ae.y),s.y=r.y*ae.y,k.mapSize.y=r.y)),k.map===null||H===!0||X===!0){let se=this.type!==ni?{minFilter:mn,magFilter:mn}:{};k.map!==null&&k.map.dispose(),k.map=new jn(s.x,s.y,se),k.map.texture.name=Y.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();let ne=k.getViewportCount();for(let se=0;se<ne;se++){let De=k.getViewport(se);a.set(r.x*De.x,r.y*De.y,r.x*De.z,r.y*De.w),N.viewport(a),k.updateMatrices(Y,se),n=k.getFrustum(),_(C,P,k.camera,Y,this.type)}k.isPointLightShadow!==!0&&this.type===ni&&x(k,P),k.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(b,S,I)};function x(A,C){let P=e.update(y);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new jn(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(C,null,P,f,y,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(C,null,P,d,y,null)}function v(A,C,P,b){let S=null,I=P.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(I!==void 0)S=I;else if(S=P.isPointLight===!0?l:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let N=S.uuid,H=C.uuid,X=c[N];X===void 0&&(X={},c[N]=X);let D=X[H];D===void 0&&(D=S.clone(),X[H]=D,C.addEventListener("dispose",E)),S=D}if(S.visible=C.visible,S.wireframe=C.wireframe,b===ni?S.side=C.shadowSide!==null?C.shadowSide:C.side:S.side=C.shadowSide!==null?C.shadowSide:u[C.side],S.alphaMap=C.alphaMap,S.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,S.map=C.map,S.clipShadows=C.clipShadows,S.clippingPlanes=C.clippingPlanes,S.clipIntersection=C.clipIntersection,S.displacementMap=C.displacementMap,S.displacementScale=C.displacementScale,S.displacementBias=C.displacementBias,S.wireframeLinewidth=C.wireframeLinewidth,S.linewidth=C.linewidth,P.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let N=i.properties.get(S);N.light=P}return S}function _(A,C,P,b,S){if(A.visible===!1)return;if(A.layers.test(C.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===ni)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,A.matrixWorld);let H=e.update(A),X=A.material;if(Array.isArray(X)){let D=H.groups;for(let z=0,Y=D.length;z<Y;z++){let k=D[z],ae=X[k.materialIndex];if(ae&&ae.visible){let ne=v(A,ae,b,S);A.onBeforeShadow(i,A,C,P,H,ne,k),i.renderBufferDirect(P,null,H,ne,A,k),A.onAfterShadow(i,A,C,P,H,ne,k)}}}else if(X.visible){let D=v(A,X,b,S);A.onBeforeShadow(i,A,C,P,H,D,null),i.renderBufferDirect(P,null,H,D,A,null),A.onAfterShadow(i,A,C,P,H,D,null)}}let N=A.children;for(let H=0,X=N.length;H<X;H++)_(N[H],C,P,b,S)}function E(A){A.target.removeEventListener("dispose",E);for(let P in c){let b=c[P],S=A.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var lM={[Ml]:Sl,[bl]:Tl,[wl]:Al,[ps]:El,[Sl]:Ml,[Tl]:bl,[Al]:wl,[El]:ps};function cM(i,e){function t(){let U=!1,he=new vt,me=null,we=new vt(0,0,0,0);return{setMask:function(le){me!==le&&!U&&(i.colorMask(le,le,le,le),me=le)},setLocked:function(le){U=le},setClear:function(le,Q,Re,We,xt){xt===!0&&(le*=We,Q*=We,Re*=We),he.set(le,Q,Re,We),we.equals(he)===!1&&(i.clearColor(le,Q,Re,We),we.copy(he))},reset:function(){U=!1,me=null,we.set(-1,0,0,0)}}}function n(){let U=!1,he=!1,me=null,we=null,le=null;return{setReversed:function(Q){if(he!==Q){let Re=e.get("EXT_clip_control");Q?Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.ZERO_TO_ONE_EXT):Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.NEGATIVE_ONE_TO_ONE_EXT),he=Q;let We=le;le=null,this.setClear(We)}},getReversed:function(){return he},setTest:function(Q){Q?ee(i.DEPTH_TEST):Me(i.DEPTH_TEST)},setMask:function(Q){me!==Q&&!U&&(i.depthMask(Q),me=Q)},setFunc:function(Q){if(he&&(Q=lM[Q]),we!==Q){switch(Q){case Ml:i.depthFunc(i.NEVER);break;case Sl:i.depthFunc(i.ALWAYS);break;case bl:i.depthFunc(i.LESS);break;case ps:i.depthFunc(i.LEQUAL);break;case wl:i.depthFunc(i.EQUAL);break;case El:i.depthFunc(i.GEQUAL);break;case Tl:i.depthFunc(i.GREATER);break;case Al:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}we=Q}},setLocked:function(Q){U=Q},setClear:function(Q){le!==Q&&(he&&(Q=1-Q),i.clearDepth(Q),le=Q)},reset:function(){U=!1,me=null,we=null,le=null,he=!1}}}function s(){let U=!1,he=null,me=null,we=null,le=null,Q=null,Re=null,We=null,xt=null;return{setTest:function(lt){U||(lt?ee(i.STENCIL_TEST):Me(i.STENCIL_TEST))},setMask:function(lt){he!==lt&&!U&&(i.stencilMask(lt),he=lt)},setFunc:function(lt,li,Zn){(me!==lt||we!==li||le!==Zn)&&(i.stencilFunc(lt,li,Zn),me=lt,we=li,le=Zn)},setOp:function(lt,li,Zn){(Q!==lt||Re!==li||We!==Zn)&&(i.stencilOp(lt,li,Zn),Q=lt,Re=li,We=Zn)},setLocked:function(lt){U=lt},setClear:function(lt){xt!==lt&&(i.clearStencil(lt),xt=lt)},reset:function(){U=!1,he=null,me=null,we=null,le=null,Q=null,Re=null,We=null,xt=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],p=null,y=!1,g=null,m=null,x=null,v=null,_=null,E=null,A=null,C=new Ve(0,0,0),P=0,b=!1,S=null,I=null,N=null,H=null,X=null,D=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,Y=0,k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(k)[1]),z=Y>=1):k.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),z=Y>=2);let ae=null,ne={},se=i.getParameter(i.SCISSOR_BOX),De=i.getParameter(i.VIEWPORT),ke=new vt().fromArray(se),Qe=new vt().fromArray(De);function Xe(U,he,me,we){let le=new Uint8Array(4),Q=i.createTexture();i.bindTexture(U,Q),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Re=0;Re<me;Re++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(he,0,i.RGBA,1,1,we,0,i.RGBA,i.UNSIGNED_BYTE,le):i.texImage2D(he+Re,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,le);return Q}let $={};$[i.TEXTURE_2D]=Xe(i.TEXTURE_2D,i.TEXTURE_2D,1),$[i.TEXTURE_CUBE_MAP]=Xe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[i.TEXTURE_2D_ARRAY]=Xe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$[i.TEXTURE_3D]=Xe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ee(i.DEPTH_TEST),a.setFunc(ps),K(!1),J(zh),ee(i.CULL_FACE),ie(bi);function ee(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function Me(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Le(U,he){return u[U]!==he?(i.bindFramebuffer(U,he),u[U]=he,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=he),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=he),!0):!1}function Te(U,he){let me=d,we=!1;if(U){me=f.get(he),me===void 0&&(me=[],f.set(he,me));let le=U.textures;if(me.length!==le.length||me[0]!==i.COLOR_ATTACHMENT0){for(let Q=0,Re=le.length;Q<Re;Q++)me[Q]=i.COLOR_ATTACHMENT0+Q;me.length=le.length,we=!0}}else me[0]!==i.BACK&&(me[0]=i.BACK,we=!0);we&&i.drawBuffers(me)}function tt(U){return p!==U?(i.useProgram(U),p=U,!0):!1}let yt={[ki]:i.FUNC_ADD,[ef]:i.FUNC_SUBTRACT,[tf]:i.FUNC_REVERSE_SUBTRACT};yt[nf]=i.MIN,yt[sf]=i.MAX;let R={[rf]:i.ZERO,[af]:i.ONE,[of]:i.SRC_COLOR,[$o]:i.SRC_ALPHA,[ff]:i.SRC_ALPHA_SATURATE,[uf]:i.DST_COLOR,[cf]:i.DST_ALPHA,[lf]:i.ONE_MINUS_SRC_COLOR,[Yo]:i.ONE_MINUS_SRC_ALPHA,[df]:i.ONE_MINUS_DST_COLOR,[hf]:i.ONE_MINUS_DST_ALPHA,[pf]:i.CONSTANT_COLOR,[mf]:i.ONE_MINUS_CONSTANT_COLOR,[gf]:i.CONSTANT_ALPHA,[yf]:i.ONE_MINUS_CONSTANT_ALPHA};function ie(U,he,me,we,le,Q,Re,We,xt,lt){if(U===bi){y===!0&&(Me(i.BLEND),y=!1);return}if(y===!1&&(ee(i.BLEND),y=!0),U!==Qd){if(U!==g||lt!==b){if((m!==ki||_!==ki)&&(i.blendEquation(i.FUNC_ADD),m=ki,_=ki),lt)switch(U){case fs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Hh:i.blendFunc(i.ONE,i.ONE);break;case Vh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case fs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Hh:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Vh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Gh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}x=null,v=null,E=null,A=null,C.set(0,0,0),P=0,g=U,b=lt}return}le=le||he,Q=Q||me,Re=Re||we,(he!==m||le!==_)&&(i.blendEquationSeparate(yt[he],yt[le]),m=he,_=le),(me!==x||we!==v||Q!==E||Re!==A)&&(i.blendFuncSeparate(R[me],R[we],R[Q],R[Re]),x=me,v=we,E=Q,A=Re),(We.equals(C)===!1||xt!==P)&&(i.blendColor(We.r,We.g,We.b,xt),C.copy(We),P=xt),g=U,b=!1}function j(U,he){U.side===Dn?Me(i.CULL_FACE):ee(i.CULL_FACE);let me=U.side===Zt;he&&(me=!me),K(me),U.blending===fs&&U.transparent===!1?ie(bi):ie(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);let we=U.stencilWrite;o.setTest(we),we&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),re(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ee(i.SAMPLE_ALPHA_TO_COVERAGE):Me(i.SAMPLE_ALPHA_TO_COVERAGE)}function K(U){S!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),S=U)}function J(U){U!==Kd?(ee(i.CULL_FACE),U!==I&&(U===zh?i.cullFace(i.BACK):U===jd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Me(i.CULL_FACE),I=U}function fe(U){U!==N&&(z&&i.lineWidth(U),N=U)}function re(U,he,me){U?(ee(i.POLYGON_OFFSET_FILL),(H!==he||X!==me)&&(i.polygonOffset(he,me),H=he,X=me)):Me(i.POLYGON_OFFSET_FILL)}function pe(U){U?ee(i.SCISSOR_TEST):Me(i.SCISSOR_TEST)}function Ge(U){U===void 0&&(U=i.TEXTURE0+D-1),ae!==U&&(i.activeTexture(U),ae=U)}function He(U,he,me){me===void 0&&(ae===null?me=i.TEXTURE0+D-1:me=ae);let we=ne[me];we===void 0&&(we={type:void 0,texture:void 0},ne[me]=we),(we.type!==U||we.texture!==he)&&(ae!==me&&(i.activeTexture(me),ae=me),i.bindTexture(U,he||$[U]),we.type=U,we.texture=he)}function T(){let U=ne[ae];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function M(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function W(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function te(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function q(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ie(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function de(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ae(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ce(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function oe(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ve(U){ke.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),ke.copy(U))}function Be(U){Qe.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),Qe.copy(U))}function Pe(U,he){let me=c.get(he);me===void 0&&(me=new WeakMap,c.set(he,me));let we=me.get(U);we===void 0&&(we=i.getUniformBlockIndex(he,U.name),me.set(U,we))}function xe(U,he){let we=c.get(he).get(U);l.get(he)!==we&&(i.uniformBlockBinding(he,we,U.__bindingPointIndex),l.set(he,we))}function Ye(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ae=null,ne={},u={},f=new WeakMap,d=[],p=null,y=!1,g=null,m=null,x=null,v=null,_=null,E=null,A=null,C=new Ve(0,0,0),P=0,b=!1,S=null,I=null,N=null,H=null,X=null,ke.set(0,0,i.canvas.width,i.canvas.height),Qe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ee,disable:Me,bindFramebuffer:Le,drawBuffers:Te,useProgram:tt,setBlending:ie,setMaterial:j,setFlipSided:K,setCullFace:J,setLineWidth:fe,setPolygonOffset:re,setScissorTest:pe,activeTexture:Ge,bindTexture:He,unbindTexture:T,compressedTexImage2D:M,compressedTexImage3D:B,texImage2D:Ce,texImage3D:oe,updateUBOMapping:Pe,uniformBlockBinding:xe,texStorage2D:de,texStorage3D:Ae,texSubImage2D:W,texSubImage3D:te,compressedTexSubImage2D:q,compressedTexSubImage3D:Ie,scissor:ve,viewport:Be,reset:Ye}}function hM(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ge,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(T,M){return d?new OffscreenCanvas(T,M):oa("canvas")}function y(T,M,B){let W=1,te=He(T);if((te.width>B||te.height>B)&&(W=B/Math.max(te.width,te.height)),W<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let q=Math.floor(W*te.width),Ie=Math.floor(W*te.height);u===void 0&&(u=p(q,Ie));let de=M?p(q,Ie):u;return de.width=q,de.height=Ie,de.getContext("2d").drawImage(T,0,0,q,Ie),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+q+"x"+Ie+")."),de}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),T;return T}function g(T){return T.generateMipmaps}function m(T){i.generateMipmap(T)}function x(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(T,M,B,W,te=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let q=M;if(M===i.RED&&(B===i.FLOAT&&(q=i.R32F),B===i.HALF_FLOAT&&(q=i.R16F),B===i.UNSIGNED_BYTE&&(q=i.R8)),M===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(q=i.R8UI),B===i.UNSIGNED_SHORT&&(q=i.R16UI),B===i.UNSIGNED_INT&&(q=i.R32UI),B===i.BYTE&&(q=i.R8I),B===i.SHORT&&(q=i.R16I),B===i.INT&&(q=i.R32I)),M===i.RG&&(B===i.FLOAT&&(q=i.RG32F),B===i.HALF_FLOAT&&(q=i.RG16F),B===i.UNSIGNED_BYTE&&(q=i.RG8)),M===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(q=i.RG8UI),B===i.UNSIGNED_SHORT&&(q=i.RG16UI),B===i.UNSIGNED_INT&&(q=i.RG32UI),B===i.BYTE&&(q=i.RG8I),B===i.SHORT&&(q=i.RG16I),B===i.INT&&(q=i.RG32I)),M===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(q=i.RGB8UI),B===i.UNSIGNED_SHORT&&(q=i.RGB16UI),B===i.UNSIGNED_INT&&(q=i.RGB32UI),B===i.BYTE&&(q=i.RGB8I),B===i.SHORT&&(q=i.RGB16I),B===i.INT&&(q=i.RGB32I)),M===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),B===i.UNSIGNED_INT&&(q=i.RGBA32UI),B===i.BYTE&&(q=i.RGBA8I),B===i.SHORT&&(q=i.RGBA16I),B===i.INT&&(q=i.RGBA32I)),M===i.RGB&&(B===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),M===i.RGBA){let Ie=te?ra:rt.getTransfer(W);B===i.FLOAT&&(q=i.RGBA32F),B===i.HALF_FLOAT&&(q=i.RGBA16F),B===i.UNSIGNED_BYTE&&(q=Ie===ct?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function _(T,M){let B;return T?M===null||M===Wi||M===vr?B=i.DEPTH24_STENCIL8:M===Un?B=i.DEPTH32F_STENCIL8:M===xr&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Wi||M===vr?B=i.DEPTH_COMPONENT24:M===Un?B=i.DEPTH_COMPONENT32F:M===xr&&(B=i.DEPTH_COMPONENT16),B}function E(T,M){return g(T)===!0||T.isFramebufferTexture&&T.minFilter!==mn&&T.minFilter!==kn?Math.log2(Math.max(M.width,M.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?M.mipmaps.length:1}function A(T){let M=T.target;M.removeEventListener("dispose",A),P(M),M.isVideoTexture&&h.delete(M)}function C(T){let M=T.target;M.removeEventListener("dispose",C),S(M)}function P(T){let M=n.get(T);if(M.__webglInit===void 0)return;let B=T.source,W=f.get(B);if(W){let te=W[M.__cacheKey];te.usedTimes--,te.usedTimes===0&&b(T),Object.keys(W).length===0&&f.delete(B)}n.remove(T)}function b(T){let M=n.get(T);i.deleteTexture(M.__webglTexture);let B=T.source,W=f.get(B);delete W[M.__cacheKey],a.memory.textures--}function S(T){let M=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(M.__webglFramebuffer[W]))for(let te=0;te<M.__webglFramebuffer[W].length;te++)i.deleteFramebuffer(M.__webglFramebuffer[W][te]);else i.deleteFramebuffer(M.__webglFramebuffer[W]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[W])}else{if(Array.isArray(M.__webglFramebuffer))for(let W=0;W<M.__webglFramebuffer.length;W++)i.deleteFramebuffer(M.__webglFramebuffer[W]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let W=0;W<M.__webglColorRenderbuffer.length;W++)M.__webglColorRenderbuffer[W]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[W]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let B=T.textures;for(let W=0,te=B.length;W<te;W++){let q=n.get(B[W]);q.__webglTexture&&(i.deleteTexture(q.__webglTexture),a.memory.textures--),n.remove(B[W])}n.remove(T)}let I=0;function N(){I=0}function H(){let T=I;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),I+=1,T}function X(T){let M=[];return M.push(T.wrapS),M.push(T.wrapT),M.push(T.wrapR||0),M.push(T.magFilter),M.push(T.minFilter),M.push(T.anisotropy),M.push(T.internalFormat),M.push(T.format),M.push(T.type),M.push(T.generateMipmaps),M.push(T.premultiplyAlpha),M.push(T.flipY),M.push(T.unpackAlignment),M.push(T.colorSpace),M.join()}function D(T,M){let B=n.get(T);if(T.isVideoTexture&&pe(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&B.__version!==T.version){let W=T.image;if(W===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(B,T,M);return}}else T.isExternalTexture&&(B.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+M)}function z(T,M){let B=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){$(B,T,M);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+M)}function Y(T,M){let B=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){$(B,T,M);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+M)}function k(T,M){let B=n.get(T);if(T.version>0&&B.__version!==T.version){ee(B,T,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+M)}let ae={[Zo]:i.REPEAT,[zi]:i.CLAMP_TO_EDGE,[Jo]:i.MIRRORED_REPEAT},ne={[mn]:i.NEAREST,[Af]:i.NEAREST_MIPMAP_NEAREST,[Ga]:i.NEAREST_MIPMAP_LINEAR,[kn]:i.LINEAR,[Pl]:i.LINEAR_MIPMAP_NEAREST,[Gi]:i.LINEAR_MIPMAP_LINEAR},se={[Uf]:i.NEVER,[kf]:i.ALWAYS,[Nf]:i.LESS,[eu]:i.LEQUAL,[Ff]:i.EQUAL,[zf]:i.GEQUAL,[Of]:i.GREATER,[Bf]:i.NOTEQUAL};function De(T,M){if(M.type===Un&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===kn||M.magFilter===Pl||M.magFilter===Ga||M.magFilter===Gi||M.minFilter===kn||M.minFilter===Pl||M.minFilter===Ga||M.minFilter===Gi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,ae[M.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,ae[M.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,ae[M.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,ne[M.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,ne[M.minFilter]),M.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,se[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===mn||M.minFilter!==Ga&&M.minFilter!==Gi||M.type===Un&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ke(T,M){let B=!1;T.__webglInit===void 0&&(T.__webglInit=!0,M.addEventListener("dispose",A));let W=M.source,te=f.get(W);te===void 0&&(te={},f.set(W,te));let q=X(M);if(q!==T.__cacheKey){te[q]===void 0&&(te[q]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),te[q].usedTimes++;let Ie=te[T.__cacheKey];Ie!==void 0&&(te[T.__cacheKey].usedTimes--,Ie.usedTimes===0&&b(M)),T.__cacheKey=q,T.__webglTexture=te[q].texture}return B}function Qe(T,M,B){return Math.floor(Math.floor(T/B)/M)}function Xe(T,M,B,W){let q=T.updateRanges;if(q.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,B,W,M.data);else{q.sort((oe,ve)=>oe.start-ve.start);let Ie=0;for(let oe=1;oe<q.length;oe++){let ve=q[Ie],Be=q[oe],Pe=ve.start+ve.count,xe=Qe(Be.start,M.width,4),Ye=Qe(ve.start,M.width,4);Be.start<=Pe+1&&xe===Ye&&Qe(Be.start+Be.count-1,M.width,4)===xe?ve.count=Math.max(ve.count,Be.start+Be.count-ve.start):(++Ie,q[Ie]=Be)}q.length=Ie+1;let de=i.getParameter(i.UNPACK_ROW_LENGTH),Ae=i.getParameter(i.UNPACK_SKIP_PIXELS),Ce=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let oe=0,ve=q.length;oe<ve;oe++){let Be=q[oe],Pe=Math.floor(Be.start/4),xe=Math.ceil(Be.count/4),Ye=Pe%M.width,U=Math.floor(Pe/M.width),he=xe,me=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ye),i.pixelStorei(i.UNPACK_SKIP_ROWS,U),t.texSubImage2D(i.TEXTURE_2D,0,Ye,U,he,me,B,W,M.data)}T.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,de),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ae),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ce)}}function $(T,M,B){let W=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(W=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(W=i.TEXTURE_3D);let te=ke(T,M),q=M.source;t.bindTexture(W,T.__webglTexture,i.TEXTURE0+B);let Ie=n.get(q);if(q.version!==Ie.__version||te===!0){t.activeTexture(i.TEXTURE0+B);let de=rt.getPrimaries(rt.workingColorSpace),Ae=M.colorSpace===Ei?null:rt.getPrimaries(M.colorSpace),Ce=M.colorSpace===Ei||de===Ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ce);let oe=y(M.image,!1,s.maxTextureSize);oe=Ge(M,oe);let ve=r.convert(M.format,M.colorSpace),Be=r.convert(M.type),Pe=v(M.internalFormat,ve,Be,M.colorSpace,M.isVideoTexture);De(W,M);let xe,Ye=M.mipmaps,U=M.isVideoTexture!==!0,he=Ie.__version===void 0||te===!0,me=q.dataReady,we=E(M,oe);if(M.isDepthTexture)Pe=_(M.format===Mr,M.type),he&&(U?t.texStorage2D(i.TEXTURE_2D,1,Pe,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,Pe,oe.width,oe.height,0,ve,Be,null));else if(M.isDataTexture)if(Ye.length>0){U&&he&&t.texStorage2D(i.TEXTURE_2D,we,Pe,Ye[0].width,Ye[0].height);for(let le=0,Q=Ye.length;le<Q;le++)xe=Ye[le],U?me&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,ve,Be,xe.data):t.texImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,ve,Be,xe.data);M.generateMipmaps=!1}else U?(he&&t.texStorage2D(i.TEXTURE_2D,we,Pe,oe.width,oe.height),me&&Xe(M,oe,ve,Be)):t.texImage2D(i.TEXTURE_2D,0,Pe,oe.width,oe.height,0,ve,Be,oe.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){U&&he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,we,Pe,Ye[0].width,Ye[0].height,oe.depth);for(let le=0,Q=Ye.length;le<Q;le++)if(xe=Ye[le],M.format!==Cn)if(ve!==null)if(U){if(me)if(M.layerUpdates.size>0){let Re=lu(xe.width,xe.height,M.format,M.type);for(let We of M.layerUpdates){let xt=xe.data.subarray(We*Re/xe.data.BYTES_PER_ELEMENT,(We+1)*Re/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,We,xe.width,xe.height,1,ve,xt)}M.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,oe.depth,ve,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,le,Pe,xe.width,xe.height,oe.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else U?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,xe.width,xe.height,oe.depth,ve,Be,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,le,Pe,xe.width,xe.height,oe.depth,0,ve,Be,xe.data)}else{U&&he&&t.texStorage2D(i.TEXTURE_2D,we,Pe,Ye[0].width,Ye[0].height);for(let le=0,Q=Ye.length;le<Q;le++)xe=Ye[le],M.format!==Cn?ve!==null?U?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,ve,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):U?me&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,xe.width,xe.height,ve,Be,xe.data):t.texImage2D(i.TEXTURE_2D,le,Pe,xe.width,xe.height,0,ve,Be,xe.data)}else if(M.isDataArrayTexture)if(U){if(he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,we,Pe,oe.width,oe.height,oe.depth),me)if(M.layerUpdates.size>0){let le=lu(oe.width,oe.height,M.format,M.type);for(let Q of M.layerUpdates){let Re=oe.data.subarray(Q*le/oe.data.BYTES_PER_ELEMENT,(Q+1)*le/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,oe.width,oe.height,1,ve,Be,Re)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,ve,Be,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Pe,oe.width,oe.height,oe.depth,0,ve,Be,oe.data);else if(M.isData3DTexture)U?(he&&t.texStorage3D(i.TEXTURE_3D,we,Pe,oe.width,oe.height,oe.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,ve,Be,oe.data)):t.texImage3D(i.TEXTURE_3D,0,Pe,oe.width,oe.height,oe.depth,0,ve,Be,oe.data);else if(M.isFramebufferTexture){if(he)if(U)t.texStorage2D(i.TEXTURE_2D,we,Pe,oe.width,oe.height);else{let le=oe.width,Q=oe.height;for(let Re=0;Re<we;Re++)t.texImage2D(i.TEXTURE_2D,Re,Pe,le,Q,0,ve,Be,null),le>>=1,Q>>=1}}else if(Ye.length>0){if(U&&he){let le=He(Ye[0]);t.texStorage2D(i.TEXTURE_2D,we,Pe,le.width,le.height)}for(let le=0,Q=Ye.length;le<Q;le++)xe=Ye[le],U?me&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,ve,Be,xe):t.texImage2D(i.TEXTURE_2D,le,Pe,ve,Be,xe);M.generateMipmaps=!1}else if(U){if(he){let le=He(oe);t.texStorage2D(i.TEXTURE_2D,we,Pe,le.width,le.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ve,Be,oe)}else t.texImage2D(i.TEXTURE_2D,0,Pe,ve,Be,oe);g(M)&&m(W),Ie.__version=q.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function ee(T,M,B){if(M.image.length!==6)return;let W=ke(T,M),te=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+B);let q=n.get(te);if(te.version!==q.__version||W===!0){t.activeTexture(i.TEXTURE0+B);let Ie=rt.getPrimaries(rt.workingColorSpace),de=M.colorSpace===Ei?null:rt.getPrimaries(M.colorSpace),Ae=M.colorSpace===Ei||Ie===de?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae);let Ce=M.isCompressedTexture||M.image[0].isCompressedTexture,oe=M.image[0]&&M.image[0].isDataTexture,ve=[];for(let Q=0;Q<6;Q++)!Ce&&!oe?ve[Q]=y(M.image[Q],!0,s.maxCubemapSize):ve[Q]=oe?M.image[Q].image:M.image[Q],ve[Q]=Ge(M,ve[Q]);let Be=ve[0],Pe=r.convert(M.format,M.colorSpace),xe=r.convert(M.type),Ye=v(M.internalFormat,Pe,xe,M.colorSpace),U=M.isVideoTexture!==!0,he=q.__version===void 0||W===!0,me=te.dataReady,we=E(M,Be);De(i.TEXTURE_CUBE_MAP,M);let le;if(Ce){U&&he&&t.texStorage2D(i.TEXTURE_CUBE_MAP,we,Ye,Be.width,Be.height);for(let Q=0;Q<6;Q++){le=ve[Q].mipmaps;for(let Re=0;Re<le.length;Re++){let We=le[Re];M.format!==Cn?Pe!==null?U?me&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re,0,0,We.width,We.height,Pe,We.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re,Ye,We.width,We.height,0,We.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re,0,0,We.width,We.height,Pe,xe,We.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re,Ye,We.width,We.height,0,Pe,xe,We.data)}}}else{if(le=M.mipmaps,U&&he){le.length>0&&we++;let Q=He(ve[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,we,Ye,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(oe){U?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,ve[Q].width,ve[Q].height,Pe,xe,ve[Q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Ye,ve[Q].width,ve[Q].height,0,Pe,xe,ve[Q].data);for(let Re=0;Re<le.length;Re++){let xt=le[Re].image[Q].image;U?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re+1,0,0,xt.width,xt.height,Pe,xe,xt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re+1,Ye,xt.width,xt.height,0,Pe,xe,xt.data)}}else{U?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Pe,xe,ve[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Ye,Pe,xe,ve[Q]);for(let Re=0;Re<le.length;Re++){let We=le[Re];U?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re+1,0,0,Pe,xe,We.image[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Re+1,Ye,Pe,xe,We.image[Q])}}}g(M)&&m(i.TEXTURE_CUBE_MAP),q.__version=te.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function Me(T,M,B,W,te,q){let Ie=r.convert(B.format,B.colorSpace),de=r.convert(B.type),Ae=v(B.internalFormat,Ie,de,B.colorSpace),Ce=n.get(M),oe=n.get(B);if(oe.__renderTarget=M,!Ce.__hasExternalTextures){let ve=Math.max(1,M.width>>q),Be=Math.max(1,M.height>>q);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,q,Ae,ve,Be,M.depth,0,Ie,de,null):t.texImage2D(te,q,Ae,ve,Be,0,Ie,de,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,W,te,oe.__webglTexture,0,fe(M)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,W,te,oe.__webglTexture,q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Le(T,M,B){if(i.bindRenderbuffer(i.RENDERBUFFER,T),M.depthBuffer){let W=M.depthTexture,te=W&&W.isDepthTexture?W.type:null,q=_(M.stencilBuffer,te),Ie=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=fe(M);re(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,de,q,M.width,M.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,de,q,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,q,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ie,i.RENDERBUFFER,T)}else{let W=M.textures;for(let te=0;te<W.length;te++){let q=W[te],Ie=r.convert(q.format,q.colorSpace),de=r.convert(q.type),Ae=v(q.internalFormat,Ie,de,q.colorSpace),Ce=fe(M);B&&re(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ce,Ae,M.width,M.height):re(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ce,Ae,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Ae,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Te(T,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let W=n.get(M.depthTexture);W.__renderTarget=M,(!W.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),D(M.depthTexture,0);let te=W.__webglTexture,q=fe(M);if(M.depthTexture.format===rr)re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(M.depthTexture.format===Mr)re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function tt(T){let M=n.get(T),B=T.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==T.depthTexture){let W=T.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),W){let te=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,W.removeEventListener("dispose",te)};W.addEventListener("dispose",te),M.__depthDisposeCallback=te}M.__boundDepthTexture=W}if(T.depthTexture&&!M.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let W=T.texture.mipmaps;W&&W.length>0?Te(M.__webglFramebuffer[0],T):Te(M.__webglFramebuffer,T)}else if(B){M.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[W]),M.__webglDepthbuffer[W]===void 0)M.__webglDepthbuffer[W]=i.createRenderbuffer(),Le(M.__webglDepthbuffer[W],T,!1);else{let te=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=M.__webglDepthbuffer[W];i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,q)}}else{let W=T.texture.mipmaps;if(W&&W.length>0?t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Le(M.__webglDepthbuffer,T,!1);else{let te=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,q)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function yt(T,M,B){let W=n.get(T);M!==void 0&&Me(W.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&tt(T)}function R(T){let M=T.texture,B=n.get(T),W=n.get(M);T.addEventListener("dispose",C);let te=T.textures,q=T.isWebGLCubeRenderTarget===!0,Ie=te.length>1;if(Ie||(W.__webglTexture===void 0&&(W.__webglTexture=i.createTexture()),W.__version=M.version,a.memory.textures++),q){B.__webglFramebuffer=[];for(let de=0;de<6;de++)if(M.mipmaps&&M.mipmaps.length>0){B.__webglFramebuffer[de]=[];for(let Ae=0;Ae<M.mipmaps.length;Ae++)B.__webglFramebuffer[de][Ae]=i.createFramebuffer()}else B.__webglFramebuffer[de]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){B.__webglFramebuffer=[];for(let de=0;de<M.mipmaps.length;de++)B.__webglFramebuffer[de]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(Ie)for(let de=0,Ae=te.length;de<Ae;de++){let Ce=n.get(te[de]);Ce.__webglTexture===void 0&&(Ce.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&re(T)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let de=0;de<te.length;de++){let Ae=te[de];B.__webglColorRenderbuffer[de]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[de]);let Ce=r.convert(Ae.format,Ae.colorSpace),oe=r.convert(Ae.type),ve=v(Ae.internalFormat,Ce,oe,Ae.colorSpace,T.isXRRenderTarget===!0),Be=fe(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Be,ve,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,B.__webglColorRenderbuffer[de])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Le(B.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(q){t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture),De(i.TEXTURE_CUBE_MAP,M);for(let de=0;de<6;de++)if(M.mipmaps&&M.mipmaps.length>0)for(let Ae=0;Ae<M.mipmaps.length;Ae++)Me(B.__webglFramebuffer[de][Ae],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Ae);else Me(B.__webglFramebuffer[de],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);g(M)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ie){for(let de=0,Ae=te.length;de<Ae;de++){let Ce=te[de],oe=n.get(Ce),ve=i.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ve=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,oe.__webglTexture),De(ve,Ce),Me(B.__webglFramebuffer,T,Ce,i.COLOR_ATTACHMENT0+de,ve,0),g(Ce)&&m(ve)}t.unbindTexture()}else{let de=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(de=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(de,W.__webglTexture),De(de,M),M.mipmaps&&M.mipmaps.length>0)for(let Ae=0;Ae<M.mipmaps.length;Ae++)Me(B.__webglFramebuffer[Ae],T,M,i.COLOR_ATTACHMENT0,de,Ae);else Me(B.__webglFramebuffer,T,M,i.COLOR_ATTACHMENT0,de,0);g(M)&&m(de),t.unbindTexture()}T.depthBuffer&&tt(T)}function ie(T){let M=T.textures;for(let B=0,W=M.length;B<W;B++){let te=M[B];if(g(te)){let q=x(T),Ie=n.get(te).__webglTexture;t.bindTexture(q,Ie),m(q),t.unbindTexture()}}}let j=[],K=[];function J(T){if(T.samples>0){if(re(T)===!1){let M=T.textures,B=T.width,W=T.height,te=i.COLOR_BUFFER_BIT,q=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ie=n.get(T),de=M.length>1;if(de)for(let Ce=0;Ce<M.length;Ce++)t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ce,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ce,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer);let Ae=T.texture.mipmaps;Ae&&Ae.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Ce=0;Ce<M.length;Ce++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),de){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ce]);let oe=n.get(M[Ce]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,oe,0)}i.blitFramebuffer(0,0,B,W,0,0,B,W,te,i.NEAREST),l===!0&&(j.length=0,K.length=0,j.push(i.COLOR_ATTACHMENT0+Ce),T.depthBuffer&&T.resolveDepthBuffer===!1&&(j.push(q),K.push(q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,K)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,j))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),de)for(let Ce=0;Ce<M.length;Ce++){t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ce,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ce]);let oe=n.get(M[Ce]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ce,i.TEXTURE_2D,oe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){let M=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function fe(T){return Math.min(s.maxSamples,T.samples)}function re(T){let M=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function pe(T){let M=a.render.frame;h.get(T)!==M&&(h.set(T,M),T.update())}function Ge(T,M){let B=T.colorSpace,W=T.format,te=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||B!==ms&&B!==Ei&&(rt.getTransfer(B)===ct?(W!==Cn||te!==qn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),M}function He(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=N,this.setTexture2D=D,this.setTexture2DArray=z,this.setTexture3D=Y,this.setTextureCube=k,this.rebindTextures=yt,this.setupRenderTarget=R,this.updateRenderTargetMipmap=ie,this.updateMultisampleRenderTarget=J,this.setupDepthRenderbuffer=tt,this.setupFrameBufferTexture=Me,this.useMultisampledRTT=re}function uM(i,e){function t(n,s=Ei){let r,a=rt.getTransfer(s);if(n===qn)return i.UNSIGNED_BYTE;if(n===Dl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ul)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Yh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Zh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===qh)return i.BYTE;if(n===$h)return i.SHORT;if(n===xr)return i.UNSIGNED_SHORT;if(n===Ll)return i.INT;if(n===Wi)return i.UNSIGNED_INT;if(n===Un)return i.FLOAT;if(n===_r)return i.HALF_FLOAT;if(n===Jh)return i.ALPHA;if(n===Kh)return i.RGB;if(n===Cn)return i.RGBA;if(n===rr)return i.DEPTH_COMPONENT;if(n===Mr)return i.DEPTH_STENCIL;if(n===Nl)return i.RED;if(n===Fl)return i.RED_INTEGER;if(n===jh)return i.RG;if(n===Ol)return i.RG_INTEGER;if(n===Bl)return i.RGBA_INTEGER;if(n===Wa||n===Xa||n===qa||n===$a)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Wa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===$a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Wa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===$a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===zl||n===kl||n===Hl||n===Vl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===zl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===kl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Hl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Vl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Gl||n===Wl||n===Xl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Gl||n===Wl)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ql||n===$l||n===Yl||n===Zl||n===Jl||n===Kl||n===jl||n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc||n===rc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ql)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===$l)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Yl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Zl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Jl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Kl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===jl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ql)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ec)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===tc)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nc)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ic)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sc)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rc)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ac||n===oc||n===lc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ac)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===oc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===lc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===cc||n===hc||n===uc||n===dc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===cc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===hc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===uc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===dc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===vr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var dM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Mu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ba(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new En({vertexShader:dM,fragmentShader:fM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pt(new Ua(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Su=class extends Kn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,y=typeof XRWebGLBinding<"u",g=new Mu,m={},x=t.getContextAttributes(),v=null,_=null,E=[],A=[],C=new ge,P=null,b=new en;b.viewport=new vt;let S=new en;S.viewport=new vt;let I=[b,S],N=new yl,H=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let ee=E[$];return ee===void 0&&(ee=new hr,E[$]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function($){let ee=E[$];return ee===void 0&&(ee=new hr,E[$]=ee),ee.getGripSpace()},this.getHand=function($){let ee=E[$];return ee===void 0&&(ee=new hr,E[$]=ee),ee.getHandSpace()};function D($){let ee=A.indexOf($.inputSource);if(ee===-1)return;let Me=E[ee];Me!==void 0&&(Me.update($.inputSource,$.frame,c||a),Me.dispatchEvent({type:$.type,data:$.inputSource}))}function z(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",Y);for(let $=0;$<E.length;$++){let ee=A[$];ee!==null&&(A[$]=null,E[$].disconnect(ee))}H=null,X=null,g.reset();for(let $ in m)delete m[$];e.setRenderTarget(v),d=null,f=null,u=null,s=null,_=null,Xe.stop(),n.isPresenting=!1,e.setPixelRatio(P),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",z),s.addEventListener("inputsourceschange",Y),x.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(C),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Le=null,Te=null;x.depth&&(Te=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=x.stencil?Mr:rr,Le=x.stencil?vr:Wi);let tt={colorFormat:t.RGBA8,depthFormat:Te,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(tt),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new jn(f.textureWidth,f.textureHeight,{format:Cn,type:qn,depthTexture:new Sa(f.textureWidth,f.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Me={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Me),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new jn(d.framebufferWidth,d.framebufferHeight,{format:Cn,type:qn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Xe.setContext(s),Xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Y($){for(let ee=0;ee<$.removed.length;ee++){let Me=$.removed[ee],Le=A.indexOf(Me);Le>=0&&(A[Le]=null,E[Le].disconnect(Me))}for(let ee=0;ee<$.added.length;ee++){let Me=$.added[ee],Le=A.indexOf(Me);if(Le===-1){for(let tt=0;tt<E.length;tt++)if(tt>=A.length){A.push(Me),Le=tt;break}else if(A[tt]===null){A[tt]=Me,Le=tt;break}if(Le===-1)break}let Te=E[Le];Te&&Te.connect(Me)}}let k=new L,ae=new L;function ne($,ee,Me){k.setFromMatrixPosition(ee.matrixWorld),ae.setFromMatrixPosition(Me.matrixWorld);let Le=k.distanceTo(ae),Te=ee.projectionMatrix.elements,tt=Me.projectionMatrix.elements,yt=Te[14]/(Te[10]-1),R=Te[14]/(Te[10]+1),ie=(Te[9]+1)/Te[5],j=(Te[9]-1)/Te[5],K=(Te[8]-1)/Te[0],J=(tt[8]+1)/tt[0],fe=yt*K,re=yt*J,pe=Le/(-K+J),Ge=pe*-K;if(ee.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Ge),$.translateZ(pe),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Te[10]===-1)$.projectionMatrix.copy(ee.projectionMatrix),$.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{let He=yt+pe,T=R+pe,M=fe-Ge,B=re+(Le-Ge),W=ie*R/T*He,te=j*R/T*He;$.projectionMatrix.makePerspective(M,B,W,te,He,T),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function se($,ee){ee===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(ee.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let ee=$.near,Me=$.far;g.texture!==null&&(g.depthNear>0&&(ee=g.depthNear),g.depthFar>0&&(Me=g.depthFar)),N.near=S.near=b.near=ee,N.far=S.far=b.far=Me,(H!==N.near||X!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),H=N.near,X=N.far),N.layers.mask=$.layers.mask|6,b.layers.mask=N.layers.mask&3,S.layers.mask=N.layers.mask&5;let Le=$.parent,Te=N.cameras;se(N,Le);for(let tt=0;tt<Te.length;tt++)se(Te[tt],Le);Te.length===2?ne(N,b,S):N.projectionMatrix.copy(b.projectionMatrix),De($,N,Le)};function De($,ee,Me){Me===null?$.matrix.copy(ee.matrixWorld):($.matrix.copy(Me.matrixWorld),$.matrix.invert(),$.matrix.multiply(ee.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(ee.projectionMatrix),$.projectionMatrixInverse.copy(ee.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=ar*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function($){return m[$]};let ke=null;function Qe($,ee){if(h=ee.getViewerPose(c||a),p=ee,h!==null){let Me=h.views;d!==null&&(e.setRenderTargetFramebuffer(_,d.framebuffer),e.setRenderTarget(_));let Le=!1;Me.length!==N.cameras.length&&(N.cameras.length=0,Le=!0);for(let R=0;R<Me.length;R++){let ie=Me[R],j=null;if(d!==null)j=d.getViewport(ie);else{let J=u.getViewSubImage(f,ie);j=J.viewport,R===0&&(e.setRenderTargetTextures(_,J.colorTexture,J.depthStencilTexture),e.setRenderTarget(_))}let K=I[R];K===void 0&&(K=new en,K.layers.enable(R),K.viewport=new vt,I[R]=K),K.matrix.fromArray(ie.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(ie.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(j.x,j.y,j.width,j.height),R===0&&(N.matrix.copy(K.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Le===!0&&N.cameras.push(K)}let Te=s.enabledFeatures;if(Te&&Te.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let R=u.getDepthInformation(Me[0]);R&&R.isValid&&R.texture&&g.init(R,s.renderState)}if(Te&&Te.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let R=0;R<Me.length;R++){let ie=Me[R].camera;if(ie){let j=m[ie];j||(j=new ba,m[ie]=j);let K=u.getCameraImage(ie);j.sourceTexture=K}}}}for(let Me=0;Me<E.length;Me++){let Le=A[Me],Te=E[Me];Le!==null&&Te!==void 0&&Te.update(Le,ee,c||a)}ke&&ke($,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),p=null}let Xe=new vp;Xe.setAnimationLoop(Qe),this.setAnimationLoop=function($){ke=$},this.dispose=function(){}}},Cs=new bn,pM=new Ze;function mM(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,su(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,x,v,_){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),y(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,x,v):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Zt&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Zt&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let x=e.get(m),v=x.envMap,_=x.envMapRotation;v&&(g.envMap.value=v,Cs.copy(_),Cs.x*=-1,Cs.y*=-1,Cs.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Cs.y*=-1,Cs.z*=-1),g.envMapRotation.value.setFromMatrix4(pM.makeRotationFromEuler(Cs)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,x,v){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=v*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,x){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Zt&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let x=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function gM(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,v){let _=v.program;n.uniformBlockBinding(x,_)}function c(x,v){let _=s[x.id];_===void 0&&(p(x),_=h(x),s[x.id]=_,x.addEventListener("dispose",g));let E=v.program;n.updateUBOMapping(x,E);let A=e.render.frame;r[x.id]!==A&&(f(x),r[x.id]=A)}function h(x){let v=u();x.__bindingPointIndex=v;let _=i.createBuffer(),E=x.__size,A=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,E,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,_),_}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){let v=s[x.id],_=x.uniforms,E=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let A=0,C=_.length;A<C;A++){let P=Array.isArray(_[A])?_[A]:[_[A]];for(let b=0,S=P.length;b<S;b++){let I=P[b];if(d(I,A,b,E)===!0){let N=I.__offset,H=Array.isArray(I.value)?I.value:[I.value],X=0;for(let D=0;D<H.length;D++){let z=H[D],Y=y(z);typeof z=="number"||typeof z=="boolean"?(I.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,N+X,I.__data)):z.isMatrix3?(I.__data[0]=z.elements[0],I.__data[1]=z.elements[1],I.__data[2]=z.elements[2],I.__data[3]=0,I.__data[4]=z.elements[3],I.__data[5]=z.elements[4],I.__data[6]=z.elements[5],I.__data[7]=0,I.__data[8]=z.elements[6],I.__data[9]=z.elements[7],I.__data[10]=z.elements[8],I.__data[11]=0):(z.toArray(I.__data,X),X+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(x,v,_,E){let A=x.value,C=v+"_"+_;if(E[C]===void 0)return typeof A=="number"||typeof A=="boolean"?E[C]=A:E[C]=A.clone(),!0;{let P=E[C];if(typeof A=="number"||typeof A=="boolean"){if(P!==A)return E[C]=A,!0}else if(P.equals(A)===!1)return P.copy(A),!0}return!1}function p(x){let v=x.uniforms,_=0,E=16;for(let C=0,P=v.length;C<P;C++){let b=Array.isArray(v[C])?v[C]:[v[C]];for(let S=0,I=b.length;S<I;S++){let N=b[S],H=Array.isArray(N.value)?N.value:[N.value];for(let X=0,D=H.length;X<D;X++){let z=H[X],Y=y(z),k=_%E,ae=k%Y.boundary,ne=k+ae;_+=ae,ne!==0&&E-ne<Y.storage&&(_+=E-ne),N.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=_,_+=Y.storage}}}let A=_%E;return A>0&&(_+=E-A),x.__size=_,x.__cache={},this}function y(x){let v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=48,v.storage=48):x.isMatrix4?(v.boundary=64,v.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),v}function g(x){let v=x.target;v.removeEventListener("dispose",g);let _=a.indexOf(v.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function m(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var vc=class{constructor(e={}){let{canvas:t=Hf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;let p=new Uint32Array(4),y=new Int32Array(4),g=null,m=null,x=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,E=!1;this._outputColorSpace=ln;let A=0,C=0,P=null,b=-1,S=null,I=new vt,N=new vt,H=null,X=new Ve(0),D=0,z=t.width,Y=t.height,k=1,ae=null,ne=null,se=new vt(0,0,z,Y),De=new vt(0,0,z,Y),ke=!1,Qe=new Hi,Xe=!1,$=!1,ee=new Ze,Me=new L,Le=new vt,Te={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},tt=!1;function yt(){return P===null?k:1}let R=n;function ie(w,F){return t.getContext(w,F)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",me,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",le,!1),R===null){let F="webgl2";if(R=ie(F,w),R===null)throw ie(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let j,K,J,fe,re,pe,Ge,He,T,M,B,W,te,q,Ie,de,Ae,Ce,oe,ve,Be,Pe,xe,Ye;function U(){j=new U_(R),j.init(),Pe=new uM(R,j),K=new A_(R,j,e,Pe),J=new cM(R,j),K.reversedDepthBuffer&&f&&J.buffers.depth.setReversed(!0),fe=new O_(R),re=new Jv,pe=new hM(R,j,J,re,K,Pe,fe),Ge=new R_(_),He=new D_(_),T=new G0(R),xe=new E_(R,T),M=new N_(R,T,fe,xe),B=new z_(R,M,T,fe),oe=new B_(R,K,pe),de=new C_(re),W=new Zv(_,Ge,He,j,K,xe,de),te=new mM(_,re),q=new jv,Ie=new sM(j),Ce=new w_(_,Ge,He,J,B,d,l),Ae=new oM(_,B,K),Ye=new gM(R,fe,K,J),ve=new T_(R,j,fe),Be=new F_(R,j,fe),fe.programs=W.programs,_.capabilities=K,_.extensions=j,_.properties=re,_.renderLists=q,_.shadowMap=Ae,_.state=J,_.info=fe}U();let he=new Su(_,R);this.xr=he,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let w=j.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=j.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(w){w!==void 0&&(k=w,this.setSize(z,Y,!1))},this.getSize=function(w){return w.set(z,Y)},this.setSize=function(w,F,V=!0){if(he.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=w,Y=F,t.width=Math.floor(w*k),t.height=Math.floor(F*k),V===!0&&(t.style.width=w+"px",t.style.height=F+"px"),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(z*k,Y*k).floor()},this.setDrawingBufferSize=function(w,F,V){z=w,Y=F,k=V,t.width=Math.floor(w*V),t.height=Math.floor(F*V),this.setViewport(0,0,w,F)},this.getCurrentViewport=function(w){return w.copy(I)},this.getViewport=function(w){return w.copy(se)},this.setViewport=function(w,F,V,G){w.isVector4?se.set(w.x,w.y,w.z,w.w):se.set(w,F,V,G),J.viewport(I.copy(se).multiplyScalar(k).round())},this.getScissor=function(w){return w.copy(De)},this.setScissor=function(w,F,V,G){w.isVector4?De.set(w.x,w.y,w.z,w.w):De.set(w,F,V,G),J.scissor(N.copy(De).multiplyScalar(k).round())},this.getScissorTest=function(){return ke},this.setScissorTest=function(w){J.setScissorTest(ke=w)},this.setOpaqueSort=function(w){ae=w},this.setTransparentSort=function(w){ne=w},this.getClearColor=function(w){return w.copy(Ce.getClearColor())},this.setClearColor=function(){Ce.setClearColor(...arguments)},this.getClearAlpha=function(){return Ce.getClearAlpha()},this.setClearAlpha=function(){Ce.setClearAlpha(...arguments)},this.clear=function(w=!0,F=!0,V=!0){let G=0;if(w){let O=!1;if(P!==null){let ce=P.texture.format;O=ce===Bl||ce===Ol||ce===Fl}if(O){let ce=P.texture.type,_e=ce===qn||ce===Wi||ce===xr||ce===vr||ce===Dl||ce===Ul,Ee=Ce.getClearColor(),be=Ce.getClearAlpha(),Oe=Ee.r,ze=Ee.g,Ue=Ee.b;_e?(p[0]=Oe,p[1]=ze,p[2]=Ue,p[3]=be,R.clearBufferuiv(R.COLOR,0,p)):(y[0]=Oe,y[1]=ze,y[2]=Ue,y[3]=be,R.clearBufferiv(R.COLOR,0,y))}else G|=R.COLOR_BUFFER_BIT}F&&(G|=R.DEPTH_BUFFER_BIT),V&&(G|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",me,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",le,!1),Ce.dispose(),q.dispose(),Ie.dispose(),re.dispose(),Ge.dispose(),He.dispose(),B.dispose(),xe.dispose(),Ye.dispose(),W.dispose(),he.dispose(),he.removeEventListener("sessionstart",Zn),he.removeEventListener("sessionend",Xu),Ji.stop()};function me(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function we(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let w=fe.autoReset,F=Ae.enabled,V=Ae.autoUpdate,G=Ae.needsUpdate,O=Ae.type;U(),fe.autoReset=w,Ae.enabled=F,Ae.autoUpdate=V,Ae.needsUpdate=G,Ae.type=O}function le(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Q(w){let F=w.target;F.removeEventListener("dispose",Q),Re(F)}function Re(w){We(w),re.remove(w)}function We(w){let F=re.get(w).programs;F!==void 0&&(F.forEach(function(V){W.releaseProgram(V)}),w.isShaderMaterial&&W.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,V,G,O,ce){F===null&&(F=Te);let _e=O.isMesh&&O.matrixWorld.determinant()<0,Ee=Hm(w,F,V,G,O);J.setMaterial(G,_e);let be=V.index,Oe=1;if(G.wireframe===!0){if(be=M.getWireframeAttribute(V),be===void 0)return;Oe=2}let ze=V.drawRange,Ue=V.attributes.position,nt=ze.start*Oe,ht=(ze.start+ze.count)*Oe;ce!==null&&(nt=Math.max(nt,ce.start*Oe),ht=Math.min(ht,(ce.start+ce.count)*Oe)),be!==null?(nt=Math.max(nt,0),ht=Math.min(ht,be.count)):Ue!=null&&(nt=Math.max(nt,0),ht=Math.min(ht,Ue.count));let Rt=ht-nt;if(Rt<0||Rt===1/0)return;xe.setup(O,G,Ee,V,be);let St,ft=ve;if(be!==null&&(St=T.get(be),ft=Be,ft.setIndex(St)),O.isMesh)G.wireframe===!0?(J.setLineWidth(G.wireframeLinewidth*yt()),ft.setMode(R.LINES)):ft.setMode(R.TRIANGLES);else if(O.isLine){let Ne=G.linewidth;Ne===void 0&&(Ne=1),J.setLineWidth(Ne*yt()),O.isLineSegments?ft.setMode(R.LINES):O.isLineLoop?ft.setMode(R.LINE_LOOP):ft.setMode(R.LINE_STRIP)}else O.isPoints?ft.setMode(R.POINTS):O.isSprite&&ft.setMode(R.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)or("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ft.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(j.get("WEBGL_multi_draw"))ft.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ne=O._multiDrawStarts,Tt=O._multiDrawCounts,ot=O._multiDrawCount,_n=be?T.get(be).bytesPerElement:1,Bs=re.get(G).currentProgram.getUniforms();for(let vn=0;vn<ot;vn++)Bs.setValue(R,"_gl_DrawID",vn),ft.render(Ne[vn]/_n,Tt[vn])}else if(O.isInstancedMesh)ft.renderInstances(nt,Rt,O.count);else if(V.isInstancedBufferGeometry){let Ne=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Tt=Math.min(V.instanceCount,Ne);ft.renderInstances(nt,Rt,Tt)}else ft.render(nt,Rt)};function xt(w,F,V){w.transparent===!0&&w.side===Dn&&w.forceSinglePass===!1?(w.side=Zt,w.needsUpdate=!0,oo(w,F,V),w.side=gi,w.needsUpdate=!0,oo(w,F,V),w.side=Dn):oo(w,F,V)}this.compile=function(w,F,V=null){V===null&&(V=w),m=Ie.get(V),m.init(F),v.push(m),V.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),w!==V&&w.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),m.setupLights();let G=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ce=O.material;if(ce)if(Array.isArray(ce))for(let _e=0;_e<ce.length;_e++){let Ee=ce[_e];xt(Ee,V,O),G.add(Ee)}else xt(ce,V,O),G.add(ce)}),m=v.pop(),G},this.compileAsync=function(w,F,V=null){let G=this.compile(w,F,V);return new Promise(O=>{function ce(){if(G.forEach(function(_e){re.get(_e).currentProgram.isReady()&&G.delete(_e)}),G.size===0){O(w);return}setTimeout(ce,10)}j.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let lt=null;function li(w){lt&&lt(w)}function Zn(){Ji.stop()}function Xu(){Ji.start()}let Ji=new vp;Ji.setAnimationLoop(li),typeof self<"u"&&Ji.setContext(self),this.setAnimationLoop=function(w){lt=w,he.setAnimationLoop(w),w===null?Ji.stop():Ji.start()},he.addEventListener("sessionstart",Zn),he.addEventListener("sessionend",Xu),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(he.cameraAutoUpdate===!0&&he.updateCamera(F),F=he.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,F,P),m=Ie.get(w,v.length),m.init(F),v.push(m),ee.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Qe.setFromProjectionMatrix(ee,zn,F.reversedDepth),$=this.localClippingEnabled,Xe=de.init(this.clippingPlanes,$),g=q.get(w,x.length),g.init(),x.push(g),he.enabled===!0&&he.isPresenting===!0){let ce=_.xr.getDepthSensingMesh();ce!==null&&zc(ce,F,-1/0,_.sortObjects)}zc(w,F,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(ae,ne),tt=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,tt&&Ce.addToRenderList(g,w),this.info.render.frame++,Xe===!0&&de.beginShadows();let V=m.state.shadowsArray;Ae.render(V,w,F),Xe===!0&&de.endShadows(),this.info.autoReset===!0&&this.info.reset();let G=g.opaque,O=g.transmissive;if(m.setupLights(),F.isArrayCamera){let ce=F.cameras;if(O.length>0)for(let _e=0,Ee=ce.length;_e<Ee;_e++){let be=ce[_e];$u(G,O,w,be)}tt&&Ce.render(w);for(let _e=0,Ee=ce.length;_e<Ee;_e++){let be=ce[_e];qu(g,w,be,be.viewport)}}else O.length>0&&$u(G,O,w,F),tt&&Ce.render(w),qu(g,w,F);P!==null&&C===0&&(pe.updateMultisampleRenderTarget(P),pe.updateRenderTargetMipmap(P)),w.isScene===!0&&w.onAfterRender(_,w,F),xe.resetDefaultState(),b=-1,S=null,v.pop(),v.length>0?(m=v[v.length-1],Xe===!0&&de.setGlobalState(_.clippingPlanes,m.state.camera)):m=null,x.pop(),x.length>0?g=x[x.length-1]:g=null};function zc(w,F,V,G){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)V=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)m.pushLight(w),w.castShadow&&m.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Qe.intersectsSprite(w)){G&&Le.setFromMatrixPosition(w.matrixWorld).applyMatrix4(ee);let _e=B.update(w),Ee=w.material;Ee.visible&&g.push(w,_e,Ee,V,Le.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Qe.intersectsObject(w))){let _e=B.update(w),Ee=w.material;if(G&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Le.copy(w.boundingSphere.center)):(_e.boundingSphere===null&&_e.computeBoundingSphere(),Le.copy(_e.boundingSphere.center)),Le.applyMatrix4(w.matrixWorld).applyMatrix4(ee)),Array.isArray(Ee)){let be=_e.groups;for(let Oe=0,ze=be.length;Oe<ze;Oe++){let Ue=be[Oe],nt=Ee[Ue.materialIndex];nt&&nt.visible&&g.push(w,_e,nt,V,Le.z,Ue)}}else Ee.visible&&g.push(w,_e,Ee,V,Le.z,null)}}let ce=w.children;for(let _e=0,Ee=ce.length;_e<Ee;_e++)zc(ce[_e],F,V,G)}function qu(w,F,V,G){let O=w.opaque,ce=w.transmissive,_e=w.transparent;m.setupLightsView(V),Xe===!0&&de.setGlobalState(_.clippingPlanes,V),G&&J.viewport(I.copy(G)),O.length>0&&ao(O,F,V),ce.length>0&&ao(ce,F,V),_e.length>0&&ao(_e,F,V),J.buffers.depth.setTest(!0),J.buffers.depth.setMask(!0),J.buffers.color.setMask(!0),J.setPolygonOffset(!1)}function $u(w,F,V,G){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[G.id]===void 0&&(m.state.transmissionRenderTarget[G.id]=new jn(1,1,{generateMipmaps:!0,type:j.has("EXT_color_buffer_half_float")||j.has("EXT_color_buffer_float")?_r:qn,minFilter:Gi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:rt.workingColorSpace}));let ce=m.state.transmissionRenderTarget[G.id],_e=G.viewport||I;ce.setSize(_e.z*_.transmissionResolutionScale,_e.w*_.transmissionResolutionScale);let Ee=_.getRenderTarget(),be=_.getActiveCubeFace(),Oe=_.getActiveMipmapLevel();_.setRenderTarget(ce),_.getClearColor(X),D=_.getClearAlpha(),D<1&&_.setClearColor(16777215,.5),_.clear(),tt&&Ce.render(V);let ze=_.toneMapping;_.toneMapping=wi;let Ue=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),m.setupLightsView(G),Xe===!0&&de.setGlobalState(_.clippingPlanes,G),ao(w,V,G),pe.updateMultisampleRenderTarget(ce),pe.updateRenderTargetMipmap(ce),j.has("WEBGL_multisampled_render_to_texture")===!1){let nt=!1;for(let ht=0,Rt=F.length;ht<Rt;ht++){let St=F[ht],ft=St.object,Ne=St.geometry,Tt=St.material,ot=St.group;if(Tt.side===Dn&&ft.layers.test(G.layers)){let _n=Tt.side;Tt.side=Zt,Tt.needsUpdate=!0,Yu(ft,V,G,Ne,Tt,ot),Tt.side=_n,Tt.needsUpdate=!0,nt=!0}}nt===!0&&(pe.updateMultisampleRenderTarget(ce),pe.updateRenderTargetMipmap(ce))}_.setRenderTarget(Ee,be,Oe),_.setClearColor(X,D),Ue!==void 0&&(G.viewport=Ue),_.toneMapping=ze}function ao(w,F,V){let G=F.isScene===!0?F.overrideMaterial:null;for(let O=0,ce=w.length;O<ce;O++){let _e=w[O],Ee=_e.object,be=_e.geometry,Oe=_e.group,ze=_e.material;ze.allowOverride===!0&&G!==null&&(ze=G),Ee.layers.test(V.layers)&&Yu(Ee,F,V,be,ze,Oe)}}function Yu(w,F,V,G,O,ce){w.onBeforeRender(_,F,V,G,O,ce),w.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(_,F,V,G,w,ce),O.transparent===!0&&O.side===Dn&&O.forceSinglePass===!1?(O.side=Zt,O.needsUpdate=!0,_.renderBufferDirect(V,F,G,O,w,ce),O.side=gi,O.needsUpdate=!0,_.renderBufferDirect(V,F,G,O,w,ce),O.side=Dn):_.renderBufferDirect(V,F,G,O,w,ce),w.onAfterRender(_,F,V,G,O,ce)}function oo(w,F,V){F.isScene!==!0&&(F=Te);let G=re.get(w),O=m.state.lights,ce=m.state.shadowsArray,_e=O.state.version,Ee=W.getParameters(w,O.state,ce,F,V),be=W.getProgramCacheKey(Ee),Oe=G.programs;G.environment=w.isMeshStandardMaterial?F.environment:null,G.fog=F.fog,G.envMap=(w.isMeshStandardMaterial?He:Ge).get(w.envMap||G.environment),G.envMapRotation=G.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Oe===void 0&&(w.addEventListener("dispose",Q),Oe=new Map,G.programs=Oe);let ze=Oe.get(be);if(ze!==void 0){if(G.currentProgram===ze&&G.lightsStateVersion===_e)return Ju(w,Ee),ze}else Ee.uniforms=W.getUniforms(w),w.onBeforeCompile(Ee,_),ze=W.acquireProgram(Ee,be),Oe.set(be,ze),G.uniforms=Ee.uniforms;let Ue=G.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ue.clippingPlanes=de.uniform),Ju(w,Ee),G.needsLights=Gm(w),G.lightsStateVersion=_e,G.needsLights&&(Ue.ambientLightColor.value=O.state.ambient,Ue.lightProbe.value=O.state.probe,Ue.directionalLights.value=O.state.directional,Ue.directionalLightShadows.value=O.state.directionalShadow,Ue.spotLights.value=O.state.spot,Ue.spotLightShadows.value=O.state.spotShadow,Ue.rectAreaLights.value=O.state.rectArea,Ue.ltc_1.value=O.state.rectAreaLTC1,Ue.ltc_2.value=O.state.rectAreaLTC2,Ue.pointLights.value=O.state.point,Ue.pointLightShadows.value=O.state.pointShadow,Ue.hemisphereLights.value=O.state.hemi,Ue.directionalShadowMap.value=O.state.directionalShadowMap,Ue.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ue.spotShadowMap.value=O.state.spotShadowMap,Ue.spotLightMatrix.value=O.state.spotLightMatrix,Ue.spotLightMap.value=O.state.spotLightMap,Ue.pointShadowMap.value=O.state.pointShadowMap,Ue.pointShadowMatrix.value=O.state.pointShadowMatrix),G.currentProgram=ze,G.uniformsList=null,ze}function Zu(w){if(w.uniformsList===null){let F=w.currentProgram.getUniforms();w.uniformsList=wr.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function Ju(w,F){let V=re.get(w);V.outputColorSpace=F.outputColorSpace,V.batching=F.batching,V.batchingColor=F.batchingColor,V.instancing=F.instancing,V.instancingColor=F.instancingColor,V.instancingMorph=F.instancingMorph,V.skinning=F.skinning,V.morphTargets=F.morphTargets,V.morphNormals=F.morphNormals,V.morphColors=F.morphColors,V.morphTargetsCount=F.morphTargetsCount,V.numClippingPlanes=F.numClippingPlanes,V.numIntersection=F.numClipIntersection,V.vertexAlphas=F.vertexAlphas,V.vertexTangents=F.vertexTangents,V.toneMapping=F.toneMapping}function Hm(w,F,V,G,O){F.isScene!==!0&&(F=Te),pe.resetTextureUnits();let ce=F.fog,_e=G.isMeshStandardMaterial?F.environment:null,Ee=P===null?_.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:ms,be=(G.isMeshStandardMaterial?He:Ge).get(G.envMap||_e),Oe=G.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,ze=!!V.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ue=!!V.morphAttributes.position,nt=!!V.morphAttributes.normal,ht=!!V.morphAttributes.color,Rt=wi;G.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(Rt=_.toneMapping);let St=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ft=St!==void 0?St.length:0,Ne=re.get(G),Tt=m.state.lights;if(Xe===!0&&($===!0||w!==S)){let an=w===S&&G.id===b;de.setState(G,w,an)}let ot=!1;G.version===Ne.__version?(Ne.needsLights&&Ne.lightsStateVersion!==Tt.state.version||Ne.outputColorSpace!==Ee||O.isBatchedMesh&&Ne.batching===!1||!O.isBatchedMesh&&Ne.batching===!0||O.isBatchedMesh&&Ne.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ne.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ne.instancing===!1||!O.isInstancedMesh&&Ne.instancing===!0||O.isSkinnedMesh&&Ne.skinning===!1||!O.isSkinnedMesh&&Ne.skinning===!0||O.isInstancedMesh&&Ne.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ne.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ne.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ne.instancingMorph===!1&&O.morphTexture!==null||Ne.envMap!==be||G.fog===!0&&Ne.fog!==ce||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==de.numPlanes||Ne.numIntersection!==de.numIntersection)||Ne.vertexAlphas!==Oe||Ne.vertexTangents!==ze||Ne.morphTargets!==Ue||Ne.morphNormals!==nt||Ne.morphColors!==ht||Ne.toneMapping!==Rt||Ne.morphTargetsCount!==ft)&&(ot=!0):(ot=!0,Ne.__version=G.version);let _n=Ne.currentProgram;ot===!0&&(_n=oo(G,F,O));let Bs=!1,vn=!1,Br=!1,At=_n.getUniforms(),In=Ne.uniforms;if(J.useProgram(_n.program)&&(Bs=!0,vn=!0,Br=!0),G.id!==b&&(b=G.id,vn=!0),Bs||S!==w){J.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),At.setValue(R,"projectionMatrix",w.projectionMatrix),At.setValue(R,"viewMatrix",w.matrixWorldInverse);let fn=At.map.cameraPosition;fn!==void 0&&fn.setValue(R,Me.setFromMatrixPosition(w.matrixWorld)),K.logarithmicDepthBuffer&&At.setValue(R,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&At.setValue(R,"isOrthographic",w.isOrthographicCamera===!0),S!==w&&(S=w,vn=!0,Br=!0)}if(O.isSkinnedMesh){At.setOptional(R,O,"bindMatrix"),At.setOptional(R,O,"bindMatrixInverse");let an=O.skeleton;an&&(an.boneTexture===null&&an.computeBoneTexture(),At.setValue(R,"boneTexture",an.boneTexture,pe))}O.isBatchedMesh&&(At.setOptional(R,O,"batchingTexture"),At.setValue(R,"batchingTexture",O._matricesTexture,pe),At.setOptional(R,O,"batchingIdTexture"),At.setValue(R,"batchingIdTexture",O._indirectTexture,pe),At.setOptional(R,O,"batchingColorTexture"),O._colorsTexture!==null&&At.setValue(R,"batchingColorTexture",O._colorsTexture,pe));let Pn=V.morphAttributes;if((Pn.position!==void 0||Pn.normal!==void 0||Pn.color!==void 0)&&oe.update(O,V,_n),(vn||Ne.receiveShadow!==O.receiveShadow)&&(Ne.receiveShadow=O.receiveShadow,At.setValue(R,"receiveShadow",O.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(In.envMap.value=be,In.flipEnvMap.value=be.isCubeTexture&&be.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&F.environment!==null&&(In.envMapIntensity.value=F.environmentIntensity),vn&&(At.setValue(R,"toneMappingExposure",_.toneMappingExposure),Ne.needsLights&&Vm(In,Br),ce&&G.fog===!0&&te.refreshFogUniforms(In,ce),te.refreshMaterialUniforms(In,G,k,Y,m.state.transmissionRenderTarget[w.id]),wr.upload(R,Zu(Ne),In,pe)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(wr.upload(R,Zu(Ne),In,pe),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&At.setValue(R,"center",O.center),At.setValue(R,"modelViewMatrix",O.modelViewMatrix),At.setValue(R,"normalMatrix",O.normalMatrix),At.setValue(R,"modelMatrix",O.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){let an=G.uniformsGroups;for(let fn=0,kc=an.length;fn<kc;fn++){let Ki=an[fn];Ye.update(Ki,_n),Ye.bind(Ki,_n)}}return _n}function Vm(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function Gm(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(w,F,V){let G=re.get(w);G.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),re.get(w.texture).__webglTexture=F,re.get(w.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:V,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,F){let V=re.get(w);V.__webglFramebuffer=F,V.__useDefaultFramebuffer=F===void 0};let Wm=R.createFramebuffer();this.setRenderTarget=function(w,F=0,V=0){P=w,A=F,C=V;let G=!0,O=null,ce=!1,_e=!1;if(w){let be=re.get(w);if(be.__useDefaultFramebuffer!==void 0)J.bindFramebuffer(R.FRAMEBUFFER,null),G=!1;else if(be.__webglFramebuffer===void 0)pe.setupRenderTarget(w);else if(be.__hasExternalTextures)pe.rebindTextures(w,re.get(w.texture).__webglTexture,re.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ue=w.depthTexture;if(be.__boundDepthTexture!==Ue){if(Ue!==null&&re.has(Ue)&&(w.width!==Ue.image.width||w.height!==Ue.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");pe.setupDepthRenderbuffer(w)}}let Oe=w.texture;(Oe.isData3DTexture||Oe.isDataArrayTexture||Oe.isCompressedArrayTexture)&&(_e=!0);let ze=re.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(ze[F])?O=ze[F][V]:O=ze[F],ce=!0):w.samples>0&&pe.useMultisampledRTT(w)===!1?O=re.get(w).__webglMultisampledFramebuffer:Array.isArray(ze)?O=ze[V]:O=ze,I.copy(w.viewport),N.copy(w.scissor),H=w.scissorTest}else I.copy(se).multiplyScalar(k).floor(),N.copy(De).multiplyScalar(k).floor(),H=ke;if(V!==0&&(O=Wm),J.bindFramebuffer(R.FRAMEBUFFER,O)&&G&&J.drawBuffers(w,O),J.viewport(I),J.scissor(N),J.setScissorTest(H),ce){let be=re.get(w.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+F,be.__webglTexture,V)}else if(_e){let be=F;for(let Oe=0;Oe<w.textures.length;Oe++){let ze=re.get(w.textures[Oe]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+Oe,ze.__webglTexture,V,be)}}else if(w!==null&&V!==0){let be=re.get(w.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,be.__webglTexture,V)}b=-1},this.readRenderTargetPixels=function(w,F,V,G,O,ce,_e,Ee=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=re.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_e!==void 0&&(be=be[_e]),be){J.bindFramebuffer(R.FRAMEBUFFER,be);try{let Oe=w.textures[Ee],ze=Oe.format,Ue=Oe.type;if(!K.textureFormatReadable(ze)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!K.textureTypeReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-G&&V>=0&&V<=w.height-O&&(w.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ee),R.readPixels(F,V,G,O,Pe.convert(ze),Pe.convert(Ue),ce))}finally{let Oe=P!==null?re.get(P).__webglFramebuffer:null;J.bindFramebuffer(R.FRAMEBUFFER,Oe)}}},this.readRenderTargetPixelsAsync=async function(w,F,V,G,O,ce,_e,Ee=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=re.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_e!==void 0&&(be=be[_e]),be)if(F>=0&&F<=w.width-G&&V>=0&&V<=w.height-O){J.bindFramebuffer(R.FRAMEBUFFER,be);let Oe=w.textures[Ee],ze=Oe.format,Ue=Oe.type;if(!K.textureFormatReadable(ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!K.textureTypeReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let nt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,nt),R.bufferData(R.PIXEL_PACK_BUFFER,ce.byteLength,R.STREAM_READ),w.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ee),R.readPixels(F,V,G,O,Pe.convert(ze),Pe.convert(Ue),0);let ht=P!==null?re.get(P).__webglFramebuffer:null;J.bindFramebuffer(R.FRAMEBUFFER,ht);let Rt=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await Vf(R,Rt,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,nt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,ce),R.deleteBuffer(nt),R.deleteSync(Rt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,F=null,V=0){let G=Math.pow(2,-V),O=Math.floor(w.image.width*G),ce=Math.floor(w.image.height*G),_e=F!==null?F.x:0,Ee=F!==null?F.y:0;pe.setTexture2D(w,0),R.copyTexSubImage2D(R.TEXTURE_2D,V,0,0,_e,Ee,O,ce),J.unbindTexture()};let Xm=R.createFramebuffer(),qm=R.createFramebuffer();this.copyTextureToTexture=function(w,F,V=null,G=null,O=0,ce=null){ce===null&&(O!==0?(or("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ce=O,O=0):ce=0);let _e,Ee,be,Oe,ze,Ue,nt,ht,Rt,St=w.isCompressedTexture?w.mipmaps[ce]:w.image;if(V!==null)_e=V.max.x-V.min.x,Ee=V.max.y-V.min.y,be=V.isBox3?V.max.z-V.min.z:1,Oe=V.min.x,ze=V.min.y,Ue=V.isBox3?V.min.z:0;else{let Pn=Math.pow(2,-O);_e=Math.floor(St.width*Pn),Ee=Math.floor(St.height*Pn),w.isDataArrayTexture?be=St.depth:w.isData3DTexture?be=Math.floor(St.depth*Pn):be=1,Oe=0,ze=0,Ue=0}G!==null?(nt=G.x,ht=G.y,Rt=G.z):(nt=0,ht=0,Rt=0);let ft=Pe.convert(F.format),Ne=Pe.convert(F.type),Tt;F.isData3DTexture?(pe.setTexture3D(F,0),Tt=R.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(pe.setTexture2DArray(F,0),Tt=R.TEXTURE_2D_ARRAY):(pe.setTexture2D(F,0),Tt=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,F.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,F.unpackAlignment);let ot=R.getParameter(R.UNPACK_ROW_LENGTH),_n=R.getParameter(R.UNPACK_IMAGE_HEIGHT),Bs=R.getParameter(R.UNPACK_SKIP_PIXELS),vn=R.getParameter(R.UNPACK_SKIP_ROWS),Br=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,St.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,St.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Oe),R.pixelStorei(R.UNPACK_SKIP_ROWS,ze),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ue);let At=w.isDataArrayTexture||w.isData3DTexture,In=F.isDataArrayTexture||F.isData3DTexture;if(w.isDepthTexture){let Pn=re.get(w),an=re.get(F),fn=re.get(Pn.__renderTarget),kc=re.get(an.__renderTarget);J.bindFramebuffer(R.READ_FRAMEBUFFER,fn.__webglFramebuffer),J.bindFramebuffer(R.DRAW_FRAMEBUFFER,kc.__webglFramebuffer);for(let Ki=0;Ki<be;Ki++)At&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,re.get(w).__webglTexture,O,Ue+Ki),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,re.get(F).__webglTexture,ce,Rt+Ki)),R.blitFramebuffer(Oe,ze,_e,Ee,nt,ht,_e,Ee,R.DEPTH_BUFFER_BIT,R.NEAREST);J.bindFramebuffer(R.READ_FRAMEBUFFER,null),J.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(O!==0||w.isRenderTargetTexture||re.has(w)){let Pn=re.get(w),an=re.get(F);J.bindFramebuffer(R.READ_FRAMEBUFFER,Xm),J.bindFramebuffer(R.DRAW_FRAMEBUFFER,qm);for(let fn=0;fn<be;fn++)At?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Pn.__webglTexture,O,Ue+fn):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Pn.__webglTexture,O),In?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,an.__webglTexture,ce,Rt+fn):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,an.__webglTexture,ce),O!==0?R.blitFramebuffer(Oe,ze,_e,Ee,nt,ht,_e,Ee,R.COLOR_BUFFER_BIT,R.NEAREST):In?R.copyTexSubImage3D(Tt,ce,nt,ht,Rt+fn,Oe,ze,_e,Ee):R.copyTexSubImage2D(Tt,ce,nt,ht,Oe,ze,_e,Ee);J.bindFramebuffer(R.READ_FRAMEBUFFER,null),J.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else In?w.isDataTexture||w.isData3DTexture?R.texSubImage3D(Tt,ce,nt,ht,Rt,_e,Ee,be,ft,Ne,St.data):F.isCompressedArrayTexture?R.compressedTexSubImage3D(Tt,ce,nt,ht,Rt,_e,Ee,be,ft,St.data):R.texSubImage3D(Tt,ce,nt,ht,Rt,_e,Ee,be,ft,Ne,St):w.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,ce,nt,ht,_e,Ee,ft,Ne,St.data):w.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,ce,nt,ht,St.width,St.height,ft,St.data):R.texSubImage2D(R.TEXTURE_2D,ce,nt,ht,_e,Ee,ft,Ne,St);R.pixelStorei(R.UNPACK_ROW_LENGTH,ot),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,_n),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Bs),R.pixelStorei(R.UNPACK_SKIP_ROWS,vn),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Br),ce===0&&F.generateMipmaps&&R.generateMipmap(Tt),J.unbindTexture()},this.initRenderTarget=function(w){re.get(w).__webglFramebuffer===void 0&&pe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?pe.setTextureCube(w,0):w.isData3DTexture?pe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?pe.setTexture2DArray(w,0):pe.setTexture2D(w,0),J.unbindTexture()},this.resetState=function(){A=0,C=0,P=null,J.reset(),xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=rt._getUnpackColorSpace()}};var hn=Object.freeze({chalk:16117464,teal:2645088,deep:1588301,moss:5081976,gold:14460501,copper:10707265,ink:2308168}),Tr={chalk:new Dt({name:"chalk-sail",color:hn.chalk,roughness:.82,side:Dn}),stone:new Dt({name:"teal-basalt",color:hn.teal,roughness:.94,flatShading:!0}),dark:new Dt({name:"deep-basalt",color:hn.deep,roughness:.92,flatShading:!0}),moss:new Dt({name:"moss",color:hn.moss,roughness:.98}),gold:new Dt({name:"aged-brass",color:hn.gold,roughness:.42,metalness:.58}),copper:new Dt({name:"ochre-ceramic",color:hn.copper,roughness:.85}),ink:new Dt({name:"navy-cloth",color:hn.ink,roughness:.9}),glow:new Dt({name:"aether-glass",color:10941148,emissive:5287070,emissiveIntensity:.8,roughness:.28,metalness:.15}),skin:new Dt({name:"pilot-skin",color:13212542,roughness:.9}),turf:new Dt({name:"weathered-turf",color:6720632,roughness:1,flatShading:!0}),sand:new Dt({name:"mineral-sand",color:10070668,roughness:1,flatShading:!0})},Sc={turf:Tr.turf.clone(),sand:Tr.sand.clone()};Object.assign(Sc.turf,{name:"terrain-patch-turf",polygonOffset:!0,polygonOffsetFactor:0,polygonOffsetUnits:-1});Object.assign(Sc.sand,{name:"terrain-patch-sand",polygonOffset:!0,polygonOffsetFactor:0,polygonOffsetUnits:-2});var yM=i=>Tr[i]||Tr.stone,Ap=i=>{let e=i+1>>>0;return()=>(e=Math.imul(1664525,e)+1013904223>>>0,e/4294967296)},Ke=(i,e,t,n)=>{let s=new pt(i,typeof e=="string"?yM(e):e);return t&&s.position.set(...t),n&&s.scale.set(...n),s.castShadow=!0,s.receiveShadow=!0,s},nn=(i,e,t,n=10)=>new yi(i,e,t,n);function Wt(i,e,t,n="gold",s=6){let r=new L(...i),a=new L(...e),o=a.clone().sub(r),l=Ke(nn(t,t,o.length(),s),n);return l.position.copy(r).add(a).multiplyScalar(.5),l.quaternion.setFromUnitVectors(new L(0,1,0),o.normalize()),l}function $n(i,e,t="gold",n=32){return Ke(new Wn(i,e,5,n),t)}function Cp(i){let e=Object.keys(i[0].attributes),t=new Et;for(let n of e){let s=i.map(l=>l.attributes[n]),r=s[0].array.constructor,a=new r(s.reduce((l,c)=>l+c.array.length,0)),o=0;for(let l of s)a.set(l.array,o),o+=l.array.length;t.setAttribute(n,new Lt(a,s[0].itemSize,s[0].normalized))}return t.computeBoundingSphere(),t}function bc(i){i.updateMatrixWorld(!0);let e=new Map,t=[];i.traverse(n=>{if(n.isMesh&&!n.isInstancedMesh&&!n.isSkinnedMesh&&!Array.isArray(n.material)){let s=(n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone()).applyMatrix4(n.matrixWorld),r=`${n.material.uuid}:${Number(n.castShadow)}:${Number(n.receiveShadow)}`;e.has(r)||e.set(r,{material:n.material,geometries:[],castShadow:n.castShadow,receiveShadow:n.receiveShadow}),e.get(r).geometries.push(s),t.push(n)}});for(let n of t)n.removeFromParent();for(let{material:n,geometries:s,castShadow:r,receiveShadow:a}of e.values()){let o=Ke(Cp(s),n);o.name=n.name+"-merged",o.castShadow=r,o.receiveShadow=a,i.add(o);for(let l of s)l.dispose()}return i}function xM(i,e,t){let n=new It;n.name=`landmark-${e}`;let s=[],r=i*1.04+6,a=[2.45,-.65,1.1,2.8,-1.8,.3][e%6],o=Math.sin(a)*r,l=Math.cos(a)*r,c=Ke(nn(5.7,2.2,5.5,t?9:5),"stone",[o,-3.2,l]);n.add(c);let h=Wt([Math.sin(a)*i*.8,-3.5,Math.cos(a)*i*.8],[o,-3.5,l],3.1,"dark",6);n.add(h);let u=(d,p,y,g=.35,m="chalk")=>{n.add(Ke(nn(g,g*1.2,y,t?8:5),m,[d,y/2,p])),s.push({shape:"cylinder",x:d,z:p,y:0,radius:g*1.2,height:y})},f=(d,p)=>[o+d,l+p];if(e===0){for(let y of[-3.6,3.6])for(let g of[-2.8,2.8])u(...f(y,g),4.6,.15,"gold");let d=new mr;d.moveTo(-4.2,0),d.lineTo(0,2.1),d.lineTo(4.2,0),d.lineTo(4.2,-.065),d.lineTo(0,2.035),d.lineTo(-4.2,-.065),d.closePath();let p=Ke(new Da(d,{depth:6.4,bevelEnabled:!1}),"chalk",[o,4.5,l-3.2]);n.add(p),n.add(Wt([o-4.2,4.5,l-3.2],[o,6.6,l-3.2],.055),Wt([o,6.6,l-3.2],[o+4.2,4.5,l-3.2],.055),Wt([o,6.6,l-3.2],[o,6.6,l+3.2],.055));for(let y=0;y<5;y++){let g=Ke(new Vn(.23,.75,3),"copper",[o-2+y,4.3,l-3.25]);g.rotation.z=Math.PI,n.add(g)}}else if(e===1){for(let y of[-3.3,3.3])u(...f(y,0),5.7,.4);let d=Ke(new Wn(3.3,.32,5,t?24:12,Math.PI),"chalk",[o,5.7,l]);n.add(d);let p=$n(1.25,.095);p.position.set(o,5.9,l),n.add(p),n.add(Wt([o,5.7,l],[o,9.6,l],.075));for(let y of[-1,1]){let g=Ke(new Bt(1.6,.35,.1),"gold",[o+y*.8,9.2,l]);g.rotation.z=y*.12,n.add(g)}}else if(e===2){for(let p of[-3,3]){for(let y of[-3,3])u(...f(y,p),p<0?5.8:4.6,.55);n.add(Ke(new Bt(7,.65,1.3),"chalk",[o,p<0?5.7:4.5,l+p]))}for(let p=0;p<5;p++){let y=Ke(new Bt(6.4,.16,1),"sand",[o,.035,l-2.4+p*1.2]);n.add(y)}let d=Ke(new ys(1.15,0),"dark",[o+4.5,.5,l+3.3],[1,.5,1]);n.add(d),s.push({shape:"cylinder",x:o+4.5,z:l+3.3,y:0,radius:1.2,height:1.1})}else if(e===3){for(let d of[-3.6,3.6])u(...f(d,0),7.8,.4,"dark");n.add(Wt([o-3.6,7.8,l],[o,10,l],.16),Wt([o,10,l],[o+3.6,7.8,l],.16)),n.add(Ke(new Gn(1.1,0),"glow",[o,9.1,l],[.6,1.7,.6]));for(let d=0;d<3;d++){let p=$n(1.35+d*.35,.055);p.position.set(o,7.1+d*.75,l),p.rotation.x=Math.PI/2,n.add(p)}n.add(Wt([o,10,l],[o,13,l],.055))}else if(e===4){for(let p=0;p<7;p++){let y=p/6*Math.PI*1.45-.7,g=o+Math.sin(y)*4.2,m=l+Math.cos(y)*4.2;if(u(g,m,5.5+p%2*.6,.42),n.add(Ke(nn(.65,.65,.22,6),"gold",[g,5.6+p%2*.6,m])),p<6){let x=(p+1)/6*Math.PI*1.45-.7;n.add(Wt([g,5.45,m],[o+Math.sin(x)*4.2,5.45,l+Math.cos(x)*4.2],.22,"chalk"))}}let d=$n(2.4,.08);d.position.set(o,.11,l),d.rotation.x=Math.PI/2,n.add(d)}else{for(let y of[-3.5,3.5])u(...f(y,0),5.3,.45);let d=Ke(new Wn(3.5,.12,5,t?28:14,Math.PI),"gold",[o,5.3,l]);n.add(d);for(let y=1;y<4;y++){let g=d.clone();g.rotation.y=y*Math.PI/4,n.add(g)}let p=$n(3.5,.12);p.rotation.x=Math.PI/2,p.position.set(o,5.3,l),n.add(p),n.add(Ke(new Gn(.75,0),"glow",[o,6.5,l]))}return n.userData.obstacles=s,n}function Tp(i,e,t,n){let s=new It;s.name=`island-${e}-lod-${n}`;let r=Ap(e*37+11),a=n?40:18,o=new Dt({name:`island-${e}-terrace`,color:[7904390,6590082,6323326][t%3],roughness:1,flatShading:!0});s.add(Ke(nn(i,i*.98,.64,a),o,[0,-.32,0])),s.add(Ke(nn(i*.98,i*.78,i*.25,a),"stone",[0,-i*.125-.58,0])),s.add(Ke(nn(i*.79,i*.46,i*.31,a),"dark",[0,-i*.405-.5,0]));let l=Ke(new Vn(i*.48,i*.55,a),"stone",[0,-i*.83-.42,0]);l.rotation.z=Math.PI,s.add(l);for(let h=0;h<(n?22:9);h++){let u=h*Math.PI*2/(n?22:9)+r()*.1,f=i*(.88+r()*.07),d=i*(.12+r()*.2),p=Ke(nn(i*.1,i*.07,d,5),"stone",[Math.sin(u)*f,-d*.45-.25,Math.cos(u)*f]);p.rotation.y=u,p.rotation.z=(r()-.5)*.24,s.add(p)}if(n){let h=new gs(1,9);h.rotateX(-Math.PI/2);for(let f=0;f<Math.max(9,Math.round(i*.6));f++){let d=r()*Math.PI*2,p=i*(.23+r()*.62),y=Ke(h,f%3?Sc.turf:Sc.sand,[Math.sin(d)*p,f%3?.02:.03,Math.cos(d)*p],[1.5+r()*i*.12,1,1.2+r()*i*.1]);y.rotation.y=r()*6,y.castShadow=!1,s.add(y)}let u=$n(i*.72,.055,"copper",48);u.rotation.x=-Math.PI/2,u.position.y=.025,s.add(u);for(let f=0;f<10;f++){let d=Ke(new Bt(.32,.05,.9),"gold",[0,.025,i*(.17+f*.063)]);d.rotation.y=(e%3-1)*.1,s.add(d)}for(let f=0;f<8;f++){let d=f*Math.PI/4+.2,p=i*.84,y=Ke(new ys(i*.045,0),"chalk",[Math.sin(d)*p,.08,Math.cos(d)*p],[1,.45,1]);y.rotation.set(.2,d,.2),s.add(y)}for(let f=0;f<12;f++){let d=f*Math.PI/6,p=i*.84,y=Ke(new Bt(1.5,.13,2.1),"sand",[Math.sin(d)*p,.025,Math.cos(d)*p]);y.rotation.y=d,s.add(y)}}let c=xM(i,e,n);if(s.userData.obstacles=c.userData.obstacles,s.add(c),bc(s),n){let h=_M({radius:i,count:Math.round(i*2.2)+e*3,seed:e});s.add(h)}return s}function Rp({radius:i=12,region:e=0,index:t=0}={}){let n=new It;n.name=`island-${t}`;let s=typeof e=="number"?e:{\u8D77\u98A8:0,\u65B7\u6A4B:1,\u96F7\u96F2:2,breeze:0,bridge:1,storm:2}[e]||0,r=new ma;return r.addLevel(Tp(i,t,s,!0),0),r.addLevel(Tp(i,t,s,!1),145),n.add(r),n.userData={radius:i,region:s,index:t,collider:{shape:"cylinder",radius:i,height:.6,top:0},obstacles:r.levels[0].object.userData.obstacles,assetId:`aetherwake.island.${t+1}`,lodDistances:[0,145]},n}function _M({radius:i=12,count:e=24,seed:t=0}={}){let n=new It;n.name="windgrass-cluster";let s=Ap(t*41+9),r=new Mt,a=new ti(new Vn(.24,.9,3),Tr.moss,e*3),o=new ti(new xi(.09,0),Tr.gold,e);a.receiveShadow=!0;for(let l=0;l<e;l++){let c=s()*Math.PI*2,h=i*(.58+s()*.31),u=Math.sin(c)*h,f=Math.cos(c)*h;for(let d=0;d<3;d++)r.position.set(u+d*.23,.75,f+d*.18),r.rotation.set(.18,s()*6,.2+s()*.25),r.scale.set(1.7+s(),1.7+s()*1.8,2.2),r.updateMatrix(),a.setMatrixAt(l*3+d,r.matrix);r.position.set(u,1.7,f),r.rotation.set(0,0,0),r.scale.setScalar(1.8),r.updateMatrix(),o.setMatrixAt(l,r.matrix)}return a.name="instanced-grass",o.name="instanced-amber-seeds",n.add(a,o),n}function wu(i=0){let e=typeof i=="number"?i%3:{wind:0,solar:1,astral:2}[i]??0,t=new It;t.name=["wind-observatory","solar-observatory","astral-observatory"][e],t.add(Ke(nn(2.05,2.3,.3,12),"chalk",[0,.15,0])),t.add(Ke(nn(1.6,1.9,.18,12),"copper",[0,.39,0]));let n=$n(1.45,.07);n.rotation.x=Math.PI/2,n.position.y=.51,t.add(n);for(let r=0;r<8;r++){let a=r*Math.PI/4;t.add(Wt([Math.sin(a)*1.1,.53,Math.cos(a)*1.1],[Math.sin(a)*1.38,.53,Math.cos(a)*1.38],.03))}for(let r of[-1,1])t.add(Ke(nn(.19,.3,2.4,8),"chalk",[r*1,1.65,0])),t.add(Ke(nn(.3,.3,.13,8),"gold",[r*1,2.8,0]));t.add(Wt([-1,2.8,0],[1,2.8,0],.13));let s=Ke(new Gn(.47,0),"glow",[0,2.15,0],[.8,1.4,.8]);if(t.add(s),e===0){let r=$n(1.1,.085);r.position.y=2.15,r.rotation.y=.45,t.add(r),t.add(Wt([0,.5,0],[0,3.7,0],.08));for(let a=0;a<4;a++){let o=a*Math.PI/2,l=Ke(new Bt(.65,.18,.08),"gold",[Math.cos(o)*.5,3.5+Math.sin(o)*.5,0]);l.rotation.z=o+.35,t.add(l)}}if(e===1){for(let r=0;r<3;r++){let a=$n(.78+r*.18,.055);a.position.y=2.15,a.rotation.set(r*.8,.4+r*.65,.6),t.add(a)}for(let r=0;r<8;r++){let a=r*Math.PI/4;t.add(Wt([Math.cos(a)*1.05,2.15+Math.sin(a)*1.05,0],[Math.cos(a)*1.35,2.15+Math.sin(a)*1.35,0],.065))}}if(e===2){for(let r=0;r<3;r++){let a=$n(1.12,.065);a.position.y=2.2,a.rotation.set(r*Math.PI/3,.3+r,.5),t.add(a)}t.add(Ke(new Vn(.6,1,8),"gold",[0,3.65,0]));for(let r=0;r<4;r++){let a=r*Math.PI/2;t.add(Ke(new Gn(.16,0),"glow",[Math.sin(a)*1.48,2.6,Math.cos(a)*1.48]))}}return bc(t),t.userData={assetId:`aetherwake.station.${e+1}`,collider:{shape:"cylinder",radius:1.45,height:4.2},type:e},t}function Ip(i=0){let e=(i%12+12)%12,t=new It;t.name=`relic-${String(e+1).padStart(2,"0")}`;let n=[new Gn(.42,0),new xi(.42,0),new ys(.4,0)],s=Ke(n[e%3],"glow",[0,.7,0],[.8+e%4*.1,1.15+e%3*.15,.65]);s.rotation.set(e*.15,e*.38,0),t.add(s);for(let o=0;o<3;o++)o!==e%3&&n[o].dispose();let r=$n(.65,.045);r.position.y=.7,r.rotation.set(e%2?Math.PI/2:0,e*.28,e%3*.3),t.add(r);let a=3+e%4;for(let o=0;o<a;o++){let l=o*Math.PI*2/a+e*.31,c=Ke(new Bt(.11,.23,.12),"gold",[Math.cos(l)*.62,.7+Math.sin(l)*.62,0]);c.rotation.z=l,t.add(c)}if(e>=6){let o=$n(.34,.025,"chalk",16);o.position.y=.7,o.rotation.y=Math.PI/2,t.add(o)}return t.add(Ke(nn(.32,.43,.12,6),"dark",[0,.06,0])),bc(t),t.userData={assetId:`aetherwake.relic.${String(e+1).padStart(2,"0")}`,variant:e,collider:{shape:"sphere",radius:1.15,center:[0,.7,0]}},t}function Eu(i="tailwind",{radius:e=3,height:t=9,length:n=14}={}){let s={steady:"tailwind",thermal:"updraft",side:"crosswind",tail:"tailwind",up:"updraft",cross:"crosswind"}[i]||i,r=new It;r.name=`wind-${s}`;let a=new wn({name:`wind-${s}-light`,color:s==="updraft"?16766873:s==="crosswind"?12498677:12381918,transparent:!0,opacity:.48,depthWrite:!1}),o=s==="updraft"?24:28,l=new ti(new Vn(.18,.85,4),a,o),c=new Mt;l.name="wind-direction-volume",r.add(l);let h=new Float64Array(1),u=[];if(s==="updraft")for(let p=0;p<3;p++){let y=Ke(new Wn(e*.78,.055,4,40,Math.PI*1.65),a);y.rotation.x=-Math.PI/2,y.position.y=p*t/3,y.castShadow=!1,u.push(y),r.add(y)}else for(let p of[-1,1]){let y=new Vi(Array.from({length:9},(m,x)=>new L(p*e*.55+Math.sin(x*.8)*e*.08,.6+Math.sin(x*.6)*.25,-n/2+x*n/8))),g=Ke(new _s(y,20,.045,4,!1),a);g.castShadow=!1,r.add(g)}let f=(p=0)=>{let y=h[0]+=p;for(let g=0;g<o;g++){let m=(y*.13+g/o)%1,x=g*2.399+y*.25;s==="updraft"?(c.position.set(Math.cos(x)*e*.78,m*t,Math.sin(x)*e*.78),c.rotation.set(0,0,0)):(c.position.set(Math.sin(g*4.3)*e*.7,1.6+Math.sin(g*3.1)*1.7,(m-.5)*n),c.rotation.set(Math.PI/2,0,s==="crosswind"?Math.sin(y+g)*.3:0)),c.scale.setScalar(.7+Math.sin(m*Math.PI)*.5),c.updateMatrix(),l.setMatrixAt(g,c.matrix)}l.instanceMatrix.needsUpdate=!0;for(let g=0;g<u.length;g++)u[g].position.y=(y*1.4+g*t/3)%t,u[g].rotation.z=y*.25+g*2},d=(p,y)=>{let g=h[0]+=p[y];for(let m=0;m<o;m++){let x=(g*.13+m/o)%1,v=m*2.399+g*.25;s==="updraft"?(c.position.set(Math.cos(v)*e*.78,x*t,Math.sin(v)*e*.78),c.rotation.set(0,0,0)):(c.position.set(Math.sin(m*4.3)*e*.7,1.6+Math.sin(m*3.1)*1.7,(x-.5)*n),c.rotation.set(Math.PI/2,0,s==="crosswind"?Math.sin(g+m)*.3:0)),c.scale.setScalar(.7+Math.sin(x*Math.PI)*.5),c.updateMatrix(),l.setMatrixAt(m,c.matrix)}l.instanceMatrix.needsUpdate=!0;for(let m=0;m<u.length;m++)u[m].position.y=(g*1.4+m*t/3)%t,u[m].rotation.z=g*.25+m*2};return f(),r.userData={type:s,update:f,updatePacked:d,assetId:`aetherwake.wind.${s}`,distribution:{radius:e,height:t,length:n},fixedParticleSize:!0},r}function Ft(i,e,t){let n=[];for(let s of t){let r=new cn().setFromEuler(new bn(...s));n.push(r.x,r.y,r.z,r.w)}return new Mi(`${i}.quaternion`,e,n)}function Pp(){let i=new It;i.name="aether-pilot";let e=new Tn;e.name="root";let t=new Tn;t.name="hips",t.position.y=.82,e.add(t);let n=new Tn;n.name="torso",n.position.y=.22,t.add(n);let s=new Tn;s.name="head",s.position.y=.55,n.add(s);let r=new Tn;r.name="leftArm",r.position.set(-.32,.32,0),n.add(r);let a=new Tn;a.name="rightArm",a.position.set(.32,.32,0),n.add(a);let o=new Tn;o.name="leftLeg",o.position.set(-.15,-.05,0),t.add(o);let l=new Tn;l.name="rightLeg",l.position.set(.15,-.05,0),t.add(l);let c=[e,t,n,s,r,a,o,l];e.updateMatrixWorld(!0);let h=[],u=(D,z,Y,k,ae)=>{D.index&&(D=D.toNonIndexed());let ne=new Ze().compose(new L(...Y),new cn,new L(...k));D.applyMatrix4(ne).applyMatrix4(z.matrixWorld);let se=D.attributes.position.count,De=new Uint16Array(se*4),ke=new Float32Array(se*4),Qe=new Float32Array(se*3),Xe=new Ve(ae);for(let $=0;$<se;$++)De[$*4]=c.indexOf(z),ke[$*4]=1,Qe[$*3]=Xe.r,Qe[$*3+1]=Xe.g,Qe[$*3+2]=Xe.b;D.setAttribute("skinIndex",new Lt(De,4)),D.setAttribute("skinWeight",new Lt(ke,4)),D.setAttribute("color",new Lt(Qe,3)),h.push(D)};u(nn(.29,.24,.6,8),n,[0,.22,0],[1,1,1],hn.chalk),u(new Bt(.42,.16,.33),t,[0,.04,0],[1,1,1],hn.copper),u(new _i(.235,10,7),s,[0,.08,.035],[1,1.05,1],13212542),u(new _i(.25,10,6,0,Math.PI*2,0,Math.PI*.57),s,[0,.11,.02],[1,1,1],hn.ink),u(new Bt(.4,.11,.12),s,[0,.12,.23],[1,1,1],hn.gold),u(new Bt(.42,.5,.23),n,[0,.25,-.24],[1,1,1],hn.copper);for(let D of[r,a])u(nn(.105,.08,.55,7),D,[0,-.2,0],[1,1,1],hn.chalk),u(new _i(.09,8,5),D,[0,-.48,0],[1,1,1],13212542);for(let D of[o,l])u(nn(.105,.08,.59,7),D,[0,-.3,0],[1,1,1],hn.ink),u(new Bt(.19,.16,.33),D,[0,-.64,.065],[1,1,1],hn.copper);let f=Cp(h),d=new Dt({name:"pilot-vertex-palette",vertexColors:!0,roughness:.8}),p=new ga(f,d);p.name="pilot-rigged-body",p.add(e),p.bind(new xa(c)),p.castShadow=!0,i.add(p);for(let D of h)D.dispose();let y=new It;y.name="ivory-glider";let g=7,m=17,x=[],v=[],_=[];for(let D=0;D<g;D++)for(let z=0;z<m;z++){let Y=z/(m-1),k=D/(g-1),ae=(Y-.5)*4.6,ne=(k-.5)*1.65-.12;x.push(ae,2.13+.4*Math.sin(Y*Math.PI)+.16*Math.sin(k*Math.PI),ne),v.push(Y,k)}for(let D=0;D<g-1;D++)for(let z=0;z<m-1;z++){let Y=D*m+z;_.push(Y,Y+1,Y+m,Y+1,Y+m+1,Y+m)}let E=g*m,A=[..._];for(let D=0;D<E;D++)x.push(x[D*3],x[D*3+1]-.026,x[D*3+2]),v.push(v[D*2],v[D*2+1]);for(let D=0;D<A.length;D+=3)_.push(A[D]+E,A[D+2]+E,A[D+1]+E);let C=[];for(let D=0;D<m;D++)C.push(D);for(let D=1;D<g;D++)C.push(D*m+m-1);for(let D=m-2;D>=0;D--)C.push((g-1)*m+D);for(let D=g-2;D>0;D--)C.push(D*m);for(let D=0;D<C.length;D++){let z=C[D],Y=C[(D+1)%C.length];_.push(z,Y,z+E,Y,Y+E,z+E)}let P=new Et;P.setAttribute("position",new it(x,3)),P.setAttribute("uv",new it(v,2)),P.setIndex(_),P.computeVertexNormals(),y.add(Ke(P,"chalk"));for(let D of[-1,-.5,0,.5,1]){let z=D*2.3,Y=2.13+.4*Math.sin((D+1)*Math.PI/2);y.add(Wt([z,Y,-.94],[z,Y,.7],.023,"gold"))}y.add(Wt([-2.3,2.13,-.94],[0,2.53,-.94],.035,"gold"),Wt([0,2.53,-.94],[2.3,2.13,-.94],.035,"gold"));for(let D of[-1,1])y.add(Wt([D*1.65,2.35,-.45],[D*.38,1.2,0],.016,"ink"),Wt([D*1.65,2.35,.45],[D*.38,1.2,0],.016,"ink"));let b=Ke(new Bt(.35,.025,1.58),"copper",[0,2.55,-.12]);y.add(b),bc(y),y.visible=!1,i.add(y);let S=[new Xn("idle",2.4,[Ft("torso",[0,1.2,2.4],[[.025,0,0],[-.025,0,0],[.025,0,0]]),Ft("leftArm",[0,1.2,2.4],[[0,0,-.09],[.04,0,-.06],[0,0,-.09]]),Ft("rightArm",[0,1.2,2.4],[[0,0,.09],[-.04,0,.06],[0,0,.09]])]),new Xn("run",.7,[Ft("leftLeg",[0,.175,.35,.525,.7],[[.6,0,0],[0,0,0],[-.6,0,0],[0,0,0],[.6,0,0]]),Ft("rightLeg",[0,.175,.35,.525,.7],[[-.6,0,0],[0,0,0],[.6,0,0],[0,0,0],[-.6,0,0]]),Ft("leftArm",[0,.35,.7],[[-.5,0,-.08],[.5,0,-.08],[-.5,0,-.08]]),Ft("rightArm",[0,.35,.7],[[.5,0,.08],[-.5,0,.08],[.5,0,.08]])]),new Xn("jump",.45,[Ft("torso",[0,.2,.45],[[.12,0,0],[-.12,0,0],[-.05,0,0]]),Ft("leftLeg",[0,.2,.45],[[0,0,0],[-.5,0,0],[.15,0,0]]),Ft("rightLeg",[0,.2,.45],[[0,0,0],[-.45,0,0],[.1,0,0]]),Ft("leftArm",[0,.3,.45],[[0,0,0],[0,0,-1.4],[0,0,-1.2]]),Ft("rightArm",[0,.3,.45],[[0,0,0],[0,0,1.4],[0,0,1.2]])]),new Xn("glide",2,[Ft("torso",[0,1,2],[[.15,0,0],[.2,0,0],[.15,0,0]]),Ft("leftArm",[0,1,2],[[0,0,-1.7],[.06,0,-1.65],[0,0,-1.7]]),Ft("rightArm",[0,1,2],[[0,0,1.7],[-.06,0,1.65],[0,0,1.7]]),Ft("leftLeg",[0,1,2],[[.25,0,-.08],[.32,0,-.06],[.25,0,-.08]]),Ft("rightLeg",[0,1,2],[[.32,0,.08],[.25,0,.06],[.32,0,.08]])]),new Xn("land",.4,[Ft("torso",[0,.14,.4],[[.15,0,0],[.35,0,0],[0,0,0]]),Ft("leftLeg",[0,.14,.4],[[.2,0,0],[-.3,0,0],[0,0,0]]),Ft("rightLeg",[0,.14,.4],[[.2,0,0],[-.3,0,0],[0,0,0]])])],I=new Ha(i),N=Object.fromEntries(S.map(D=>[D.name,I.clipAction(D)]));for(let D of["jump","land"])N[D].setLoop(fc,1),N[D].clampWhenFinished=!0;let H="idle";N.idle.play();let X=(D,z={})=>{let Y=typeof z=="string"?{mode:z}:z,k=Y.mode||Y.state||(Y.gliding?"glide":Y.grounded===!1?"jump":Y.speed>.5?"run":"idle"),ae=N[k]?k:"idle";ae!==H&&(N[ae].reset().play(),N[H].crossFadeTo(N[ae],.16,!1),H=ae),y.visible=ae==="glide",ae==="run"&&(N.run.timeScale=Math.max(.7,Math.min(1.7,(Y.speed||5)/5))),I.update(Math.min(D,.1))};return i.userData={assetId:"aetherwake.pilot",skeleton:c.map(D=>D.name),clips:S.map(D=>D.name),collider:{shape:"capsule",radius:.3,height:1.85},rootMotion:!1},{group:i,mixer:I,clips:S,update:X,sail:y}}function vM(i,e,t){let n=new Array(32768);for(let s=0;s<n.length;s++)n[s]=`${e} \xB7 ${s}m${t?" \xB7 \u9806\u7BAD\u982D\u5165\u74B0":""}`;i.navTextCache=n,i.navTextCacheLabel=e,i.navTextCacheHeading=t}var MM=Array.from({length:21},(i,e)=>String(e/20)),Ht=L;function Lp(i,e=!1){let t={translateX:null,translateY:null,label:i,x:NaN,y:NaN,opacity:-1,textDistance:-1,textLabel:null,textHeading:!1,display:null,translate:null,transform:null};return i.attributeStyleMap&&globalThis.CSSTransformValue&&globalThis.CSSTranslate&&(t.translateX=CSS.px(0),t.translateY=CSS.px(0),t.translate=new CSSTranslate(t.translateX,t.translateY),t.transform=new CSSTransformValue([t.translate,new CSSTranslate(CSS.percent(-50),CSS.percent(e?-100:-50))])),t.bottom=e,t}function Dp(i,e,t,n){if(Number.isFinite(i.x)||(n=!0),e=Math.round(e),t=Math.round(t),!(e===i.x&&t===i.y)){if(i.translate)i.translateX.value=e,i.translateY.value=t,i.label.attributeStyleMap.set("transform",i.transform);else if(n)i.label.style.transform=`translate3d(${e}px,${t}px,0) translate(-50%,${i.bottom?-100:-50}%)`;else return;i.x=e,i.y=t}}function SM(i){let e=new Float64Array(i.length*10),t=new Uint32Array(i.length),n=new Float64Array(i.length);for(let s=0;s<i.length;s++){let r=i[s].data,a=s*10;e[a]=r.x,e[a+1]=r.z,e[a+2]=r.radius||0,e[a+3]=i[s].halfLength||0,e[a+4]=r.start?1:0,r.start&&(e[a+5]=r.start.x,e[a+6]=r.start.z,e[a+7]=r.end.x-r.start.x,e[a+8]=r.end.z-r.start.z,e[a+9]=1/(e[a+7]**2+e[a+8]**2||1))}return{values:e,active:t,times:n,count:0,route:null}}function bM(i,e,t=Z){if(!i)return null;let n=i.campaignIndex!=null?e.campaignCircuitStages[i.campaignIndex]:e.courseStages?.[i.id]||0,s=i.stages||[],r=n>=s.length?0:n,a=s[r],o=t.islands.find(f=>f.id===a?.fromIslandId),l=t.islands.find(f=>f.id===a?.toIslandId),c=o?{...i,x:o.x+18,y:o.y+22,z:o.z-18}:i,h=a?.gates||i.gates||[],u=i.campaignIndex!=null?e.campaignGate:e.challengeProgress?.[i.id]||0;return{entry:c,stage:a,stageIndex:r,completed:e.challenges?.includes(i.id)||!1,key:`${i.id}:${r}`,points:[c,...h,l||c],winds:(a?.winds||i.winds||[]).filter(f=>f.gate===u),progress:u}}function wM(i,e={}){let t=i.challengeHint||i.trackedHint||i.surveyHint,n=i.challengeHint?i.challengeHint.landing?`\u7B2C ${i.challengeHint.stage}/${i.challengeHint.stageTotal} \u6BB5 \xB7 \u843D\u5CF6\u4EA4\u4ED8`:`\u7B2C ${i.challengeHint.stage}/${i.challengeHint.stageTotal} \u6BB5 \xB7 \u6E2C\u98A8\u9580 ${i.challengeHint.step}/${i.challengeHint.total-1}`:i.trackedHint?i.trackedHint.transit?`\u5B89\u5168\u63A5\u99C1 ${i.trackedHint.transitStep}/${i.trackedHint.transitTotal}`:`${i.trackedHint.stageName||i.trackedHint.name}\u5165\u53E3`:i.surveyHint?`${i.surveyHint.name} ${i.surveyHint.step}/${i.surveyHint.total}`:null;return e.target=t,e.label=n,e.surveyTarget=i.activeChallenge?null:i.trackedHint?i.trackedHint.transit?i.trackedHint:null:i.surveyHint,e.mainRouteVisible=!i.activeChallenge&&!i.trackedHint&&i.activeCampaignCircuit==null,e}var Tu=class{constructor(e,t,n=globalThis.ResizeObserver,s=[]){this.label=e,this.card=t,this.cards=[t,...s].filter(Boolean),this.anchor=null,this.placedAnchor={x:0,y:0},this.bounds=new Float64Array(4),this.size=null,this.origin={x:0,y:0},this.cardRect=null,this.cardRects=[],this.observer=new n(()=>this.refresh()),this.observer.observe(e);for(let r of this.cards)this.observer.observe(r)}refresh(){this.cardRects=this.cards.map(t=>t.getBoundingClientRect()),this.rectValues=new Float64Array(this.cardRects.length*6);for(let t=0;t<this.cardRects.length;t++){let n=this.cardRects[t],s=t*6;this.rectValues[s]=n.left,this.rectValues[s+1]=n.right,this.rectValues[s+2]=n.top,this.rectValues[s+3]=n.bottom,this.rectValues[s+4]=n.width,this.rectValues[s+5]=n.height}this.cardRect=this.cardRects[0]||null;let e=this.label.getBoundingClientRect();e.width>0&&e.height>0&&(this.size={width:e.width,height:e.height},this.anchor&&(this.origin.x=e.left+e.width/2-this.anchor.x,this.origin.y=e.top+e.height/2-this.anchor.y)),this.apply()}place(e,t){this.anchor=this.placedAnchor,this.anchor.x=e,this.anchor.y=t,this.apply()}apply(){let e=null;this.anchor&&this.size&&(e=this.bounds,e[0]=this.anchor.x+this.origin.x-this.size.width/2,e[1]=this.anchor.x+this.origin.x+this.size.width/2,e[2]=this.anchor.y+this.origin.y-this.size.height/2,e[3]=this.anchor.y+this.origin.y+this.size.height/2);let t=!1;for(let s=0;s<this.cardRects.length;s++)if(e&&this.rectValues&&this.rectValues[s*6+4]>0&&this.rectValues[s*6+5]>0&&e[0]<this.rectValues[s*6+1]+4&&e[1]>this.rectValues[s*6]-4&&e[2]<this.rectValues[s*6+3]+4&&e[3]>this.rectValues[s*6+2]-4){t=!0;break}let n=t?"hidden":"";this.label.style.visibility!==n&&(this.label.style.visibility=n)}dispose(){this.observer.disconnect()}};function EM(i){let e=i.type==="updraft"||i.type==="thermal",t=i.start?wt(i.end.x-i.start.x,i.end.z-i.start.z):30,n=Eu(i.type,{radius:e?i.radius*.65:5,height:e?32:9,length:t});if(n.position.set(i.x,e?i.ceiling-29:i.start?(i.start.y+i.end.y)/2:20,i.z),!e&&i.direction&&(n.rotation.y=Math.atan2(i.direction.x,i.direction.z)),i.start&&i.end){let s=n.worldToLocal(new Ht(i.start.x,i.start.y??i.y,i.start.z)),r=n.worldToLocal(new Ht(i.end.x,i.end.y??i.y,i.end.z)),a=new Vi([s,new Ht().lerpVectors(s,r,.5).add(new Ht(0,1,0)),r]),o=new pt(new _s(a,24,.6,5,!1),new wn({color:i.type==="crosswind"?"#e6bc73":"#b6f1da",transparent:!0,opacity:.15,depthWrite:!1}));o.name="wind-corridor-path",n.add(o)}return n}function Au(i){let e=new Set,t=new Set;i.traverse(n=>{n.geometry&&e.add(n.geometry);for(let s of Array.isArray(n.material)?n.material:n.material?[n.material]:[])t.add(s)});for(let n of e)n.dispose();for(let n of t)n.dispose()}var wc=class{constructor(e="#ffe1a2"){this.group=new It,this.group.name="flight-target";let t=new wn({color:e,depthWrite:!1});this.ring=new pt(new Wn(1,.018,8,48),t),this.group.add(this.ring),this.arrow=new It,this.shaft=new pt(new yi(.1,.1,1,6),t),this.tip=new pt(new Vn(.75,1.8,7),t),this.shaft.rotation.x=this.tip.rotation.x=Math.PI/2,this.arrow.add(this.shaft,this.tip),this.group.add(this.arrow),this.group.visible=!1}update(e,t){if(this.group.visible=!!e,!e)return;let n=e.radius||10,s=e.heading,r=s&&wt(s.x,s.z)>0;this.group.position.set(e.x,e.y+(e.landing?.25:0),e.z),this.ring.scale.setScalar(n),this.group.rotation.set(e.landing?-Math.PI/2:0,e.landing?0:r?Math.atan2(s.x,s.z):Math.atan2(t.x-e.x,t.z-e.z),0),this.arrow.visible=!!r&&!e.landing;let a=Math.min(12,Math.max(6,n));this.arrow.position.set(0,n+1.5,0),this.shaft.scale.y=a-1.8,this.shaft.position.z=-.9,this.tip.position.z=a/2-.9}dispose(){Au(this.group)}};function Cu(i){for(let e=i;e;e=e.parent)if(!e.visible)return!1;return!0}function Up(i,e,t,n=new bs){let s=t.filter(Cu),r=new Map;for(let[a,o]of[["head",1.65],["torso",1.05],["hips",.55]]){let c=new Ht(e.x,e.y+o,e.z).sub(i.position),h=c.length();if(!(h<=i.near+.1)){n.set(i.position,c.normalize()),n.near=i.near,n.far=h-.1;for(let u of n.intersectObjects(s,!1)){let f=r.get(u.object);(!f||u.distance<f.distance)&&r.set(u.object,{...u,sample:a})}}}return[...r.values()].sort((a,o)=>a.distance-o.distance)}var Ru=class{constructor(){this.values=new Array(8).fill(null),this.size=0}clear(){this.size=0}has(e){for(let t=0;t<this.size;t++)if(this.values[t]===e)return!0;return!1}add(e){!this.has(e)&&this.size<this.values.length&&(this.values[this.size++]=e)}},Iu=class{constructor(){this.meshes=[],this.bounds=[],this.localRay=new Qn,this.direction=new Ht,this.hitPoint=new Ht,this.pose=new Float64Array(6),this.pose.fill(1/0),this.owners=new Map,this.materials=new Map,this.materialEntries=[],this.targets=new Ru,this.ray=new bs,this.sinceSample=1/0,this.maxFadedMeshes=8}register(e,t={}){e.updateWorldMatrix(!0,!0),e.traverse(n=>{!n.isMesh||n.isInstancedMesh||n.isSkinnedMesh||this.owners.has(n)||!(Array.isArray(n.material)?n.material:[n.material]).some(r=>r.visible&&(!r.transparent||r.opacity>=.85))||(n.geometry.computeBoundingBox(),this.bounds.push({mesh:n,box:n.geometry.boundingBox,inverse:n.matrixWorld.clone().invert()}),this.meshes.push(n),this.owners.set(n,t))})}blockers(e,t){this.targets.clear();for(let n=0;n<3;n++){this.direction.set(t.x,t.y+(n===0?1.65:n===1?1.05:.55),t.z).sub(e.position);let s=this.direction.length();if(!(s<=e.near+.1)){this.ray.set(e.position,this.direction.normalize());for(let r=0;r<this.bounds.length;r++){let a=this.bounds[r];if(!Cu(a.mesh)||(this.localRay.copy(this.ray.ray).applyMatrix4(a.inverse),!this.localRay.intersectBox(a.box,this.hitPoint)))continue;this.hitPoint.applyMatrix4(a.mesh.matrixWorld);let o=this.hitPoint.distanceTo(e.position);if(o>e.near&&o<s-.1&&this.targets.add(a.mesh),this.targets.size>=this.maxFadedMeshes)return}}}}update(e,t,n,s=!0){let r=Math.max(0,Math.min(n,.1));if(this.sinceSample+=r,!s)this.targets.clear(),this.sinceSample=1/0;else if(this.sinceSample>=.075){let o=e.position,l=this.pose;(l[0]!==o.x||l[1]!==o.y||l[2]!==o.z||l[3]!==t.x||l[4]!==t.y||l[5]!==t.z)&&(this.blockers(e,t),l[0]=o.x,l[1]=o.y,l[2]=o.z,l[3]=t.x,l[4]=t.y,l[5]=t.z),this.sinceSample=0}let a=Math.max(0,this.maxFadedMeshes-this.targets.size);for(let o=0;o<this.materialEntries.length;o++){let l=this.materialEntries[o],c=l.mesh;l.factor<1&&!this.targets.has(c)&&a--<=0&&(l.factor=1,c.material=l.original)}for(let o=0;o<this.targets.size;o++){let l=this.targets.values[o];if(this.materials.has(l))continue;let c=l.material,h=Array.isArray(c)?c:[c],u=h.map(d=>{let p=d.clone();return p.transparent=!0,p.depthWrite=!1,p}),f={mesh:l,original:c,sources:h,copies:u,factor:1,faded:Array.isArray(c)?u:u[0]};this.materials.set(l,f),this.materialEntries.push(f)}for(let o=0;o<this.materialEntries.length;o++){let l=this.materialEntries[o],c=l.mesh,h=s&&this.targets.has(c)&&Cu(c);if(l.factor=h?Math.max(.16,l.factor-r*8):Math.min(1,l.factor+r*6),l.factor>=1)c.material=l.original;else{for(let u=0;u<l.copies.length;u++)l.copies[u].opacity=l.sources[u].opacity*l.factor;c.material=l.faded}}}inspect(e,t){let n=Up(e,t,this.meshes),s=r=>{let a=this.materials.get(r);return{object:r.name||r.type,...this.owners.get(r),opacityFactor:a&&r.material===a.faded?a.factor:1}};return{hits:n,treatment:{method:"bounded-foreground-fade",applied:n.some(r=>s(r.object).opacityFactor<1),maximumMeshes:this.maxFadedMeshes,targetOpacityFactor:.16,sampleIntervalSeconds:.075,rawBlockers:n.map(r=>({...s(r.object),sample:r.sample})),fadingMeshes:[...this.materials].filter(([r,a])=>r.material===a.faded).map(([r])=>s(r)),retainedMaterialClones:[...this.materials.values()].reduce((r,a)=>r+a.copies.length,0)}}}dispose(){for(let e=0;e<this.materialEntries.length;e++){let t=this.materialEntries[e],n=t.mesh;n.material=t.original;for(let s of t.copies)s.dispose()}this.materials.clear(),this.materialEntries.length=0,this.targets.clear(),this.meshes.length=0,this.bounds.length=0,this.owners.clear()}},Ec=class{constructor(e){this.canvas=e,this.mapScale=Z.mapScale||1,this.scene=new pa,this.scene.background=new Ve("#8fc8c8"),this.scene.fog=new fa("#a4d2ce",.0012/this.mapScale),this.renderer=new vc({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.renderer.info.autoReset=!1,this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=vl,this.renderer.outputColorSpace=ln,this.renderer.toneMapping=Cl,this.renderer.toneMappingExposure=1.2;let t=this.renderer.getContext(),n=t.getExtension("WEBGL_debug_renderer_info"),s=n?t.getParameter(n.UNMASKED_RENDERER_WEBGL):"";this.softwareRenderer=/swiftshader|llvmpipe|software/i.test(s),this.quality="auto",this.autoScale=this.softwareRenderer?.65:1,this.slowSampleCount=0,this.slowSampleTotal=0,this.camera=new en(56,1,.3,1800*this.mapScale),this.camera.position.set(100,88,145),this.scene.add(new Ba("#e9f3d4","#277d81",2.7)),this.sun=new ka("#fff1c5",3),this.sun.position.set(-80,130,40),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(1024,1024),Object.assign(this.sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:240}),this.sun.shadow.bias=-.001,this.sun.shadow.normalBias=.2,this.scene.add(this.sun,this.sun.target);let r=new pt(new _i(1300*this.mapScale,32,16),new En({side:Zt,depthWrite:!1,uniforms:{top:{value:new Ve("#438c9e")},bottom:{value:new Ve("#b4d8d2")}},vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;uniform vec3 top;uniform vec3 bottom;void main(){float h=clamp(normalize(p).y*.85+.18,0.,1.);vec3 c=mix(bottom,top,pow(h,.65));float sun=pow(max(0.,dot(normalize(p),normalize(vec3(-.5,.35,-.6)))),80.);gl_FragColor=vec4(c+vec3(.35,.24,.1)*sun,1.);}"}));r.material.fog=!1,this.scene.add(r),this.islands=[],this.stations=[],this.relics=[],this.winds=[],this.collidables=[],this.foreground=new Iu,this.labels=[],Z.islands.forEach((p,y)=>{let g=Rp({radius:p.radius,region:p.region,index:y});if(g.position.set(p.x,p.y,p.z),this.scene.add(g),this.islands.push(g),this.foreground.register(g,{kind:"island",id:p.id}),g.traverse(x=>{x.isMesh&&!x.isInstancedMesh&&this.collidables.push(x)}),p.station){let x=wu([0,2,1][this.stations.length%3]);x.position.set(p.x,p.y+.1,p.z),x.scale.setScalar(1.8),this.scene.add(x),this.foreground.register(x,{kind:"station",id:p.id}),this.stations.push({data:p,group:x})}else if(y===0){let x=wu("astral");x.position.set(p.x+7,p.y,p.z+5),x.scale.setScalar(1.4),this.scene.add(x),this.foreground.register(x,{kind:"camp-decoration",id:p.id})}let m=document.createElement("div");m.className="island-label",m.innerHTML=`<span>${String(y+1).padStart(2,"0")} / ${p.region}</span>${p.name}<b>${p.station?"\u25C7":"\xB7"}</b>`,document.querySelector("#world-labels").append(m),this.labels.push({...Lp(m,!0),data:p})}),Z.relics.forEach((p,y)=>{let g=Ip(y);g.position.set(p.x,p.y+1.2,p.z),this.scene.add(g),this.relics.push({data:p,group:g})}),Z.winds.forEach(p=>{let y=EM(p);this.scene.add(y);let g=p.start?wt(p.end.x-p.start.x,p.end.z-p.start.z)/2:0,m=Hc(g,p.radius||10,40),x=new yn(y.position.clone(),m);this.winds.push({data:p,group:y,halfLength:g,bounds:x,animationDt:0})}),this.packedWinds=SM(this.winds),this.hazards=Z.hazards.map(p=>{let y=new It,g=new Dt({color:p.type==="thunder"?"#34485d":"#cbdfd4",transparent:!0,opacity:p.type==="thunder"?.57:.19,roughness:1,depthWrite:!1}),m=new ti(new xi(1,1),g,12),x=new Mt;for(let v=0;v<12;v++){let _=v*2.399;x.position.set(Math.cos(_)*p.radius*.6,v%4*10+18,Math.sin(_)*p.radius*.6),x.scale.set(p.radius*.42,8,p.radius*.32),x.updateMatrix(),m.setMatrixAt(v,x.matrix)}if(y.add(m),p.type==="thunder"){let v=new pt(new Gn(4,0),new Dt({color:"#d6a9f4",emissive:"#ad77cf",emissiveIntensity:1}));v.position.y=33,y.add(v),y.userData.core=v}return y.position.set(p.x,p.y,p.z),this.scene.add(y),{group:y,data:p}}),this.challenges=Z.challenges.map(p=>{let y=new wc("#f7d38e");return this.scene.add(y.group),{data:p,group:y.group,marker:y}}),this.surveyMarker=new wc,this.surveyMarker.group.name="main-survey-target",this.scene.add(this.surveyMarker.group),this.pilot=Pp(),this.wasGrounded=!0,this.landingTime=0,this.scene.add(this.pilot.group);let a=new wn({color:"#082d39",transparent:!0,opacity:.24,depthWrite:!1});this.contactShadow=new pt(new gs(1.5,24),a),this.contactShadow.rotation.x=-Math.PI/2,this.scene.add(this.contactShadow),this.marker=new It;let o=new pt(new Wn(4.6,.12,6,56),new wn({color:"#ffe1a2",transparent:!0,opacity:.8}));o.rotation.x=-Math.PI/2,this.marker.add(o);let l=new pt(new yi(.15,.15,38,6),new wn({color:"#ffe5ae",transparent:!0,opacity:.25,depthWrite:!1}));l.position.y=19,this.marker.add(l),this.scene.add(this.marker);let c=new xi(1,1),h=new Dt({color:"#d1e2ce",roughness:1,flatShading:!0,transparent:!0,opacity:.52,depthWrite:!1});this.clouds=new ti(c,h,100);let u=new Mt;for(let p=0;p<100;p++){let y=p*2.39996,g=(90+Math.sqrt(p)*62)*this.mapScale;u.position.set(Math.cos(y)*g+70*this.mapScale,-55-p%5*8,Math.sin(y)*g-80*this.mapScale),u.scale.set((22+p%5*7)*Math.sqrt(this.mapScale),10+p%3*5,(15+p%7*4)*Math.sqrt(this.mapScale)),u.rotation.y=y,u.updateMatrix(),this.clouds.setMatrixAt(p,u.matrix)}this.scene.add(this.clouds);let f=new Et,d=new Float32Array(540);for(let p=0;p<180;p++)d[p*3]=((Math.sin(p*237.33)*.5+.5)*700-250)*this.mapScale,d[p*3+1]=p%47*2,d[p*3+2]=(Math.cos(p*131.13)*350-50)*this.mapScale;f.setAttribute("position",new Lt(d,3)),this.dust=new Ma(f,new dr({size:.5,color:"#eff5c9",transparent:!0,opacity:.55,sizeAttenuation:!0})),this.scene.add(this.dust),this.routeLine=null,this.courseLine=null,this.courseId=null,this.courseWindKey="",this.courseWinds=[],this.yaw=0,this.manualYaw=0,this.cameraSnapPending=!1,this.pitch=.63,this.distance=26,this.overhead=!1,this.reduced=!1,this.menu=!0,this.target=new Ht,this.head=new Ht,this.desired=new Ht,this.look=new Ht,this.direction=new Ht,this.sunOffset=new Ht(-70,110,45),this.pilotSample={grounded:!0,gliding:!1,speed:0,mode:"idle"},this.navigationView={},this.navigationHint=void 0,this.navigationPhase="",this.fallbackNavigation={x:0,y:0,z:0,label:""},this.courseViews=new Map,this.projection=new Ht,this.worldPoint=new Ht,this.playerPoint=new Ht,this.windFrustum=new Hi,this.viewProjection=new Ze,this.phase={sceneUpdateMs:0,renderCpuMs:0},this.ray=new bs,this.frames=[],this.metrics={frames:0,drawCalls:0,triangles:0,geometries:0,textures:0},this.navTarget=document.querySelector("#nav-target"),this.navText=this.navTarget.querySelector("span"),this.navLabel=Lp(this.navTarget),this.labelClock=0,this.frameValues=new Float64Array(2),this.textTick=!1,this.navOcclusion=new Tu(this.navTarget,document.querySelector("#course"),globalThis.ResizeObserver,[document.querySelector(".telemetry")]),this.resize=()=>{let p=e.clientWidth,y=e.clientHeight;this.viewportWidth=p,this.viewportHeight=y,this.navTarget.style.width=`${Math.min(260,p-24)}px`,this.renderer.setSize(p,y,!1),this.camera.aspect=p/y,this.camera.updateProjectionMatrix(),this.navOcclusion.refresh()},window.addEventListener("resize",this.resize),this.resize()}setQuality(e){this.quality=e,this.renderer.setPixelRatio(e==="low"?.7:e==="auto"?Math.min(devicePixelRatio,1.5)*this.autoScale:Math.min(devicePixelRatio,1.5)),this.renderer.shadowMap.enabled=e==="high"||e==="auto"&&!this.softwareRenderer&&this.autoScale>=.9,this.clouds.visible=e!=="low",this.clouds.count=e==="auto"&&this.autoScale<.9?40:100,this.resize()}sampleFrame(e){if(this.quality!=="auto"||this.autoScale<=.5||(this.slowSampleTotal+=e,++this.slowSampleCount<90))return;let t=this.slowSampleTotal/this.slowSampleCount;this.slowSampleCount=0,this.slowSampleTotal=0,t>29&&(this.autoScale=Math.max(.5,this.autoScale-.15),this.setQuality("auto"))}setRoute(e){if(this.routeLine&&(this.scene.remove(this.routeLine),this.routeLine.geometry.dispose(),this.routeLine.material.dispose(),this.routeLine=null),!e?.waypoints?.length)return;let t=e.waypoints.map(n=>new Ht(n.x,n.y+2,n.z));this.routeLine=new ur(new Et().setFromPoints(t),new yr({color:e.style==="shortcut"?"#f2bf7a":"#c7f4df",dashSize:3,gapSize:4,transparent:!0,opacity:.55})),this.routeLine.computeLineDistances(),this.scene.add(this.routeLine)}cachedCourse(e,t,n=Z){if(!e)return null;let s=e.campaignIndex!=null?t.campaignCircuitStages[e.campaignIndex]:t.courseStages[e.id]||0,r=e.campaignIndex!=null?t.campaignGate:t.challengeProgress[e.id]||0,a=t.challenges.includes(e.id),o=this.courseViews.get(e.id);return(!o||o.saved!==s||o.progress!==r||o.complete!==a)&&(o={saved:s,progress:r,complete:a,view:bM(e,t,n)},this.courseViews.set(e.id,o)),o.view}updateCourse(e,t=Z){if(e.activeCampaignCircuit==null&&!e.activeChallenge&&this.courseVisual===null)return;let n=e.activeCampaignCircuit!=null?t.campaignCircuits[e.activeCampaignCircuit]:null;if(!n)for(let o=0;o<t.challenges.length;o++){let l=t.challenges[o];if(l.id===e.activeChallenge){n=l;break}}let s=this.cachedCourse(n,e,t);if(this.courseVisual===s)return;this.courseVisual=s;let r=s?.key||null;if(this.courseId!==r&&(this.courseLine&&(this.scene.remove(this.courseLine),Au(this.courseLine),this.courseLine=null),this.courseId=r,s)){let o=s.points.map(l=>new Ht(l.x,l.y,l.z));this.courseLine=new ur(new Et().setFromPoints(o),new yr({color:"#f7d38e",dashSize:2,gapSize:4,transparent:!0,opacity:.6})),this.courseLine.computeLineDistances(),this.scene.add(this.courseLine)}let a=s?`${s.key}:${s.progress}`:"";if(this.courseWindKey!==a){for(let{group:o}of this.courseWinds)this.scene.remove(o),Au(o);this.courseWinds=[],this.courseWindKey=a;for(let o of s?.winds||[]){let l=o.type==="thermal"||o.type==="updraft",c=o.start?wt(o.end.x-o.start.x,o.end.z-o.start.z):30,h=Eu(o.type,{radius:l?o.radius*.6:4,height:25,length:c});h.position.set(o.x,l?o.ceiling-22:o.start?(o.start.y+o.end.y)/2:o.y+o.height/2,o.z),!l&&o.direction&&(h.rotation.y=Math.atan2(o.direction.x,o.direction.z)),this.scene.add(h),this.courseWinds.push({data:o,group:h})}}}updateWorldWinds(e,t){let n=this.quality==="low"||this.quality==="auto"&&this.autoScale<.9;this.viewProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),this.windFrustum.setFromProjectionMatrix(this.viewProjection);let s=this.packedWinds,r=s.values,a=s.active,o=e.activeChallenge||e.activeCampaignCircuit!=null?"course":e.trackedHint||e.mainTransit?.[e.mainTransitIndex]?"safe":e.routeStyle;if(s.route!==o){s.route=o,s.count=0;for(let d=0;d<this.winds.length;d++){let p=this.winds[d];p.group.visible=ld(p.data,e),p.group.visible&&(a[s.count++]=d)}}let l=e.player.x,c=e.player.z,h=-1,u=1/0;for(let d=0;d<s.count;d++){let p=a[d],y=p*10;if(!r[y+4])continue;let g=((l-r[y+5])*r[y+7]+(c-r[y+6])*r[y+8])*r[y+9],m=g<0?0:g>1?1:g,x=l-r[y+5]-m*r[y+7],v=c-r[y+6]-m*r[y+8],_=x*x+v*v;_<u&&(h=p,u=_)}let f=e.seed%1009/1009*Math.PI*2;for(let d=0;d<s.count;d++){let p=a[d],y=p*10,g=this.winds[p],m=g.data,x=g.group,v=r[y]-l,_=r[y+1]-c,E=v*v+_*_,A=(this.menu?850:420)+(r[y+3]||r[y+2]),C=!r[y+4]&&E<(r[y+2]+30)**2,P=!n||p===h||C||this.windFrustum.intersectsSphere(g.bounds);x.visible=E<A*A&&P&&(m.type!=="crosswind"||Math.sin(e.elapsed/m.period*Math.PI*2+f)>0),!(!x.visible||this.reduced)&&(s.times[p]+=t,(!n||s.times[p]>=.05)&&(x.userData.updatePacked?.(s.times,p),s.times[p]=0))}}rotate(e,t){this.manualYaw-=e,this.pitch=mc.clamp(this.pitch+t,.23,1.15)}zoom(e){this.distance=mc.clamp(this.distance+e,16,52)}recenter({immediate:e=!1}={}){this.manualYaw=0,this.pitch=.63,this.distance=26,e&&(this.yaw=0,this.cameraSnapPending=!0)}inspectCamera(e){let t=new Ht(e.x,e.y+2,e.z),n=t.clone().project(this.camera),s=this.camera.position.distanceTo(t),r=this.foreground?.inspect(this.camera,e),a=r?.hits||Up(this.camera,e,this.collidables),o=a[0],l=Z.islands.find(h=>Hc(this.camera.position.x-h.x,this.camera.position.z-h.z)<h.radius),c=h=>({x:h.x,y:h.y,z:h.z});return{position:c(this.camera.position),target:c(this.target),near:this.camera.near,far:this.camera.far,fov:this.camera.fov,mode:this.menu?"menu":this.overhead?"overhead":"follow",manualYaw:this.manualYaw,yaw:this.yaw,pitch:this.pitch,distance:s,canvas:{width:this.canvas.width,height:this.canvas.height,cssWidth:this.canvas.clientWidth,cssHeight:this.canvas.clientHeight,pixelRatio:this.renderer.getPixelRatio()},playerNDC:c(n),playerInFrustum:Math.abs(n.x)<=1&&Math.abs(n.y)<=1&&Math.abs(n.z)<=1,platformUnderCamera:l?{id:l.id,surfaceY:l.y,clearance:this.camera.position.y-l.y}:null,occlusion:{blocked:!!o,rawBlocked:!!o,distance:o?.distance??null,point:o?c(o.point):null,object:o?o.object.name||o.object.type:null,sample:o?.sample??null,rawBlockerCount:a.length,treatment:r?.treatment??{method:"none",applied:!1},method:"Camera-to-player head, torso and hips rays against visible island and independent station/camp meshes. Raw geometry hits remain blocked even while locally faded. Excludes hidden LOD ancestry, instanced vegetation and translucent wind/cloud effects."}}}updateModels(e){let t=e.player,n=this.frameValues[0],s=this.frameValues[1],r=e.objective,a=this.navigationView,o=wt(t.vx||0,t.vz||0);this.pilot.group.position.set(t.x,t.y,t.z),this.pilot.group.rotation.y=Math.PI-(t.heading||0),t.grounded&&!this.wasGrounded&&(this.landingTime=.42),this.landingTime=Math.max(0,this.landingTime-n),this.wasGrounded=t.grounded;let l=this.pilotSample;l.grounded=t.grounded,l.gliding=t.gliding,l.speed=o,l.mode=this.landingTime>0?"land":t.gliding?"glide":t.grounded?o>.4?"run":"idle":"jump",this.pilot.update(n,l);for(let h=0;h<this.relics.length;h++){let{data:u,group:f}=this.relics[h];f.visible=!e.relics.includes(u.id),this.reduced||(f.rotation.y=s*.7),f.position.y=u.y+1.2+(this.reduced?0:Math.sin(s*1.5+u.x)*.25)}for(let h=0;h<this.challenges.length;h++){let{data:u,marker:f}=this.challenges[h],d=this.cachedCourse(u,e);f.update(d.completed||e.activeCampaignCircuit!=null?null:e.activeChallenge===u.id&&e.challengeHint?e.challengeHint:d.entry,t)}this.surveyMarker.update(a.surveyTarget,t),this.updateCourse(e),this.routeLine&&(this.routeLine.visible=a.mainRouteVisible);for(let h=0;h<this.courseWinds.length;h++){let{data:u,group:f}=this.courseWinds[h];f.userData.update?.(this.reduced?0:n),u.type==="crosswind"&&(f.visible=Math.sin(e.elapsed/u.period*Math.PI*2+e.seed%1009/1009*Math.PI*2)>0)}for(let h=0;h<this.hazards.length;h++){let{data:u,group:f}=this.hazards[h];if(f.userData.core){let d=Math.sin(e.elapsed/u.period*Math.PI*2+e.seed%19)>.15;f.userData.core.material.emissiveIntensity=d?2:.25,f.userData.core.rotation.y=s*.3}}this.scene.fog.density=e.hazard==="fog"?.006:.0012/this.mapScale;let c=null;for(let h=0;h<Z.islands.length;h++){let u=Z.islands[h];if((t.x-u.x)**2+(t.z-u.z)**2<u.radius*u.radius){c=u;break}}this.contactShadow.visible=!!c,c&&(this.contactShadow.position.set(t.x,c.y+.09,t.z),this.contactShadow.scale.setScalar(Math.max(.5,1-(t.y-c.y)*.01))),this.marker.visible=!!r&&a.mainRouteVisible&&!e.surveyHint,this.marker.visible&&(this.marker.position.set(r.x,r.y+.2,r.z),this.marker.rotation.y=s*.2)}updateCamera(e){let t=e.player,n=this.frameValues[0],s=this.frameValues[1],r=this.head;r.x=t.x,r.y=t.y+2,r.z=t.z,this.camera.updateMatrixWorld();for(let o=0;o<this.islands.length;o++){let l=this.islands[o].children;for(let c=0;c<l.length;c++)l[c].isLOD&&l[c].update(this.camera)}let a;if(this.menu){a=this.desired,a.x=82+Math.sin(s*.03)*10,a.y=74,a.z=112,this.target.x=-20,this.target.y=7,this.target.z=-62;{let o=1-Math.exp(-n*2);this.camera.position.x+=(a.x-this.camera.position.x)*o,this.camera.position.y+=(a.y-this.camera.position.y)*o,this.camera.position.z+=(a.z-this.camera.position.z)*o}}else{this.yaw=this.manualYaw;let o=this.overhead?1.22:this.pitch,l=this.overhead?65:this.distance*(this.camera.aspect<.8?1.3:1);a=this.desired,a.x=Math.sin(this.yaw)*Math.cos(o)*l,a.y=Math.sin(o)*l,a.z=Math.cos(this.yaw)*Math.cos(o)*l,a.add(r);let c=this.look;c.x=t.x+(t.vx||0)*.25,c.y=t.y+2,c.z=t.z+(t.vz||0)*.25;let h=this.reduced||this.cameraSnapPending;{let g=h?1:1-Math.exp(-n*10);this.target.x+=(c.x-this.target.x)*g,this.target.y+=(c.y-this.target.y)*g,this.target.z+=(c.z-this.target.z)*g}for(let g=0;g<Z.islands.length;g++){let m=Z.islands[g];(a.x-m.x)**2+(a.z-m.z)**2<(m.radius+3)**2&&(a.y=Math.max(a.y,m.y+8))}let u=r.x-a.x,f=r.y-a.y,d=r.z-a.z,p=Math.sqrt(u*u+f*f+d*d),y=p;for(let g=1;g<=48;g++){let m=g/48,x=r.x+(a.x-r.x)*m,v=r.y+(a.y-r.y)*m,_=r.z+(a.z-r.z)*m;if(!(m*p<=4)){for(let E=0;E<Z.islands.length;E++){let A=Z.islands[E],C=A.y-v;if(C<=-.2||C>=38)continue;let P=A.radius*Math.max(.15,1-Math.max(0,C-2)/43)+.75;if((x-A.x)**2+(_-A.z)**2<P*P){y=m*p;break}}if(y<p)break}}if(y<p){let g=Math.min(.7,1-(y-2)/p);a.x+=(r.x-a.x)*g,a.y+=(r.y-a.y)*g,a.z+=(r.z-a.z)*g}{let g=h?1:1-Math.exp(-n*9);this.camera.position.x+=(a.x-this.camera.position.x)*g,this.camera.position.y+=(a.y-this.camera.position.y)*g,this.camera.position.z+=(a.z-this.camera.position.z)*g}this.cameraSnapPending=!1}this.camera.lookAt(this.target),this.camera.updateMatrixWorld();for(let o=0;o<this.islands.length;o++){let l=this.islands[o].children;for(let c=0;c<l.length;c++)l[c].isLOD&&l[c].update(this.camera)}this.sun.position.copy(r).add(this.sunOffset),this.sun.target.position.copy(r),this.sun.target.updateMatrixWorld()}updateLabels(e){let t=e.player,n=this.navigationView,s=this.viewportWidth,r=this.viewportHeight,a=this.textTick,o=null;for(let u=0;u<Z.routes.length;u++){let f=Z.routes[u];if(f.id===e.objective?.routeId){o=f;break}}let l=n.target;if(!l&&o){let u=0,f=1/0;for(let p=0;p<o.waypoints.length;p++){let y=o.waypoints[p],g=(y.x-t.x)**2+(y.z-t.z)**2;g<f&&(f=g,u=p)}l=this.fallbackNavigation;let d=o.waypoints[Math.min(u+1,o.waypoints.length-1)];l.x=d.x,l.y=d.y,l.z=d.z,l.label=u+1>=o.waypoints.length-1?"\u76EE\u6A19\u5CF6":"\u98A8\u9053\u7BC0\u9EDE"}let c=this.navTarget,h=l?"":"none";if(c.style.display!==h&&(c.style.display=h),l){let u=this.worldPoint;u.x=l.x,u.y=l.y,u.z=l.z;let f=this.projection.copy(u).project(this.camera),d=(f.x*.5+.5)*s,p=(-f.y*.5+.5)*r;f.z>1&&(d=s/2,p=r-170);let y=Math.min(260,s-24),g=Math.max(y/2+8,Math.min(s-y/2-8,d)),m=Math.max(100,Math.min(r-180,p));Dp(this.navLabel,Math.round(g),Math.round(m),a);let x=n.label||l.label,v=this.navText;if(a||this.navLabel.textLabel!==x||this.navLabel.textHeading!==!!l.heading){this.playerPoint.x=t.x,this.playerPoint.y=t.y,this.playerPoint.z=t.z;let _=u.x-this.playerPoint.x,E=u.y-this.playerPoint.y,A=u.z-this.playerPoint.z,C=Math.round(Math.sqrt(_*_+E*E+A*A));(this.navLabel.textDistance!==C||this.navLabel.textLabel!==x||this.navLabel.textHeading!==!!l.heading)&&((!this.navTextCache||this.navTextCacheLabel!==x||this.navTextCacheHeading!==!!l.heading)&&vM(this,x,!!l.heading),v.textContent=this.navTextCache[C]??`${x} \xB7 ${C}m${l.heading?" \xB7 \u9806\u7BAD\u982D\u5165\u74B0":""}`,this.navLabel.textDistance=C,this.navLabel.textLabel=x,this.navLabel.textHeading=!!l.heading)}this.navOcclusion.place(this.navLabel.x,this.navLabel.y)}for(let u=0;u<this.labels.length;u++){let f=this.labels[u],d=f.label,p=f.data;this.projection.x=p.x,this.projection.y=p.y+14,this.projection.z=p.z;let y=this.projection.project(this.camera);this.worldPoint.x=p.x,this.worldPoint.y=p.y,this.worldPoint.z=p.z;let g=this.camera.position.x-this.worldPoint.x,m=this.camera.position.y-this.worldPoint.y,x=this.camera.position.z-this.worldPoint.z,v=Math.sqrt(g*g+m*m+x*x),_=y.z<1&&y.z>-1&&Math.abs(y.x)<1.1&&Math.abs(y.y)<1.1&&v>35?"block":"none";if(d.style.display!==_&&(d.style.display=_),_==="none")continue;Dp(f,Math.round((y.x*.5+.5)*s),Math.round((-y.y*.5+.5)*r),a);let E=Math.round(Math.max(.35,1-v/(750*this.mapScale))*20);f.opacity!==E&&(d.style.opacity=MM[E]??String(E/20),f.opacity=E)}}update(e,t,n,s){let r=performance.now();this.frameValues[0]=t,this.frameValues[1]=this.reduced?0:n,this.labelClock+=t,this.textTick=this.labelClock>=.1,this.textTick&&(this.labelClock=0);let a=e.challengeHint||e.trackedHint||e.surveyHint;(this.navigationHint!==a||this.navigationPhase!==e.activeChallenge)&&(wM(e,this.navigationView),this.navigationHint=a,this.navigationPhase=e.activeChallenge),this.updateModels(e),this.updateCamera(e),this.updateWorldWinds(e,t),this.foreground.update(this.camera,e.player,t,!this.menu),this.updateLabels(e);let o=performance.now();this.phase.sceneUpdateMs=o-r,this.renderer.info.reset(),this.renderer.render(this.scene,this.camera),this.phase.renderCpuMs=performance.now()-o;let l=this.renderer.info;this.metrics.frames++,this.metrics.drawCalls=l.render.calls,this.metrics.triangles=l.render.triangles,this.metrics.geometries=l.memory.geometries,this.metrics.textures=l.memory.textures}dispose(){window.removeEventListener("resize",this.resize),this.navOcclusion.dispose(),this.foreground.dispose(),this.scene.traverse(e=>{e.geometry?.dispose(),e.material&&(Array.isArray(e.material)?e.material:[e.material]).forEach(n=>n.dispose())}),this.renderer.dispose()}};var TM=/INPUT|SELECT|TEXTAREA/,AM=new Set(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","KeyE","KeyC","KeyV","KeyH"]),Tc=class{constructor(e,t){this.keys=new Set,this.axes={x:0,z:0},this.glide=!1,this.requestId=0,this.pendingId=0,this.sample={x:0,z:0,brake:!1,glide:!1,requestId:0},this.touchBrake=!1,this.brakePointer=null,this.enabled=!1,this.actions=t,this.listeners=[],this.disposed=!1,this.pointerCaptures=new Map,this.cameraPointer=null,this.cameraMousePointer=null,this.joyPointer=null;let n=(d,p,y,g)=>{d.addEventListener(p,y,g),this.listeners.push(()=>d.removeEventListener(p,y,g))};n(window,"keydown",d=>{if(!d.defaultPrevented){if(d.code==="Escape"){d.preventDefault(),d.repeat||t.pause();return}if(!TM.test(d.target.tagName)&&AM.has(d.code)){if(d.code==="Space"&&d.target.tagName==="BUTTON")return;d.preventDefault(),d.repeat||(d.code==="KeyH"&&t.help(),d.code==="KeyV"&&t.view(),d.code==="KeyC"&&t.recenter(),d.code==="KeyE"&&this.enabled&&t.interact(),d.code==="Space"&&this.enabled&&this.queueGlide()),this.enabled&&this.keys.add(d.code)}}}),n(window,"keyup",d=>this.keys.delete(d.code)),n(window,"blur",()=>{this.clear(),t.blur()}),n(document,"visibilitychange",()=>{document.hidden&&(this.clear(),t.blur())}),n(e,"contextmenu",d=>d.preventDefault());let s=d=>Number.isInteger(d.buttons)&&d.buttons>=0,r=d=>{this.cameraMousePointer!==d.pointerId&&this.cameraPointer?.id!==d.pointerId||(this.cameraPointer=null,this.cameraMousePointer=null,this.releasePointer(e,d.pointerId))};n(e,"pointerdown",d=>{if(!(this.cameraPointer!==null||this.cameraMousePointer!==null)){if(d.pointerType==="mouse"&&s(d)){if(!d.buttons||!this.capturePointer(e,d.pointerId))return;this.cameraMousePointer=d.pointerId,d.buttons&2&&(this.cameraPointer={id:d.pointerId,x:d.clientX,y:d.clientY});return}if(d.button===2||d.pointerType==="touch"){if(!this.capturePointer(e,d.pointerId))return;this.cameraPointer={id:d.pointerId,x:d.clientX,y:d.clientY}}}}),n(e,"pointermove",d=>{if(this.cameraMousePointer===d.pointerId){if(!s(d)||d.pointerType==="touch")return;if(!d.buttons)return r(d);if(!(d.buttons&2)){this.cameraPointer=null;return}if(!this.cameraPointer){this.cameraPointer={id:d.pointerId,x:d.clientX,y:d.clientY};return}}let p=this.cameraPointer;!p||p.id!==d.pointerId||(t.rotate((d.clientX-p.x)*.005,(d.clientY-p.y)*.004),p.x=d.clientX,p.y=d.clientY)}),n(e,"pointerup",r),n(e,"pointercancel",r),n(e,"lostpointercapture",r),n(e,"wheel",d=>{d.preventDefault(),t.zoom(d.deltaY*.02)},{passive:!1});let a=document.querySelector("#joystick"),o=document.querySelector("#stick"),l=d=>{if(this.joyPointer!==d.pointerId||!this.enabled)return;let p=a.getBoundingClientRect(),y=d.clientX-p.left-p.width/2,g=d.clientY-p.top-p.height/2,m=Math.hypot(y,g),x=Math.min(m,p.width*.32),v=m?y/m*x:0,_=m?g/m*x:0;this.axes={x:v/(p.width*.32),z:_/(p.height*.32)},o.style.transform=`translate(${v}px,${_}px)`};n(a,"pointerdown",d=>{d.preventDefault(),this.joyPointer===null&&this.capturePointer(a,d.pointerId)&&(this.joyPointer=d.pointerId,l(d))}),n(a,"pointermove",l);let c=d=>{this.joyPointer===d.pointerId&&(this.joyPointer=null,this.axes={x:0,z:0},o.style.transform="",this.releasePointer(a,d.pointerId))};n(a,"pointerup",c),n(a,"pointercancel",c),n(a,"lostpointercapture",c);let h=document.querySelector("#touch-glide");n(h,"pointerdown",d=>{d.preventDefault(),this.enabled&&this.queueGlide()});let u=document.querySelector("#touch-brake");n(u,"pointerdown",d=>{if(d.preventDefault(),this.enabled&&this.brakePointer===null){if(!this.capturePointer(u,d.pointerId))return;this.brakePointer=d.pointerId,this.touchBrake=!0}});let f=d=>{this.brakePointer===d.pointerId&&(this.brakePointer=null,this.touchBrake=!1,this.releasePointer(u,d.pointerId))};for(let d of["pointerup","pointercancel","lostpointercapture"])n(u,d,f);n(document.querySelector("#touch-reset"),"click",t.recenter)}capturePointer(e,t){try{return e.setPointerCapture(t),this.pointerCaptures.set(e,t),!0}catch{return!1}}releasePointer(e,t){this.pointerCaptures.get(e)===t&&this.pointerCaptures.delete(e);try{e.hasPointerCapture(t)&&e.releasePointerCapture(t)}catch{}}queueGlide(){return!this.enabled||this.glide?!1:(this.glide=!0,this.pendingId=++this.requestId,this.actions.glideQueued?.(this.pendingId),!0)}read(e=0){let t=this.sample;if(!this.enabled)return t.x=t.z=t.requestId=0,t.brake=t.glide=!1,t;let n=(this.keys.has("KeyD")||this.keys.has("ArrowRight")?1:0)-(this.keys.has("KeyA")||this.keys.has("ArrowLeft")?1:0)+this.axes.x,s=(this.keys.has("KeyS")||this.keys.has("ArrowDown")?1:0)-(this.keys.has("KeyW")||this.keys.has("ArrowUp")?1:0)+this.axes.z,r=Math.max(1,Math.sqrt(n*n+s*s));return t.x=(n*Math.cos(e)+s*Math.sin(e))/r,t.z=(s*Math.cos(e)-n*Math.sin(e))/r,t.brake=this.touchBrake||this.keys.has("ShiftLeft")||this.keys.has("ShiftRight"),t.glide=this.glide,t.requestId=this.pendingId,this.pendingId=0,this.glide=!1,t}clear(){let e=[...this.pointerCaptures];this.pointerCaptures.clear(),this.keys.clear(),this.glide=!1,this.pendingId=0,this.actions.glideCleared?.(),this.axes={x:0,z:0},this.touchBrake=!1,this.brakePointer=null,this.joyPointer=null,this.cameraPointer=null,this.cameraMousePointer=null,document.querySelector("#stick").style.transform="";for(let[t,n]of e)this.releasePointer(t,n)}setEnabled(e){this.enabled=e,e||this.clear()}dispose(){this.disposed||(this.disposed=!0,this.listeners.forEach(e=>e()),this.listeners.length=0,this.clear())}};var CM=Object.freeze({glide:{notes:[392,587.33,783.99],duration:.3,type:"triangle",gain:.18},tailwind:{notes:[293.66,440,587.33],duration:.45,type:"sine",gain:.13},energy:{notes:[220,196],duration:.16,type:"triangle",gain:.13},land:{notes:[98,146.83,196],duration:.22,type:"sine",gain:.22},stall:{notes:[293.66,220,146.83],duration:.2,type:"triangle",gain:.15},unlock:{notes:[293.66,369.99,440,587.33,739.99],duration:.19,type:"sine",gain:.2},ui:{notes:[587.33],duration:.07,type:"sine",gain:.09},relic:{notes:[440,587.33,880],duration:.15,type:"sine",gain:.17},finish:{notes:[293.66,369.99,440,587.33,739.99,880],duration:.25,type:"sine",gain:.2}}),RM={deploy:"glide",sail:"glide",open:"glide",wind:"tailwind",low:"energy",lowEnergy:"energy",exhausted:"energy",landing:"land",fail:"stall",respawn:"stall",station:"unlock",interact:"ui",collect:"relic",complete:"finish"},Ps=(i,e,t)=>Math.min(t,Math.max(e,Number.isFinite(i)?i:e)),IM=[293.66,0,440,369.99,587.33,0,440,0,329.63,0,493.88,440,369.99,0,293.66,0],Ac=class{constructor(){this.context=null,this.musicVolume=.55,this.sfxVolume=.7,this.paused=!1,this.active=new Set,this.lastEvent=new Map,this.musicTime=0,this.nextNote=0,this.noteIndex=0,this.windFilter=null,this.windGain=null,this.disposed=!1,this.sampleBuffers=new Map,this.sampleFailed=!1,this.stats={peakVoices:0,events:0,maxVoices:20}}async unlock(){try{return await this.openContext()}catch{return!1}}async openContext(){if(this.disposed)return!1;let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return!1;if(!this.context){this.context=new e;let t=this.context;this.master=t.createGain(),this.master.gain.value=.6,this.master.connect(t.destination),this.musicBus=t.createGain(),this.sfxBus=t.createGain(),this.musicBus.gain.value=this.musicVolume,this.sfxBus.gain.value=this.sfxVolume,this.musicBus.connect(this.master),this.sfxBus.connect(this.master);let n=t.sampleRate*4,s=t.createBuffer(1,n,t.sampleRate),r=s.getChannelData(0),a=72429,o=0;for(let l=0;l<n;l++){a=Math.imul(a,1664525)+1013904223>>>0;let c=a/4294967296*2-1;o=.985*o+.015*c,r[l]=o*4*Math.min(1,l/512,(n-1-l)/512)}this.air=t.createBufferSource(),this.air.buffer=s,this.air.loop=!0,this.windFilter=t.createBiquadFilter(),this.windFilter.type="lowpass",this.windFilter.frequency.value=450,this.windGain=t.createGain(),this.windGain.gain.value=.12,this.air.connect(this.windFilter),this.windFilter.connect(this.windGain),this.windGain.connect(this.musicBus),this.air.start(),this.loadSamples()}return await this.syncContext(),this.context?.state==="running"}async loadSamples(){try{await Promise.all(["glide","land","stall","unlock","ui","relic"].map(async e=>{let t=await fetch(new URL(`./assets/audio/${e}.wav`,document.baseURI));if(!t.ok)throw new Error(`audio ${e}: ${t.status}`);let n=await this.context.decodeAudioData(await t.arrayBuffer());this.disposed||this.sampleBuffers.set(e,n)}))}catch{this.sampleFailed=!0}}setVolumes({music:e=this.musicVolume,sfx:t=this.sfxVolume}={}){if(this.musicVolume=Ps(Number(e),0,1),this.sfxVolume=Ps(Number(t),0,1),this.context){let n=this.context.currentTime;this.musicBus.gain.setTargetAtTime(this.musicVolume,n,.035),this.sfxBus.gain.setTargetAtTime(this.sfxVolume,n,.035)}}syncContext(){return this.transition=(this.transition||Promise.resolve()).catch(()=>{}).then(async()=>{let e=this.context;!e||this.disposed||e.state==="closed"||(this.paused&&e.state==="running"?await e.suspend():!this.paused&&e.state!=="running"&&(this.nextNote=e.currentTime+.1,await e.resume()))}).catch(()=>{}),this.transition}setPaused(e){this.paused=!!e,this.syncContext()}register(e){if(this.active.size>=this.stats.maxVoices){let t=this.active.values().next().value;try{t.stop()}catch{}this.active.delete(t)}this.active.add(e),this.stats.peakVoices=Math.max(this.stats.peakVoices,this.active.size),e.onended=()=>{e.onended=null,this.active.delete(e);try{e.disconnect()}catch{}}}tone(e,t,n,s,r,a){let o=this.context,l=o.createOscillator(),c=o.createGain();l.type=s,l.frequency.setValueAtTime(e,t),c.gain.setValueAtTime(1e-4,t),c.gain.exponentialRampToValueAtTime(Math.max(1e-4,r),t+.015),c.gain.exponentialRampToValueAtTime(1e-4,t+n),l.connect(c),c.connect(a),this.register(l);let h=l.onended;l.onended=()=>{h(),c.disconnect()},l.start(t),l.stop(t+n+.02)}play(e){if(!this.context||this.context.state!=="running"||this.paused||this.disposed)return;let t=RM[e]||e,n=CM[t];if(!n)return;let s=this.context.currentTime,r=this.lastEvent.get(t)??-1/0,a=t==="glide"?0:t==="energy"?1.6:t==="tailwind"?1:.08;if(s-r<a)return;this.lastEvent.set(t,s),this.stats.events++;let o=this.sampleBuffers.get(t);if(o){let l=this.context.createBufferSource(),c=this.context.createGain();l.buffer=o,c.gain.value=.6,l.connect(c),c.connect(this.sfxBus),this.register(l);let h=l.onended;l.onended=()=>{h(),c.disconnect()},l.start();return}n.notes.forEach((l,c)=>this.tone(l,s+c*n.duration*.58,n.duration,n.type,n.gain,this.sfxBus))}update({speed:e=0,energy:t=100,wind:n=0,dt:s=1/60}={}){if(!this.context||this.context.state!=="running"||this.paused||this.disposed)return;let r=this.context,a=r.currentTime,o=typeof n=="number"?n:n?1:0;this.windFilter.frequency.setTargetAtTime(360+Ps(e,0,30)*28+Ps(o,0,2)*190,a,.2),this.windGain.gain.setTargetAtTime(.07+Ps(e,0,30)*.007+Ps(o,0,2)*.07,a,.2),t<18&&t>0&&this.play("energy");let l=IM;if(this.nextNote<a-.5&&(this.nextNote=a+.06),this.nextNote<=a+.13){let c=this.noteIndex%l.length,h=l[c];h&&this.tone(h,this.nextNote,1.75,"sine",.065,this.musicBus),c%4===0&&this.tone(c<8?146.83:164.81,this.nextNote,3.3,"triangle",.028,this.musicBus),this.nextNote+=.8,this.noteIndex++}this.musicTime+=Ps(s,0,.1)}async dispose(){if(!this.disposed){this.disposed=!0;for(let e of this.active)try{e.stop(),e.disconnect()}catch{}if(this.active.clear(),this.air)try{this.air.stop(),this.air.disconnect()}catch{}this.sampleBuffers.clear(),this.context&&this.context.state!=="closed"&&await this.context.close(),this.context=null}}};var Np=i=>{if(i===null||typeof i!="object")return!1;let e=Object.getPrototypeOf(i);return e===Object.prototype||e===null},Cc=class{constructor(e){this.handlers=e,this.ready=!1,this.currentState="ready",this.session=new URLSearchParams(location.search).get("session"),this.embedded=window.parent!==window&&!!this.session,this.listener=t=>this.receive(t),window.addEventListener("message",this.listener)}send(e,t={}){this.embedded&&window.parent.postMessage({protocol:"stteak-game",version:1,sessionId:this.session,type:e,payload:t},location.origin)}setReady(){this.ready=!0,this.send("game:ready",{capabilities:["pause","resume","restart","keyboard","touch","local-save"]}),this.state(this.currentState)}state(e){this.currentState=e,this.send("game:state",{state:e})}receive(e){let t=e.data;if(!(!this.embedded||e.source!==window.parent||e.origin!==location.origin||!Np(t)||t.protocol!=="stteak-game"||t.version!==1||t.sessionId!==this.session||!Np(t.payload))){if(t.type==="host:init"){t.payload.gameId==="aetherwake"&&typeof t.payload.title=="string"&&this.ready&&this.setReady();return}!["host:start","host:pause","host:resume","host:restart"].includes(t.type)||Object.keys(t.payload).length||this.ready&&this.handlers[t.type]?.()}}dispose(){window.removeEventListener("message",this.listener)}};var Rc=class{constructor(e,t=2048){this.names=e,this.capacity=t,this.samples=Object.fromEntries(e.map(n=>[n,new Float64Array(t)])),this.columns=e.map(n=>this.samples[n]),this.count=0,this.index=0}push(e){for(let t=0;t<this.columns.length;t++)this.columns[t][this.index]=e[t];this.index=(this.index+1)%this.capacity,this.count=Math.min(this.count+1,this.capacity)}summary(){return Object.fromEntries(this.names.map(e=>{let t=Array.from(this.samples[e].subarray(0,this.count)).sort((n,s)=>n-s);return[e,{count:this.count,mean:this.count?t.reduce((n,s)=>n+s,0)/this.count:null,p95:this.count?t[Math.min(this.count-1,Math.floor(this.count*.95))]:null}]}))}};var Pu={id:"aetherwake-r4-20261112",version:"1.1.0",stage:"candidate",date:"2026-11-12"};var Fp=new Map,Se=i=>document.querySelector(i),$t=(i,e=!0)=>Se(i).classList.toggle("hidden",!e),at=(i,e)=>{let t=Fp.get(i);t||(t={element:Se(i),value:void 0},Fp.set(i,t)),t.value!==e&&(t.element.textContent=e,t.value=e)},Pr=i=>`${String(Math.floor(i/60)).padStart(2,"0")}:${String(Math.floor(i%60)).padStart(2,"0")}`,Lu=new WeakMap;function PM(i){if(Lu.has(i))return Lu.get(i);let e=[];i.minSpeed&&e.push(`\u901F\u5EA6 \u2265${i.minSpeed}m/s`),i.maxSpeed&&e.push(`\u901F\u5EA6 \u2264${i.maxSpeed}m/s`),i.minEnergy&&e.push(`\u80FD\u91CF \u2265${i.minEnergy}%`),i.maxVerticalSpeed&&e.push(`\u5347\u964D \u2264${i.maxVerticalSpeed}m/s`),i.heading&&e.push("\u9806\u74B0\u4E0A\u7BAD\u982D\u901A\u904E");let t=e.join(" \xB7 ");return Lu.set(i,t),t}var Hu=matchMedia("(pointer: coarse)"),Vu=Hu.matches,mm=i=>{Vu=i.matches};Hu.addEventListener("change",mm);var LM=new Map(Z.routes.map(i=>[i.id,i])),gm=new Map(Z.challenges.map(i=>[i.id,i])),Ou=new Map;function Ar(i,e,t="",n=""){Ou.get(i)!==e&&(Ou.set(i,e),at(i,t+e+n))}var et={hint:null,distance:-1,touch:null,grounded:null,braking:null,gliding:null,checkpoint:null,activated:-1,conditionHint:null,conditionNodes:[],conditionStates:new Int8Array(6),altitude:NaN,detailBand:NaN,cargo:NaN,seconds:-1,weatherSeconds:NaN},DM=Z.islands.map((i,e)=>String(e+1)),Kt=.48/(Z.mapScale||1),UM=[5,5],NM=[],eo,st,FM,OM,BM,zM,kM,HM,VM,GM,WM,XM,qM,$M,YM,ZM,JM,KM,jM;var rn=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),ut,Rn,ue,Fe,ri,Ot,gt,ym=null,Lr="turn",dt=!1,Vt="",Cr=null,Op=0,Ii=0,Bp="",Dr=!1,Ir=!1,Uc,$i=0,to=performance.now(),Du=0,no=new go,xm=new Rc(["simulationMs","sceneUpdateMs","renderCpuMs","hudMapMs","rafIntervalMs","applicationUpdateMs"]),Lc=new Float64Array(9e3),_m=0,Uu=0,Za=0,vm=0,Nc=0,zp=0,Ic={speed:0,energy:100,wind:!1},Ls=new Float64Array(6),bt={accepted:0,applied:0,receipt:0,acknowledged:0,processed:0,consumed:0,maxProcessingMs:0,submitted:0,submittedId:0,maxConsumptionProcessingMs:0,maxAcknowledgementMs:0,eventCount:0,maxEventAcknowledgementMs:0},dn=()=>ue.status==="complete"||ue.status==="failed",Ai=()=>ue.status==="failed"?Rm():Im(),Mm=0,Sm=0,bm=0;function qt(i){at("#toast",i),Se("#toast").classList.add("visible"),clearTimeout(Op),Op=setTimeout(()=>Se("#toast").classList.remove("visible"),4200)}function wm(){return ue?.state.mode==="exploration"?"\u81EA\u7531\u63A2\u7D22\u5B8C\u6210 / \u4E0D\u8A08\u6392\u540D":ym?"\u9060\u5F81\u5B8C\u6210 / \u672C\u6B21\u4FDD\u5B58\u672A\u5B8C\u6210":"\u9060\u5F81\u5B8C\u6210 / \u500B\u4EBA\u6210\u7E3E\u5DF2\u4FDD\u5B58"}function Gu(i){ym=i||null,$t("#storage-warning",!!i),i&&at("#storage-warning",i),Vt==="result"&&at("#modal-kicker",wm())}function Jt(){let i=no.save({...ue.saveData(),settings:Ot});return Gu(i.warning),gt=no.load().save,i}function Ns(){ut.setQuality(Ot.quality),ut.reduced=Ot.reducedMotion,ut.overhead=Ot.camera==="overhead",Fe.setVolumes({music:Ot.music,sfx:Ot.sfx}),at("#camera",ut.overhead?"\u8FFD\u96A8 V":"\u4FEF\u77B0 V")}function QM(){for(let i of document.querySelectorAll(".module"))i.setAttribute("aria-pressed",String(i.dataset.module===Lr))}function eS(i){Lr=i,QM(),Fe?.play("ui")}function Ci(i=!1){if(!Ir){if(clearTimeout(Ii),Zi(!1),Fe.unlock(),i?(ue=new Gs({save:gt}),Lr=gt.module):(ue.persisted=gt,ue.reset({seed:Number(Se("#seed").value)||2718,module:Lr,mode:Se("#mode").value})),dn()){dt=!0,ut.menu=!1,ut.recenter({immediate:!0}),Rn.setEnabled(!1),$t("#landing",!1),$t("#flight-hud"),oi(),Ai();return}ue.launch(),dt=!0,ut.menu=!1,ut.recenter({immediate:!0}),$i=0,to=performance.now(),Rn.setEnabled(!0),$t("#landing",!1),$t("#flight-hud"),Fe.setPaused(!1),ri.state("running"),$t("#guide",!Dr),Se("#world").focus(),Jt(),oi(),qt(i?"\u5DF2\u56DE\u5230\u4E0A\u6B21\u7684\u5B89\u5168\u843D\u9EDE\u3002":Vu?"\u5148\u9EDE\u5C55\u5E06\u8D77\u8DF3\uFF0C\u518D\u7528\u5DE6\u6416\u687F\u6CBF\u5730\u5716\u98A8\u7DDA\u524D\u9032\u3002":"\u5148\u6309 Space \u8D77\u8DF3\uFF0C\u518D\u6CBF\u5730\u5716\u4E0A\u7684\u98A8\u7DDA\u524D\u9032\u3002")}}function Yi(i="pause"){clearTimeout(Ii),!(!dt||dn())&&(ue.setPaused(!0),Rn.setEnabled(!1),i==="dialogue"?Ii=setTimeout(()=>Fe.setPaused(!0),1200):Fe.setPaused(!0),$i=0,ri.state("paused"),Jt(),(i==="pause"||i==="blur")&&Ur(i==="blur"?"\u822A\u7A0B\u5DF2\u5B89\u5168\u66AB\u505C":"\u5728\u98A8\u505C\u4E0B\u4F86\u7684\u5730\u65B9"))}function ai(){Ir||(clearTimeout(Ii),!(!dt||dn())&&(Zi(!1),ue.setPaused(!1),Rn.setEnabled(!0),Fe.unlock(),Fe.setPaused(!1),to=performance.now(),$i=0,ri.state("running"),Se("#world").focus()))}function kp(){if(Vt)return Em();if(!dt)return Ri();ue.status==="paused"?ai():Yi()}function Em(){if(Vt&&Vt!=="context"){if(Vt==="erase")return ro();if(Vt==="settings")return Ri();if(Vt==="courses"||Vt==="journal")return dt&&dn()?Ai():Ri();if(Vt==="restart")return Ur();if(Vt==="result"||Vt==="failure"){so(),Se("#start").focus();return}if(Vt==="help")return dt?dn()?Ai():Ur():Zi();if(dt)return dn()?Ai():ai();Zi()}}var Bu=0;function Yn(i,e,t,n=[],s="AETHERWAKE / \u822A\u884C\u8A8C"){let r=++Bu;Vt||(Cr=document.activeElement),Vt=i,at("#modal-kicker",s),at("#modal-title",e),Se("#modal").append(Se("#storage-warning")),Se("#modal-body").innerHTML=t,Se("#modal-actions").replaceChildren();for(let a of n){let o=document.createElement("button");o.textContent=a.label,o.disabled=!!a.disabled,a.primary&&(o.className="primary"),o.onclick=()=>{Fe.play("ui"),a.action()},Se("#modal-actions").append(o)}$t("#modal");for(let a of Se("#game").children)["modal","toast","storage-warning","fatal"].includes(a.id)||(a.inert=!0);requestAnimationFrame(()=>{if(r!==Bu||!Vt)return;let a=Se("#modal .modal-panel"),o=Se("#modal-actions button"),l=Se("#close-modal"),c=a.scrollHeight>a.clientHeight,h=["help","journal","courses"].includes(i);a.scrollTop=0,(h||c?l:o||l).focus({preventScroll:!0})})}function Zi(i=!0){++Bu,$t("#modal",!1),Se("#toast").after(Se("#storage-warning")),Vt="";for(let e of Se("#game").children)e.inert=!1;i&&(Cr?.isConnected&&Cr!==document.body&&!Cr.closest(".hidden")?Cr:Se(dt?"#world":"#start")).focus(),Cr=null,Se("#modal-body").replaceChildren(),Se("#modal-actions").replaceChildren()}function Tm(){return`<div class="settings-grid"><label>\u74B0\u5883\u8207\u97F3\u6A02 <input id="music-volume" type="range" min="0" max="1" step="0.05" value="${Ot.music}"></label><label>\u52D5\u4F5C\u97F3\u6548 <input id="sfx-volume" type="range" min="0" max="1" step="0.05" value="${Ot.sfx}"></label><label>\u756B\u8CEA <select id="quality"><option value="auto">\u81EA\u52D5 \xB7 \u4F9D\u6548\u80FD\u8ABF\u6574\u89E3\u6790\u5EA6</option><option value="low">\u7BC0\u80FD \xB7 \u95DC\u9589\u5373\u6642\u9670\u5F71</option><option value="high">\u7CBE\u7DFB \xB7 \u5373\u6642\u9670\u5F71</option></select></label><label>\u93E1\u982D <select id="camera-setting"><option value="follow">\u53D7\u63A7\u8FFD\u96A8</option><option value="overhead">\u4FEF\u77B0\u822A\u7DDA</option></select></label><label class="check"><input id="reduced-motion" type="checkbox" ${Ot.reducedMotion?"checked":""}>\u6E1B\u5C11\u52D5\u614B\uFF0F\u8996\u5DEE</label><label class="check"><input id="assist" type="checkbox" ${ue.assist?"checked":""}>\u98A8\u7DDA\u8F14\u52A9\uFF08\u7368\u7ACB\u6A19\u8A18\u6210\u7E3E\uFF09</label></div><p class="modal-note">\u5C07\u5169\u500B\u97F3\u91CF\u6ED1\u687F\u8ABF\u81F3 0 \u53EF\u5B8C\u5168\u975C\u97F3\u3002\u8A2D\u5B9A\u6703\u81EA\u52D5\u4FDD\u5B58\u3002</p>`}function Am(){if(ue.state.mode==="expedition"){let i=document.createElement("button");i.textContent="\u6C38\u4E45\u6539\u70BA\u81EA\u7531\u63A2\u7D22\uFF08\u672C\u6B21\u4E0D\u6392\u540D\uFF09",i.onclick=()=>{ue.setExploration(),Jt(),ro()},Se("#modal-body").append(i)}Se("#quality").value=Ot.quality,Se("#camera-setting").value=Ot.camera;for(let[i,e]of[["music-volume","music"],["sfx-volume","sfx"]])Se("#"+i).oninput=t=>{Ot[e]=Number(t.target.value),Fe.unlock(),Ns(),Jt()};Se("#quality").onchange=i=>{Ot.quality=i.target.value,Ns(),Jt()},Se("#camera-setting").onchange=i=>{Ot.camera=i.target.value,Ns(),Jt()},Se("#reduced-motion").onchange=i=>{Ot.reducedMotion=i.target.checked,Ns(),Jt()},Se("#assist").onchange=i=>{ue.setAssist(i.target.checked),Jt()}}function tS(){return dt?dn()?Ai():Ur():Zi()}function Ur(i="\u5728\u98A8\u505C\u4E0B\u4F86\u7684\u5730\u65B9"){if(dt&&dn())return Ai();Yn("pause",i,`<p>\u98DB\u884C\u3001\u5E06\u80FD\u91CF\u8207\u8A08\u6642\u5DF2\u51CD\u7D50\u3002\u5B89\u5168\u843D\u5CF6\u8207\u53D6\u5F97\u788E\u7247\u6642\u6703\u81EA\u52D5\u5132\u5B58\uFF1B\u91CD\u65B0\u8F09\u5165\u6703\u56DE\u5230\u6700\u5F8C\u7684\u5B89\u5168\u5CF6\u3002</p>${Tm()}`,[{label:"\u7E7C\u7E8C\u822A\u7A0B",primary:!0,action:ai},{label:"\u64CD\u4F5C\u8207\u822A\u884C\u8A8C",action:Ri},{label:"\u9078\u64C7\u6E2C\u98A8\u9060\u5F81",action:Wu},{label:"\u91CD\u65B0\u9060\u5F81",action:nS},{label:"\u8FD4\u56DE\u6E96\u5099\u756B\u9762",action:so}],"\u2161 / \u822A\u7A0B\u66AB\u505C"),Am()}function nS(){Yn("restart","\u91CD\u65B0\u8FCE\u63A5\u9019\u9663\u98A8\uFF1F","<p>\u672C\u8D9F\u89C0\u6E2C\u53F0\u3001\u4E3B\u7DDA\u89C0\u6E2C\u8207\u6642\u9593\u6703\u91CD\u65B0\u8A08\u7B97\u3002\u6587\u660E\u788E\u7247\u3001\u5DF2\u4EA4\u4ED8\u7684\u6E2C\u98A8\u968E\u6BB5\u3001\u5DF2\u767C\u73FE\u5CF6\u5DBC\u8207\u500B\u4EBA\u6210\u7E3E\u4FDD\u7559\u3002\u82E5\u8981\u63DB\u6A21\u7D44\u6216\u7A2E\u5B50\uFF0C\u8ACB\u8FD4\u56DE\u6E96\u5099\u756B\u9762\u3002</p>",[{label:"\u91CD\u65B0\u9060\u5F81",primary:!0,action:()=>Ci(!1)},{label:"\u4FDD\u7559\u822A\u7A0B",action:()=>Ur()}])}function so(){clearTimeout(Ii),dt&&!dn()&&(Yi("silent"),Jt()),dt=!1,Rn.setEnabled(!1),Fe.setPaused(!0),ut.menu=!0,Zi(),$t("#flight-hud",!1),$t("#landing"),$t("#continue",gt.elapsed>0),at("#continue",gt.failed?"\u67E5\u770B\u64A4\u56DE\u7D00\u9304":gt.completed?"\u67E5\u770B\u7D50\u7B97\uFF0F\u7E7C\u7E8C\u63A2\u7D22":"\u7E7C\u7E8C\u4E0A\u6B21\u822A\u7A0B"),ri.state("ready"),at("#objective","\u8B93\u6C89\u7761\u7684\u661F\u5716\u518D\u6B21\u767C\u5149"),at("#objective-sub","\u4F9D\u5E8F\u4FEE\u5FA9\u4E09\u5EA7\u89C0\u6E2C\u53F0\uFF0C\u8FD4\u56DE\u71DF\u5730\u3002")}function Ri(){dt&&ue.status==="running"&&Yi("silent"),Yn("help","\u8B80\u61C2\u98A8\uFF0C\u627E\u5230\u56DE\u5BB6\u7684\u8DEF",'<p class="modal-note">\u9060\u5F81\u7684\u5929\u5019\u7A97\u53E3\u70BA 45 \u5206\u9418\uFF08\u50C5\u5BE6\u969B\u822A\u7A0B\u8A08\u6642\uFF0C\u5730\u9762\u4EA6\u8A08\u6642\uFF09\uFF1B\u903E\u6642\u9060\u5F81\u5931\u6557\uFF0C\u53EF\u91CD\u555F\u6216\u6C38\u4E45\u8F49\u70BA\u4E0D\u6392\u540D\u7684\u81EA\u7531\u63A2\u7D22\u3002\u4E09\u6BB5\u4E3B\u7DDA\u5206\u5225\u662F\u6E2C\u98A8\u6821\u6E96\u3001\u7A69\u5B9A\u8CA8\u904B\u3001\u9727\u4E2D\u5B9A\u4F4D\u3002\u6BCF\u5EA7\u89C0\u6E2C\u53F0\u4EA4\u4ED8\u5F8C\uFF0C\u5FC5\u9808\u5B8C\u6210\u4E09\u6BB5\u4E5D\u9580\u5DE1\u6E2C\uFF1A\u84C4\u98A8\u9810\u7B97\u3001\u5074\u6D41\u5B9A\u5411\u3001\u9727\u6D77\u5FA9\u6838\u3002\u6BCF\u6BB5\u843D\u5CF6\u6309 E \u4FDD\u5B58\uFF0C\u4E4B\u5F8C\u624D\u80FD\u63A5\u7E8C\u4E3B\u7DDA\u3002\u6700\u5F8C\u6CBF\u516D\u5EA7\u8FD4\u822A\u822A\u6A19\u56DE\u71DF\u5730\u7D50\u7B97\u3002\u4F9D\u5E8F\u901A\u904E\u5E36\u689D\u4EF6\u7684\u89C0\u6E2C\u74B0\uFF0C\u518D\u843D\u5230\u8606\u5149\u5EAD \u2192 \u96F7\u96F2\u5929\u6587\u53F0 \u2192 \u6B78\u661F\u81FA\u6309 E \u4EA4\u4ED8\uFF0C\u6700\u5F8C\u8FD4\u56DE\u6668\u98A8\u71DF\u5730\u7D50\u7B97\u3002\u74B0\u4E0A\u7BAD\u982D\u8868\u793A\u9032\u5165\u65B9\u5411\uFF0C\u76F4\u67F1\u8868\u793A\u4EA4\u4ED8\u9EDE\u3002</p><div class="control-table"><b>WASD / \u65B9\u5411\u9375</b><span>\u4F9D\u756B\u9762\u65B9\u5411\u79FB\u52D5\u3002\u7A7A\u4E2D\u653E\u958B\u6703\u4FDD\u6301\u6ED1\u7FD4\u3002</span><b>Space / \u5C55\u5E06</b><span>\u5730\u9762\u8D77\u8DF3\uFF0C\u7A7A\u4E2D\u5207\u63DB\u5C55\u5E06\u3002\u4E0D\u5FC5\u4E00\u76F4\u6309\u4F4F\u3002</span><b>Shift / \u6E1B\u901F</b><span>\u6309\u4F4F\u6536\u5E06\u4E0B\u964D\u3002\u62B5\u5CF6\u4E0A\u7A7A\u6642\u6E1B\u901F\uFF0C\u843D\u5730\u5F8C\u653E\u958B\u3002</span><b>E / \u4E92\u52D5\u9375</b><span>\u4EA4\u4ED8\u89C0\u6E2C\u8CC7\u6599\uFF0F\u6E2C\u98A8\u968E\u6BB5\uFF0C\u6216\u56DE\u71DF\u5730\u7D50\u7B97\u3002</span><b>\u53F3\u9375\u62D6\u66F3 / \u6EFE\u8F2A</b><span>\u8ABF\u6574\u93E1\u982D\uFF1BC \u56DE\u6B63\uFF0CV \u5207\u63DB\u4FEF\u77B0\u3002</span><b>\u624B\u6A5F</b><span>\u5DE6\u5074\u6416\u687F\uFF0B\u53F3\u5074\u5C55\u5E06\uFF0F\u6E1B\u901F\u53EF\u540C\u6642\u64CD\u4F5C\uFF1B\u7A7A\u767D\u5834\u666F\u62D6\u52D5\u93E1\u982D\u3002</span></div><h3>\u8B80\u98A8\u8207\u9078\u8DEF</h3><ul><li>\u9577\u5E36\uFF0B\u7BAD\u982D\uFF1D\u9806\u98A8\uFF0C\u6301\u7E8C\u88DC\u80FD\u4E26\u52A0\u901F\uFF1B\u87BA\u65CB\u74B0\uFF1D\u71B1\u6D41\uFF0C\u62AC\u5347\u9AD8\u5EA6\u3002</li><li>\u6A6B\u5411\u64FA\u52D5\u6A19\u8A18\uFF1D\u9593\u6B47\u5074\u98A8\uFF1B\u96F7\u5FC3\u8108\u52D5\u6642\u7E5E\u884C\u5916\u7DE3\uFF0C\u9727\u4E2D\u53C3\u8003\u5CF6\u540D\u548C\u5730\u5716\u3002</li><li>\u5B89\u5168\u98A8\u9053\u8F03\u5BEC\uFF0C\u9014\u7D93\u88DC\u7D66\u5CF6\uFF1B\u7A7F\u96F2\u6377\u5F91\u8DEF\u77ED\uFF0C\u9700\u8981\u66F4\u7CBE\u6E96\u7684\u65B9\u5411\u4FEE\u6B63\u3002</li><li>\u6C92\u6709\u80FD\u91CF\u6216\u6389\u843D\u6642\u56DE\u6700\u5F8C\u5B89\u5168\u5CF6\uFF0C\u52A0\u8A08 8 \u79D2\uFF0C\u788E\u7247\u4FDD\u7559\u3002\u9023\u7E8C\u4E09\u6B21\u5931\u901F\u6703\u63D0\u793A\u53EF\u958B\u555F\u8F14\u52A9\u3002</li><li>\u788E\u7247\u9760\u8FD1\u81EA\u52D5\u62FE\u53D6\uFF0C\u822A\u884C\u8A8C\u63D0\u4F9B\u5730\u6A19\u7DDA\u7D22\u3002\u5148\u5728\u5B89\u5168\u5730\u9762\u5F9E\u300C\u516D\u8D9F\u6E2C\u98A8\u9060\u5F81\u300D\u9078\u8AB2\uFF0C\u6CBF\u5B89\u5168\u63A5\u99C1\u98A8\u6A19\u5230\u91D1\u74B0\u958B\u59CB\u3002\u5B8C\u6210\u672C\u6BB5\u822A\u9580\u5F8C\u5230\u6307\u5B9A\u5CF6\u4E2D\u592E\u6309 E \u4EA4\u4ED8\uFF1B\u5DF2\u4EA4\u4ED8\u968E\u6BB5\u6C38\u4E45\u4FDD\u5B58\u3002\u9000\u51FA\u6703\u8FD4\u56DE\u6700\u5F8C\u5B89\u5168\u5CF6\uFF0C\u4E0D\u8A08\u5931\u901F\uFF0C\u53EA\u653E\u68C4\u672A\u4EA4\u4ED8\u6BB5\u3002</li></ul><h3>\u672C\u6A5F\u9032\u5EA6\u8207\u500B\u4EBA\u6210\u7E3E</h3><p>\u53EA\u6709\u9019\u500B\u700F\u89BD\u5668\u4FDD\u5B58\u9032\u5EA6\uFF0C\u6C92\u6709\u96F2\u7AEF\u540C\u6B65\u6216\u5168\u7403\u6392\u884C\u699C\u3002\u7A2E\u5B50\u53EF\u91CD\u73FE\u76F8\u540C\u98A8\u6CC1\uFF1B\u4ECA\u65E5\u98A8\u6CC1\u4EE5\u53F0\u5317\u65E5\u671F\u8A08\u7B97\u3002\u7D50\u7B97\u5206\u5225\u986F\u793A\u901F\u5EA6\u3001\u5E73\u7A69\u8207\u63A2\u7D22\u8A55\u7D1A\u3002</p>',[{label:dt?"\u56DE\u5230\u822A\u7A0B":"\u56DE\u5230\u6E96\u5099",primary:!0,action:()=>dt?dn()?Ai():ai():Zi()},{label:"\u6587\u660E\u788E\u7247",action:Cm},{label:"\u516D\u8D9F\u6E2C\u98A8\u9060\u5F81",action:Wu},{label:"\u8A2D\u5B9A\u8207\u5B58\u6A94",action:ro}])}function Wu(){dt&&ue.status==="running"&&Yi("silent");let i=ue.state.activeCampaignCircuit!=null,e=(!dt||ue.player.grounded)&&!i&&ue.status!=="failed";Yn("courses","\u5E36\u56DE\u4E0B\u4E00\u4EFD\u98A8\u7684\u7B54\u6848",`<p class="modal-note">${i?"\u76EE\u524D\u5FC5\u4FEE\u5DE1\u6E2C\u9032\u884C\u4E2D\uFF0C\u8ACB\u5148\u5B8C\u6210\u4E09\u6BB5\u4EA4\u4ED8\uFF0C\u518D\u9078\u64C7\u9078\u4FEE\u9060\u5F81\u3002":e?"\u5728\u5B89\u5168\u5730\u9762\u9078\u64C7\u4E00\u8D9F\u9060\u5F81\uFF0C\u518D\u6CBF\u5B89\u5168\u63A5\u99C1\u98A8\u6A19\u5230\u6307\u5B9A\u5CF6\u91D1\u74B0\u958B\u59CB\u3002":"\u8ACB\u5148\u5B89\u5168\u843D\u5CF6\uFF0C\u518D\u9078\u64C7\u9060\u5F81\uFF1B\u7A7A\u4E2D\u53EF\u5148\u95B1\u8B80\u5404\u8AB2\u7A0B\u3002"}\u5B8C\u6210\u4E00\u6BB5\u5F8C\u843D\u5CF6\u6309 E \u4EA4\u4ED8\uFF1B\u5DF2\u4EA4\u4ED8\u968E\u6BB5\u4FDD\u5B58\u3002\u9000\u51FA\u6703\u8FD4\u56DE\u6700\u5F8C\u5B89\u5168\u5CF6\uFF0C\u53EA\u653E\u68C4\u672A\u4EA4\u4ED8\u6BB5\u3002</p><div class="journal-list">${Z.challenges.map(t=>`<div><b>${rn(t.name)} \xB7 ${ue.state.courseStages[t.id]||0}/${t.stages?.length||1} \u6BB5</b><p>${rn(t.description)}<br>\u4E0B\u4E00\u51FA\u767C\u9EDE\uFF1A${rn(Yt(ue.courseStage(t)?.fromIslandId||t.islandId).name)}${ue.state.completedChallenges.includes(t.id)?" \xB7 \u5DF2\u53D6\u5F97\u5B8C\u6210\u5FBD\u8A18":""}</p></div>`).join("")}</div>`,[{label:ue.state.activeChallenge||ue.state.trackedHint?"\u9000\u51FA\u9060\u5F81\u4E26\u81EA\u7531\u63A2\u7D22\uFF08\u4FDD\u7559\u9032\u5EA6\uFF09":"\u81EA\u7531\u63A2\u7D22\uFF08\u4FDD\u7559\u9032\u5EA6\uFF09",primary:!0,action:()=>{dt||Ci(gt.elapsed>0),(ue.state.activeChallenge||ue.state.trackedHint)&&(ue.cancelChallenge(),Qa()),ue.setExploration(),dn()&&(ue.status="paused",Dr=!0),ai(),Jt(),oi()}},...Z.challenges.filter(t=>!ue.challenges.includes(t.id)).map(t=>({label:`\u6A19\u8A18 ${t.name}`,disabled:!e,action:()=>{dt||Ci(gt.elapsed>0),ue.trackChallenge(t.id)&&(dn()&&(ue.setExploration(),ue.status="paused",Dr=!0),ai(),oi())}})),{label:"\u8FD4\u56DE\u822A\u884C\u8A8C",action:Ri}],"\u6E2C\u98A8\u9060\u5F81 / \u968E\u6BB5\u6C38\u4E45\u4FDD\u5B58")}function ro(){Yn("settings","\u8ABF\u6574\u4F60\u7684\u822A\u7A0B",`${Tm()}<h3>\u5B89\u5168\u4FDD\u5B58</h3><p>\u5B58\u6A94\u683C\u5F0F v4\uFF1B\u843D\u5CF6\u3001\u89C0\u6E2C\u6A23\u672C\u3001\u788E\u7247\u3001\u968E\u6BB5\u4EA4\u4ED8\u3001\u7D50\u7B97\u53CA\u8A2D\u5B9A\u8B8A\u66F4\u6642\u4FDD\u5B58\u3002\u820A\u7248\u77ED\u7A0B\u6210\u7E3E\u8207\u5FBD\u8A18\u4FDD\u7559\u5728\u6B77\u53F2\u7D00\u9304\uFF0C\u65B0\u822A\u7A0B\u7368\u7ACB\u8A08\u5206\u3002\u640D\u58DE\u5B58\u6A94\u4E0D\u6703\u8B93\u904A\u6232\u5361\u4F4F\uFF0C\u5132\u5B58\u5931\u6557\u6703\u660E\u78BA\u63D0\u793A\u3002</p>${iS()}`,[{label:"\u5B8C\u6210",primary:!0,action:tS},{label:"\u91CD\u8A2D\u5168\u90E8\u9032\u5EA6",action:()=>Yn("erase","\u78BA\u5B9A\u6E05\u9664\u5168\u90E8\u672C\u6A5F\u9032\u5EA6\uFF1F","<p>\u9019\u6703\u6E05\u9664\u6587\u660E\u788E\u7247\u3001\u5CF6\u5DBC\u3001\u89C0\u6E2C\u53F0\u3001\u500B\u4EBA\u6210\u7E3E\u8207\u672C\u5C40 checkpoint\uFF0C\u7121\u6CD5\u5FA9\u539F\u3002\u97F3\u91CF\u8207\u756B\u9762\u504F\u597D\u4FDD\u7559\u3002</p>",[{label:"\u53D6\u6D88",primary:!0,action:ro},{label:"\u6E05\u9664\u5168\u90E8\u9032\u5EA6",action:()=>{let i=no.clearProgress();Gu(i.warning),gt=no.load().save,ue=new Gs({save:gt}),so(),qt("\u672C\u6A5F\u9032\u5EA6\u5DF2\u91CD\u8A2D\u3002")}}])}]),Am()}function iS(){let i=ue.persisted,e=Object.entries(i.legacyRecords||{}).map(([s,r])=>`${rn(Nn.find(a=>a.id===s)?.name||s)} \xB7 ${Pr(r.time)}${r.assisted?" \xB7 \u5DF2\u4F7F\u7528\u8F14\u52A9":""}`),t=Object.entries(i.legacyRouteRecords||{}).map(([s,r])=>`${rn(Z.routes.find(a=>a.id===s)?.name||s)} \xB7 ${Pr(r.time)}`),n=(i.legacyChallenges||[]).map(s=>rn(Z.challenges.find(r=>r.id===s)?.name||s));return!e.length&&!t.length&&!n.length?"":`<h3>\u820A\u7248\u77ED\u7A0B\u7D00\u9304</h3><p>\u4EE5\u4E0B\u6210\u7E3E\u5C6C\u65BC\u6539\u7248\u524D\u822A\u7A0B\uFF0C\u7368\u7ACB\u4FDD\u7559\u3002</p>${e.length?`<p>${e.join("<br>")}</p>`:""}${t.length?`<p>${t.join("<br>")}</p>`:""}${n.length?`<p>\u820A\u5FBD\u8A18\uFF1A${n.join("\u3001")}</p>`:""}`}function Cm(){let i=ue.relics;Yn("journal","\u98A8\u7559\u4E0B\u7684\u822A\u4FE1",`<p>\u5DF2\u767C\u73FE ${i.length} / ${Z.relics.length}\u3002\u9760\u8FD1\u5404\u6D6E\u5CF6\u4E0A\u7684\u91D1\u8272\u7ACB\u9AD4\u788E\u7247\u5373\u53EF\u62FE\u53D6\u3002</p><div class="journal-list">${Z.relics.map((e,t)=>`<div><b><img src="${rn(e.icon||`./assets/icons/${e.id}.svg`)}" width="24" height="24" alt=""> ${String(t+1).padStart(2,"0")} \xB7 ${i.includes(e.id)?rn(e.name):"\u5C1A\u672A\u767C\u73FE"}</b><p>${i.includes(e.id)?rn(e.text):rn(Yt(e.islandId).name)+" \xB7 "+rn(e.hint||"\u641C\u5C0B\u5CF6\u9762\u7684\u91D1\u8272\u5149\u8292\u3002")}</p></div>`).join("")}</div>`,[{label:"\u8FD4\u56DE\u822A\u884C\u8A8C",primary:!0,action:Ri}])}function sS(i){Yi("dialogue"),Yn("dialogue",i.title,`<p class="modal-note">${rn(i.text)}</p><p><strong>\u63A5\u7E8C\u5FC5\u4FEE\u5DE1\u6E2C\uFF1A${rn(ue.campaignStage()?.name||"\u8FD4\u822A")}</strong><br>${rn(ue.campaignStage()?.description||"\u6CBF\u91D1\u8272\u822A\u6A19\u56DE\u5BB6\u3002")}</p><p>\u9019\u6BB5\u6545\u4E8B\u53EF\u8DF3\u904E\uFF1B\u4E0B\u4E00\u500B\u822A\u6A19\u5DF2\u5728\u5730\u5716\u4E0A\u4EAE\u8D77\u3002</p>`,[{label:"\u7E7C\u7E8C\u822A\u7A0B / \u8DF3\u904E",primary:!0,action:ai}],"\u2727 / \u89C0\u6E2C\u53F0\u8A18\u9304")}function Rm(i=!1){Rn.setEnabled(!1),$i=0,clearTimeout(Ii),i?(Fe.setPaused(!1),Fe.play("stall"),Ii=setTimeout(()=>Fe.setPaused(!0),1400)):Fe.setPaused(!0),ri.state("paused"),Yn("failure","\u5929\u5019\u7A97\u53E3\u5DF2\u95DC\u9589",`<p>\u5DF2\u98DB\u884C ${Pr(ue.state.activeSeconds)}\u3002\u5F37\u98A8\u5C01\u9589\u4E86\u822A\u57DF\uFF0C\u672C\u6B21\u9060\u5F81\u7D50\u675F\u3002\u5DF2\u4EA4\u4ED8\u8CC7\u6599\u3001\u788E\u7247\u8207\u9078\u4FEE\u5FBD\u8A18\u5DF2\u4FDD\u5B58\uFF1B\u672C\u6B21\u4E0D\u5BEB\u5165\u52DD\u5229\u6210\u7E3E\u3002</p>`,[{label:"\u91CD\u65B0\u9060\u5F81",primary:!0,action:()=>Ci(!1)},{label:"\u6539\u70BA\u81EA\u7531\u63A2\u7D22",action:()=>{ue.setExploration(),Jt(),ai(),oi()}},{label:"\u8A2D\u5B9A\u8207\u5B58\u6A94",action:ro},{label:"\u8FD4\u56DE\u6E96\u5099\u756B\u9762",action:so}],"\u9060\u5F81\u672A\u5B8C\u6210 / \u5B89\u5168\u64A4\u56DE")}function Im(i=!1){let e=ue.state,t=e.rating;Rn.setEnabled(!1),i||Fe.setPaused(!0),i&&(Fe.setPaused(!1),Fe.play("finish"),Ii=setTimeout(()=>Fe.setPaused(!0),1800)),ri.state("paused"),Yn("result",Z.ending.title,`<p>${rn(Z.ending.text)}</p><div class="stats-grid"><div><strong>${t.speed}</strong><small>\u901F\u5EA6 \xB7 ${Pr(e.elapsed)}</small></div><div><strong>${t.stability}</strong><small>\u5E73\u7A69 \xB7 ${e.stalls} \u6B21\u5931\u901F</small></div><div><strong>${t.exploration}</strong><small>\u63A2\u7D22 \xB7 ${e.relics.length}/${Z.relics.length}</small></div></div><p>\u9078\u4FEE\u6E2C\u98A8 ${e.challenges.length}/${Z.challenges.length} \xB7 \u672C\u5C40\u822A\u8DE1 ${Math.round(e.distance)}m \xB7 \u7A2E\u5B50 ${e.seed}<br>\u6A21\u7D44\uFF1A${Nn.find(n=>n.id===e.module).name} \xB7 ${t.assisted?"\u98A8\u7DDA\u8F14\u52A9\u5DF2\u4F7F\u7528\uFF0C\u6210\u7E3E\u7368\u7ACB\u6A19\u793A":"\u672A\u4F7F\u7528\u98A8\u7DDA\u8F14\u52A9"}</p><p class="modal-note">\u4E0B\u4E00\u8D9F\u76EE\u6A19\uFF1A${rn(t.next)}</p>`,[{label:"\u518D\u98DB\u4E00\u8D9F",primary:!0,action:()=>Ci(!1)},{label:"\u7E7C\u7E8C\u63A2\u7D22",action:Wu},{label:"\u63DB\u6A21\u7D44\u8207\u98A8\u6CC1",action:so},{label:"\u8B80\u6587\u660E\u788E\u7247",action:Cm}],wm())}function Hp(){Ot.camera=Ot.camera==="overhead"?"follow":"overhead",Ns(),Jt(),ue.status==="running"&&Se("#world").focus(),qt(Ot.camera==="overhead"?"\u4FEF\u77B0\u6A21\u5F0F \xB7 V \u8FD4\u56DE\u8FFD\u96A8":"\u8FFD\u96A8\u6A21\u5F0F \xB7 C \u56DE\u6B63\u93E1\u982D")}function rS(){ue.state.trackedHint||ue.state.surveyHint?.mainTransit||ue.state.activeChallenge||ue.state.activeCampaignCircuit!=null||(ue.setRouteStyle(ue.routeStyle==="safe"?"shortcut":"safe"),Jt(),oi(),ue.status==="running"&&Se("#world").focus(),qt(Z.routes.find(i=>i.id===ue.state.objective.routeId)?.description||"\u822A\u7DDA\u5DF2\u5207\u63DB"))}function oi(){let i=ue.state,e=i.player,t=i.objective,n=LM.get(t.routeId),s=gm.get(i.activeChallenge),r=i.challengeHint||i.trackedHint||i.surveyHint,a=r||t,o=Math.round(wt(e.x-a.x,e.z-a.z)),l=Vu,c=l?"\u5C55\u5E06\u9375":"Space",h=l?"\u6E1B\u901F\u9375":"Shift",u=l?"\u4E92\u52D5\u9375":"E";dt&&(et.hint!==r||et.distance!==o||et.touch!==l||et.grounded!==e.grounded||et.checkpoint!==i.checkpoint||et.activated!==i.activated.length)&&(at("#objective",`${r?.campaign?`\u7B2C ${i.activeCampaignCircuit+1} \u822A\u5340 / \u6E2C\u98A8 ${r.stage}/3 \xB7 `:i.challengeHint||i.trackedHint?`\u6E2C\u98A8 ${r.stage}/${r.stageTotal} \xB7 `:i.activated.length<3?`${i.activated.length+1}/3 \xB7 `:"\u8FD4\u822A \xB7 "}${r?.stageName||r?.name||t.name}  ${o}m`),at("#objective-sub",i.nearby?.canInteract?`\u5B89\u5168\u843D\u5730 \xB7 \u6309 ${u} ${i.activeChallenge||i.activeCampaignCircuit!=null?"\u4EA4\u4ED8\u672C\u968E\u6BB5":"\u555F\u52D5\u822A\u6A19"}`:e.grounded?`${c} \u8D77\u822A \xB7 ${i.surveyHint?"\u4F9D\u5E8F\u5B8C\u6210\u89C0\u6E2C\u74B0":"\u5730\u5716\u53EF\u5207\u63DB\u822A\u7DDA"}`:r?.landing?`\u62B5\u5CF6\u4E0A\u7A7A\u6309\u4F4F ${h} \u4E0B\u964D`:r?PM(r)||"\u7A7F\u904E\u524D\u65B9\u89C0\u6E2C\u74B0\uFF0C\u8A18\u9304\u98A8\u6CC1":`\u62B5\u5CF6\u4E0A\u7A7A\u6309\u4F4F ${h} \u4E0B\u964D`)),et.checkpoint!==i.checkpoint&&at("#region",Yt(i.checkpoint).region+" / "+Yt(i.checkpoint).name),at("#flight-mode",e.grounded?"\u5B89\u5168\u5730\u9762":e.braking?"\u6536\u5E06\u4E0B\u964D":e.gliding?"\u4E58\u98A8\u6ED1\u7FD4":`\u81EA\u7531\u843D\u9AD4 \xB7 ${c} \u5C55\u5E06`),Ar("#altitude",Math.round(e.y),""," m \u9AD8\u5EA6"),Ar("#speed",Math.round(wt(e.vx,e.vz)),""," m/s");let f=Math.floor(i.elapsed);et.seconds!==f&&(at("#clock",Pr(f)),et.seconds=f),at("#flight-tip",l?"\u5DE6\u6416\u687F\u79FB\u52D5 \xB7 \u5C55\u5E06\u5207\u63DB \xB7 \u6309\u4F4F\u6E1B\u901F\u4E0B\u964D":"Space \u8D77\u8DF3\uFF0F\u5C55\u5E06\u3000\xB7\u3000Shift \u6536\u5E06\u6E1B\u901F\u3000\xB7\u3000E \u4E92\u52D5");let d=Math.round(e.energy);Ou.get("#energy-value")!==d&&(Ar("#energy-value",d,"","%"),Se("#energy-bar").style.width=d+"%"),Se(".energy-panel").classList.toggle("low",e.energy<22),at("#wind-label",i.hazard==="thunder"?"\u26A1 \u96F7\u96F2 \xB7 \u5411\u5916\u7E5E\u884C":i.hazard==="fog"?"\u224B \u96F2\u9727 \xB7 \u770B\u822A\u6A19":i.wind.includes("thermal")?"\u2191 \u71B1\u6D41\u62AC\u5347":i.wind.includes("tailwind")?"\u2197 \u9806\u98A8\u88DC\u80FD":i.wind.includes("crosswind")?"\u2194 \u5074\u98A8\u4FEE\u6B63":"\u98A8\u5E36\u5916 \xB7 \u6301\u7E8C\u8017\u80FD");let p=Math.max(0,kr-i.activeSeconds),y=i.mode==="exploration"?-1:Math.floor(p);et.weatherSeconds!==y&&(at("#weather-clock",i.mode==="exploration"?"\u81EA\u7531\u63A2\u7D22 \xB7 \u4E0D\u9650\u6642":`\u5929\u5019 ${Pr(p)}`),et.weatherSeconds=y),Se("#weather-clock").classList.toggle("weather-warning",i.mode==="expedition"&&p<=300);let g=p<=60?2:p<=300?1:0;i.status==="running"&&i.mode==="expedition"&&g>zp&&qt(g===2?"\u5929\u5019\u7A97\u53E3\u5269 1 \u5206\u9418\uFF1A\u8ACB\u76E1\u5FEB\u8FD4\u822A\u3002":"\u5929\u5019\u7A97\u53E3\u5269 5 \u5206\u9418\uFF1A\u53EF\u5728\u8A2D\u5B9A\u8F49\u70BA\u81EA\u7531\u63A2\u7D22\u3002"),zp=g,Ar("#station-count",i.activated.length,"\u89C0\u6E2C\u53F0 "," / 3"),Ar("#relic-count",i.relics.length,"\u788E\u7247 "," / 12"),Ar("#challenge-count",i.challenges.length,"\u9078\u4FEE "," / 6"),at("#route-label",i.activeCampaignCircuit!=null?"\u5FC5\u4FEE\u5DE1\u6E2C\u98A8\u5ECA":i.activeChallenge?"\u6E2C\u98A8\u9060\u5F81\u822A\u9053":i.trackedHint||i.surveyHint?.mainTransit?"\u5B89\u5168\u63A5\u99C1\u98A8\u9053":i.routeStyle==="safe"?"\u5B89\u5168\u98A8\u9053":"\u7A7F\u96F2\u6377\u5F91"),Se("#route-toggle").disabled=!!i.trackedHint||!!i.surveyHint?.mainTransit||!!i.activeChallenge||i.activeCampaignCircuit!=null,at("#route-toggle",i.activeChallenge?"\u8DDF\u96A8\u672C\u6BB5\u822A\u9580":i.trackedHint||i.surveyHint?.mainTransit?"\u63A5\u99C1\u4F7F\u7528\u5B89\u5168\u98A8\u9053":i.routeStyle==="safe"?"\u5207\u63DB\uFF1A\u6280\u5DE7\u6377\u5F91":"\u5207\u63DB\uFF1A\u5B89\u5168\u98A8\u9053"),$t("#interact",!!i.nearby?.canInteract&&i.status==="running"),at("#interact",i.activeChallenge||i.activeCampaignCircuit!=null?`${l?"":"E \xB7 "}\u4EA4\u4ED8\u672C\u968E\u6BB5`:i.activated.length===3?`${l?"":"E \xB7 "}\u8FD4\u56DE\u71DF\u5730\u7D50\u7B97`:`${l?"":"E \xB7 "}\u555F\u52D5\u89C0\u6E2C\u53F0`);let m=i.surveyHint?.mainTransit?i.mainTransit:t.routeId;if(Bp!==m&&(ut.setRoute(i.surveyHint?.mainTransit?{waypoints:i.mainTransit,style:"safe"}:n),Bp=m),$t("#course",!!r),$t("#leave-course",!!i.activeChallenge||!!i.trackedHint),$t("#guide",!Dr&&!r),r){let x=r,v=s?.kind,_=i.activeChallenge?v==="crosswind"||v==="stability":i.activated.length===1;at("#course-kicker",x.mainTransit?"\u4E3B\u7DDA\u5B89\u5168\u63A5\u99C1 \xB7 \u89C0\u6E2C\u9032\u5EA6\u4FDD\u7559":x.campaign?"\u5FC5\u4FEE\u5DE1\u6E2C \xB7 \u6BCF\u6BB5\u843D\u5CF6\u4EA4\u4ED8":i.activeChallenge||i.trackedHint?"\u9078\u64C7\u6027\u6E2C\u98A8\u9060\u5F81":"\u4E3B\u7DDA\u89C0\u6E2C \xB7 \u4E0D\u9700\u505C\u7559\u7B49\u5F85"),et.hint!==x&&at("#course-title",x.mainTransit?`\u5B89\u5168\u63A5\u99C1 ${x.step}/${x.total}`:x.transit?`\u5B89\u5168\u63A5\u99C1 ${x.transitStep}/${x.transitTotal}`:`${r?.campaign?`\u7B2C ${i.activeCampaignCircuit+1} \u822A\u5340 / \u6E2C\u98A8 ${r.stage}/3 \xB7 `:x.campaign||i.challengeHint||i.trackedHint?`${x.stageName} \xB7 `:"\u822A\u7DDA\u89C0\u6E2C \xB7 "}${x.entry?"\u524D\u5F80\u5165\u53E3":`${x.step}/${x.total}`}`);let E=e.y<x.y-x.radius?-1:e.y>x.y+x.radius?1:0,A=Math.round(i.cargoStability);(et.hint!==x||et.touch!==l||et.grounded!==e.grounded||et.detailBand!==E||et.cargo!==A)&&at("#course-detail",`${e.grounded&&!x.landing?`${c} \u5C55\u5E06\u8D77\u822A\uFF0C${l?"\u5DE6\u6416\u687F":"WASD"} \u5C0D\u6E96\u91D1\u74B0\u3002`:""}${x.transit?`\u6CBF\u98A8\u6A19\u524D\u9032\uFF0C\u76EE\u6A19\u9AD8\u5EA6 ${Math.round(x.y)}m\u3002\u62B5\u5CF6\u5F8C\u9032\u91D1\u74B0\u3002`:x.entry?x.instruction:x.landing?`\u843D\u5230\u5CF6\u4E2D\u592E\uFF0C\u6309 ${u} \u4EA4\u4ED8\uFF1B\u5DF2\u5B8C\u6210\u968E\u6BB5\u4FDD\u7559\u3002`:`\u76EE\u6A19\u9AD8\u5EA6 ${Math.round(x.y)}m\uFF1B${e.y<x.y-x.radius?"\u4FDD\u6301\u5C55\u5E06\uFF0C\u6CBF\u9752\u8272\u98A8\u5E36\u62AC\u5347\u3002":e.y>x.y+x.radius?`\u6309\u4F4F ${h} \u964D\u4F4E\u9AD8\u5EA6\u3002`:"\u9AD8\u5EA6\u5DF2\u5C0D\u6E96\uFF0C\u7A7F\u904E\u91D1\u74B0\u4E2D\u592E\u3002"}`}${_&&!x.entry&&!x.transit?` \u5100\u5668\u7A69\u5B9A ${Math.round(i.cargoStability)}%\u3002`:""}`);let C=wt(e.vx,e.vz);if(et.conditionHint!==x){let b=Se("#gate-conditions");b.replaceChildren(),et.conditionNodes.length=0,et.conditionStates.fill(-1);let S=(I,N)=>{let H=document.createElement("span");b.append(H),et.conditionNodes.push({kind:I,label:N,el:H})};x.landing||S(0,""),x.minSpeed&&S(1,`\u901F\u5EA6 \u2265${x.minSpeed}m/s`),x.maxSpeed&&S(2,`\u901F\u5EA6 \u2264${x.maxSpeed}m/s`),x.minEnergy&&S(3,`\u80FD\u91CF \u2265${x.minEnergy}%`),x.maxVerticalSpeed&&S(4,`\u5347\u964D \u2264${x.maxVerticalSpeed}m/s`),x.heading&&S(5,"\u9806\u7BAD\u982D\u5165\u74B0"),et.conditionHint=x,et.altitude=NaN}let P=Math.round(e.y);for(let b=0;b<et.conditionNodes.length;b++){let S=et.conditionNodes[b],I=S.kind,N=I===0?Math.abs(e.y-x.y)<(x.radius||15):I===1?C>=x.minSpeed:I===2?C<=x.maxSpeed:I===3?e.energy>=x.minEnergy:I===4?Math.abs(e.vy)<=x.maxVerticalSpeed:(e.vx*x.heading.x+e.vz*x.heading.z)/Math.max(.001,C*wt(x.heading.x,x.heading.z))>=(x.heading.minDot??.5);(et.conditionStates[b]!==Number(N)||I===0&&et.altitude!==P)&&(S.el.className=N?"met":"unmet",S.el.textContent=(N?"\u2713 ":"\u25CB ")+(I===0?`\u9AD8\u5EA6 ${P} / ${Math.round(x.y)}m`:S.label),et.conditionStates[b]=Number(N))}et.altitude=P,et.detailBand=E,et.cargo=A}if(!Dr&&!r){let x,v,_,E=Yt(t.islandId);e.grounded&&i.checkpoint===t.islandId?(x="03 \xB7 \u555F\u52D5\u822A\u6A19",v=i.activated.length===3?`\u56DE\u71DF\u5730\u4E2D\u592E\u6309 ${u}`:`\u9760\u8FD1\u89C0\u6E2C\u53F0\u6309 ${u}`,_="\u5B89\u5168\u843D\u5730\u5DF2\u4FDD\u5B58\u3002\u8D70\u5411\u5CF6\u4E2D\u592E\u7684\u91D1\u8272\u822A\u6A19\u5B8C\u6210\u9019\u6BB5\u822A\u7A0B\u3002"):!e.grounded&&!e.gliding?(x="\u98DB\u884C\u63D0\u793A \xB7 \u6536\u5E06\u4E2D",v=`\u6309 ${c} \u91CD\u65B0\u5C55\u5E06`,_=`\u76EE\u524D\u5728\u81EA\u7531\u843D\u9AD4\u3002${c} \u662F\u5207\u63DB\uFF0C\u4E0D\u9700\u8981\u4E00\u76F4\u6309\u4F4F\uFF1B\u5C55\u5E06\u5F8C\u98A8\u5E36\u624D\u6703\u62AC\u5347\u4F60\u3002`):!e.grounded&&o<75&&e.y<E.y+3?(x="\u98DB\u884C\u63D0\u793A \xB7 \u9AD8\u5EA6\u4E0D\u8DB3",v="\u5148\u62AC\u5347\uFF0C\u518D\u964D\u843D",_=`\u4FDD\u6301\u5C55\u5E06\uFF0C\u6CBF\u5CF6\u908A\u87BA\u65CB\u71B1\u6D41\u4E0A\u5347\u3002\u5148\u653E\u958B ${h}\uFF1B\u9AD8\u904E\u5CF6\u9762\u5F8C\u518D\u79FB\u5411\u4E2D\u592E\u3002`):!e.grounded&&o<E.radius-4&&e.y>=E.y+3?(x="02 \xB7 \u5B89\u5168\u843D\u5CF6",v=`\u73FE\u5728\u6309\u4F4F ${h} \u4E0B\u964D`,_=`\u4F60\u5DF2\u5728\u5CF6\u9762\u4E0A\u65B9\u3002\u6301\u7E8C\u4FEE\u6B63\u65B9\u5411\uFF0C\u843D\u5730\u5F8C\u653E\u958B ${h}\uFF0C\u8D70\u5230\u89C0\u6E2C\u53F0\u6309 ${u}\u3002`):i.activated.length?(x="03 \xB7 \u63A5\u7E8C\u822A\u7A0B",v=t.name,_=n.description):e.grounded&&i.checkpoint==="island-camp"?(x="01 \xB7 \u8B93\u98A8\u63A5\u4F4F\u4F60",v=`\u6309 ${c} \u8D77\u8DF3\u5C55\u5E06`,_=`${l?"\u5DE6\u6416\u687F":"WASD"} \u671D\u524D\u65B9\u91D1\u8272\u822A\u6A19\u79FB\u52D5\uFF0C\u6CBF\u822A\u7DDA\u5716\u7684\u5B89\u5168\u98A8\u9053\u524D\u9032\u3002`):o<75?(x="02 \xB7 \u5C0D\u6E96\u5CF6\u9762",v="\u98DB\u5230\u5CF6\u9762\u4E0A\u65B9\u518D\u6E1B\u901F",_="\u4FDD\u6301\u5C55\u5E06\uFF0C\u671D\u91D1\u8272\u76F4\u67F1\u4FEE\u6B63\u65B9\u5411\u3002\u5230\u9054\u5CF6\u9762\u4E0A\u65B9\u5F8C\uFF0C\u63D0\u793A\u6703\u544A\u8A34\u4F60\u4F55\u6642\u964D\u843D\u3002"):(x="02 \xB7 \u6CBF\u98A8\u5E36\u524D\u9032",v="\u9806\u98A8\u88DC\u80FD\uFF0C\u71B1\u6D41\u62AC\u5347",_=`\u6CBF\u5730\u5716\u865B\u7DDA\u5230\u9054\u8606\u5149\u5EAD\u3002\u7A7A\u4E2D\u4E0D\u7528\u6301\u7E8C\u6309 ${c}\uFF1B\u653E\u958B\u65B9\u5411\u4ECD\u6703\u6ED1\u7FD4\u3002`),at("#guide-step",x),at("#guide-text",v),at("#guide-detail",_)}et.hint=r,et.distance=o,et.touch=l,et.grounded=e.grounded,et.checkpoint=i.checkpoint,et.activated=i.activated.length,fS(i,t,n,r,s),gS(),yS()}var Fs,Ja=[],Nr=new Int32Array(Z.islands.length*2),Vp=new Int32Array(2);function aS(i){Fs=document.createElement("canvas"),Fs.width=i.width,Fs.height=40;let e=Fs.getContext("2d");e.fillStyle="#adccbf",e.font="14px Segoe UI",e.textAlign="center",e.fillText("N \u2191",i.width-24,22),Vp[0]=i.width,Vp[1]=i.height;for(let t=0;t<Z.islands.length;t++){let n=Z.islands[t],s=i.width*.3+n.x*Kt,r=i.height*.6+n.z*Kt+6,a=Math.floor(s)-100,o=Math.floor(r)-30,l=document.createElement("canvas");l.width=200,l.height=40;let c=l.getContext("2d");c.fillStyle="#f0e5ba",c.font="17px Segoe UI",c.textAlign="center",c.fillText(DM[t],s-a,r-o),Ja[t]=l,Nr[t*2]=a,Nr[t*2+1]=o}}var mt=new Float64Array(24),Dc=new Uint32Array(mt.buffer),Gp=new Uint32Array(Dc.length);var Wp=!1;var Xt=new Float64Array(8),Xp,qp,$p=0,Yp=0;function oS(i,e,t){let n=$p!==i.width||Yp!==i.height;(n||Xp!==t||Xt[4]!==(t?.x??1/0)||Xt[5]!==(t?.z??1/0))&&(Xp=t,Xt[4]=t?.x??1/0,Xt[5]=t?.z??1/0,t&&(Xt[0]=i.width*.3+t.x*Kt,Xt[1]=i.height*.6+t.z*Kt)),(n||qp!==e||Xt[6]!==(e?.x??1/0)||Xt[7]!==(e?.z??1/0))&&(qp=e,Xt[6]=e?.x??1/0,Xt[7]=e?.z??1/0,e&&(Xt[2]=i.width*.3+e.x*Kt,Xt[3]=i.height*.6+e.z*Kt)),$p=i.width,Yp=i.height}var Pc=new Int32Array(2),Bc=new Uint32Array(5),Ds=[],Os=[],Rr=[],Us=new Int32Array(Z.relics.length*2),Fc=null,Zp=null,un=null,Jp=new Map,lS={},sn=new Float64Array(8),Kp=!1,jp,Qp,em,tm,Oc;function cS(i,e,t,n,s,r,a,o){let l=n?e.surveyHint?.mainTransit?e.mainTransitIndex:e.transitIndex:0,c=r?.x??1/0,h=r?.z??1/0,u=a?.x??1/0,f=a?.z??1/0;if(Kp&&jp===s&&Qp===o&&em===t&&tm===a&&sn[0]===i.width&&sn[1]===i.height&&sn[2]===l&&sn[3]===c&&sn[4]===h&&sn[5]===(n?1:0)&&sn[6]===u&&sn[7]===f){n&&Oc&&(Fc=Pm(i,e,Oc));return}hS(i,e,t,n,s,r,a,o),jp=s,Qp=o,em=t,tm=a,sn[0]=i.width,sn[1]=i.height,sn[2]=l,sn[3]=c,sn[4]=h,sn[5]=n?1:0,sn[6]=u,sn[7]=f,Kp=!0}function hS(i,e,t,n,s,r,a,o){let l=i.width*65536+i.height;if(Pc[0]!==i.width||Pc[1]!==i.height)if(Pc[0]=i.width,Pc[1]=i.height,un=Jp.get(l),un){Ds=un.grid,Os=un.islands,Rr=un.relics,Us=un.relicCoords;for(let c=0;c<Ja.length;c++)Ja[c]=un.sprites[c];Nr.set(un.spriteCoords),Fs=un.north}else{Ds=[],Os=[],Rr=[],Us=new Int32Array(Z.relics.length*2);for(let c=20;c<i.width;c+=40){let h=new Path2D;h.moveTo(c,0),h.lineTo(c,i.height),Ds.push(h)}for(let c=0;c<i.height;c+=40){let h=new Path2D;h.moveTo(0,c),h.lineTo(i.width,c),Ds.push(h)}for(let c=0;c<Z.islands.length;c++){let h=Z.islands[c],u=new Path2D;u.arc(i.width*.3+h.x*Kt,i.height*.6+h.z*Kt,Math.max(5,h.radius*Kt*.7),0,Math.PI*2),Os[c]=u}for(let c=0;c<Z.relics.length;c++){let h=Z.relics[c],u=i.width*.3+h.x*Kt-2,f=i.height*.6+h.z*Kt-2,d=Math.floor(u)-2,p=Math.floor(f)-2,y=document.createElement("canvas");y.width=8,y.height=8;let g=y.getContext("2d");g.fillStyle="#eac277",g.fillRect(u-d,f-p,4,4),Rr[c]=y,Us[c*2]=d,Us[c*2+1]=p}aS(i),un={grid:Ds,islands:Os,relics:Rr,relicCoords:Us,sprites:Ja.slice(),spriteCoords:Nr.slice(),north:Fs,routes:new WeakMap,targets:new WeakMap},Jp.set(l,un),Bc[0]++}if(Fc=null,Oc=null,s){let c=un.routes.get(s);c||(c=new WeakMap,un.routes.set(s,c));let h=o||t||lS,u=c.get(h);u||(u=[],c.set(h,u));let f=n?e.surveyHint?.mainTransit?e.mainTransitIndex:e.transitIndex:0,d=r?.x??1/0,p=r?.z??1/0,y;for(let g=0;g<u.length;g++){let m=u[g].slots;if(m[0]===f&&m[1]===d&&m[2]===p&&m[3]===(n?1:0)){y=u[g];break}}y||(y=uS(i,s,f,t,n,r),u.push(y)),Oc=y,Fc=n?Pm(i,e,y):y.path}if(Zp=null,a){let c=un.targets.get(a);c||(c=[],un.targets.set(a,c));let h;for(let u=0;u<c.length;u++)if(c[u].slots[0]===a.x&&c[u].slots[1]===a.z){h=c[u];break}h||(h=dS(i,a),c.push(h)),Zp=h.path}}function uS(i,e,t,n,s,r){let a=new Float64Array((e.length-t+(n?1:0))*2),o=0,l=new Path2D;for(let c=t;c<e.length;c++){let h=e[c],u=i.width*.3+h.x*Kt,f=i.height*.6+h.z*Kt;a[o++]=u,a[o++]=f,c===0&&!s?l.moveTo(u,f):l.lineTo(u,f)}if(n){let c=Xt[2],h=Xt[3];a[o++]=c,a[o++]=h,l.lineTo(c,h)}return Bc[1]++,{slots:new Float64Array([t,r?.x??1/0,r?.z??1/0,s?1:0]),coords:a,path:l}}function Pm(i,e,t){let n=new Path2D;n.moveTo(i.width*.3+ue.playerMirror[0]*Kt,i.height*.6+ue.playerMirror[1]*Kt);for(let s=0;s<t.coords.length;s+=2)n.lineTo(t.coords[s],t.coords[s+1]);return Bc[3]++,n}function dS(i,e){let t=new Path2D;return t.arc(Xt[0],Xt[1],6,0,Math.PI*2),Bc[2]++,{slots:new Float64Array([e.x,e.z]),path:t}}var qi,Fr,io,Or,Ka,ja,nm,im,sm,rm,am,om,lm,cm,hm,si=new Int32Array([-1,-1,0,0]);function fS(i,e,t,n,s){let r=i.activeCampaignCircuit,a=r==null?-1:i.campaignCircuitStages[r],o=s?i.courseStages[s.id]||0:-1;(nm!==s||im!==r||sm!==a||rm!==o)&&(qi=ue.campaignStage()||ue.courseStage(s),nm=s,im=r,sm=a,rm=o);let l=gm.get(i.trackedHint?.id),c=l?i.courseStages[l.id]||0:-1;(Fr!==l||am!==c)&&(Fr=l,am=c,Ka=l?ue.courseEntry(l):null);let h=i.surveyHint?.mainTransit?i.mainTransit:l?i.transitWaypoints:null;if((io!==h||om!==t||Or!==(qi?qi.waypoints:h||t?.waypoints))&&(io=h,om=t,Or=qi?qi.waypoints:h||t?.waypoints),ja!==n&&(ja=n),cm!==i.activated||si[0]!==i.activated.length){cm=i.activated,si[0]=i.activated.length,si[2]=0;for(let u=0;u<Z.islands.length;u++)i.activated.includes(Z.islands[u].id)&&(si[2]|=1<<u)}if(hm!==i.relics||si[1]!==i.relics.length){hm=i.relics,si[1]=i.relics.length,si[3]=0;for(let u=0;u<Z.relics.length;u++)i.relics.includes(Z.relics[u].id)&&(si[3]|=1<<u)}if(lm!==e){lm=e,mt[15]=0;for(let u=0;u<Z.islands.length;u++)Z.islands[u].id===e.islandId&&(mt[15]=u+1)}mt[0]=eo.width,mt[1]=eo.height,mt[2]=ue.playerMirror[0],mt[3]=ue.playerMirror[1],mt[4]=ue.playerMirror[2],mt[5]=si[2],mt[6]=si[3],mt[7]=n?.x??1/0,mt[8]=n?.z??1/0,mt[9]=i.mainTransitIndex,mt[10]=i.transitIndex,mt[17]=i.routeStyle==="safe"?1:0,mt[18]=i.surveyHint?.mainTransit?1:0,mt[19]=Ka?.x??1/0,mt[20]=Ka?.z??1/0,mt[21]=n?1:0}var um,dm,fm,pm;function pS(){let i=!Wp||um!==qi||dm!==Fr||fm!==io||pm!==Or;for(let e=0;e<Dc.length;e++)Dc[e]!==Gp[e]&&(i=!0);return i&&(Gp.set(Dc),um=qi,dm=Fr,fm=io,pm=Or,Wp=!0),i}var Pt=new Float64Array(12),Ut=new Int32Array(12),BE=new Float64Array(6),Nu=new Int32Array(Z.islands.length*2),Fu=new Int32Array(Z.relics.length*2),zu=!1,Lm=new Array(Z.islands.length),Dm=new Array(Z.islands.length),Um=new Int32Array(Z.islands.length),Nm=new Int32Array(Z.islands.length),Fm=new Int32Array(Z.islands.length),Om=new Int32Array(Z.relics.length),Bm=new Int32Array(Z.relics.length),zm=new Int32Array(Z.relics.length),km;var Xi,$e;function mS(){Xi||(Xi=document.createElement("canvas"),$e=Xi.getContext("2d",{alpha:!0})),(Xi.width!==Ut[0]||Xi.height!==Ut[1])&&(Xi.width=Ut[0],Xi.height=Ut[1]),$e.clearRect(0,0,Ut[0],Ut[1]),$e.strokeStyle="#bfd3bd14",$e.lineWidth=1;for(let i=0;i<Ds.length;i++)$e.stroke(Ds[i]);Ut[8]&&($e.strokeStyle=km,$e.lineWidth=2,$e.setLineDash(UM),$e.stroke(Fc),$e.setLineDash(NM));for(let i=0;i<Os.length;i++)$e.fillStyle=Lm[i],$e.fill(Os[i]),$e.strokeStyle=Dm[i],$e.lineWidth=Um[i],$e.stroke(Os[i]),$e.fillStyle="#f0e5ba",$e.font="17px Segoe UI",$e.textAlign="center",$e.drawImage(Ja[i],Nm[i],Fm[i]);for(let i=0;i<Rr.length;i++)zm[i]||($e.fillStyle="#eac277",$e.drawImage(Rr[i],Om[i],Bm[i]));Ut[10]&&($e.strokeStyle="#ffe6a7",$e.lineWidth=2,$e.beginPath(),$e.arc(Xt[0],Xt[1],6,0,Math.PI*2),$e.stroke()),$e.save(),$e.translate(Pt[2],Pt[3]),$e.rotate(Pt[4]),$e.beginPath(),$e.moveTo(0,-9),$e.lineTo(6,7),$e.lineTo(0,3),$e.lineTo(-6,7),$e.closePath(),$e.fillStyle="#fff9dc",$e.strokeStyle="#24565a",$e.lineWidth=2,$e.fill(),$e.stroke(),$e.restore(),$e.drawImage(Fs,0,0)}function gS(){if(!pS())return;let i=eo,e=ue.state;oS(i,Ka,ja),cS(i,e,Fr,io,Or,Ka,ja,qi),Pt[0]=mt[0],Pt[1]=mt[1],Pt[2]=mt[0]*.3+ue.playerMirror[0]*Kt,Pt[3]=mt[1]*.6+ue.playerMirror[1]*Kt,Pt[4]=ue.playerMirror[2],Pt[5]=mt[5],Pt[6]=mt[6],Pt[7]=mt[15],Pt[8]=Or?1:0,Pt[9]=Fr||mt[17]===1?1:0,Pt[10]=ja?1:0,Ut[0]=Pt[0],Ut[1]=Pt[1],Ut[5]=Pt[5],Ut[6]=Pt[6],Ut[7]=Pt[7],Ut[8]=Pt[8],Ut[9]=Pt[9],Ut[10]=Pt[10];for(let t=0;t<Nr.length;t++)Nu[t]=Nr[t]|0;for(let t=0;t<Us.length;t++)Fu[t]=Us[t]|0;km=Ut[9]?"#bcdfd0":"#e6c17e";for(let t=0;t<Z.islands.length;t++)Lm[t]=Ut[5]&1<<t?"#cdb97855":"#6e97836b",Dm[t]=t+1===Ut[7]?"#ffdc8e":"#b3cdb061",Um[t]=t+1===Ut[7]?2:1,Nm[t]=Nu[t*2],Fm[t]=Nu[t*2+1];for(let t=0;t<Z.relics.length;t++)zm[t]=Ut[6]&1<<t,Om[t]=Fu[t*2],Bm[t]=Fu[t*2+1];mS(),zu=!0}function yS(){zu&&(zu=!1,xS())}function xS(){let i=st.globalCompositeOperation;st.globalCompositeOperation="copy",st.drawImage(Xi,0,0),st.globalCompositeOperation=i}function Qa(){let i=ue.drainEvents();for(let e=0;e<i.length;e++){let t=i[e];t.type==="save"&&Jt();let n=t.emittedAt||performance.now();t.type==="glide"&&((!t.requestId||t.requestId!==vm)&&Fe.play("glide"),bt.applied=t.requestId,bt.consumed=performance.now(),Nc===t.requestId&&(Nc=0,at("#sail-feedback",t.open?"\u5DF2\u5C55\u5E06":"\u5DF2\u6536\u5E06"),Se("#touch-glide").removeAttribute("data-queued"))),t.type==="wind"&&Fe.play("tailwind"),t.type==="land"&&(Fe.play("land"),qt(`${t.precise?"\u7CBE\u6E96\u843D\u5730":"\u5DF2\u5B89\u5168\u843D\u5CF6"} \xB7 ${t.name} \xB7 checkpoint \u5DF2\u4FDD\u5B58`)),t.type==="stall"&&(Fe.play("stall"),qt(t.message)),["hint","edge","assist-offer","low-energy"].includes(t.type)&&(qt(t.message),t.type==="low-energy"&&Fe.play("energy")),t.type==="relic"&&(Fe.play("unlock"),qt(`\u6587\u660E\u788E\u7247 \xB7 ${t.name}\uFF5C${t.text}`)),t.type==="challenge"&&(Fe.play("unlock"),qt(`\u6E2C\u98A8\u6311\u6230\u5B8C\u6210 \xB7 ${t.name} \xB7 \u5168\u90E8\u968E\u6BB5\u5DF2\u4FDD\u5B58`)),t.type==="challenge-start"&&(Fe.play("ui"),qt(t.message)),t.type==="challenge-gate"&&(Fe.play("relic"),t.message&&qt(t.message)),t.type==="survey"&&(Fe.play("relic"),qt(t.message)),t.type==="challenge-stage"&&(Fe.play("unlock"),qt(t.message)),t.type==="challenge-reset"&&t.reason==="cancel"&&qt(t.message),t.type==="station"&&(Fe.play("unlock"),sS(t.dialogue)),t.type==="campaign-stage"&&(Fe.play("unlock"),qt(t.message)),t.type==="failed"&&(Jt(),oi(),Rm(!0)),t.type==="complete"&&(Jt(),Im(!0)),["glide","survey","land","stall","station","complete","failed"].includes(t.type)&&(bt.eventCount++,bt.maxEventAcknowledgementMs=Math.max(bt.maxEventAcknowledgementMs,performance.now()-n))}}function ku(i){let e=i-to,t=Math.min(e/1e3,.15);if(to=i,Ir){Uc=requestAnimationFrame(ku);return}document.hidden||ut.sampleFrame(e);let n=performance.now();if(ue.status==="running"){$i+=t;let l=0;for(;$i>=1/60&&l++<9;){let c=Rn.read(ut.yaw),h=performance.now();ue.step(c,1/60),_m++,c.glide&&(bt.maxConsumptionProcessingMs=Math.max(bt.maxConsumptionProcessingMs,performance.now()-h)),$i-=1/60}Qa()}let s=performance.now()-n;ut.update(ue.state,Math.min(t,.05),i/1e3,ue.state.objective),bt.applied!==bt.submittedId&&(bt.submittedId=bt.applied,bt.submitted=performance.now());let r=performance.now();Ic.speed=wt(ue.player.vx,ue.player.vz),Ic.energy=ue.player.energy,Ic.wind=ue.state.wind.length>0,Fe.update(Ic);let a=performance.now()-r,o=performance.now();if(Du+=t,Du>.1&&(oi(),Du=0),dt&&ue.status==="running"){let l=performance.now()-o;Ls[0]=s,Ls[1]=ut.phase.sceneUpdateMs,Ls[2]=ut.phase.renderCpuMs,Ls[3]=l,Ls[4]=e,Ls[5]=s+ut.phase.sceneUpdateMs+a+l,xm.push(Ls),Mm++,Sm+=t,Lc[Uu]=e,Uu=(Uu+1)%Lc.length,Za=Math.min(Za+1,Lc.length),t>.0333&&bm++}Uc=requestAnimationFrame(ku)}async function _S(){eo=Se("#map"),st=eo.getContext("2d"),FM=st.clearRect.bind(st),OM=st.stroke.bind(st),BM=st.setLineDash.bind(st),zM=st.fill.bind(st),kM=st.drawImage.bind(st),HM=st.save.bind(st),VM=st.setTransform.bind(st),GM=st.beginPath.bind(st),WM=st.moveTo.bind(st),XM=st.lineTo.bind(st),qM=st.closePath.bind(st),$M=st.restore.bind(st),YM=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"strokeStyle").set.bind(st),ZM=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"lineWidth").set.bind(st),JM=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"fillStyle").set.bind(st),KM=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font").set.bind(st),jM=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"textAlign").set.bind(st),gt=no.load(),Gu(gt.warning),gt=gt.save,Ot={...gt.settings},!gt.elapsed&&matchMedia("(prefers-reduced-motion: reduce)").matches&&(Ot.reducedMotion=!0),Lr=gt.module,ue=new Gs({save:gt}),ut=new Ec(Se("#world")),Fe=new Ac,Ns(),Rn=new Tc(Se("#world"),{glideQueued:i=>{if(ue.status!=="running")return;bt.receipt=performance.now(),bt.accepted=i,Nc=i;let e=Fe.stats.events;Fe.play("glide"),Fe.stats.events>e&&(vm=i),at("#sail-feedback",ue.player.gliding?"\u6536\u5E06\u6307\u4EE4\u5DF2\u63A5\u6536":"\u5C55\u5E06\u6307\u4EE4\u5DF2\u63A5\u6536"),Se("#touch-glide").setAttribute("data-queued","true"),bt.acknowledged=performance.now(),bt.processed=performance.now(),bt.maxAcknowledgementMs=Math.max(bt.maxAcknowledgementMs,bt.acknowledged-bt.receipt),bt.maxProcessingMs=Math.max(bt.maxProcessingMs,bt.processed-bt.receipt)},glideCleared:()=>{Nc=0,at("#sail-feedback",""),Se("#touch-glide").removeAttribute("data-queued")},pause:kp,help:()=>{Vt||Ri()},view:()=>{Vt||Hp()},recenter:()=>{Vt||ut.recenter()},interact:()=>{ue.interact(),Qa()},blur:()=>{clearTimeout(Ii),Fe.setPaused(!0),ue.status==="running"&&Yi("blur")},rotate:(i,e)=>ut.rotate(i,e),zoom:i=>ut.zoom(i)}),ri=new Cc({"host:start":()=>{dt?ue.status==="paused"&&ai():Ci(gt.elapsed>0||gt.completed)},"host:pause":()=>Yi(),"host:resume":ai,"host:restart":()=>Ci(!1)}),Se("#modules").innerHTML=Nn.map((i,e)=>`<button class="module" data-module="${i.id}" aria-pressed="${i.id===Lr}"><span class="symbol">${["\u2301","\u25C8","\u2197"][e]}</span><strong>${i.name}</strong><small>${["\u8F49\u5411\u9748\u6D3B \xB7 \u5DE1\u822A\u8F03\u6162","\u6301\u4E45\u84C4\u80FD \xB7 \u8F49\u5411\u8F03\u7DE9","\u9806\u98A8\u52A0\u901F \xB7 \u96E2\u98A8\u8017\u80FD"][e]}</small></button>`).join(""),document.querySelectorAll(".module").forEach(i=>i.onclick=()=>eS(i.dataset.module)),Se("#mode").value=gt.mode,Se("#seed").value=gt.elapsed?gt.seed:2718,Se("#start").onclick=()=>Ci(!1),Se("#continue").onclick=()=>Ci(!0),$t("#continue",gt.elapsed>0),at("#continue",gt.failed?"\u67E5\u770B\u64A4\u56DE\u7D00\u9304":gt.completed?"\u67E5\u770B\u7D50\u7B97\uFF0F\u7E7C\u7E8C\u63A2\u7D22":"\u7E7C\u7E8C\u4E0A\u6B21\u822A\u7A0B"),Se("#daily-seed").onclick=()=>{Se("#seed").value=Number(new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date).replace(/-/g,""))%999999,qt("\u4ECA\u65E5\u98A8\u6CC1\u50C5\u4F9B\u672C\u6A5F\u91CD\u73FE\uFF0C\u6C92\u6709\u5168\u7403\u6392\u540D\u3002")},Se("#new-seed").onclick=()=>{Se("#seed").value=crypto.getRandomValues(new Uint32Array(1))[0]%999999+1},Se("#pause").onclick=kp,Se("#help").onclick=Ri,Se("#camera").onclick=Hp,Se("#route-toggle").onclick=rS,Se("#leave-course").onclick=()=>{ue.cancelChallenge(),Qa(),oi(),ue.status==="running"&&Se("#world").focus()},Se("#interact").onclick=()=>{ue.interact(),Qa()},Se("#hide-guide").onclick=()=>{Dr=!0,$t("#guide",!1),ue.status==="running"&&Se("#world").focus()},Se("#close-modal").onclick=Em,at("#build-label",`Aetherwake ${Pu.version} \xB7 \u539F\u5275\u98A8\u5883\u63A2\u7D22`),Se("#world").addEventListener("webglcontextlost",i=>{i.preventDefault(),Ir=!0,dt&&!dn()&&Yi("silent"),Rn.setEnabled(!1),Fe.setPaused(!0),Yn("context","\u6B63\u5728\u91CD\u65B0\u63A5\u4F4F\u9019\u9663\u98A8","<p>\u7E6A\u5716\u88DD\u7F6E\u66AB\u6642\u4E2D\u65B7\uFF0C\u822A\u7A0B\u5DF2\u51CD\u7D50\u3002\u6062\u5FA9\u5F8C\u53EF\u5F9E\u76EE\u524D\u4F4D\u7F6E\u7E7C\u7E8C\uFF1B\u82E5\u9700\u91CD\u65B0\u8F09\u5165\uFF0C\u6703\u8FD4\u56DE\u6700\u5F8C\u5B89\u5168\u5CF6\uFF0C\u4FDD\u7559\u5DF2\u53D6\u5F97\u7684\u89C0\u6E2C\u8207\u788E\u7247\u3002</p>",[{label:"\u5F9E\u5B89\u5168\u5CF6\u91CD\u65B0\u8F09\u5165",primary:!0,action:()=>location.reload()}],"\u7E6A\u5716\u88DD\u7F6E\u6062\u5FA9\u4E2D")}),Se("#world").addEventListener("webglcontextrestored",()=>{Ir=!1,to=performance.now(),$i=0,Ns(),dt&&!dn()?Ur("\u98A8\u5DF2\u56DE\u4F86\uFF0C\u6E96\u5099\u7E7C\u7E8C\u822A\u7A0B"):dt?Ai():(Zi(),qt("\u7E6A\u5716\u88DD\u7F6E\u5DF2\u6062\u5FA9\uFF0C\u53EF\u6E96\u5099\u555F\u7A0B\u3002"))}),Se("#modal").addEventListener("keydown",i=>{if(i.key==="Tab"){let e=[...Se("#modal").querySelectorAll("button,input,select")].filter(s=>!s.disabled),t=e[0],n=e.at(-1);i.shiftKey&&document.activeElement===t?(i.preventDefault(),n.focus()):!i.shiftKey&&document.activeElement===n&&(i.preventDefault(),t.focus())}}),Object.defineProperty(window,"__aetherwake",{value:Object.freeze({build:Object.freeze({...Pu}),snapshot:()=>ue.snapshot(),metrics:()=>{let i=Array.from(Lc.subarray(0,Za)).sort((n,s)=>n-s),e=ut.renderer.getContext(),t=e.getExtension("WEBGL_debug_renderer_info");return{...ut.metrics,simulationSteps:_m,totalEvents:ue.totalEvents,feedback:{...bt},phases:xm.summary(),camera:ut.inspectCamera(ue.player),frameCount:Mm,averageMs:Za?i.reduce((n,s)=>n+s,0)/Za:null,contextLost:Ir,quality:ut.quality,inputListeners:Rn.listeners.length,resolutionScale:ut.renderer.getPixelRatio(),elapsedSample:Sm,p50:i[Math.floor(i.length*.5)]||null,p95:i[Math.floor(i.length*.95)]||null,longFrames:bm,renderer:ut.renderer.getContext().getParameter(ut.renderer.getContext().RENDERER),unmaskedRenderer:t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):null,audio:{contextState:Fe.context?.state||"uninitialized",activeVoices:Fe.active.size,events:Fe.stats.events,musicBeats:Fe.noteIndex,peakVoices:Fe.stats.peakVoices,musicVolume:Fe.musicVolume,sfxVolume:Fe.sfxVolume,loadedSamples:Fe.sampleBuffers.size,sampleFailed:Fe.sampleFailed}}}})}),window.addEventListener("pagehide",()=>{dt&&Jt(),Rn.clear(),Fe.setPaused(!0)}),window.addEventListener("beforeunload",()=>{Hu.removeEventListener("change",mm),cancelAnimationFrame(Uc),Rn.dispose(),Fe.dispose(),ut.dispose(),ri.dispose()}),oi(),ri.setReady(),Uc=requestAnimationFrame(ku)}_S().catch(i=>{console.error(i),$t("#fatal"),at("#fatal-message",`\u7121\u6CD5\u5EFA\u7ACB 3D \u5834\u666F\u3002\u8ACB\u78BA\u8A8D\u700F\u89BD\u5668\u5DF2\u555F\u7528 WebGL\uFF0C\u4E26\u91CD\u65B0\u8F09\u5165\u3002${i.message}`),ri?.send("game:error",{message:String(i.message).slice(0,300)})});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
