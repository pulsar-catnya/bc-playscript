// Mathematics never lies


 
(() => {
"use strict";


 

const PSNow = () => Date.now();
const PSLog = (...a) => console.log("[PlayScript]", ...a);
const PSErr = (...a) => console.error("[PlayScript]", ...a);

 
const PS_SAVE_DEBOUNCE_MS = 400;
 
const PS_VERSION = "1.14.325.1.184";   
const PS_GUIDE_URL = "https://pulsar-catnya.github.io/bc-playscript/guide/";
 
let PSLastOutfitBlocked = [];
 
let PSLastOutfitCleared = [];
 
const PS_MAX_SCRIPTS = 200;
const PS_MAX_FOLDERS = 60;         
const PS_MAX_FOLDER_DEPTH = 5;     
const PS_MAX_NODES = 100;
const PS_MAX_ENTRIES = 64;         
const PS_LEGACY_MAX_ENTRIES = 12;  
const PS_MAX_JUDGE_BRANCHES = 6;   
const PS_MAX_TEXT = 2000;   
const PS_MAX_CODE = 200000; 
const PS_MAX_CLOUD = 400000; 
const PS_CLOUD_PACKET_LIMIT = 180000;   
const PS_ACCOUNT_LIMIT = 4 * 1024 * 1024; 
const PS_CLOUD_DEFAULT_CAP_KB = 120;    
const PS_BIO_MARK = "[PlayScript:1]";  
const PS_BIO_MAX = 10000;              
const PS_BIO_START = "━━━━━━【BCPS·PlayScript 数据，请勿修改】━━━━━━";   
const PS_BIO_END = "━━━━━━【BCPS·PlayScript 数据结束】━━━━━━";          
const PS_MAX_DELAY = 3600;  
const PS_MAX_KEYWORD = 64;
const PS_QUEUE_CAP = 8;
const PS_MAX_INTERACT_ACTIONS = 200;   
const PS_MIN_WIN_W = 720, PS_MIN_WIN_H = 480;

 
const PSStorage = {
	lastError: null,
	get(key) {
		try { return localStorage.getItem(key); } catch (e) { return null; }
	},
	set(key, value) {
		try { localStorage.setItem(key, value); return true; }
		catch (e) { this.lastError = e; return false; }
	},
	remove(key) {
		try { localStorage.removeItem(key); } catch (e) {   }
	},
};

 
 
const PS_OBF_KEY = "PlayScript#R131#BondageClub#2026";

 
function PSObfuscate(str) {
	const key = PS_OBF_KEY;
	const utf8 = [];
	for (let i = 0; i < str.length; i++) {
		const c = str.charCodeAt(i);
		if (c < 0x80) utf8.push(c);
		else if (c < 0x800) utf8.push(0xC0 | (c >> 6), 0x80 | (c & 63));
		else if (c < 0x10000) utf8.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
		else utf8.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
	}
	const bytes = [];
	for (let i = 0; i < utf8.length; i++) {
		bytes.push((utf8[i] ^ key.charCodeAt(i % key.length) ^ ((i * 17 + 11) & 0xFF)) & 0xFF);
	}
	let bin = "";
	for (const b of bytes) bin += String.fromCharCode(b);
	if (typeof btoa === "function") return btoa(bin);
	return Buffer.from(bin, "binary").toString("base64");
}

 
function PSDeobfuscate(str) {
	let bin = "";
	if (typeof atob === "function") bin = atob(str);
	else bin = Buffer.from(str, "base64").toString("binary");
	const key = PS_OBF_KEY;
	const bytes = [];
	for (let i = 0; i < bin.length; i++) {
		bytes.push((bin.charCodeAt(i) ^ key.charCodeAt(i % key.length) ^ ((i * 17 + 11) & 0xFF)) & 0xFF);
	}
	let out = "";
	for (let i = 0; i < bytes.length; i++) {
		const b = bytes[i];
		if (b < 0x80) out += String.fromCharCode(b);
		else if ((b & 0xE0) === 0xC0) out += String.fromCharCode(((b & 31) << 6) | (bytes[++i] & 63));
		else if ((b & 0xF0) === 0xE0) out += String.fromCharCode(((b & 15) << 12) | ((bytes[++i] & 63) << 6) | (bytes[++i] & 63));
		else out += String.fromCharCode(((b & 7) << 18) | ((bytes[++i] & 63) << 12) | ((bytes[++i] & 63) << 6) | (bytes[++i] & 63));
	}
	return out;
}

 
function PSStorageInfo() {
	const out = { total: 0, keys: [], top: [], self: null };
	try {
		for (let i = 0; i < localStorage.length; i++) {
			const k = localStorage.key(i);
			if (!k) continue;
			let bytes = 0;
			try { const v = localStorage.getItem(k); if (v != null) bytes = v.length * 2; } catch (e) {   }
			out.total += bytes;
			out.keys.push({ key: k, bytes });
		}
		out.keys.sort((a, b) => b.bytes - a.bytes);
		out.top = out.keys.slice(0, 12);
	} catch (e) {   }
	const mine = PSStore.baseKey();
	out.self = out.keys.find((x) => x.key === mine) || { key: mine, bytes: 0 };
	return out;
}

 
function PSCleanLSCGBackups() {
	let n = 0;
	try {
		for (let i = localStorage.length - 1; i >= 0; i--) {
			const k = localStorage.key(i);
			if (k && /^LSCG_.*_Backup$/.test(k)) {
				try { localStorage.removeItem(k); n++; } catch (e) {   }
			}
		}
	} catch (e) {   }
	return n;
}

const PSClamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const PSDeepClone = (o) => JSON.parse(JSON.stringify(o));


 
const PSEsc = (s) => String(s ?? "").replace(/[&<>\u0022\u0027]/g, (c) => ({
	"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

let PSUidCounter = 0;
const PSUid = (p) => (p || "x") + (++PSUidCounter) + "_" + Date.now().toString(36);

 
const PSTypeMeta = {
	chat:   { icon: "", color: "#4ea1ff" },
	rp:     { icon: "", color: "#ff9f43" },
	narr:   { icon: "", color: "#a29bfe" },
	action: { icon: "", color: "#ffd166" },
	leave:  { icon: "", color: "#f08080" },
	outfit: { icon: "", color: "#9fd8a0" },
	judge:  { icon: "", color: "#f0b3ff" },
	call:   { icon: "", color: "#7ee0c8" },
	var:    { icon: "", color: "#8fd3ff" },
};
const PSTypeNames = ["chat", "rp", "narr", "action", "leave", "outfit", "judge", "call", "var"];


 


const PSArchiveDefaults = [
 {
  "name": "未命名剧本",
  "folderId": null,
  "kind": "normal",
  "itemBind": null,
  "itemNoItem": false,
  "itemEvent": "",
  "triggers": [],
  "vars": {},
  "legacyPromptDone": false,
  "graphVersion": 0,
  "graphEntry": {
   "startNodeId": null
  },
  "entries": [],
  "keyword": "",
  "matchMode": "contains",
  "caseSensitive": false,
  "triggerWho": "self",
  "cooldown": 0,
  "onRetrigger": "ignore",
  "enabled": true,
  "actionEnabled": false,
  "actionName": "",
  "actionGroup": "any",
  "actionTarget": "others",
  "roomTrigger": false,
  "roomTriggerOnReconnect": true,
  "playerTrigger": false,
  "playerTargets": [],
  "playerTarget": 0,
  "timeTrigger": false,
  "timeRules": [],
  "orgasmTrigger": false,
  "orgasmDenyTrigger": false,
  "interactTrigger": false,
  "interactActions": [],
  "cloudBio": false
 },
 {
  "type": "chat",
  "text": "",
  "delay": 0,
  "enabled": true,
  "force": false,
  "outfitTarget": "target",
  "outfitClothes": true,
  "outfitBody": true,
  "outfitItems": true,
  "outfitCos": true,
  "outfitLocks": false,
  "outfitGroups": null,
  "timeRules": [],
  "varOp": "set",
  "varScope": "script",
  "varName": "",
  "varValue": 0,
  "varCalcOp": "+",
  "varCalcRightKind": "value",
  "varCalcRightVar": "",
  "varCalcRightValue": 0,
  "varCalcMinKind": "value",
  "varCalcMinValue": 0,
  "varCalcMinVar": "",
  "varCalcMaxKind": "value",
  "varCalcMaxValue": 1,
  "varCalcMaxVar": "",
  "varTargetNode": null,
  "varLeft": "",
  "varLeft2": "",
  "varRightKind": "value",
  "varRightVar": "",
  "varRightValue": 0,
  "varGtId": null,
  "varLtId": null,
  "varEqId": null,
  "lotteryVar": "",
  "extraIds": [],
  "callScriptId": null,
  "callScriptName": "",
  "callEnv": "self",
  "callMode": "parallel",
  "callArgs": "",
  "callBranches": [],
  "callFallbackId": null,
  "nextId": null,
  "yesId": null,
  "noId": null,
  "judgeType": "coin",
  "coinYesIs": "heads",
  "diceExpr": "1d6",
  "diceRule": "gte",
  "diceThreshold": 4,
  "showResult": false,
  "stop": false,
  "judgeLineType": "chat",
  "diceBranches": [],
  "playerIds": [],
  "playerBranches": [],
  "relationBranches": [],
  "roomBranches": [],
  "countMode": "script",
  "countScriptId": null,
  "countInteractActions": [],
  "countValue": 0,
  "countAutoReset": false,
  "countResetSecs": 86400,
  "countNextResetAt": null,
  "countOrgasmBaseline": null,
  "countBranches": [],
  "lotteryBalls": [],
  "lotteryEmptyId": null,
  "lotteryDrawn": {},
  "lotteryAutoReset": false,
  "lotteryResetSecs": 86400,
  "lotteryNextResetAt": null,
  "elseId": null
 }
];
const PSArchiveFields = PSArchiveDefaults.map(row => Object.entries(row));
function PSArchiveRow(input, kind) {
	const row = { ...input }, mask = [];
	PSArchiveFields[kind].forEach(([k, value], i) => {
		const x = row[k];
		if (x !== value && !(value && typeof value === "object" && x && typeof x === "object" && JSON.stringify(x) === JSON.stringify(value))) return;
		const word = Math.floor(i / 30);
		mask[word] = (mask[word] || 0) | (1 << (i % 30));
		delete row[k];
	});
	return [mask, row];
}
function PSExpandRow(pair, kind) {
	if (!Array.isArray(pair) || !Array.isArray(pair[0]) || !pair[1] || typeof pair[1] !== "object") throw Error("Invalid archive row");
	const [mask, row] = pair;
	PSArchiveFields[kind].forEach(([k, value], i) => {
		if (mask[Math.floor(i / 30)] & (1 << (i % 30))) row[k] = value && typeof value === "object" ? PSDeepClone(value) : value;
	});
	return row;
}
function PSArchiveJSON(data) {
	if (!data || !Array.isArray(data.scripts) || (data.v != null && data.v !== 1)) return JSON.stringify(data);
	const scripts = data.scripts.map(sc => {
		const pair = PSArchiveRow(sc, 0);
		if (Array.isArray(sc.nodes)) pair[1].nodes = sc.nodes.map(n => PSArchiveRow(n, 1));
		return pair;
	});
	const body = { ...data, v: 2, scripts };
	delete body.bindings;
	delete body.checksum;
	const raw = JSON.stringify(body);
	return raw.slice(0, -1) + ',"checksum":"' + PSPkgHash(raw) + '"}';
}
function PSExpandArchive(data) {
	if (!data || data.v !== 2) return data;
	const { checksum, ...body } = data;
	if (!checksum || PSPkgHash(JSON.stringify(body)) !== checksum) throw Error("Archive checksum mismatch");
	body.scripts = body.scripts.map(pair => {
		const sc = PSExpandRow(pair, 0);
		if (!Array.isArray(sc.nodes)) throw Error("Missing nodes");
		sc.nodes = sc.nodes.map(n => PSExpandRow(n, 1));
		return sc;
	});
	body.v = 1;
	return body;
}


const PSDeflateLicense = "MIT License\n\nCopyright (c) 2026 Arjun Barrett\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.";
var PSDeflate=(()=>{var lr=Object.defineProperty;var Gr=Object.getOwnPropertyDescriptor;var Or=Object.getOwnPropertyNames;var qr=Object.prototype.hasOwnProperty;var Lr=(r,n)=>{for(var t in n)lr(r,t,{get:n[t],enumerable:!0})},Pr=(r,n,t,e)=>{if(n&&typeof n=="object"||typeof n=="function")for(let i of Or(n))!qr.call(r,i)&&i!==t&&lr(r,i,{get:()=>n[i],enumerable:!(e=Gr(n,i))||e.enumerable});return r};var $r=r=>Pr(lr({},"__esModule",{value:!0}),r);var dr={};Lr(dr,{deflateSync:()=>Zr,inflateSync:()=>Er});var I=Uint8Array,H=Uint16Array,xr=Int32Array,fr=new I([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),hr=new I([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),gr=new I([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Ur=function(r,n){for(var t=new H(31),e=0;e<31;++e)t[e]=n+=1<<r[e-1];for(var i=new xr(t[30]),e=1;e<30;++e)for(var a=t[e];a<t[e+1];++a)i[a]=a-t[e]<<5|e;return{b:t,r:i}},Fr=Ur(fr,2),Dr=Fr.b,yr=Fr.r;Dr[28]=258,yr[258]=28;var Tr=Ur(hr,0),Hr=Tr.b,Ar=Tr.r,wr=new H(32768);for(l=0;l<32768;++l)J=(l&43690)>>1|(l&21845)<<1,J=(J&52428)>>2|(J&13107)<<2,J=(J&61680)>>4|(J&3855)<<4,wr[l]=((J&65280)>>8|(J&255)<<8)>>1;var J,l,Y=(function(r,n,t){for(var e=r.length,i=0,a=new H(n);i<e;++i)r[i]&&++a[r[i]-1];var h=new H(n);for(i=1;i<n;++i)h[i]=h[i-1]+a[i-1]<<1;var c;if(t){c=new H(1<<n);var p=15-n;for(i=0;i<e;++i)if(r[i])for(var x=i<<4|r[i],o=n-r[i],s=h[r[i]-1]++<<o,u=s|(1<<o)-1;s<=u;++s)c[wr[s]>>p]=x}else for(c=new H(e),i=0;i<e;++i)r[i]&&(c[i]=wr[h[r[i]-1]++]>>15-r[i]);return c}),k=new I(288);for(l=0;l<144;++l)k[l]=8;var l;for(l=144;l<256;++l)k[l]=9;var l;for(l=256;l<280;++l)k[l]=7;var l;for(l=280;l<288;++l)k[l]=8;var l,ar=new I(32);for(l=0;l<32;++l)ar[l]=5;var l,Nr=Y(k,9,0),Rr=Y(k,9,1),Vr=Y(ar,5,0),Wr=Y(ar,5,1),vr=function(r){for(var n=r[0],t=1;t<r.length;++t)r[t]>n&&(n=r[t]);return n},V=function(r,n,t){var e=n/8|0;return(r[e]|r[e+1]<<8)>>(n&7)&t},cr=function(r,n){var t=n/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(n&7)},zr=function(r){return(r+7)/8|0},Cr=function(r,n,t){return(n==null||n<0)&&(n=0),(t==null||t>r.length)&&(t=r.length),new I(r.subarray(n,t))};var Yr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Q=function(r,n,t){var e=new Error(n||Yr[r]);if(e.code=r,Error.captureStackTrace&&Error.captureStackTrace(e,Q),!t)throw e;return e},jr=function(r,n,t,e){var i=r.length,a=e?e.length:0;if(!i||n.f&&!n.l)return t||new I(0);var h=!t,c=h||n.i!=2,p=n.i;h&&(t=new I(i*3));var x=function(nr){var tr=t.length;if(nr>tr){var _=new I(Math.max(tr*2,nr));_.set(t),t=_}},o=n.f||0,s=n.p||0,u=n.b||0,g=n.l,D=n.d,y=n.m,E=n.n,R=i*8;do{if(!g){o=V(r,s,1);var q=V(r,s+1,3);if(s+=3,q)if(q==1)g=Rr,D=Wr,y=9,E=5;else if(q==2){var Z=V(r,s,31)+257,M=V(r,s+10,15)+4,v=Z+V(r,s+5,31)+1;s+=14;for(var f=new I(v),S=new I(19),z=0;z<M;++z)S[gr[z]]=V(r,s+z*3,7);s+=M*3;for(var C=vr(S),X=(1<<C)-1,L=Y(S,C,1),z=0;z<v;){var G=L[V(r,s,X)];s+=G&15;var A=G>>4;if(A<16)f[z++]=A;else{var U=0,w=0;for(A==16?(w=3+V(r,s,3),s+=2,U=f[z-1]):A==17?(w=3+V(r,s,7),s+=3):A==18&&(w=11+V(r,s,127),s+=7);w--;)f[z++]=U}}var O=f.subarray(0,Z),F=f.subarray(Z);y=vr(O),E=vr(F),g=Y(O,y,1),D=Y(F,E,1)}else Q(1);else{var A=zr(s)+4,B=r[A-4]|r[A-3]<<8,T=A+B;if(T>i){p&&Q(0);break}c&&x(u+B),t.set(r.subarray(A,T),u),n.b=u+=B,n.p=s=T*8,n.f=o;continue}if(s>R){p&&Q(0);break}}c&&x(u+131072);for(var rr=(1<<y)-1,N=(1<<E)-1,j=s;;j=s){var U=g[cr(r,s)&rr],P=U>>4;if(s+=U&15,s>R){p&&Q(0);break}if(U||Q(2),P<256)t[u++]=P;else if(P==256){j=s,g=null;break}else{var $=P-254;if(P>264){var z=P-257,m=fr[z];$=V(r,s,(1<<m)-1)+Dr[z],s+=m}var W=D[cr(r,s)&N],d=W>>4;W||Q(3),s+=W&15;var F=Hr[d];if(d>3){var m=hr[d];F+=cr(r,s)&(1<<m)-1,s+=m}if(s>R){p&&Q(0);break}c&&x(u+131072);var b=u+$;if(u<F){var or=a-F,sr=Math.min(F,b);for(or+u<0&&Q(3);u<sr;++u)t[u]=e[or+u]}for(;u<b;++u)t[u]=t[u-F]}}n.l=g,n.p=j,n.b=u,n.f=o,g&&(o=1,n.m=y,n.d=D,n.n=E)}while(!o);return u!=t.length&&h?Cr(t,0,u):t.subarray(0,u)},K=function(r,n,t){t<<=n&7;var e=n/8|0;r[e]|=t,r[e+1]|=t>>8},er=function(r,n,t){t<<=n&7;var e=n/8|0;r[e]|=t,r[e+1]|=t>>8,r[e+2]|=t>>16},pr=function(r,n){for(var t=[],e=0;e<r.length;++e)r[e]&&t.push({s:e,f:r[e]});var i=t.length,a=t.slice();if(!i)return{t:Br,l:0};if(i==1){var h=new I(t[0].s+1);return h[t[0].s]=1,{t:h,l:1}}t.sort(function(T,Z){return T.f-Z.f}),t.push({s:-1,f:25001});var c=t[0],p=t[1],x=0,o=1,s=2;for(t[0]={s:-1,f:c.f+p.f,l:c,r:p};o!=i-1;)c=t[t[x].f<t[s].f?x++:s++],p=t[x!=o&&t[x].f<t[s].f?x++:s++],t[o++]={s:-1,f:c.f+p.f,l:c,r:p};for(var u=a[0].s,e=1;e<i;++e)a[e].s>u&&(u=a[e].s);var g=new H(u+1),D=mr(t[o-1],g,0);if(D>n){var e=0,y=0,E=D-n,R=1<<E;for(a.sort(function(Z,M){return g[M.s]-g[Z.s]||Z.f-M.f});e<i;++e){var q=a[e].s;if(g[q]>n)y+=R-(1<<D-g[q]),g[q]=n;else break}for(y>>=E;y>0;){var A=a[e].s;g[A]<n?y-=1<<n-g[A]++-1:++e}for(;e>=0&&y;--e){var B=a[e].s;g[B]==n&&(--g[B],++y)}D=n}return{t:new I(g),l:D}},mr=function(r,n,t){return r.s==-1?Math.max(mr(r.l,n,t+1),mr(r.r,n,t+1)):n[r.s]=t},Mr=function(r){for(var n=r.length;n&&!r[--n];);for(var t=new H(++n),e=0,i=r[0],a=1,h=function(p){t[e++]=p},c=1;c<=n;++c)if(r[c]==i&&c!=n)++a;else{if(!i&&a>2){for(;a>138;a-=138)h(32754);a>2&&(h(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(h(i),--a;a>6;a-=6)h(8304);a>2&&(h(a-3<<5|8208),a=0)}for(;a--;)h(i);a=1,i=r[c]}return{c:t.subarray(0,e),n}},ir=function(r,n){for(var t=0,e=0;e<n.length;++e)t+=r[e]*n[e];return t},Ir=function(r,n,t){var e=t.length,i=zr(n+2);r[i]=e&255,r[i+1]=e>>8,r[i+2]=r[i]^255,r[i+3]=r[i+1]^255;for(var a=0;a<e;++a)r[i+a+4]=t[a];return(i+4+e)*8},Sr=function(r,n,t,e,i,a,h,c,p,x,o){K(n,o++,t),++i[256];for(var s=pr(i,15),u=s.t,g=s.l,D=pr(a,15),y=D.t,E=D.l,R=Mr(u),q=R.c,A=R.n,B=Mr(y),T=B.c,Z=B.n,M=new H(19),v=0;v<q.length;++v)++M[q[v]&31];for(var v=0;v<T.length;++v)++M[T[v]&31];for(var f=pr(M,7),S=f.t,z=f.l,C=19;C>4&&!S[gr[C-1]];--C);var X=x+5<<3,L=ir(i,k)+ir(a,ar)+h,G=ir(i,u)+ir(a,y)+h+14+3*C+ir(M,S)+2*M[16]+3*M[17]+7*M[18];if(p>=0&&X<=L&&X<=G)return Ir(n,o,r.subarray(p,p+x));var U,w,O,F;if(K(n,o,1+(G<L)),o+=2,G<L){U=Y(u,g,0),w=u,O=Y(y,E,0),F=y;var rr=Y(S,z,0);K(n,o,A-257),K(n,o+5,Z-1),K(n,o+10,C-4),o+=14;for(var v=0;v<C;++v)K(n,o+3*v,S[gr[v]]);o+=3*C;for(var N=[q,T],j=0;j<2;++j)for(var P=N[j],v=0;v<P.length;++v){var $=P[v]&31;K(n,o,rr[$]),o+=S[$],$>15&&(K(n,o,P[v]>>5&127),o+=P[v]>>12)}}else U=Nr,w=k,O=Vr,F=ar;for(var v=0;v<c;++v){var m=e[v];if(m>255){var $=m>>18&31;er(n,o,U[$+257]),o+=w[$+257],$>7&&(K(n,o,m>>23&31),o+=fr[$]);var W=m&31;er(n,o,O[W]),o+=F[W],W>3&&(er(n,o,m>>5&8191),o+=hr[W])}else er(n,o,U[m]),o+=w[m]}return er(n,o,U[256]),o+w[256]},Jr=new xr([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),Br=new I(0),Kr=function(r,n,t,e,i,a){var h=a.z||r.length,c=new I(e+h+5*(1+Math.ceil(h/7e3))+i),p=c.subarray(e,c.length-i),x=a.l,o=(a.r||0)&7;if(n){o&&(p[0]=a.r>>3);for(var s=Jr[n-1],u=s>>13,g=s&8191,D=(1<<t)-1,y=a.p||new H(32768),E=a.h||new H(D+1),R=Math.ceil(t/3),q=2*R,A=function(ur){return(r[ur]^r[ur+1]<<R^r[ur+2]<<q)&D},B=new xr(25e3),T=new H(288),Z=new H(32),M=0,v=0,f=a.i||0,S=0,z=a.w||0,C=0;f+2<h;++f){var X=A(f),L=f&32767,G=E[X];if(y[L]=G,E[X]=L,z<=f){var U=h-f;if((M>7e3||S>24576)&&(U>423||!x)){o=Sr(r,p,0,B,T,Z,v,S,C,f-C,o),S=M=v=0,C=f;for(var w=0;w<286;++w)T[w]=0;for(var w=0;w<30;++w)Z[w]=0}var O=2,F=0,rr=g,N=L-G&32767;if(U>2&&X==A(f-N))for(var j=Math.min(u,U)-1,P=Math.min(32767,f),$=Math.min(258,U);N<=P&&--rr&&L!=G;){if(r[f+O]==r[f+O-N]){for(var m=0;m<$&&r[f+m]==r[f+m-N];++m);if(m>O){if(O=m,F=N,m>j)break;for(var W=Math.min(N,m-2),d=0,w=0;w<W;++w){var b=f-N+w&32767,or=y[b],sr=b-or&32767;sr>d&&(d=sr,G=b)}}}L=G,G=y[L],N+=L-G&32767}if(F){B[S++]=268435456|yr[O]<<18|Ar[F];var nr=yr[O]&31,tr=Ar[F]&31;v+=fr[nr]+hr[tr],++T[257+nr],++Z[tr],z=f+O,++M}else B[S++]=r[f],++T[r[f]]}}for(f=Math.max(f,z);f<h;++f)B[S++]=r[f],++T[r[f]];o=Sr(r,p,x,B,T,Z,v,S,C,f-C,o),x||(a.r=o&7|p[o/8|0]<<3,o-=7,a.h=E,a.p=y,a.i=f,a.w=z)}else{for(var f=a.w||0;f<h+x;f+=65535){var _=f+65535;_>=h&&(p[o/8|0]=x,_=h),o=Ir(p,o+1,r.subarray(f,_))}a.i=h}return Cr(c,0,e+zr(o)+i)};var Qr=function(r,n,t,e,i){if(!i&&(i={l:1},n.dictionary)){var a=n.dictionary.subarray(-32768),h=new I(a.length+r.length);h.set(a),h.set(r,a.length),r=h,i.w=a.length}return Kr(r,n.level==null?6:n.level,n.mem==null?i.l?Math.ceil(Math.max(8,Math.min(13,Math.log(r.length)))*1.5):20:12+n.mem,t,e,i)};function Zr(r,n){return Qr(r,n||{},0,0)}function Er(r,n){return jr(r,{i:2},n&&n.out,n&&n.dictionary)}var Xr=typeof TextDecoder<"u"&&new TextDecoder,kr=0;try{Xr.decode(Br,{stream:!0}),kr=1}catch{}return $r(dr);})();


const PSCodecKeys = ["id", ...Object.keys(PSArchiveDefaults[1]), "nx", "ny", "verticalX", "verticalY", "outfitItemsMode", "outfitSafety"];
const PSCodecIndex = new Map(PSCodecKeys.map((k,i) => [k,i]));
const PSCodecDefaults = { ...PSArchiveDefaults[1], outfitItemsMode:"add", outfitSafety:"normal" };
const PSCodecBranches = ["diceBranches","roomBranches","countBranches","playerBranches","relationBranches","lotteryBalls","callBranches"];
function PSCodecLink(k, value, ref) {
	if (["nextId","yesId","noId","elseId","varGtId","varLtId","varEqId","varTargetNode","lotteryEmptyId","callFallbackId"].includes(k)) return ref(value);
	if (k === "extraIds" && Array.isArray(value)) return value.map(ref);
	if ((k === "timeRules" || PSCodecBranches.includes(k)) && Array.isArray(value)) {
		const prop = k === "callBranches" ? "nextId" : "nodeId";
		return value.map(b => b && Object.hasOwn(b,prop) ? { ...b, [prop]:ref(b[prop]) } : b);
	}
	return value;
}

function PSCodecScript(sc) {
	const ids = sc.nodes.map(n => n.id);
	if (ids.some(id => typeof id !== "string" || id.length > 512)) throw Error("Invalid node ID");
	const index = new Map(ids.map((id,i) => [id,i]));
	const ref = value => {
		if (typeof value === "number") throw Error("Numeric reference");
		return index.has(value) ? index.get(value) : value;
	};
	const layouts = [], seen = new Map();
	const nodes = sc.nodes.map(n => {
		const keys = Object.keys(n);
		const signature = JSON.stringify(keys);
		if (!seen.has(signature)) {
			seen.set(signature,layouts.length);
			layouts.push(keys.map(k => PSCodecIndex.get(k) ?? k));
		}
		const row = [seen.get(signature)];
		keys.forEach((k,i) => {
			if (k === "id") return;
			const x = n[k], d = PSCodecDefaults[k];
			if (x === d || (d && typeof d === "object" && x && typeof x === "object" && JSON.stringify(x) === JSON.stringify(d))) return;
			row.push(i,PSCodecLink(k,x,ref));
		});
		return row;
	});
	return [{ ...sc, nodes }, ids, layouts];
}

function PSCodecExpand(tuple, budget) {
	const [sc,ids,layouts] = tuple;
	if (!sc || !Array.isArray(sc.nodes) || !Array.isArray(ids) || ids.length !== sc.nodes.length ||
		ids.some(id => typeof id !== "string" || id.length > 512) || !Array.isArray(layouts) || layouts.length > ids.length ||
		(budget.nodes -= ids.length) < 0) throw Error("Invalid node table");
	const keys = layouts.map(layout => {
		if (!Array.isArray(layout) || layout.length > 256) throw Error("Invalid layout");
		return layout.map(token => {
			const k = typeof token === "string" ? token : Number.isInteger(token) && PSCodecKeys[token];
			if (typeof k !== "string" || k === "__proto__" || k.length > 256) throw Error("Invalid field");
			return k;
		});
	});
	const ref = value => {
		if (typeof value !== "number") return value;
		if (!Number.isInteger(value) || value < 0 || value >= ids.length || (budget.links -= ids[value].length + 1) < 0) throw Error("Invalid link");
		return ids[value];
	};
	sc.nodes = sc.nodes.map((row,i) => {
		if (!Array.isArray(row) || !Number.isInteger(row[0]) || !keys[row[0]]) throw Error("Invalid row");
		const n = {};
		let cursor = 1;
		keys[row[0]].forEach((k,j) => {
			if (k === "id") n.id = ids[i];
			else if (row[cursor] === j) {
				n[k] = PSCodecLink(k,row[cursor+1],ref);
				cursor += 2;
			} else {
				if (!Object.hasOwn(PSCodecDefaults,k)) throw Error("Missing field");
				const d = PSCodecDefaults[k];
				n[k] = d && typeof d === "object" ? (Array.isArray(d) ? [] : {}) : d;
			}
		});
		if (cursor !== row.length || n.id !== ids[i]) throw Error("Invalid row length");
		return n;
	});
	return sc;
}


function PSLocalBits(bytes) {
	let out = "", bits = 0, value = 0;
	for (const byte of bytes) {
		value = (value << 8) | byte;
		bits += 8;
		if (bits >= 15) {
			bits -= 15;
			out += String.fromCharCode(32 + ((value >>> bits) & 32767));
		}
	}
	if (bits) out += String.fromCharCode(32 + ((value << (15 - bits)) & 32767));
	return bytes.length.toString(36) + ":" + out;
}
function PSLocalBytes(text) {
	const i = text.indexOf(":"), n = parseInt(text.slice(0,i),36);
	if (i < 1 || !(n > 0 && n <= 9000000) || Math.ceil(n*8/15) !== text.length-i-1) throw Error("Invalid local size");
	const out = new Uint8Array(n);
	let bits = 0, value = 0, j = 0;
	for (let k=i+1;k<text.length;k++) {
		const word = text.charCodeAt(k)-32;
		if (word < 0 || word > 32767) throw Error("Invalid local data");
		value = (value << 15) | word;
		bits += 15;
		while (bits >= 8 && j < n) {
			bits -= 8;
			out[j++] = (value >>> bits) & 255;
		}
	}
	return out;
}
function PSCodecEncode(data, tag) {
	try {
		const body = JSON.parse(JSON.stringify(data));
		if (tag !== "g3") delete body.bindings;
		const original = JSON.stringify(body);
		body.scripts = body.scripts.map(PSCodecScript);
		const json = JSON.stringify(body);
		const bytes = new TextEncoder().encode(json);
		if (bytes.length > (tag === "g3" ? 1048576 : 8388608)) return null;
		const compressed = PSDeflate.deflateSync(bytes,{level:6});
		let bin = "";
		if (tag !== "l3") for (let i=0;i<compressed.length;i+=8192) bin += String.fromCharCode(...compressed.subarray(i,i+8192));
		const raw = tag + ":" + bytes.length.toString(36) + ":" + PSPkgHash(json) + ":" + (tag === "l3" ? PSLocalBits(compressed) : btoa(bin));
		
		return JSON.stringify(PSCodecDecode(raw,tag)) === original ? raw : null;
	} catch (e) { return null; }
}

function PSCodecDecode(raw,tag) {
	const parts = raw.split(":",4);
	if (parts.length !== 4) throw Error("Invalid header");
	parts[3] = raw.slice(parts[0].length+parts[1].length+parts[2].length+3);
	const size = parseInt(parts[1],36), packet = tag === "g3";
	if (parts[0] !== tag || !Number.isInteger(size) || parts[1] !== size.toString(36) || size <= 0 || size > (packet ? 1048576 : 8388608) ||
		!parts[3] || parts[3].length > (packet ? 48000 : 12000000)) throw Error("Invalid compressed data");
	const bytes = tag === "l3" ? PSLocalBytes(parts[3]) : Uint8Array.from(atob(parts[3]),c=>c.charCodeAt(0));
	const plain = PSDeflate.inflateSync(bytes,{out:new Uint8Array(size+1)});
	if (plain.length !== size) throw Error("Length mismatch");
	const json = new TextDecoder("utf-8",{fatal:true}).decode(plain);
	if (PSPkgHash(json) !== parts[2]) throw Error("Checksum mismatch");
	const body = JSON.parse(json);
	if (body.v !== 1 || !Array.isArray(body.scripts) || body.scripts.length > (packet ? PS_MAX_PKG_SCRIPTS : PS_MAX_SCRIPTS)) throw Error("Invalid archive");
	const budget = { nodes:packet ? 2000 : 20000, links:packet ? 1048576 : 8388608 };
	body.scripts = body.scripts.map(tuple => PSCodecExpand(tuple,budget));
	return body;
}

const PSStore = {
	cloudReady: false,
	cacheKey: "PlayScriptCache",
	receivedKey: "PlayScriptReceived",

	
	packCache(state) {
		const copy = JSON.parse(JSON.stringify(state));
		function extract(rows) {
			const shared = {};
			if (rows.length < 2) return shared;
			for (const k of Object.keys(rows[0])) {
				if (k === "nodes" || k === "id" || k === "__proto__") continue;
				const value = JSON.stringify(rows[0][k]);
				if (!rows.every(row => JSON.stringify(row[k]) === value)) continue;
				shared[k] = rows[0][k];
				for (const row of rows) delete row[k];
			}
			return shared;
		}
		const scripts = extract(copy.scripts);
		const nodes = extract(copy.scripts.flatMap(s => s.nodes));
		return "d1:" + LZString.compressToBase64(JSON.stringify({ copy, scripts, nodes }));
	},

	readCache(raw) {
		if (typeof raw !== "string" || !raw.startsWith("d1:")) return this.readCloud(raw);
		try {
			const { copy, scripts, nodes } = JSON.parse(LZString.decompressFromBase64(raw.slice(3)));
			copy.scripts = copy.scripts.map(s => ({ ...scripts, ...s, nodes: s.nodes.map(n => ({ ...nodes, ...n })) }));
			
			return this.readCloud(JSON.stringify(copy));
		} catch (e) { return null; }
	},

	readCloud(raw) {
		try {
			const data = this.decode(raw);
			if (data && (data.v === undefined || data.v === 1) && Array.isArray(data.scripts) && data.scripts.every(s => s && typeof s.id === "string" && Array.isArray(s.nodes) && s.nodes.every(n => n && typeof n.id === "string"))) return this.normalize(data);
		} catch (e) {   }
		return null;
	},

	canSync() {
		return this.cloudReady && typeof Player !== "undefined" && Player && Player.MemberNumber === this.accountNum;
	},

	legacyKey: "PlayScriptData",   
	cloudKey: "PlayScriptData",    
	accountNum: null,              
	state: null,
	saveTimer: null,
	lastWarnAt: null,
	lastCloudWarnAt: null,
	lastBioWarnAt: null,
	lastBioHoldWarnAt: null,
	lastAccountSnapshot: null,     
	lastLoginData: null,           
	cloudScriptIds: new Set(),     
	cloudInfoReady: false,         

	 
	baseKey() {
		return this.accountNum ? ("PlayScriptData:" + this.accountNum) : null;
	},

	emptyState() {
		return { v: 1, scripts: [], folders: [], packages: [], settings: { acceptMode: "semi", maxPackChars: PS_MAX_PACK_CHARS }, ui: { win: null, dotPos: null } };
	},

	 
	normalize(s) {
		if (!s || typeof s !== "object") s = this.emptyState();
		s.v = 1;
		s.vars = PSInitVars(s.vars);
		if (!s.itemResume || typeof s.itemResume !== "object" || Array.isArray(s.itemResume)) s.itemResume = {};
		if (!s.itemFolderVars || typeof s.itemFolderVars !== "object" || Array.isArray(s.itemFolderVars)) s.itemFolderVars = {};
		if (!s.itemMarks || typeof s.itemMarks !== "object" || Array.isArray(s.itemMarks)) s.itemMarks = {};
		if (s !== this.state || !s.bindings) s.bindings = {}; 
		
		const rawFolders = Array.isArray(s.folders) ? s.folders : [];
		const folders = [];
		const folderSeen = new Set();
		for (const f of rawFolders) {
			if (!f || typeof f !== "object" || typeof f.id !== "string" || !f.id) continue;
			if (folderSeen.has(f.id)) continue;
			if (folders.length >= PS_MAX_FOLDERS) break;
			folderSeen.add(f.id);
			f.name = String(f.name ?? "").slice(0, 64) || "未命名目录";
			f.parentId = (typeof f.parentId === "string" && f.parentId && f.parentId !== f.id) ? f.parentId : null;
			f.kind = f.kind === "hidden" ? "hidden" : "normal";
			f.vars = PSInitVars(f.vars);
			folders.push(f);
		}
		const folderById = {};
		for (const f of folders) folderById[f.id] = f;
		
		for (const f of folders) {
			if (!f.parentId) continue;
			if (!folderById[f.parentId]) { f.parentId = null; continue; }   
			const seen = new Set([f.id]);
			let cur = folderById[f.parentId];
			let depth = 1;
			let bad = false;
			while (cur) {
				if (seen.has(cur.id)) { bad = true; break; }
				seen.add(cur.id);
				depth++;
				if (depth > PS_MAX_FOLDER_DEPTH) { bad = true; break; }
				cur = cur.parentId ? folderById[cur.parentId] : null;
			}
			if (bad) f.parentId = null;
		}
		s.folders = folders;
		if (!Array.isArray(s.scripts)) s.scripts = [];
		s.scripts = s.scripts.filter((x) => x && typeof x === "object" && typeof x.id === "string")
			.map((sc) => {
				sc.name = String(sc.name ?? "").slice(0, 64);
				if (!sc.name) sc.name = "未命名剧本";
				
				sc.folderId = (typeof sc.folderId === "string" && folderById[sc.folderId]) ? sc.folderId : null;
				sc.kind = sc.kind === "item" ? "item" : "normal";
				sc.itemBind = PSNormalizeItemBind(sc.itemBind);
				if (sc.pkgId) sc.cloudBio = false;
				sc.itemNoItem = sc.itemNoItem === true;
				sc.itemEvent = PS_ITEM_EVENTS.includes(sc.itemEvent) ? sc.itemEvent : "";
				sc.triggers = PSInitTriggers(sc.triggers);
				sc.vars = PSInitVars(sc.vars);
				sc.legacyPromptDone = !!sc.legacyPromptDone;
				sc.graphVersion = sc.graphVersion === 1 ? 1 : 0;
				sc.graphEntry = sc.graphVersion && sc.graphEntry && typeof sc.graphEntry === "object" && !Array.isArray(sc.graphEntry)
					? sc.graphEntry : { startNodeId:null, ...(sc.graphEntry?.enabled===false ? {enabled:false} : {}) };
				if (sc.graphEntry.enabled!==false) delete sc.graphEntry.enabled;
				sc.entries = Array.isArray(sc.entries) ? sc.entries.filter((e) => e && typeof e.id === "string").slice(0, PS_MAX_ENTRIES).map((e) => ({
					id: e.id,
					name: String(e.name || "").slice(0, 40),
					...(e.enabled===false ? {enabled:false} : {}),
					startNodeId: (typeof e.startNodeId === "string" && e.startNodeId) ? e.startNodeId : null,
			onRetrigger: ["ignore", "restart", "queue"].includes(e.onRetrigger) ? e.onRetrigger : "ignore",
					ex: e.ex != null && Number.isFinite(Number(e.ex)) ? Number(e.ex) : null,
					ey: e.ey != null && Number.isFinite(Number(e.ey)) ? Number(e.ey) : null,
		verticalX: Number.isFinite(e.verticalX) ? e.verticalX : null,
		verticalY: Number.isFinite(e.verticalY) ? e.verticalY : null,
					triggers: PSInitTriggers(e.triggers),
				})) : [];
				sc.keyword = String(sc.keyword ?? "").slice(0, PS_MAX_KEYWORD);
				sc.matchMode = sc.matchMode === "exact" ? "exact" : "contains";
				sc.caseSensitive = !!sc.caseSensitive;
				sc.triggerWho = ["self", "anyone", "others"].includes(sc.triggerWho) ? sc.triggerWho : "self";
				sc.cooldown = PSClamp(Number(sc.cooldown) || 0, 0, PS_MAX_DELAY);
				if (sc.sharedCooldown!==true) delete sc.sharedCooldown;
				sc.onRetrigger = ["ignore", "restart", "queue"].includes(sc.onRetrigger) ? sc.onRetrigger : "ignore";
				sc.enabled = sc.enabled !== false;
				sc.actionEnabled = !!sc.actionEnabled;
				sc.actionName = String(sc.actionName ?? "").slice(0, 64);
				sc.actionGroup = PSActBaseGroup(String(sc.actionGroup ?? "any").slice(0, 64)) || "any";
				sc.actionTarget = sc.actionTarget === "self" ? "self" : "others";
				sc.roomTrigger = !!sc.roomTrigger;
				sc.roomTriggerOnReconnect = sc.roomTriggerOnReconnect !== false;   
				sc.playerTrigger = !!sc.playerTrigger;
				
				const legacyTarget = Number(sc.playerTarget) || 0;
				sc.playerTargets = Array.isArray(sc.playerTargets)
					? sc.playerTargets.filter((n) => Number.isInteger(n) && n > 0).slice(0, 50)
					: (legacyTarget > 0 ? [legacyTarget] : []);
				sc.playerTarget = sc.playerTargets[0] || 0;
				sc.timeTrigger = !!sc.timeTrigger;
				sc.timeRules = PSNormalizeTimeTriggerRules(sc.timeRules);
				sc.orgasmTrigger = !!sc.orgasmTrigger;         
				sc.orgasmDenyTrigger = !!sc.orgasmDenyTrigger; 
				sc.interactTrigger = !!sc.interactTrigger;    
				sc.interactActions = PSInteractNormalizeActions(sc.interactActions);
				sc.cloudBio = !!sc.cloudBio;   
				sc.nodes = Array.isArray(sc.nodes)
					? sc.nodes.filter((n) => n && typeof n.id === "string").map((n) => {
						const ntype = PSTypeNames.includes(n.type) ? n.type : "chat";
						
						return PSNormalizeTimeJudge(Object.assign({}, n, {
							id: n.id,
							type: ntype,
							text: String(ntype==="outfit" && n.outfitOnly && typeof n.outfitDraft==="string" ? n.outfitDraft : n.text ?? "").slice(0, PSNodeTextCap(ntype)),
							delay: PSClamp(Number(n.delay) || 0, 0, PS_MAX_DELAY),
							enabled: n.enabled !== false,
							force: !!n.force,
							outfitTarget: n.outfitTarget === "self" ? "self" : "target",
							...PSOutfitSelection(n),
							...(ntype==="outfit" && (sc.kind==="item" || sc.pkgId || n.outfitSafety)?{outfitSafety:PSOutfitMode(sc,n.outfitSafety)}:{}),
							...(n.outfitItemsMode==="override"?{outfitItemsMode:"override"}:{}),
							outfitClothes: PSOutfitFlagsFromNode(n).outfitClothes,
							outfitBody: PSOutfitFlagsFromNode(n).outfitBody,
							outfitItems: PSOutfitFlagsFromNode(n).outfitItems,
							outfitCos: PSOutfitFlagsFromNode(n).outfitCos,
							outfitLocks: !!n.outfitLocks,
							outfitGroups: Array.isArray(n.outfitGroups) ? n.outfitGroups.filter((g) => typeof g === "string") : null,
							timeRules: PSNormalizeTimeRules(n.timeRules),
							varOp: (n.varOp === "add" || n.varOp === "sub" || n.varOp === "random" || n.varOp === "resetlottery" || n.varOp === "lastlottery" || n.varOp === "calc") ? n.varOp : "set",
							varScope: (n.varScope === "run" || n.varScope === "script" || n.varScope === "folder" || n.varScope === "global") ? n.varScope : "script",
							varName: String(n.varName || "").slice(0, 32),
							varValue: Number(n.varValue) || 0,
			varCalcOp: ["+","-","*","/"].includes(n.varCalcOp) ? n.varCalcOp : "+",
			varCalcRightKind: n.varCalcRightKind === "var" ? "var" : (n.varCalcRightKind === "random" ? "random" : "value"),
			varCalcRightVar: String(n.varCalcRightVar || "").slice(0, 32),
			varCalcRightValue: Number(n.varCalcRightValue) || 0,
			varCalcMinKind: n.varCalcMinKind === "var" ? "var" : "value",
			varCalcMinValue: Number(n.varCalcMinValue) || 0,
			varCalcMinVar: String(n.varCalcMinVar || "").slice(0, 32),
			varCalcMaxKind: n.varCalcMaxKind === "var" ? "var" : "value",
			varCalcMaxValue: PSRangeMax(n.varCalcMaxValue),
			varCalcMaxVar: String(n.varCalcMaxVar || "").slice(0, 32),
							varTargetNode: (typeof n.varTargetNode === "string" && n.varTargetNode) ? n.varTargetNode : null,
							...PSVarExtraFields(n),
							varLeft: String(n.varLeft || "").slice(0, 32),
							varLeft2: String(n.varLeft2 || "").slice(0, 32),
							varRightKind: n.varRightKind === "var" ? "var" : "value",
							varRightVar: String(n.varRightVar || "").slice(0, 32),
							varRightValue: Number(n.varRightValue) || 0,
							varGtId: (typeof n.varGtId === "string" && n.varGtId) ? n.varGtId : null,
							varLtId: (typeof n.varLtId === "string" && n.varLtId) ? n.varLtId : null,
							varEqId: (typeof n.varEqId === "string" && n.varEqId) ? n.varEqId : null,
							lotteryVar: String(n.lotteryVar || "").slice(0, 32),
							extraIds: Array.isArray(n.extraIds) ? n.extraIds.filter((x) => typeof x === "string") : [],
							callScriptId: (typeof n.callScriptId === "string" && n.callScriptId) ? n.callScriptId : null,
							callScriptName: String(n.callScriptName || "").slice(0, 64),
							...(PSHandshake(n.handshake)?{handshake:PSHandshake(n.handshake)}:{}),
							callEnv: n.callEnv === "caller" ? "caller" : "self",
							callMode: (n.callMode === "wait" || n.callMode === "tail") ? n.callMode : "parallel",
							callArgs: typeof n.callArgs === "string" ? n.callArgs.slice(0, 2000) : "",
							callBranches: Array.isArray(n.callBranches) ? n.callBranches.filter((b) => b && typeof b.exitId === "string").map((b) => ({ exitId: b.exitId, nextId: (typeof b.nextId === "string" && b.nextId) ? b.nextId : null })).slice(0, 30) : [],
							callFallbackId: (typeof n.callFallbackId === "string" && n.callFallbackId) ? n.callFallbackId : null,
							nextId: (typeof n.nextId === "string" && n.nextId) ? n.nextId : null,
							yesId: (typeof n.yesId === "string" && n.yesId) ? n.yesId : null,
							noId: (typeof n.noId === "string" && n.noId) ? n.noId : null,
							judgeType: PSNormalizeJudgeType(n.judgeType),
							coinYesIs: n.coinYesIs === "tails" ? "tails" : "heads",
							diceExpr: PSStoredDiceExpr(n.diceExpr),
							diceRule: n.diceRule === "lte" ? "lte" : "gte",
							diceThreshold: PSClamp(Number(n.diceThreshold) || 4, 1, 100000),
							showResult: n.showResult === true,
							stop: n.stop === true,
							judgeLineType: ["chat", "rp", "narr", "action"].includes(n.judgeLineType) ? n.judgeLineType : "chat",
							diceBranches: PSNormalizeDiceBranches(n.diceBranches),
							playerIds: PSNormalizePlayerIds(n.playerIds),
							playerBranches: PSNormalizePlayerBranches(n.playerBranches),
							relationBranches: PSNormalizeRelationBranches(n.relationBranches),
							roomBranches: PSNormalizeRoomBranches(n.roomBranches),
							countMode: n.countMode === "interact" ? "interact" : (n.countMode === "orgasm" ? "orgasm" : (n.countMode === "node" ? "node" : "script")),
							countScriptId: (typeof n.countScriptId === "string" && n.countScriptId) ? n.countScriptId : null,
							countInteractActions: PSInteractNormalizeActions(n.countInteractActions),
							countValue: Math.max(0, Number(n.countValue) || 0),
							countAutoReset: n.countAutoReset === true,
							countResetSecs: PSClamp(Number(n.countResetSecs) || 86400, 1, 315360000),
							countNextResetAt: (typeof n.countNextResetAt === "number") ? n.countNextResetAt : null,
							countOrgasmBaseline: (typeof n.countOrgasmBaseline === "number") ? n.countOrgasmBaseline : null,
							countBranches: PSNormalizeCountBranches(n.countBranches),
							lotteryBalls: PSNormalizeLotteryBalls(n.lotteryBalls),
							lotteryEmptyId: (typeof n.lotteryEmptyId === "string" && n.lotteryEmptyId) ? n.lotteryEmptyId : null,
							lotteryDrawn: PSNormalizeLotteryDrawn(n.lotteryDrawn),
							...(n.judgeType==="lottery" && Number.isInteger(n.lotteryLast) && n.lotteryLast>0 && n.lotteryLast<=6 ? {lotteryLast:n.lotteryLast} : {}),
							lotteryAutoReset: n.lotteryAutoReset === true,
							lotteryResetSecs: PSClamp(Number(n.lotteryResetSecs) || 86400, 1, 315360000),
							lotteryNextResetAt: (typeof n.lotteryNextResetAt === "number") ? n.lotteryNextResetAt : null,
							elseId: (typeof n.elseId === "string" && n.elseId) ? n.elseId : null,
						}));
					})
					: [];
				return sc;
			});
		const ui = s.ui && typeof s.ui === "object" ? s.ui : {};
		s.ui = { win: (ui.win && typeof ui.win === "object") ? ui.win : null, dotPos: (ui.dotPos && typeof ui.dotPos === "object") ? ui.dotPos : null };
		const capN = s.cloudLayout !== 2 && Number(s.cloudCapKB) === 50 ? PS_CLOUD_DEFAULT_CAP_KB : Number(s.cloudCapKB);
		s.cloudLayout = 2;
		s.cloudCapKB = (isFinite(capN) && capN >= 0) ? capN : PS_CLOUD_DEFAULT_CAP_KB;
		
		if (!Array.isArray(s.packages)) s.packages = [];
		s.packages = s.packages.filter((p) => p && typeof p.pkgId === "string" && p.pkgId).map((p) => ({
			pkgId: p.pkgId,
			sid: String(p.sid || ""),
			ver: Number(p.ver) || 1,
			hash: String(p.hash || ""),
			owner: Number(p.owner) || 0,
			name: String(p.name || "").slice(0, 64),
			folderId: (typeof p.folderId === "string" && folderById[p.folderId]) ? p.folderId : null,
			scripts: Array.isArray(p.scripts) ? p.scripts.filter((x) => typeof x === "string") : [],
			state: p.state === "paused" ? "paused" : "active",
			installedAt: Number(p.installedAt) || 0,
			lastSeenAt: Number(p.lastSeenAt) || 0,
			snaps: (p.snaps && typeof p.snaps === "object") ? p.snaps : null,
		noItem: p.noItem === true,
			items: Array.isArray(p.items) ? p.items.filter((x) => x && typeof x.group === "string").map((x) => ({ group: x.group, assetName: String(x.assetName || ""), fp: String(x.fp || ""), craft: String(x.craft || x.craftName || ""), by: Number(x.by) || 0 })) : [],
			payload: typeof p.payload === "string" ? p.payload : "",
		}));
		if (!s.settings || typeof s.settings !== "object") s.settings = {};
		if (PS_ACCEPT_MODES.indexOf(s.settings.acceptMode) < 0) s.settings.acceptMode = "semi";
		const maxPack = Number(s.settings.maxPackChars);
		s.settings.maxPackChars = (isFinite(maxPack) && maxPack >= 1024) ? Math.min(maxPack, PS_MAX_PACK_CHARS) : PS_MAX_PACK_CHARS;
		return s;
	},

	load() {
		const key = this.baseKey();
		this.state = this.normalize(this.emptyState());
		if (!key) {
			
			if (!this.state.scripts.length) this.state.scripts = [PSMakeDemoScript()];
			return this.state;
		}
		let raw = PSStorage.get(key);
		const legacy = raw === null && this.cloudReady ? PSStorage.get(this.legacyKey) : null;
		if (legacy !== null) raw = legacy;
		this.recovered = false;
		this.localDamaged = false;
		this.canRepair = false;
		if (raw !== null) {
			let data = this.readCloud(raw);
			if (!data) {
				
				try {
					const old = this.decode(raw);
					if (old && (!old.v || old.v === 1) && Array.isArray(old.scripts)) {
						old.scripts = old.scripts.filter(s => s && typeof s.id === "string" && Array.isArray(s.nodes));
						if (old.scripts.length) data = this.normalize(old);
					}
				} catch (e) {   }
			}
			if (data) {
				this.state = data;
				if (this.cloudReady && (legacy !== null || !/^(u|l3):/.test(raw) || !data.revision)) {
					const next = this.encodeLocal(data);
					if (this.readCloud(next) && PSStorage.set(key, next) && legacy !== null) PSStorage.remove(this.legacyKey);
				}
				return this.state;
			}
			this.localDamaged = true;
			for (const row of this.history()) {
				if (row.conflict) continue;
				const saved = this.readCloud(row.raw);
				if (saved) {
					this.state = saved;
					this.recovered = true;
					return this.state;
				}
			}
		}
		this.state.scripts = [PSMakeDemoScript()];
		return this.state;
	},

	 
	encode(state) {
		const json = JSON.stringify(state);
		try {
			if (typeof LZString !== "undefined" && LZString && typeof LZString.compressToBase64 === "function") {
				return "p:" + PSObfuscate(LZString.compressToBase64(json));
			}
		} catch (e) {   }
		return json;
	},

	 
	encodeCloud(state) {
		const json = PSArchiveJSON(state);
		try {
			if (typeof LZString !== "undefined" && LZString && typeof LZString.compressToUTF16 === "function") {
				return "u:" + LZString.compressToUTF16(json);
			}
		} catch (e) {   }
		return json;
	},

	
 
	encodeCompact(state) {
		const json = JSON.stringify(state);
		try {
			if (typeof LZString !== "undefined" && LZString && typeof LZString.compressToUTF16 === "function") {
				return "u:" + LZString.compressToUTF16(json);
			}
		} catch (e) {   }
		try {
			if (typeof LZString !== "undefined" && LZString && typeof LZString.compressToBase64 === "function") {
				return "c:" + LZString.compressToBase64(json);
			}
		} catch (e) {   }
		return json;
	},

	 
	decode(raw) {
		if (typeof raw === "string" && /^(l3|d3):/.test(raw)) return PSCodecDecode(raw,raw.slice(0,2));
		let text = raw;
		if (typeof raw === "string" && raw.indexOf("p:") === 0) {
			try {
				const dec = PSDeobfuscate(raw.slice(2));
				if (typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
					const d = LZString.decompressFromBase64(dec);
					if (typeof d === "string" && d) text = d;
				}
			} catch (e) {   }
		} else if (typeof raw === "string" && raw.indexOf("u:") === 0) {
			try {
				if (typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromUTF16 === "function") {
					const d = LZString.decompressFromUTF16(raw.slice(2));
					if (typeof d === "string" && d) text = d;
				}
			} catch (e) {   }
		} else if (typeof raw === "string" && raw.indexOf("c:") === 0) {
			try {
				if (typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
					const d = LZString.decompressFromBase64(raw.slice(2));
					if (typeof d === "string" && d) text = d;
				}
			} catch (e) {   }
		} else if (typeof raw === "string" && raw.indexOf("z:") === 0) {
			try {
				if (typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
					const d = LZString.decompressFromBase64(raw.slice(2));
					if (typeof d === "string" && d) text = d;
				}
			} catch (e) {   }
		}
		return PSExpandArchive(JSON.parse(text));
	},

	
	history() {
		const base = this.baseKey(), rows = [];
		if (!base) return rows;
		for (let i = 0; i < 15; i++) {
			const key = base + ":history:" + i;
			try {
				const obj = JSON.parse(PSStorage.get(key));
				if (obj && typeof obj.raw === "string" && obj.account === this.accountNum)
					rows.push({ ...obj, key, slot: i, conflict: i >= 12 });
			} catch (e) {   }
		}
		const old = PSStorage.get(base + ":recovery");
		if (old) rows.push({ raw: old, key: base + ":recovery", at: 0, reason: "conflict", account: this.accountNum, conflict: true });
		return rows.sort((a,b) => b.at - a.at);
	},

	snapshot(reason, state = this.state, raw = null) {
		const base = this.baseKey();
		if (!base || !state) return false;
		const conflict = reason === "conflict";
		const rows = this.history().filter(r => r.conflict === conflict && r.slot != null);
		const at = Math.max(PSNow(), (rows[0]?.at || 0) + 1);
		if (reason === "auto" && rows.length && at - rows[0].at < 300000) return true;
		raw = raw || this.encodeLocal(state);
		if (!this.readCloud(raw)) return false;
		if (rows[0]?.raw === raw && (reason === "auto" || reason === rows[0].reason)) return true;
		const from = conflict ? 12 : 0, end = conflict ? 15 : 12;
		let slot = from;
		while (slot < end && rows.some(r => r.slot === slot)) slot++;
		if (slot === end) slot = rows[rows.length - 1].slot;
		const key = base + ":history:" + slot;
		const entry = JSON.stringify({ raw, reason, at, account: this.accountNum });
		const rest = rows.filter(r => r.slot !== slot);
		while (!PSStorage.set(key, entry)) {
			const idx = rest.map(r => r.reason).lastIndexOf("auto");
			if (conflict || idx < 0 || rest.length < 2) { this.warnQuota(); return false; }
			PSStorage.remove(rest.splice(idx, 1)[0].key);
		}
		
		let units = raw.length;
		if (!conflict) for (const r of rest) {
			units += r.raw.length;
			if (units > 1024 * 1024) PSStorage.remove(r.key);
		}
		return true;
	},

	restore(row) {
		if (!row || row.account !== this.accountNum || (!this.canSync() && !(this.canRepair && Player.MemberNumber === this.accountNum)) ||
			!this.history().some(r => r.key === row.key && r.raw === row.raw)) return false;
		const next = this.readCloud(row.raw);
		if (!next || !this.snapshot("restore")) return false;
		if (this.canRepair) { this.cloudReady = true; this.canRepair = false; }
		if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
		PSQueue = [];
		if (PSRuns.size) PSAbortCore(true, "restore");
		PSEventQueues.clear();
		PSInEvents.clear();
		next.revision = Math.max(Number(next.revision) || 0, Number(this.state.revision) || 0);
		next.syncedPackages = this.state.syncedPackages || [];
		this.state = next;
		PSDurationRefresh();
		PSUI.selScriptId = null;
		PSUI.selNodeId = null;
		const ok = this.save();
		if (ok) { this.conflict = false; this.recovered = false; this.localDamaged = false; }
		return ok;
	},

	mergeLocalOnly(local) {
		const remote = this.state;
		const synced = new Set(local.syncedPackages || []);
		const keep = (local.packages || []).filter(p => !synced.has(p.pkgId) && !remote.packages.some(q => q.pkgId === p.pkgId));
		for (const p of keep) {
			const folder = local.folders.find(f => f.id === p.folderId && f.kind === "hidden");
			const scripts = local.scripts.filter(s => s.pkgId === p.pkgId && p.scripts.includes(s.id));
			if (!folder || scripts.length !== p.scripts.length || remote.folders.length >= PS_MAX_FOLDERS ||
				remote.folders.some(f => f.id === folder.id) || remote.scripts.some(s => p.scripts.includes(s.id))) {
				this.writeRecovery(local);
				continue;
			}
			remote.folders.push(folder);
			remote.scripts.push(...scripts);
			remote.packages.push(p);
			for (const [fp, m] of Object.entries(local.itemMarks)) if (m && m.pkg === p.pkgId && !remote.itemMarks[fp]) remote.itemMarks[fp] = m;
			for (const id of p.scripts) if (local.itemResume[id]) remote.itemResume[id] = local.itemResume[id];
			remote.itemFolderVars = { ...local.itemFolderVars, ...remote.itemFolderVars };
		}
	},

	writeRecovery(local) {
		this.conflict = true;
		return this.snapshot("conflict", local);
	},

	

 
	ensureAccount(num, cloudState, ready = cloudState !== undefined) {
		if (!Number.isInteger(num) || num <= 0) return;
		if (this.accountNum !== num || (ready && !this.cloudReady)) {
			PSSCACloseSetup();
			const prevUnbound = (this.accountNum === null && this.state && Array.isArray(this.state.scripts))
				? this.state.scripts.filter((s) => s && s.id)
				: null;
			const demo = PSMakeDemoScript();
			const userScripts = prevUnbound ? prevUnbound.filter((s) => s.id !== "demo1" || JSON.stringify(s) !== JSON.stringify(demo)) : null;
			if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
			this.accountNum = num;
			this.packageQueued = false;
			this.conflict = false;
			this.bioQueued = false;
			this.cloudReady = ready;
			if (!ready) {
				this.lastLoginData = null;
				this.lastAccountSnapshot = null;
				this.refreshCloudInfo();
			}
			this.load();
			const local = this.state;
			const raw = this.mainRaw();
			const draft = !ready && this.readCloud(PSStorage.get(this.baseKey() + ":draft"));
			const ext = typeof Player !== "undefined" && Player && Player.MemberNumber === num && Player.ExtensionSettings;
			const cached = this.partitionRaw(ext,this.cloudKey) ?? this.partitionRaw(ext,this.cacheKey);
			const incoming = this.cloudFingerprint();
			this.lastMainContent = null;
			const same = local.cloudBase === incoming;
			const bioHash = this.bioHash();
			const hasBio = local.scripts.some(s => s.cloudBio);
			const changedBio = hasBio && local.bioBase && local.bioBase !== bioHash;
			const retry = ready && !this.localDamaged && same && (local.pendingCloud || (local.pendingBio && !changedBio));
			if (this.localDamaged && !cloudState && ready) {
				
				this.cloudReady = false;
				this.canRepair = true;
				this.conflict = true;
				return;
			}
			if (draft) this.state = draft;
			else if (!retry && (ready || !(local.pendingCloud || local.pendingBio || local.awaitingCloud))) {
				const remote = ready ? cloudState : cloudState || (cached && this.joinReceived(this.readCache(cached),Player.ExtensionSettings));
				if (remote) {
					const uncertain = local.pendingCloud || local.pendingBio || changedBio || (hasBio && !local.bioBase && !PSBioUnpack(Player.Description || "")) ||
						(local.awaitingCloud && !same && (Number(remote.revision) || 0) <= (Number(local.revision) || 0));
					if (ready && uncertain && !this.writeRecovery(local)) {
						this.cloudReady = false;
						return;
					}
					if (ready && !uncertain && !same && local.revision && !this.localDamaged) this.snapshot("remote", local);
					this.state = this.normalize(remote);
					
					if (ready && same && Number(local.revision)>Number(this.state.revision || 0)) {
						this.state.revision=local.revision;
						this.state.modifiedAt=local.modifiedAt;
					}
					this.state.syncedPackages = this.state.packages.map(p => p.pkgId);
					this.state.cloudBase = incoming;
					this.localDamaged = false;
					this.recovered = false;
					this.state.bioBase = bioHash;
					this.mergeLocalOnly(local);
					if (ready && !this.needsMigration && raw) {
						this.lastMainContent=JSON.stringify({...this.cloudView([]),revision:0,modifiedAt:0});
					}
				}
			}
			if (userScripts && userScripts.length) {
				const byId = {};
				this.state.scripts.forEach((s) => { byId[s.id] = s; });
				for (const s of userScripts) {
					if (byId[s.id]) Object.assign(byId[s.id], s);
					else if (this.state.scripts.length < PS_MAX_SCRIPTS) this.state.scripts.push(s);
				}
			}
			
			if (!draft && !retry && !this.state.pendingCloud && !this.state.pendingBio) this.mergeBio(num);
			if (ready && cloudState && !retry && typeof raw === "string" && /^(u|c|d3):/.test(raw) && (!this.needsMigration || this.conflict) && !(userScripts && userScripts.length)
				&& this.state.syncedPackages.length === this.state.packages.length) {
				this.writeLocal(this.baseKey());
				this.refreshCloudInfo();
			} else if (ready || (userScripts && userScripts.length)) this.save();
			PSDurationRefresh();
		}
	},

	

 
	mergeBio(num) {
		try {
			if (!Number.isInteger(num) || num <= 0 || !this.state) return 0;
			if (typeof Player === "undefined" || !Player) return 0;
			
			if (!Number.isInteger(Player.MemberNumber) || Player.MemberNumber !== num) return 0;
			if (typeof Player.Description !== "string") return 0;
			const bioScripts = PSBioUnpack(Player.Description);
			if (!bioScripts || !bioScripts.length) {
				
				if (Player.Description.indexOf(PS_BIO_START) >= 0) {
					PSErr("BIO 备份：玩家描述里有 BCPS 数据块但解析失败（可能是旧版本数据、块被截断或被改动）");
				}
				return 0;
			}
			const norm = this.normalize({ v: 1, scripts: bioScripts, folders: this.state.folders.map(f => ({ ...f })) }).scripts;
			const byId = {};
			this.state.scripts.forEach((s) => { byId[s.id] = s; });
			let merged = 0;
			for (const s of norm) {
				const existing = byId[s.id];
				if (existing && existing.cloudBio === false) {
					
					
					continue;
				}
				s.cloudBio = true;
				if (existing) { Object.assign(existing, s); merged++; }
				else if (this.state.scripts.length < PS_MAX_SCRIPTS) { this.state.scripts.push(s); merged++; }
			}
			return merged;
		} catch (e) { return 0; }
	},

	 
	requestSave() {
		if (PSDurationWaiting) PSDurationRefresh();
		if (this.saveTimer) return;
		this.saveTimer = setTimeout(() => {
			this.saveTimer = null;
			this.save();
		}, PS_SAVE_DEBOUNCE_MS);
	},

	
	mainRaw(login=this.lastLoginData) {
		const ext=login?.ExtensionSettings;
		return ext && Object.hasOwn(ext,this.cloudKey) ? this.partitionRaw(ext,this.cloudKey) : login?.[this.cloudKey];
	},

	readAccount(login) {
		const ext=login.ExtensionSettings || {};
		const current=Object.hasOwn(ext,this.cloudKey);
		const raw=this.mainRaw(login);
		const main=this.readCloud(raw && typeof raw==="object" ? JSON.stringify(raw) : raw);
		const joined=this.joinReceived(main,ext);
		const blank=!current && raw===undefined && ext[this.receivedKey]==null && !ext[this.cacheKey];
		this.needsMigration=!!joined && (!current || typeof raw!=="string" || !!main.packages.length || this.decode(raw)?.cloudLayout!==2);
		
		const fallback=!main && !blank && this.readCache(this.partitionRaw(ext,this.cacheKey));
		return {ready:blank || !!joined, state:joined || main || (fallback && (this.joinReceived(fallback,ext) || fallback)) || null};
	},

	
	stageCloudBackup() {
		if (!this.state || typeof Player==="undefined" || Player.MemberNumber!==this.accountNum) return false;
		const backup=this.readCache(this.partitionRaw(Player.ExtensionSettings,this.cacheKey));
		if (!backup || backup.partition || backup.packages.length) return false;
		const st=this.state, keep=st.scripts.filter(s=>s.pkgId || s.cloudBio || PSScriptHidden(s));
		const folders=st.folders.filter(f=>f.kind==="hidden");
		if (backup.scripts.length+keep.length>PS_MAX_SCRIPTS || backup.folders.length+folders.length>PS_MAX_FOLDERS ||
			backup.scripts.some(s=>s.pkgId || keep.some(k=>k.id===s.id)) || backup.folders.some(f=>folders.some(k=>k.id===f.id))) return false;
		return this.snapshot("cloudBackup",{...backup,scripts:backup.scripts.concat(keep),folders:backup.folders.concat(folders),
			packages:st.packages,itemResume:st.itemResume,itemMarks:st.itemMarks,itemFolderVars:st.itemFolderVars});
	},

	cloudFingerprint() {
		const main=this.mainRaw(), part=this.lastLoginData?.ExtensionSettings?.[this.receivedKey];
		return part ? PSPkgHash(main)+"."+PSPkgHash(part) : PSPkgHash(main);
	},

	
	joinReceived(main,ext) {
		if (!main || ext?.[this.receivedKey]==null) return main;
		const raw=this.partitionRaw(ext,this.receivedKey);
		if (!raw) return null;
		const part=this.readCloud(raw);
		if (!part || part.partition!=="received" || part.scripts.some(s=>!s.pkgId || !part.packages.some(p=>p.pkgId===s.pkgId && p.scripts.includes(s.id))) ||
			part.folders.some(f=>f.kind!=="hidden") ||
			part.packages.some(p=>!p.scripts.length || !part.folders.some(f=>f.id===p.folderId) ||
				p.scripts.some(id=>!part.scripts.some(s=>s.id===id && s.pkgId===p.pkgId && s.folderId===p.folderId)))) return null;
		const scripts=main.scripts.filter(s=>!s.pkgId), folders=main.folders.filter(f=>f.kind!=="hidden");
		if (scripts.length+part.scripts.length>PS_MAX_SCRIPTS || folders.length+part.folders.length>PS_MAX_FOLDERS || scripts.some(s=>part.scripts.some(t=>t.id===s.id)) ||
			folders.some(f=>part.folders.some(g=>g.id===f.id))) return null;
		return {...main,scripts:scripts.concat(part.scripts),folders:folders.concat(part.folders),
			packages:part.packages,itemMarks:part.itemMarks,itemResume:part.itemResume,itemFolderVars:part.itemFolderVars};
	},

	
	partitionRaw(ext,key) {
		const raw=ext?.[key];
		if (typeof raw!=="string" || !raw.startsWith("ps4:")) return raw;
		const m=/^ps4:([ab]):([1-9][0-9]{0,2}):([1-9][0-9]{0,6}):([0-9a-f]{8})$/.exec(raw);
		if (!m || +m[2]>256 || +m[3]>PS_ACCOUNT_LIMIT) return null;
		const chunks=[];
		let length=0;
		for(let i=0;i<+m[2];i++) {
			const s=ext[key+"_"+m[1]+"_"+i];
			if(typeof s!=="string" || !s || (length+=s.length)>+m[3]) return null;
			chunks.push(s);
		}
		const value=chunks.join("");
		return length===+m[3] && PSPkgHash(value)===m[4] ? value : null;
	},

	
	partitionPlan(ext,key,value) {
		if (typeof value!=="string") return {reason:"invalid"};
		const size=PSUTF8Bytes(value);
		if (size>this.cloudBudget()) return {reason:this.cloudCapKB() && this.cloudCapKB()*1024<PS_ACCOUNT_LIMIT?"cap":"account"};
		const path="ExtensionSettings."+key;
		const writes=[], next={...ext};
		const put=(k,v)=>{if (next[k]!==v) {writes.push([k,v]);next[k]=v;}};
		const slot=String(ext[key] || "").startsWith("ps4:a:")?"b":"a";
		const prefix=key+"_"+slot+"_";
		let root=value,count=0;
		if (this.partitionRaw(ext,key)===value) return {after:ext,writes};
		if (!this.packetFits(path,value) || size>PSCloudLimit()-256) {
			const limit=Math.min(160*1024,PSCloudLimit()-256);
			if (limit<64) return {reason:"packet"};
			let start=0,bytes=0;
			
			for(let i=0;i<value.length;i++) {
				const c=value.codePointAt(i);
				const n=c<32 || c===34 || c===92 || (c>=0xd800 && c<=0xdfff) ? JSON.stringify(value[i]).length-2 :
					c<128?1:c<2048?2:c<65536?3:4;
				if(bytes+n>limit) {
					put(prefix+count++,value.slice(start,i));
					if(count>=256) return {reason:"packet"};
					start=i;bytes=0;
				}
				bytes+=n;
				if(c>65535)i++;
			}
			put(prefix+count++,value.slice(start));
			root="ps4:"+slot+":"+count+":"+value.length+":"+PSPkgHash(value);
		}
		if (this.accountBytes(next)>PS_ACCOUNT_LIMIT) return {reason:"account"};
		put(key,root);
		if (this.accountBytes(next)>PS_ACCOUNT_LIMIT) return {reason:"account"};
		for(const k of Object.keys(next)) {
			if (!k.startsWith(key+"_") || !/^[ab]_(0|[1-9][0-9]{0,2})$/.test(k.slice(key.length+1))) continue;
			if (next[k]!=null && !(k.startsWith(prefix) && Number(k.slice(prefix.length))<count)) put(k,null);
		}
		if (writes.some(([k,v])=>!this.packetFits("ExtensionSettings."+k,v))) return {reason:"packet"};
		return {writes,after:next};
	},

	cloudBudget() {
		return Math.min(this.cloudCapKB()*1024 || Infinity,PS_ACCOUNT_LIMIT);
	},

	
	accountBytes(ext=typeof Player!=="undefined" && Player?.ExtensionSettings) {
		const snap=this.lastAccountSnapshot;
		
		let other=Math.max(0,(snap?.total || 0)-(snap?.keys?.ExtensionSettings || 0));
		if (snap && typeof Player!=="undefined" && Player?.MemberNumber===this.accountNum) {
			for (const k of ["OnlineSettings","OnlineSharedSettings"]) if (Player[k]) other+=PSDetailBytes(Player[k])-(snap.keys?.[k] || 0);
			if (typeof Player.Description==="string" && this.lastLoginData && PSDetailDescription(this.lastLoginData.Description)!==Player.Description)
				other+=PSDetailBytes(Player.Description)-(snap.keys?.Description || 0);
		}
		return other+(ext?PSUTF8Bytes(JSON.stringify(ext)):0);
	},

	packetFits(key,value) {
		const wire="42"+JSON.stringify(["AccountUpdate",{[key]:value}]);
		return PSUTF8Bytes(wire)<=PSCloudLimit() && (value==null || PSUTF8Bytes(value)<=this.cloudBudget());
	},

	
	cloudView(packages) {
		const st = this.state;
		const ids = new Set(packages.map(p => p.pkgId));
		const dirs = new Set(packages.map(p => p.folderId));
		const scripts = new Set(packages.flatMap(p => p.scripts));
		const view = {
			v: 1, cloudLayout:2, revision: st.revision, modifiedAt: st.modifiedAt, ui: st.ui, cloudCapKB: st.cloudCapKB, settings: st.settings, vars: st.vars,
			scripts: st.scripts.filter(s => s.pkgId ? ids.has(s.pkgId) && scripts.has(s.id) : !s.cloudBio && !PSScriptHidden(s)),
			folders: st.folders.filter(f => f.kind !== "hidden" || dirs.has(f.id)),
		};
		if (packages.length) {
			view.packages = packages;
			view.itemMarks = Object.fromEntries(Object.entries(st.itemMarks || {}).filter(([, m]) => m && ids.has(m.pkg)));
			view.itemResume = Object.fromEntries(Object.entries(st.itemResume || {}).filter(([k]) => scripts.has(k)));
			view.itemFolderVars = st.itemFolderVars;
		}
		return view;
	},

	planCloud() {
		const limit = Math.min(this.cloudBudget(),PSCloudLimit()-256);
		const attempt = view => {
			let payload = this.encodeCloud(view);
			let size = PSUTF8Bytes(payload);
			
			const compareBase64 = size * 2 > limit;
			if (size > 4096) {
				const packed = PSCodecEncode(view,"d3");
				if (packed && packed.length < size) { payload = packed; size = packed.length; }
			}
			if (compareBase64 && typeof LZString !== "undefined" && LZString && LZString.compressToBase64) {
				const compact = "c:" + LZString.compressToBase64(PSArchiveJSON(view));
				if (compact.length < size) { payload = compact; size = compact.length; }
			}
			return {view,payload};
		};
		const st=this.state, ext=typeof Player!=="undefined" && Player?.ExtensionSettings;
		const view=this.cloudView([]);
		const content=JSON.stringify({...view,revision:0,modifiedAt:0});
		const old=this.partitionRaw(ext,this.cloudKey);
		const main=old && this.lastMainContent===content ? {view,payload:old} : attempt(view);
		main.content=content;
		const projected=this.partitionPlan(ext || {},this.cloudKey,main.payload);
		main.reason=projected.reason;
		main.fits=!main.reason;
		const used=projected.after || ext;
		const packs=(st.packages || []).filter(p=>p.folderId && st.folders.some(f=>f.id===p.folderId && f.kind==="hidden")
			&& p.scripts.length && p.scripts.every(id=>st.scripts.some(s=>s.id===id && s.pkgId===p.pkgId && s.folderId===p.folderId)));
		if (!ext || (!packs.length && ext[this.receivedKey]==null)) return main;
		const received=selected=>{
			const {scripts,folders,itemMarks,itemResume,itemFolderVars}=this.cloudView(selected);
			const part=attempt({v:1,partition:"received",scripts:scripts.filter(s=>s.pkgId),folders:folders.filter(f=>f.kind==="hidden"),
				packages:selected,itemMarks,itemResume,itemFolderVars});
			part.reason=this.partitionPlan(used,this.receivedKey,part.payload).reason;
			part.fits=!part.reason;
			return part;
		};
		let best=received(packs);
		if (!best.fits && packs.length) {
			const omitted=best.reason;
			best=received([]);
			const uploaded=this.readCloud(this.partitionRaw(ext,this.receivedKey));
			const prior=new Set(uploaded?.packages.map(p=>p.pkgId) || st.syncedPackages || []);
			packs.sort((a,b)=>Number(prior.has(b.pkgId))-Number(prior.has(a.pkgId)) || b.installedAt-a.installedAt);
			for(const p of packs) {
				const next=received([...best.view.packages,p]);
				if(next.fits) best=next;
				else if (prior.has(p.pkgId)) {
					
					main.received=next;
					return main;
				}
			}
			best.omitted=omitted;
		}
		main.received=best;
		return main;
	},

	encodeLocal(data) {
		const old = this.encodeCloud(data);
		if (old.length < 1800) return old;
		const packed = PSCodecEncode(data,"l3");
		return packed && packed.length < old.length ? packed : old;
	},

	writeLocal(key) {
		const data = { ...this.state };
		delete data.bindings;
		const raw = this.encodeLocal(data);
		let ok = PSStorage.set(key, raw);
		if (!ok) {
			for (const r of this.history().reverse()) {
				if (r.conflict || r.reason !== "auto") continue;
				PSStorage.remove(r.key);
				if ((ok = PSStorage.set(key, raw))) break;
			}
		}
		if (!ok) this.warnQuota();
		else if (key === this.baseKey()) this.snapshot("auto", this.state, raw);
		return ok;
	},

	bioHash() {
		const desc = typeof Player !== "undefined" && Player && Player.Description;
		return PSPkgHash(JSON.stringify(PSBioUnpack(desc || "") || []));
	},

	save() {
		if (!this.state) return false;
		const key = this.baseKey();
		if (!key) return false;
		if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
		const st = this.state;
		st.revision = (Number.isSafeInteger(st.revision) ? st.revision : 0) + 1;
		st.modifiedAt = PSNow();
		if (!this.cloudReady) return this.writeLocal(key + ":draft");
		const plan = this.planCloud();
		const accepted = this.saveCloud(plan);
		if (accepted) {
			st.awaitingCloud = true;
		}
		st.pendingCloud = !accepted || !!plan.receivedFailed;
		st.cloudBase = this.cloudFingerprint();
		const savedBio = this.saveBio(accepted);
		st.pendingBio = !savedBio && st.scripts.some(s => s.cloudBio && !s.pkgId);
		st.bioBase = this.bioHash();
		const written = this.writeLocal(key);
		if (typeof PSUI !== "undefined" && PSUI.cloudWin && PSUI.cloudWin.style.display !== "none") PSUICloudWinRender();
		return written;
	},

	
	writePartition(key,value) {
		if (!this.canSync() || !Player.CharacterID) return false;
		const ext=Player.ExtensionSettings ||= {};
		const plan=this.partitionPlan(ext,key,value);
		if (plan.reason) {
			this.warnCloudSize(key,plan.reason);
			return false;
		}
		let committed=!plan.writes.length;
		try {
			
			for (const [k,v] of plan.writes) {
				const msg={["ExtensionSettings."+k]:v};
				if (typeof ServerPlayerExtensionSettingsSync==="function" && typeof ServerSocket!=="undefined" && ServerSocket?.connected) {
					const had=Object.hasOwn(ext,k),prev=ext[k];
					ext[k]=v;
					try { ServerPlayerExtensionSettingsSync(k); }
					catch (err) { if (had) ext[k]=prev; else delete ext[k]; throw err; }
				} else if (typeof ServerSend==="function" && typeof ServerSocket!=="undefined" && ServerSocket?.connected) ServerSend("AccountUpdate",msg);
				else if (typeof ServerSocket==="undefined" && typeof ServerAccountUpdate!=="undefined" && typeof ServerAccountUpdate?.QueueData==="function") ServerAccountUpdate.QueueData(msg,true);
				else break;
				ext[k]=v;
				if (k===key) committed=true;
			}
		} catch(e) { PSErr("CloudSync",e); }
		const login=this.lastLoginData || (this.lastLoginData={});
		login.ExtensionSettings=ext;
		const snap=this.lastAccountSnapshot;
		if (snap && plan.writes.length) {
			snap.total=Math.max(0,snap.total-(snap.keys?.ExtensionSettings || 0))+PSDetailBytes(ext);
			snap.keys ||= {};
			snap.keys.ExtensionSettings=PSUTF8Bytes(JSON.stringify(ext));
			snap.self=PSUTF8Bytes(this.partitionRaw(ext,this.cloudKey) || "");
		}
		return committed;
	},

	saveCloud(plan) {
		if (!this.canSync() || !Player.CharacterID) return false;
		const ext=Player.ExtensionSettings ||= {}, part=plan.received, payload=plan.payload;
		const previous=this.partitionRaw(ext,this.cloudKey);
		const sync=(key,value)=>this.writePartition(key,value);
		const sendReceived=()=>{
			if (!part) return true;
			if (!part.fits || !sync(this.receivedKey,part.payload)) {
				plan.receivedFailed=true;
				if (!part.fits) this.warnCloudSize(this.receivedKey,part.reason);
				this.state.syncedPackages=[];
				this.packageQueued=false;
				return false;
			}
			if (part.omitted) this.warnCloudSize(this.receivedKey,part.omitted,true);
			this.packageQueued=true;
			this.state.syncedPackages=part.view.packages.map(p=>p.pkgId);
			return true;
		};
		
		const migrating=this.needsMigration && !!this.mainRaw();
		if (migrating && !sendReceived()) return false;
		const accepted=plan.fits && sync(this.cloudKey,payload);
		if (!migrating && (accepted || previous)) sendReceived();
		if (!accepted) {
			if (!plan.fits) this.warnCloudSize(this.cloudKey,plan.reason);
			return false;
		}
		this.needsMigration=false;
		this.lastMainContent=plan.content;
		
		if (previous!==payload) {
			if (previous && this.readCloud(previous)) sync(this.cacheKey,previous);
			else if (migrating) sync(this.cacheKey,payload);
		}
		this.refreshCloudInfo();
		return true;
	},

	 
	refreshCloudInfo() {
		try {
			this.cloudScriptIds = PSCloudScriptIds();
			this.cloudInfoReady = !!(this.lastLoginData || this.lastAccountSnapshot);
		} catch (e) {   }
	},

	 
	cloudCapKB() {
		const n = Number(this.state && this.state.cloudCapKB);
		return (isFinite(n) && n >= 0) ? n : PS_CLOUD_DEFAULT_CAP_KB;
	},

	

 
	saveBio(cloudAccepted) {
		if (!this.canSync()) return;
		try {
			if (typeof Player === "undefined" || !Player) return;
			if (typeof ServerAccountUpdate === "undefined" || !ServerAccountUpdate || typeof ServerAccountUpdate.QueueData !== "function") return;
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToUTF16 !== "function") return;
			if (!Player.CharacterID) return false;
			const scripts = (this.state && Array.isArray(this.state.scripts)) ? this.state.scripts.filter((s) => s && !s.pkgId && s.cloudBio) : [];
			const cur = (typeof Player.Description === "string") ? Player.Description : "";
			
			
			const parsed = PSBioUnpack(cur);
			if (!parsed && cur.includes(PS_BIO_START)) return false;
			const oldBio = parsed || [];
			const removed = oldBio.filter((s) => s && s.id && !scripts.some((x) => x.id === s.id));
			if (removed.length && !cloudAccepted) {
				for (const s of removed) scripts.push(s);
				this.warnBioUncheckHold();
			}
			const pack = PSBioPack(scripts);
			if (scripts.length && !pack) return false;
			const b = PSBioBlockBounds(cur);
			let next = null;
			if (pack) {
				const block = PS_BIO_START + "\n" + pack + "\n" + PS_BIO_END;
				if (b && b.packIdx >= 0 && b.endIdx >= 0) {
					
					
					const before = cur.slice(0, b.startIdx).trimEnd();
					const after = cur.slice(b.endIdx + PS_BIO_END.length).trimStart();
					next = (before ? before + "\n" : "") + block + (after ? "\n" + after : "");
				} else if (b) {
					
					const base = cur.trimEnd();
					next = (base ? base + "\n" : "") + block;
				} else {
					
					
					
					const mIdx = cur.indexOf(PS_BIO_MARK);
					let base = cur;
					if (mIdx >= 0) {
						const rest = cur.slice(mIdx + PS_BIO_MARK.length);
						const tok = rest.trim().split(/\s+/)[0] || "";
						if (/^[A-Za-z0-9+/=]{8,}$/.test(tok)) {
							const tokIdx = rest.indexOf(tok);
							const beforePart = cur.slice(0, mIdx).trimEnd();
							const afterPart = (tokIdx >= 0 ? rest.slice(tokIdx + tok.length) : rest).trimStart();
							base = beforePart + (beforePart && afterPart ? "\n" : "") + afterPart;
						}
					}
					const trimmed = base.trimEnd();
					next = (trimmed ? trimmed + "\n" : "") + block;
				}
			} else if (cloudAccepted) {
				
				
				if (b && b.packIdx >= 0 && b.endIdx >= 0) {
					const before = cur.slice(0, b.startIdx).trimEnd();
					const after = cur.slice(b.endIdx + PS_BIO_END.length).trimStart();
					next = before + (before && after ? "\n" : "") + after;
				} else {
					const mIdx = cur.indexOf(PS_BIO_MARK);
					if (mIdx < 0) return;   
					const rest = cur.slice(mIdx + PS_BIO_MARK.length);
					const tok = rest.trim().split(/\s+/)[0] || "";
					if (!/^[A-Za-z0-9+/=]{8,}$/.test(tok)) return;   
					const tokIdx = rest.indexOf(tok);
					const beforePart = cur.slice(0, mIdx).trimEnd();
					const afterPart = (tokIdx >= 0 ? rest.slice(tokIdx + tok.length) : rest).trimStart();
					next = beforePart + (beforePart && afterPart ? "\n" : "") + afterPart;
				}
			}
			if (next == null || next === cur) return true;   
			if (next.length > PS_BIO_MAX) { this.warnBioTooBig(); return; }
			
			const comp = String.fromCharCode(9580) + LZString.compressToUTF16(next);
			const payload = (comp.length < next.length || next.startsWith(String.fromCharCode(9580))) ? comp : next;
			ServerAccountUpdate.QueueData({ Description: payload });
			Player.Description = next;
			this.bioQueued = true;
			return true;
		} catch (e) {   }
	},

	 
	warnBioTooBig() {
		const now = PSNow();
		if (this.lastBioWarnAt && now - this.lastBioWarnAt < 30000) return;
		this.lastBioWarnAt = now;
		try { PSToast(PST("bioTooBig")); } catch (e) {   }
	},

	 
	warnBioUncheckHold() {
		const now = PSNow();
		if (this.lastBioHoldWarnAt && now - this.lastBioHoldWarnAt < 30000) return;
		this.lastBioHoldWarnAt = now;
		try { PSToast(PST("bioUncheckHold")); } catch (e) {   }
	},

	 
	warnCloudSize(key, reason, partial=false) {
		const now=PSNow(), id=[this.accountNum,key,reason,this.cloudCapKB()].join("/");
		if(this.lastCloudWarnId===id && now-this.lastCloudWarnAt<30000) return;
		this.lastCloudWarnId=id;this.lastCloudWarnAt=now;
		const title=key===this.cloudKey ? PSIO("自有主存档","Main save") :
			key===this.receivedKey ? PSIO("接收的道具剧本","Received scripts") : PSIO("主存档备份","Main backup");
		const why=reason==="account" ? PSIO("本次更新需要的账号空间（含暂存分片）超过 4 MiB 保护线。","Account use including staged chunks would exceed 4 MiB.") :
			reason==="cap" ? PSIO("超过设定的分区上限 "+this.cloudCapKB()+" KiB。填 0 可取消此限制。","Exceeds the configured "+this.cloudCapKB()+" KiB cap. Set 0 to remove it.") :
			PSIO("无法在当前服务器的消息上限内完成分片。","Cannot split within the server message limit.");
		const result=partial ? PSIO("未能同步的包保留在本机，请在接收管理中核对。","Check local-only packages in received scripts.") :
			key===this.cacheKey ? PSIO("主档已提交，备份未更新。","Main save submitted. Backup unchanged.") :
			PSIO("此分区的更改未上传，请保留本机数据。","Changes to this partition were not uploaded. Keep local data.");
		try {PSUIWarnWinOpen(title+" · "+PST("warnCloudTitle"),why+" "+result);} catch {}
	},

	 
	warnQuota() {
		const now = PSNow();
		if (this.lastWarnAt && now - this.lastWarnAt < 15000) return;
		this.lastWarnAt = now;
		try { PSErr("保存失败（localStorage 配额）", PSStorage.lastError); } catch (e) {   }
		try { PSUIWarnWinOpen(PST("warnQuotaTitle"), PST("saveQuota")); } catch (e) {   }
	},
};

 
function PSBioPack(scripts) {
	try {
		if (!scripts || !scripts.length) return "";
		if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToUTF16 !== "function") return "";
		const json = JSON.stringify({ v: 1, scripts });
		return PS_BIO_MARK + PSObfuscate(LZString.compressToUTF16(json));
	} catch (e) { return ""; }
}


 
function PSBioBlockBounds(desc) {
	try {
		if (typeof desc !== "string") return null;
		const startIdx = desc.indexOf(PS_BIO_START);
		if (startIdx < 0) return null;
		const rest = desc.slice(startIdx + PS_BIO_START.length);
		let skip = 0;
		if (rest.startsWith("\r\n")) skip = 2;
		else if (rest.startsWith("\n")) skip = 1;
		else if (rest.startsWith("\\r\\n")) skip = 4;
		else if (rest.startsWith("\\n")) skip = 2;
		if (!skip) return { startIdx, packIdx: -1, endIdx: -1 };
		const packIdx = startIdx + PS_BIO_START.length + skip;
		const endIdx = desc.indexOf(PS_BIO_END, packIdx);
		return { startIdx, packIdx, endIdx };
	} catch (e) { return null; }
}


 
function PSBioUnpack(desc) {
	try {
		if (typeof desc !== "string") return null;
		let section = null;
		const b = PSBioBlockBounds(desc);
		if (b && b.packIdx >= 0 && b.endIdx >= 0) {
			
			section = desc.slice(b.packIdx, b.endIdx);
		}
		if (section == null) {
			
			const idx = desc.indexOf(PS_BIO_MARK);
			if (idx < 0) return null;
			section = desc.slice(idx);
		}
		const mIdx = section.indexOf(PS_BIO_MARK);
		if (mIdx < 0) return null;
		let encoded = section.slice(mIdx + PS_BIO_MARK.length).trim().split(/\s+/)[0] || "";
		
		while (encoded.startsWith("\\n")) encoded = encoded.slice(2);
		while (encoded.endsWith("\\n")) encoded = encoded.slice(0, -2);
		if (!encoded) return null;
		const dec = PSDeobfuscate(encoded);
		if (typeof LZString === "undefined" || !LZString || typeof LZString.decompressFromUTF16 !== "function") return null;
		const json = LZString.decompressFromUTF16(dec);
		if (!json) return null;
		const obj = JSON.parse(json);
		if (!obj || !Array.isArray(obj.scripts)) return null;
		return obj.scripts;
	} catch (e) { return null; }
}

 
function PSUTF8Bytes(str) {
	let n = 0;
	const s = String(str);
	for (let i = 0; i < s.length; i++) {
		const c = s.charCodeAt(i);
		if (c < 0x80) n += 1;
		else if (c < 0x800) n += 2;
		else if (c>=0xD800 && c<0xDC00 && s.charCodeAt(i+1)>=0xDC00 && s.charCodeAt(i+1)<0xE000) { n+=4; i++; }
		else n+=3;
	}
	return n;
}


 
function PSMeasureDataSize(data) {
	const record = {};
	const entries = [];
	const src = (data && typeof data === "object") ? data : {};
	for (const key of Object.keys(src)) {
		let bytes = NaN;
		try {
			bytes = PSUTF8Bytes(JSON.stringify(src[key]));
		} catch (e) {   }
		entries.push([key, bytes]);
	}
	entries.sort((a, b) => {
		const na = Math.round(a[1] / 100);
		const nb = Math.round(b[1] / 100);
		if (na === nb || (isNaN(na) && isNaN(nb))) return String(a[0]).localeCompare(String(b[0]));
		if (isNaN(na) || isNaN(nb)) return isNaN(nb) ? -1 : 1;
		return nb - na;
	});
	for (const [k, v] of entries) record[k] = v;
	return record;
}

 
function PSByteToKB(nByte) {
	return Math.round(nByte / 100) / 10;
}


 
function PSCloudSelfBytes() {
	try {
		if (!PSStore.state) return 0;
		const normalScripts = PSStore.state.scripts.filter((s) => !s.cloudBio && !s.pkgId);
		const payload = PSStore.encodeCloud({ v: 1, scripts: normalScripts, ui: PSStore.state.ui, cloudCapKB: PSStore.state.cloudCapKB });
		return PSUTF8Bytes(payload);
	} catch (e) { return 0; }
}


 
function PSCloudLimit() {
	try {
		if (typeof ServerSocket !== "undefined" && ServerSocket && ServerSocket.io) {
			const eng = ServerSocket.io.engine;
			if (eng) {
				
				const raw = eng._maxPayload ?? eng.maxPayload ?? (Number.isInteger(eng.L) && eng.L>=1024 ? eng.L : undefined)
					?? (eng.opts && eng.opts.maxPayload)
					?? (eng.transport && eng.transport.opts && eng.transport.opts.maxPayload);
				const n = Number(raw);
				if (isFinite(n) && n > 0) return n;
			}
		}
	} catch (e) {   }
	return PS_CLOUD_PACKET_LIMIT;
}

 
const PS_MOD_ACCOUNT_INFO = [
	{top:"ExtensionSettings",key:"PlayScriptData",zh:"PlayScript 自有主存档",en:"PlayScript main archive"},
	{top:"ExtensionSettings",key:"PlayScriptReceived",zh:"PlayScript 接收的道具剧本",en:"PlayScript received packages"},
	{top:"ExtensionSettings",key:"PlayScriptCache",zh:"PlayScript 上一版主存档",en:"PlayScript main copy"},
	{ top: "ExtensionSettings", key: "FBCWardrobe", zh: "WCE / BC-AEE 服装代码存储（扩展衣柜）", en: "WCE / BC-AEE wardrobe storage (outfit codes)" },
	{ top: "ExtensionSettings", key: "WCEOverrides", zh: "WCE 分层覆盖设置", en: "WCE layering overrides" },
	{ top: "ExtensionSettings", key: "FBC", zh: "WCE FBC 设置", en: "WCE FBC settings" },
	{ top: "ExtensionSettings", key: "AFC", zh: "AFC 私人设置（更多恋人）", en: "AFC private settings (extended lovers)" },
	{ top: "ExtensionSettings", key: "AFC_HeartLock", zh: "AFC HeartLock 心锁设置", en: "AFC HeartLock settings" },
	{ top: "ExtensionSettings", key: "EBCH", zh: "EBCH 设置", en: "EBCH settings" },
	{ top: "ExtensionSettings", key: "BCAR", zh: "BCAR 设置", en: "BCAR settings" },
	{ top: "ExtensionSettings", key: "DOGS", zh: "DOGS 狗锁设置", en: "DOGS devious lock settings" },
	{ top: "ExtensionSettings", key: "LSCG", zh: "LSCG 设置", en: "LSCG settings" },
	{ top: "ExtensionSettings", key: "MBS", zh: "MBS 设置", en: "MBS settings" },
	{ top: "ExtensionSettings", key: "MPA", zh: "MPA 设置", en: "MPA settings" },
	{ top: "ExtensionSettings", key: "Responsive", zh: "Responsive 回复增强设置", en: "Responsive settings" },
	{ top: "ExtensionSettings", key: "BCResponsiveData", zh: "BCResponsive 回复增强设置", en: "BCResponsive settings" },
	{ top: "ExtensionSettings", key: "BCNotifyPlusSetting", zh: "BCNotifyPlus 增强提示设置", en: "BCNotifyPlus settings" },
	{ top: "ExtensionSettings", key: "HSC", zh: "BC-HSC 沉浸催眠设置", en: "BC-HSC hypnosis settings" },
	{ top: "ExtensionSettings", key: "BCX", zh: "BCX 设置", en: "BCX settings" },
	{ top: "ExtensionSettings", key: "BCT", zh: "BCTweaks 设置", en: "BCTweaks settings" },
	{ top: "OnlineSharedSettings", key: "AFC", zh: "AFC 共享设置（恋人列表/心锁权限）", en: "AFC shared settings (lovers / lock permissions)" },
	{ top: "OnlineSharedSettings", key: "HSC", zh: "BC-HSC 共享设置（版本/可编辑状态）", en: "BC-HSC shared settings (version / editable state)" },
	{ top: "OnlineSharedSettings", key: "Ulist", zh: "WCE 用户列表", en: "WCE user list" },
	{ top: "OnlineSharedSettings", key: "Uwall", zh: "WCE 用户墙", en: "WCE user wall" },
	{ top: "OnlineSharedSettings", key: "AEEItemFont", zh: "BC-AEE 道具字体选择", en: "BC-AEE item font choice" },
	{ top: "OnlineSharedSettings", key: "MBS", zh: "MBS 共享设置", en: "MBS shared settings" },
	{ top: "OnlineSharedSettings", key: "MBSVersion", zh: "MBS 版本标识", en: "MBS version marker" },
	{ top: "OnlineSharedSettings", key: "WheelFortune", zh: "MBS 幸运轮设置", en: "MBS wheel of fortune settings" },
	{ top: "OnlineSharedSettings", key: "UBC", zh: "UBC 共享设置/版本标识", en: "UBC shared settings / version marker" },
	{ top: "OnlineSharedSettings", key: "ItemsAffectExpressions", zh: "BC 共享设置：道具影响表情", en: "BC shared settings: items affect expressions" },
	{ top: "OnlineSharedSettings", key: "DisablePickingLocksOnSelf", zh: "BC 共享设置：禁止在自己身上开锁", en: "BC shared settings: disable picking locks on self" },
	{ top: "OnlineSharedSettings", key: "AllowRename", zh: "BC 共享设置：允许重命名", en: "BC shared settings: allow rename" },
	{ top: "OnlineSharedSettings", key: "AllowPlayerLeashing", zh: "共享设置：允许玩家被牵引", en: "Shared settings: allow player leashing" },
	{ top: "OnlineSharedSettings", key: "AllowFullWardrobeAccess", zh: "共享设置：允许完整衣柜权限", en: "Shared settings: allow full wardrobe access" },
	{ top: "OnlineSharedSettings", key: "BlockBodyCosplay", zh: "共享设置：禁止身体 cosplay", en: "Shared settings: block body cosplay" },
	{ top: "OnlineSettings", key: "ECHO", zh: "Echo 服装/动作扩展设置", en: "Echo clothing/activity extension settings" },
	{ top: "OnlineSettings", key: "BCX", zh: "BCX 设置（在线设置存储）", en: "BCX settings (online settings storage)" },
	{ top: "OnlineSettings", key: "BCXDataCleared", zh: "BCX 数据清除标记", en: "BCX data-cleared marker" },
	{ top: "OnlineSettings", key: "BCT", zh: "BCTweaks 设置（旧版键迁移）", en: "BCTweaks settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "CRE", zh: "星涟MOD（BCMod）设置", en: "BCMod (XingLian) settings" },
	{ top: "OnlineSettings", key: "BCE", zh: "WCE 设置（旧版键迁移）", en: "WCE settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "BCEWardrobe", zh: "WCE 服装代码存储（旧版键迁移）", en: "WCE wardrobe (legacy key migration)" },
	{ top: "OnlineSettings", key: "EBCH", zh: "EBCH 设置（旧版键迁移）", en: "EBCH settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "BCAR", zh: "BCAR 设置（旧版键迁移）", en: "BCAR settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "LSCG", zh: "LSCG 设置（旧版键迁移）", en: "LSCG settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "BCResponsive", zh: "Responsive 设置（旧版键迁移）", en: "Responsive settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "BCResponsiveData", zh: "BCResponsive 设置（旧版键迁移）", en: "BCResponsive settings (legacy key migration)" },
	{ top: "OnlineSettings", key: "EnableAfkTimer", zh: "BC 设置：启用 AFK 计时器", en: "BC settings: enable AFK timer" },
	{ top: "OnlineSettings", key: "RespondRemoteModListQueries", zh: "BC 设置：响应远程 MOD 列表查询", en: "BC settings: respond remote mod list queries" },
	{ top: "OnlineSettings", key: "AutoBanBlackList", zh: "BC 设置：自动封禁黑名单", en: "BC settings: auto ban blacklist" },
	{ top: "OnlineSettings", key: "AutoBanGhostList", zh: "BC 设置：自动封禁幽灵名单", en: "BC settings: auto ban ghost list" },
	{ top: "OnlineSettings", key: "DisableAnimations", zh: "BC 设置：禁用动画", en: "BC settings: disable animations" },
	{ top: "", key: "ECHO_INFO2", zh: "Echo 服装/动作扩展信息", en: "Echo clothing/activity extension info" },
];

function PSCloudLabel(info) {
	if (!info) return "?";
	return PSUI.lang === "en" ? info.en : info.zh;
}

 
function PSCloudKeyLabel(key) {
	const m = {
		PlayScriptData: PST("cloudKeyPlayScript"),
		Description: PST("cloudKeyDescription"),
		ExtensionSettings: PST("cloudKeyExtensionSettings"),
		OnlineSharedSettings: PST("cloudKeyOnlineSharedSettings"),
		Lovership: PST("cloudKeyLovership"),
		Ownership: PST("cloudKeyOwnership"),
		PrivateCharacter: PST("cloudKeyPrivateCharacter"),
	};
	const topHit = PS_MOD_ACCOUNT_INFO.find((x) => x.top === "" && x.key === key);
	if (topHit) return PSCloudLabel(topHit);
	if (Object.hasOwn(m,key)) return m[key];
	const k = String(key || "");
	if (k.startsWith("AFC")) return PST("cloudKeyAFC");
	if (k.startsWith("HL") || k.startsWith("HeartLock")) return PST("cloudKeyHeartLock");
	if (k.startsWith("LSCG")) return PST("cloudKeyLSCG");
	return PST("cloudKeyOther", k || "?");
}

 
function PSCloudNestedKeyLabel(top, key) {
	const hit = PS_MOD_ACCOUNT_INFO.find((x) => x.top === top && x.key === key);
	if (hit) return PSCloudLabel(hit);
	const k = String(key || "");
	if (top === "ExtensionSettings") {
		if (k.startsWith("AFC") && k.includes("HeartLock")) return PST("cloudKeyHeartLock");
		if (k.startsWith("AFC")) return PST("cloudKeyAFC");
		if (k.startsWith("FBC")) return PST("cloudKeyWCE", k);
		if (k.startsWith("WCE")) return PST("cloudKeyWCE", k);
	}
	if (top === "OnlineSharedSettings") {
		if (k.startsWith("AFC")) return PST("cloudKeyAFC");
	}
	if (top === "OnlineSettings") {
		if (k.startsWith("ECHO")) return PST("cloudKeyEcho", k);
	}
	return PST("cloudKeyNested", top + "." + k);
}

const PSDetailLabels={
	ArousalSettings:["唤起设置","Arousal settings"],ChatSettings:["聊天设置","Chat settings"],NotificationSettings:["通知设置","Notifications"],
	GraphicsSettings:["画面设置","Graphics"],ImmersionSettings:["沉浸设置","Immersion settings"],GameplaySettings:["游戏设置","Gameplay"],
	ChatSearchSettings:["房间搜索设置","Room search"],GenderSettings:["性别设置","Gender settings"],RestrictionSettings:["限制设置","Restrictions"],
	AudioSettings:["声音设置","Audio"],MemberNumber:["玩家编号","Member number"],Name:["角色名","Character name"],Nickname:["昵称","Nickname"],
	AccountName:["登录账号","Account name"],Appearance:["角色外观","Appearance"],InventoryData:["物品栏","Inventory"],Crafting:["自制物品","Crafting"],
	FriendList:["好友列表","Friends"],WhiteList:["白名单","Whitelist"],BlackList:["黑名单","Blacklist"],GhostList:["屏蔽列表","Ghost list"],
	Wardrobe:["衣柜","Wardrobe"],Log:["游戏记录","Game log"],Money:["货币","Money"],Skill:["技能","Skills"],Reputation:["声望","Reputation"],
};
const PSDetailGroups=["ExtensionSettings","OnlineSettings","OnlineSharedSettings"];
const PSDetailShard=/^(PlayScript(?:Data|Received|Cache))_[ab]_\d+$/;
const PSDetailBytes=v=>v===undefined?0:PSUTF8Bytes(JSON.stringify(v));
const PSDetailOwn=k=>[PSStore.cloudKey,PSStore.receivedKey,PSStore.cacheKey].includes(k);

function PSDetailDescription(raw) {
	if (typeof raw!=="string") return null;
	if (raw.charCodeAt(0)!==9580) return raw;
	try { return LZString.decompressFromUTF16(raw.slice(1)); } catch { return null; }
}


function PSDetailSource() {
	const uid=PSStore.accountNum, login=PSStore.lastLoginData;
	if (typeof Player!=="undefined" && Player?.CharacterID==="") return {};
	const live=typeof Player!=="undefined" && Player && Player.MemberNumber===uid && Player.CharacterID;
	if (login?.MemberNumber && login.MemberNumber!==uid || typeof Player!=="undefined" && Player?.MemberNumber && Player.MemberNumber!==uid) return {};
	const data={...login};
	if (live) {
		for (const top of PSDetailGroups) if (Player[top] && typeof Player[top]==="object") data[top]=Player[top];
		if (typeof Player.Description==="string" && PSDetailDescription(data.Description)!==Player.Description) {
			data.Description=Player.Description;
		}
	}
	return data;
}

function PSDetailNative(top,k) {
	if (top==="OnlineSettings") return typeof PreferenceOnlineSettingsValidate!=="undefined" && Object.hasOwn(PreferenceOnlineSettingsValidate,k)
		|| ["EnableAfkTimer","RespondRemoteModListQueries","AutoBanBlackList","AutoBanGhostList","DisableAnimations"].includes(k);
	if (top==="OnlineSharedSettings") return typeof PreferenceOnlineSharedSettingsValidate!=="undefined" && Object.hasOwn(PreferenceOnlineSharedSettingsValidate,k)
		|| ["GameVersion","ItemsAffectExpressions","DisablePickingLocksOnSelf","AllowRename","AllowPlayerLeashing","AllowFullWardrobeAccess","BlockBodyCosplay"].includes(k);
	return false;
}

function PSDetailGroup(top,k) {
	if (!k) {
		if (top==="PlayScriptData") return "PlayScript";
		if (top==="ECHO_INFO2") return "Echo";
		return /^(AFC|HL|HeartLock|LSCG)/.exec(top)?.[1] || "BC";
	}
	if (PSDetailNative(top,k)) return "BC";
	if (top==="ExtensionSettings" && PSDetailOwn(k)) return "PlayScript";
	for (const [rx,name] of [[/^(?:WCE|FBC|BCE(?:Wardrobe)?$|Ulist$|Uwall$)/,"WCE"],[/^AEE/,"BC-AEE"],[/^ECHO/,"Echo"],[/^(?:BCResponsive|Responsive)/,"Responsive"]]) if(rx.test(k)) return name;
	return /^(AFC|BCX|BCT|MBS|LSCG|BCAR|EBCH|MPA|HSC|UBC|DOGS|CRE|BCNotifyPlus)/.exec(k)?.[1] || k;
}

function PSCloudDetailEntries() {
	const out=[],data=PSDetailSource();
	const add=(top,sub,value,parts,broken=false)=>{
		const key=sub==null?top:top+"."+sub;
		if (value===undefined && !broken) return;
		let label=sub==null?PSCloudKeyLabel(top):PSCloudNestedKeyLabel(top,sub);
		if (sub==null && Object.hasOwn(PSDetailLabels,top)) label=PSIO(...PSDetailLabels[top]);
		else if (label===PST("cloudKeyOther",key)) label=PSIO("账号字段","Account field");
		else if (label===key) label=PSDetailNative(top,sub)?PSIO("BC 原版设置","BC setting"):
			PSIO("未识别的插件设置","Unrecognized mod setting");
		const bytes=broken?null:PSDetailBytes(value);
		
		const stored=PSDetailBytes(parts)-2;
		out.push({top,sub,key,label,group:PSDetailGroup(top,sub),value,bytes,stored,broken,parts:Object.keys(parts).length});
	};
	for (const [top,val] of Object.entries(data)) {
		if (!PSDetailGroups.includes(top) || !val || typeof val!=="object" || Array.isArray(val)) {
			add(top,null,val,{[top]:val});continue;
		}
		const ext=top==="ExtensionSettings";
		for (const [k,raw] of Object.entries(val)) {
			const shard=ext && PSDetailShard.exec(k);
			if (shard && Object.hasOwn(val,shard[1])) continue;
			const parts={[k]:raw},own=ext && PSDetailOwn(k);
			if (own) for (const name of Object.keys(val)) if (PSDetailShard.exec(name)?.[1]===k) parts[name]=val[name];
			const value=own ? PSStore.partitionRaw(val,k) : raw;
			add(top,k,value,parts,own && value==null && raw!=null);
		}
	}
	return out.sort((a,b)=>b.stored-a.stored || a.key.localeCompare(b.key));
}


 
function PSCloudInfo() {
	let snap = PSStore.lastAccountSnapshot;
	if (!snap && PSStore.lastLoginData) {
		
		try {
			const keys = PSMeasureDataSize(PSStore.lastLoginData);
			let total = 0, selfBytes = 0;
			for (const k of Object.keys(keys)) {
				const b = keys[k];
				if (!isNaN(b)) {
					total += b;
					if (k === PSStore.cloudKey) selfBytes = b;
				}
			}
			snap = PSStore.lastAccountSnapshot = { total, self: selfBytes, keys };
		} catch (e) { snap = null; }
	}
	if (!snap) snap = { total: null, self: null, keys: null };
	const limit = PS_ACCOUNT_LIMIT;
	const ext=typeof Player!=="undefined" && Player?.ExtensionSettings;
	const bytes=k=>PSUTF8Bytes(PSStore.partitionRaw(ext,k) || "");
	const count=k=>Number(/^ps4:[ab]:(\d+):/.exec(ext?.[k])?.[1]) || (ext?.[k]?1:0);
	let extensionChars = 0, extensionBytes = 0;
	try {
		const es = (typeof Player !== "undefined" && Player && typeof Player.ExtensionSettings === "object" && Player.ExtensionSettings) ? Player.ExtensionSettings : {};
		const json = JSON.stringify(es);
		extensionChars = json.length;
		extensionBytes = PSUTF8Bytes(json);
	} catch (e) {   }
	const used=snap.total==null?null:PSStore.accountBytes(ext || PSStore.lastLoginData?.ExtensionSettings);
	return {
		limit,
		packetLimit:PSCloudLimit(), keyBudget:PSStore.cloudBudget(),
		parts:{main:count(PSStore.cloudKey),received:count(PSStore.receivedKey),cache:count(PSStore.cacheKey)},
		received:bytes(PSStore.receivedKey), cache:bytes(PSStore.cacheKey),
		used,
		available: used==null ? null : Math.max(0,limit-used),
		self: ext?.[PSStore.cloudKey]!=null ? bytes(PSStore.cloudKey) : (snap.self != null ? snap.self : PSCloudSelfBytes()),
		capKB: PSStore.cloudCapKB(),
		keys: snap.keys ? {...snap.keys,...PSMeasureDataSize(Object.fromEntries(Object.entries(PSDetailSource()).filter(([k])=>PSDetailGroups.includes(k) || k==="Description")))} : null,
		extensionChars,
		extensionBytes,
	};
}


 
function PSCloudBioUsage() {
	const total = PS_BIO_MAX;
	try {
		if (typeof Player === "undefined" || !Player || typeof Player.Description !== "string") return { used: null, pluginUsed: null, total };
		const desc = Player.Description;
		const b = PSBioBlockBounds(desc);
		if (!b || b.packIdx < 0 || b.endIdx < 0) return { used: desc.length, pluginUsed: 0, total };
		const section = desc.slice(b.packIdx, b.endIdx);
		let pluginUsed = Math.max(0, section.length);
		
		if (section.endsWith("\r\n")) pluginUsed -= 2;
		else if (section.endsWith("\n")) pluginUsed -= 1;
		else if (section.endsWith("\\n")) pluginUsed -= 2;
		return { used: desc.length, pluginUsed: Math.max(0, pluginUsed), total };
	} catch (e) { return { used: null, pluginUsed: null, total }; }
}

 
function PSCloudScriptIds() {
	const out = new Set();
	try {
		const raw = PSStore.mainRaw();
		if (typeof raw === "string" && raw) {
			const state = PSStore.joinReceived(PSStore.readCloud(raw),PSStore.lastLoginData.ExtensionSettings);
			if (state && Array.isArray(state.scripts)) for (const s of state.scripts) if (s && s.id) out.add(s.id);
		}
	} catch (e) {   }
	return out;
}

 
function PSScriptIsCloud(sc) {
	if (!sc) return false;
	if (sc.cloudBio) return true;
	return PSCloudScriptIds().has(sc.id);
}

 
function PSScriptStorage(sc) {
	if (!sc) return "unknown";
	if (PSStore.accountNum && !PSStore.cloudReady) return "local";
	if (sc.cloudBio) return "bio";
	if (!PSStore.cloudInfoReady) return "unknown";
	return PSStore.cloudScriptIds.has(sc.id) ? "cloud" : "local";
}

 
function PSMakeDemoScript() {
	return {
		id: "demo1",
		name: "示例：苹果",
		keyword: "苹果",
		matchMode: "contains",
		caseSensitive: false,
		triggerWho: "self",
		cooldown: 10,
		onRetrigger: "ignore",
		enabled: true,
		actionEnabled: false,
		actionName: "",
		actionGroup: "any",
		actionTarget: "others",
		roomTrigger: false,
		roomTriggerOnReconnect: true,
		playerTrigger: false,
		playerTarget: 0,
		playerTargets: [],
		timeTrigger: false,
		timeRules: [],
		orgasmTrigger: false,
		orgasmDenyTrigger: false,
		interactTrigger: false,
		interactActions: [],
		cloudBio: false,
		nodes: [
			{ id: "demo1n1", type: "rp", text: "从怀里掏出一个红苹果，在手里抛了抛", delay: 0.5, enabled: true },
			{ id: "demo1n2", type: "narr", text: "一阵清甜的果香在空气中弥漫开来", delay: 2, enabled: true },
			{ id: "demo1n3", type: "chat", text: "这苹果可甜了，要尝尝吗？", delay: 1, enabled: true },
			{ id: "demo1n4", type: "action", text: "<nick>咔嚓咬了一口苹果，汁水四溅", delay: 1.5, enabled: true },
		],
	};
}

 

 

function PSFolders() {
	if (!PSStore.state) return [];
	if (!Array.isArray(PSStore.state.folders)) PSStore.state.folders = [];
	return PSStore.state.folders;
}

function PSFolderById(id) {
	if (typeof id !== "string" || !id) return null;
	return PSFolders().find((f) => f && f.id === id) || null;
}

 
function PSFolderChildren(parentId) {
	const pid = (typeof parentId === "string" && parentId) ? parentId : null;
	return PSFolders().filter((f) => f && (f.parentId || null) === pid);
}

 
function PSFolderDepth(id) {
	let depth = 1;
	let cur = PSFolderById(id);
	const seen = new Set();
	while (cur && cur.parentId && !seen.has(cur.id)) {
		seen.add(cur.id);
		cur = PSFolderById(cur.parentId);
		if (!cur) break;
		depth++;
	}
	return depth;
}

 
function PSFolderSubtreeHeight(id) {
	let max = 0;
	const walk = (fid, d) => {
		if (d > max) max = d;
		for (const c of PSFolderChildren(fid)) walk(c.id, d + 1);
	};
	walk(id, 0);
	return max;
}

 
function PSFolderPath(id) {
	const out = [];
	let cur = PSFolderById(id);
	const seen = new Set();
	while (cur && !seen.has(cur.id)) {
		seen.add(cur.id);
		out.unshift(cur.name || "");
		cur = cur.parentId ? PSFolderById(cur.parentId) : null;
	}
	return out;
}

 
function PSFolderSubtreeIds(id) {
	const out = [];
	const stack = [id];
	const seen = new Set();
	while (stack.length) {
		const cur = stack.pop();
		if (!cur || seen.has(cur)) continue;
		seen.add(cur);
		out.push(cur);
		for (const c of PSFolderChildren(cur)) stack.push(c.id);
	}
	return out;
}

 
function PSFolderScripts(id, deep) {
	const ids = new Set(deep === false ? [id] : PSFolderSubtreeIds(id));
	return (PSStore.state && Array.isArray(PSStore.state.scripts) ? PSStore.state.scripts : [])
		.filter((s) => s && ids.has(s.folderId || ""));
}

 
function PSFolderAggState(id) {
	const list = PSFolderScripts(id, true);
	if (!list.length) return "empty";
	let on = 0;
	for (const s of list) if (s.enabled !== false) on++;
	return on === 0 ? "none" : (on === list.length ? "all" : "partial");
}

 
function PSFolderSetEnabled(id, enabled) {
	const list = PSFolderScripts(id, true);
	if (!list.length) return 0;
	for (const s of list) s.enabled = enabled !== false;
	PSStore.requestSave();
	return list.length;
}

function PSFolderAdd(parentId, name) {
	const folders = PSFolders();
	if (folders.length >= PS_MAX_FOLDERS) { PSToast(PST("toastMaxFolders", PS_MAX_FOLDERS)); return null; }
	const pid = PSFolderById(parentId) ? parentId : null;
	if (pid && PSFolderDepth(pid) >= PS_MAX_FOLDER_DEPTH) { PSToast(PST("toastFolderDepth", PS_MAX_FOLDER_DEPTH)); return null; }
	const f = { id: PSUid("f"), name: String(name ?? "").slice(0, 64) || PST("untitledFolder"), parentId: pid, kind: "normal" };
	folders.push(f);
	PSStore.requestSave();
	PSToast(PST("toastFolderAdded"));
	return f;
}

function PSFolderRename(id, name) {
	const f = PSFolderById(id);
	if (!f) return false;
	f.name = String(name ?? "").slice(0, 64) || PST("untitledFolder");
	PSStore.requestSave();
	return true;
}

 
function PSFolderMove(id, newParentId) {
	const f = PSFolderById(id);
	if (!f) return false;
	const pid = PSFolderById(newParentId) ? newParentId : null;
	if (pid === id) return false;
	if (pid && PSFolderSubtreeIds(id).includes(pid)) return false;
	if (pid && (PSFolderDepth(pid) + PSFolderSubtreeHeight(id)) >= PS_MAX_FOLDER_DEPTH) {
		PSToast(PST("toastFolderDepth", PS_MAX_FOLDER_DEPTH));
		return false;
	}
	f.parentId = pid;
	PSStore.requestSave();
	return true;
}

 
function PSFolderDelete(id) {
	const f = PSFolderById(id);
	if (!f) return false;
	PSStore.snapshot("delete");
	const parentId = f.parentId || null;
	for (const c of PSFolderChildren(id)) c.parentId = parentId;
	const scripts = PSStore.state && Array.isArray(PSStore.state.scripts) ? PSStore.state.scripts : [];
	for (const s of scripts) if (s && s.folderId === id) s.folderId = parentId;
	PSStore.state.folders = PSFolders().filter((x) => x.id !== id);
	PSStore.requestSave();
	PSToast(PST("toastFolderDeleted"));
	return true;
}

 
function PSScriptHidden(sc) {
	const f = sc ? PSFolderById(sc.folderId) : null;
	return !!(f && f.kind === "hidden");
}

 

function PSFindScript(id) {
	if (!PSStore.state) return null;
	return PSStore.state.scripts.find((s) => s.id === id) || null;
}

function PSAddScript(name, keyword) {
	if (PSStore.state.scripts.length >= PS_MAX_SCRIPTS) { PSToast(PST("toastMaxScripts", PS_MAX_SCRIPTS)); return null; }
	const s = {
		id: PSUid("s"),
		graphVersion: 1, graphEntry: { startNodeId: null },
		name: String(name ?? "").slice(0, 64) || "未命名剧本",
		keyword: String(keyword ?? "").slice(0, PS_MAX_KEYWORD),
		matchMode: "contains",
		caseSensitive: false,
		triggerWho: "self",
		cooldown: 10,
		onRetrigger: "ignore",
		enabled: true,
		actionEnabled: false,
		actionName: "",
		actionGroup: "any",
		actionTarget: "others",
		roomTrigger: false,
		roomTriggerOnReconnect: true,
		playerTrigger: false,
		playerTarget: 0,
		playerTargets: [],
		timeTrigger: false,
		timeRules: [],
		orgasmTrigger: false,
		orgasmDenyTrigger: false,
		interactTrigger: false,
		interactActions: [],
		cloudBio: false,
		itemEvent: "",     
		triggers: [],      
		entries: [],       
		nodes: [],
	};
	PSStore.state.scripts.push(s);
	PSStore.requestSave();
	PSToast(PST("toastScriptAdded"));
	return s;
}

function PSDeleteScript(id) {
	if (PSFindScript(id)) PSStore.snapshot("delete");
	const before = PSStore.state.scripts.length;
	PSStore.state.scripts = PSStore.state.scripts.filter((s) => s.id !== id);
	if (PSStore.state.scripts.length === before) return false;
	if (PSUI.selScriptId === id) { PSUI.selScriptId = null; PSUI.selNodeId = null; }
	PSStore.requestSave();
	PSDurationRefresh();
	PSToast(PST("toastScriptDeleted"));
	return true;
}

function PSDuplicateScript(id) {
	const sc = PSFindScript(id);
	if (!sc) return null;
	if (PSStore.state.scripts.length >= PS_MAX_SCRIPTS) { PSToast(PST("toastMaxScripts", PS_MAX_SCRIPTS)); return null; }
	const copy = PSDeepClone(sc);
	const plan = PSCopyPlan(sc);
	for (const ref of PSLinkTargets(copy,PSStore.state.scripts)) if (ref.id===sc.id) PSApplyScriptRef(ref,plan.id,plan);
	PSApplyCopyIds(copy,plan);
	const idx = PSStore.state.scripts.indexOf(sc);
	PSStore.state.scripts.splice(idx + 1, 0, copy);
	PSDurationRefresh();
	PSStore.requestSave();
	PSToast(PSSCAHasTrigger(copy) ? PSIO("副本已停用，保留原 UUID。请检查入口和 Craft 绑定后再启用。","Copy disabled. Check its SCA UUID and Craft binding before enabling.") : PST("toastDup"));
	return copy;
}

 
function PSMoveScriptTo(scriptId, folderId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return false;
	const target = PSFolderById(folderId) ? folderId : null;
	if ((sc.folderId || null) === target) return false;
	sc.folderId = target;
	PSStore.requestSave();
	PSToast(PST("toastScriptMoved"));
	return true;
}

 
function PSCopyScriptTo(scriptId, folderId) {
	const copy = PSDuplicateScript(scriptId);
	if (!copy) return null;
	copy.folderId = PSFolderById(folderId) ? folderId : null;
	PSStore.requestSave();
	if (!PSSCAHasTrigger(copy)) PSToast(PST("toastScriptCopied"));
	return copy;
}

function PSEntriesOverLimit(sc) {
	return Array.isArray(sc?.entries) && sc.entries.length > PS_MAX_ENTRIES;
}

 
function PSUpdateScript(id, patch) {
	const sc = PSFindScript(id);
	if (!sc || !patch || typeof patch !== "object") return false;
	
	if (PSEntriesOverLimit(patch)) { PSToast(PST("toastMaxEntries", PS_MAX_ENTRIES)); return false; }
	PSHistoryTouch(sc, "script:" + id);
	if ("name" in patch) sc.name = String(patch.name ?? "").slice(0, 64) || "未命名剧本";
	if ("keyword" in patch) sc.keyword = String(patch.keyword ?? "").slice(0, PS_MAX_KEYWORD);
	if ("matchMode" in patch) sc.matchMode = patch.matchMode === "exact" ? "exact" : "contains";
	if ("caseSensitive" in patch) sc.caseSensitive = !!patch.caseSensitive;
	if ("triggerWho" in patch) sc.triggerWho = ["self", "anyone", "others"].includes(patch.triggerWho) ? patch.triggerWho : "self";
	if ("sharedCooldown" in patch) sc.sharedCooldown=patch.sharedCooldown===true;
	if ("cooldown" in patch) sc.cooldown = PSClamp(Number(patch.cooldown) || 0, 0, PS_MAX_DELAY);
	if ("onRetrigger" in patch) sc.onRetrigger = ["ignore", "restart", "queue"].includes(patch.onRetrigger) ? patch.onRetrigger : "ignore";
	if ("enabled" in patch) sc.enabled = patch.enabled !== false;
	if ("actionEnabled" in patch) sc.actionEnabled = !!patch.actionEnabled;
	if ("actionName" in patch) sc.actionName = String(patch.actionName ?? "").slice(0, 64);
	if ("actionGroup" in patch) sc.actionGroup = PSActBaseGroup(String(patch.actionGroup ?? "any").slice(0, 64)) || "any";
	if ("actionTarget" in patch) sc.actionTarget = patch.actionTarget === "self" ? "self" : "others";
	if ("roomTrigger" in patch) sc.roomTrigger = !!patch.roomTrigger;
	if ("roomTriggerOnReconnect" in patch) sc.roomTriggerOnReconnect = !!patch.roomTriggerOnReconnect;
	if ("playerTrigger" in patch) sc.playerTrigger = !!patch.playerTrigger;
	if ("playerTarget" in patch) {
		
		const n = Number(patch.playerTarget) || 0;
		sc.playerTargets = (n > 0) ? [n] : [];
		sc.playerTarget = sc.playerTargets[0] || 0;
	}
	if ("playerTargets" in patch) {
		sc.playerTargets = Array.isArray(patch.playerTargets)
			? patch.playerTargets.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50)
			: [];
		sc.playerTarget = sc.playerTargets[0] || 0;
	}
	if ("timeTrigger" in patch) sc.timeTrigger = !!patch.timeTrigger;
	if ("timeRules" in patch) sc.timeRules = PSNormalizeTimeTriggerRules(patch.timeRules);
	if ("orgasmTrigger" in patch) sc.orgasmTrigger = !!patch.orgasmTrigger;
	if ("orgasmDenyTrigger" in patch) sc.orgasmDenyTrigger = !!patch.orgasmDenyTrigger;
	if ("interactTrigger" in patch) sc.interactTrigger = !!patch.interactTrigger;
	if ("interactActions" in patch) sc.interactActions = PSInteractNormalizeActions(patch.interactActions);
	if ("cloudBio" in patch) sc.cloudBio = !!patch.cloudBio;
	if ("kind" in patch) {
		sc.kind = patch.kind === "item" ? "item" : "normal";
		if (sc.kind !== "item") sc.itemBind = null;
		for (const n of sc.nodes) if (n.type==="outfit") n.outfitSafety=PSOutfitMode(sc,n.outfitSafety);
	}
	if ("itemBind" in patch) sc.itemBind = PSNormalizeItemBind(patch.itemBind);
	if ("itemNoItem" in patch) sc.itemNoItem = !!patch.itemNoItem;
	if ("itemEvent" in patch) sc.itemEvent = PS_ITEM_EVENTS.includes(patch.itemEvent) ? patch.itemEvent : "";
	if ("triggers" in patch) sc.triggers = PSInitTriggers(patch.triggers);
	if ("vars" in patch) sc.vars = PSInitVars(patch.vars);
	if ("legacyPromptDone" in patch) sc.legacyPromptDone = !!patch.legacyPromptDone;
	if (typeof patch.graphEntry?.enabled==="boolean") {
		if (patch.graphEntry.enabled) delete sc.graphEntry.enabled;
		else sc.graphEntry.enabled=false;
	}
	if ("entries" in patch) sc.entries = Array.isArray(patch.entries) ? patch.entries.filter((e) => e && typeof e.id === "string").map((e) => ({
		id: String(e.id),
		name: String(e.name || "").slice(0, 40),
		...(e.enabled===false ? {enabled:false} : {}),
		startNodeId: (typeof e.startNodeId === "string" && e.startNodeId) ? e.startNodeId : null,
		onRetrigger: ["ignore", "restart", "queue"].includes(e.onRetrigger) ? e.onRetrigger : "ignore",
		ex: e.ex != null && Number.isFinite(Number(e.ex)) ? Number(e.ex) : null,
		ey: e.ey != null && Number.isFinite(Number(e.ey)) ? Number(e.ey) : null,
		verticalX: Number.isFinite(e.verticalX) ? e.verticalX : null,
		verticalY: Number.isFinite(e.verticalY) ? e.verticalY : null,
		triggers: PSInitTriggers(e.triggers),
	})) : [];
	if ("entries" in patch && sc.entries.length) {
		if (sc.graphVersion===1) sc.graphEntry.startNodeId=null;
		delete sc.graphEntry.enabled; 
	}
	if ("entries" in patch || "graphEntry" in patch) PSPruneDisabledEntries(sc);
	if ("itemBind" in patch || "itemNoItem" in patch) { try { PSScheduleItemCheck(0); } catch (e) {   } }
	PSDurationRefresh();
	PSStore.requestSave();
	return true;
}

 

function PSAddNode(scriptId, node, atIdx) {
	if (node && !PSCheckVarInputs(node)) return null;
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	if (sc.nodes.length >= PS_MAX_NODES) { PSToast(PST("toastMaxNodes", PS_MAX_NODES)); return null; }
	const n = {
		id: PSUid("n"),
		type: PSTypeNames.includes(node && node.type) ? node.type : "chat",
		text: String((node && node.text) ?? "").slice(0, PSNodeTextCap(PSTypeNames.includes(node && node.type) ? node.type : "chat")),
		delay: PSClamp(Number((node && node.delay) || 0) || 0, 0, PS_MAX_DELAY),
		enabled: !node || node.enabled !== false,
		force: !!(node && node.force),
		outfitTarget: (node && node.outfitTarget === "self") ? "self" : "target",
		...PSOutfitSelection(node),
		outfitClothes: PSOutfitFlagsFromNode(node).outfitClothes,
		outfitBody: PSOutfitFlagsFromNode(node).outfitBody,
		outfitItems: PSOutfitFlagsFromNode(node).outfitItems,
		outfitCos: PSOutfitFlagsFromNode(node).outfitCos,
		outfitLocks: !!(node && node.outfitLocks),
		outfitItemsMode: (node && node.outfitItemsMode === "override") ? "override" : "add",   
		outfitSafety: PSOutfitMode(sc,node?.outfitSafety),   
		outfitGroups: (node && Array.isArray(node.outfitGroups)) ? node.outfitGroups.filter((g) => typeof g === "string") : null,
		timeRules: PSNormalizeTimeRules(node && node.timeRules),
		varOp: ((node || {}).varOp === "add" || (node || {}).varOp === "sub" || (node || {}).varOp === "random" || (node || {}).varOp === "resetlottery" || node?.varOp === "lastlottery" || (node || {}).varOp === "calc") ? (node || {}).varOp : "set",
		varScope: ((node || {}).varScope === "run" || (node || {}).varScope === "script" || (node || {}).varScope === "folder" || (node || {}).varScope === "global") ? (node || {}).varScope : "script",
		varName: String((node || {}).varName || "").slice(0, 32),
		varValue: Number((node || {}).varValue) || 0,
		varCalcOp: ["+","-","*","/"].includes(node?.varCalcOp) ? node.varCalcOp : "+",
		varCalcRightKind: ["var","random"].includes(node?.varCalcRightKind) ? node.varCalcRightKind : "value",
		varCalcRightVar: String(node?.varCalcRightVar || "").slice(0,32),
		varCalcRightValue: Number(node?.varCalcRightValue) || 0,
		varCalcMinKind: node?.varCalcMinKind==="var"?"var":"value",
		varCalcMaxKind: node?.varCalcMaxKind==="var"?"var":"value",
		varCalcMinValue: Number(node?.varCalcMinValue) || 0,
		varCalcMaxValue: PSRangeMax(node?.varCalcMaxValue),
		varCalcMinVar: String(node?.varCalcMinVar || "").slice(0,32),
		varCalcMaxVar: String(node?.varCalcMaxVar || "").slice(0,32),
		varTargetNode: (typeof (node || {}).varTargetNode === "string" && (node || {}).varTargetNode) ? (node || {}).varTargetNode : null,
		...PSVarExtraFields(node),
		varLeft: String((node || {}).varLeft || "").slice(0, 32),
		varLeft2: String((node || {}).varLeft2 || "").slice(0, 32),
		varRightKind: (node || {}).varRightKind === "var" ? "var" : "value",
		varRightVar: String((node || {}).varRightVar || "").slice(0, 32),
		varRightValue: Number((node || {}).varRightValue) || 0,
		varGtId: (typeof (node || {}).varGtId === "string" && (node || {}).varGtId) ? (node || {}).varGtId : null,
		varLtId: (typeof (node || {}).varLtId === "string" && (node || {}).varLtId) ? (node || {}).varLtId : null,
		varEqId: (typeof (node || {}).varEqId === "string" && (node || {}).varEqId) ? (node || {}).varEqId : null,
		lotteryVar: String((node || {}).lotteryVar || "").slice(0, 32),
		nx: (node && node.nx !== null && node.nx !== undefined && node.nx !== "" && Number.isFinite(Number(node.nx))) ? Number(node.nx) : null,
		ny: (node && node.ny !== null && node.ny !== undefined && node.ny !== "" && Number.isFinite(Number(node.ny))) ? Number(node.ny) : null,
		extraIds: Array.isArray((node || {}).extraIds) ? (node || {}).extraIds.filter((x) => typeof x === "string") : [],
		callScriptId: (node && typeof node.callScriptId === "string" && node.callScriptId) ? node.callScriptId : null,
		callScriptName:String(node?.callScriptName || PSFindScript(node?.callScriptId)?.name || "").slice(0,64),
		...(PSHandshake(node?.handshake)?{handshake:PSHandshake(node.handshake)}:{}),
		callMode: (node && (node.callMode === "wait" || node.callMode === "tail")) ? node.callMode : "parallel",
		callArgs: (node && typeof node.callArgs === "string") ? node.callArgs.slice(0, 2000) : "",
		callBranches: (node && Array.isArray(node.callBranches)) ? node.callBranches.filter((b) => b && typeof b.exitId === "string").map((b) => ({ exitId: b.exitId, nextId: (typeof b.nextId === "string" && b.nextId) ? b.nextId : null })).slice(0, 30) : [],
		callFallbackId: (node && typeof node.callFallbackId === "string" && node.callFallbackId) ? node.callFallbackId : null,
		nextId: (node && typeof node.nextId === "string" && node.nextId) ? node.nextId : null,
		yesId: (node && typeof node.yesId === "string" && node.yesId) ? node.yesId : null,
		noId: (node && typeof node.noId === "string" && node.noId) ? node.noId : null,
		judgeType: PSNormalizeJudgeType(node && node.judgeType),
		coinYesIs: (node && node.coinYesIs === "tails") ? "tails" : "heads",
		diceExpr: PSValidDiceExpr(node && node.diceExpr) ? String(node.diceExpr).trim() : (node?.judgeType==="dice"?"1d20":"1d6"),
		diceRule: (node && node.diceRule === "lte") ? "lte" : "gte",
		diceThreshold: PSClamp(Number((node && node.diceThreshold) || 4), 1, 100000),
		showResult: !!(node && node.showResult === true),
		stop: !!(node && node.stop),
		judgeLineType: (node && ["chat", "rp", "narr", "action"].includes(node.judgeLineType)) ? node.judgeLineType : "chat",
		diceBranches: PSNormalizeDiceBranches(node && node.diceBranches),
		playerIds: PSNormalizePlayerIds(node && node.playerIds),
		playerBranches: PSNormalizePlayerBranches(node && node.playerBranches),
		relationBranches: PSNormalizeRelationBranches(node && node.relationBranches),
		roomBranches: PSNormalizeRoomBranches(node && node.roomBranches),
		countMode: (node && node.countMode === "interact") ? "interact" : ((node && node.countMode === "orgasm") ? "orgasm" : ((node && node.countMode === "node") ? "node" : "script")),
		countScriptId: (node && typeof node.countScriptId === "string" && node.countScriptId) ? node.countScriptId : null,
		countInteractActions: PSInteractNormalizeActions(node && node.countInteractActions),
		countValue: Math.max(0, Number((node && node.countValue) || 0)),
		countAutoReset: !!(node && node.countAutoReset),
		countResetSecs: PSClamp(Number((node && node.countResetSecs) || 86400), 1, 315360000),
		countNextResetAt: (node && typeof node.countNextResetAt === "number") ? node.countNextResetAt : null,
		countOrgasmBaseline: (node && typeof node.countOrgasmBaseline === "number") ? node.countOrgasmBaseline : null,
		countBranches: PSNormalizeCountBranches(node && node.countBranches),
		lotteryBalls: PSNormalizeLotteryBalls(node && node.lotteryBalls),
		lotteryEmptyId: (node && typeof node.lotteryEmptyId === "string" && node.lotteryEmptyId) ? node.lotteryEmptyId : null,
		lotteryDrawn: PSNormalizeLotteryDrawn(node && node.lotteryDrawn),
		lotteryAutoReset: !!(node && node.lotteryAutoReset),
		lotteryResetSecs: PSClamp(Number((node && node.lotteryResetSecs) || 86400), 1, 315360000),
		lotteryNextResetAt: (node && typeof node.lotteryNextResetAt === "number") ? node.lotteryNextResetAt : null,
		elseId: (node && typeof node.elseId === "string" && node.elseId) ? node.elseId : null,
	};
	PSNormalizeTimeJudge(n);
	PSUIHistoryPush(sc);
	if (sc.graphVersion === 1 && !sc.nodes.length && !sc.entries.length) sc.graphEntry.startNodeId = n.id;
	if (atIdx === undefined || atIdx === null || atIdx < 0) sc.nodes.push(n);
	else sc.nodes.splice(PSClamp(atIdx, 0, sc.nodes.length), 0, n);
	PSStore.requestSave();
	return n;
}

function PSDeleteNode(scriptId, nodeId) {
	PSHistoryTouch(PSFindScript(scriptId), "del:" + scriptId);
	const sc = PSFindScript(scriptId);
	if (!sc) return false;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node) return false;
	
	const sub = (node.type === "judge" && sc.graphVersion!==1) ? PSJudgeBranchSubtree(sc, node) : new Set();
	const before = sc.nodes.length;
	sc.nodes = sc.nodes.filter((n) => n.id !== nodeId && !sub.has(n.id));
	if (sc.nodes.length === before) return false;
	if (sc.graphVersion === 1) {
		PSScanScriptLinks(sc);
		if (PSUI.selNodeId===nodeId) PSUI.selNodeId=null;
		PSStore.requestSave();
		return true;
	}
	
	sc.nodes.forEach((n) => {
		if (n.varTargetNode===nodeId || sub.has(n.varTargetNode)) n.varTargetNode=null;
		if (n.nextId && (n.nextId === nodeId || sub.has(n.nextId))) n.nextId = null;
		if (n.yesId && (n.yesId === nodeId || sub.has(n.yesId))) n.yesId = null;
		if (n.noId && (n.noId === nodeId || sub.has(n.noId))) n.noId = null;
		if (Array.isArray(n.diceBranches)) n.diceBranches = n.diceBranches.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		if (Array.isArray(n.playerBranches)) n.playerBranches = n.playerBranches.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		if (Array.isArray(n.relationBranches)) n.relationBranches = n.relationBranches.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		for (const r of n.timeRules || []) if (r.nodeId===nodeId || sub.has(r.nodeId)) r.nodeId=null;
		if (Array.isArray(n.roomBranches)) n.roomBranches = n.roomBranches.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		if (Array.isArray(n.countBranches)) n.countBranches = n.countBranches.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		if (Array.isArray(n.lotteryBalls)) n.lotteryBalls = n.lotteryBalls.filter((b) => b && b.nodeId && b.nodeId !== nodeId && !sub.has(b.nodeId));
		if (n.lotteryEmptyId && (n.lotteryEmptyId === nodeId || sub.has(n.lotteryEmptyId))) n.lotteryEmptyId = null;
		if (n.elseId && (n.elseId === nodeId || sub.has(n.elseId))) n.elseId = null;
	});
	if (PSUI.selNodeId && (PSUI.selNodeId === nodeId || sub.has(PSUI.selNodeId))) PSUI.selNodeId = null;
	PSStore.requestSave();
	return true;
}


 
function PSMainChainOrder(sc) {
	if (!sc || !Array.isArray(sc.nodes) || !sc.nodes.length) return [];
	const byId = new Map(sc.nodes.map((n) => [n.id, n]));
	const branchSet = PSBranchNodeSet(sc.nodes);
	const out = [];
	const seen = new Set();
	let cur = sc.nodes[0] || null;
	while (cur && !seen.has(cur.id)) {
		seen.add(cur.id);
		out.push(cur.id);
		if (cur.type === "judge") break;
		let next = cur.nextId ? byId.get(cur.nextId) : null;
		if (!next && !cur.stop && !branchSet.has(cur.id)) {
			const idx = sc.nodes.indexOf(cur);
			next = (idx >= 0 && idx < sc.nodes.length - 1) ? sc.nodes[idx + 1] : null;
		}
		cur = next;
	}
	return out;
}


 
function PSMoveNode(scriptId, nodeId, dir) {
	const sc = PSFindScript(scriptId);
	if (!sc) return -1;
	const chain = PSMainChainOrder(sc);
	const idx = chain.indexOf(nodeId);
	if (idx < 0) return -1;
	const j = idx + (dir < 0 ? -1 : 1);
	if (j < 0 || j >= chain.length) return -1;
	const lo = Math.min(idx, j), hi = Math.max(idx, j);
	const before = sc.nodes.find((n) => n.id === chain[lo]);
	const after = sc.nodes.find((n) => n.id === chain[hi]);
	if (!before || !after || before.type === "judge" || after.type === "judge") return -1;
	const prev = (lo > 0) ? sc.nodes.find((n) => n.id === chain[lo - 1]) : null;
	const next = (hi < chain.length - 1) ? sc.nodes.find((n) => n.id === chain[hi + 1]) : null;
	
	if (prev) PSUpdateNode(sc.id, prev.id, { nextId: after.id, stop: false });
	PSUpdateNode(sc.id, after.id, { nextId: before.id, stop: false });
	PSUpdateNode(sc.id, before.id, { nextId: next ? next.id : null, stop: !next });
	
	const ia = sc.nodes.indexOf(before), ib = sc.nodes.indexOf(after);
	if (ia >= 0 && ib >= 0) {
		sc.nodes[ia] = after;
		sc.nodes[ib] = before;
	}
	PSStore.requestSave();
	return j;
}

function PSMoveNodeTo(sc, nodeId, toIdx) {
	const from = sc.nodes.findIndex((n) => n.id === nodeId);
	if (from < 0) return false;
	const node = sc.nodes[from];
	sc.nodes.splice(from, 1);
	sc.nodes.splice(PSClamp(toIdx, 0, sc.nodes.length), 0, node);
	PSStore.requestSave();
	return true;
}

function PSUpdateNode(scriptId, nodeId, patch) {
	if (patch && !PSCheckVarInputs(patch)) return false;
	const sc = PSFindScript(scriptId);
	if (!sc) return false;
	const n = sc.nodes.find((x) => x.id === nodeId);
	if (!n || !patch || typeof patch !== "object") return false;
	if ("enabled" in patch && (n.enabled!==false)!==(patch.enabled!==false)) PSUIHistoryPush(sc);
	else PSHistoryTouch(sc,"node:"+scriptId+":"+nodeId);
	if (n.type==="judge" && n.judgeType==="lottery" &&
		((PSTypeNames.includes(patch.type) && patch.type!=="judge") || ("judgeType" in patch && patch.judgeType!=="lottery"))) {
		for (const ref of sc.nodes) if (ref.varTargetNode===nodeId) ref.varTargetNode=null;
		delete n.lotteryLast;
	}
	if ("type" in patch && PSTypeNames.includes(patch.type)) n.type = patch.type;
	if ("text" in patch) n.text = String(patch.text ?? "").slice(0, PSNodeTextCap(n.type));
	if ("delay" in patch) { const dm = PSNodeDelayMin(n); n.delay = PSClamp(Number(patch.delay) || 0, dm, PS_MAX_DELAY); }
	if ("enabled" in patch) n.enabled = patch.enabled !== false;
	if ("force" in patch) n.force = !!patch.force;
	if ("outfitItem" in patch || "outfitPicks" in patch) {
		delete n.outfitItem;
		delete n.outfitPicks;
		Object.assign(n,PSOutfitSelection(patch));
	}
	if ("outfitOnly" in patch) {
		if (patch.outfitOnly===true) n.outfitOnly=true;
		else delete n.outfitOnly;
	}
	if ("outfitTarget" in patch) n.outfitTarget = patch.outfitTarget === "self" ? "self" : "target";
	if ("outfitMode" in patch) {
		
		const f = PSOutfitFlagsFromNode(patch);
		n.outfitClothes = f.outfitClothes;
		n.outfitBody = f.outfitBody;
		n.outfitItems = f.outfitItems;
		n.outfitCos = f.outfitCos;
	}
	if ("outfitClothes" in patch) n.outfitClothes = patch.outfitClothes !== false;
	if ("outfitBody" in patch) n.outfitBody = patch.outfitBody !== false;
	if ("outfitItems" in patch) n.outfitItems = patch.outfitItems !== false;
	if ("outfitCos" in patch) n.outfitCos = patch.outfitCos !== false;
	if ("outfitLocks" in patch) n.outfitLocks = !!patch.outfitLocks;
	if ("outfitItemsMode" in patch) n.outfitItemsMode = patch.outfitItemsMode === "override" ? "override" : "add";
	if ("outfitSafety" in patch || n.type==="outfit") n.outfitSafety=PSOutfitMode(sc,"outfitSafety" in patch?patch.outfitSafety:n.outfitSafety);
	if ("outfitGroups" in patch) n.outfitGroups = Array.isArray(patch.outfitGroups) ? patch.outfitGroups.filter((g) => typeof g === "string") : null;
	if ("timeRules" in patch) n.timeRules = PSNormalizeTimeRules(patch.timeRules);
	if ("varOp" in patch) PSSwitchDataOp(n,["add","sub","random","resetlottery","lastlottery","calc"].includes(patch.varOp)?patch.varOp:"set");
	if ("varScope" in patch) n.varScope = (patch.varScope === "run" || patch.varScope === "folder" || patch.varScope === "global") ? patch.varScope : "script";
	if ("varName" in patch) n.varName = String(patch.varName || "").slice(0, 32);
	if ("varValue" in patch) n.varValue = Number(patch.varValue) || 0;
	if ("varCalcOp" in patch) n.varCalcOp = ["+","-","*","/"].includes(patch.varCalcOp) ? patch.varCalcOp : "+";
	if ("varCalcRightKind" in patch) n.varCalcRightKind = patch.varCalcRightKind === "var" ? "var" : (patch.varCalcRightKind === "random" ? "random" : "value");
	if ("varCalcRightVar" in patch) n.varCalcRightVar = String(patch.varCalcRightVar || "").slice(0, 32);
	if ("varCalcRightValue" in patch) n.varCalcRightValue = Number(patch.varCalcRightValue) || 0;
	if ("varCalcMinKind" in patch) n.varCalcMinKind = patch.varCalcMinKind === "var" ? "var" : "value";
	if ("varCalcMinValue" in patch) n.varCalcMinValue = Number(patch.varCalcMinValue) || 0;
	if ("varCalcMinVar" in patch) n.varCalcMinVar = String(patch.varCalcMinVar || "").slice(0, 32);
	if ("varCalcMaxKind" in patch) n.varCalcMaxKind = patch.varCalcMaxKind === "var" ? "var" : "value";
	if ("varCalcMaxValue" in patch) n.varCalcMaxValue = PSRangeMax(patch.varCalcMaxValue);
	if ("varCalcMaxVar" in patch) n.varCalcMaxVar = String(patch.varCalcMaxVar || "").slice(0, 32);
	if ("varTargetNode" in patch) n.varTargetNode = (patch.varTargetNode && typeof patch.varTargetNode === "string") ? patch.varTargetNode : null;
	Object.assign(n,PSVarExtraFields(patch));
	if ("varLeft" in patch) n.varLeft = String(patch.varLeft || "").slice(0, 32);
	if ("varLeft2" in patch) n.varLeft2 = String(patch.varLeft2 || "").slice(0, 32);
	if ("varRightKind" in patch) n.varRightKind = patch.varRightKind === "var" ? "var" : "value";
	if ("varRightVar" in patch) n.varRightVar = String(patch.varRightVar || "").slice(0, 32);
	if ("varRightValue" in patch) n.varRightValue = Number(patch.varRightValue) || 0;
	if ("varGtId" in patch) n.varGtId = (patch.varGtId && typeof patch.varGtId === "string") ? patch.varGtId : null;
	if ("varLtId" in patch) n.varLtId = (patch.varLtId && typeof patch.varLtId === "string") ? patch.varLtId : null;
	if ("varEqId" in patch) n.varEqId = (patch.varEqId && typeof patch.varEqId === "string") ? patch.varEqId : null;
	if ("lotteryVar" in patch) n.lotteryVar = String(patch.lotteryVar || "").slice(0, 32);
	if ("nx" in patch) n.nx = (patch.nx !== null && patch.nx !== undefined && patch.nx !== "" && Number.isFinite(Number(patch.nx))) ? Number(patch.nx) : null;
	if ("ny" in patch) n.ny = (patch.ny !== null && patch.ny !== undefined && patch.ny !== "" && Number.isFinite(Number(patch.ny))) ? Number(patch.ny) : null;
	if ("extraIds" in patch) n.extraIds = Array.isArray(patch.extraIds) ? patch.extraIds.filter((x) => typeof x === "string") : [];
	if ("callScriptId" in patch) n.callScriptId = (patch.callScriptId && typeof patch.callScriptId === "string") ? patch.callScriptId : null;
	if ("callScriptName" in patch || "callScriptId" in patch)
		n.callScriptName=String(PSFindScript(n.callScriptId)?.name || patch.callScriptName || "").slice(0,64);
	if ("handshake" in patch) {
		const key=PSHandshake(patch.handshake);
		if (key) n.handshake=key;
		else if (key==="") delete n.handshake;
	}
	if ("callEnv" in patch) n.callEnv = patch.callEnv === "caller" ? "caller" : "self";
	if ("callMode" in patch) n.callMode = (patch.callMode === "wait" || patch.callMode === "tail") ? patch.callMode : "parallel";
	if ("callArgs" in patch) n.callArgs = String(patch.callArgs ?? "").slice(0, 2000);
	if ("callBranches" in patch) n.callBranches = Array.isArray(patch.callBranches) ? patch.callBranches.filter((b) => b && typeof b.exitId === "string").map((b) => ({ exitId: b.exitId, nextId: (typeof b.nextId === "string" && b.nextId) ? b.nextId : null })).slice(0, 30) : [];
	if ("callFallbackId" in patch) n.callFallbackId = (patch.callFallbackId && typeof patch.callFallbackId === "string") ? patch.callFallbackId : null;
	if ("nextId" in patch) n.nextId = (patch.nextId && typeof patch.nextId === "string") ? patch.nextId : null;
	if ("yesId" in patch) n.yesId = (patch.yesId && typeof patch.yesId === "string") ? patch.yesId : null;
	if ("noId" in patch) n.noId = (patch.noId && typeof patch.noId === "string") ? patch.noId : null;
	if ("judgeType" in patch) n.judgeType = PSNormalizeJudgeType(patch.judgeType);
	if ("coinYesIs" in patch) n.coinYesIs = patch.coinYesIs === "tails" ? "tails" : "heads";
	if ("diceExpr" in patch) n.diceExpr = PSValidDiceExpr(patch.diceExpr) ? String(patch.diceExpr).trim() : (n.diceExpr || "1d6");
	if ("diceRule" in patch) n.diceRule = patch.diceRule === "lte" ? "lte" : "gte";
	if ("diceThreshold" in patch) n.diceThreshold = PSClamp(Number(patch.diceThreshold) || 4, 1, 100000);
	if ("showResult" in patch) n.showResult = patch.showResult !== false;
	if ("stop" in patch) n.stop = patch.stop !== false;
	if ("judgeLineType" in patch && ["chat", "rp", "narr", "action"].includes(patch.judgeLineType)) n.judgeLineType = patch.judgeLineType;
	if ("diceBranches" in patch) n.diceBranches = PSNormalizeDiceBranches(patch.diceBranches);
	if ("playerIds" in patch) n.playerIds = PSNormalizePlayerIds(patch.playerIds);
	if ("playerBranches" in patch) n.playerBranches = PSNormalizePlayerBranches(patch.playerBranches);
	if ("relationBranches" in patch) n.relationBranches = PSNormalizeRelationBranches(patch.relationBranches);
	if ("roomBranches" in patch) n.roomBranches = PSNormalizeRoomBranches(patch.roomBranches);
	if ("countMode" in patch) n.countMode = patch.countMode === "interact" ? "interact" : (patch.countMode === "orgasm" ? "orgasm" : (patch.countMode === "node" ? "node" : "script"));
	if ("countScriptId" in patch) n.countScriptId = (patch.countScriptId && typeof patch.countScriptId === "string") ? patch.countScriptId : null;
	if ("countInteractActions" in patch) n.countInteractActions = PSInteractNormalizeActions(patch.countInteractActions);
	if ("countValue" in patch) n.countValue = Math.max(0, Number(patch.countValue) || 0);
	if ("countAutoReset" in patch) n.countAutoReset = patch.countAutoReset !== false;
	if ("countResetSecs" in patch) n.countResetSecs = PSClamp(Number(patch.countResetSecs) || 86400, 1, 315360000);
	if ("countNextResetAt" in patch) n.countNextResetAt = (typeof patch.countNextResetAt === "number") ? patch.countNextResetAt : null;
	if ("countOrgasmBaseline" in patch) n.countOrgasmBaseline = (typeof patch.countOrgasmBaseline === "number") ? patch.countOrgasmBaseline : null;
	if ("countBranches" in patch) n.countBranches = PSNormalizeCountBranches(patch.countBranches);
	if ("lotteryBalls" in patch) n.lotteryBalls = PSNormalizeLotteryBalls(patch.lotteryBalls);
	if ("lotteryEmptyId" in patch) n.lotteryEmptyId = (patch.lotteryEmptyId && typeof patch.lotteryEmptyId === "string") ? patch.lotteryEmptyId : null;
	if ("lotteryDrawn" in patch) n.lotteryDrawn = PSNormalizeLotteryDrawn(patch.lotteryDrawn);
	if ("lotteryAutoReset" in patch) n.lotteryAutoReset = patch.lotteryAutoReset !== false;
	if ("lotteryResetSecs" in patch) n.lotteryResetSecs = PSClamp(Number(patch.lotteryResetSecs) || 86400, 1, 315360000);
	if ("lotteryNextResetAt" in patch) n.lotteryNextResetAt = (typeof patch.lotteryNextResetAt === "number") ? patch.lotteryNextResetAt : null;
	if ("elseId" in patch) n.elseId = (patch.elseId && typeof patch.elseId === "string") ? patch.elseId : null;
	PSNormalizeTimeJudge(n);
	PSStore.requestSave();
	return true;
}

 

 
const PSEscapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


 
const PS_WORD_CHAR = /[\w\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]/;


 
function PSMatchInfo(text, sc) {
	if (!text || !sc || !sc.keyword) return null;
	const a = String(text).trim();
	const kw = String(sc.keyword);
	if (!kw) return null;
	const hay = sc.caseSensitive ? a : a.toLowerCase();
	const needle = sc.caseSensitive ? kw : kw.toLowerCase();
	if (sc.matchMode === "exact") {
		return hay === needle ? { start: 0, end: hay.length } : null;
	}
	const re = new RegExp(PSEscapeRegExp(needle), "g");
	let m;
	while ((m = re.exec(hay))) {
		const start = m.index;
		const end = start + needle.length;
		const before = start > 0 ? hay[start - 1] : "";
		const after = end < hay.length ? hay[end] : "";
		if (before && PS_WORD_CHAR.test(before)) continue;   
		if (after && PS_WORD_CHAR.test(after)) continue;     
		return { start, end };
	}
	return null;
}

function PSMatchText(text, sc) {
	return !!PSMatchInfo(text, sc);
}


 
function PSTriggerTargetOf(text, sc, match) {
	const full=PSTriggerTargetAttempt(text,sc,match);
	if (!full) return null;
	
	const members = [];
	const push = (arr) => {
		if (!Array.isArray(arr)) return;
		for (const C of arr) {
			if (C && typeof C.MemberNumber === "number" && (typeof C.Name === "string" || typeof C.Nickname === "string")) members.push(C);
		}
	};
	try { push(typeof ChatRoomCharacter !== "undefined" ? ChatRoomCharacter : null); } catch (e) {   }
	try { push(typeof PrivateCharacter !== "undefined" ? PrivateCharacter : null); } catch (e) {   }
	if (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number" && typeof Player.Name === "string" && Player.Name) members.push(Player);
	if (!members.length) return null;
	const eq = (x, y) => String(x).toLowerCase() === String(y).toLowerCase();
	
	const matchOne = (candidate) => {
		if (!candidate) return null;
		
		for (const C of members) {
			if (eq(C.Name, candidate) || eq(C.Nickname, candidate)) {
				return { num: C.MemberNumber, name: C.Nickname || C.Name };
			}
		}
		if (/^\d+$/.test(candidate)) {
			const num = Number(candidate);
			for (const C of members) {
				if (typeof C.MemberNumber === "number" && C.MemberNumber === num) return { num: C.MemberNumber, name: C.Nickname || C.Name };
			}
		}
		return null;
	};
	
	return matchOne(full);
}


 
function PSTriggerTargetAttempt(text, sc, match) {
	const a = String(text).trim();
	const left = a.slice(0, match.start);
	const right = a.slice(match.end);
	const SEP = "[\\s,，。.!！?？、;；:：\"'（）()【】\\[\\]<>《》…~～|·•—－]";
	const sepTrim = new RegExp("^" + SEP + "+|" + SEP + "+$", "g");
	const l = left.replace(sepTrim, "").trim();
	const r = right.replace(sepTrim, "").trim();
	if (!l && !r) return null;
	if (l && r) return null;   
	return l || r;
}

 

function PSExportJSON(share = false) {
	if (!PSStore.state) return "{}";
	if (share) return JSON.stringify(PSShareBundle(PSStore.state.scripts.filter(s=>!s.pkgId && !PSScriptHidden(s)).map(s=>s.id),true));
	return JSON.stringify({
		app: "PlayScript",
		v: 1,
		exportedAt: PSNow(),
		folders: PSStore.state.folders || [],
		scripts: PSStore.state.scripts,
	});
}


function PSIO(zh,en) { return PSUI.lang === "en" ? en : zh; }
function PSIOCheck(ok, zh, en, where = "") {
	if (!ok) throw Error((where ? where + " · " : "") + PSIO(zh,en));
}
function PSLinkTargets(sc, pool) {
	const out = [];
	for (const n of sc.nodes) {
		if (n.type === "call") {
			const name = !n.callScriptId && String(n.callScriptName || "").trim();
			const hits = name ? pool.filter(s => s.name === name) : [];
			if (n.callScriptId || name) out.push({ kind:"call", node:n, id:n.callScriptId || hits[0]?.id, name, ambiguous:hits.length>1 });
		}
		if (n.type === "judge" && n.judgeType === "count" && n.countMode === "script" && n.countScriptId)
			out.push({ kind:"count", node:n, id:n.countScriptId });
	}
	return out;
}

const PSVarScopes = ["run","script","folder","global"];
const PSDataOps = {set:"varSet",add:"varAdd",sub:"varSub"};
const PSDataNames = ["varName","varSetVar","varAddVar","varSubVar","varRandomMinVar","varRandomMaxVar","varCalcRightVar","varCalcMinVar","varCalcMaxVar","lotteryVar"];
const PSVarExtraOptions = {
	varSetKind:["value","var"],varAddKind:["value","var"],varSubKind:["value","var"],
	varSetScope:PSVarScopes,varAddScope:PSVarScopes,varSubScope:PSVarScopes,varCalcRightScope:PSVarScopes,
	varLeftOp:["none","+","-","*","/"],varLeftKind:["value","var"],
	varLeftScope:PSVarScopes,varLeft2Scope:PSVarScopes,varRightScope:PSVarScopes,
	varRandomMinKind:["value","var"],varRandomMaxKind:["value","var"],
	varRandomMinScope:PSVarScopes,varRandomMaxScope:PSVarScopes,
	varCalcMinScope:PSVarScopes,varCalcMaxScope:PSVarScopes
};
function PSVarExtraFields(source) {
	const fields={};
	if (!source) return fields;
	for (const [key,allowed] of Object.entries(PSVarExtraOptions)) {
		if (allowed.includes(source[key])) fields[key]=source[key];
	}
	for (const key of ["varSetValue","varAddValue","varSubValue","varLeftValue","varRandomMinValue","varRandomMaxValue"]) {
		if (source[key]!=null) fields[key]=Number.isFinite(Number(source[key]))?Number(source[key]):0;
	}
	for (const key of ["varSetVar","varAddVar","varSubVar","varRandomMinVar","varRandomMaxVar"]) {
		if (source[key]!=null) fields[key]=String(source[key]).slice(0,32);
	}
	return fields;
}
function PSDataOperand(n) {
	const key=n.varOp==="calc"?"varCalcRight":PSDataOps[n.varOp || "set"];
	if (!key) return null;
	return {key,kind:n[key+"Kind"] || "value",name:n[key+"Var"] || "",
		scope:n[key+"Scope"] || n.varScope || "script",
		value:n.varOp==="calc"?(n.varCalcRightValue ?? 0):(n.varValue ?? 0)};
}

function PSSwitchDataOp(n,next) {
	const old=n.varOp || "set";
	if (old===next) return;
	if (PSDataOps[old]) n[PSDataOps[old]+"Value"]=n.varValue || 0;
	if (old==="random" && n.varRandomMaxValue==null) n.varRandomMaxValue=PSRandomBounds(n)[1].value;
	n.varValue=PSDataOps[next]?(n[PSDataOps[next]+"Value"] ?? 0):0;
	n.varOp=next;
}
function PSCompareOp(n) {
	return n.varLeftOp || (n.varLeft2?"+":"none");
}
function PSCompareKind(n) {
	return n.varLeftKind || (n.varLeft2?"var":"value");
}
function PSCompareScope(n,key) {
	return n[key==="varRightVar"?"varRightScope":key+"Scope"] || n.varScope || "script";
}
function PSArithmetic(left,op,right) {
	switch(op) {
		case "+": return left+right;
		case "-": return left-right;
		case "*": return left*right;
		case "/": return right===0?0:left/right;
		default: return left;
	}
}
function PSCompareExpression(n) {
	const op=PSCompareOp(n);
	const rhs=n.varRightKind==="var"?(n.varRightVar || "?"):String(n.varRightValue || 0);
	const operand=PSCompareKind(n)==="var"?(n.varLeft2 || "?"):String(n.varLeftValue || 0);
	const sign=({"*":"×","/":"÷","-":"−","+":"+"})[op];
	return (n.varLeft || "?")+(sign?" "+sign+" "+operand:"")+"  vs  "+rhs;
}

function PSVariableRefs(sc, folders) {
	const folder = folders.find(f => f.id === sc.folderId);
	const refs = [], scriptNames = new Set(Object.keys(sc.vars || {})), folderNames = new Set(Object.keys(folder?.vars || {}));
	for (const n of sc.nodes) {
		if (n.type==="judge" && n.judgeType==="lottery" && n.lotteryVar) {
			if (n.varScope==="folder") folderNames.add(n.lotteryVar);
			if (n.varScope==="script" || n.varScope==="run") scriptNames.add(n.lotteryVar);
		}
		if (n.type === "var" && n.varName && n.varOp !== "resetlottery") {
			if (!n.varScope || n.varScope === "script" || n.varScope === "run") scriptNames.add(n.varName);
			if (n.varScope === "folder") folderNames.add(n.varName);
		}
	}
	for (const n of sc.nodes) {
		const add = (key,scope=n.varScope || "script") => { if (n[key]) refs.push({n,key,name:n[key],scope}); };
		if (n.type === "var" && n.varOp !== "resetlottery") {
			add("varName");
			const operand=PSDataOperand(n);
			if (operand?.kind==="var") add(operand.key+"Var",operand.scope);
			if (n.varOp==="random" || (n.varOp==="calc" && n.varCalcRightKind==="random")) {
				for (const b of PSRandomBounds(n)) if (b.kind==="var") add(b.key+"Var",b.scope);
			}
		}
		if (n.type === "judge" && n.judgeType === "lottery") add("lotteryVar");
		if (n.type === "judge" && n.judgeType === "var") {
			add("varLeft",PSCompareScope(n,"varLeft"));
			if (PSCompareOp(n)!=="none" && PSCompareKind(n)==="var") add("varLeft2",PSCompareScope(n,"varLeft2"));
			if (n.varRightKind === "var") add("varRightVar",PSCompareScope(n,"varRightVar"));
		}
		if (n.type !== "outfit") for (const m of String(n.text || "").matchAll(/\{var\.([^{}\r\n]{1,32})\}/g)) {
			const name = m[1];
			refs.push({n,name,scope:scriptNames.has(name) ? "script" : folderNames.has(name) ? "folder" : "auto"});
		}
	}
	return refs;
}
function PSCallCycles(scripts) {
	const active = new Set(), seen = new Set(), warnings = new Set();
	const ids = new Map(scripts.map(s => [s.id,s]));
	function visit(s) {
		if (active.has(s.id)) { warnings.add(PSIO("循环调用","Call cycle")+" · "+s.name); return; }
		if (seen.has(s.id)) return;
		seen.add(s.id); active.add(s.id);
		for (const ref of PSLinkTargets(s,scripts)) if (ref.kind === "call" && ids.has(ref.id)) visit(ids.get(ref.id));
		active.delete(s.id);
	}
	for (const s of scripts) visit(s);
	return [...warnings];
}

function PSSharedOutfitScript(sc,keepDraft) {
	if (!sc.nodes.some(n=>n.type==="outfit" && (sc.kind==="item" || n.outfitOnly))) return sc;
	return {...sc,nodes:sc.nodes.map(n=>{
		if (n.type!=="outfit") return n;
		const mode=PSOutfitMode(sc,n.outfitSafety);
		
		const out=mode==="normal"?n:{...n,outfitSafety:mode,...PSOutfitScope(n,mode)};
		if (mode==="clothes") Object.assign(out,{outfitItemsMode:"add",outfitGroups:null,outfitLocks:false});
		return n.outfitOnly?{...out,text:"",...(keepDraft && n.text?{outfitDraft:n.text}:{})}:out;
	})};
}
function PSShareBundle(roots, all = false) {
	const st = PSStore.state;
	if (!st) return null;
	const available = st.scripts.filter(s => !s.pkgId && !PSScriptHidden(s));
	const ids = new Map(available.map(s=>[s.id,s]));
	const wanted = new Set(roots), warnings = new Set(), folderIds = new Set(), globals = new Set();
	for (const id of wanted) {
		const sc = ids.get(id);
		if (!sc) return null;
		let f = sc.folderId;
		while (f && !folderIds.has(f)) {
			const ref = st.folders.find(x => x.id === f && x.kind !== "hidden");
			if (!ref) break;
			folderIds.add(f); f = ref.parentId;
		}
		for (const ref of PSLinkTargets(sc,available)) {
			if (ref.ambiguous) warnings.add(PSIO("调用重名","Ambiguous name")+" · "+ref.name);
			if (ids.has(ref.id)) wanted.add(ref.id);
			else warnings.add(PSIO("外部依赖","External dependency")+" · "+(ref.id || ref.name));
		}
		for (const r of PSVariableRefs(sc,st.folders))
			if (r.scope==="global" || (r.scope==="auto" && Object.hasOwn(st.vars || {},r.name))) globals.add(r.name);
	}
	const scripts = [...wanted].map(id => PSSharedOutfitScript(ids.get(id),true));
	const folders = st.folders.filter(f=>f.kind!=="hidden" && (all || folderIds.has(f.id)));
	return {app:"PlayScript",v:1,exportedAt:PSNow(),roots,folders,scripts,requiredGlobals:[...globals],warnings:[...warnings,...PSCallCycles(scripts)]};
}

function PSExportScriptJSON(id) {
	const data = PSShareBundle([id]);
	return data ? JSON.stringify(data) : null;
}

const PSIOObject = x => !!x && typeof x === "object" && !Array.isArray(x);
const PSIOKey = x => typeof x === "string" && !!x.trim() && x.length <= 256 && !Object.hasOwn(Object.prototype,x) && x !== "prototype" && !x.includes("::");
function PSIOVars(vars, where) {
	if (vars == null) return;
	PSIOCheck(PSIOObject(vars) && Object.keys(vars).length<=100 && Object.entries(vars).every(([k,v]) => PSIOKey(k) && k.length<=32 && Number.isFinite(v)),
		"变量名、数量或数值无效","Invalid variable name, count or value",where);
}
function PSIOList(obj,key,limit,where) {
	const a = obj[key] === undefined ? [] : obj[key];
	PSIOCheck(Array.isArray(a) && a.length <= limit && a.every(PSIOObject),"列表无效或超限","Invalid or oversized list",where+" · "+key);
	return a;
}
function PSIOUnique(rows,where) {
	const set = new Set();
	for (const row of rows) {
		PSIOCheck(PSIOKey(row.id) && !set.has(row.id),"ID 缺失、无效或重复","Missing, invalid or duplicate ID",where+" · "+String(row.id || "?").slice(0,64));
		set.add(row.id);
	}
	return set;
}
function PSIOFolders(folders) {
	PSIOUnique(folders,PSIO("目录","Folders"));
	const byId = new Map(folders.map(f=>[f.id,f]));
	for (const f of folders) {
		const seen = new Set();
		let cur = f;
		while (cur) {
			PSIOCheck(!seen.has(cur.id) && seen.size<PS_MAX_FOLDER_DEPTH,"目录循环或层数超限","Folder cycle or depth limit",f.name);
			seen.add(cur.id);
			if (!cur.parentId) break;
			cur = byId.get(cur.parentId);
			PSIOCheck(cur && cur.kind!=="hidden","上级目录缺失或受保护","Missing or protected parent folder",f.name);
		}
	}
}
function PSIOValidateScript(sc) {
	const where = sc.name || sc.id;
	PSIOCheck(!sc.pkgId && !sc.hidden && (sc.kind==null || ["normal","item"].includes(sc.kind)) && (sc.graphVersion==null || [0,1].includes(sc.graphVersion)),
		"剧本类型或画布版本无效","Unsupported script or graph version",where);
	PSIOCheck((sc.name==null || typeof sc.name==="string" && sc.name.length<=64) && (!sc.itemBind || PSNormalizeItemBind(sc.itemBind)),
		"剧本名称或绑定数据无效","Invalid script name or binding",where);
	PSIOVars(sc.vars,where);
	PSIOCheck((sc.keyword==null || typeof sc.keyword==="string" && sc.keyword.length<=PS_MAX_KEYWORD) &&
		(sc.cooldown==null || Number.isFinite(sc.cooldown) && sc.cooldown>=0 && sc.cooldown<=PS_MAX_DELAY) &&
		(sc.enabled==null || typeof sc.enabled==="boolean") && (sc.folderId==null || PSIOKey(sc.folderId)),
		"剧本属性无效","Invalid script attributes",where);
	PSIOCheck((sc.timeRules==null || Array.isArray(sc.timeRules) && PSNormalizeTimeTriggerRules(sc.timeRules).length===sc.timeRules.length),
		"时间触发条件无效","Invalid time trigger",where);
	PSIOCheck(Array.isArray(sc.nodes),"缺少节点列表","Missing nodes",where);
	const nodes = PSIOList(sc,"nodes",PS_MAX_NODES,where);
	const ids = PSIOUnique(nodes,where);
	const link = (id,at) => PSIOCheck(id==null || id==="" || ids.has(id),"连线目标不存在","Unknown link target",at+" → "+String(id).slice(0,64));
	PSIOCheck(!PSEntriesOverLimit(sc),"每个剧本最多 "+PS_MAX_ENTRIES+" 个入口","Up to "+PS_MAX_ENTRIES+" entries per script",where);
	const entries = PSIOList(sc,"entries",PS_MAX_ENTRIES,where);
	PSIOUnique(entries,where);
	PSIOCheck(sc.graphEntry==null || PSIOObject(sc.graphEntry),"主入口无效","Invalid main entry",where);
	PSIOCheck([sc.graphEntry,...entries].every(e=>e?.enabled===undefined || typeof e.enabled==="boolean"),
		"入口启用状态无效","Invalid entry switch",where);
	link(sc.graphEntry?.startNodeId,where);
	const scaIds=new Set();
	for (const owner of [sc,...entries]) {
		if (owner!==sc) link(owner.startNodeId,where);
		for (const t of PSIOList(owner,"triggers",20,where)) {
			PSIOCheck(PS_TRIGGER_TYPES.includes(t.type) && (t.type!=="script" || PSHandshake(t.handshake)!==null),"触发条件无效","Invalid trigger",where);
			if (t.type==="sca_event") {
				PSIOCheck(sc.kind==="item" && sc.graphVersion===1 && !sc.itemNoItem && PSSCAUUID(t.uuid) &&
					(t.label==null || typeof t.label==="string" && t.label.length<=80),"SCA 入口无效","Invalid SCA entry",where);
				if (owner!==sc || !entries.length) {
					PSIOCheck(!scaIds.has(t.uuid),"SCA 事件 UUID 重复","Duplicate SCA event UUID",where);
					scaIds.add(t.uuid);
				}
			}
			if (t.type==="duration") PSIOCheck((t.durationMode==null || ["once","periodic","delayed"].includes(t.durationMode)) &&
				(t.min==null || Number.isSafeInteger(t.min) && t.min>=0) && (t.durationMode!=="periodic" || t.min>0) &&
				(t.durationMode!=="delayed" || Number.isSafeInteger(t.repeatSec) && t.repeatSec>0) &&
				(t.by==null || Number.isSafeInteger(t.by) && t.by>0),"穿戴时长设置无效","Invalid duration settings",where);
			if (t.type==="others_enter") PSIOCheck(["playerCooldown","returnCooldown"].every(k=>t[k]==null ||
				Number.isInteger(t[k]) && t[k]>=0 && t[k]<=86400),"进房冷却时间无效","Invalid entry cooldown",where);
		}
	}
	for (const n of nodes) {
		const at = where+" · "+n.id;
		PSIOCheck(PSTypeNames.includes(n.type) && (n.judgeType==null || PSNormalizeJudgeType(n.judgeType)===n.judgeType),"未知节点或判定类型","Unknown node or condition",at);
		PSIOCheck((n.text==null || typeof n.text==="string" && n.text.length<=PSNodeTextCap(n.type)) &&
			(n.delay==null || Number.isFinite(n.delay) && n.delay>=0 && n.delay<=PS_MAX_DELAY),"文本或延时无效","Invalid text or delay",at);
		for (const k of PSGraphRefs) link(n[k],at);
		for (const field of ["nx","ny","verticalX","verticalY","varValue","varSetValue","varAddValue","varSubValue","varRandomMinValue","varRandomMaxValue","varLeftValue","varRightValue","countValue","varCalcRightValue","varCalcMinValue","varCalcMaxValue"])
			PSIOCheck(n[field]==null || Number.isFinite(n[field]),"数值字段无效","Invalid numeric field",at+" · "+field);
		PSIOCheck(n.outfitDraft==null || (typeof n.outfitDraft==="string" && n.outfitDraft.length<=PS_MAX_CODE),"服装草稿无效","Invalid outfit draft",at);
		if (n.outfitPicks!=null) PSIOCheck(n.outfitItem==null && Array.isArray(n.outfitPicks) && PSWearRefs(n).length===n.outfitPicks.length,"道具列表无效或部位重复","Invalid item list or duplicate slot",at);
		PSIOCheck(n.outfitItem==null || PSWearRef(n.outfitItem),"道具引用无效","Invalid item reference",at);
		PSIOCheck(n.outfitSafety==null || ["normal","clothes","items","ask","temp"].includes(n.outfitSafety),"安全选项无效","Invalid outfit safety",at);
		for (const field of ["outfitOnly","enabled","stop","force","showResult","countAutoReset","lotteryAutoReset"])
			PSIOCheck(n[field]==null || typeof n[field]==="boolean","开关字段无效","Invalid switch",at+" · "+field);
		for (const [field,values] of Object.entries({...PSVarExtraOptions,varCalcRightKind:["value","var","random"],varCalcMinKind:["var","value"],varCalcMaxKind:["var","value"],varRightKind:["value","var"],varScope:PSVarScopes,callMode:["wait","tail","parallel"],callEnv:["caller","self"],varOp:["set","add","sub","random","calc","resetlottery","lastlottery"]}))
			PSIOCheck(n[field]==null || values.includes(n[field]),"选项无效","Invalid option",at+" · "+field);
		PSIOCheck(PSHandshake(n.handshake)!==null && (n.callScriptName==null || typeof n.callScriptName==="string" && n.callScriptName.length<=64) &&
			(n.callArgs==null || typeof n.callArgs==="string" && n.callArgs.length<=2000),"调用参数无效","Invalid call parameters",at);
		PSIOCheck(n.timeRules==null || Array.isArray(n.timeRules) && PSNormalizeTimeRules(n.timeRules).length===n.timeRules.length,
			"时间段无效","Invalid time range",at);
		if (n.type==="judge" && n.judgeType==="timewin") {
			for (const rule of n.timeRules || []) link(rule.nodeId,at);
			PSIOUnique((n.timeRules || []).filter(r=>r.id!==undefined),at);
		}
		if (n.varTargetNode && ["resetlottery","lastlottery"].includes(n.varOp)) {
			const dest=nodes.find(x=>x.id===n.varTargetNode);
			PSIOCheck(dest?.type==="judge" && dest.judgeType==="lottery","抽奖目标无效","Invalid lottery target",at);
		}
		PSIOCheck(n.extraIds==null || Array.isArray(n.extraIds) && n.extraIds.length<=PS_MAX_NODES && n.extraIds.every(x=>ids.has(x)),
			"并行连线无效","Invalid parallel link",at);
		for (const field of ["callScriptId","countScriptId"]) PSIOCheck(!n[field] || PSIOKey(n[field]),"剧本引用无效","Invalid script reference",at);
		for (const field of [...PSDataNames,"varLeft","varLeft2","varRightVar"])
			PSIOCheck(!n[field] || PSIOKey(n[field]) && n[field].length<=32,"变量引用无效","Invalid variable reference",at);
		for (const key of PSCodecBranches) {
			const list=PSIOList(n,key,key==="callBranches"?30:PS_MAX_JUDGE_BRANCHES,at);
			if (key!=="callBranches") PSIOUnique(list.filter(b=>b.id!==undefined),at);
			else PSIOCheck(new Set(list.map(b=>b.exitId)).size===list.length,"返回出口重复","Duplicate return exit",at);
			for (const b of list) {
				if (["diceBranches","countBranches","roomBranches"].includes(key)) {
					const min=key==="countBranches"?0:1;
					PSIOCheck([b.from,b.to].every(x=>Number.isInteger(x)&&x>=min&&x<=100000) && b.from<=b.to,"分支区间无效","Invalid branch range",at);
				}
				if (key==="callBranches") PSIOCheck(PSIOKey(b.exitId),"返回出口无效","Invalid return exit",at);
				link(key==="callBranches"?b.nextId:b.nodeId,at);
			}
		}
	}
}


function PSShareCode(bundle) {
	const payload=PSCodecEncode(bundle,"s1");
	if (!payload) throw Error(PSIO("无法生成分享码，请下载 JSON 文件。","Cannot encode this selection. Download JSON instead."));
	return "PS1:"+PSPkgHash(payload)+":"+payload;
}
function PSExportCode(ids) {
	if (!Array.isArray(ids) || !ids.length) throw Error(PSIO("请选择剧本","Select scripts"));
	const bundle=PSShareBundle([...new Set(ids)]);
	if (!bundle) throw Error(PSIO("包含不可分享的剧本","Unavailable script"));
	return PSShareCode(bundle);
}
function PSReadShareCode(text) {
	try {
		const code=text.replace(/\s/g,"");
		const cut=code.indexOf(":",4), payload=code.slice(cut+1);
		if (cut<5 || code.slice(4,cut)!==PSPkgHash(payload)) throw Error();
		const bundle=PSCodecDecode(payload,"s1");
		if (bundle.app!=="PlayScript" || !Array.isArray(bundle.roots)) throw Error();
		return JSON.stringify(bundle);
	} catch(e) {
		throw Error(PSIO("分享码不完整或已损坏，请重新复制。","Incomplete or damaged share code. Copy it again."));
	}
}
function PSReadImport(text) {
	text=String(text).trim();
	if (text.startsWith("PS1:")) text=PSReadShareCode(text);
	else if (/^PS\d+:/.test(text)) throw Error(PSIO("不支持此分享码版本","Unsupported share code version"));
	let raw;
	try {
		raw = JSON.parse(String(text), (k,v)=>{
			if (k==="__proto__" || k==="prototype" || k==="constructor") throw Error();
			return v;
		});
	} catch(e) { throw Error(PSIO("无法解析或包含不安全的字段","Invalid JSON or unsafe field")); }
	const data = Array.isArray(raw) ? {scripts:raw} : (raw?.data && !raw.scripts ? raw.data : raw);
	for (const o of [raw,data]) PSIOCheck(o && (o.app==null || o.app==="PlayScript") && (o.v==null || o.v===1),"不支持的文件或版本","Unsupported file or version");
	PSIOCheck(Array.isArray(data.scripts),"缺少剧本列表","Missing script list");
	const scripts = PSIOList(data,"scripts",PS_MAX_SCRIPTS,"PlayScript");
	const folders = PSIOList(data,"folders",PS_MAX_FOLDERS,"PlayScript");
	PSIOCheck(scripts.length || folders.length,"文件为空","Empty file");
	for (const f of folders) {
		PSIOCheck(!f.pkgId && (f.kind==null || f.kind==="normal") && typeof f.name==="string" && f.name.length<=64,"目录无效或受保护","Invalid or protected folder",f.id);
		PSIOVars(f.vars,f.name);
	}
	PSIOFolders(folders);
	for (const sc of scripts) if (sc.id==null) sc.id=PSUid("s");
	PSIOUnique(scripts,PSIO("剧本","Scripts"));
	const warnings=[];
	for (const sc of scripts) {
		PSIOValidateScript(sc);
		const old=PSFindScript(sc.id);
		PSIOCheck(!old || !old.pkgId && !PSScriptHidden(old),"不能覆盖接收包","Cannot replace a received script",sc.id);
		if (sc.folderId && !folders.some(f=>f.id===sc.folderId)) {
			PSIOCheck(PSIOKey(sc.folderId) && PSFolderById(sc.folderId)?.kind!=="hidden","目录引用无效或受保护","Invalid or protected folder",sc.id);
			warnings.push(sc.name+" · "+PSIO("未附目录，将放入未分组","Folder absent, will be ungrouped"));
		}
	}
	for (const f of folders) PSIOCheck(PSFolderById(f.id)?.kind!=="hidden","不能覆盖隐藏目录","Cannot replace a hidden folder",f.id);
	const norm = PSStore.normalize(PSDeepClone({v:1,scripts,folders}));
	for (let i=0;i<scripts.length;i++) {
		const sc = norm.scripts[i];
		sc.nodes.forEach((n,j)=>{
			const orig=scripts[i].nodes[j];
			for (const key of PSCodecBranches) PSIOCheck((orig[key] || []).length===n[key].length,"分支内容无效","Invalid branch data",sc.name+" · "+n.id);
		});
	}
	const globals = new Set(Array.isArray(data.requiredGlobals) ? data.requiredGlobals.filter(x=>PSIOKey(x)&&x.length<=32) : []);
	return {scripts:norm.scripts,folders:norm.folders,globals,warnings,account:PSStore.accountNum};
}


function PSCopyPlan(sc) {
	return {id:PSUid("s"),nodes:new Map(sc.nodes.map(n=>[n.id,PSUid("n")]))};
}
function PSApplyCopyIds(sc, plan) {
	const local = id => plan.nodes.get(id) || id;
	sc.id = plan.id;
	sc.name = (sc.name.slice(0,55)+PSIO(" 副本"," Copy")).slice(0,64);
	sc.cloudBio = false;
	if (sc.kind==="item") sc.itemBind=null;
	if (PSSCAHasTrigger(sc)) sc.enabled=false;
	for (const n of sc.nodes) {
		n.id = local(n.id);
		PSGraphMapLinks(n,local);
		for (const key of [...PSCodecBranches,"timeRules"]) for (const b of n[key] || []) if (b.id) b.id=PSUid("b");
	}
	if (sc.graphEntry) sc.graphEntry.startNodeId=local(sc.graphEntry.startNodeId);
	for (const r of sc.timeRules || []) if (r.id) r.id=PSUid("tt");
	for (const e of sc.entries || []) {
		e.id=PSUid("e");
		e.startNodeId=local(e.startNodeId);
	}
}
function PSApplyScriptRef(ref,id,plan) {
	if (ref.kind==="count") ref.node.countScriptId=id;
	else {
		ref.node.callScriptId=id;
		ref.node.callScriptName="";
		if (plan) for (const b of ref.node.callBranches || []) b.exitId=plan.nodes.get(b.exitId)||b.exitId;
	}
}
function PSImportPlan(doc,options={}) {
	const st = PSStore.state;
	PSIOCheck(st && doc.account===PSStore.accountNum,"账号已切换，请重新预览","Account changed. Preview again.");
	const locals = st.scripts.filter(s=>!s.pkgId && !PSScriptHidden(s));
	const current = new Map(locals.map(s=>[s.id,s]));
	const copies = new Map(), selected = new Map(), warnings=new Set(doc.warnings), errors=new Set();
	const summary = {added:0,replaced:0,copied:0,skipped:0,bad:0,rows:[],globals:[],folderVars:[],warnings:[],errors:[]};
	const chosen = options.choices || {};
	const scriptList = PSDeepClone(doc.scripts);
	for (const sc of scriptList) {
		const old=current.get(sc.id);
		const choice=Object.hasOwn(chosen,sc.id) ? chosen[sc.id] : options.mode;
		const mode=choice==="copy"?"copy":choice==="skip"?"skip":!old?"add":choice==="replace"?"replace":"skip";
		const row={id:sc.id,name:sc.name,count:sc.nodes.length,existing:!!old,mode,dependencies:[],
			localName:old?.name,localCount:old?.nodes.length};
		summary.rows.push(row);
		if (mode==="skip") {summary.skipped++;continue;}
		if (mode==="replace") {
			summary.replaced++;
			if (PSRunOfScript(sc.id)) errors.add(sc.name+" · "+PSIO("运行中，请先停止","Stop this running script first"));
			if (old.nodes.length && !sc.nodes.length) warnings.add(sc.name+" · "+PSIO("空剧本将清空原有节点","Empty script will erase existing nodes"));
		} else summary.added++;
		if (mode==="copy") {copies.set(sc.id,PSCopyPlan(sc));summary.copied++;}
		selected.set(sc.id,{sc,row});
	}
	const folders=st.folders.slice(), sourceFolders=new Map(doc.folders.map(f=>[f.id,f])), clonedFolders=new Map();
	function ensureFolder(id,copy) {
		if (!id) return null;
		if (copy && clonedFolders.has(id)) return clonedFolders.get(id);
		const src=sourceFolders.get(id);
		if (!src) return null;
		const existing=folders.find(f=>f.id===id);
		if (!copy && existing) {
			if (existing.kind==="hidden") errors.add(PSIO("目录受保护","Protected folder")+" · "+src.name);
			else if (JSON.stringify(existing.vars)!==JSON.stringify(src.vars) || src.name!==existing.name)
				warnings.add(src.name+" · "+PSIO("保留本机同 ID 目录及变量","Keeping local folder and variables"));
			return id;
		}
		const f=PSDeepClone(src);
		f.parentId=ensureFolder(f.parentId,copy);
		if (copy) {
			f.id=PSUid("f");
			clonedFolders.set(id,f.id);
			if (!f.parentId) f.name=f.name.slice(0,55)+PSIO(" 副本"," Copy");
		}
		folders.push(f);
		return f.id;
	}
	if (selected.size===scriptList.length && !copies.size && options.mode!=="skip")
		for (const f of doc.folders) ensureFolder(f.id,false);
	const globals=new Set(), folderVars=new Set(), isolated=new Map(), vars={...st.vars};
	const globalNames=new Set(doc.globals);
	for (const sc of doc.scripts) for (const r of PSVariableRefs(sc,doc.folders)) if (r.scope==="global") globalNames.add(r.name);
	const reserved=new Set([...globalNames,...Object.keys(vars)]);
	for (const s of [...folders,...scriptList]) for (const k of Object.keys(s.vars||{})) reserved.add(k);
	function privateGlobal(name) {
		if (!isolated.has(name)) {
			let key,i=1;
			do { key=name.slice(0,22)+"_copy"+i++; } while (reserved.has(key));
			reserved.add(key); isolated.set(name,key);
			vars[key]=Number(st.vars?.[name]) || 0;
		}
		return isolated.get(name);
	}
	const pool=[...doc.scripts,...locals.filter(s=>!doc.scripts.some(d=>d.id===s.id))];
	const activeTargets = new Map(current);
	for (const [id,{sc}] of selected) activeTargets.set(id,sc);
	const usedBinds=new Set(st.scripts.filter(s=>!selected.has(s.id)||copies.has(s.id)).map(s=>PSItemBindKey(s.itemBind)).filter(Boolean));
	const scripts=st.scripts.slice();
	for (const [id,{sc,row}] of selected) {
		const plan=copies.get(id);
		const refs=PSLinkTargets(sc,pool);
		for (const ref of refs) {
			const target=activeTargets.get(ref.id);
			if (ref.ambiguous) { errors.add(sc.name+" · "+PSIO("同名调用不明确","Ambiguous call")+" · "+ref.name); continue; }
			if (!target) { errors.add(sc.name+" · "+PSIO("缺少依赖","Missing dependency")+" · "+(ref.id||ref.name)); continue; }
			row.dependencies.push(target.name);
			if (!selected.has(ref.id)) warnings.add(sc.name+" → "+target.name+" · "+PSIO("沿用本机剧本","Using local dependency"));
			if (ref.kind==="call" && !target.nodes.length) warnings.add(target.name+" · "+PSIO("被调剧本没有节点","Called script has no nodes"));
			if (ref.kind==="call") for (const b of ref.node.callBranches || []) {
				const src=doc.scripts.find(s=>s.id===ref.id && selected.has(ref.id)) || target;
				if (!src.nodes.some(n=>n.id===b.exitId)) errors.add(sc.name+" → "+target.name+" · "+PSIO("返回出口不存在","Missing return exit")+" "+b.exitId);
			}
			const dep=copies.get(ref.id);
			if (dep || ref.name) PSApplyScriptRef(ref,dep?.id || ref.id,dep);
		}
		for (const r of PSVariableRefs(sc,doc.folders)) {
			if (r.scope==="folder") {
				folderVars.add(r.name);
				if (!sc.folderId) warnings.add(sc.name+" · "+PSIO("目录变量没有所属目录","No folder for variable")+" "+r.name);
			}
			if (r.scope!=="global" && !(r.scope==="auto" && (globalNames.has(r.name)||Object.hasOwn(vars,r.name)))) continue;
			globals.add(r.name);
			if (!plan) continue;
			const name=privateGlobal(r.name);
			if (r.key) r.n[r.key]=name;
			else r.n.text=r.n.text.split("{var."+r.name+"}").join("{var."+name+"}");
			if ((r.n.text || "").length>PSNodeTextCap(r.n.type)) errors.add(sc.name+" · "+PSIO("重映射后文本超长","Text too long after remapping"));
		}
		sc.folderId=ensureFolder(sc.folderId,!!plan);
		if (plan) {
			PSApplyCopyIds(sc,plan);
			if (PSSCAHasTrigger(sc)) warnings.add(sc.name+" · "+PSIO("副本保留 SCA 事件 UUID，默认停用","Copy retains SCA UUIDs and starts disabled"));
			if (sc.kind==="item" && doc.scripts.find(s=>s.id===id)?.itemBind) warnings.add(sc.name+" · "+PSIO("道具副本需重新绑定","Rebind the copied item script"));
		}
		
		sc.cloudBio=row.mode==="replace" && !!current.get(id).cloudBio;
		const key=PSItemBindKey(sc.itemBind);
		if (key && usedBinds.has(key)) errors.add(sc.name+" · "+PSIO("这件道具已绑定其他剧本","Item already bound to a different script"));
		if (key) usedBinds.add(key);
		row.resultId=sc.id;
		if (row.mode==="replace") scripts[scripts.findIndex(s=>s.id===id)] = sc;
		else scripts.push(sc);
	}
	if (scripts.length>PS_MAX_SCRIPTS || folders.length>PS_MAX_FOLDERS || Object.keys(vars).length>100)
		errors.add(PSIO("超出剧本、目录或全局变量上限","Script, folder or global variable limit exceeded"));
	PSIOUnique(scripts,"Scripts");
	PSIOUnique(folders,"Folders");
	PSIOFolders(folders.filter(f=>f.kind!=="hidden"));
	const visible=scripts.filter(s=>!s.pkgId && !folders.some(f=>f.id===s.folderId && f.kind==="hidden"));
	const scaSeen=new Set();
	for (const sc of visible) for (const en of PSEntriesOf(sc)) for (const t of en.triggers || []) {
		if (t.type!=="sca_event") continue;
		if (scaSeen.has(t.uuid)) warnings.add(PSIO("多个剧本使用相同的 SCA 事件，请核对绑定","Shared SCA event, check Craft bindings")+" · "+(t.label || t.uuid));
		scaSeen.add(t.uuid);
	}
	const replaced=new Set(summary.rows.filter(r=>r.mode==="replace").map(r=>r.id));
	for (const sc of visible) {
		if (sc!==current.get(sc.id)) continue;
		for (const ref of PSLinkTargets(sc,locals)) if (ref.kind==="call" && replaced.has(ref.id)) {
			const target=selected.get(ref.id).sc;
			if (ref.name && target.name!==ref.name || (ref.node.callBranches||[]).some(b=>!target.nodes.some(n=>n.id===b.exitId)))
				errors.add(sc.name+" · "+PSIO("覆盖会破坏本机调用或返回出口","Replace would break a local call or exit"));
		}
	}
	const priorCycles=new Set(PSCallCycles(locals));
	for (const msg of PSCallCycles(visible)) if (!priorCycles.has(msg)) warnings.add(msg);
	for (const msg of PSCallCycles(doc.scripts)) warnings.add(msg);
	for (const name of globals) if (!isolated.has(name) && !Object.hasOwn(vars,name))
		warnings.add(PSIO("本机无此全局变量，初始读取为 0","Missing local global, initially reads as 0")+" · "+name);
	if (isolated.size) warnings.add(PSIO("副本独立全局变量","Private global variables")+" · "+[...isolated].map(([a,b])=>a+" → "+b).join(", "));
	summary.globals=[...globals]; summary.folderVars=[...folderVars];
	summary.folders=folders.length-st.folders.length;
	summary.warnings=[...warnings]; summary.errors=[...errors];
	summary.bad=summary.errors.length;
	summary.ok=!errors.size;
	const bindings={...st.bindings};
	for (const [key,b] of Object.entries(bindings)) if (replaced.has(b?.scriptId)) delete bindings[key];
	return {summary, next:{...st,scripts,folders,vars,bindings}};
}

function PSPreviewImport(text,options) {
	try { return PSImportPlan(PSReadImport(text),options).summary; }
	catch(e) { return {ok:false,bad:1,errors:[e.message],warnings:[],rows:[]}; }
}
function PSCommitImport(plan) {
	const {summary,next}=plan;
	if (!summary.ok || !(summary.added || summary.replaced || summary.folders)) return summary;
	const key=PSStore.baseKey();
	
	if (key) {
		PSIOCheck(PSStore.snapshot("import"),"导入前快照写入失败，已取消","Could not save the pre-import snapshot");
		const local={...next,pendingCloud:true,cloudBase:PSStore.cloudFingerprint()};
		delete local.bindings;
		const raw=PSStore.encodeLocal(local);
		PSIOCheck(PSStore.readCloud(raw) && PSStorage.set(PSStore.cloudReady?key:key+":draft",raw),
			"本机存储不足或校验失败，未应用导入","Local storage or verification failed. Nothing imported.");
	}
	PSStore.state=next;
	PSDurationRefresh();
	PSStore.requestSave();
	return summary;
}
function PSImportJSON(text,options={}) {
	try {
		const result=PSCommitImport(PSImportPlan(PSReadImport(text),options));
		return result.ok ? result : null;
	} catch(e) { return null; }
}

function PSClearAll() {
	PSStore.snapshot("clear");
	PSQueue = [];
	if (PSRuns.size) PSAbortCore(true, "clear");
	PSStore.state.scripts = [];
	PSDurationRefresh();
	PSStore.state.folders = (PSStore.state.folders || []).filter((f) => f && f.kind !== "hidden");
	PSStore.state.packages = [];
	for (const key of ["bindings", "itemMarks", "itemResume", "itemFolderVars"]) PSStore.state[key] = {};
	PSEventQueues.clear();
	PSInEvents.clear();
	PSStore.requestSave();
	PSToast(PST("toastCleared"));
}


 

const PS_PKT_TAG = "PlayScriptPayload";   
const PS_PROTO = 1;                       
const PS_MAX_PACK_CHARS = 48000;          
const PS_MAX_PKG_SCRIPTS = 20;            
const PS_HELLO_TIMEOUT_MS = 2500;         
const PS_PACKET_CAPS = Object.freeze(["pack","g3","sca1","entrySwitch","craftSlots"]);
const PS_PACK_TIMEOUT_MS = 20000;         
const PS_PKT_BURST = 10;                  
const PS_PKT_RATE = 3;                    
const PS_PKT_RESEND_MS = 5000;            
const PS_ACCEPT_MODES = ["semi", "auto", "manual", "reject", "passive"];
const PS_PKG_EMBED_MAX = 24000;      
const PS_PROP_MAX_BYTES = 60000;     
const PS_ITEM_CHECK_DEBOUNCE_MS = 400;   
const PS_ITEM_EVENTS = ["mode", "level", "action", "custom"];   
const PS_ITEM_GAP_MS = 90000;        
const PS_NOITEM_CLEAN_MS = 3 * 86400000; 
const PS_PROBE_GAP_MS = 10000;       
const PS_AUTO_RELATIONS = ["friend", "white", "owner", "master", "lover"];   

 

const PS_RECEIVE_OUTFIT=["manual","semi","auto","reject","clothes","items"];
function PSSetReceiveOutfit(value) {
	if (!PS_RECEIVE_OUTFIT.includes(value)) return false;
	PSSettings().receiveOutfit=value;
	PSStore.requestSave();
	return true;
}
function PSTrustSource(id,on) {
	if (!Number.isSafeInteger(id) || id<=0) return;
	const st=PSSettings();
	st.trustedSources=(st.trustedSources || []).filter(n=>n!==id);
	if (on) st.trustedSources.push(id);
	PSStore.requestSave();
}
function PSSettings() {
	if (!PSStore.state) return { acceptMode: "semi", maxPackChars: PS_MAX_PACK_CHARS };
	if (!PSStore.state.settings || typeof PSStore.state.settings !== "object") PSStore.state.settings = {};
	const st = PSStore.state.settings;
	if (!PS_RECEIVE_OUTFIT.includes(st.receiveOutfit)) st.receiveOutfit="manual";
	if (!Array.isArray(st.trustedSources)) st.trustedSources=[];
	if (PS_ACCEPT_MODES.indexOf(st.acceptMode) < 0) st.acceptMode = "semi";
	const n = Number(st.maxPackChars);
	st.maxPackChars = (isFinite(n) && n >= 1024) ? Math.min(n, PS_MAX_PACK_CHARS) : PS_MAX_PACK_CHARS;
	const kd = Number(st.itemKeepDays);
	st.itemKeepDays = (isFinite(kd) && kd >= 0) ? Math.min(kd, 3650) : 0;
	st.itemAutoClean = st.itemAutoClean !== false;
	return st;
}

function PSSetAcceptMode(mode) {
	if (PS_ACCEPT_MODES.indexOf(mode) < 0) return false;
	PSSettings().acceptMode = mode;
	PSStore.requestSave();
	return true;
}

function PSSetMaxPackChars(n) {
	const v = Number(n);
	if (!isFinite(v) || v <= 0) return false;
	PSSettings().maxPackChars = PSClamp(Math.floor(v), 1024, PS_MAX_PACK_CHARS);
	PSStore.requestSave();
	return true;
}

function PSSetItemAutoClean(on) {
	PSSettings().itemAutoClean = !!on;
	PSStore.requestSave();
	return true;
}

function PSSetItemKeepDays(n) {
	const v = Number(n);
	if (!isFinite(v) || v < 0) return false;
	PSSettings().itemKeepDays = PSClamp(Math.floor(v), 0, 3650);
	PSStore.requestSave();
	return true;
}

 

 
function PSPkgHash(str) {
	let h = 0x811c9dc5;
	const s = String(str ?? "");
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619) >>> 0;
	}
	return h.toString(16).padStart(8, "0");
}

 
function PSPkgCanonical(body) {
	return JSON.stringify({
		v: Number(body && body.v) || 1,
		name: String((body && body.name) || ""),
		items: Array.isArray(body && body.items) ? body.items : [],
		scripts: (body && Array.isArray(body.scripts)) ? body.scripts : [],
	});
}

function PSPkgEncode(body) {
	try {
		
		const json = JSON.stringify({
			v: Number(body && body.v) || 1,
			pkgId: String((body && body.pkgId) || ""),
			sid: String((body && body.sid) || ""),
			name: String((body && body.name) || ""),
			items: (body && Array.isArray(body.items)) ? body.items : [],
			scripts: (body && Array.isArray(body.scripts)) ? body.scripts : [],
		});
		if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToBase64 !== "function") return null;
		return LZString.compressToBase64(json);
	} catch (e) { return null; }
}

function PSPkgDecode(payload) {
	try {
		if (typeof payload !== "string" || !payload) return null;
		if (payload.startsWith("g3:")) return PSCodecDecode(payload,"g3");
		if (typeof LZString === "undefined" || !LZString || typeof LZString.decompressFromBase64 !== "function") return null;
		const json = LZString.decompressFromBase64(payload);
		if (!json) return null;
		const obj = JSON.parse(json);
		if (!obj || typeof obj !== "object" || !Array.isArray(obj.scripts)) return null;
		return obj;
	} catch (e) { return null; }
}

function PSPackages() {
	if (!PSStore.state) return [];
	if (!Array.isArray(PSStore.state.packages)) PSStore.state.packages = [];
	return PSStore.state.packages;
}

function PSPkgFind(pkgId) {
	if (typeof pkgId !== "string" || !pkgId) return null;
	return PSPackages().find((p) => p && p.pkgId === pkgId) || null;
}

 
function PSRemapScriptIds(sc, prefix) {
	if (!sc || !Array.isArray(sc.nodes)) return sc;
	const map = {};
	for (const n of sc.nodes) if (n && typeof n.id === "string") map[n.id] = prefix + n.id;
	const remapId = (v) => (typeof v === "string" && map[v]) ? map[v] : (typeof v === "string" ? v : null);
	const oldId = sc.id;
	for (const n of sc.nodes) {
		if (!n) continue;
		n.id = map[n.id] || n.id;
		PSGraphMapLinks(n, remapId);
		if (n.countScriptId === oldId) n.countScriptId = prefix + oldId;
	}
	for (const e of sc.entries || []) e.startNodeId = remapId(e.startNodeId);
	if (sc.graphEntry) sc.graphEntry.startNodeId = remapId(sc.graphEntry.startNodeId);
	sc.id = prefix + oldId;
	return sc;
}


function PSCraftSpec(group,asset,craft,by) {
	const fp=PSItemFingerprint({Asset:{Name:asset,Group:{Name:group}},Craft:{Name:craft,MemberNumber:by}});
	return {group,assetName:asset,fp,craft,by};
}
function PSSharedCraftItems(sc,items) {
	const b=sc?.itemBind;
	if (sc?.itemNoItem || !b?.group || !b.craft || !b.asset || !Number.isSafeInteger(b.by) || b.by<=0 || !items?.length) return items;
	if (!items.every(x=>x?.group && x.assetName===b.asset && x.craft===b.craft && x.by===b.by &&
		PSCraftSlotMatches(b,x.group) && x.fp===PSCraftSpec(x.group,x.assetName,x.craft,x.by).fp)) return items;
	if (items.length===1 && items[0].group===b.group) return items;
	return [PSCraftSpec(b.group,b.asset,b.craft,b.by)];
}


const PSCraftPacketAliases=new WeakMap();
function PSPkgSharedHash(body) {
	if (body?.scripts?.length!==1 || body.items?.length!==1) return null;
	const items=PSSharedCraftItems(body.scripts[0],body.items);
	return items===body.items ? null : PSPkgHash(PSPkgCanonical({...body,items}));
}
function PSFindSharedPacket(owner,hash,sid) {
	for (const r of PSPackages()) {
		if (r.owner!==owner || !r.sid || (sid && r.sid!==sid) || r.noItem || r.items?.length!==1 || !r.items[0]?.craft) continue;
		const registry=typeof CraftingAssets==="undefined" ? null : CraftingAssets;
		let alias=PSCraftPacketAliases.get(r);
		if (r.hash!==hash && alias?.registry!==registry) {
			alias={registry,hash:r.payload ? PSPkgSharedHash(PSPkgDecode(r.payload)) : null};
			PSCraftPacketAliases.set(r,alias);
		}
		if ((r.hash===hash || alias?.hash===hash) && !PSPkgSuperseded(r)) return r;
	}
	return null;
}

 
function PSPkgForItem(it) {
	if (!it || !it.Asset || !it.Asset.Group) return null;
	const marked=PSPkgFind(PSStore.state?.itemMarks?.[PSItemFingerprint(it)]?.pkg);
	if (marked && PSPkgItemMatches(marked,it) && !PSPkgSuperseded(marked)) return marked.pkgId;
	const all=PSPackages();
	for (let i=all.length-1;i>=0;i--) if (PSPkgItemMatches(all[i],it) && !PSPkgSuperseded(all[i])) return all[i].pkgId;
	return null;
}

function PSPkgFromScript(scriptId, items) {
	const sc = PSFindScript(scriptId);
	if (!sc) return { ok: false, error: "noscript" };
	if (sc.kind !== "item") return { ok: false, error: "notitem" };
	if (PSEntriesOverLimit(sc)) return { ok:false, error:"entries" };
	const itemList = Array.isArray(items) ? items.filter((x) => x && typeof x.group === "string").map((x) => ({ group: x.group, assetName: String(x.assetName || ""), fp: String(x.fp || ""), craft: String(x.craft || ""), by: Number(x.by) || 0 })) : [];
	const sca=PSSCAHasTrigger(sc);
	const sharedItems=PSSharedCraftItems(sc,itemList);
	if (sca && !PSSCAValidPackage(sc,sharedItems)) return {ok:false,error:"craft"};
	const shared=JSON.parse(JSON.stringify(PSSharedOutfitScript(sc,false)));
	
	for (const n of shared.nodes) if (n.type==="call" && n.callScriptId) {
		const target=PSFindScript(n.callScriptId);
		if (target) n.callScriptName=target.name;
	}
	const body = {
		v: 1,
		name: String(sc.name || "").slice(0, 64),
		items: sharedItems,
		scripts: [shared],
	};
	const built=PSBuildPacket(body);
	if (built.ok && sharedItems!==itemList) built.legacyItem=itemList[0];
	return built;
}
function PSBuildPacket(body) {
	const sc=body.scripts[0], sca=PSSCAHasTrigger(sc);
	const hash = PSPkgHash(PSPkgCanonical(body));
	const pkgId = "p" + hash.slice(0, 12);
	body.pkgId = pkgId;
	body.sid = sc.id;   
	const cap = PSSettings().maxPackChars;
	let payload = PSCodecEncode(body,"g3");
	if (!payload || payload.length > cap || payload.length < 2048) {
		const legacy = PSPkgEncode(body);
		if (!payload || (legacy && legacy.length < payload.length)) payload = legacy;
	}
	if (!payload) return { ok: false, error: "encode" };
	if (payload.length > cap) return { ok: false, error: "toolarge", size: payload.length, cap };
	const entries=PSEntriesOf(sc);
	return { ok: true, scriptId: sc.id, sid: sc.id, pkgId, hash, payload, name: body.name, items: body.items, sca,
		entryCount:entries.length, needsEntrySwitch:entries.some(e=>e.enabled===false),
		needsCraftSlots:entries.some(e=>e.triggers?.some(t=>t.type==="action" && t.group==="@bound")) };
}

 
function PSPkgInstall(body, owner, hash) {
	if (!body || !Array.isArray(body.scripts) || !body.scripts.length) return null;
	if (body.scripts.length > PS_MAX_PKG_SCRIPTS || body.scripts.some(PSEntriesOverLimit) || !PSSCAPackageAllowed(body)) return null;
	if (!PSStore.state) return null;
	const pkgId = String(body.pkgId || "");
	if (!pkgId) return null;
	PSPkgRemove(pkgId, { silent: true });   
	const state = PSStore.state;
	if (state.scripts.length >= PS_MAX_SCRIPTS) return null;
	if (!Array.isArray(state.folders) || state.folders.length >= PS_MAX_FOLDERS) return null;
	const folder = {
		id: PSUid("f"),
		name: String(body.name || PST("pkgUntitled")).slice(0, 64),
		parentId: null,
		kind: "hidden",
		pkgId: pkgId,
	};
	state.folders.push(folder);
	const prefix = "pkg_" + pkgId + "__";
	const ids = [];
	for (const raw of body.scripts) {
		if (!raw || typeof raw !== "object") continue;
		if (state.scripts.length >= PS_MAX_SCRIPTS) break;
		const clean = JSON.parse(JSON.stringify(raw));
		clean.kind="item";
		
		if (Array.isArray(clean.nodes)) {
			clean.nodes = clean.nodes.filter((n) => n && n.type !== "chat" && n.type !== "leave");
			for (const n of clean.nodes) {
				if (n && n.type === "judge" && (!n.judgeLineType || n.judgeLineType === "chat")) n.judgeLineType = "narr";
			}
		}
		const sc = PSStore.normalize({ v: 1, scripts: [clean] }).scripts[0];
		if (!sc) continue;
		PSRemapScriptIds(sc, prefix);
		sc.folderId = folder.id;
		sc.pkgId = pkgId;
		sc.cloudBio = false;
		sc.kind = "item";        
		sc.enabled = true;
		state.scripts.push(sc);
		ids.push(sc.id);
	}
	if (!ids.length) {
		state.folders = state.folders.filter((f) => f.id !== folder.id);
		return null;
	}
	const rec = {
		pkgId: pkgId,
		ver: Number(body.v) || 1,
		sid: String(body.sid || ""),
		items: Array.isArray(body.items) ? body.items : [],
		payload: String(body.__payload || PSPkgEncode(body) || ""),
		hash: String(hash || ""),
		owner: owner,
		name: folder.name,
		folderId: folder.id,
		scripts: ids,
		noItem: Array.isArray(body.scripts) && body.scripts.some((s) => s && s.itemNoItem === true),
		state: "active",
		installedAt: PSNow(),
		lastSeenAt: PSNow(),
	};
	PSPackages().push(rec);
	PSStore.requestSave();
	
	for (const spec of rec.items) {
		if (spec && spec.fp) PSStore.state.itemMarks[spec.fp] = { pkg: rec.pkgId, sid: rec.sid, o: rec.owner, at: PSNow() };
	}
	try { PSWatchCharacter(Player); } catch (e) { PSErr(e); }
	PSStore.requestSave();
	PSDurationRefresh();
	PSLog("剧本包已安装：", rec.name, "来自 #" + owner, "剧本 " + ids.length + " 个");
	PSRefreshDialogActivities();
	return rec;
}

 
function PSPkgRemoveScript(pkgId, scriptId) {
	const rec = PSPkgFind(pkgId);
	if (!rec || !Array.isArray(rec.scripts) || rec.scripts.indexOf(scriptId) < 0) return false;
	const sc = PSFindScript(scriptId);
	for (const A of Array.from(PSRuns.values())) if (A.scriptId === scriptId) PSAbortRun(A, true, "uninstall");
	try { PSItemResumeClear(scriptId); } catch (e) {   }
	PSStore.state.scripts = PSStore.state.scripts.filter((s) => s && s.id !== scriptId);
	rec.scripts = rec.scripts.filter((id) => id !== scriptId);
	if (rec.scripts.length) {
		if (rec.scripts.every((id) => { const s = PSFindScript(id); return s && s.itemNoItem === true; })) rec.noItem = true;
		PSStore.requestSave();
		PSLog("已强制卸载道具剧本：", sc ? sc.name : scriptId);
		PSRefreshDialogActivities();
		return true;
	}
	return PSPkgRemove(pkgId);
}

 
function PSPkgRemove(pkgId, opts) {
	opts = opts || {};
	if (!PSStore.state || typeof pkgId !== "string" || !pkgId) return false;
	const state = PSStore.state;
	const idx = PSPackages().findIndex((p) => p && p.pkgId === pkgId);
	if (idx < 0) return false;
	const rec = state.packages[idx];
	const folder = PSFolderById(rec.folderId);
	if (!opts.skipRestore) { try { PSPkgRestoreSnapshot(pkgId); } catch (e) { PSErr(e); } }
	if (state.itemResume && Array.isArray(rec.scripts)) { for (const sid of rec.scripts) delete state.itemResume[sid]; }
	if (state.itemMarks) { for (const k of Object.keys(state.itemMarks)) if (state.itemMarks[k] && state.itemMarks[k].pkg === pkgId) delete state.itemMarks[k]; }
	
	state.scripts = state.scripts.filter((s) => s && s.pkgId !== pkgId && !(folder && s.folderId === folder.id));
	state.folders = (state.folders || []).filter((f) => !(folder && f.id === folder.id));
	state.packages.splice(idx, 1);
	PSDurationRefresh();
	PSInEvents.delete(pkgId);
	PSEventQueues.delete(pkgId);
	PSStore.requestSave();
	if (!opts.silent) PSLog("剧本包已卸载：", rec.name, pkgId);
	PSRefreshDialogActivities();
	return true;
}

 
function PSOutfitOriginal(it) {
	if (!it) return null;
	return PSDeepClone(typeof ServerBundledItemFromAppearanceItem==="function"
		? ServerBundledItemFromAppearanceItem(it)
		: {Group:it.Asset.Group.Name,Name:it.Asset.Name,Color:it.Color,Property:it.Property,Craft:it.Craft,Difficulty:it.Difficulty});
}
function PSOutfitTemporary(A,C) {
	if (!A || C!==Player || !Array.isArray(C.Appearance)) return null;
	const sc=PSFindScript(A.scriptId), rec=A.pkgId?PSPkgFind(A.pkgId):null;
	if (!sc || sc.itemNoItem || (A.pkgId && (!rec || rec.noItem || rec.state==="paused"))) return null;
	const matches=it=>rec?PSCharCarriesPkg({Appearance:[it]},rec):PSCharCarriesBind({Appearance:[it]},sc.itemBind);
	const bound=new Set(C.Appearance.filter(matches).map(it=>it.Asset.Group.Name));
	if (!bound.size) return null;
	const before=new Map();
	for (const it of C.Appearance) {
		const g=it.Asset?.Group?.Name;
		if (g && !bound.has(g) && ["clothes","items"].includes(PSOutfitClassOf({Group:g},C.AssetFamily || "Female3DCG")))
			before.set(g,PSOutfitOriginal(it));
	}
	return {bound,commit(onlyGroup) {
		const after=new Map(C.Appearance.map(it=>[it.Asset?.Group?.Name,it]));
		const changes=[];
		for (const g of new Set([...before.keys(),...after.keys()])) {
			if (!g || bound.has(g) || (onlyGroup && g!==onlyGroup) || !["clothes","items"].includes(PSOutfitClassOf({Group:g},C.AssetFamily || "Female3DCG"))) continue;
			const old=before.get(g) || null;
			if (JSON.stringify(old)!==JSON.stringify(PSOutfitOriginal(after.get(g)))) changes.push([g,old]);
		}
		if (!changes.length) return;
		let owner=rec;
		if (!owner) {
			const list=PSStore.state.outfitTemps ??= [];
			owner=list.find(x=>x.scriptId===sc.id);
			if (!owner) { owner={scriptId:sc.id,bind:PSDeepClone(sc.itemBind)};list.push(owner); }
		}
		owner.snaps ??= {};
		for (const [g,old] of changes) if (!Object.hasOwn(owner.snaps,g)) owner.snaps[g]=old;
		PSStore.requestSave();
		PSScheduleItemCheck(150);
	}};
}
function PSOutfitRestoreDetached(C) {
	const st=PSStore.state;
	if (!Array.isArray(st.outfitTemps)) return;
	for (const entry of st.outfitTemps.slice()) {
		if (PSCharCarriesBind(C,entry.bind)) continue;
		st.outfitTemps.splice(st.outfitTemps.indexOf(entry),1);
		PSRestoreOutfitRecord(entry);
	}
	if (!st.outfitTemps.length) delete st.outfitTemps;
}


 
function PSPkgSnapshot(pkgId, C, groups) {
	const rec = PSPkgFind(pkgId);
	if (!rec || !C || !Array.isArray(C.Appearance) || !Array.isArray(groups)) return 0;
	if (!rec.snaps || typeof rec.snaps !== "object") rec.snaps = {};
	let n = 0;
	for (const g of groups) {
		if (typeof g !== "string" || !g) continue;
		if (Object.prototype.hasOwnProperty.call(rec.snaps, g)) continue;
		const it = C.Appearance.find((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === g) || null;
		
		rec.snaps[g] = PSOutfitOriginal(it);
		n++;
	}
	if (n) PSStore.requestSave();
	return n;
}

 
function PSPkgRestoreSnapshot(pkgId) {
	return PSRestoreOutfitRecord(PSPkgFind(pkgId));
}
function PSRestoreOutfitRecord(rec) {
	if (!rec || !rec.snaps || typeof rec.snaps !== "object") return 0;
	const C = (typeof Player !== "undefined" && Player) ? Player : null;
	if (!C || !Array.isArray(C.Appearance)) return 0;
	let n = 0;
	for (const g of Object.keys(rec.snaps)) {
		let snap = rec.snaps[g];
		if (snap && !snap.Asset && PSNativeSavedWear()) {
			if (snap.Group===g && snap.Name && PSOutfitWearSaved(C,g,snap.Name,snap,C.MemberNumber)) n++;
			continue;
		}
		if (snap && !snap.Asset) {
			if (snap.Group !== g || !snap.Name) continue;
			snap = typeof ServerBundledItemToAppearanceItem === "function"
				? ServerBundledItemToAppearanceItem(C.AssetFamily || "Female3DCG", snap)
				: { ...snap, Asset: { Name: snap.Name, Group: { Name: g } } };
			if (!snap || !snap.Asset) continue;
		}
		const idx = C.Appearance.findIndex((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === g);
		if (snap?.Asset) {
			if (snap.Asset.Group.Name!==g) continue;
			if (PSOutfitWearSaved(C,g,snap.Asset.Name,snap,C.MemberNumber)) n++;
		} else if (idx >= 0) {
			PSOutfitRemoveSlot(C,g);
			n++;
		}
	}
	rec.snaps = null;
	PSStore.requestSave();
	if (n) {
		try { if (typeof CharacterRefresh==="function") CharacterRefresh(C,true); } catch(e) { PSErr(e); }
		try { if (PSCanSend() && typeof ChatRoomCharacterUpdate==="function") ChatRoomCharacterUpdate(C); } catch(e) { PSErr(e); }
	}
	return n;
}

 

 
function PSPropOf(item) {
	if (!item || !item.Property || typeof item.Property !== "object") return null;
	const m = item.Property.PlayScript;
	if (!m || typeof m!=="object" || Array.isArray(m) || typeof m.pkg!=="string" || !m.pkg.trim()) return null;
	if (m.d != null && (typeof m.d!=="string" || m.d.length>PS_PKG_EMBED_MAX)) return null;
	return m;
}

function PSFindSelfItem(items) {
	const C = (typeof Player !== "undefined" && Player) ? Player : null;
	if (!C || !Array.isArray(C.Appearance) || !Array.isArray(items)) return null;
	for (const it of items) {
		if (!it || typeof it.group !== "string") continue;
		const found = C.Appearance.find((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === it.group && (!it.assetName || x.Asset.Name === it.assetName));
		if (found) return found;
	}
	return null;
}

function PSPropPacketBytes(C) {
	try {
		return PSUTF8Bytes(JSON.stringify({ ID: C.CharacterID || "", Appearance: C.Appearance || [], ActivePose: C.ActivePose || null }));
	} catch (e) { return 0; }
}

function PSSyncSelfAppearance(C) {
	try { if (typeof CharacterRefresh === "function") CharacterRefresh(C); } catch (e) {   }
	try {
		if (typeof ServerSend === "function" && C && C.CharacterID) {
			ServerSend("ChatRoomCharacterUpdate", { ID: C.CharacterID, Appearance: C.Appearance, ActivePose: C.ActivePose });
		}
	} catch (e) {   }
}

 
function PSPropWrite(rec) {
	if (!rec) return false;
	const item = PSFindSelfItem(rec.items);
	if (!item) return false;
	const C = (typeof Player !== "undefined" && Player) ? Player : null;
	if (!C) return false;
	if (!item.Property || typeof item.Property !== "object") item.Property = {};
	const marker = { pkg: rec.pkgId, v: rec.ver || 1, h: rec.hash || "", o: rec.owner || 0, sid: rec.sid || "", it: Array.isArray(rec.items) ? rec.items : [] };
	if (rec.payload && rec.payload.length <= PS_PKG_EMBED_MAX) marker.d = rec.payload;
	item.Property.PlayScript = marker;
	if (marker.d && PSPropPacketBytes(C) > PS_PROP_MAX_BYTES) {
		delete marker.d;   
		PSErr("剧本包内嵌会撑爆外观包，已降级为只留标记：", rec.pkgId);
	}
	PSStore.requestSave();
	PSSyncSelfAppearance(C);
	return true;
}

 
function PSBindingKey(target, scriptId) { return String(Number(target) || 0) + ":" + String(scriptId || ""); }
function PSBindingSet(target, scriptId, pkgId, items) {
	if (!PSStore.state || !scriptId || !pkgId) return null;
	if (!PSStore.state.bindings || typeof PSStore.state.bindings !== "object") PSStore.state.bindings = {};
	const key = PSBindingKey(target, scriptId);
	const rec = {
		target: Number(target) || 0, scriptId: String(scriptId), pkgId: String(pkgId),
		items: Array.isArray(items) ? items.map((x) => ({ group: String(x.group || ""), assetName: String(x.assetName || ""), fp: String(x.fp || ""), craft: String(x.craft || ""), by: Number(x.by) || 0 })) : [],
		at: PSNow(),
	};
	PSStore.state.bindings[key] = rec;
	return rec;
}
function PSBindingGet(target, scriptId) {
	const b = PSStore.state && PSStore.state.bindings;
	return (b && b[PSBindingKey(target, scriptId)]) || null;
}
 
function PSItemSpecsFor(C, items) {
	const out = [];
	for (const spec of (Array.isArray(items) ? items : [])) {
		if (!spec || typeof spec.group !== "string") continue;
		const it = PSFindRoomItem(C, [{ group: spec.group, assetName: spec.assetName }]);
		out.push({ group: spec.group, assetName: String(spec.assetName || ""), fp: it ? PSItemFingerprint(it) : String(spec.fp || ""), craft: (it && it.Craft && it.Craft.Name) ? String(it.Craft.Name) : String(spec.craft || ""), by: it && it.Craft ? (Number(it.Craft.MemberNumber) || 0) : (Number(spec.by) || 0) });
	}
	return out;
}

 
function PSItemFingerprint(it) {
	if (!it || !it.Asset || !it.Asset.Group) return "";
	const craft = (it.Craft && typeof it.Craft === "object") ? it.Craft : {};
	const prop = (it.Property && typeof it.Property === "object") ? it.Property : {};
	const nm = craft.Name || prop.CustomName || prop.Name || "";
	const by = Number(craft.MemberNumber) || 0;
	return it.Asset.Group.Name + "/" + it.Asset.Name + "|" + String(nm).slice(0, 64) + "|" + by;
}

 
function PSMarkRemember(it, mk) {
	if (!PSStore.state || !mk || !mk.pkg) return;
	const fp = PSItemFingerprint(it);
	if (!fp) return;
	const map = PSStore.state.itemMarks || (PSStore.state.itemMarks = {});
	const rec = { pkg: String(mk.pkg || ""), sid: String(mk.sid || ""), o: Number(mk.o) || 0, at: PSNow() };
	const old = map[fp];
	if (old && old.pkg === rec.pkg && old.sid === rec.sid && old.o === rec.o) { old.at = rec.at; return; }
	map[fp] = rec;
	const keys = Object.keys(map);
	if (keys.length > 300) {
		keys.sort((a, b) => (Number(map[a].at) || 0) - (Number(map[b].at) || 0));
		for (let i = 0; i < keys.length - 300; i++) delete map[keys[i]];
	}
	PSStore.requestSave();
}

 
function PSMarkRestore(it) {
	return false;
	if (typeof localStorage !== "undefined" && localStorage.getItem("PlayScriptSafeMode") === "1") return false;
	if (!PSStore.state || !it) return false;
	const fp = PSItemFingerprint(it);
	const rec = fp && PSStore.state.itemMarks ? PSStore.state.itemMarks[fp] : null;
	if (!rec || !rec.pkg) return false;
	if (rec.lastTry && PSNow() - rec.lastTry < 30000) return false;   
	const pkg = PSPkgFind(rec.pkg);
	if (!pkg) return false;
	rec.lastTry = PSNow();
	try {
		if (!it.Property || typeof it.Property !== "object") it.Property = {};
		it.Property.PlayScript = { pkg: pkg.pkgId, v: pkg.ver || 1, h: pkg.hash || "", o: pkg.owner || 0, sid: pkg.sid || "", it: Array.isArray(pkg.items) ? pkg.items.map((x) => ({ group: x.group, assetName: x.assetName })) : [] };
		PSStore.requestSave();
		return true;
	} catch (e) { return false; }
}

 
function PSPropHeal(item) {
	const m = PSPropOf(item);
	if (!m || !m.d) return false;
	if (PSPkgFind(m.pkg)) return false;
	const body = PSPkgDecode(m.d);
	if (!body) return false;
	
	if (body.scripts?.some(PSSCAHasTrigger)) return false;
	if (PSPkgHash(PSPkgCanonical(body)) !== String(m.h || "")) return false;
	const rec = PSPkgInstall(body, Number(m.o) || 0, String(m.h || ""));
	return !!rec;
}

 
function PSCraftSpecMatches(spec,group,asset,craft,by,allowVariants=true) {
	if (!spec?.group || !group || (spec.assetName && spec.assetName!==asset) ||
		(spec.craft && spec.craft!==craft) || (spec.by>0 && Number(spec.by)!==by)) return false;
	if (group===spec.group) return true;
	
	return !!(allowVariants && spec.assetName && spec.craft && spec.by>0 &&
		PSCraftSlotMatches({group:spec.group,asset:spec.assetName,craft:spec.craft},group));
}
function PSPkgItemMatches(rec,it) {
	const group=it?.Asset?.Group?.Name;
	return !!group && !!rec?.items?.some(s=>PSCraftSpecMatches(s,group,it.Asset.Name,it.Craft?.Name || "",
		Number(it.Craft?.MemberNumber) || 0,!rec.noItem));
}

function PSPkgSuperseded(rec) {
	const spec=rec?.items?.length===1 && rec.items[0];
	if (!rec?.sid || !rec.owner || rec.noItem || !spec?.craft || !spec.assetName || !(spec.by>0)) return false;
	const list=PSPackages();
	const at=Number(rec.installedAt) || 0;
	let later=true;
	for (let i=list.length-1;i>=0;i--) {
		const r=list[i];
		if (r===rec || r.pkgId===rec.pkgId) {later=false;continue;}
		if (r.owner!==rec.owner || r.sid!==rec.sid || r.noItem || r.items?.length!==1) continue;
		const other=Number(r.installedAt) || 0;
		if (other<at || (other===at && !later)) continue;
		const x=r.items[0];
		if (x?.assetName===spec.assetName && x.craft===spec.craft && x.by===spec.by &&
			PSCraftSpecMatches(spec,x.group,x.assetName,x.craft,x.by)) return true;
	}
	return false;
}
function PSPkgWornItems(C,rec) {
	if (!Array.isArray(C?.Appearance) || !rec?.items?.length || PSPkgSuperseded(rec)) return [];
	return C.Appearance.filter(it=>PSPkgItemMatches(rec,it));
}
function PSCharCarriesPkg(C, rec) {
	return !!rec?.items?.length && Array.isArray(C?.Appearance) && !PSPkgSuperseded(rec) &&
		C.Appearance.some(it=>PSPkgItemMatches(rec,it));
}
 
function PSPkgOwnerCarries(rec) {
	if (!rec || !Number.isInteger(Number(rec.owner))) return false;
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	const C = chars.find((x) => x && Number(x.MemberNumber) === Number(rec.owner));
	return PSCharCarriesPkg(C, rec);
}

 
function PSPkgAbortRuns(pkgId) {
	for (const A of Array.from(PSRuns.values())) {
		if (A.pkgId === pkgId && !A.pkgPauseImmune) PSAbortRun(A, true, "pkg-paused");
	}
}

 
function PSScheduleItemCheck(delayMs) {
	if (PSItemCheckTimer) return;
	try {
		PSItemCheckTimer = setTimeout(() => {
			PSItemCheckTimer = null;
			try { PSWatchAll(); PSItemScan(); PSProbeRoom(); PSItemResumeAll(); } catch (e) { PSErr(e); }
			try { PSNoItemSpread(); PSAutoDeliverBindings(); } catch (e) {   }
		}, Math.max(0, Number(delayMs) || 0));
	} catch (e) {   }
}

 
let PSItemScanBusy = false;
function PSItemScan() {
	if (PSItemScanBusy) return;
	PSItemScanBusy = true;
	try { PSItemScanCore(); } finally { PSItemScanBusy = false; PSDurationRefresh(); }
	PSRefreshDialogActivities();
}
function PSItemScanCore() {
	if (!PSStore.state) return;
	const C = (typeof Player !== "undefined" && Player) ? Player : null;
	if (!C || !Array.isArray(C.Appearance)) return;
	if (!C.Appearance.length) return;   
	try { PSWatchCharacter(C); } catch (e) {   }
	PSOutfitRestoreDetached(C);
	const now = PSNow();
	const seen = {};
	let changed = false;   
	const keepDays = PSSettings().itemKeepDays || 0;
	const autoClean = PSSettings().itemAutoClean !== false;
	for (const it of C.Appearance) {
		
		let rec=PSPkgFind(PSPkgForItem(it));
		const mark=PSPropOf(it);
		if (mark) {
			if (!rec) {
				if (!PSPkgFind(mark.pkg)) PSPropHeal(it);
				rec=PSPkgFind(mark.pkg);
				if (rec && PSPkgItemMatches(rec,it) && !PSPkgSuperseded(rec)) PSMarkRemember(it,mark);
				else rec=null;
			}
			try { delete it.Property.PlayScript; } catch (e) {   }
		}
		if (!rec) continue;
		seen[rec.pkgId] = true;
		rec.lastSeenAt = now;   
		if (rec.state === "paused") { rec.state = "active"; changed = true; PSLog("剧本包恢复（物品回来了）：", rec.name); }
	}
	for (const rec of PSPackages().slice()) {
		if (!rec.items || !rec.items.length) continue;
		if (rec.noItem) {
			
			if (autoClean) {
				const idle = now - (rec.lastSeenAt || rec.installedAt || 0);
				if (idle > PS_NOITEM_CLEAN_MS) {
					PSLog("无道具剧本 3 天未使用，自动清理：", rec.name);
					PSPkgRemove(rec.pkgId);
				}
			}
			continue;
		}
		if (rec.snaps && !PSCharCarriesPkg(C,rec)) PSPkgRestoreSnapshot(rec.pkgId);
		if (seen[rec.pkgId]) continue;
		if (rec.state !== "paused") {
			rec.state = "paused";
			changed = true;
			PSPkgAbortRuns(rec.pkgId);
			PSLog("剧本包暂停（物品不在身上）：", rec.name);
		} else {
			const idle = now - (rec.lastSeenAt || rec.installedAt || 0);
			const expire = autoClean ? (idle > PS_ITEM_GAP_MS) : (keepDays > 0 && idle > keepDays * 86400000);
			if (expire) {
				PSLog(autoClean ? "剧本包卸载（物品不在，默认 90 秒）：" : "剧本包卸载（暂停超过设定天数）：", rec.name);
				PSPkgRemove(rec.pkgId);
			}
		}
	}
	if (changed) PSStore.requestSave();
	try { PSNoItemSpread(); } catch (e) {   }
}

const PSRecentInteractions = new Map();
const PSRelayAttempts = new Map();
function PSResetRelays(all) {
	if (all) {
		PSSCACloseSetup();
		PSBindDeliverAt.clear();
		PSDurationSuspend();
		PSUI.askQueue=[];
		PSUI.askCurrent=null;
		if (PSUI.askWin) PSUI.askWin.style.display="none";
	}
	for (const [key, a] of PSRelayAttempts) if (all || !PSPeerInRoom(a.target)) PSRelayAttempts.delete(key);
	for (const cache of [PSRecentInteractions, PSPeerKnown, PSPendingAck, PSFallbackTargets]) {
		for (const n of cache.keys()) if (all || !PSPeerInRoom(n)) cache.delete(n);
	}
}

function PSNoItemPushTo(t, rec, scriptId, opts) {
	if (!PSPeerInRoom(t)) return;
	const key = t + ":" + scriptId;
	const prior = PSRelayAttempts.get(key);
	if (prior) {
		if (prior.waiting && prior.events.length < 32) prior.events.push(opts);
		return;
	}
	const script = PSFindScript(scriptId);
	const binding = PSItemBindKey(script.itemBind);
	const a = { target:t, waiting:true, events:[opts] };
	PSRelayAttempts.set(key, a);
	const replay = (passive) => {
		if (PSRelayAttempts.get(key) !== a || !PSCanSend() || !PSPeerInRoom(t)) return;
		if (PSFindScript(scriptId) !== script || PSItemBindKey(script.itemBind) !== binding ||
			!script.itemNoItem || (script.pkgId && PSPkgFind(script.pkgId) !== rec)) return;
		if (!passive && (PSPeerKnown.has(t) || PSPendingAck.has(t))) return;
		if (!passive) { PSFallbackTargets.add(t); PSDurationRefresh(); }
		PSRelayAttempts.delete(key);
		for (const event of a.events) PSFire(scriptId, Object.assign({}, event, { relayLocal:true, manual:false }));
	};
	const d = opts.event.data;
	
	PSPkgPush(scriptId, t, (res) => {
		if (res.status === "passive") return replay(true);
		if (res.why === "no-response") {
			setTimeout(() => replay(false), 15000);
			return;
		}
		a.waiting = false;
		a.events.length = 0;
	}, { items: rec.items, interaction: { action:d.action, group:d.group } });
	setTimeout(() => {
		if (PSRelayAttempts.get(key) === a) PSRelayAttempts.delete(key);
	}, 30000);
}


function PSCraftSlotMatches(bind, group) {
	if (!bind.group || group===bind.group) return true;
	if (!bind.craft || !group) return false;
	if (/^Item(Mouth[123]?|Torso[12]?)$/.test(bind.group) && /^Item(Mouth[123]?|Torso[12]?)$/.test(group) &&
		PSActBaseGroup(group)===PSActBaseGroup(bind.group)) return true;
	const variants=typeof CraftingAssets!=="undefined" && CraftingAssets?.[bind.asset];
	if (!Array.isArray(variants)) return false;
	const find=g=>variants.find(a=>a?.Name===bind.asset && a.Group?.Name===g);
	const base=find(bind.group), actual=find(group);
	return !!base && !!actual && (base.DynamicGroupName || bind.group)===(actual.DynamicGroupName || group);
}
function PSItemMatchesBind(it,bind) {
	return !!it?.Asset?.Group && !!bind && (!bind.asset || it.Asset.Name===bind.asset) &&
		(!bind.craft || (it.Craft?.Name || "")===bind.craft) &&
		(!(bind.by>0) || Number(it.Craft?.MemberNumber)===Number(bind.by)) &&
		PSCraftSlotMatches(bind,it.Asset.Group.Name);
}
function PSBoundItems(C,bind) {
	return Array.isArray(C?.Appearance) && bind ? C.Appearance.filter(it=>PSItemMatchesBind(it,bind)) : [];
}
function PSBoundItem(C, bind) {
	return Array.isArray(C?.Appearance) && C.Appearance.find(it=>PSItemMatchesBind(it,bind)) || false;
}

function PSCharCarriesBind(C,bind) {return !!PSBoundItem(C,bind);}

const PSFallbackTargets = new Set();
const PSPendingAck = new Set();   
const PSPeerKnown = new Set();    
function PSPeerInRoom(t) {
	const n = Number(t);
	if (!Number.isInteger(n) || n <= 0) return false;
	const list = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	return list.some((c) => c && Number(c.MemberNumber) === n);
}
 
const PSLaterFallback = new Set();
function PSMarkFallbackLater(t) {
	const n = Number(t);
	if (!Number.isInteger(n) || n <= 0 || PSLaterFallback.has(n)) return;
	PSLaterFallback.add(n);
	setTimeout(() => {
		PSLaterFallback.delete(n);
		if (PSPeerKnown.has(n) || PSPendingAck.has(n)) return;
		PSFallbackTargets.add(n); PSDurationRefresh();
	}, 15000);
}

const PSBindDeliverAt = new Map();
 
function PSAutoDeliverBindings() {
	const present=new Set();
	if (!PSStore.state || !PSCanSend()) return 0;
	const me = (typeof Player !== "undefined" && Player) ? Number(Player.MemberNumber) : null;
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	let n = 0;
	for (const sc of PSStore.state.scripts.slice()) {
		if (!sc || sc.pkgId || sc.enabled === false || sc.kind !== "item" || !sc.itemBind) continue;
		const bind = sc.itemBind;
		for (const C of chars) {
			if (!C || !Number.isInteger(Number(C.MemberNumber)) || Number(C.MemberNumber) === me) continue;
			const it=PSBoundItem(C,bind);
			if (!it) continue;
			const key = Number(C.MemberNumber) + ":" + sc.id;
			present.add(key);
			
			const identity=PSItemBindKey(bind), fp=PSItemFingerprint(it), last=PSBindDeliverAt.get(key);
			if (last && last.me===me && last.fp===fp && PSNow()-last.at<30000) continue;
			PSBindDeliverAt.set(key,{me,fp,at:PSNow()});
			const spec=PSItemSpecsFor(C,[{group:it.Asset.Group.Name,assetName:it.Asset.Name}])[0];
			const built = PSPkgFromScript(sc.id, [spec]);
			if (!built.ok) continue;
			n++;
			const probe=PSPkgProbe(Number(C.MemberNumber), built.pkgId, built.hash, (r) => {
				if (r && r.ok) return;
				const current=PSFindScript(sc.id);
				const wearer=typeof ChatRoomCharacter!=="undefined" && ChatRoomCharacter.find(c=>c.MemberNumber===C.MemberNumber);
				if (!current || current.enabled===false || !wearer || PSItemBindKey(current.itemBind)!==identity) return;
				const actual=PSBoundItem(wearer,current.itemBind);
				if (!actual) return;
				const live={group:actual.Asset.Group.Name,assetName:actual.Asset.Name};
				if ([...PSPending.values()].some(p=>p.target===C.MemberNumber && p.built?.pkgId===built.pkgId)) return;
				PSLog("道具剧本自动推送：", sc.name, "→ #" + C.MemberNumber);
				PSPkgPush(sc.id, Number(C.MemberNumber), null, { items: [live] }, (res) => {
					const tn = Number(C.MemberNumber);
					if ((PSPendingAck.has(tn) || PSPeerKnown.has(tn)) && PSPeerInRoom(tn)) return;   
					if (res && (res.why === "no-response" || res.why === "timeout")) { PSMarkFallbackLater(Number(C.MemberNumber)); return; }
					if (!res || (!res.ok && res.status !== "rejected" && res.why !== "rejected")) PSFallbackTargets.add(Number(C.MemberNumber));
					else if (res && res.ok) PSFallbackTargets.delete(Number(C.MemberNumber));
					PSDurationRefresh();
				});
			});
			
			if (!probe) PSBindDeliverAt.delete(key);
		}
	}
	for (const key of PSBindDeliverAt.keys()) if (!present.has(key)) {
		PSBindDeliverAt.delete(key);
	}
	return n;
}

const PSNoItemSpreadAt = {};
 
function PSNoItemSpread() {
	if (!PSStore.state || !PSCanSend()) return 0;
	const me = (typeof Player !== "undefined" && Player) ? Number(Player.MemberNumber) : null;
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	let n = 0;
	for (const rec of PSPackages().slice()) {
		if (!rec || !rec.noItem || !Array.isArray(rec.items) || !rec.items.length) continue;
		for (const C of chars) {
			if (!C || !Number.isInteger(Number(C.MemberNumber)) || Number(C.MemberNumber) === me) continue;
			if (Number(C.MemberNumber) === Number(rec.owner)) continue;   
			if (!PSCharCarriesPkg(C, rec)) continue;
			for (const sid of (Array.isArray(rec.scripts) ? rec.scripts : [])) {
				const sc = PSFindScript(sid);
				if (!sc || sc.itemNoItem !== true) continue;
				const key = Number(C.MemberNumber) + ":" + sid;
				if (PSNoItemSpreadAt[key] && PSNow() - PSNoItemSpreadAt[key] < 30000) continue;
				const built = PSPkgFromScript(sid, rec.items);
				if (!built.ok) continue;
				PSNoItemSpreadAt[key] = PSNow();
				n++;
				PSPkgProbe(Number(C.MemberNumber), built.pkgId, built.hash, (r) => {
					if (r && r.ok) return;
					PSLog("无道具剧本跟随道具转手，推送给 #" + C.MemberNumber + "：", sc.name);
					PSPkgPush(sid, Number(C.MemberNumber), null, { items: rec.items });
				});
			}
		}
	}
	return n;
}

 

const PSProbeAt = {};

function PSPkgProbe(target, pkgId, hash, cb) {
	if (!Number.isInteger(target) || target <= 0 || !pkgId) return null;
	const key = target + ":" + pkgId;
	if (PSProbeAt[key] && (PSNow() - PSProbeAt[key]) < PS_PROBE_GAP_MS) return null;
	PSProbeAt[key] = PSNow();
	const rid = PSUid("rid");
	const p = { rid: rid, target: target, cb: cb, timer: null, stage: "probe", probe: { pkg: pkgId, h: hash } };
	PSPending.set(rid, p);
	p.timer = setTimeout(() => {
		PSPending.delete(rid);
		if (cb) cb({ ok: false, why: "no-response" });
	}, PS_HELLO_TIMEOUT_MS);
	PSPktEnqueue(target, { k: "hello", rid: rid, v: PS_VERSION, caps: PS_PACKET_CAPS, probe: [{ pkg: pkgId, h: hash }] });
	return rid;
}

 
function PSFindRoomItem(C, items) {
	if (!C || !Array.isArray(C.Appearance) || !Array.isArray(items)) return null;
	for (const spec of items) {
		if (!spec || typeof spec.group !== "string") continue;
		const found = C.Appearance.find((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === spec.group && (!spec.assetName || x.Asset.Name === spec.assetName));
		if (found) return found;
	}
	return null;
}

 
function PSBindItem(scriptId, target, items, fromPush) {
	const sc = PSFindScript(scriptId);
	if (!sc) return { ok: false, why: "noscript" };
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	const C = chars.find((x) => x && x.MemberNumber === target);
	if (!C) return { ok: false, why: "notinroom" };
	const item = PSFindRoomItem(C, items);
	if (!item) return { ok: false, why: "noitem" };
	if (PSSCAHasTrigger(sc) && !PSCharCarriesBind({Appearance:[item]},sc.itemBind)) return {ok:false,why:"craft"};
	const specs = PSItemSpecsFor(C, items);
	const built = PSPkgFromScript(scriptId, specs);
	if (!built.ok) return { ok: false, why: built.error };
	
	PSBindingSet(target, scriptId, built.pkgId, specs);
	if (!fromPush) PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS);   
	return { ok: true, pkgId: built.pkgId, hash: built.hash, items: specs };
}

 
function PSFindBoundTarget(scriptId) {
	const me = (typeof Player !== "undefined" && Player) ? Player.MemberNumber : null;
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	const inRoom = new Set(chars.filter((C) => C && C.MemberNumber !== me).map((C) => C.MemberNumber));
	const bindings = (PSStore.state && PSStore.state.bindings) ? PSStore.state.bindings : {};
	for (const k of Object.keys(bindings)) {
		const b = bindings[k];
		if (!b || b.scriptId !== scriptId) continue;
		if (inRoom.has(Number(b.target))) return Number(b.target);
	}
	return null;
}

 
function PSProbeRoom() {
	if (!PSStore.state || !PSCanSend()) return;
	const me = (typeof Player !== "undefined" && Player) ? Player.MemberNumber : null;
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	const inRoom = new Set(chars.filter((C) => C && C.MemberNumber !== me).map((C) => C.MemberNumber));
	const bindings = PSStore.state.bindings || {};
	for (const k of Object.keys(bindings)) {
		const b = bindings[k];
		if (!b || !inRoom.has(Number(b.target))) continue;
		const sc = PSFindScript(b.scriptId);
		if (!sc || sc.kind !== "item") continue;
		const wearer = chars.find(c => c && c.MemberNumber === Number(b.target));
		const saved = Array.isArray(b.items) ? b.items : [];
		
		if (!wearer || !saved.some(x => {
			const it = PSFindRoomItem(wearer, [x]);
			return it && (!x.fp || PSItemFingerprint(it) === x.fp);
		})) continue;
		const items = saved.map(x => {
			if (!x.fp || x.craft !== undefined) return x;
			const it = PSFindRoomItem(wearer, [x]);
			return it && PSItemFingerprint(it) === x.fp ? PSItemSpecsFor(wearer, [x])[0] : x;
		});
		const built = PSPkgFromScript(sc.id, items);
		if (!built.ok) continue;
		if (PSPushing[built.pkgId]) continue;   
		if (b.pkgId !== built.pkgId) PSBindingSet(Number(b.target), sc.id, built.pkgId, items);
		PSPkgProbe(Number(b.target), built.pkgId, built.hash, (r) => {
			if (!r || r.ok) return;
			const current=PSFindScript(sc.id), target=ChatRoomCharacter.find(c=>c?.MemberNumber===Number(b.target));
			if (!target || current!==sc || current.enabled===false) return;
			const live=items.map(x=>{
				const it=PSFindRoomItem(target,[x]);
				if (it && (!x.fp || PSItemFingerprint(it)===x.fp)) return x;
				if (!x.craft || !x.by || !PSDurationMatches(current.itemBind,{...x,asset:x.assetName})) return null;
				const alt=PSBoundItem(target,current.itemBind);
				return alt && {group:alt.Asset.Group.Name,assetName:alt.Asset.Name};
			});
			if (live.some(x=>!x)) return;
			PSLog("对方没有/版本旧，重推剧本包：", built.pkgId);
			PSPkgPush(sc.id, Number(b.target), null, { items: live });
		});
	}
}

 
function PSProbeDelegated() { PSProbeRoom(); }

 

const PSPktOutbox = [];        
let PSPktTokens = PS_PKT_BURST;
let PSPktRefillAt = PSNow();
const PSPending = new Map();   
const PSLastIncoming = [];     

function PSPktRefill() {
	const now = PSNow();
	const dt = Math.max(0, now - PSPktRefillAt) / 1000;
	PSPktRefillAt = now;
	PSPktTokens = Math.min(PS_PKT_BURST, PSPktTokens + dt * PS_PKT_RATE);
}

function PSNetSendRaw(target, body) {
	if (!Number.isInteger(target) || target <= 0) return false;
	try {
		if (typeof ServerSend !== "function") return false;
		ServerSend("ChatRoomChat", {
			Content: "PlayScript",
			Type: "Hidden",
			Target: target,
			Dictionary: [Object.assign({ Tag: PS_PKT_TAG, p: PS_PROTO }, body)],
		});
		return true;
	} catch (e) { PSErr("PSNetSendRaw", e); return false; }
}

function PSPktEnqueue(target, body) {
	if (!Number.isInteger(target) || target <= 0 || !body) return false;
	if (PSPktOutbox.length >= 60) PSPktOutbox.shift();   
	PSPktOutbox.push({ target: target, body: body, at: PSNow() });
	PSPktPump();
	return true;
}

function PSPktPump() {
	if (!PSPktOutbox.length) return;
	if (!PSCanSend()) return;
	PSPktRefill();
	while (PSPktOutbox.length && PSPktTokens >= 1) {
		const item = PSPktOutbox[0];
		if (!PSNetSendRaw(item.target, item.body)) return;
		PSPktOutbox.shift();
		PSPktTokens -= 1;
	}
}

 

function PSAcceptDecision(ownerNum) {
	const mode = PSSettings().acceptMode;
	if (mode === "auto") return "ok";
	if (mode === "reject") return "rejected";
	if (mode === "passive") return "passive";
	if (PSSettings().trustedSources.includes(ownerNum)) return "ok";
	if (mode === "manual") return "ask";
	return PSRelationDecision(ownerNum);
}
function PSRelationDecision(ownerNum) {
	if (!Number.isSafeInteger(ownerNum) || ownerNum<=0) return "ask";
	const C = PSCharObjectOf(ownerNum);
	const rels = PSRelationSet(C) || [];
	for (const r of rels) if (PS_AUTO_RELATIONS.indexOf(r) >= 0) return "ok";
	return "ask";
}

function PSOnHello(pkt, sender) {
	const probe = Array.isArray(pkt.probe) ? pkt.probe.slice(0, 20) : [];
	const have = [];
	for (const x of probe) {
		if (!x || typeof x.pkg !== "string") continue;
		const rec=PSPkgFind(x.pkg);
		const shared=!rec && x.h && x.pkg==="p"+x.h && PSFindSharedPacket(sender,x.h);
		have.push({pkg:x.pkg,h:rec?rec.hash:shared?x.h:null,state:rec?.state || shared?.state || "missing"});
	}
	PSPktEnqueue(sender, {
		k: "ack",
		rid: String(pkt.rid || ""),
		v: PS_VERSION,
		caps: PS_PACKET_CAPS,
		maxEntries: PS_MAX_ENTRIES,
		acceptMode: PSSettings().acceptMode,
		maxBytes: PSSettings().maxPackChars,
		scanning: false,
		have: have,
	});
}

function PSOnAck(pkt, sender) {
	const p = PSPending.get(String(pkt.rid || ""));
	if (!p || p.target !== sender) return;
	
	if (p.stage === "probe") {
		clearTimeout(p.timer);
		PSPending.delete(p.rid);
		const have = Array.isArray(pkt.have) ? pkt.have : [];
		const hit = have.find((x) => x && x.pkg === p.probe.pkg && x.h === p.probe.h && x.state !== "missing") || null;
		if (p.cb) p.cb({ ok: !!hit, have: hit, ack: pkt });
		return;
	}
	if (p.stage !== "hello") return;
	clearTimeout(p.timer);
	const caps = Array.isArray(pkt.caps) ? pkt.caps : [];
	
	const maxEntries=Number.isSafeInteger(pkt.maxEntries) && pkt.maxEntries>0 ? pkt.maxEntries : PS_LEGACY_MAX_ENTRIES;
	const tooMany=p.built.entryCount>maxEntries;
	const ignoresSwitch=p.built.needsEntrySwitch && !caps.includes("entrySwitch");
	const ignoresSlots=p.built.needsCraftSlots && !caps.includes("craftSlots");
	if (caps.indexOf("pack") < 0 || (p.built.sca && !caps.includes("sca1")) || tooMany || ignoresSwitch || ignoresSlots) {
		PSPending.delete(p.rid);
		delete PSPushing[p.built.pkgId];
		if (tooMany) PSToast(PSIO("「"+p.built.name+"」未发送。对方最多支持 "+maxEntries+" 个入口，请更新 PlayScript。",
			"Could not send “"+p.built.name+"”. The recipient supports up to "+maxEntries+" entries. Please update PlayScript."));
		else if (ignoresSwitch) PSToast(PSIO("「"+p.built.name+"」未发送。对方的 PlayScript 版本会忽略入口开关，请先更新。",
			"Could not send “"+p.built.name+"”. The recipient needs to update PlayScript to honor disabled entries."));
		else if (ignoresSlots) PSToast(PSIO("「"+p.built.name+"」未发送。对方需要更新 PlayScript 才能使用跟随绑定物品的动作。",
			"Could not send “"+p.built.name+"”. The recipient needs to update PlayScript to show actions on the worn item."));
		if (p.cb) p.cb({ ok: false, why: "unsupported", ack: pkt });
		if (p.done) p.done({ ok: false, why: "unsupported" });
		return;
	}
	
	if (p.built.legacyItem && !caps.includes("craftSlots")) {
		const body=PSPkgDecode(p.built.payload);
		const legacy=body && PSBuildPacket({...body,items:[p.built.legacyItem]});
		delete PSPushing[p.built.pkgId];
		if (!legacy?.ok) {
			PSPending.delete(p.rid);
			const error={ok:false,why:legacy?.error || "encode"};
			p.cb?.(error); p.done?.(error);
			return;
		}
		p.built=legacy;
		PSPushing[legacy.pkgId]=true;
	}
	
	const haveList = Array.isArray(pkt.have) ? pkt.have : [];
	const already = haveList.find((x) => x && x.pkg === p.built.pkgId && x.h === p.built.hash && x.state !== "missing");
	if (already) {
		PSPending.delete(p.rid);
		delete PSPushing[p.built.pkgId];
		if (p.built) PSMarkDelegated(p, sender);
		if (p.cb) p.cb({ ok: true, status: "ok", already: true, pkgId: p.built.pkgId });
		if (p.done) p.done({ ok: true, already: true });
		return;
	}
	
	let payload = p.built.payload;
	if (payload.startsWith("g3:") && !caps.includes("g3")) {
		const body = PSPkgDecode(payload);
		payload = body && PSPkgEncode(body);
	}
	const cap = Math.min(PSSettings().maxPackChars, Number(pkt.maxBytes) > 0 ? Number(pkt.maxBytes) : PS_MAX_PACK_CHARS);
	if (!payload || payload.length > cap) {
		clearTimeout(p.timer);
		PSPending.delete(p.rid);
		delete PSPushing[p.built.pkgId];
		const err = { ok:false, why: payload ? "toolarge" : "encode", size:payload ? payload.length : 0, cap };
		if (p.cb) p.cb(err);
		if (p.done) p.done(err);
		return;
	}
	p.stage = "pack";
	p.ack = pkt;
	p.timer = setTimeout(() => {
		PSPending.delete(p.rid);
		delete PSPushing[p.built.pkgId];
		if (p.cb) p.cb({ ok: false, why: "timeout", stage: "pack" });
		if (p.done) p.done({ ok: false, why: "timeout" });
	}, PS_PACK_TIMEOUT_MS);
	PSPktEnqueue(sender, {
		k: "pack",
		rid: p.rid,
		pkg: p.built.pkgId,
		h: p.built.hash,
		name: p.built.name,
		payload: payload,
		interaction: p.interaction,
	});
}

 
function PSMarkDelegated(p, sender) {
	if (!p || !p.built) return;
	const q = PSEventQueueOf(p.built.pkgId, true);
	q.executor = "wearer";
	q.target = sender;
	q.scriptId = p.built.scriptId;   
	PSDelegated[p.built.scriptId] = { pkgId: p.built.pkgId, target: sender, hash: p.built.hash, items: p.built.items || [], at: PSNow() };
}

function PSOnPack(pkt, sender) {
	const rid = String(pkt.rid || "");
	const reply = (status, extra) => PSPktEnqueue(sender, Object.assign({ k: "packOk", rid: rid, status: status }, extra || {}));
	const payload = String(pkt.payload || "");
	if (!payload || payload.length > PSSettings().maxPackChars) { reply("error", { reason: "size" }); return; }
	const body = PSPkgDecode(payload);
	if (!body) { reply("error", { reason: "decode" }); return; }
	if (String(body.pkgId) !== String(pkt.pkg)) { reply("error", { reason: "pkgid" }); return; }
	if (PSPkgHash(PSPkgCanonical(body)) !== String(pkt.h || "")) { reply("error", { reason: "hash" }); return; }
	if (body.scripts.some(PSEntriesOverLimit)) { reply("error",{reason:"entries"}); return; }
	if (!PSSCAPackageAllowed(body)) { reply("error",{reason:"craft"}); return; }
	const existing = PSPkgFind(body.pkgId);
	if (existing && existing.hash === String(pkt.h || "")) { reply("ok", { applied: false }); return; }
	if (body.sid && PSFindSharedPacket(sender,PSPkgSharedHash(body) || pkt.h,body.sid)) {
		reply("ok",{applied:false}); return;
	}
	body.__payload = payload;   
	const decision = PSAcceptDecision(sender);
	if (decision === "rejected") { reply("rejected"); return; }
	if (decision === "passive") { reply("passive"); return; }
	
	const recent = PSRecentInteractions.get(sender);
	const replay = recent && pkt.interaction && PSNow() - recent.at < 10000 &&
		recent.ev.data.action === pkt.interaction.action && recent.ev.data.group === pkt.interaction.group;
	const installNow = () => {
		const rec = PSPkgInstall(body, sender, String(pkt.h || ""));
		if (rec) {
			PSToast(PST("toastPkgInstalled", rec.name));
			reply("ok", { applied: true });
			if (rec.noItem && replay && PSRecentInteractions.get(sender) === recent &&
				PSCanSend() && PSPeerInRoom(sender) && PSNow() - recent.at < 60000) {
				PSDispatchTriggered(recent.ev, rec.pkgId);
			}
		} else {
			reply("error", { reason: "install" });
		}
	};
	if (decision === "ok") { installNow(); return; }
	PSPktEnqueue(sender, { k: "packPending", rid: rid });   
	PSAskAccept(body, sender, (ans) => {
		if (ans === "ok" && PSPkgFind(body.pkgId)?.hash===String(pkt.h || "")) reply("ok",{applied:false});
		else if (ans === "ok") installNow();
		else if (ans === "rejected") reply("rejected");
		else reply("passive");
	});
}

function PSOnPackPending(pkt, sender) {
	const t = Number(sender);
	if (Number.isInteger(t) && t > 0) PSPendingAck.add(t);
}

function PSOnPackOk(pkt, sender) {
	const p = PSPending.get(String(pkt.rid || ""));
	if (!p || p.target !== sender) return;
	clearTimeout(p.timer);
	PSPending.delete(p.rid);
	if (p.built) delete PSPushing[p.built.pkgId];
	const status = String(pkt.status || "error");
	const ok = status === "ok";
	if (ok && p.built) {
		PSMarkDelegated(p, sender);
		PSEventFlush(p.built.pkgId);
	}
	if (status === "rejected" && p.built) {
		PSDenied[p.target + ":" + p.built.pkgId + ":" + p.built.hash] = PSNow();
		if (p.denyKey) PSDenied[p.denyKey]=PSNow();
	}
	if (p.cb) p.cb({ ok: ok, status: status, applied: !!pkt.applied, pkgId: p.built ? p.built.pkgId : null });
	if (p.done) p.done({ ok: ok, status: status });
}

function PSOnEvt(pkt, sender) {
	const pkgId = String(pkt.pkg || "");
	const seq = Number(pkt.seq) || 0;
	const ack = () => PSPktEnqueue(sender, { k: "evtOk", pkg: pkgId, seq: seq });
	const rec = PSPkgFind(pkgId);
	if (!rec) { ack(); return; }          
	const st = PSInEventsOf(pkgId);
	if (seq <= st.lastSeq) { ack(); return; }   
	st.pending.push({ seq: seq, kind: String(pkt.kind || "event"), data: pkt.data, at: PSNow() });
	st.pending.sort((a, b) => a.seq - b.seq);
	PSInEventsDrain(pkgId);
	ack();
}

function PSOnEvtOk(pkt) {
	const pkgId = String(pkt.pkg || "");
	const seq = Number(pkt.seq) || 0;
	const q = PSEventQueues.get(pkgId);
	if (!q) return;
	q.cursor = Math.max(q.cursor, seq);
	q.ops = q.ops.filter((op) => op.seq > q.cursor);
	PSEventFlush(pkgId);
}

function PSOnBye(pkt, sender) {
	const pkgId = String(pkt.pkg || "");
	const rec = PSPkgFind(pkgId);
	if (!rec || rec.owner !== sender) return;
	PSPkgRemove(pkgId, { silent: true });
}

 
function PSOnHidden(data) {
	if (!data || data.Type !== "Hidden") return false;
	const list = Array.isArray(data.Dictionary) ? data.Dictionary : null;
	if (!list) return false;
	let pkt = null;
	for (const d of list) { if (d && d.Tag === PS_PKT_TAG) { pkt = d; break; } }
	if (!pkt || Number(pkt.p) !== PS_PROTO) return false;
	const sender = Number(data.Sender);
	if (!Number.isInteger(sender) || sender <= 0) return false;
	if (typeof Player !== "undefined" && Player && sender === Player.MemberNumber) return false;
	PSPeerKnown.add(sender);
	PSFallbackTargets.delete(sender);
	PSLastIncoming.push({ at: PSNow(), sender: sender, k: String(pkt.k || "") });
	if (PSLastIncoming.length > 100) PSLastIncoming.shift();
	try {
		if (pkt.k === "hello") PSOnHello(pkt, sender);
		else if (pkt.k === "ack") PSOnAck(pkt, sender);
		else if (pkt.k === "pack") PSOnPack(pkt, sender);
		else if (pkt.k === "packOk") PSOnPackOk(pkt, sender);
		else if (pkt.k === "packPending") PSOnPackPending(pkt, sender);
		else if (pkt.k === "evt") PSOnEvt(pkt, sender);
		else if (pkt.k === "evtOk") PSOnEvtOk(pkt);
		else if (pkt.k === "bye") PSOnBye(pkt, sender);
	} catch (e) { PSErr("PSOnHidden", e); }
	return true;
}

 

const PSDelegated = {};   
const PSDenied = {};      

function PSPkgPush(scriptId, target, cb, opts, done) {
	opts = opts || {};
	
	
	let specs = Array.isArray(opts.items) ? opts.items : [];
	let bound=false;
	if (specs.length) {
		try { const b = PSBindItem(scriptId, target, specs, true); if (b?.ok && Array.isArray(b.items)) { specs=b.items; bound=true; } } catch (e) {   }
	}
	if (!bound && PSSCAHasTrigger(PSFindScript(scriptId))) {
		if (cb) cb({ok:false,why:"craft"});
		return {ok:false,error:"craft"};
	}
	const built = PSPkgFromScript(scriptId, specs);
	if (!built.ok) { if (cb) cb({ ok: false, why: built.error, size: built.size, cap: built.cap }); return built; }
	const rid = PSUid("rid");
	const denyKey = target + ":" + built.pkgId + ":" + built.hash;
	if (PSDenied[denyKey]) { if (cb) cb({ ok: false, why: "denied" }); return { ok: false, error: "denied" }; }
	PSPushing[built.pkgId] = true;
	const p = { rid: rid, target: target, cb: cb, done: done, timer: null, stage: "hello", interaction: opts.interaction, built: built, denyKey };
	PSPending.set(rid, p);
	p.timer = setTimeout(() => {
		PSPending.delete(rid);
		delete PSPushing[built.pkgId];
		if (cb) cb({ ok: false, why: "no-response", stage: "hello" });
		if (p.done) p.done({ ok: false, why: "no-response" });
	}, PS_HELLO_TIMEOUT_MS);
	PSPktEnqueue(target, { k: "hello", rid: rid, v: PS_VERSION, caps: PS_PACKET_CAPS, probe: [{ pkg: built.pkgId, h: built.hash }] });
	return built;
}

 

const PSEventQueues = new Map();   

function PSEventQueueOf(pkgId, create) {
	let q = PSEventQueues.get(pkgId);
	if (!q && create) {
		q = { seq: 0, cursor: 0, executor: "pending", target: null, ops: [] };
		PSEventQueues.set(pkgId, q);
	}
	return q || null;
}

function PSEventPush(pkgId, kind, data, target) {
	const q = PSEventQueueOf(pkgId, true);
	if (target) q.target = target;
	const seq = ++q.seq;
	q.ops.push({ seq: seq, kind: String(kind || "event"), data: data || null, sentAt: 0 });
	if (q.ops.length > 200) q.ops.splice(0, q.ops.length - 200);
	PSEventFlush(pkgId);
	return seq;
}

function PSEventFlush(pkgId) {
	const q = PSEventQueues.get(pkgId);
	if (!q || q.executor !== "wearer") return 0;
	
	if (!q.target && q.scriptId) q.target = PSFindBoundTarget(q.scriptId);
	if (!q.target) return 0;
	const now = PSNow();
	let sent = 0;
	for (const op of q.ops) {
		if (sent >= 5) break;
		if (op.sentAt && (now - op.sentAt) < PS_PKT_RESEND_MS) continue;
		if (!PSPktEnqueue(q.target, { k: "evt", pkg: pkgId, seq: op.seq, kind: op.kind, data: op.data })) break;
		op.sentAt = now;
		sent++;
	}
	return sent;
}

 
const PSInEvents = new Map();   

function PSInEventsOf(pkgId) {
	let st = PSInEvents.get(pkgId);
	if (!st) { st = { lastSeq: 0, pending: [], applied: [] }; PSInEvents.set(pkgId, st); }
	return st;
}

function PSInEventsDrain(pkgId) {
	const st = PSInEventsOf(pkgId);
	while (st.pending.length) {
		const ev = st.pending[0];
		if (ev.seq !== st.lastSeq + 1) break;   
		st.pending.shift();
		st.lastSeq = ev.seq;
		PSApplyIncomingEvent(pkgId, ev);
	}
}

 
function PSApplyIncomingEvent(pkgId, ev) {
	const st = PSInEventsOf(pkgId);
	st.applied.push({ seq: ev.seq, kind: ev.kind, data: ev.data, at: ev.at });
	if (st.applied.length > 100) st.applied.shift();
	PSLog("收到道具事件：", pkgId, "#" + ev.seq, ev.kind);
}

const PS_FIELD_LABELS = {
	"type.g": "档位",
	"type.w": "窗口/盖",
	"type.l": "腿部",
	"type.a": "手臂",
	"type.d": "装置/装饰",
	"type.t": "类型/图案",
	"type.p": "图案",
	"type.h": "吊带/固定",
	"type.v": "振动",
	"prop.Intensity": "强度",
	"prop.AutoPunish": "敏感度",
	"prop.AutoPunishUndoTimeSetting": "自动放气时间",
	"prop.AutoPunishUndoTime": "自动放气剩余",
	"prop.InflateLevel": "充气等级",
};
function PSFieldLabel(raw) {
	if (!raw) return "";
	const zh = !!(PSUI && PSUI.lang === "zh");
	const t = PS_FIELD_LABELS[raw];
	if (!t) return raw;
	return zh ? t : raw;
}

 

const PS_TRIGGER_TYPES = ["sca_event", "item_prop", "gag_inflate", "gag_deflate", "gag_module", "gag_sensitivity", "wear", "remove", "orgasm", "orgasm_ruined", "interact", "others_enter", "duration", "script", "keyword", "room", "player", "time", "action"];

const PS_FIELD_ALIAS = {
	FuturisticHarnessBallGag: { "type.g": "gagLevel", "prop.AutoPunish": "sensitivity", "prop.AutoPunishUndoTimeSetting": "deflateTime" },
	FuturisticPanelGag: { "type.g": "gagLevel", "prop.AutoPunish": "sensitivity", "prop.AutoPunishUndoTimeSetting": "deflateTime" },
	FuturisticCrate: { "type.w": "window", "type.l": "legcuffs", "type.a": "armcuffs", "type.d": "device", "type.t": "structure", "type.h": "harness" },
};

 
function PSEntriesOf(sc) {
	if (!sc) return [];
	if (Array.isArray(sc.entries) && sc.entries.length) return sc.entries;
	return [{ ...sc.graphEntry,
		id: "", name: "", startNodeId: sc.graphVersion === 1 ? sc.graphEntry?.startNodeId || null : null, triggers: Array.isArray(sc.triggers) ? sc.triggers : [] }];
}


function PSEntryEnabled(sc,id) {
	if (!sc) return false;
	if (!sc.entries?.length) return !id && sc.graphEntry?.enabled!==false;
	const en=id ? sc.entries.find(e=>e.id===id) : sc.entries[0];
	return !!en && en.enabled!==false;
}
function PSPruneDisabledEntries(sc) {
	const keep=id=>PSEntryEnabled(sc,id);
	PSQueue=PSQueue.filter(q=>q.id!==sc.id || keep(q.entryId));
	const rec=PSStore.state?.itemResume?.[sc.id];
	if (rec && !keep(rec.entryId)) delete PSStore.state.itemResume[sc.id];
	for (const [key,attempt] of PSRelayAttempts) {
		if (key===attempt.target+":"+sc.id) attempt.events=attempt.events.filter(ev=>keep(ev.entryId));
	}
}
function PSEntrySetEnabled(sc,id,enabled) {
	if (!sc || typeof enabled!=="boolean") return false;
	const en=id ? sc.entries?.find(e=>e.id===id) : !sc.entries?.length && sc.graphEntry;
	if (!en) return false;
	if ((en.enabled!==false)===enabled) return true;
	PSUIHistoryPush(sc);
	if (enabled) delete en.enabled;
	else en.enabled=false;
	PSPruneDisabledEntries(sc);
	PSDurationRefresh();
	PSStore.requestSave();
	return true;
}



function PSSCAUUID(v) {
	return typeof v==="string" && v.length<=256 && v.trim() && !/[\x00-\x1f\x7f]/.test(v) ? v : "";
}
function PSSCAEntries(sc,uuid) {
	return PSSCAUUID(uuid) ? PSEntriesOf(sc).filter(e=>Array.isArray(e?.triggers) &&
		e.triggers.some(t=>t?.type==="sca_event" && t.uuid===uuid)) : [];
}
function PSSCAHasTrigger(sc) {
	return PSEntriesOf(sc).some(e=>Array.isArray(e?.triggers) && e.triggers.some(t=>t?.type==="sca_event"));
}
function PSSCAIsDraft(sc) {
	return sc?.kind==="item" && !sc.pkgId && !sc.itemBind && !sc.itemNoItem && PSSCAHasTrigger(sc);
}
function PSSCAText(v) {
	return typeof v==="string" ? v.replace(/[\x00-\x1f\x7f]/g," ").trim().slice(0,80) : "";
}
function PSSCAValidPackage(sc,items) {
	const b=PSNormalizeItemBind(sc?.itemBind);
	if (sc?.kind!=="item" || sc.graphVersion!==1 || sc.itemNoItem || !b?.group || !Number.isSafeInteger(b.by) ||
		!Array.isArray(items) || items.length!==1) return false;
	const uuids=new Set();
	for (const en of PSEntriesOf(sc)) {
		if (!Array.isArray(en?.triggers)) continue;
		for (const t of en.triggers) if (t?.type==="sca_event") {
			if (!PSSCAUUID(t.uuid) || uuids.has(t.uuid)) return false;
			uuids.add(t.uuid);
		}
	}
	const x=items[0];
	if (!x?.group || x.assetName!==b.asset || x.craft!==b.craft || x.by!==b.by) return false;
	const it={Asset:{Name:x.assetName,Group:{Name:x.group}},Craft:{Name:x.craft,MemberNumber:x.by}};
	return PSCharCarriesBind({Appearance:[it]},b) && x.fp===PSItemFingerprint(it);
}
function PSSCAPackageAllowed(body) {
	if (!Array.isArray(body?.scripts)) return false;
	return !body.scripts.some(PSSCAHasTrigger) ||
		(body.scripts.length===1 && PSSCAValidPackage(body.scripts[0],body.items));
}
function PSSCAEligible(sc,d) {
	if (sc.kind!=="item" || sc.graphVersion!==1 || sc.itemNoItem || !d || d.targetUid!==Player.MemberNumber) return false;
	if (!sc.itemBind) return PSSCAIsDraft(sc) && d.actorUid===d.targetUid;
	
	if (!PSLocalItemEligible(sc) || !sc.itemBind.group || !Number.isSafeInteger(sc.itemBind.by)) return false;
	const worn=PSBoundItems(Player,sc.itemBind).filter(it=>!d.group || it.Asset.Group.Name===d.group);
	if (worn.length!==1) return false;
	if (!sc.pkgId) return true;
	const rec=PSPkgFind(sc.pkgId);
	return rec?.state==="active" && PSSCAValidPackage(sc,rec.items) && PSPkgForItem(worn[0])===rec.pkgId;
}
function PSSCAReady(d) {
	return !!(d && typeof d==="object" && !Array.isArray(d) && d.v===1 && PSSCAUUID(d.uuid) && PSStore.state && PSStore.cloudReady &&
		typeof Player!=="undefined" && Player && Number.isSafeInteger(Player.MemberNumber) &&
		Player.MemberNumber>0 && PSStore.accountNum===Player.MemberNumber);
}
function PSSCASetup(d) {
	if (PSSCAReady(d)) PSSCAOpenSetup({uuid:d.uuid,label:PSSCAText(d.label)});
	else if (d?.v===1 && PSSCAUUID(d.uuid)) PSToast(PSIO("请在登录前加载 PlayScript，等账号存档就绪后再生成入口。","Load PlayScript before login and wait for your account data before creating an entry."));
}
function PSSCATrigger(d) {
	if (!PSSCAReady(d) || !PSCanSend() || d.targetUid!==Player.MemberNumber ||
		(d.actorUid!==undefined && (!Number.isSafeInteger(d.actorUid) || d.actorUid<=0)) ||
		(d.group!==undefined && (typeof d.group!=="string" || !/^[A-Za-z0-9_]{1,64}$/.test(d.group)))) return 0;
	
	const data={uuid:d.uuid,targetUid:d.targetUid,group:d.group || "",
		itemName:PSSCAText(d.itemName),craftAuthorName:PSSCAText(d.craftAuthorName)};
	if (d.actorUid!==undefined) data.actorUid=d.actorUid;
	let hit;
	for (const sc of PSStore.state.scripts) {
		if (sc.enabled===false) continue;
		const entries=PSSCAEntries(sc,data.uuid).filter(e=>e.enabled!==false);
		if (!entries.length || !PSSCAEligible(sc,data)) continue;
		if (hit || entries.length!==1) {
			PSToast(PSIO("多个入口匹配同一 SCA 事件，请停用副本或修改 UUID。","Multiple matching SCA entries. Disable a copy or change its UUID."));
			return 0;
		}
		const en=entries[0], index=en.triggers.findIndex(t=>t.type==="sca_event" && t.uuid===data.uuid);
		hit={type:"sca_event",char:data.targetUid,scriptId:sc.id,entryId:en.id || "",index,data};
		data.label=en.triggers[index].label || en.name || "";
	}
	if (!hit) return 0;
	const bind=PSFindScript(hit.scriptId)?.itemBind;
	if (!data.group && bind) data.group=PSBoundItem(Player,bind)?.Asset.Group.Name || "";
	return PSDispatchTriggered(hit);
}

const PSTimeEntryLastAt = new Map();
const PSTriggerLastAt = new Map();

const PSEnterHistory=new Map();
function PSEnterSeconds(v) {
	return Math.min(86400,Math.max(0,Math.floor(Number(v)||0)));
}
function PSRecordMemberLeave(num,now=Date.now()) {
	if (!Number.isInteger(num) || num<=0) return;
	const old=PSEnterHistory.get(num);
	PSEnterHistory.set(num,{leftAt:now,last:old?.last || new Map()});
}
function PSRecordMemberJoin(num,now=Date.now()) {
	for (const [id,row] of PSEnterHistory)
		if (now-(row.joinedAt ?? row.leftAt)>=86400000) PSEnterHistory.delete(id);
	const old=PSEnterHistory.get(num);
	const row={joinedAt:now,leftAt:old?.leftAt,last:old?.last || new Map()};
	PSEnterHistory.set(num,row);
	return row;
}

 
function PSNormalizeItemBind(b) {
	if (!b || typeof b !== "object") return null;
	const asset = String(b.asset || "").slice(0, 64);
	const craft = String(b.craft || "").slice(0, 64);
	if (!asset || !craft) return null;
	const out = { asset: asset, craft: craft, group: String(b.group || "").slice(0, 64) };
	const by = Number(b.by) || 0;
	if (by > 0) out.by = by;
	return out;
}
function PSItemBindKey(b) {
	return b ? (String(b.asset || "") + "|" + String(b.craft || "") + "|" + String(Number(b.by) || 0)) : "";
}
 
function PSItemBindScriptOf(bind, exceptId) {
	if (!bind || !PSStore.state) return null;
	const key = PSItemBindKey(bind);
	for (const s of PSStore.state.scripts) {
		if (!s || s.id === exceptId || s.kind !== "item" || !s.itemBind) continue;
		if (PSItemBindKey(s.itemBind) === key) return s;
	}
	return null;
}
function PSFolderPathLabel(folderId) {
	const parts = [];
	let f = folderId ? PSFolderById(folderId) : null;
	let guard = 0;
	while (f && guard++ < 12) { parts.unshift(String(f.name || "目录")); f = f.parentId ? PSFolderById(f.parentId) : null; }
	return parts.length ? parts.join(" / ") : PST("unfiled");
}
function PSItemBindLabel(bind) {
	if (!bind) return PST("bindNone");
	return String(bind.asset || "") + (bind.craft ? ("（" + bind.craft + "）") : "");
}
function PSItemBindConflictToast(bind) {
	const owner = PSItemBindScriptOf(bind);
	if (!owner) return null;
	PSToast(PST("bindDuplicate", owner.name, PSFolderPathLabel(owner.folderId)));
	return owner;
}
 
function PSCraftRecipes() {
	const out = [];
	try {
		const list = (typeof Player !== "undefined" && Player && Array.isArray(Player.Crafting)) ? Player.Crafting : [];
		for (const c of list) {
			if (!c || !c.Item || !c.Name) continue;
			if (c.Disabled) continue;
			let group = "";
			try {
				if (typeof CraftingAssets !== "undefined" && CraftingAssets && Array.isArray(CraftingAssets[c.Item])) {
					const a = CraftingAssets[c.Item].find((x) => x && x.Group && x.Group.Name);
					if (a) group = a.Group.Name;
				}
			} catch (e) {   }
			if (!group) {
				try { for (const g of (typeof AssetGroup !== "undefined" && Array.isArray(AssetGroup) ? AssetGroup : [])) { const a = (g.Asset || []).find((x) => x && x.Name === c.Item); if (a) { group = g.Name; break; } } } catch (e2) {   }
			}
			out.push({ asset: String(c.Item), craft: String(c.Name), group: group, by: (typeof Player !== "undefined" && Player) ? Number(Player.MemberNumber) || 0 : 0 });
		}
	} catch (e) {   }
	return out;
}

 
function PSHandshake(value) {
	if (value==null || value==="") return "";
	if (typeof value==="number" && !Number.isSafeInteger(value)) return null;
	if (!["string","number"].includes(typeof value) || !/^[0-9]{1,64}$/.test(String(value))) return null;
	return String(value).replace(/^0+(?=[0-9])/,"");
}
function PSInitTriggers(arr) {
	if (!Array.isArray(arr)) return [];
	return arr.filter((t) => t && typeof t === "object" && PS_TRIGGER_TYPES.includes(t.type) &&
		(t.type!=="sca_event" || PSSCAUUID(t.uuid))).slice(0, 20).map((t) => {
		const o = { type: t.type };
		if (t.type==="sca_event") {
			o.uuid=t.uuid;
			if (PSSCAText(t.label)) o.label=PSSCAText(t.label);
			if (Number.isFinite(t.cooldown)) o.cooldown=Math.max(0,Math.min(86400,Math.floor(t.cooldown)));
			return o;
		}
		if (t.type==="duration" && ["periodic","delayed"].includes(t.durationMode)) o.durationMode=t.durationMode;
		if (["duration","wear","remove","item_prop"].includes(t.type) && Number.isSafeInteger(t.by) && t.by>0) o.by=t.by;
		if (typeof t.asset === "string" && t.asset) o.asset = t.asset.slice(0, 64);
		if (typeof t.craft === "string" && t.craft) o.craft = t.craft.slice(0, 64);
		if (typeof t.field === "string" && t.field) o.field = t.field.slice(0, 64);
		const strField = (t.field === "prop.Mode");
		if (t.from !== undefined && t.from !== null && t.from !== "") o.from = strField ? String(t.from) : (Number(t.from) || 0);
		if (t.to !== undefined && t.to !== null && t.to !== "") o.to = strField ? String(t.to) : (Number(t.to) || 0);
		if (t.direction === "up" || t.direction === "down") o.direction = t.direction;
		if (t.auto === true || t.auto === false) o.auto = t.auto;
		if (t.op === "increase" || t.op === "decrease" || t.op === "fromTo" || t.op==="toValue") o.op = t.op;
		if (t.type==="script" && PSHandshake(t.handshake)) o.handshake=PSHandshake(t.handshake);
		if (typeof t.text === "string" && t.text) o.text = t.text.slice(0, PS_MAX_KEYWORD);
		if (t.mode === "exact") o.mode = "exact";
		if (t.case === true) o.case = true;
		if (t.who === "anyone" || t.who === "others") o.who = t.who;
		if (Array.isArray(t.ids)) o.ids = t.ids.filter((x) => Number.isInteger(x) && x > 0).slice(0, 50);
		if (Array.isArray(t.rules)) o.rules = t.rules.filter((r) => r && typeof r === "object").map((r) => ({ from: String(r.from || ""), to: String(r.to || ""), tz: String(r.tz || "") })).slice(0, 20);
		if (typeof t.name === "string" && t.name) o.name = t.name.slice(0, 64);
		if (typeof t.group === "string" && t.group) o.group = t.group.slice(0, 64);
		if (Array.isArray(t.actions)) o.actions = t.actions.filter((a) => a && typeof a === "object").map((a) => ({ g: String(a.g || a.group || "").slice(0, 64), a: String(a.a || a.action || "").slice(0, 64) })).filter((a) => a.g && a.a).slice(0, 50);
	if (t.target === "self" || t.target === "others" || t.target === "any" || (t.type==="interact" && t.target==="myself")) o.target = t.target;
	if (t.reconnect === false) o.reconnect = false;
	if (t.repeat === true) o.repeat = true;
	if (t.type==="others_enter") {
		for (const k of ["playerCooldown","returnCooldown"]) {
			const seconds=PSEnterSeconds(t[k]);
			if (seconds) o[k]=seconds;
		}
	}
	if (typeof t.cooldown === "number") o.cooldown = Math.max(0, Math.min(86400, Math.floor(t.cooldown)));
	if (Number.isFinite(t.repeatSec)) o.repeatSec = Math.max(0, Math.min(t.type==="duration"?Number.MAX_SAFE_INTEGER:86400, Math.floor(t.repeatSec)));
		if (Number.isFinite(t.min)) o.min = Math.max(0, Math.floor(t.min));
		return o;
	});
}

 
function PSItemFieldsOf(it) {
	const out = {};
	if (!it || !it.Asset || !it.Asset.Group) return out;
	const rec = (it.Property && typeof it.Property === "object") ? it.Property : {};
	const tr = (rec.TypeRecord && typeof rec.TypeRecord === "object") ? rec.TypeRecord : null;
	if (tr) for (const k of Object.keys(tr)) out["type." + k] = Number(tr[k]) || 0;
	
	for (const k of Object.keys(rec)) {
		if (k === "TypeRecord" || k === "LockedBy" || k === "Password") continue;
		if (typeof rec[k] === "number") out["prop." + k] = rec[k];
	}
	if (typeof rec.Mode === "string") out["prop.Mode"] = rec.Mode;   
	
	const craft = (it.Craft && typeof it.Craft === "object") ? it.Craft : null;
	if (craft) {
		const ctr = (craft.TypeRecord && typeof craft.TypeRecord === "object") ? craft.TypeRecord : null;
		if (ctr) for (const k of Object.keys(ctr)) { if (out["type." + k] === undefined) out["type." + k] = Number(ctr[k]) || 0; }
		const cp = (craft.ItemProperty && typeof craft.ItemProperty === "object") ? craft.ItemProperty : null;
		if (cp) {
			for (const k of Object.keys(cp)) {
				if (k === "TypeRecord" || k === "LockedBy" || k === "Password") continue;
				if (typeof cp[k] === "number" && out["prop." + k] === undefined) out["prop." + k] = cp[k];
			}
			if (typeof cp.Mode === "string" && out["prop.Mode"] === undefined) out["prop.Mode"] = cp.Mode;
		}
	}
	return out;
}

function PSFieldName(asset, raw) {
	const map = PS_FIELD_ALIAS[asset];
	return (map && map[raw]) ? map[raw] : raw;
}

 
function PSCharItemSnap(C) {
	const snap = {};
	if (!C || !Array.isArray(C.Appearance)) return snap;
	for (const it of C.Appearance) {
		if (!it || !it.Asset || !it.Asset.Group) continue;
		const key = it.Asset.Group.Name + "/" + it.Asset.Name;
		const mk=PSPropOf(it);
		const pkg=String(PSPkgForItem(it) || mk?.pkg || "");
		const g=it.Asset.Group;
		const isItem=typeof g.IsItem==="function"?g.IsItem():g.Category==="Item" || (!g.Category && /^Item/.test(g.Name));
		snap[key] = { isItem, by:Number(it.Craft?.MemberNumber)||0, group: g.Name, asset: it.Asset.Name, craft: (it.Craft && it.Craft.Name) ? String(it.Craft.Name) : "", fields: PSItemFieldsOf(it), o: mk ? (Number(mk.o) || 0) : 0, pkg: pkg };
	}
	return snap;
}

 
function PSDiffSnaps(before, after) {
	const evs = [];
	for (const key of Object.keys(after)) {
		const a = after[key];
		const b = before[key];
		if (!PSSameWornItem(a,b)) continue;   
		const rawBefore = b.fields || {};
		const rawAfter = a.fields || {};
		const names = {};
		for (const k of Object.keys(rawAfter)) names[k] = PSFieldName(a.asset, k);
		for (const k of Object.keys(rawAfter)) {
			const from = rawBefore[k];
			const to = rawAfter[k];
			if (from === undefined && to === undefined) continue;
			if (from === to) continue;
			evs.push({ group: a.group, asset: a.asset, craft: a.craft || "", by:a.by, pkg:a.pkg, raw: k, field: names[k], from: from, to: to, auto: undefined });
		}
	}
	return evs;
}

 
function PSClassifyGagEvents(evs, before, after) {
	for (const ev of evs) {
		if (ev.raw !== "type.g") continue;
		const undoB = before.prop && before.prop["prop.AutoPunishUndoTime"];
		const undoA = after.prop && after.prop["prop.AutoPunishUndoTime"];
		ev.auto = (undoB !== undefined && undoA !== undefined && undoA !== undoB);
	}
	return evs;
}


function PSLocalItemEligible(sc) {
	if (sc.pkgId) {
		const rec=PSPkgFind(sc.pkgId);
		return !!rec && !rec.noItem && rec.state!=="paused" && PSCharCarriesPkg(Player,rec);
	}
	return sc.kind!=="item" || (!sc.itemNoItem && PSCharCarriesBind(Player,sc.itemBind));
}


function PSMatchesBoundEvent(sc,d) {
	if (!d?.asset || !d.group) return false;
	if (sc.pkgId) {
		const rec=PSPkgFind(sc.pkgId);
		if (!rec || rec.noItem || (d.pkg && d.pkg!==sc.pkgId && PSPkgFind(d.pkg))) return false;
		if (sc.itemBind && !PSDurationMatches(sc.itemBind,d)) return false;
		return !PSPkgSuperseded(rec) && rec.items?.some(b=>PSDurationMatches(b,d) &&
			PSCraftSpecMatches(b,d.group,d.asset,d.craft,d.by));
	}
	return !sc.itemNoItem && PSDurationMatches(sc.itemBind,d) &&
		PSCharCarriesBind({Appearance:[{Asset:{Name:d.asset,Group:{Name:d.group}},Craft:{Name:d.craft,MemberNumber:d.by}}]},sc.itemBind);
}
function PSEventEligible(sc,ev) {
	const type=ev.type;
	if (type==="sca_event") return PSSCAEligible(sc,ev.data);
	if (type==="wear" || type==="remove") return PSWearEventAllows(sc,ev);
	if (sc.kind!=="item" && !sc.pkgId) return true;
	if (type==="interact" && (sc.pkgId?PSPkgFind(sc.pkgId)?.noItem:sc.itemNoItem)) return true;
	if (!PSLocalItemEligible(sc)) return false;
	return type!=="item_prop" || PSMatchesBoundEvent(sc,ev.data);
}
function PSTriggerKey(sc,en,t,i) {
	return JSON.stringify([Player.MemberNumber,sc.id,en.id || "",i,t]);
}

 
function PSDispatchTriggered(ev, onlyPkg) {
	if (!PSStore.state || !ev || ev.type==="duration") return 0; 
	if (ev.type==="item_prop" && (ev.char!==Player.MemberNumber || !ev.data)) return 0;
	const enter=ev.type==="others_enter" ? (ev.visit ?? PSRecordMemberJoin(ev.char,ev.joinedAt)) : null;
	let fired = 0;
	const candidates=ev.scriptId?[PSFindScript(ev.scriptId)].filter(Boolean):PSStore.state.scripts.slice();
	for (const sc of candidates) {
		if (onlyPkg && sc.pkgId !== onlyPkg && (sc.pkgId || ev.type === "interact")) continue;
		if (sc.enabled===false || !PSEventEligible(sc,ev)) continue;
		const now = Date.now();
		for (const en of PSEntriesOf(sc)) {
			if (en.enabled===false || !Array.isArray(en.triggers) || !en.triggers.length || (ev.scriptId && (en.id || "")!==ev.entryId)) continue;
			let matchedKey = null;
			let matchedT = null;
			for (let i = 0; i < en.triggers.length; i++) {
				const t = en.triggers[i];
				if (ev.index!=null && i!==ev.index) continue;
				if (ev.type==="item_prop" && t.type==="item_prop") {
					const bound=sc.kind==="item" || sc.pkgId;
					if (!bound && (!t.asset || !PSDurationMatches(t,ev.data) ||
						(t.group && ev.data.group && PSActBaseGroup(t.group)!==PSActBaseGroup(ev.data.group)))) continue;
					if (!PSTriggerMatches(bound?{...t,asset:null,craft:null,by:null}:t,ev)) continue;
				} else if ((sc.kind==="item" || sc.pkgId) && (ev.type==="wear" || ev.type==="remove")) {
					
					if (t.type!==ev.type) continue;
				} else if (!PSTriggerMatches(t, ev, sc)) continue;
				const key = PSTriggerKey(sc,en,t,i);
				if (enter) {
					const prev=enter.last.get(key);
					if (t.playerCooldown && prev!=null && enter.joinedAt-prev<t.playerCooldown*1000) continue;
					if (t.returnCooldown && enter.leftAt!=null && enter.joinedAt-enter.leftAt<t.returnCooldown*1000) continue;
				}
				const cd = Math.max(0, Number(t.cooldown) || 0) * 1000;
				const last = PSTriggerLastAt.get(key);
				if (cd > 0 && last!=null && now - last < cd) continue;
				matchedKey = key;
				matchedT = t;
				break;
			}
			if (!matchedT) continue;
			let targetNum = ev.char;
			if (ev.type === "keyword" && matchedT && ev.data && typeof ev.data.text === "string") {
				const tmp = { keyword: matchedT.text || "", caseSensitive: !!matchedT.case, matchMode: matchedT.mode === "exact" ? "exact" : "contains" };
				const info = PSMatchInfo(ev.data.text, tmp);
				if (info) {
					const tg = PSTriggerTargetOf(ev.data.text, sc, info);
					const attempt = PSTriggerTargetAttempt(ev.data.text, sc, info);
					if (attempt && !tg && PSScriptUsesTarget(sc)) { PSToast(PST("triggerNoTarget", attempt)); continue; }
					if (tg) targetNum = tg.num;
				}
			} else if (ev.type === "player" && matchedT && ev.data && Array.isArray(ev.data.nums)) {
				const ids = Array.isArray(matchedT.ids) ? matchedT.ids : [];
				const hit = ev.data.nums.find((n) => !ids.length || ids.indexOf(n) >= 0);
				if (hit) targetNum = hit;
			} else if (ev.type === "interact" && ev.data && Number.isInteger(ev.data.other)) {
				targetNum = ev.data.other;   
			}
			const senderNum=ev.type==="sca_event" ? ev.data.actorUid ?? null :
				ev.type==="wear" || ev.type==="remove" ? ev.operator :
				["others_enter","player","action"].includes(ev.type) ? Player.MemberNumber : ev.char;
			const r = PSFire(sc.id, {
				senderNum: senderNum, targetNum: targetNum, entryId: en.id || "", firstId: en.startNodeId || null,
				onRetrigger: (matchedT && matchedT.type === "others_enter") ? "queue" : (en.onRetrigger || sc.onRetrigger),
				bypassCooldown: matchedT.type==="others_enter" && !sc.sharedCooldown,
				event: { kind: ev.type, data: ev.data || {} },
			});
			if (r && r.ok) {
				fired++;
				if (matchedT.cooldown) PSTriggerLastAt.set(matchedKey,now);
				if (enter) {
					if (matchedT.playerCooldown) enter.last.set(matchedKey,enter.joinedAt);
				}
			}
		}
	}
	return fired;
}

function PSDispatchItemEvent(ev) {
	if (!ev) return 0;
	return PSDispatchTriggered({ type: "item_prop", char: ev.char, data: { group: ev.group, asset: ev.asset, craft: ev.craft || "", by:ev.by, pkg:ev.pkg, field: ev.field, raw: ev.raw, from: ev.from, to: ev.to, auto: ev.auto } });
}

 
function PSTriggerMatches(t, ev, sc) {
	if (!t || typeof t !== "object") return false;
	let type = String(t.type || "");
	if (!type) return false;
	const d = ev.data || {};
	if (type==="sca_event" || ev.type==="sca_event") return type===ev.type && !!PSSCAUUID(t.uuid) && t.uuid===d.uuid;
	if (type === "item_prop" || type === "gag_inflate" || type === "gag_deflate" || type === "gag_module" || type === "gag_sensitivity") {
		if (ev.type !== "item_prop") return false;
		if (type !== "item_prop") {
			
			if (type === "gag_sensitivity") {
				if (d.field !== "sensitivity") return false;
			} else {
				if (d.field !== "gagLevel") return false;
				if (type === "gag_module") { if (d.auto) return false; }
				else {
					if (!d.auto) return false;
					if (type === "gag_inflate" && !(Number(d.to) > Number(d.from))) return false;
					if (type === "gag_deflate" && !(Number(d.to) < Number(d.from))) return false;
				}
			}
		}
		
		if (t.asset && String(t.asset) !== String(d.asset)) return false;
		if (t.craft && String(t.craft) !== String(d.craft || "")) return false;
		if (t.by && t.by!==d.by) return false;
		if (t.field && t.field!==d.field && t.field!==d.raw && PSFieldName(d.asset,t.field)!==d.field) return false;
		if (t.from !== undefined && String(t.from) !== String(d.from)) return false;
		if (t.to !== undefined && String(t.to) !== String(d.to)) return false;
		if (t.op === "increase" && !(Number(d.to) > Number(d.from))) return false;
		if (t.op === "decrease" && !(Number(d.to) < Number(d.from))) return false;
		if (t.op === "fromTo" && (t.from === undefined || t.to === undefined)) return false;
		if (t.op === "toValue") {
			if (t.to === undefined) return false;
			if (String(t.to) !== String(d.to)) return false;
		}
		if (t.direction === "up" && !(Number(d.to) > Number(d.from))) return false;
		if (t.direction === "down" && !(Number(d.to) < Number(d.from))) return false;
		if (t.auto !== undefined && !!t.auto !== !!d.auto) return false;
		return true;
	}
	if (type === "keyword") {
		if (ev.type !== "keyword") return false;
		const txt = String((ev.data && ev.data.text) || "");
		const kw = String(t.text || "");
		if (!kw) return false;
		const tmp = { keyword: kw, caseSensitive: !!t.case, matchMode: t.mode === "exact" ? "exact" : "contains" };
		if (!PSMatchInfo(txt, tmp)) return false;
		const who = t.who || "self";
		const fromMe = (ev.data && ev.data.who === "self");
		if (who === "self" && !fromMe) return false;
		if (who === "others" && fromMe) return false;
		return true;
	}
	if (type === "room") {
		if (ev.type !== "room") return false;
		if (t.reconnect === false && ev.data && ev.data.reconnect) return false;
		return true;
	}
	if (type === "others_enter") return ev.type === "others_enter";
	if (type === "player") {
		if (ev.type !== "player") return false;
		const ids = Array.isArray(t.ids) ? t.ids : [];
		if (!ids.length) return false;
		const d = ev.data || {};
		if (Array.isArray(d.nums)) return d.nums.some((n) => ids.indexOf(n) >= 0);
		return ids.indexOf(d.num) >= 0;
	}
	if (type === "time") {
		if (ev.type !== "time") return false;
		const rules = Array.isArray(t.rules) ? t.rules : (t.from ? [{ from: t.from, to: t.to }] : []);
		if (!ev.scriptId && d.minute!=null) return !!PSTimeRuleMatch(rules,Number(d.minute));
		return !!PSTimeRuleMatch(rules);
	}
	if (type === "action") {
		if (ev.type !== "action") return false;
		const d = ev.data || {};
		if (t.name && t.name.trim() !== d.name) return false;
		const group=PSActResolveGroup(sc,t.group,d.panelGroup || d.group);
		if (group===null || group!==d.group) return false;
		if (t.target && t.target !== "any" && d.isSelf !== undefined) {
			const want = t.target === "self";
			if (!!d.isSelf !== want) return false;
		}
		return true;
	}
	if (type === "interact") {
		if (ev.type !== "interact") return false;
		const d = ev.data || {};
		const tgt = t.target || "self";
		const who = d.target || "self";
		if (tgt !== "any" && tgt !== who) return false;
		const acts = Array.isArray(t.actions) ? t.actions : [];
		if (acts.length && !acts.some((a) => a && PSActBaseGroup(a.g) === PSActBaseGroup(d.group) && a.a === d.action)) return false;
		return true;
	}
	if (type==="wear" || type==="remove") {
		if (ev.type!==type || (t.asset && !PSDurationMatches(t,d))) return false;
		if (t.group && t.group!==d.group && !(/^Item(Mouth[123]?|Torso[12]?)$/.test(t.group) && PSActBaseGroup(t.group)===PSActBaseGroup(d.group))) return false;
		const self=ev.char===Player.MemberNumber;
		return t.target==="self"?self:t.target==="others"?!self:true;
	}
	if (type==="duration") return ev.type===type && PSDurationMatches(t,d) && (d.seconds || 0)>=(t.min || 0);
	if (type === "orgasm" || type === "orgasm_ruined") {
		return ev.type===type && typeof Player!=="undefined" && Number.isInteger(Player?.MemberNumber) && ev.char===Player.MemberNumber;
	}
	return false;
}

 
const PSItemSnaps = new Map();

function PSSameWornItem(a,b) {
	return !!a && !!b && a.group===b.group && a.asset===b.asset && a.craft===b.craft && a.by===b.by;
}
function PSWearEventAllows(sc,ev) {
	const me=Player.MemberNumber, local=ev.operator===me;
	if (!Number.isInteger(ev.operator) || ev.operator<=0) return false;
	if (sc.kind!=="item" && !sc.pkgId) return local;
	if (!PSMatchesBoundEvent(sc,ev.data)) return false;
	if (sc.pkgId) return ev.char===me && (ev.type==="remove" || local);
	if (ev.type==="wear") return local;
	if (ev.char===me) return true;
	
	return local && PSFallbackTargets.has(ev.char) && !PSPeerKnown.has(ev.char) && !PSPendingAck.has(ev.char);
}
function PSDispatchWearChange(type,num,it,operator) {
	if (!Number.isInteger(operator) || operator<=0 || (operator!==Player.MemberNumber && (type!=="remove" || num!==Player.MemberNumber))) return 0;
	const data={group:it.group,asset:it.asset,craft:it.craft,by:it.by,pkg:it.pkg,wearer:num,operator};
	return PSDispatchTriggered({type,char:num,data,operator});
}
function PSWatchCharacter(C,operator=null,wearOnly=false,changedGroup=null) {
	if (!C || !Array.isArray(C.Appearance) || !C.MemberNumber) return 0;
	const num=C.MemberNumber,next=PSCharItemSnap(C),prev=PSItemSnaps.get(num);
	
	if (changedGroup && prev) {
		for (const [key,it] of Object.entries(next)) if (it.group!==changedGroup) delete next[key];
		for (const [key,it] of Object.entries(prev)) if (it.group!==changedGroup) next[key]=it;
	}
	PSItemSnaps.set(num,next);
	PSDurationObserve(num,next);
	if (!prev) return 0;
	let fired=0;
	
	for (const [key,it] of Object.entries(prev)) {
		if (it.isItem && (!changedGroup || it.group===changedGroup) && !PSSameWornItem(it,next[key])) fired+=PSDispatchWearChange("remove",num,it,operator);
	}
	for (const [key,it] of Object.entries(next)) {
		if (PSSameWornItem(it,prev[key])) {
			if (wearOnly) it.fields=prev[key].fields;
		} else if (it.isItem && (!changedGroup || it.group===changedGroup)) fired+=PSDispatchWearChange("wear",num,it,operator);
	}
	if (wearOnly) return fired;
	if (num!==Player.MemberNumber) return fired;
	const evs=PSDiffSnaps(prev,next);
	if (!evs.length) return fired;
	
	for (const key of Object.keys(next)) {
		const a = next[key], b = prev[key];
		if (!a || !b) continue;
		const undoA = (a.fields || {})["prop.AutoPunishUndoTime"];
		const undoB = (b.fields || {})["prop.AutoPunishUndoTime"];
		if (undoA === undefined && undoB === undefined) continue;
		for (const ev of evs) {
			if (ev.asset !== a.asset || ev.group!==a.group || ev.raw !== "type.g") continue;
			ev.auto = (undoA !== undefined && undoB !== undefined && undoA !== undoB);
		}
	}
	for (const ev of evs) {
		ev.char = num;
		fired += PSDispatchItemEvent(ev);
	}
	return fired;
}

 
function PSWatchAll() {
	try { PSWatchCharacter(typeof Player !== "undefined" ? Player : null); } catch (e) {   }
	const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	for (const C of chars) { try { PSWatchCharacter(C); } catch (e) {   } }
}

 

 
function PSItemEvent(itemOrSig, kind, data) {
	if (!PSStore.state) return { ok: false, why: "nostate" };
	const k = String(kind || "");
	if (!k) return { ok: false, why: "nokind" };
	const item = (itemOrSig && typeof itemOrSig === "object" && itemOrSig.Asset && itemOrSig.Asset.Group)
		? itemOrSig
		: PSFindSelfItem(Array.isArray(itemOrSig) ? itemOrSig : (itemOrSig ? [itemOrSig] : []));
	const m = PSPropOf(item);
	const rec=PSPkgFind(PSPkgForItem(item)) || (m && PSPkgFind(m.pkg));
	if (!rec) return { ok: false, why: m ? "nopkg" : "nomarker" };
	if (typeof Player==="undefined" || !Player || !PSPkgItemMatches(rec,item) || PSPkgSuperseded(rec) ||
		!Player.Appearance?.some(it=>PSItemFingerprint(it)===PSItemFingerprint(item))) return {ok:false,why:"noitem"};
	const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
	const ids = [];
	for (const sid of (rec.scripts || [])) {
		const sc = PSFindScript(sid);
		if (!sc || sc.enabled === false || sc.itemEvent !== k) continue;
		const r = PSFire(sc.id, { senderNum: me, targetNum: me, event: { kind: k, data: {...data,group:item.Asset.Group.Name} } });
		if (r && r.ok) ids.push(sc.id);
	}
	if (!ids.length) PSLog("拘束事件没有匹配的剧本：", k, rec.name);
	return { ok: ids.length > 0, fired: ids.length, ids: ids, pkgId: rec.pkgId };
}

 
const PS_DURATION_GRACE=30000;
const PSDurationWorn=new Map(); 
let PSDurationTimer=null, PSDurationDirty=null, PSDurationWaiting=false, PSDurationAccount=null;
function PSDurationReset() {
	clearTimeout(PSDurationTimer);clearTimeout(PSDurationDirty);
	PSDurationTimer=PSDurationDirty=null;
	PSDurationWaiting=false;PSDurationAccount=null;PSDurationWorn.clear();
}
function PSDurationSuspend(num) {
	const until=PSNow()+PS_DURATION_GRACE;
	for (const [id,worn] of PSDurationWorn) {
		if (num!=null && num!==id) continue;
		for (const w of worn.values()) w.until ??= until;
	}
	PSDurationRefresh();
}
function PSDurationMatches(ref,it) {
	return !!ref && !!it.asset && (ref.asset || ref.assetName)===it.asset &&
		(ref.craft || "")===(it.craft || "") && (!it.craft || (Number(ref.by)>0 && Number(ref.by)===it.by));
}
function PSDurationObserve(num,snap) {
	if (!num || typeof Player==="undefined" || !Player?.MemberNumber || !PSCanSend()) return;
	if (PSDurationAccount!==Player.MemberNumber) {PSDurationReset();PSDurationAccount=Player.MemberNumber;}
	const now=PSNow(), slots=new Set(), seen=new Map();
	let worn=PSDurationWorn.get(num),changed=false;
	if (!worn) worn=new Map();
	for (const it of Object.values(snap)) {
		if (!it.isItem) continue;
		slots.add(it.group);
		const fp=JSON.stringify([it.asset,it.craft,it.by]);
		if (!seen.has(fp)) seen.set(fp,[]);
		seen.get(fp).push(it);
	}
	
	for (const [fp,items] of seen) {
		const w=worn.get(fp);
		if (!w || (w.until!=null && now>=w.until)) {
			worn.set(fp,{num,items,since:now,until:null,jobs:new Map()});changed=true;
		} else {
			if (w.until!=null || w.items.length!==items.length ||
				items.some((it,i)=>it.group!==w.items[i].group || it.pkg!==w.items[i].pkg)) changed=true;
			w.until=null;w.items=items;
		}
	}
	for (const [fp,w] of worn) if (!seen.has(fp)) {
		if (w.items.some(it=>slots.has(it.group))) {worn.delete(fp);changed=true;}
		else if (w.until==null) {w.until=now+PS_DURATION_GRACE;changed=true;}
	}
	if (worn.size) PSDurationWorn.set(num,worn);
	else PSDurationWorn.delete(num);
	if (changed) PSDurationRefresh();
}
function PSDurationRefresh() {
	if (!PSDurationWorn.size && !PSDurationTimer) return;
	if (PSDurationDirty!=null) return;
	PSDurationDirty=setTimeout(()=>{PSDurationDirty=null;PSDurationPlan();},0);
	PSDurationDirty?.unref?.();
}
function PSDurationItem(sc,t,w) {
	const me=Player.MemberNumber;
	if (sc.pkgId) {
		const rec=PSPkgFind(sc.pkgId);
		if (w.num!==me || !rec || rec.state==="paused") return null;
	} else if (sc.kind!=="item") {
		return w.num===me && PSDurationMatches(t,w.items[0]) ? w.items[0] : null;
	} else if (w.num!==me && !(PSFallbackTargets.has(w.num) && !PSPeerKnown.has(w.num) && !PSPendingAck.has(w.num) && PSPeerInRoom(w.num))) {
		return null;
	}
	return w.items.find(it=>PSMatchesBoundEvent(sc,it));
}
function PSDurationPlan() {
	if (!PSStore.state || typeof Player==="undefined" || !Player || PSDurationAccount!==Player.MemberNumber) return PSDurationReset();
	const rules=[];
	for (const sc of PSStore.state.scripts) {
		for (const en of PSEntriesOf(sc)) (en.triggers || []).forEach((t,index)=>{
			if (t.type!=="duration") return;
			const first=t.min || 0;
			const step=t.durationMode==="periodic"?first:t.durationMode==="delayed"?t.repeatSec:0;
			if ((t.durationMode==="periodic" || t.durationMode==="delayed") && !(step>0)) return;
			const id=JSON.stringify([sc.id,en.id,index,first,step,t.asset,t.craft,t.by]);
			rules.push({sc,en,t,id,first,step});
		});
	}
	for (const worn of PSDurationWorn.values()) for (const w of worn.values()) {
		const jobs=new Map();
		for (const rule of rules) {
			const {sc,t,id,first}=rule;
			const prev=w.jobs.get(id);
			if (w.until!=null || !PSDurationItem(sc,t,w)) {
				if (prev) jobs.set(id,{...prev,paused:true});
				continue;
			}
			jobs.set(id,{...rule,paused:sc.enabled===false || rule.en.enabled===false,due:prev?.due ?? (w.since+first*1000)});
		}
		w.jobs=jobs;
	}
	PSDurationRunDue();
}
function PSDurationRunDue() {
	clearTimeout(PSDurationTimer);PSDurationTimer=null;
	if (!PSStore.state || typeof Player==="undefined" || !Player || PSDurationAccount!==Player.MemberNumber) return PSDurationReset();
	if (PSDurationDirty!=null) return;
	let nearest=Infinity;
	const now=PSNow();
	PSDurationWaiting=false;
	for (const worn of PSDurationWorn.values()) for (const [fp,w] of worn) {
		if (w.until!=null) {
			if (now>=w.until) { worn.delete(fp); if (!worn.size) PSDurationWorn.delete(w.num); }
			else nearest=Math.min(nearest,w.until);
			continue;
		}
		for (const j of w.jobs.values()) {
			if (j.paused || j.due===Infinity) continue;
			const {sc,en,t,step}=j;
			if (!PSEntryEnabled(sc,en.id)) continue;
			if (j.due>now) {nearest=Math.min(nearest,j.due);continue;}
			const runKey=en.id?sc.id+"::"+en.id:sc.id;
			
			const it=PSDurationItem(sc,t,w);
			if (!PSCanSend() || PSFindScript(sc.id)!==sc || sc.enabled===false || !it ||
				(PSRuns.has(runKey) && (en.onRetrigger || sc.onRetrigger)!=="restart")) {
				PSDurationWaiting=true;continue;
			}
			const data={asset:it.asset,group:it.group,craft:it.craft,by:it.by,seconds:Math.floor((now-w.since)/1000),min:j.first,wearer:w.num};
			const r=PSFire(sc.id,{senderNum:Player.MemberNumber,targetNum:w.num,entryId:en.id || "",firstId:en.startNodeId || null,
				bypassCooldown:!sc.sharedCooldown,onRetrigger:en.onRetrigger || sc.onRetrigger,event:{kind:"duration",data}});
			if (!r?.ok) {
				if (r?.why==="cooldown" && sc.sharedCooldown) nearest=Math.min(nearest,PSLastFire[sc.id]+sc.cooldown*1000);
				else PSDurationWaiting=true;
				continue;
			}
			j.due=step?Math.max(j.due+(Math.floor((now-j.due)/(step*1000))+1)*step*1000,now+(t.cooldown || 0)*1000):Infinity;
			nearest=Math.min(nearest,j.due);
		}
	}
	if (Number.isFinite(nearest)) {
		PSDurationTimer=setTimeout(PSDurationRunDue,Math.min(2147483647,Math.max(0,nearest-PSNow())));
		PSDurationTimer?.unref?.();
	}
}

function PSDurationTick() {
	if (typeof Player!=="undefined" && Player) PSDurationObserve(Player.MemberNumber,PSCharItemSnap(Player));
	PSDurationRefresh();
}

 

function PSAskAccept(body, owner, cb) {
	if (typeof document === "undefined" || !document.body) { cb("passive"); return; }
	PSUIAskAcceptBuild();
	if (!PSUI.askWin) { cb("passive"); return; }
	const pending=PSUI.askQueue.find(q=>q.owner===owner && q.body.pkgId===body.pkgId && q.body.__payload===body.__payload);
	if (pending) {
		const first=pending.cb;
		pending.cb=ans=>{first(ans);cb(ans);};
		return;
	}
	PSUI.askQueue.push({ body, owner, cb });
	PSUIAskAcceptNext();
}


 

let PSActive = null;        
let PSQueue = [];           
const PSRuns = new Map();   
let PSRunSeq = 0;
let PSCurrentRun = null;    
let PSGateNextAt = 0;       
let PSGateLastAt = 0;       
const PSGateLog = [];       
const PS_MIN_SEND_GAP = 150;   
const PS_MIN_NODE_DELAY = 0.15; 
 
function PSNodeDelayMin(n) {
	const t = n && n.type;
	return (t === "call" || t === "judge" || t === "var") ? 0 : PS_MIN_NODE_DELAY;
}

function PSRunContext() { return PSCurrentRun || PSActive; }
function PSRunOfScript(scriptId) { for (const A of PSRuns.values()) { if (A && A.scriptId === scriptId) return A; } return null; }
const PSLastFire = Object.create(null); 
let PSRoomRelogArmed = null;   
let PSTimeScanTimer = null; 
let PSPktTimer = null;      

let PSItemCheckTimer = null; 
const PSPushing = {};        

 
function PSNormalizeText(t) {
	return String(t ?? "").replace(/\r\n?/g, "\n").trim().slice(0, PS_MAX_TEXT);
}

 
function PSNodeTextCap(type) {
	return type === "outfit" ? PS_MAX_CODE : PS_MAX_TEXT;
}

 
function PSNormalizeCode(t) {
	return String(t ?? "").replace(/\r\n?/g, "\n").trim().slice(0, PS_MAX_CODE);
}

 

 
const PS_NICK_TOKEN = "<nick>";
 
const PS_TARGET_TOKEN = "<target>";
 
const PS_WEARER_TOKEN = "<wearer>";
const PS_ACTOR_TOKEN = "<actor>";
const PS_OWNER_TOKEN = "<owner>";
 
let PSItemScriptsEnabled = true;   

 
const PS_TIME_TOKEN = "<time>";
 
const PS_ROLL_TOKEN = "<roll>";

 
function PSCharDisplayName(C) {
	if (!C) return null;
	try {
		if (typeof CharacterNickname === "function") {
			const n = CharacterNickname(C);
			if (n && String(n).trim()) return String(n);
		}
	} catch (e) {   }
	if (C.Nickname && String(C.Nickname).trim()) return String(C.Nickname);
	if (C.Name && String(C.Name).trim()) return String(C.Name);
	return (C.MemberNumber !== undefined && C.MemberNumber !== null) ? ("#" + C.MemberNumber) : null;
}

 
function PSCharObjectOf(num) {
	if (typeof Player !== "undefined" && Player && Player.MemberNumber === num) return Player;
	if (typeof Character !== "undefined" && Array.isArray(Character)) {
		const c = Character.find((x) => x && x.MemberNumber === num);
		if (c) return c;
	}
	
	if (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) {
		const c2 = ChatRoomCharacter.find((x) => x && x.MemberNumber === num);
		if (c2) return c2;
	}
	return null;
}

 
function PSCharIsSelf(C) {
	if (!C) return false;
	try { if (typeof C.IsPlayer === "function") return !!C.IsPlayer(); } catch (e) {   }
	if (typeof Player !== "undefined" && Player && typeof C.MemberNumber === "number" && Player.MemberNumber === C.MemberNumber) return true;
	return false;
}

 
function PSTargetInRoom(num) {
	if (!Number.isInteger(num) || num <= 0) return false;
	try {
		if (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) {
			return ChatRoomCharacter.some((c) => c && c.MemberNumber === num);
		}
	} catch (e) {   }
	return false;
}


function PSTriggerName(num,names) {
	const self=typeof Player!=="undefined" ? Player : null;
	if (!Number.isSafeInteger(num) || num<=0 || num===self?.MemberNumber) return PSCharDisplayName(self) || "我";
	const room=typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter) ? ChatRoomCharacter : null;
	const live=room?.find(c=>c?.MemberNumber===num);
	const saved=names?.[num];
	return PSCharDisplayName(live) || (typeof saved==="string" && saved) || PSCharDisplayName(PSCharObjectOf(num)) || "#"+num;
}

function PSPeople(s,triggerNum,targetNum,opts) {
	const me=Player.MemberNumber, prev=opts.people;
	const anonymousActor=prev?.anonymousActor || (opts.event?.kind==="sca_event" && opts.event.data?.actorUid==null);
	const valid=id=>Number.isSafeInteger(id) && id>0;
	const actor=valid(triggerNum)?triggerNum:me;
	const physical=valid(targetNum)?targetNum:actor;
	const wear=["wear","remove","duration"].includes(opts.event?.kind);
	const wearer=valid(prev?.wearer)?prev.wearer:wear?(opts.event.data?.wearer || physical):me;
	const target=valid(prev?.target)?prev.target:
		opts.event?.kind==="remove" && wearer===me && actor!==me ? actor : physical;
	const owner=s.pkgId ? PSPkgFind(s.pkgId)?.owner : me;
	const names={};
	for (const id of new Set([actor,target,wearer,owner])) {
		if(valid(id) && id!==me) names[id]=PSTriggerName(id,prev?.names);
	}
	return anonymousActor ? {target,wearer,names,anonymousActor:true} : {target,wearer,names};
}

function PSApplyTokens(text, triggerNum, targetNum, timeRules, rollLabel) {
	let t = String(text ?? "");
	const curRun = PSRunContext();
	const people=curRun && curRun.triggerNum===triggerNum && curRun.targetNum===targetNum ? curRun.people : null;
	const target=people?.target ?? targetNum ?? triggerNum;
	
	t = t.split(PS_TIME_TOKEN).join(PSTimeRuleText(timeRules) ?? "");
	const rl = (rollLabel === undefined || rollLabel === null)
		? (curRun && curRun.lastJudge ? curRun.lastJudge.label : "")
		: rollLabel;
	t = t.split(PS_ROLL_TOKEN).join(rl ?? "");
	
	
	if (curRun) {
		const vsc = PSFindScript(curRun.scriptId);
		t = t.replace(/\{var\.([^{}\r\n]{1,32})\}/g, (m0, key) => String(PSVarGet(key, curRun, vsc, "auto")));
	}
	if (curRun && curRun.args) {
		const argData = curRun.args || {};
		t = t.replace(/\{arg\.([A-Za-z0-9_]+)\}/g, (m0, key) => (argData[key] === undefined || argData[key] === null) ? "" : String(argData[key]));
	}
	
	return t.replace(/<nick>|<target>|<actor>|<wearer>|<owner>|\{data\.([A-Za-z0-9_]+)\}/g,(token,key)=>{
		if (key) {
			if (!curRun?.event) return token;
			const data=curRun.event.data || {};
			return Object.hasOwn(data,key) ? String(data[key] ?? "") : "";
		}
		if (token===PS_ACTOR_TOKEN && people?.anonymousActor) return PSIO("某人","Someone");
		const id=token===PS_TARGET_TOKEN ? target : token===PS_ACTOR_TOKEN ? triggerNum :
			token===PS_WEARER_TOKEN ? people?.wearer : token===PS_OWNER_TOKEN ? curRun?.ownerNum : null;
		return PSTriggerName(id,people?.names);
	});
}

 
function PSTimeHMToMin(v) {
	const s = String(v ?? "").trim();
	const m = /^(\d{1,2}):(\d{2})$/.exec(s);
	if (!m) return null;
	const h = Number(m[1]), mi = Number(m[2]);
	if (h > 24 || mi > 59 || (h === 24 && mi !== 0)) return null;
	return h * 60 + mi;
}

 
function PSTimeRuleMinutes(tz) {
	try {
		const z = String(tz ?? "").trim();
		if (!z || z === "local") {
			const d = new Date();
			return d.getHours() * 60 + d.getMinutes();
		}
		const m = /^UTC([+-])(\d{1,2})(?::(\d{2}))?$/i.exec(z);
		if (m) {
			const off = (parseInt(m[2], 10) || 0) * 60 + (parseInt(m[3], 10) || 0);
			const d = new Date();
			const utc = d.getUTCHours() * 60 + d.getUTCMinutes();
			const sign = m[1] === "-" ? -1 : 1;
			return (((utc + sign * off) % 1440) + 1440) % 1440;
		}
		const fmt = new Intl.DateTimeFormat("en-US", { timeZone: z, hour: "2-digit", minute: "2-digit", hour12: false });
		const parts = fmt.formatToParts(new Date());
		let h = 0, mi = 0;
		for (const p of parts) {
			if (p.type === "hour") h = Number(p.value) % 24;
			else if (p.type === "minute") mi = Number(p.value);
		}
		return h * 60 + mi;
	} catch (e) { return null; }
}


 
function PSTimeRuleMatch(rules, nowMin) {
	if (!Array.isArray(rules)) return null;
	for (const r of rules) {
		if (!r) continue;
		const from = PSTimeHMToMin(r.from);
		const to = PSTimeHMToMin(r.to);
		if (from == null || to == null) continue;
		const now = (nowMin === undefined || nowMin === null) ? PSTimeRuleMinutes(r.tz) : nowMin;
		if (now == null) continue;
		const hit = from <= to ? (now >= from && now < to) : (now >= from || now < to);
		if (hit) return r;
	}
	return null;
}

 
function PSTimeRuleText(rules, nowMin) {
	const r = PSTimeRuleMatch(rules, nowMin);
	return (r && typeof r.text === "string" && r.text.trim()) ? r.text : null;
}


 
function PSNormalizeTimeRules(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const r of arr) {
		if (!r || typeof r !== "object") continue;
		const from = PSTimeHMToMin(r.from);
		const to = PSTimeHMToMin(r.to);
		if (from == null || to == null) continue;
		out.push({
			id: typeof r.id === "string" ? r.id : PSUid("tr"),
			from: String(r.from).trim(),
			to: String(r.to).trim(),
			tz: String(r.tz ?? "").trim().slice(0, 64),
			text: String(r.text ?? "").trim().slice(0, 200),
			...(Object.hasOwn(r,"nodeId") ? {nodeId:typeof r.nodeId==="string" && r.nodeId || null} : {}),
		});
	}
	return out;
}


function PSNormalizeTimeJudge(n) {
	if (!Array.isArray(n.timeRules)) {
		if (n.type!=="judge" || n.judgeType!=="timewin") return n;
		n.timeRules=[];
	}
	if (n.type === "judge" && n.judgeType === "timewin") {
		const used = new Set();
		for (const r of n.timeRules) {
			if (!r.id || used.has(r.id)) r.id=PSUid("tr");
			used.add(r.id);
			if (!Object.hasOwn(r,"nodeId")) r.nodeId=n.yesId || null;
		}
		n.elseId=n.noId || n.elseId || null;
		n.yesId=n.noId=null;
	} else {
		for (const r of n.timeRules) if (r && Object.hasOwn(r,"nodeId")) delete r.nodeId;
	}
	return n;
}
function PSTimeBranchLabel(r) {
	return r ? r.from+"–"+r.to : PST("judgeTimeOther");
}
function PSTimeBranchResult(node, minute) {
	const hit=PSTimeRuleMatch(node.timeRules,minute);
	const targetId=hit ? (Object.hasOwn(hit,"nodeId") ? hit.nodeId : node.yesId) : node.elseId || node.noId;
	return {yes:!!hit,label:PSTimeBranchLabel(hit),targetId:targetId || null};
}

 
function PSNormalizeTimeTriggerRules(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const r of arr) {
		if (!r || typeof r !== "object") continue;
		const from = PSTimeHMToMin(r.from);
		const to = PSTimeHMToMin(r.to);
		if (from == null || to == null) continue;
		out.push({
			id: typeof r.id === "string" ? r.id : PSUid("tt"),
			from: String(r.from).trim(),
			to: String(r.to).trim(),
			tz: String(r.tz ?? "").trim().slice(0, 64),
		});
	}
	return out;
}


 
function PSTimeTriggerScan() {
	try {
		if (!PSStore.state) return;
		if (!PSCanSend()) return;
		const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
		const now=Date.now(), active=new Set();
		for (const sc of PSStore.state.scripts) {
			if (sc.enabled === false || !sc.timeTrigger || !PSEntryEnabled(sc) || !PSLocalItemEligible(sc)) continue;
			if (!PSTimeRuleMatch(sc.timeRules)) continue;
			PSLog("时间触发：", sc.name);
			PSFire(sc.id, { senderNum: me });
		}
		
		for (const sc of PSStore.state.scripts) {
			if (sc.enabled===false || !PSLocalItemEligible(sc)) continue;
			for (const en of PSEntriesOf(sc)) {
				let fired=false;
				for (const [index,t] of (en.triggers || []).entries()) {
					if (t.type!=="time") continue;
					const rule=PSTimeRuleMatch(t.rules);
					if (!rule) continue;
					const key=PSTriggerKey(sc,en,t,index);
					active.add(key);
					if (en.enabled===false) continue;
					const last=PSTimeEntryLastAt.get(key);
					if (last!=null && (!t.repeat || now-last<Math.max(0,t.repeatSec || 0)*1000)) continue;
					if (!fired) fired=!!PSDispatchTriggered({type:"time",char:me,scriptId:sc.id,entryId:en.id || "",index,
						data:{minute:PSTimeRuleMinutes(rule.tz)}});
					if (fired) PSTimeEntryLastAt.set(key,now);
				}
			}
		}
		for (const key of PSTimeEntryLastAt.keys()) if (!active.has(key)) PSTimeEntryLastAt.delete(key);
	} catch (e) { PSErr(e); }
}

 

 
function PSStoredDiceExpr(value) {
	
	const expr=String(value ?? "").trim();
	const normalized=Number.parseInt(expr,10)>100 ? expr.replace(/^\d{3}(?=d)/i,"100") : expr;
	return PSValidDiceExpr(normalized)?normalized:"1d6";
}
function PSValidDiceExpr(v) {
	const s = String(v ?? "").trim();
	const m = /^(\d{1,3})[dD](\d{1,4})$/.exec(s);
	return !!m && Number(m[1]) >= 1 && Number(m[1])<=100 && Number(m[2]) >= 2;
}

 
function PSNormalizeJudgeType(v) {
	if (v === "dice") return "dice";
	if (v === "player") return "player";
	if (v === "relation") return "relation";
	if (v === "room") return "room";
	if (v === "count") return "count";
	if (v === "lottery") return "lottery";
	if (v === "var") return "var";
	if (v === "timewin") return "timewin";
	return "coin";
}

 
function PSNormalizePlayerIds(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const v of arr) {
		const n = Number(v);
		if (Number.isInteger(n) && n > 0 && !out.includes(n)) out.push(n);
		if (out.length >= 50) break;
	}
	return out;
}


 
function PSNormalizePlayerBranches(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("pb"),
			ids: PSNormalizePlayerIds(b.ids),
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
		if (out.length >= PS_MAX_JUDGE_BRANCHES) break;
	}
	return out;
}

 
function PSPortTarget(node, port) {
	if (!node || !port) return null;
	if (port === "next") return node.nextId || null;
	if (port === "yes") return node.yesId || null;
	if (port === "no") return node.noId || null;
	if (port === "else") return node.elseId || null;
	if (String(port).startsWith("time:")) return node.timeRules?.find(r=>r.id===port.slice(5))?.nodeId || null;
	const pm = /^player:(.+)$/.exec(String(port));
	if (pm && Array.isArray(node.playerBranches)) {
		const b = node.playerBranches.find((x) => x.id === pm[1]);
		return (b && b.nodeId) ? b.nodeId : null;
	}
	const rm = /^relation:(.+)$/.exec(String(port));
	if (rm && Array.isArray(node.relationBranches)) {
		const b = node.relationBranches.find((x) => x.id === rm[1]);
		return (b && b.nodeId) ? b.nodeId : null;
	}
	const om = /^room:(.+)$/.exec(String(port));
	if (om && Array.isArray(node.roomBranches)) {
		const b = node.roomBranches.find((x) => x.id === om[1]);
		return (b && b.nodeId) ? b.nodeId : null;
	}
	const cm = /^count:(.+)$/.exec(String(port));
	if (cm && Array.isArray(node.countBranches)) {
		const b = node.countBranches.find((x) => x.id === cm[1]);
		return (b && b.nodeId) ? b.nodeId : null;
	}
	const lm = /^lottery:(.+)$/.exec(String(port));
	if (lm && Array.isArray(node.lotteryBalls)) {
		const b = node.lotteryBalls.find((x) => x.id === lm[1]);
		return (b && b.nodeId) ? b.nodeId : null;
	}
	if (port === "lotteryEmpty") return node.lotteryEmptyId || null;
	return null;
}

 

 
const PS_RELATION_ORDER = ["owner", "lover", "master", "white", "friend", "none"];

function PSRelationLabel(rel) {
	const m = { owner: PST("relOwner"), master: PST("relMaster"), lover: PST("relLover"), white: PST("relWhite"), friend: PST("relFriend"), none: PST("relNone") };
	return m[rel] || rel;
}

 
function PSNormalizeRelationBranches(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	const seenRel = new Set();
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		const rel = PS_RELATION_ORDER.includes(b.rel) ? b.rel : null;
		if (!rel || seenRel.has(rel)) continue;
		seenRel.add(rel);
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("rb"),
			rel,
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
		if (out.length >= PS_MAX_JUDGE_BRANCHES) break;
	}
	return out;
}


 
function PSAFCIsExtendedLover(C) {
	try {
		if (!C) return false;
		const num = (typeof C.MemberNumber === "number" && C.MemberNumber) ? C.MemberNumber : null;
		if (num == null) return false;
		const root = (typeof window !== "undefined" && window) ? window : globalThis;
		const afc = root && root.Liko && root.Liko.AFC;
		if (!afc) return false;
		if (typeof afc.isLover === "function") {
			const r = afc.isLover(num);
			if (r === true) return true;
		}
		if (typeof afc.isAFCLover === "function") {
			const r = afc.isAFCLover(num);
			if (r === true) return true;
		}
	} catch (e) {   }
	return false;
}


 
function PSRelationSet(C) {
	const out = [];
	let owner = false, lover = false, master = false, white = false, friend = false;
	try { if (C && typeof C.IsOwner === "function" && C.IsOwner()) owner = true; } catch (e) {}
	try { if (C && typeof C.IsLoverOfPlayer === "function" && C.IsLoverOfPlayer()) lover = true; } catch (e) {}
	try { if (C && PSAFCIsExtendedLover(C)) lover = true; } catch (e) {}
	try { if (C && typeof C.IsOwnedByPlayer === "function" && C.IsOwnedByPlayer()) master = true; } catch (e) {}
	try {
		if (C && Player && typeof C.IsOwnedByCharacter === "function" && Number.isInteger(Player.MemberNumber) && C.IsOwnedByCharacter(Player)) master = true;
	} catch (e) {}
	try {
		if (C && Player && C.Ownership && typeof C.Ownership === "object" && C.Ownership.MemberNumber === Player.MemberNumber) master = true;
	} catch (e) {}
	try {
		if (typeof Player !== "undefined" && Player && typeof Player.HasOnWhitelist === "function" && Player.HasOnWhitelist(C)) white = true;
	} catch (e) {}
	try {
		if (typeof Player !== "undefined" && Player && typeof Player.HasOnFriendlist === "function" && Player.HasOnFriendlist(C)) friend = true;
	} catch (e) {}
	if (owner) out.push("owner");
	if (lover) out.push("lover");
	if (master) out.push("master");
	if (white) out.push("white");
	if (friend) out.push("friend");
	out.push("none");
	return out;
}

 
function PSRelationOf(C) {
	return PSRelationSet(C)[0] || "none";
}


 
function PSJudgeRoll(node, targetNum, scriptId) {
	try {
		if (node && node.judgeType === "player") {
			const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
			const t = (targetNum === undefined) ? (PSRunContext()?.people?.target ?? PSRunContext()?.targetNum ?? null) : targetNum;
			const other = (Number.isInteger(t) && t > 0 && t !== me) ? t : null;
			if (other) {
				const branches = PSNormalizePlayerBranches(node.playerBranches);
				const br = branches.find((b) => b.ids && b.ids.includes(other));
				if (br) return { yes: false, label: "#" + other, targetId: br.nodeId || null };
				if (node.elseId) return { yes: false, label: "#" + other, targetId: node.elseId };
			}
			return { yes: false, label: other ? ("#" + other) : "无目标", targetId: null };
		}
		if (node && node.judgeType === "relation") {
			const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
			const t = (targetNum === undefined) ? (PSRunContext()?.people?.target ?? PSRunContext()?.targetNum ?? null) : targetNum;
			const other = (Number.isInteger(t) && t > 0 && t !== me) ? t : null;
			if (!other) return { yes: false, label: "无目标", targetId: null };
			const C = PSCharObjectOf(other) || null;
			const rels = PSRelationSet(C);
			const branches = PSNormalizeRelationBranches(node.relationBranches);
			const br = rels.map((r) => branches.find((b) => b.rel === r)).find((b) => b) || branches.find((b) => b.rel === "none");
			return { yes: false, label: PSRelationLabel(rels[0]), targetId: br ? br.nodeId : null };
		}
		if (node && node.judgeType === "room") {
			const count = PSRoomPlayerCount();
			const branches = PSNormalizeRoomBranches(node.roomBranches);
			const br = branches.find((b) => count >= b.from && count <= b.to);
			return { yes: false, label: count + "人", targetId: br ? br.nodeId : null };
		}
		if (node && node.judgeType === "count") {
			const live=scriptId && PSFindScript(scriptId)?.nodes.find(n=>n.id===node.id && n.type==="judge" && n.judgeType==="count");
			const count = Math.max(0, PSCounterValue(live || node));
			const branches = PSNormalizeCountBranches(node.countBranches);
			const br = branches.find((b) => count >= b.from && count <= b.to);
			return { yes: false, label: count + "次", targetId: br ? br.nodeId : null };
		}
		if (node && node.judgeType === "timewin") {
			return PSTimeBranchResult(node);
		}
		if (node && node.judgeType === "lottery") {
			const drawn = PSLotteryDraw(scriptId, node.id);
			
			if (drawn && node.lotteryVar) {
				const balls = PSNormalizeLotteryBalls(node.lotteryBalls);
				const idx = balls.findIndex((b) => b.color === drawn);
				PSVarSet(node.lotteryVar, idx + 1, PSRunContext(), PSFindScript(scriptId), node.varScope || "script");
			}
			if (!drawn) return { yes: false, label: PST("lotteryEmptyLabel"), targetId: node.lotteryEmptyId || null };
			const branch = PSNormalizeLotteryBalls(node.lotteryBalls).find((b) => b.color === drawn);
			return { yes: false, label: PSLotteryColorLabel(drawn), targetId: branch ? branch.nodeId : null };
		}
		if (node && node.judgeType === "var") {
			const sc = PSFindScript(scriptId);
			const A = PSRunContext();
			const read = key => PSVarGet(node[key],A,sc,PSCompareScope(node,key));
			const op=PSCompareOp(node);
			const operand=op==="none"?0:PSCompareKind(node)==="var"?read("varLeft2"):(Number(node.varLeftValue)||0);
			const left=PSArithmetic(read("varLeft"),op,operand);
			const right=node.varRightKind==="var"?read("varRightVar"):(Number(node.varRightValue)||0);
			if (!Number.isFinite(left) || !Number.isFinite(right)) {
				const label=PSIO("比较数值溢出","Comparison overflow");
				PSVarFail(label);
				return {yes:false,label,targetId:null};
			}
			const equal=left===right || (!(Number.isInteger(left) && Number.isInteger(right)) &&
				Math.abs(left-right)<=Number.EPSILON*4*Math.max(1,Math.abs(left),Math.abs(right)));
			const label=equal && left!==right ? left+" ≈ "+right : left+(equal?"=":left>right?">":"<")+right;
			return {yes:false,label,targetId:(equal?node.varEqId:left>right?node.varGtId:node.varLtId)||null};
	}
		if (node && node.judgeType === "dice") {
			const m = /^(\d{1,3})[dD](\d{1,4})$/.exec(String(node.diceExpr || "1d6"));
			const n = m ? Math.min(Number(m[1]), 100) : 1;
			const sides = m ? Math.min(Number(m[2]), 100000) : 6;
			let total = 0;
			for (let i = 0; i < n; i++) total += Math.floor(Math.random() * sides) + 1;
			
			if (Array.isArray(node.diceBranches) && node.diceBranches.length) {
				const br = node.diceBranches.find((b) => total >= b.from && total <= b.to);
				return { yes: false, label: String(total), targetId: br ? br.nodeId : null };
			}
			
			const th = Math.min(100000, Math.max(1, Number(node.diceThreshold) || 4));
			const yes = node.diceRule === "lte" ? (total <= th) : (total >= th);
			return { yes, label: String(total) };
		}
		const heads = Math.random() < 0.5;
		const yes = (node && node.coinYesIs === "tails") ? !heads : heads;
		return { yes, label: heads ? "正" : "反" };
	} catch (e) { return { yes: false, label: "?" }; }
}

 
function PSNormalizeDiceBranches(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		const from = Math.max(1, Math.min(100000, Number(b.from) || 1));
		const to = Math.max(1, Math.min(100000, Number(b.to) || 1));
		if (from > to) continue;
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("db"),
			from,
			to,
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
	}
	return out.slice(0, PS_MAX_JUDGE_BRANCHES);
}

 
function PSRoomPlayerCount() {
	try {
		if (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) return ChatRoomCharacter.length;
		if (typeof ChatRoomData !== "undefined" && ChatRoomData && Array.isArray(ChatRoomData.Character)) return ChatRoomData.Character.length;
		if (typeof Character !== "undefined" && Array.isArray(Character)) return Character.length;
	} catch (e) {   }
	return 0;
}

 
function PSNormalizeRoomBranches(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		const from = Math.max(1, Math.min(100000, Number(b.from) || 1));
		const to = Math.max(1, Math.min(100000, Number(b.to) || from));
		if (from > to) continue;
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("rmb"),
			from,
			to,
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
		if (out.length >= PS_MAX_JUDGE_BRANCHES) break;
	}
	return out;
}

 
function PSNormalizeCountBranches(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		const from = Math.max(0, Math.min(100000, Number(b.from) || 0));
		const to = Math.max(0, Math.min(100000, Number(b.to) || from));
		if (from > to) continue;
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("cb"),
			from,
			to,
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
		if (out.length >= PS_MAX_JUDGE_BRANCHES) break;
	}
	return out;
}

 
function PSJudgeAddCountBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const branches = PSNormalizeCountBranches(node.countBranches);
	if (branches.length >= PS_MAX_JUDGE_BRANCHES) { PSToast(PST("judgeBranchMax")); return null; }
	const last = branches[branches.length - 1];
	const from = last ? last.to + 1 : 1;
	const to = from + 4;
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", branches.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("cb"), from, to, nodeId: n.id };
	branches.push(branch);
	PSUpdateNode(scriptId, nodeId, { countBranches: branches });
	return branch;
}

 
function PSCounterResetIfDue(node, now) {
	if (!node || node.countAutoReset !== true || !(Number(node.countResetSecs) > 0)) return false;
	const t = now || Date.now();
	if (node.countNextResetAt == null || node.countNextResetAt <= t) {
		node.countValue = 0;
		if (node.countMode === "orgasm") node.countOrgasmBaseline = PSOrgasmCountNow();
		node.countNextResetAt = t + Number(node.countResetSecs) * 1000;
		return true;
	}
	return false;
}

 
function PSCounterValue(node, now) {
	if (PSCounterResetIfDue(node, now)) {
		try { PSStore.requestSave(); } catch (e) {   }
	}
	return (node && typeof node.countValue === "number") ? node.countValue : 0;
}

 
function PSCounterReset(node) {
	if (!node) return;
	node.countValue = 0;
	if (node.countMode === "orgasm") node.countOrgasmBaseline = PSOrgasmCountNow();
	if (node.countAutoReset === true && Number(node.countResetSecs) > 0) {
		node.countNextResetAt = Date.now() + Number(node.countResetSecs) * 1000;
	} else {
		node.countNextResetAt = null;
	}
	PSStore.requestSave();
	PSUIRefreshCountValue();
}

 
function PSCounterRecordScript(scriptId) {
	if (!PSStore.state || !scriptId) return;
	let changed = false;
	for (const sc of PSStore.state.scripts) {
		for (const n of sc.nodes) {
			if (!n || n.type !== "judge" || n.judgeType !== "count" || n.countMode !== "script" || n.countScriptId !== scriptId) continue;
			if (PSCounterResetIfDue(n)) changed = true;
			n.countValue = (typeof n.countValue === "number" ? n.countValue : 0) + 1;
			changed = true;
		}
	}
	if (changed) { PSStore.requestSave(); PSUIRefreshCountValue(); }
}

 
function PSCounterRecordInteract(group, actName) {
	if (!PSStore.state || !group || !actName) return;
	let changed = false;
	for (const sc of PSStore.state.scripts) {
		if (sc.enabled === false) continue;
		for (const n of sc.nodes) {
			if (!n || n.type !== "judge" || n.judgeType !== "count" || n.countMode !== "interact") continue;
			if (!Array.isArray(n.countInteractActions) || !n.countInteractActions.some((x) => x && x.g === group && x.a === actName)) continue;
			if (PSCounterResetIfDue(n)) changed = true;
			n.countValue = (typeof n.countValue === "number" ? n.countValue : 0) + 1;
			changed = true;
		}
	}
	if (changed) { PSStore.requestSave(); PSUIRefreshCountValue(); }
}

 
function PSOrgasmCountNow() {
	try {
		if (typeof Player !== "undefined" && Player && Player.ArousalSettings
			&& typeof Player.ArousalSettings.OrgasmCount === "number") return Player.ArousalSettings.OrgasmCount;
	} catch (e) {   }
	return 0;
}

 
function PSCounterRecordOrgasm() {
	if (!PSStore.state) return;
	let changed = false;
	for (const sc of PSStore.state.scripts) {
		if (sc.enabled === false) continue;
		for (const n of sc.nodes) {
			if (!n || n.type !== "judge" || n.judgeType !== "count" || n.countMode !== "orgasm") continue;
			if (PSCounterResetIfDue(n)) changed = true;
			n.countValue = (typeof n.countValue === "number" ? n.countValue : 0) + 1;
			changed = true;
		}
	}
	if (changed) { PSStore.requestSave(); PSUIRefreshCountValue(); }
}

 
function PSCounterRecordNode(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return 0;
	const n = sc.nodes.find((x) => x.id === nodeId);
	if (!n || n.type !== "judge" || n.judgeType !== "count" || n.countMode !== "node") return 0;
	if (PSCounterResetIfDue(n)) {   }
	n.countValue = (typeof n.countValue === "number" ? n.countValue : 0) + 1;
	PSStore.requestSave();
	PSUIRefreshCountValue();
	return n.countValue;
}

 


const PS_LOTTERY_COLORS = Object.freeze(["red", "yellow", "blue", "green", "white", "purple"]);
const PS_LOTTERY_COLOR_MAP = { red: "#e74c3c", yellow: "#f1c40f", blue: "#3498db", green: "#2ecc71", white: "#ecf0f1", purple: "#9b59b6" };

function PSLotteryColorLabel(color) {
	return PST("lotteryColor_" + color) || color;
}

 
function PSNormalizeLotteryBalls(arr) {
	if (!Array.isArray(arr)) return [];
	const out = [];
	const seen = new Set();
	for (const b of arr) {
		if (!b || typeof b !== "object") continue;
		const color = PS_LOTTERY_COLORS.includes(b.color) ? b.color : null;
		if (!color || seen.has(color)) continue;
		seen.add(color);
		out.push({
			id: typeof b.id === "string" ? b.id : PSUid("lb"),
			color,
			count: Math.max(0, Math.min(100000, Number(b.count) || 0)),
			nodeId: (typeof b.nodeId === "string" && b.nodeId) ? b.nodeId : null,
		});
		if (out.length >= PS_MAX_JUDGE_BRANCHES) break;
	}
	return out;
}

function PSNormalizeLotteryDrawn(v) {
	const out = {};
	if (v && typeof v === "object" && Object.keys(v).length) {
		for (const c of PS_LOTTERY_COLORS) {
			out[c] = Math.max(0, Number(v[c]) || 0);
		}
	}
	return out;
}

 
function PSLotteryResetIfDue(node, now) {
	if (!node || node.lotteryAutoReset !== true || !(Number(node.lotteryResetSecs) > 0)) return false;
	const t = now || Date.now();
	if (node.lotteryNextResetAt == null || node.lotteryNextResetAt <= t) {
		node.lotteryDrawn = {};
		node.lotteryNextResetAt = t + Number(node.lotteryResetSecs) * 1000;
		return true;
	}
	return false;
}

function PSLotteryReset(node) {
	if (!node) return;
	node.lotteryDrawn = {};
	if (node.lotteryAutoReset === true && Number(node.lotteryResetSecs) > 0) {
		node.lotteryNextResetAt = Date.now() + Number(node.lotteryResetSecs) * 1000;
	} else {
		node.lotteryNextResetAt = null;
	}
	PSStore.requestSave();
}

function PSLotteryDrawnOf(node, color) {
	return (node && node.lotteryDrawn && typeof node.lotteryDrawn[color] === "number") ? node.lotteryDrawn[color] : 0;
}

function PSLotteryTotalOf(node) {
	return (Array.isArray(node && node.lotteryBalls) ? node.lotteryBalls : []).reduce((s, b) => s + (Number(b.count) || 0), 0);
}

function PSLotteryRemainingOf(node, color) {
	const ball = node && Array.isArray(node.lotteryBalls) ? node.lotteryBalls.find((b) => b.color === color) : null;
	return Math.max(0, (ball ? Number(ball.count) || 0 : 0) - PSLotteryDrawnOf(node, color));
}

function PSLotteryRemainingTotal(node) {
	return PS_LOTTERY_COLORS.reduce((s, c) => s + PSLotteryRemainingOf(node, c), 0);
}

 
function PSLotteryDraw(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node) return null;
	if (PSLotteryResetIfDue(node)) node.lotteryDrawn = {};
	const entries = [];
	for (const b of PSNormalizeLotteryBalls(node.lotteryBalls)) {
		const rem = PSLotteryRemainingOf(node, b.color);
		if (rem > 0) entries.push({ color: b.color, rem });
	}
	if (!entries.length) {
		delete node.lotteryLast;
		PSStore.requestSave();
		return null;
	}
	let total = entries.reduce((s, e) => s + e.rem, 0);
	let r = Math.floor(Math.random() * total);
	for (const e of entries) {
		if (r < e.rem) {
			node.lotteryDrawn = node.lotteryDrawn || {};
			node.lotteryDrawn[e.color] = PSLotteryDrawnOf(node, e.color) + 1;
			node.lotteryLast=PS_LOTTERY_COLORS.indexOf(e.color)+1;
			PSStore.requestSave();
			return e.color;
		}
		r -= e.rem;
	}
	return null;
}

 
function PSJudgeAddLotteryBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const balls = PSNormalizeLotteryBalls(node.lotteryBalls);
	if (balls.length >= PS_LOTTERY_COLORS.length) { PSToast(PST("judgeBranchMax")); return null; }
	const used = new Set(balls.map((b) => b.color));
	const color = PS_LOTTERY_COLORS.find((c) => !used.has(c));
	if (!color) return null;
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", balls.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("lb"), color, count: 1, nodeId: n.id };
	balls.push(branch);
	PSUpdateNode(scriptId, nodeId, { lotteryBalls: balls });
	return branch;
}
function PSJudgeAddDiceBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const branches = PSNormalizeDiceBranches(node.diceBranches);
	if (branches.length >= PS_MAX_JUDGE_BRANCHES) { PSToast(PST("judgeBranchMax")); return null; }
	const last = branches[branches.length - 1];
	const from = last ? last.to + 1 : 1;
	const to = from + 9;
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", branches.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("db"), from, to, nodeId: n.id };
	branches.push(branch);
	PSUpdateNode(scriptId, nodeId, { diceBranches: branches });
	return branch;
}

 
function PSJudgeAddPlayerBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const branches = PSNormalizePlayerBranches(node.playerBranches);
	if (branches.length >= PS_MAX_JUDGE_BRANCHES) { PSToast(PST("judgeBranchMax")); return null; }
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", branches.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("pb"), ids: [], nodeId: n.id };
	branches.push(branch);
	PSUpdateNode(scriptId, nodeId, { playerBranches: branches });
	return branch;
}


 
function PSJudgeAddRelationBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const branches = PSNormalizeRelationBranches(node.relationBranches);
	if (branches.length >= PS_MAX_JUDGE_BRANCHES) { PSToast(PST("judgeBranchMax")); return null; }
	const used = new Set(branches.map((b) => b.rel));
	const rel = PS_RELATION_ORDER.find((r) => !used.has(r)) || "none";
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", branches.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("rb"), rel, nodeId: n.id };
	branches.push(branch);
	PSUpdateNode(scriptId, nodeId, { relationBranches: branches });
	return branch;
}

 
function PSJudgeAddRoomBranch(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node || node.type !== "judge") return null;
	const branches = PSNormalizeRoomBranches(node.roomBranches);
	if (branches.length >= PS_MAX_JUDGE_BRANCHES) { PSToast(PST("judgeBranchMax")); return null; }
	const last = branches[branches.length - 1];
	const from = last ? last.to + 1 : 1;
	const to = from + 4;
	const n = PSAddNode(scriptId, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeBranchPh", branches.length + 1), delay: 0, enabled: true });
	if (!n) return null;
	const branch = { id: PSUid("rmb"), from, to, nodeId: n.id };
	branches.push(branch);
	PSUpdateNode(scriptId, nodeId, { roomBranches: branches });
	return branch;
}


 
function PSJudgeBranchSubtree(sc, judge) {
	const byId = new Map(sc.nodes.map((n) => [n.id, n]));
	const out = new Set();
	const stack = [];
	const push = (id) => { if (id && byId.has(id)) stack.push(id); };
	if (judge.yesId) push(judge.yesId);
	if (judge.noId) push(judge.noId);
	if (Array.isArray(judge.diceBranches)) judge.diceBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.playerBranches)) judge.playerBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.relationBranches)) judge.relationBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.roomBranches)) judge.roomBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.timeRules)) judge.timeRules.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.countBranches)) judge.countBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (Array.isArray(judge.lotteryBalls)) judge.lotteryBalls.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
	if (judge.lotteryEmptyId) push(judge.lotteryEmptyId);
	if (judge.elseId) push(judge.elseId);
	if (judge.varGtId) push(judge.varGtId);
	if (judge.varLtId) push(judge.varLtId);
	if (judge.varEqId) push(judge.varEqId);
	while (stack.length) {
		const id = stack.pop();
		if (out.has(id)) continue;
		const n = byId.get(id);
		if (!n) continue;
		out.add(id);
		if (n.nextId) push(n.nextId);
		if (n.type === "judge") {
			if (n.yesId) push(n.yesId);
			if (n.noId) push(n.noId);
			if (Array.isArray(n.diceBranches)) n.diceBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.playerBranches)) n.playerBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.relationBranches)) n.relationBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.roomBranches)) n.roomBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.timeRules)) n.timeRules.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.countBranches)) n.countBranches.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (Array.isArray(n.lotteryBalls)) n.lotteryBalls.forEach((b) => { if (b && b.nodeId) push(b.nodeId); });
			if (n.lotteryEmptyId) push(n.lotteryEmptyId);
			if (n.elseId) push(n.elseId);
		}
	}
	return out;
}

 
function PSJudgeSwitchType(scriptId, nodeId, newType) {
	const sc=PSFindScript(scriptId);
	const node=sc?.nodes.find(n=>n.id===nodeId);
	if (node?.type!=="judge" || PSNormalizeJudgeType(newType)!==newType) return false;
	if (node.judgeType===newType) return true;
	PSUIHistoryPush(sc);
	const history=PSHistories.get(sc), previous=history.batch;
	history.batch=true;
	try {
		const patch={
			judgeType:newType,yesId:null,noId:null,elseId:null,varGtId:null,varLtId:null,varEqId:null,
			diceBranches:[],playerBranches:[],relationBranches:[],roomBranches:[],countBranches:[],
			lotteryBalls:[],lotteryEmptyId:null
		};
		if (sc.graphVersion===1 && PSJudgePorts(node).some(p=>p.id)) {
			const layout=PSGraphLayout(sc);
			for (const a of layout.nodes.values()) if (!a.fixed) PSGraphSetPos(sc,a,layout.vertical);
		}
		
		const needed=["var","player","lottery"].includes(newType)?3:2;
		const canAdd=sc.nodes.length+needed<=PS_MAX_NODES;
		const mk=text=>canAdd?PSAddNode(scriptId,{type:sc.kind==="item"?"narr":"chat",text})?.id || null:null;
		const branch=(prefix,i,data)=>({id:PSUid(prefix),...data,nodeId:mk(PST("judgeBranchPh",i))});
		switch(newType) {
			case "timewin":
				patch.timeRules=node.timeRules?.length?node.timeRules:[{from:"10:00",to:"11:00",tz:"local"}];
				if (node.judgeType==="coin") {
					patch.yesId=node.yesId;
					patch.noId=node.noId;
					for (const [id,ph,label] of [[node.yesId,"judgeYesPh",PST("judgeBranchPh",1)],[node.noId,"judgeNoPh",PST("judgeTimeOther")]]) {
						const target=sc.nodes.find(n=>n.id===id);
						if (target && target.text===PST(ph)) target.text=label;
					}
				}
				break;
			case "dice":
				patch.diceExpr="1d20";
				patch.diceBranches=[branch("db",1,{from:1,to:10}),branch("db",2,{from:11,to:20})];
				break;
			case "var":
				patch.varGtId=mk(PST("judgeVarGtPh"));
				patch.varLtId=mk(PST("judgeVarLtPh"));
				patch.varEqId=mk(PST("judgeVarEqPh"));
				break;
			case "player":
				patch.playerBranches=[branch("pb",1,{ids:[]}),branch("pb",2,{ids:[]})];
				patch.elseId=mk(PST("judgePlayerElse"));
				break;
			case "relation":
				patch.relationBranches=[branch("rb",1,{rel:"owner"}),branch("rb",2,{rel:"none"})];
				break;
			case "room":
			case "count": {
				const prefix=newType==="room"?"rmb":"cb";
				patch[newType+"Branches"]=[branch(prefix,1,{from:1,to:5}),branch(prefix,2,{from:6,to:10})];
				if (newType==="count") Object.assign(patch,{countMode:"script",countScriptId:sc.id,countInteractActions:[],
					countValue:0,countAutoReset:false,countResetSecs:86400,countNextResetAt:null,countOrgasmBaseline:null});
				break;
			}
			case "lottery":
				patch.lotteryBalls=[branch("lb",1,{color:"red",count:5}),branch("lb",2,{color:"white",count:5})];
				patch.lotteryEmptyId=mk(PST("lotteryEmptyPh"));
				Object.assign(patch,{lotteryDrawn:{},lotteryAutoReset:false,lotteryResetSecs:86400,lotteryNextResetAt:null});
				break;
			default:
				patch.yesId=mk(PST("judgeYesPh"));
				patch.noId=mk(PST("judgeNoPh"));
		}
		return PSUpdateNode(scriptId,nodeId,patch);
	} finally {
		history.batch=previous;
		history.key=null;
	}
}


 
function PSNodeEdges(nodes) {
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const edges = new Map(nodes.map((n) => [n.id, []]));
	const branchSet = PSBranchNodeSet(nodes);
	nodes.forEach((n, i) => {
		if (n.type === "judge") {
			if (n.yesId && byId.has(n.yesId)) edges.get(n.id).push(n.yesId);
			if (n.noId && byId.has(n.noId)) edges.get(n.id).push(n.noId);
			if (Array.isArray(n.diceBranches)) n.diceBranches.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.playerBranches)) n.playerBranches.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.relationBranches)) n.relationBranches.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.roomBranches)) n.roomBranches.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.timeRules)) n.timeRules.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.countBranches)) n.countBranches.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (Array.isArray(n.lotteryBalls)) n.lotteryBalls.forEach((b) => { if (b && b.nodeId && byId.has(b.nodeId)) edges.get(n.id).push(b.nodeId); });
			if (n.lotteryEmptyId && byId.has(n.lotteryEmptyId)) edges.get(n.id).push(n.lotteryEmptyId);
			if (n.elseId && byId.has(n.elseId)) edges.get(n.id).push(n.elseId);
		} else if (n.nextId && byId.has(n.nextId)) {
			edges.get(n.id).push(n.nextId);
		} else if (!n.stop && !branchSet.has(n.id) && nodes[i + 1]) {
			edges.get(n.id).push(nodes[i + 1].id);
		}
	});
	return edges;
}

 
function PSNodeConnectionWouldCycle(nodes, fromId, toId, explicit) {
	if (!Array.isArray(nodes) || !fromId || !toId) return true;
	if (fromId === toId) return true;
	const edges = explicit ? new Map(nodes.map(n=>[n.id,PSGraphPorts(n).map(p=>p.id).filter(Boolean).concat(n.extraIds || [])])) : PSNodeEdges(nodes);
	const seen = new Set([fromId]);
	const stack = [toId];
	while (stack.length) {
		const cur = stack.pop();
		if (cur === fromId) return true;
		if (seen.has(cur)) continue;
		seen.add(cur);
		(edges.get(cur) || []).forEach((x) => stack.push(x));
	}
	return false;
}


 
function PSBranchNodeSet(nodes) {
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const set = new Set();
	const walk = (id) => {
		let cur = byId.get(id);
		while (cur && !set.has(cur.id)) {
			set.add(cur.id);
			cur = (cur.nextId && byId.has(cur.nextId)) ? byId.get(cur.nextId) : null;
		}
	};
	nodes.forEach((n) => {
		if (n.type === "judge") {
			if (n.yesId) walk(n.yesId);
			if (n.noId) walk(n.noId);
			if (Array.isArray(n.diceBranches)) n.diceBranches.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.playerBranches)) n.playerBranches.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.relationBranches)) n.relationBranches.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.roomBranches)) n.roomBranches.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.timeRules)) n.timeRules.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.countBranches)) n.countBranches.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (Array.isArray(n.lotteryBalls)) n.lotteryBalls.forEach((b) => { if (b && b.nodeId) walk(b.nodeId); });
			if (n.lotteryEmptyId) walk(n.lotteryEmptyId);
			if (n.elseId) walk(n.elseId);
			if (n.varGtId) walk(n.varGtId);
			if (n.varLtId) walk(n.varLtId);
			if (n.varEqId) walk(n.varEqId);
		}
	});
	return set;
}


 
function PSNodeConnect(scriptId, nodeId, port, targetId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return { ok: false, why: "noscript" };
	const node = sc.nodes.find((n) => n.id === nodeId);
	const target = sc.nodes.find((n) => n.id === targetId);
	if (!node || !target) return { ok: false, why: "bad" };
	if (PSNodeConnectionWouldCycle(sc.nodes, nodeId, targetId, sc.graphVersion === 1)) {
		try { PSToast(PST("connectWouldLoop")); } catch (e) {   }
		return { ok: false, why: "loop" };
	}
	let patch;
	if (port === "yes") patch = { yesId: targetId };
	else if (port === "no") patch = { noId: targetId };
	else if (port === "else") patch = { elseId: targetId };
	else if (typeof port==="string" && port.startsWith("time:")) {
		const id=port.slice(5);
		if (node.judgeType!=="timewin" || !node.timeRules.some(r=>r.id===id)) return {ok:false,why:"bad"};
		patch={timeRules:node.timeRules.map(r=>r.id===id?{...r,nodeId:targetId}:r)};
	}
	else if (typeof port === "string" && port.indexOf("player:") === 0) {
		const bid = port.slice("player:".length);
		const branches = PSNormalizePlayerBranches(node.playerBranches);
		if (!branches.some((b) => b.id === bid)) return { ok: false, why: "bad" };
		patch = { playerBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: targetId }) : b) };
	} else if (typeof port === "string" && port.indexOf("relation:") === 0) {
		const bid = port.slice("relation:".length);
		const branches = PSNormalizeRelationBranches(node.relationBranches);
		if (!branches.some((b) => b.id === bid)) return { ok: false, why: "bad" };
		patch = { relationBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: targetId }) : b) };
	} else if (typeof port === "string" && port.indexOf("room:") === 0) {
		const bid = port.slice("room:".length);
		const branches = PSNormalizeRoomBranches(node.roomBranches);
		if (!branches.some((b) => b.id === bid)) return { ok: false, why: "bad" };
		patch = { roomBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: targetId }) : b) };
	} else if (typeof port === "string" && port.indexOf("count:") === 0) {
		const bid = port.slice("count:".length);
		const branches = PSNormalizeCountBranches(node.countBranches);
		if (!branches.some((b) => b.id === bid)) return { ok: false, why: "bad" };
		patch = { countBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: targetId }) : b) };
	} else if (typeof port === "string" && port.indexOf("lottery:") === 0) {
		const bid = port.slice("lottery:".length);
		const branches = PSNormalizeLotteryBalls(node.lotteryBalls);
		if (!branches.some((b) => b.id === bid)) return { ok: false, why: "bad" };
		patch = { lotteryBalls: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: targetId }) : b) };
	} else if (port === "lotteryEmpty") {
		patch = { lotteryEmptyId: targetId };
	} else {
		patch = { nextId: targetId, stop: false };
	}
	PSUpdateNode(sc.id, nodeId, patch);
	return { ok: true };
}

 
function PSNodeDisconnect(scriptId, nodeId, port) {
	const sc = PSFindScript(scriptId);
	if (!sc) return false;
	const node = sc.nodes.find((n) => n.id === nodeId);
	if (!node) return false;
	let patch;
	if (port === "yes") patch = { yesId: null };
	else if (port === "no") patch = { noId: null };
	else if (port === "else") patch = { elseId: null };
	else if (typeof port==="string" && port.startsWith("time:")) {
		const id=port.slice(5);
		if (node.judgeType!=="timewin" || !node.timeRules.some(r=>r.id===id)) return false;
		patch={timeRules:node.timeRules.map(r=>r.id===id?{...r,nodeId:null}:r)};
	}
	else if (typeof port === "string" && port.indexOf("player:") === 0) {
		const bid = port.slice("player:".length);
		const branches = PSNormalizePlayerBranches(node.playerBranches);
		patch = { playerBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: null }) : b) };
	} else if (typeof port === "string" && port.indexOf("relation:") === 0) {
		const bid = port.slice("relation:".length);
		const branches = PSNormalizeRelationBranches(node.relationBranches);
		patch = { relationBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: null }) : b) };
	} else if (typeof port === "string" && port.indexOf("room:") === 0) {
		const bid = port.slice("room:".length);
		const branches = PSNormalizeRoomBranches(node.roomBranches);
		patch = { roomBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: null }) : b) };
	} else if (typeof port === "string" && port.indexOf("count:") === 0) {
		const bid = port.slice("count:".length);
		const branches = PSNormalizeCountBranches(node.countBranches);
		patch = { countBranches: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: null }) : b) };
	} else if (typeof port === "string" && port.indexOf("lottery:") === 0) {
		const bid = port.slice("lottery:".length);
		const branches = PSNormalizeLotteryBalls(node.lotteryBalls);
		patch = { lotteryBalls: branches.map((b) => b.id === bid ? Object.assign({}, b, { nodeId: null }) : b) };
	} else if (port === "lotteryEmpty") {
		patch = { lotteryEmptyId: null };
	} else {
		patch = { nextId: null, stop: true };
	}
	return PSUpdateNode(sc.id, nodeId, patch);
}

 
function PSNodePreviousOf(nodes, nodeId) {
	if (!Array.isArray(nodes)) return null;
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const node = byId.get(nodeId);
	if (!node || node.type === "judge") return null;
	for (const n of nodes) {
		if (n.type !== "judge" && n.nextId === nodeId) return n;
	}
	const branchSet = PSBranchNodeSet(nodes);
	const idx = nodes.indexOf(node);
	if (idx > 0 && !branchSet.has(node.id)) {
		const p = nodes[idx - 1];
		if (p && p.type !== "judge" && !p.nextId && !p.stop && !branchSet.has(p.id)) return p;
	}
	return null;
}


 
function PSNodeIncomingInfos(nodes, nodeId) {
	if (!Array.isArray(nodes)) return [];
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const node = byId.get(nodeId);
	if (!node) return [];
	const out = [];
	const branchLabel = (judge, port) => {
		if (port === "yes") return PST("connectYes");
		if (port === "no") return PST("connectNo");
		if (port === "else") return PST(judge.judgeType==="timewin"?"judgeTimeOther":"judgePlayerElse");
		if (port.startsWith("time:")) return PSTimeBranchLabel(judge.timeRules.find(r=>r.id===port.slice(5)));
		if (port === "lotteryEmpty") return PST("lotteryEmptyLabel");
		const m = /^(\w+):(.+)$/.exec(String(port));
		if (!m) return port;
		const type = m[1], bid = m[2];
		if (type === "player") {
			const arr = Array.isArray(judge.playerBranches) ? judge.playerBranches : [];
			const i = arr.findIndex((x) => x.id === bid);
			return PST("judgePlayerBranchPh", i >= 0 ? i + 1 : 1);
		}
		if (type === "relation") {
			const b = Array.isArray(judge.relationBranches) ? judge.relationBranches.find((x) => x.id === bid) : null;
			return b ? PSRelationLabel(b.rel) : PST("judgeRelation");
		}
		if (type === "room") {
			const b = Array.isArray(judge.roomBranches) ? judge.roomBranches.find((x) => x.id === bid) : null;
			return b ? PST("judgeRoomBranchRangeLabel", b.from, b.to) : PST("judgeRoom");
		}
		if (type === "count") {
			const b = Array.isArray(judge.countBranches) ? judge.countBranches.find((x) => x.id === bid) : null;
			return b ? PST("judgeCountBranchRangeLabel", b.from, b.to) : PST("judgeCount");
		}
		if (type === "lottery") {
			const b = Array.isArray(judge.lotteryBalls) ? judge.lotteryBalls.find((x) => x.id === bid) : null;
			return b ? PSLotteryColorLabel(b.color) : PST("judgeLottery");
		}
		return port;
	};
	for (const n of nodes) {
		if (n.type === "judge") {
			const checks = [["yes", n.yesId], ["no", n.noId], ["else", n.elseId], ["lotteryEmpty", n.lotteryEmptyId]];
			for (const [port, id] of checks) { if (id === nodeId) out.push({ kind: "branch", judge: n, port, label: branchLabel(n, port) }); }
			const arrays = [["timeRules","time"], ["diceBranches", "dice"], ["playerBranches", "player"], ["relationBranches", "relation"], ["roomBranches", "room"], ["countBranches", "count"], ["lotteryBalls", "lottery"]];
			for (const [field, prefix] of arrays) {
				const arr = n[field];
				if (Array.isArray(arr)) {
					for (const b of arr) {
						if (b && b.nodeId === nodeId) out.push({ kind: "branch", judge: n, port: prefix + ":" + b.id, label: branchLabel(n, prefix + ":" + b.id) });
					}
				}
			}
		} else if (n.nextId === nodeId) {
			out.push({ kind: "node", node: n, port: "next" });
		}
	}
	const branchSet = PSBranchNodeSet(nodes);
	const idx = nodes.indexOf(node);
	if (idx > 0 && node.type !== "judge" && !branchSet.has(node.id)) {
		const p = nodes[idx - 1];
		if (p && p.type !== "judge" && !p.nextId && !p.stop && !branchSet.has(p.id)) out.push({ kind: "node", node: p, port: "implicit" });
	}
	return out;
}

 
function PSNodeIncomingInfo(nodes, nodeId) {
	return PSNodeIncomingInfos(nodes, nodeId)[0] || null;
}

 
function PSNodeConnectPrevious(scriptId, nodeId, targetId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return { ok: false, why: "noscript" };
	const node = sc.nodes.find((n) => n.id === nodeId);
	const target = sc.nodes.find((n) => n.id === targetId);
	if (!node || !target || node.type === "judge" || target.type === "judge") return { ok: false, why: "bad" };
	if (PSNodeConnectionWouldCycle(sc.nodes, targetId, nodeId, sc.graphVersion === 1)) {
		try { PSToast(PST("connectWouldLoop")); } catch (e) {   }
		return { ok: false, why: "loop" };
	}
	PSUpdateNode(sc.id, targetId, { nextId: nodeId, stop: false });
	return { ok: true };
}

 
function PSNodeDisconnectPrevious(scriptId, nodeId) {
	const sc = PSFindScript(scriptId);
	if (!sc) return false;
	const prev = PSNodePreviousOf(sc.nodes, nodeId);
	if (!prev) return false;
	return PSUpdateNode(sc.id, prev.id, { nextId: null, stop: true });
}


 
function PSAddNodeAfter(scriptId, nodeId, opts, autoPlace = false) {
	const sc = PSFindScript(scriptId);
	if (!sc) return null;
	const ref = sc.nodes.find((n) => n.id === nodeId);
	if (!ref) return null;
	if (sc.nodes.length >= PS_MAX_NODES) { PSToast(PST("toastMaxNodes", PS_MAX_NODES)); return null; }
	const n = PSAddNode(scriptId, opts, sc.nodes.indexOf(ref) + 1);
	if (n) {
		if (!autoPlace && Number.isFinite(ref.nx) && Number.isFinite(ref.ny)) {
			n.nx = Number(ref.nx);
			n.ny = Number(ref.ny) + 150;
		}
		if (ref.type !== "judge") {
			n.nextId = ref.nextId || null;
			n.stop = !!ref.stop;
			Object.assign(ref, { nextId: n.id, stop: false });
		}
	}
	return n;
}

 
function PSCanSend() {
	if (typeof ServerPlayerIsInChatRoom === "function") {
		try { return !!ServerPlayerIsInChatRoom(); } catch (e) { return false; }
	}
	return true;
}

 
function PSSendChat(text) {
	text = PSNormalizeText(text);
	if (!text || !PSCanSend()) return false;
	if (typeof ChatRoomSendChatMessage === "function") {
		try { return ChatRoomSendChatMessage(text) !== false; } catch (e) { PSErr("PSSendChat", e); }
	}
	try {
		ServerSend("ChatRoomChat", { Content: text, Type: "Chat", Dictionary: [] });
		return true;
	} catch (e) { PSErr("PSSendChat", e); return false; }
}

 
function PSEmoteBlocked() {
	if (typeof ChatRoomOwnerPresenceRule === "function") {
		try { return !!ChatRoomOwnerPresenceRule("BlockEmote", null); } catch (e) { return false; }
	}
	return false;
}

 
function PSChatReplyId() {
	try {
		if (typeof ChatRoomMessageGetReplyId === "function") return ChatRoomMessageGetReplyId();
	} catch (e) {   }
	return undefined;
}


 
function PSSendEmoteDirect(content) {
	if (!content || !PSCanSend()) return false;
	if (PSEmoteBlocked()) return false;
	try {
		if (typeof ChatRoomGenerateChatRoomChatMessage === "function" && typeof ServerSend === "function") {
			ServerSend("ChatRoomChat", ChatRoomGenerateChatRoomChatMessage("Emote", content, PSChatReplyId()));
			return true;
		}
	} catch (e) { PSErr("PSSendEmoteDirect", e); }
	
	try {
		ServerSend("ChatRoomChat", { Content: content, Type: "Emote", Dictionary: [] });
		return true;
	} catch (e) { PSErr("PSSendEmoteDirect", e); return false; }
}

 
function PSSendRp(text) {
	text = PSNormalizeText(text).replace(/^\*+/, "");
	if (!text) return false;
	return PSSendEmoteDirect(text);
}

 
function PSSendNarr(text) {
	text = PSNormalizeText(text).replace(/^\*+/, "");
	if (!text) return false;
	return PSSendEmoteDirect("*" + text);
}

 
function PSSendAction(text) {
	text = PSNormalizeText(text);
	if (!text || !PSCanSend()) return false;
	try {
		ServerSend("ChatRoomChat", {
			Content: "Beep",
			Type: "Action",
			Dictionary: [
				{ Tag: "Beep", Text: "msg" },
				{ Tag: "发送私聊", Text: "msg" },
				{ Tag: "Biep", Text: "msg" },
				{ Tag: "Sonner", Text: "msg" },
				{ Tag: "msg", Text: text },
			],
		});
		return true;
	} catch (e) { PSErr("PSSendAction", e); return false; }
}

 
let PSLeaveNodeActive = false;


 
function PSSendLeave(node) {
	const force = !!(node && node.force);
	const leaveNow = () => {
		if (typeof ChatRoomLeave === "function") ChatRoomLeave();
		if (typeof CommonSetScreen === "function") {
			try { CommonSetScreen("Online", "ChatSearch"); } catch (e) {   }
		}
		return true;
	};
	if (!force) {
		try {
			if (typeof ChatRoomAttemptLeave === "function") {
				PSLeaveNodeActive = true;
				ChatRoomAttemptLeave();
				PSLeaveNodeActive = false;
				PSLog("演出结束（台词节点离开房间）");
				return true;
			}
		} catch (e) { PSErr("PSSendLeave", e); }
	}
	
	try {
		PSLeaveNodeActive = true;
		const ok = leaveNow();
		PSLeaveNodeActive = false;
		if (ok) PSLog(force ? "演出结束（强行离开房间）" : "演出结束（台词节点离开房间）");
		return ok;
	} catch (e) {
		PSLeaveNodeActive = false;
		PSErr("PSSendLeave", e);
		return false;
	}
}

const PSSendByType = { chat: PSSendChat, rp: PSSendRp, narr: PSSendNarr, action: PSSendAction, leave: PSSendLeave, outfit: PSSendOutfit };


 
function PSSendJudge(node) {
	const A = PSRunContext();
	if (node && node.judgeType === "count" && node.countMode === "node" && A) {
		node.countValue = PSCounterRecordNode(A.scriptId, node.id);
	}
	const res = PSJudgeRoll(node, A ? A.people?.target ?? A.targetNum : null, A ? A.scriptId : null);
	if (A) A.lastJudge = res;
	if (node && node.showResult !== false) {
		let text = PSApplyTokens(node.text, A ? A.triggerNum : null, A ? A.targetNum : null, node.timeRules, res.label);
		text = PSNormalizeText(text);
		if (!text) text = res.label;   
		const kind=PSFindScript(A?.scriptId)?.kind==="item" && (!node.judgeLineType || node.judgeLineType==="chat")?"narr":node.judgeLineType;
		const send = PSSendByType[kind] || PSSendChat;
		try { send(text); } catch (e) { PSErr("PSSendJudge", e); }
	}
	return true;
}
PSSendByType.judge = PSSendJudge;

 


 
function PSOutfitClassOf(b, family) {
	let g = null;
	try {
		if (typeof AssetGroupGet === "function") g = AssetGroupGet(family, b && b.Group);
	} catch (e) {   }
	if (!g) return "none";   
	if (g.Category === "Appearance") {
		if (!g.Clothing) return "body";
		if (g.AllowNone === false) return "none";   
		return g.BodyCosplay ? "cos" : "clothes";
	}
	if (g.Category === "Item" && !g.BodyCosplay) return "items";
	return "none";
}

 
function PSOutfitMode(sc,value) {
	if (sc?.kind!=="item" && !sc?.pkgId) return "normal";
	return ["clothes","items","ask","temp"].includes(value)?value:"ask";
}
function PSOutfitScope(n,mode) {
	if (mode==="normal") return PSOutfitFlagsFromNode(n);
	return {outfitClothes:mode!=="items",outfitItems:mode!=="clothes",outfitBody:false,outfitCos:false};
}
 
function PSOutfitFlagsFromNode(n) {
	if (n && typeof n === "object" &&
		("outfitClothes" in n || "outfitBody" in n || "outfitItems" in n || "outfitCos" in n)) {
		return {
			outfitClothes: n.outfitClothes !== false,
			outfitBody: n.outfitBody !== false,
			outfitItems: n.outfitItems !== false,
			outfitCos: n.outfitCos !== false,
		};
	}
	const mode = (n && n.outfitMode) ? n.outfitMode : "all";
	if (mode === "clothes") return { outfitClothes: true, outfitBody: false, outfitItems: false, outfitCos: false };
	if (mode === "body") return { outfitClothes: true, outfitBody: true, outfitItems: false, outfitCos: false };
	if (mode === "items") return { outfitClothes: false, outfitBody: false, outfitItems: true, outfitCos: false };
	return { outfitClothes: true, outfitBody: true, outfitItems: true, outfitCos: true };
}

 
function PSOutfitClassAllowed(cls, flags) {
	if (cls === "clothes") return flags.outfitClothes;
	if (cls === "body") return flags.outfitBody;
	if (cls === "cos") return flags.outfitCos;
	if (cls === "items") return flags.outfitItems;
	return false;   
}


 
function PSDecodeOutfitCode(code) {
	let text = String(code || "").trim();
	if (!text) return null;
	try {
		if (text[0] !== "[") {
			if (typeof LZString === "undefined" || typeof LZString.decompressFromBase64 !== "function") return null;
			const decompressed = LZString.decompressFromBase64(text);
			if (!decompressed || typeof decompressed !== "string") return null;
			text = decompressed.trim();
		}
		const arr = JSON.parse(text);
		if (!Array.isArray(arr)) return null;
		const out = [];
		for (const it of arr) {
			if (!it || typeof it !== "object") continue;
			if (typeof it.Group !== "string" || typeof it.Name !== "string") continue;
			const b = { Group: it.Group, Name: it.Name };
			if (it.Color !== undefined) b.Color = it.Color;
			if (it.Property !== undefined) b.Property = it.Property;
			if (it.Craft !== undefined) b.Craft = it.Craft;
			if (it.Difficulty !== undefined) b.Difficulty = it.Difficulty;
			out.push(b);
		}
		return out.length ? out : null;
	} catch (e) { PSErr("PSDecodeOutfitCode", e); return null; }
}


 
function PSOutfitRemoveDependents(C, removed, fromSelf, params, allowGroup) {
	if (!C || !Array.isArray(C.Appearance) || !Array.isArray(removed) || !removed.length) return [];
	const removedSet = new Set();
	const queue = removed.slice();
	while (queue.length) {
		const parent = queue.shift();
		const list = (parent && parent.Asset && Array.isArray(parent.Asset.RemoveItemOnRemove)) ? parent.Asset.RemoveItemOnRemove : null;
		if (!list || !list.length) continue;
		for (const spec of list) {
			if (!spec || typeof spec.Group !== "string" || (allowGroup && !allowGroup(spec.Group))) continue;
			const idx = C.Appearance.findIndex((x) => {
				if (!x || !x.Asset || !x.Asset.Group || x.Asset.Group.Name !== spec.Group) return false;
				if (spec.Name && x.Asset.Name !== spec.Name) return false;
				if (spec.TypeRecord) {
					try {
						if (typeof CommonObjectIsSubset === "function" && !CommonObjectIsSubset(spec.TypeRecord, (x.Property && x.Property.TypeRecord) || {})) return false;
					} catch (e) { return false; }
				}
				return true;
			});
			if (idx < 0) continue;
			const it = C.Appearance[idx];
			if (removedSet.has(it)) continue;
			if (!fromSelf) {
				const locked = !!(it.Property && (it.Property.Lock || it.Property.LockedBy));
				if (locked) continue;
				if (params && typeof ValidationCanRemoveItem === "function") {
					let ok = false;
					try { ok = !!ValidationCanRemoveItem(it, params, true); } catch (e) { ok = false; }
					if (!ok) continue;
				}
			}
			removedSet.add(it);
			queue.push(it);
		}
	}
	if (!removedSet.size) return [];
	for (const it of removedSet) PSOutfitRemoveSlot(C,it.Asset.Group.Name);
	return Array.from(removedSet);
}


function PSOutfitRemoveSlot(C,group) {
	InventoryRemove(C,group,{refresh:false,removeItemOnRemove:[]});
}


function PSReplaceAppearance(C,items) {
	if (typeof InventoryReplaceAppearance==="function") InventoryReplaceAppearance(C,items,{refresh:false});
	else C.Appearance=items;
}


function PSNativeSavedWear() {
	return typeof InventoryWearItems==="function" && typeof ServerBundledItemToAppearanceItem==="function";
}
function PSOutfitBundleItem(C,group,name,saved) {
	const bundle={Group:group,Name:name};
	for (const key of ["Color","Craft","Difficulty","Property"]) {
		if (saved[key]!=null) bundle[key]=PSDeepClone(saved[key]);
	}
	if (bundle.Property) {
		if (typeof bundle.Property!=="object" || Array.isArray(bundle.Property)) return null;
		delete bundle.Property.PlayScript;
		for (const k of Object.keys(bundle.Property)) if (bundle.Property[k]==null) delete bundle.Property[k];
	}
	return ServerBundledItemToAppearanceItem(C.AssetFamily || "Female3DCG",bundle,{C});
}


function PSOutfitWearSaved(C,group,name,saved,src) {
	const before=Array.isArray(C.Appearance)?C.Appearance.slice():null;
	try {
		const native=PSNativeSavedWear();
		const restored=native ? PSOutfitBundleItem(C,group,name,saved) : null;
		if (native && (restored?.Asset?.Group?.Name!==group || restored.Asset.Name!==name)) return null;
		if (before?.some(it=>it.Asset?.Group?.Name===group)) PSOutfitRemoveSlot(C,group);
		if (native) {
			const worn=InventoryWearItems(C,[restored],{refresh:false,removeItemOnRemove:[]});
			if (worn?.includes(restored)) return restored;
			if (before) PSReplaceAppearance(C,before);
			return null;
		}
		
		const item=InventoryWear(C,name,group,saved.Color ?? null,0,src,null,false);
		if (!item) {
			if (before) PSReplaceAppearance(C,before);
			return null;
		}
		if (typeof saved.Difficulty==="number") item.Difficulty=saved.Difficulty;
		if (saved.Craft) item.Craft=PSDeepClone(saved.Craft);
		if (saved.Property && typeof saved.Property==="object" && !Array.isArray(saved.Property)) {
			
			const properties=PSDeepClone(saved.Property);
			delete properties.PlayScript;
			for (const key of Object.keys(properties)) if (properties[key]==null) delete properties[key];
			item.Property={...item.Property,...properties};
		}
		return item;
	} catch(e) {
		if (before) PSReplaceAppearance(C,before);
		PSErr("PSOutfitWearSaved",e);
		return null;
	}
}


 
function PSApplyOutfit(C, bundle, opts) {
	opts = opts || {};
	
	const clearOnly = opts.itemsMode === "override" && Array.isArray(opts.selGroups) && opts.selGroups.length > 0;
	if (!C || !Array.isArray(bundle) || (!bundle.length && !clearOnly)) return "fail";
	const family = (typeof C.AssetFamily === "string" && C.AssetFamily) ? C.AssetFamily : "Female3DCG";
	const src = (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number") ? Player.MemberNumber : ((typeof C.MemberNumber === "number") ? C.MemberNumber : null);
	const fromSelf = src != null && typeof C.MemberNumber === "number" && C.MemberNumber === src;

	
	let params = null;
	if (typeof ValidationCreateDiffParams === "function") {
		try { params = ValidationCreateDiffParams(C, src); } catch (e) { params = null; }
	}
	const codeGroups=new Set(bundle.map(b=>b?.Group));
	const classes=new Set();
	const allowDependent=g=>!codeGroups.has(g) && (!opts.allowGroup || opts.allowGroup(g));
	PSLastOutfitCleared=[];
	let applied = 0, blocked = 0;
	PSLastOutfitBlocked = [];
	const skipBlocked = (b, why) => {
		blocked++;
		const label = (b && typeof b.Group === "string") ? (b.Group + "/" + (typeof b.Name === "string" ? b.Name : "?")) : "?";
		PSLastOutfitBlocked.push(label + (why ? "（" + why + "）" : ""));
	};
	for (const b of bundle) {
		if (!b || typeof b.Group !== "string" || typeof b.Name !== "string") { skipBlocked(b, "无效条目"); continue; }
		
		
		const existing = (Array.isArray(C.Appearance) && C.Appearance.find((a) => a && a.Asset && a.Asset.Group && a.Asset.Group.Name === b.Group)) || null;
		if (existing) {
			const bCls = PSOutfitClassOf(b, family);
			if (bCls === "items" && opts.itemsMode !== "override") { skipBlocked(b, "已有道具（添加模式不覆盖）"); continue; }
			if (!fromSelf && existing.Property && (existing.Property.Lock || existing.Property.LockedBy)) { skipBlocked(b, "旧部件锁住不可移除"); continue; }
			if (params && typeof ValidationCanRemoveItem==="function") {
				try {
					if (!ValidationCanRemoveItem(existing,params,true)) {skipBlocked(b,"旧部件不可移除");continue;}
				} catch(e) {skipBlocked(b,"移除权限检查失败");continue;}
			}
		}
		if (!fromSelf) {
			try {
				
				if (typeof ValidationIsItemBlockedOrLimited === "function" && ValidationIsItemBlockedOrLimited(C, src, b.Group, b.Name)) { skipBlocked(b, "受限/封禁清单"); continue; }
				if (typeof InventoryIsPermissionBlocked === "function" && InventoryIsPermissionBlocked(C, b.Name, b.Group)) { skipBlocked(b, "权限锁定"); continue; }
				
				const G = (typeof AssetGroupGet === "function") ? AssetGroupGet(family, b.Group) : null;
				if (G && C.OnlineSharedSettings && typeof C.OnlineSharedSettings === "object") {
					if (G.BodyCosplay && C.OnlineSharedSettings.BlockBodyCosplay) { skipBlocked(b, "对方禁cosplay"); continue; }
					if (G.Category === "Appearance" && !G.Clothing && !C.OnlineSharedSettings.AllowFullWardrobeAccess) { skipBlocked(b, "对方未开完整衣柜权限"); continue; }
				}
			} catch (e) { skipBlocked(b,"权限检查失败");continue; }
		}
		const A = (typeof AssetGet === "function") ? AssetGet(family, b.Group, b.Name) : null;
		if (!A) { skipBlocked(b, "本地无此部件"); continue; }   
		const item=PSOutfitWearSaved(C,b.Group,b.Name,b,src);
		if (!item) { skipBlocked(b,"应用失败");continue; }
		if (existing) PSOutfitRemoveDependents(C,[existing],fromSelf,params,allowDependent);
		classes.add(PSOutfitClassOf(b,family));
		applied++;
	}
	if (!applied && (!clearOnly || bundle.length)) return "fail";
	
	
	
	if (Array.isArray(C.Appearance)) {
		const clearClothes = classes.has("clothes");
		const clearBody = classes.has("body");
		const clearCos = classes.has("cos");
		
		
		const clearScope = (opts.selGroups && Array.isArray(opts.selGroups)) ? opts.selGroups : null;
		const clearItems = opts.itemsMode === "override" && (classes.has("items") || (clearOnly && !bundle.some(b=>PSOutfitClassOf(b,family)==="items")));
		PSLastOutfitCleared = [];
		if (clearClothes || clearBody || clearCos || clearItems) {
			for (const it of C.Appearance.slice().reverse()) {
				if (!C.Appearance.includes(it)) continue;
				if (!it || !it.Asset || !it.Asset.Group) continue;
				const g = it.Asset.Group;
				if (opts.allowGroup && !opts.allowGroup(g.Name)) continue;
				if (codeGroups.has(g.Name)) continue;      
				if (g.AllowNone === false) continue;       
				const cls = PSOutfitClassOf({ Group: g.Name }, family);
				let shouldClear = false;
				if (cls === "clothes" && clearClothes) shouldClear = true;
				else if (cls === "body" && clearBody) shouldClear = true;
				else if (cls === "cos" && clearCos) shouldClear = true;
				else if (cls === "items" && clearItems) {
					if (clearScope && !clearScope.includes(g.Name)) continue;   
					shouldClear = true;
				}
				if (!shouldClear) continue;
				
				
				let removable = true;
				if (!fromSelf) {
					const locked = !!(it.Property && (it.Property.Lock || it.Property.LockedBy));
					if (locked) {
						removable = false;
					} else if (params && typeof ValidationCanRemoveItem === "function") {
						try { removable = !!ValidationCanRemoveItem(it, params, false); } catch (e) { removable=false; }
					}
				}
				if (!removable) continue;
				try {
					PSOutfitRemoveSlot(C,g.Name);
					PSOutfitRemoveDependents(C,[it],fromSelf,params,allowDependent);
					PSLastOutfitCleared.push(g.Name);
				} catch (e) {   }
			}
		}
	}
	if (!applied && !PSLastOutfitCleared.length) return "fail";   
	
	
	try {
		if (typeof CharacterRefresh === "function") {
			try { CharacterRefresh(C, true); } catch (e) {   }
		}
	} catch (e) {   }
	try {
		if (typeof ServerPlayerIsInChatRoom === "function" && ServerPlayerIsInChatRoom() &&
			typeof ChatRoomCharacterUpdate === "function") {
			ChatRoomCharacterUpdate(C);
		}
	} catch (e) {   }
	if (typeof Player!=="undefined" && C!==Player && PSCanSend()) PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS);
	return blocked > 0 ? "partial" : "full";
}


 

 
function PSOutfitPrepareBundle(node, bundle, family, mode="normal") {
	const flags = PSOutfitScope(node,mode);
	const locks = !!(node && node.outfitLocks);
	const selGroups = Array.isArray(node && node.outfitGroups) ? node.outfitGroups : null;
	const out = [];
	for (const b of bundle) {
		const cls = PSOutfitClassOf(b, family);
		if (!PSOutfitClassAllowed(cls, flags)) continue;
		
		
		if (selGroups && cls === "items" && !selGroups.includes(b.Group)) continue;
		const nb = PSDeepClone(b);
		if (nb.Property && typeof nb.Property === "object") {
			if (!locks) {
				
				delete nb.Property.Lock;
				delete nb.Property.LockedBy;
				delete nb.Property.LockMemberNumber;
			} else if (nb.Property.Lock || nb.Property.LockedBy) {
				
				nb.Property.LockMemberNumber = (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number") ? Player.MemberNumber : null;
			}
		}
		out.push(nb);
	}
	return out;
}


function PSWearRef(ref) {
	if (!ref || typeof ref!=="object" || Array.isArray(ref)) return null;
	const {group,name,craft="",by=0}=ref;
	if (typeof group!=="string" || !/^Item\w{1,63}$/.test(group) ||
		typeof name!=="string" || !name.trim() || name.length>128 ||
		typeof craft!=="string" || craft.length>128 || !Number.isSafeInteger(by) || by<0) return null;
	return {group,name,...(craft?{craft,...(by?{by}:{})}:{})};
}
function PSWearRefs(n) {
	const list=n?.outfitPicks ?? (n?.outfitItem?[n.outfitItem]:[]);
	if (!Array.isArray(list) || list.length>64) return [];
	const refs=list.map(PSWearRef);
	if (refs.some(r=>!r) || new Set(refs.map(r=>r.group)).size!==refs.length) return [];
	return refs;
}
function PSOutfitSelection(n) {
	const refs=PSWearRefs(n);
	return {...(n?.outfitOnly===true?{outfitOnly:true}:{}),...(refs.length>1?{outfitPicks:refs}:refs.length?{outfitItem:refs[0]}:{})};
}
function PSWearModeLabel(n) {
	return PST(n.outfitItemsMode==="override"?"outfitSelectedOverride":"outfitItemsModeAdd");
}
function PSWearLabel(n) {
	const refs=PSWearRefs(n);
	return refs.length?refs.map(PSWearTitle).join(" → "):PSIO("选择部位与道具","Select slots and items");
}
function PSWearTitle(r) {
	let title=r.name;
	try { title=AssetGet(Player.AssetFamily,r.group,r.name)?.Description || title; } catch {}
	return PSActGroupLabel(r.group)+" · "+(r.craft?"Craft · "+r.craft+" ("+title+")":title);
}
function PSWearAuthor(craft) {
	if (craft && Player.Crafting?.includes(craft)) return Player.MemberNumber;
	return craft?.MemberNumber || 0;
}
function PSWearMatches(r,it) {
	return !!r && it?.Asset?.Group?.Name===r.group && it.Asset.Name===r.name &&
		(r.craft ? it.Craft?.Name===r.craft && (!r.by || r.by===PSWearAuthor(it.Craft)) : !it.Craft);
}
function PSWearGroup(C,group) {
	const g=AssetGroupGet(C.AssetFamily,group);
	return g?.IsItem() && g.Zone?.length ? g : null;
}

function PSWearRows(C,group) {
	if (!C || typeof DialogInventoryBuild!=="function" || typeof DialogMenuMapping==="undefined") return [];
	const g=PSWearGroup(C,group);
	if (!g || DialogMenuMode==="permissions") return [];
	const saved=DialogInventory, offset=DialogInventoryOffset;
	try {
		DialogInventoryBuild(C,g,false,false,false);
		const current=InventoryGet(C,group);
		return DialogInventory.filter(it=>it.Asset?.Wear && it.Asset.Group.Name===group && !it.Asset.IsCharacter && !it.Craft?.Disabled)
			.map(it=>({group,name:it.Asset.Name,title:it.Asset.Description || it.Asset.Name,asset:it.Asset,
				craft:it.Craft?.Name || "",by:PSWearAuthor(it.Craft),worn:!!it.Worn,normal:!it.Craft,
				status:it.Worn ? "" : DialogMenuMapping.items.GetClickStatus(C,it,current),item:it}));
	} finally {
		DialogInventory=saved;
		DialogInventoryOffset=offset;
	}
}
function PSWearTarget(n,A) {
	const id=A.targetNum;
	if (n.outfitTarget==="self" || !id || id===Player.MemberNumber) return Player;
	return ChatRoomCharacter.find(c=>c.MemberNumber===id);
}
let PSWearActive=null;
function PSWearRelease(job) {
	if (!job || job!==PSWearActive) return;
	PSWearActive=null;
	if (job.temp) { try { job.temp.commit(job.group); } catch(e) { PSErr(e); } }
	if (job.confirm && PSUI.confirmOkCb===job.confirm) {PSUI.confirmCancelCb=null; PSUIConfirmClose();}
}

function PSReceivedOutfit(A,n) {
	const policy=PSSettings().receiveOutfit;
	if (policy==="reject") return null;
	const scope=n.outfitOnly?"items":n.outfitSafety;
	const limited=policy==="clothes" || policy==="items";
	if (limited && (scope==="items" || scope==="clothes") && policy!==scope) return null;
	const ask=n.outfitSafety!=="temp" && (policy==="manual" || (policy==="semi" && PSRelationDecision(A.outfitSource ?? A.ownerNum)!=="ok"));
	return {...n,receiveScope:limited?policy:n.outfitSafety,receiveAsk:ask};
}

function PSWearWouldRemoveOther(C,current,asset) {
	const list=current?.Asset?.RemoveItemOnRemove;
	if (!list?.length) return false;
	const diff=typeof AssetGetRemoveOnItemRemoveDiff==="function"
		? AssetGetRemoveOnItemRemoveDiff(list,asset.RemoveItemOnRemove || []) : list;
	return diff.some(rule=>{
		const other=InventoryGet(C,rule.Group);
		return other && other!==current && (!rule.Name || rule.Name===other.Asset.Name) &&
			(!rule.TypeRecord || typeof CommonObjectIsSubset!=="function" || CommonObjectIsSubset(rule.TypeRecord,other.Property?.TypeRecord || {}));
	});
}
function PSWearStart(A,n,done) {
	if (A.outfitSource!=null) {
		n=PSReceivedOutfit(A,n);
		if (!n) return done();
		if (!n.receiveAsk && !n.outfitOnly) {
			try { PSSendOutfit(n,A,true); } catch(e) {PSErr(e);}
			return done();
		}
	}
	let refs=n.outfitOnly?PSWearRefs(n):[];
	if (refs.length && n.outfitItemsMode!=="override") {
		const target=PSWearTarget(n,A);
		if (target) refs=refs.filter(r=>!InventoryGet(target,r.group));
		if (!refs.length) return done();
		n={...n,outfitPicks:refs};
	}
	let index=0;
	
	function next() {
		PSWearOne(A,n,refs[index],index>0,approved=>{
			if (!approved || ++index>=refs.length) done();
			else PSExtraTimer(A,next,150);
		});
	}
	next();
}
function PSWearOne(A,n,ref,approved,done) {
	const ask=n.receiveAsk ?? (n.outfitSafety==="ask");
	const job={A,C:null,group:ref?.group,finished:false};
	const live=()=>PSRuns.get(A.runKey)===A;
	const finish=(reason)=>{
		if (job.finished) return;
		job.finished=true;
		PSWearRelease(job);
		if (reason) PSToast(reason);
		if (live()) done(approved || !ask);
	};
	const busy=PSIO("角色菜单正在使用，已跳过道具","Character menu busy, item skipped");
	const unavailable=PSIO("该部位没有可用的指定道具或 Craft","Selected item or craft unavailable in this slot");
	const blocked=PSIO("原版互动权限或当前状态不允许使用该道具","Item interaction unavailable");
	const guard=fn=>()=>{
		if (!live()) return;
		try { fn(); } catch(e) { PSErr("PSWearStart",e);finish(blocked); }
	};
	const later=(fn,ms=100)=>PSExtraTimer(A,guard(fn),ms);
	function applyItem() {
		const C=job.C;
		if (PSWearActive!==job || !PSCanSend() || CurrentScreen!=="ChatRoom" || PSWearTarget(n,A)!==C ||
			ChatRoomOwnerPresenceRule("BlockAccessSelf",C) || ChatRoomOwnerPresenceRule("BlockAccessOther",C)) return finish(blocked);
		if (C!==Player && (!job.allowed || !ServerChatRoomGetAllowItem(Player,C))) return finish(blocked);
		
		const current=InventoryGet(C,ref.group);
		if (current && (n.outfitItemsMode!=="override" || PSWearMatches(ref,current))) return finish();
		
		const denied=InventoryGroupIsAvailable(C,ref.group,false);
		if (denied) return finish(denied);
		if (StruggleMinigameIsRunning()) return finish(busy);
		const row=PSWearRows(C,ref.group).find(r=>PSWearMatches(ref,r.item));
		if (!row || row.worn || row.status) return finish(!row?unavailable:row.status);
		if (PSWearWouldRemoveOther(C,current,row.item.Asset)) return finish(PSIO(
			"替换会连带移除其他部位的物品，已跳过该件","Skipped: replacing this item would remove another slot’s item"));
		if (n.outfitSafety==="temp") {
			job.temp=PSOutfitTemporary(A,C);
			if (!job.temp || job.temp.bound.has(ref.group)) return finish(PST("outfitNoBind"));
		}
		
		const worn=InventoryWear(C,ref.name,ref.group,null,null,Player.MemberNumber,row.item.Craft || null);
		if (!worn) return finish(unavailable);
		ChatRoomCharacterItemUpdate(C,ref.group);
		finish();
	}
	function awaitPermission() {
		if (job.allowed===false || Date.now()>job.deadline || PSWearTarget(n,A)!==job.C) return finish(blocked);
		if (job.allowed) applyItem();
		else later(awaitPermission);
	}
	function equip() {
		const C=job.C;
		if (C===Player) return applyItem();
		if (!PSCanSend() || !ServerChatRoomGetAllowItem(Player,C)) return finish(blocked);
		job.deadline=Date.now()+6000;
		ServerSend("ChatRoomAllowItem",{MemberNumber:C.MemberNumber});
		later(awaitPermission);
	}
	const waitUntil=Date.now()+60000;
	function start() {
		if (n.outfitOnly && (!ref || n.outfitSafety==="clothes")) return finish(unavailable);
		if (PSWearActive) return Date.now()<waitUntil ? later(start,200) : finish(busy);
		job.C=PSWearTarget(n,A);
		if (!job.C) return finish(PST("outfitTargetGone"));
		if (job.C!==Player && (ask || n.outfitSafety==="ask" || n.outfitSafety==="temp")) return finish(blocked);
		PSWearActive=job;
		if (!approved && ask && job.C===Player) {
			if (PSUI.confirmOkCb) return finish(busy);
			job.confirm=guard(()=>{
				approved=true;
				if (n.outfitOnly) equip();
				else {
					if (job.C===Player && PSCanSend()) PSSendOutfit(n,A,true);
					finish();
				}
			});
			if (!PSUIConfirmOpen({title:PST("outfitAskTitle"),message:n.outfitOnly?PSWearModeLabel(n)+"\n"+PSWearLabel(n):PST("outfitAskBody"),confirmLabel:PST("outfitAskOk"),
				onConfirm:job.confirm,onCancel:()=>finish()})) return finish(blocked);
			
			const pending=()=>{if (PSUI.confirmOkCb===job.confirm) later(pending,250);};
			pending();
		} else equip();
	}
	guard(start)();
}

function PSSendOutfit(node, run=PSRunContext(), approved=false) {
	if (node?.outfitOnly) return false; 
	const code = PSNormalizeCode(node && node.text);
	if (!code) return false;
	if (!PSCanSend()) return false;
	const bundle = PSDecodeOutfitCode(code);
	if (!bundle) { PSToast(PST("outfitBad")); return false; }
	const C=node.outfitTarget==="self" || !run?.targetNum ? Player : PSCharObjectOf(run.targetNum);
	if (!C) return false;
	
	if (typeof Player === "undefined" || !Player || C !== Player) {
		if (typeof C.MemberNumber === "number" && !PSTargetInRoom(C.MemberNumber)) {
			PSToast(PST("outfitTargetGone"));
			return false;
		}
	}
	const family = (typeof C.AssetFamily === "string" && C.AssetFamily) ? C.AssetFamily : "Female3DCG";
	const safety=PSOutfitMode(run?.itemScript?{kind:"item"}:PSFindScript(run?.scriptId),node.outfitSafety);
	if (safety==="ask" && (!approved || C!==Player)) return false;
	const temp=safety==="temp"?PSOutfitTemporary(run,C):null;
	if (safety==="temp" && !temp) { PSToast(PST("outfitNoBind"));return false; }
	const scope=node.receiveScope || safety;
	const flags=PSOutfitScope(node,scope);
	if (node.receiveScope && safety==="normal") {
		const original=PSOutfitScope(node,"normal");
		flags.outfitClothes=flags.outfitClothes && original.outfitClothes;
		flags.outfitItems=flags.outfitItems && original.outfitItems;
		flags.outfitBody=flags.outfitCos=false;
	}
	const allowGroup=g=>!temp?.bound.has(g) && PSOutfitClassAllowed(PSOutfitClassOf({Group:g},family),flags);
	const applyBundle=PSOutfitPrepareBundle(node,bundle,family,scope).filter(b=>allowGroup(b.Group));
	const selGroups=flags.outfitItems && Array.isArray(node.outfitGroups)?node.outfitGroups.filter(allowGroup):null;
	const itemsMode=flags.outfitItems && node.outfitItemsMode==="override"?"override":"add";
	if (!applyBundle.length && !(itemsMode==="override" && selGroups?.length)) { PSToast(PST("outfitNone"));return false; }
	const noneSkipped=bundle.filter(b=>b && PSOutfitClassOf(b,family)==="none");
	const doApply = () => {
		let r;
		try { r=PSApplyOutfit(C,applyBundle,{itemsMode,selGroups,allowGroup:safety==="normal" && !node.receiveScope?null:allowGroup}); }
		finally { temp?.commit(); }
		if (r === "fail") {
			if (PSLastOutfitBlocked.length) {
				const list = PSLastOutfitBlocked.slice(0, 6).join("、") + (PSLastOutfitBlocked.length > 6 ? "…" : "");
				PSToast(PST("outfitBlockedList", list));
			} else {
				PSToast(PST("outfitBlocked"));
			}
			return false;
		}
		if (r === "partial") {
			const list = PSLastOutfitBlocked.slice(0, 6).join("、") + (PSLastOutfitBlocked.length > 6 ? "…" : "");
			PSToast(PST("outfitPartial", list));
			return true;
		}
		if (noneSkipped.length > 0) {
			const list = noneSkipped.slice(0, 6).map((b) => b.Group + "/" + b.Name).join("、") + (noneSkipped.length > 6 ? "…" : "");
			PSToast(PST("outfitAppliedSkip", PSCharDisplayName(C) || "", noneSkipped.length, list));
		} else if (PSLastOutfitCleared.length > 0) {
			PSToast(PST("outfitAppliedClear", PSCharDisplayName(C) || "", PSLastOutfitCleared.length));
		} else {
			PSToast(PST("outfitApplied", PSCharDisplayName(C) || ""));
		}
		return true;
	};
	return doApply();
}

 
function PSSendNode(node) {
	if (!PSCanSend()) return "offline";
	const fn = PSSendByType[node.type];
	if (!fn) return "blocked";
	const curRun = PSRunContext();
	
	if (curRun && (curRun.itemScript || curRun.outfitSource!=null) && (node.type === "chat" || node.type === "leave")) {
		PSLog("道具剧本禁止 " + node.type + " 节点，已跳过");
		return "blocked";
	}
	const triggerNum = curRun ? curRun.triggerNum : null;
	const targetNum = curRun ? curRun.targetNum : null;
	const text = PSApplyTokens(node.text, triggerNum, targetNum, node.timeRules);
	
	const arg = (node.type === "leave" || node.type === "outfit" || node.type === "judge") ? node : text;
	try { return fn(arg) ? "sent" : "blocked"; }
	catch (e) { PSErr("PSSendNode", e); return "blocked"; }
}


 
function PSPlayableNode(n) {
	return n.enabled !== false && (["leave","judge","call","var"].includes(n.type) || (n.type==="outfit" && n.outfitOnly===true) || !!PSNormalizeText(n.text));
}


function PSLegacyRunNodes(sc, start, entryId) {
	const nodes = sc.nodes, run = {nodes, branchNodes:PSBranchNodeSet(nodes)};
	const starts = new Set((sc.entries || []).map(e=>e.startNodeId));
	const from = entryId ? nodes.findIndex(n=>n.id===start) : 0;
	if (from < 0) return [];
	const out = [];
	for (let i=from; i<nodes.length; i++) {
		const n = nodes[i];
		if (entryId && i>from && starts.has(n.id)) break;
		if (n.type==="judge" || n.nextId) out.push(n);
		else out.push({...n, nextId:PSNodeNext(run,n)?.id || null});
	}
	return out;
}


function PSGraphPlan(sc, opts) {
	const entries = PSEntriesOf(sc);
	const en = opts.entryId ? entries.find(e => e.id === opts.entryId) : entries[0];
	if (!en || en.enabled===false) return null;
	const legacy = sc.graphVersion !== 1;
	const start = legacy ? en.startNodeId || sc.nodes[0]?.id : en.startNodeId;
	if (!start) return null;
	const nodes = legacy ? PSLegacyRunNodes(sc,start,en.id) : sc.nodes;
	const byId = new Map(nodes.map(n => [n.id,n]));
	const resolved = new Map(), forks = new Map();
	function uniqueTarget(ids) {
		const targets = new Set(ids.map(resolve).filter(Boolean));
		return targets.size===1 ? targets.values().next().value : null;
	}
	function resolve(id) {
		const n = byId.get(id);
		if (!n) return null;
		if (PSPlayableNode(n)) return id;
		if (resolved.has(id)) return resolved.get(id);
		resolved.set(id,null); 
		let nextId;
		if (n.type==="judge") {
			
			nextId = uniqueTarget(PSJudgePorts(n).map(p=>p.id));
		} else if (n.type==="call" && n.callMode==="wait" && !n.nextId) {
			nextId = n.callFallbackId ? resolve(n.callFallbackId) : uniqueTarget((n.callBranches || []).map(b=>b.nextId));
		} else nextId = resolve(n.nextId);
		const extraIds = [...new Set((n.extraIds || []).map(resolve).filter(x=>x && x!==nextId))];
		if (extraIds.length) {
			forks.set(id,{id,nextId,extraIds});
			nextId = id;
		}
		resolved.set(id,nextId);
		return nextId;
	}
	const root = resolve(start);
	if (!root) return null;
	const reachable = new Map(), routes = new Map(), pending = [root];
	while (pending.length) {
		const id = pending.pop();
		if (reachable.has(id) || routes.has(id)) continue;
		if (forks.has(id)) {
			const fork = forks.get(id);
			routes.set(id,fork);
			if (fork.nextId) pending.push(fork.nextId);
			pending.push(...fork.extraIds);
			continue;
		}
		const n = PSDeepClone(byId.get(id));
		PSGraphMapLinks(n, key => {
			const target = resolve(key);
			return target===id ? null : target;
		});
		n.varTargetNode = byId.get(id).varTargetNode;
		if (n.type === "judge" && !PSJudgePorts(n).some(p => p.kind === "yes")) n.yesId = n.noId = null;
		reachable.set(id,n);
		for (const p of PSGraphPorts(n)) if (p.id) pending.push(p.id);
		for (const extra of n.extraIds) pending.push(extra);
	}
	const firstId = opts.firstId ? resolve(opts.firstId) : root;
	if (!reachable.has(firstId) && !routes.has(firstId)) return null;
	return { firstId, routes, nodes: nodes.filter(n => reachable.has(n.id)).map(n => reachable.get(n.id)) };
}

function PSFire(scriptId, opts) {
	opts = opts || {};
	const s = PSFindScript(scriptId);
	if (!s) return { ok: false, why: "noscript" };
	if (s.enabled === false && !opts.manual) return { ok: false, why: "disabled" };
	if (!PSEntryEnabled(s,opts.entryId)) {
		if (opts.manual && !opts.callChain) PSToast(PSIO("该入口已停用或不存在。","This entry is disabled or missing."));
		return {ok:false,why:"entryDisabled"};
	}
	if (!opts.entryId && s.entries?.length) opts={...opts, entryId:s.entries[0].id, firstId:opts.firstId || s.entries[0].startNodeId || null};
	const needsPlan = s.graphVersion === 1 || s.nodes.some(n=>n.enabled===false) || s.entries?.some(e=>e.enabled===false);
	const plan = needsPlan ? PSGraphPlan(s,opts) : null;
	if (needsPlan && !plan) {
		if (opts.manual) PSToast(PST("graphNoStart"));
		return { ok:false, why:"empty" };
	}
	if (plan) opts = { ...opts, firstId:plan.firstId };
	const enabledNodes = plan ? plan.nodes : s.nodes.filter(PSPlayableNode);
	if (!enabledNodes.length) { PSToast(PST("toastEmptyNodes", s.name)); return { ok: false, why: "empty" }; }
	if (!PSCanSend()) { PSToast(PST("toastNeedRoom")); return { ok: false, why: "noroom" }; }

	let triggerNum = opts.senderNum;
	if (triggerNum === undefined) {
		triggerNum = (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number") ? Player.MemberNumber : null;
	}
	let targetNum = opts.targetNum;
	if (targetNum === undefined) targetNum = triggerNum;   

	
	
	const isRemoveEvent = !!(opts.event && opts.event.kind === "remove");
	const isWearEvent = !!(opts.event && opts.event.kind === "wear");
	const isSCA=opts.event?.kind==="sca_event";
	if (!opts.manual && isSCA && (!PSSCAEligible(s,opts.event.data) ||
		!PSSCAEntries(s,opts.event.data.uuid).some(e=>(e.id || "")===(opts.entryId || "")))) return {ok:false,why:"noitem"};
	if (!opts.manual && !isSCA && (s.kind==="item" || s.pkgId) && !isRemoveEvent && !isWearEvent &&
		!["interact","duration"].includes(opts.event?.kind) && !PSLocalItemEligible(s)) return {ok:false,why:"noitem"};
	if (!opts.manual && !s.pkgId && s.kind === "item" && !s.itemNoItem && s.itemBind &&
		opts.event && opts.event.kind === "interact" && !PSCharCarriesBind(Player, s.itemBind)) {
		return { ok:false, why:"noitem" };
	}
	if (!opts.manual && !s.pkgId && s.kind === "item" && s.itemNoItem && s.itemBind) {
		if (!opts.event || opts.event.kind !== "interact") return { ok:false, why:"notinteract" };
		const b = s.itemBind;
		if (!PSCharCarriesBind(Player, b)) return { ok:false, why:"noitem" };
		if (targetNum !== Player.MemberNumber && !opts.relayLocal && !PSFallbackTargets.has(targetNum)) {
			PSNoItemPushTo(targetNum, { items:[{ group:b.group, assetName:b.asset, craft:b.craft, by:b.by }] }, s.id, opts);
			return { ok:false, why:"delegated" };
		}
	}
	if (s.pkgId) {
		const rec = PSPkgFind(s.pkgId);
		if (rec && rec.state === "paused" && !isRemoveEvent && !isWearEvent) return { ok: false, why: "paused" };
		if (rec && rec.noItem) rec.lastSeenAt = PSNow();   
		if (rec && !opts.manual) {
			const me = (typeof Player !== "undefined" && Player) ? Player : null;
			if (rec.noItem) {
				const k = (opts.event && opts.event.kind) ? String(opts.event.kind) : "";
				if (k && k !== "interact") return { ok: false, why: "notinteract" };
				
				const nums = [];
				const d = (opts.event && opts.event.data) ? opts.event.data : {};
				for (const v of [d.from, d.other, d.target, me && me.MemberNumber]) { const n = Number(v); if (Number.isInteger(n) && n > 0 && nums.indexOf(n) < 0) nums.push(n); }
				const chars = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
				let held = false;
				let holderNum = 0;
				for (const n of nums) {
					const C = chars.find((x) => x && Number(x.MemberNumber) === n);
					if (C && PSCharCarriesPkg(C, rec)) { held = true; holderNum = n; break; }
				}
				if (!held) return { ok: false, why: "noitem" };
				
				if (holderNum && holderNum !== Number(rec.owner)) {
					const targetNum2 = Number(d.other || opts.targetNum);
					const selfNum = (typeof Player !== "undefined" && Player) ? Number(Player.MemberNumber) : 0;
					if (Number.isInteger(targetNum2) && targetNum2 > 0 && targetNum2 !== holderNum && targetNum2 !== selfNum && !opts.relayLocal && !PSFallbackTargets.has(targetNum2)) {
						PSNoItemPushTo(targetNum2, rec, s.id, opts);
						return { ok: false, why: "delegated" };
					}
				}
			} else if (!isRemoveEvent && !isWearEvent && !PSCharCarriesPkg(me, rec)) {
				return { ok: false, why: "noitem" };
			}
		}
	}

	const entryId = (typeof opts.entryId === "string") ? opts.entryId : "";
	const runKey = entryId ? (s.id + "::" + entryId) : s.id;
	const cdKey=s.sharedCooldown?s.id:(isWearEvent || isRemoveEvent)?JSON.stringify([s.id,entryId,opts.event.kind]):runKey;
	const track=!opts.manual && !opts.bypassCooldown && !opts.queued;
	if (track && s.cooldown>0 && PSLastFire[cdKey]!=null) {
		const wait=PSLastFire[cdKey]+s.cooldown*1000-PSNow();
		if (wait>0) return {ok:false,why:"cooldown"};
	}
	const sameRun = PSRuns.get(runKey);
	if (sameRun) {
		const mode = opts.manual ? "restart" : (opts.onRetrigger || s.onRetrigger);
		if (mode === "ignore") { PSToast(PST("toastBusy")); return { ok: false, why: "busy" }; }
		if (mode === "queue") {
			if (PSQueue.filter(q=>q.id===s.id && q.entryId===entryId).length >= PS_QUEUE_CAP) { PSToast(PST("toastQueueFull")); return { ok: false, why: "queuefull" }; }
			PSQueue.push({id:s.id,entryId,triggerNum,targetNum,event:opts.event,people:PSPeople(s,triggerNum,targetNum,opts)});
			if (track) PSLastFire[cdKey]=PSNow();
			if (!opts.manual) PSCounterRecordScript(s.id);
			PSToast(PST("toastQueued", s.name, PSQueue.length));
			PSLog("已排队：", s.name, "（第", PSQueue.length, "位）");
			PSUIRenderStatus();
			return { ok: true, queued: true };
		}
		PSAbortRun(sameRun, true, "restart"); 
	}

	if (track) PSLastFire[cdKey]=PSNow();
	if (!opts.manual && !opts.queued) PSCounterRecordScript(s.id);
	opts.entryId = entryId;
	
	if (entryId && !plan) {
		const enList = PSEntriesOf(s);
		const starts = enList.map((e) => s.nodes.findIndex((n) => n.id === e.startNodeId)).filter((i) => i >= 0).sort((a, b) => a - b);
		const meEn = enList.find((e) => e.id === entryId);
		const si = s.nodes.findIndex((n) => n.id === (opts.firstId || (meEn && meEn.startNodeId)));
		if (si >= 0) {
			const ni = starts.find((i) => i > si);
			opts.rangeIds = s.nodes.slice(si, (ni === undefined) ? s.nodes.length : ni).map((n) => n.id);
		}
	}
	const run = PSRun(s, enabledNodes, triggerNum, targetNum, opts, plan);
	return { ok: true, run: run };
}

function PSRun(s, nodes, triggerNum, targetNum, opts, plan) {
	opts = opts || {};
	const A = {
		runId: "r" + (++PSRunSeq),
		scriptId: s.id,
		name: s.name,
		silent: !!opts.silent,
		persistent: !!opts.persistent,
		nodes: nodes.map((n) => ({
			id: n.id, type: n.type,
			text: (n.type === "outfit" ? PSNormalizeCode(n.text) : PSNormalizeText(n.text)),
			...PSOutfitSelection(n),
			delay: n.delay, force: !!n.force,
			outfitTarget: n.outfitTarget === "self" ? "self" : "target",
			outfitClothes: n.outfitClothes !== false,
			outfitBody: n.outfitBody !== false,
			outfitItems: n.outfitItems !== false,
			outfitCos: n.outfitCos !== false,
			outfitLocks: !!n.outfitLocks,
			outfitItemsMode: n.outfitItemsMode === "override" ? "override" : "add",
			outfitSafety: PSOutfitMode(s,n.outfitSafety),
			varOp: n.varOp || "set",
			varScope: n.varScope || "script",
			varName: String(n.varName || ""),
			varValue: Number(n.varValue) || 0,
			varCalcOp: ["+","-","*","/"].includes(n.varCalcOp) ? n.varCalcOp : "+",
			varCalcRightKind: n.varCalcRightKind === "var" ? "var" : (n.varCalcRightKind === "random" ? "random" : "value"),
			varCalcRightVar: String(n.varCalcRightVar || "").slice(0, 32),
			varCalcRightValue: Number(n.varCalcRightValue) || 0,
			varCalcMinKind: n.varCalcMinKind === "var" ? "var" : "value",
			varCalcMinValue: Number(n.varCalcMinValue) || 0,
			varCalcMinVar: String(n.varCalcMinVar || "").slice(0, 32),
			varCalcMaxKind: n.varCalcMaxKind === "var" ? "var" : "value",
			varCalcMaxValue: PSRangeMax(n.varCalcMaxValue),
			varCalcMaxVar: String(n.varCalcMaxVar || "").slice(0, 32),
			varTargetNode: n.varTargetNode || null,
			...PSVarExtraFields(n),
			varLeft: String(n.varLeft || ""),
			varLeft2: String(n.varLeft2 || ""),
			varRightKind: n.varRightKind === "var" ? "var" : "value",
			varRightVar: String(n.varRightVar || ""),
			varRightValue: Number(n.varRightValue) || 0,
			varGtId: n.varGtId || null,
			varLtId: n.varLtId || null,
			varEqId: n.varEqId || null,
			lotteryVar: String(n.lotteryVar || ""),
			extraIds: Array.isArray(n.extraIds) ? n.extraIds.slice() : [],
			callScriptId: (typeof n.callScriptId === "string" && n.callScriptId) ? n.callScriptId : null,
			callScriptName: String(n.callScriptName || ""),
			handshake:PSHandshake(n.handshake),
			callEnv: n.callEnv === "caller" ? "caller" : "self",
			callMode: (n.callMode === "wait" || n.callMode === "tail") ? n.callMode : "parallel",
			callArgs: typeof n.callArgs === "string" ? n.callArgs : "",
			callBranches: Array.isArray(n.callBranches) ? n.callBranches.map((b) => ({ exitId: b.exitId, nextId: b.nextId || null })) : [],
			callFallbackId: (typeof n.callFallbackId === "string" && n.callFallbackId) ? n.callFallbackId : null,
			outfitGroups: Array.isArray(n.outfitGroups) ? n.outfitGroups.slice() : null,
			timeRules: Array.isArray(n.timeRules) ? n.timeRules.slice() : [],
			nextId: (typeof n.nextId === "string" && n.nextId) ? n.nextId : null,
			yesId: (typeof n.yesId === "string" && n.yesId) ? n.yesId : null,
			noId: (typeof n.noId === "string" && n.noId) ? n.noId : null,
			judgeType: PSNormalizeJudgeType(n.judgeType),
			coinYesIs: n.coinYesIs === "tails" ? "tails" : "heads",
			diceExpr: PSValidDiceExpr(n.diceExpr) ? String(n.diceExpr) : "1d6",
			diceRule: n.diceRule === "lte" ? "lte" : "gte",
			diceThreshold: Number(n.diceThreshold) || 4,
			showResult: n.showResult !== false,
			stop: !!n.stop,
			judgeLineType: ["chat", "rp", "narr", "action"].includes(n.judgeLineType) ? n.judgeLineType : "chat",
			diceBranches: Array.isArray(n.diceBranches) ? n.diceBranches.slice() : [],
			playerIds: Array.isArray(n.playerIds) ? n.playerIds.slice() : [],
			playerBranches: Array.isArray(n.playerBranches) ? n.playerBranches.map((b) => ({ id: b.id, ids: (Array.isArray(b.ids) ? b.ids.slice() : []), nodeId: b.nodeId })) : [],
			relationBranches: Array.isArray(n.relationBranches) ? n.relationBranches.map((b) => ({ id: b.id, rel: b.rel, nodeId: b.nodeId })) : [],
			roomBranches: Array.isArray(n.roomBranches) ? n.roomBranches.map((b) => ({ id: b.id, from: b.from, to: b.to, nodeId: b.nodeId })) : [],
			countMode: n.countMode === "interact" ? "interact" : (n.countMode === "orgasm" ? "orgasm" : (n.countMode === "node" ? "node" : "script")),
			countScriptId: (typeof n.countScriptId === "string" && n.countScriptId) ? n.countScriptId : null,
			countInteractActions: Array.isArray(n.countInteractActions) ? n.countInteractActions.slice() : [],
			countValue: Math.max(0, Number(n.countValue) || 0),
			countAutoReset: n.countAutoReset === true,
			countResetSecs: Math.max(1, Number(n.countResetSecs) || 86400),
			countNextResetAt: (typeof n.countNextResetAt === "number") ? n.countNextResetAt : null,
			countOrgasmBaseline: (typeof n.countOrgasmBaseline === "number") ? n.countOrgasmBaseline : null,
			countBranches: Array.isArray(n.countBranches) ? n.countBranches.slice() : [],
			lotteryBalls: Array.isArray(n.lotteryBalls) ? n.lotteryBalls.slice() : [],
			lotteryEmptyId: (typeof n.lotteryEmptyId === "string" && n.lotteryEmptyId) ? n.lotteryEmptyId : null,
			lotteryDrawn: n.lotteryDrawn && typeof n.lotteryDrawn === "object" ? Object.assign({}, n.lotteryDrawn) : {},
			lotteryAutoReset: n.lotteryAutoReset === true,
			lotteryResetSecs: Math.max(1, Number(n.lotteryResetSecs) || 86400),
			lotteryNextResetAt: (typeof n.lotteryNextResetAt === "number") ? n.lotteryNextResetAt : null,
			elseId: (typeof n.elseId === "string" && n.elseId) ? n.elseId : null,
		})),
		idx: -1,
		timer: null,
		nextAt: PSNow(),
		startedAt: PSNow(),
		triggerNum: (triggerNum === undefined ? null : triggerNum),
		targetNum: (targetNum === undefined ? null : targetNum),
		lastJudge: null,        
		steps: 0,               
		explicitGraph: !!plan || s.graphVersion === 1,
		routes: plan?.routes,
		branchNodes: PSBranchNodeSet(nodes),   
	};
	
	A.itemScript = s.kind === "item";
	A.pkgPauseImmune = !!(opts.event && (opts.event.kind === "remove" || opts.event.kind === "wear"));
	A.vars = (opts.sharedVars && typeof opts.sharedVars === "object") ? opts.sharedVars : ((opts.vars && typeof opts.vars === "object") ? Object.assign({}, opts.vars) : {});
	A.folderOverride = (opts.folderOverride && typeof opts.folderOverride === "object") ? opts.folderOverride : null;
	A.runKey = opts.entryId ? (s.id + "::" + opts.entryId) : s.id;
	A.entryId = opts.entryId || "";
	A.firstId = opts.firstId && PSRunTarget(A,opts.firstId) ? opts.firstId : null;
	A.rangeIds = Array.isArray(opts.rangeIds) ? opts.rangeIds.slice() : null;
	A.callChain = Array.isArray(opts.callChain) ? opts.callChain.slice(0, 8) : [];
	A.done = false;
	A.exitId = null;
	A.pendingId = null;
	
	A.args = (opts.args && typeof opts.args === "object") ? opts.args : ((opts.event && opts.event.kind === "call" && opts.event.data && typeof opts.event.data === "object") ? opts.event.data : null);
	A.event = (opts.event && typeof opts.event === "object")
		? { kind: String(opts.event.kind || ""), data: (opts.event.data && typeof opts.event.data === "object") ? opts.event.data : {} }
		: null;
	A.pkgId = (typeof s.pkgId === "string" && s.pkgId) ? s.pkgId : null;
	if (A.pkgId) { const rec = PSPkgFind(A.pkgId); A.ownerNum = rec ? rec.owner : null; }
	
	A.people=PSPeople(s,triggerNum,targetNum,opts);
	A.outfitSource=opts.outfitSource ?? (A.pkgId ? A.ownerNum || 0 : null);
	PSRuns.set(A.runKey, A);
	if (!PSActive) PSActive = A;
	PSLog("演出开始：", s.name, "共", A.nodes.length, "句（并行 " + PSRuns.size + " 路）");
	if (!A.silent) PSToast(PST("toastStarted", s.name, A.nodes.length));
	PSAdvanceRun(A);
	return A;
}

function PSRunTarget(A,id) {
	return id ? A.routes?.get(id) || A.nodes.find(n=>n.id===id) || null : null;
}


 
function PSNodeNext(A, cur) {
	if (cur.type === "judge") {
		const j = A.lastJudge || { yes: false };
		if ((cur.judgeType === "timewin" || cur.judgeType === "var") && !j.targetId) return null;
		return PSRunTarget(A,j.targetId || (j.yes ? cur.yesId : cur.noId));
	}
	if (cur.nextId) {
		const t = PSRunTarget(A,cur.nextId);
		if (t) return t;
	}
	if (A.explicitGraph) return null;
	
	if (cur.stop) return null;
	
	if (A.branchNodes && A.branchNodes.has(cur.id)) return null;
	const idx = A.nodes.indexOf(cur);
	return (idx >= 0 && idx < A.nodes.length - 1) ? A.nodes[idx + 1] : null;
}

 
function PSGateWaitMs(baseMs) {
	if (typeof globalThis !== "undefined" && globalThis.__PS_NO_GATE) return Math.max(0, Number(baseMs) || 0);
	const now = PSNow();
	const base = Math.max(0, Number(baseMs) || 0);
	const slot = Math.max(now + base, PSGateNextAt);
	PSGateNextAt = slot + PS_MIN_SEND_GAP;
	return slot - now;
}

 
function PSGateResidualMs() {
	if (typeof globalThis !== "undefined" && globalThis.__PS_NO_GATE) return 0;
	const gap = PS_MIN_SEND_GAP - (PSNow() - PSGateLastAt);
	return gap > 0 ? gap : 0;
}

 
function PSAdvanceRun(A) {
	if (!A) return;
	if (PSRuns.get(A.runKey) !== A) return;   
	const cur = A.idx >= 0 ? A.nodes[A.idx] : null;
	let next;
	if (A.pendingId) { next = PSRunTarget(A,A.pendingId); A.pendingId = null; }
	else next = cur ? PSNodeNext(A, cur) : (A.firstId ? PSRunTarget(A,A.firstId) : (A.explicitGraph ? null : A.nodes[0]));
	while (next && A.routes?.has(next.id)) {
		PSRunExtras(A,next);
		if (PSRuns.get(A.runKey)!==A) return;
		next = PSRunTarget(A,next.nextId);
		if (next===cur) next=null;
	}
	if (!next) { PSFinishRun(A); return; }
	
	A.steps = (A.steps || 0) + 1;
	if (A.steps > Math.max(200, A.nodes.length * 20)) {
		PSErr("判定连接疑似成环，已中止演出");
		PSAbortRun(A, false, "loop");
		return;
	}
	A.lastNodeId = next.id;
	PSItemResumeTrack(A, next.id);
	if (A.rangeIds && A.rangeIds.indexOf(next.id) < 0) { PSFinishRun(A); return; }
	
	if (next.type === "var") {
		A.idx = A.nodes.indexOf(next);
		const apply=()=>{
			A.timer=null;
			if (PSRuns.get(A.runKey)!==A) return;
			try { PSVarApply(A,next); } catch (e) { PSErr(e); }
			PSRunExtras(A,next);
			PSAdvanceRun(A);
		};
		const delay=Math.max(0,Number(next.delay)||0)*1000;
		A.nextAt=PSNow()+delay;
		if (delay) { A.timer=setTimeout(apply,delay); PSUIRenderStatus(); }
		else apply();
		return;
	}
	
	if (next.type === "call") {
		const call=()=>{
			A.timer=null;
			if (PSRuns.get(A.runKey)!==A) return;
			PSRunExtras(A,next);
			PSCallNode(A,next);
		};
		const cd=Math.max(0,Number(next.delay)||0)*1000;
		A.nextAt=PSNow()+cd;
		if (cd) A.timer=setTimeout(call,cd);
		else call();
		return;
	}

	A.idx = A.nodes.indexOf(next);
	const waitMs = PSGateWaitMs(Math.max(0, (Number(next.delay) || 0) * 1000));
	A.nextAt = PSNow() + waitMs;
	const fire = () => {
		A.timer = null;
		if (PSRuns.get(A.runKey) !== A) return;
		
		const residual = PSGateResidualMs();
		if (residual > 0) {
			A.nextAt = PSNow() + residual;
			A.timer = setTimeout(fire, residual);
			PSUIRenderStatus();
			return;
		}
		if (next.type==="outfit" && (A.outfitSource!=null || next.outfitOnly || next.outfitSafety==="ask")) {
			if (!PSCanSend()) { PSAbortRun(A,false,"noroom"); return; }
			PSWearStart(A,next,()=>{PSRunExtras(A,next); PSAdvanceRun(A);});
			return;
		}
		const prevRun = PSCurrentRun;
		PSCurrentRun = A;
		let r = "blocked";
		try { r = PSSendNode(next); } catch (e) { PSErr("PSSendNode", e); } finally { PSCurrentRun = prevRun; }
		if (A.itemScript) {
			try { const nx = PSNodeNext(A, next); if (nx) PSItemResumeTrack(A, nx.id); } catch (e) {   }
		}
		PSGateLastAt = PSNow();
		PSGateLog.push({ at: PSGateLastAt, runId: A.runId, scriptId: A.scriptId });
		PSRunExtras(A, next);
		if (PSGateLog.length > 400) PSGateLog.shift();
		if (r === "offline") { PSAbortRun(A, false, "noroom"); return; }
		
		PSAdvanceRun(A);
	};
	A.timer = setTimeout(fire, waitMs);
	PSUIRenderStatus();
}

 
function PSAdvance() {
	PSAdvanceRun(PSActive);
}

function PSFinishRun(A) {
	if (!A) return;
	if (A.extraPending) { A.mainFinished = true; return; }
	A.done = true;
	if (A.itemScript) PSItemResumeClear(A.scriptId);
	if (!A.exitId) A.exitId = A.lastNodeId || null;
	if (PSRuns.get(A.runKey) === A) PSRuns.delete(A.runKey);
	if (PSDurationWaiting) PSDurationRefresh();
	if (PSActive === A) {
		PSActive = null;
		const it = PSRuns.values().next();
		if (!it.done) PSActive = it.value;
	}
	if (!A.silent) {
		PSLog("演出结束：", A.name);
		PSToast(PST("toastFinished", A.name));
	}
	PSDrainEntry(A);
	PSUIRenderStatus();
}


function PSDrainEntry(A) {
	const next=PSQueue.find(x=>x.id===A.scriptId && x.entryId===A.entryId);
	if (!next) return;
	setTimeout(()=>{
		const i=PSQueue.indexOf(next);
		if (i<0 || PSRuns.has(A.runKey)) return;
		PSQueue.splice(i,1);
		const sc=PSFindScript(next.id);
		const entry=sc && PSEntriesOf(sc).find(e=>(e.id || "")===next.entryId);
		const r=entry && PSFire(next.id,{queued:true,entryId:next.entryId,firstId:entry.startNodeId,
			senderNum:next.triggerNum,targetNum:next.targetNum,event:next.event,people:next.people});
		if (!r?.ok) PSDrainEntry(A);
		PSUIRenderStatus();
	},300);
}

 
function PSFinish() {
	PSFinishRun(PSActive);
}

 

 
function PSInitVars(v) {
	const out = {};
	if (!v || typeof v !== "object") return out;
	let n = 0;
	for (const k of Object.keys(v)) {
		if (n >= 100) break;
		const name = String(k).slice(0, 32);
		if (!name) continue;
		const num = Number(v[k]);
		if (!isFinite(num)) continue;
		out[name] = num;
		n++;
	}
	return out;
}

function PSVarStore(scope, sc, A) {
	if (scope === "run") return A ? (A.vars || (A.vars = {})) : null;
	if (scope === "folder" && A && A.folderOverride) return A.folderOverride;   
	if (scope === "script") return sc ? (sc.vars || (sc.vars = {})) : null;
	if (scope === "folder") {
		
		if (sc && sc.kind === "item" && sc.pkgId) {
			if (!PSStore.state) return null;
			if (!PSStore.state.itemFolderVars || typeof PSStore.state.itemFolderVars !== "object") PSStore.state.itemFolderVars = {};
			return PSStore.state.itemFolderVars;
		}
		const f = (sc && sc.folderId) ? PSFolderById(sc.folderId) : null;
		return f ? (f.vars || (f.vars = {})) : null;
	}
	if (scope === "global") return PSStore.state ? (PSStore.state.vars || (PSStore.state.vars = {})) : null;
	return null;
}

 

function PSItemResumeStore() {
	if (!PSStore.state) return {};
	if (!PSStore.state.itemResume || typeof PSStore.state.itemResume !== "object" || Array.isArray(PSStore.state.itemResume)) PSStore.state.itemResume = {};
	return PSStore.state.itemResume;
}

function PSItemResumeTrack(A, nodeId) {
	if (!A || !A.itemScript || !A.pkgId || !A.scriptId || !nodeId) return;
	if (!PSEntryEnabled(PSFindScript(A.scriptId),A.entryId)) return;
	const map = PSItemResumeStore();
	map[A.scriptId] = { pkgId: A.pkgId, entryId: A.entryId || "", nextId: nodeId, vars: Object.assign({}, A.vars || {}), at: PSNow(),
		senderNum:A.triggerNum,targetNum:A.targetNum,people:A.people,
		...(A.event?.kind==="sca_event" ? {event:A.event,called:!!A.callChain?.length} : {}) };
	PSStore.requestSave();
}

function PSItemResumeClear(scriptId) {
	const map = PSItemResumeStore();
	if (!scriptId || !map[scriptId]) return;
	delete map[scriptId];
	PSStore.requestSave();
}

 
function PSItemResumeAll() {
	const map = PSItemResumeStore();
	let changed = false;
	for (const sid of Object.keys(map)) {
		const rec = map[sid];
		const sc = PSFindScript(sid);
		if (!sc || sc.kind !== "item" || sc.enabled === false || !PSEntryEnabled(sc,rec?.entryId)) { delete map[sid]; changed = true; continue; }
		const pkg = rec && rec.pkgId ? PSPkgFind(rec.pkgId) : null;
		if (PSRunOfScript(sid)) continue; 
		if (!pkg || pkg.state !== "active") continue;   
		delete map[sid];
		changed = true;
		const event=rec.event?.kind==="sca_event"?rec.event:null;
		if (event && !rec.called && (!PSSCAEligible(sc,event.data) ||
			!PSSCAEntries(sc,event.data.uuid).some(e=>(e.id || "")===(rec.entryId || "")))) continue;
		PSLog("道具剧本续演：", sc.name, "→", rec.nextId);
		PSFire(sid, { entryId: rec.entryId || "", firstId: rec.nextId || null, vars: rec.vars || {}, manual: true,
			event,senderNum:event ? event.data.actorUid ?? null : Number.isSafeInteger(rec.senderNum)?rec.senderNum:undefined,
			targetNum:Number.isSafeInteger(rec.targetNum)?rec.targetNum:undefined,people:rec.people });
	}
	if (changed) PSStore.requestSave();
}

 
function PSReadableVarNames(sc, scope) {
	const set = new Set();
	const add = (o) => { if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (k !== "__proto__") set.add(k); }); };
	
	for (const script of PSStore.state?.scripts || []) {
		if (script!==sc) {
			if (scope!=="folder" && scope!=="global") continue;
			if (script.pkgId || PSScriptHidden(script)) continue;
			if (scope==="folder" && (!sc?.folderId || script.folderId!==sc.folderId)) continue;
		}
		for (const n of script.nodes || []) {
			if ((n.varScope || "script")!==scope) continue;
			if (n.type==="var" && n.varOp!=="resetlottery" && n.varName) set.add(n.varName);
			if (n.type==="judge" && n.judgeType==="lottery" && n.lotteryVar) set.add(n.lotteryVar);
		}
	}
	if (scope === "run") {
		for (const A of PSRuns.values()) {
			if (!A || A.done) continue;
			if (!sc || A.scriptId === sc.id) add(A.vars);
		}
	} else if (scope === "script") {
		add(sc && sc.vars);
	} else if (scope === "folder") {
		if (sc && sc.kind === "item" && sc.pkgId) add(PSStore.state && PSStore.state.itemFolderVars);
		else { const f = (sc && sc.folderId) ? PSFolderById(sc.folderId) : null; add(f && f.vars); }
	} else if (scope === "global") {
		add(PSStore.state && PSStore.state.vars);
	} else {
		add(sc && sc.vars);
		add(PSStore.state && PSStore.state.vars);
	}
	return Array.from(set).sort();
}

 
function PSVarGet(name, A, sc, scope) {
	if (!name) return 0;
	const order = (scope && scope !== "auto") ? [scope] : ["run", "script", "folder", "global"];
	for (const s of order) {
		const st = PSVarStore(s, sc, A);
		if (st && Object.hasOwn(st,name)) {
			const num = Number(st[name]);
			return isFinite(num) ? num : 0;
		}
	}
	return 0;
}

function PSVarFail(message) {
	PSLog(message);
	
	if (typeof document!=="undefined") setTimeout(()=>PSToast(message),0);
	return false;
}
function PSValidVarName(name) {
	return PSIOKey(name) && name.length<=32 && !/[{}\r\n]/.test(name);
}
function PSCheckVarInputs(fields) {
	for (const key of PSDataNames) if (fields[key] && !PSValidVarName(fields[key]))
		return PSVarFail(PSIO("变量名无效，请使用 1 到 32 个字符，避开保留名、花括号和换行。","Invalid variable name. Use 1–32 characters without braces, newlines or reserved names."));
	for (const key of ["varValue","varCalcRightValue","varCalcMinValue","varCalcMaxValue","varRandomMinValue","varRandomMaxValue","varLeftValue","varRightValue"])
		if (fields[key]!=null && !Number.isFinite(Number(fields[key]))) return PSVarFail(PSIO("数值超出范围","Number out of range"));
	return true;
}
function PSVarSet(name, value, A, sc, scope) {
	if (!PSValidVarName(name)) return PSVarFail(PSIO("未写入，请检查变量名（1 到 32 个字符）","Write skipped. Check variable name (1–32 characters)."));
	const num=Number(value);
	if (!Number.isFinite(num)) return PSVarFail(PSIO("计算溢出，已保留原值","Overflow. Previous value retained."));
	const st=PSVarStore(scope || "script",sc,A);
	if (!st) return PSVarFail(scope==="folder"?PSIO("未写入目录变量，请先选择目录。","Choose a folder before writing folder variables."):PSIO("变量作用域不可用","Variable scope unavailable"));
	if (!Object.hasOwn(st,name) && Object.keys(st).length>=100) return PSVarFail(PSIO("已达 100 个变量上限，未新增变量","Limit of 100 variables reached. Write skipped."));
	st[name]=num;
	if (scope!=="run") PSStore.requestSave();
	return true;
}

function PSRangeMax(value) {
	return value!=null && Number.isFinite(Number(value)) ? Number(value) : 1;
}


function PSRandomBounds(node) {
	const calc=node.varOp==="calc";
	const prefix=calc?"varCalc":"varRandom";
	return ["Min","Max"].map(side=>{
		const key=prefix+side;
		const fallback=side==="Min"?(calc?0:1):(calc?1:Math.max(1,Math.floor(Number(node.varValue)||1)));
		return {key,side,kind:node[key+"Kind"]==="var"?"var":"value",
			name:node[key+"Var"] || "",scope:node[key+"Scope"] || node.varScope || "script",
			value:node[key+"Value"] ?? fallback};
	});
}
function PSRandomInteger(bounds,A,sc) {
	const [a,b]=bounds.map(bound=>{
		const value=bound.kind==="var"?PSVarGet(bound.name,A,sc,bound.scope):Number(bound.value);
		return Number.isFinite(value)?Math.floor(value):0;
	});
	const lo=Math.min(a,b), hi=Math.max(a,b);
	return lo+Math.floor(Math.random()*(hi-lo+1));
}
function PSRandomLabel(node) {
	return "random("+PSRandomBounds(node).map(b=>b.kind==="var"?(b.name || "?"):String(b.value)).join(" ~ ")+")";
}

 
function PSVarApply(A, node) {
	const sc = A ? PSFindScript(A.scriptId) : null;
	const scope = node.varScope || "script";
	if (node.varOp === "resetlottery" || node.varOp === "lastlottery") {
		const target=sc?.nodes.find(n=>n.id===node.varTargetNode);
		if (target?.type!=="judge" || target.judgeType!=="lottery")
			return PSVarFail(PSIO("未找到所选奖池","Lottery pool not found"));
		if (node.varOp==="lastlottery") return PSVarSet(node.varName,target.lotteryLast || 0,A,sc,scope);
		PSLotteryReset(target);
		return true;
	}
	const name=node.varName, op=node.varOp || "set";
	const operand=PSDataOperand(node);
	let right;
	if (op==="random" || operand?.kind==="random") {
		const bounds=PSRandomBounds(node);
		if (bounds.some(b=>b.kind==="var" && b.scope==="folder") && !PSVarStore("folder",sc,A)) return PSVarFail(PSIO("随机范围变量没有所属目录","No folder for the range variable"));
		if (bounds.some(b=>b.kind==="var" && !b.name)) return PSVarFail(PSIO("请先选择随机范围变量","Select the range variable first."));
		right=PSRandomInteger(bounds,A,sc);
	}
	else if (operand?.kind==="var") {
		if (!operand.name) return PSVarFail(PSIO("请先选择来源变量","Select a source variable first."));
		if (operand.scope==="folder" && !PSVarStore("folder",sc,A)) return PSVarFail(PSIO("来源变量没有所属目录","No folder for the source variable"));
		right=PSVarGet(operand.name,A,sc,operand.scope);
	} else if (operand) right=Number(operand.value);
	else return false;
	if (op==="set" || op==="random") return PSVarSet(name,right,A,sc,scope);
	const operator=op==="calc"?(node.varCalcOp || "+"):(op==="add"?"+":"-");
	const result=PSArithmetic(PSVarGet(name,A,sc,scope),operator,right);
	return PSVarSet(name,result,A,sc,scope);
}


function PSExtraTimer(A,fn,ms) {
	if (!A.extraTimers) A.extraTimers=new Set();
	A.extraPending=(A.extraPending || 0)+1;
	const timer=setTimeout(()=>{
		A.extraTimers.delete(timer);
		try {
			if (PSRuns.get(A.runKey)===A) fn();
		} finally {
			A.extraPending--;
			if (!A.extraPending && A.mainFinished && PSRuns.get(A.runKey)===A) PSFinishRun(A);
		}
	},ms);
	A.extraTimers.add(timer);
}

function PSRunExtras(A,node) {
	if (!node.extraIds?.length || PSRuns.get(A.runKey)!==A) return;
	const seen=new Set([node.id]);
	const nodes=new Map(A.nodes.map(n=>[n.id,n]));
	function follow(id) {
		const n=nodes.get(id) || A.routes?.get(id);
		if (!n || seen.has(id) || PSRuns.get(A.runKey)!==A) return;
		seen.add(id);
		if (A.routes?.has(id)) {
			for (const child of n.extraIds) follow(child);
			follow(n.nextId);
			return;
		}
		const execute=()=>{
			if (n.type==="outfit" && (A.outfitSource!=null || n.outfitOnly || n.outfitSafety==="ask")) {
				if (!PSCanSend()) { PSAbortRun(A,false,"noroom"); return; }
				PSWearStart(A,n,()=>{for (const child of n.extraIds || []) follow(child);follow(n.nextId);});
				return;
			}
			const prev=PSCurrentRun, saved=A.lastJudge;
			let nextId=n.nextId;
			PSCurrentRun=A;
			try {
				if (n.type==="var") PSVarApply(A,n);
				else if (n.type!=="call") {
					if (PSSendNode(n)==="offline") { PSAbortRun(A,false,"noroom");return; }
					if (n.type==="judge") nextId=PSNodeNext(A,n)?.id;
				}
			} catch(e) { PSErr(e); }
			finally { PSCurrentRun=prev; A.lastJudge=saved; }
			for (const child of n.extraIds || []) follow(child);
			if (n.type==="call") PSCallNode(A,n,follow);
			else follow(nextId);
		};
		const ms=Math.max(0,Number(n.delay)||0)*1000;
		if (ms) PSExtraTimer(A,execute,ms);
		else execute();
	}
	for (const id of node.extraIds) follow(id);
}

 

 
function PSCallEntry(sc,key,requireMarker=sc.graphVersion===1,includeDisabled=false) {
	const entries=PSEntriesOf(sc);
	const marked=entries.filter(en=>en.triggers?.some(t=>t.type==="script"));
	const code=PSHandshake(key);
	if (code===null) return null;
	if (!marked.length) return code==="" && (!requireMarker || entries.length===1) && (includeDisabled || entries[0].enabled!==false)?entries[0]:null;
	const hits=marked.filter(en=>(includeDisabled || en.enabled!==false) && en.triggers.some(t=>t.type==="script" && PSHandshake(t.handshake)===code));
	return hits.length===1?hits[0]:null;
}
function PSCallTarget(node,caller) {
	const id=node.callScriptId, name=String(node.callScriptName || "").trim();
	const all=PSStore.state?.scripts || [];
	const exact=id && PSFindScript(id);
	const originals=id?all.filter(s=>s.pkgId && s.id==="pkg_"+s.pkgId+"__"+id):[];
	const same=originals.filter(s=>PSPkgFind(s.pkgId)?.owner===caller?.ownerNum);
	const pool=exact?[exact]:same.length?same:originals.length?originals:name?all.filter(s=>s.name===name):[];
	const hits=[];
	for (const sc of pool) {
		if (sc.enabled===false || !sc.nodes?.length || sc.id===caller?.scriptId) continue;
		if (PSSCAHasTrigger(sc) && (!sc.itemBind || !PSLocalItemEligible(sc))) continue;
		const pkg=sc.pkgId && PSPkgFind(sc.pkgId);
		if (pkg && (pkg.state==="paused" || (!pkg.noItem && pkg.items?.length && !PSCharCarriesPkg(Player,pkg)))) continue;
		const entry=PSCallEntry(sc,node.handshake,sc.graphVersion===1 || caller?.explicitGraph===true);
		if (entry) hits.push({sc,entry});
	}
	return hits.length===1?hits[0]:null;
}
function PSCallExitsOf(scriptId,handshake) {
	const sc = PSFindScript(scriptId);
	if (!sc || !Array.isArray(sc.nodes) || !sc.nodes.length) return [];
	const byId = {};
	for (const n of sc.nodes) byId[n.id] = n;
	const seen = {};
	const entry=PSCallEntry(sc,handshake,sc.graphVersion===1,true);
	if (!entry) return [];
	const queue = [entry.startNodeId || (sc.graphVersion===1?null:sc.nodes[0].id)];
	const exits = [];
	while (queue.length) {
		const id = queue.shift();
		if (!id || seen[id]) continue;
		seen[id] = true;
		const n = byId[id];
		if (!n) continue;
		const outs = [];
		if (n.nextId && byId[n.nextId]) outs.push(n.nextId);
		if (n.yesId && byId[n.yesId]) outs.push(n.yesId);
		if (n.noId && byId[n.noId]) outs.push(n.noId);
		if (n.elseId && byId[n.elseId]) outs.push(n.elseId);
		for (const key of ["roomBranches", "playerBranches", "relationBranches", "diceBranches", "countBranches", "timeRules"]) {
			const arr = n[key];
			if (Array.isArray(arr)) for (const b of arr) if (b && b.nodeId && byId[b.nodeId]) outs.push(b.nodeId);
		}
		if (sc.graphVersion === 1) {
			outs.length = 0;
			for (const p of PSGraphPorts(n)) if (p.id && byId[p.id]) outs.push(p.id);
		}
		if ((sc.graphVersion !== 1 && n.stop) || outs.length === 0) exits.push({ id: n.id, text: String(n.text || "").slice(0, 18), type: n.type });
		for (const o of outs) queue.push(o);
	}
	return exits;
}

 
function PSCallBranchFor(node, exitId) {
	const list = Array.isArray(node.callBranches) ? node.callBranches : [];
	if (exitId) {
		const hit = list.find((b) => b && b.exitId === exitId);
		if (hit) return hit.nextId || null;
	}
	if (node.callFallbackId) return node.callFallbackId;
	if (list.length) return list[0].nextId || null;
	return node.nextId || null;
}

 
function PSContinueAt(A, nodeId) {
	if (!A) return;
	const n = PSRunTarget(A,nodeId);
	if (!n) { PSFinishRun(A); return; }
	A.pendingId = n.id;
	PSAdvanceRun(A);
}

function PSCallNode(A, node, branchNext = null) {
	if (!A || !node) return;
	if (!branchNext) {
		A.idx = A.nodes.indexOf(node);
		A.lastNodeId = node.id;
	}
	const advance=()=>branchNext?branchNext(node.nextId):PSAdvanceRun(A);
	const schedule=fn=>{
		if (branchNext) PSExtraTimer(A,fn,150);
		else A.timer=setTimeout(fn,150);
	};
	const target=PSCallTarget(node,A);
	if (!target) {PSLog("调用目标或握手入口不存在、不可用或不唯一，跳过");advance();return;}
	const {sc:s,entry}=target, targetId=s.id;
	const mode = (node.callMode === "wait") ? "wait" : ((node.callMode === "tail") ? "tail" : "parallel");
	const chain = Array.isArray(A.callChain) ? A.callChain : [];
	if (chain.includes(targetId) || chain.length >= 3) { PSLog("调用循环或层数过深，已跳过：", targetId); advance(); return; }

	const opts = { manual: true, entryId:entry.id || "", firstId:entry.startNodeId || null, outfitSource:A.outfitSource, senderNum: A.triggerNum, targetNum: A.targetNum, people:A.people, callChain: chain.concat([A.scriptId]), sharedVars: A.vars };
	if (node.callArgs) {
		try { opts.args = JSON.parse(node.callArgs); } catch (e) { PSLog("调用参数不是合法 JSON，已忽略"); }
	}
	
	if (node.callEnv === "caller") {
		try {
			const caller = PSFindScript(A.scriptId);
			opts.folderOverride = PSVarStore("folder", caller, A);
		} catch (e) {   }
	}
	
	if (A.event && typeof A.event === "object") opts.event = { kind: A.event.kind, data: A.event.data };
	const r = PSFire(targetId, opts);
	const child = (r && r.run) ? r.run : null;
	if (!child) { PSLog("调用失败：", targetId); advance(); return; }
	if (mode === "tail") { if (!branchNext) PSFinishRun(A); return; }
	if (mode === "parallel") { advance(); return; }
	
	const startedAt = PSNow();
	const poll = () => {
		if (PSRuns.get(A.runKey) !== A) return;
		if (!branchNext) A.timer = null;
		const still = (PSRuns.get(child.runKey) === child) && !child.done;
		if (still && (PSNow() - startedAt) < 600000) { schedule(poll); return; }
		if (still) PSLog("调用等待超时（10 分钟），按默认分支继续：", s.name);
		const exitId = child.exitId || null;
		const prefix=s.pkgId?"pkg_"+s.pkgId+"__":"";
		const original=prefix && exitId?.startsWith(prefix)?exitId.slice(prefix.length):exitId;
		const nextId=PSCallBranchFor(node,node.callBranches?.some(b=>b.exitId===exitId)?exitId:original);
		if (branchNext) branchNext(nextId);
		else PSContinueAt(A, nextId);
	};
	schedule(poll);
}

 
function PSAbortRun(A, silent, reason) {
	if (!A) return false;
	A.done = true;
	A.aborted = true;
	if (PSWearActive?.A===A) PSWearRelease(PSWearActive);
	if (A.extraTimers) {
		for (const timer of A.extraTimers) clearTimeout(timer);
		A.extraTimers.clear();
	}
	if (A.itemScript && reason && reason !== "noroom") PSItemResumeClear(A.scriptId);
	if (A.timer) { clearTimeout(A.timer); A.timer = null; }
	if (PSRuns.get(A.runKey) === A) PSRuns.delete(A.runKey);
	if (PSDurationWaiting) PSDurationRefresh();
	if (PSActive === A) {
		PSActive = null;
		const it = PSRuns.values().next();
		if (!it.done) PSActive = it.value;
	}
	if (!silent) {
		if (reason === "noroom") PSToast(PST("toastAbortRoom"));
		else PSToast(PST("toastAborted", A.name));
	}
	PSLog("演出中止：", A.name, reason || "manual");
	if (reason!=="restart") PSDrainEntry(A);
	PSUIRenderStatus();
	return true;
}

 
 
function PSAbortGoneTargetRuns() {
	PSResetRelays(false);
	if (!PSStore.state) return 0;
	const list = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : [];
	if (!list.length) return 0;
	const me = (typeof Player !== "undefined" && Player) ? Number(Player.MemberNumber) : null;
	let n = 0;
	for (const A of Array.from(PSRuns.values())) {
		if (!A || !A.itemScript || !Number.isInteger(A.targetNum) || A.targetNum === me) continue;
		if (list.some((c) => c && Number(c.MemberNumber) === A.targetNum)) continue;
		if (PSAbortRun(A, true, "targetgone")) n++;
	}
	return n;
}

function PSAbortCore(silent, reason) {
	let any = false;
	for (const A of Array.from(PSRuns.values())) {
		if (reason === "noroom" && A.persistent) continue;
		if (PSAbortRun(A, silent, reason)) any = true;
	}
	return any;
}

 
function PSStop() {
	if (!PSRuns.size && !PSQueue.length) { PSToast(PST("toastNothing")); return false; }
	PSQueue = [];
	return PSAbortCore(false, "manual");
}


 
function PSScriptUsesTarget(sc) {
	if (!sc || !Array.isArray(sc.nodes)) return false;
	return sc.nodes.some((n) => {
		if (n && n.type === "outfit") return n.outfitTarget !== "self";
		if (n?.timeRules?.some(r=>r?.text?.includes(PS_TARGET_TOKEN))) return true;
		if (n && typeof n.text === "string") return n.text.includes(PS_TARGET_TOKEN);
		return false;
	});
}


 
function PSTriggerFromText(text, senderNum) {
	if (!PSStore.state) return;
	let me = null;
	if (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number") me = Player.MemberNumber;
	const fromMe = (senderNum === null || senderNum === undefined) ? true : (me !== null && senderNum === me);
	
	PSDispatchTriggered({ type: "keyword", char: senderNum, data: { text: String(text || ""), who: fromMe ? "self" : "others" } });
	for (const sc of PSStore.state.scripts) {
		if (!sc.keyword || !PSEntryEnabled(sc) || !PSLocalItemEligible(sc)) continue;
		const who = sc.triggerWho;
		if (who === "self" && !fromMe) continue;
		if (who === "others" && fromMe) continue;
		const info = PSMatchInfo(text, sc);
		if (!info) continue;
		const target = PSTriggerTargetOf(text, sc, info);
		const attempt = PSTriggerTargetAttempt(text, sc, info);
		if (attempt && !target && PSScriptUsesTarget(sc)) {
			
			PSToast(PST("triggerNoTarget", attempt));
			PSLog("目标未找到：", attempt);
			continue;
		}
		PSLog("触发命中：", sc.name, "←", String(text).slice(0, 80), target ? "目标：" + target.name : "");
		PSFire(sc.id, { senderNum, targetNum: target ? target.num : undefined });
	}
}


 

 
const PS_ACTION_GROUPS = [
	{ name: "any", zh: "任意部位", en: "Any part" },
	{ name: "ItemHead", zh: "头部", en: "Head" },
	{ name: "ItemMouth", zh: "嘴部", en: "Mouth" },
	{ name: "ItemNeck", zh: "颈部", en: "Neck" },
	{ name: "ItemTorso", zh: "躯干", en: "Torso" },
	{ name: "ItemArms", zh: "手臂", en: "Arms" },
	{ name: "ItemHands", zh: "手部", en: "Hands" },
	{ name: "ItemLegs", zh: "腿部", en: "Legs" },
	{ name: "ItemFeet", zh: "脚部", en: "Feet" },
	{ name: "ItemBoots", zh: "鞋子", en: "Boots" },
	{ name: "ItemButt", zh: "臀部", en: "Butt" },
	{ name: "ItemVulva", zh: "私处", en: "Crotch" },
	{ name: "ItemPenis", zh: "私处", en: "Crotch" },
	{ name: "ItemNipples", zh: "胸部", en: "Chest" },
	{ name: "ItemAddon", zh: "装饰", en: "Add-on" },
];

function PSActGroupLabel(name) {
	if (name==="@bound") return PSIO("跟随绑定物品","Follow bound item");
	const g = PS_ACTION_GROUPS.find((x) => x.name === name);
	if (!g) {
		if (name==="ItemHandheld") return PSUI.lang==="en" ? "Handheld" : "手持";
		if (/\d+$/.test(name)) return PSActGroupLabel(name.replace(/\d+$/,""))+" "+name.match(/\d+$/)[0];
		return (typeof AssetGroup!=="undefined" && Array.isArray(AssetGroup) && AssetGroup.find(x=>x.Name===name)?.Description) || name;
	}
	return PSUI && PSUI.lang === "en" ? g.en : g.zh;
}

 

 
function PSInteractNormalizeActions(v) {
	const out = [];
	if (!Array.isArray(v)) return out;
	for (const it of v) {
		if (!it || typeof it !== "object") continue;
		const g = PSActBaseGroup(String(it.g ?? it.group ?? "").trim());
		const a = String(it.a ?? it.action ?? "").trim();
		if (!g || !a) continue;
		if (out.length >= PS_MAX_INTERACT_ACTIONS) break;
		if (!out.some((x) => x.g === g && x.a === a)) out.push({ g, a });
	}
	return out;
}

 
function PSInteractGroups(sc) {
	if (!sc || !Array.isArray(sc.interactActions)) return [];
	const seen = new Set();
	const out = [];
	for (const x of sc.interactActions) {
		if (x && typeof x.g === "string" && !seen.has(x.g)) { seen.add(x.g); out.push(x.g); }
	}
	return out;
}

function PSInteractGroupCount(sc, group) {
	if (!sc || !Array.isArray(sc.interactActions)) return 0;
	return sc.interactActions.filter((x) => x && x.g === group).length;
}

function PSInteractHas(sc, group, action) {
	if (!sc || !Array.isArray(sc.interactActions)) return false;
	return sc.interactActions.some((x) => x && x.g === group && x.a === action);
}


 
function PSInteractActivityNames(baseGroup) {
	const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
	const seen = new Set();
	const out = [];
	const push = (name) => { if (name && typeof name === "string" && !seen.has(name)) { seen.add(name); out.push(name); } };

	
	const actual = [];
	if (typeof AssetGroup !== "undefined" && Array.isArray(AssetGroup)) {
		for (const g of AssetGroup) {
			try { if (!g || typeof g.IsItem !== "function" || !g.IsItem()) continue; } catch (e) { continue; }
			if (g.Name && PSActBaseGroup(g.Name) === baseGroup) actual.push(g.Name);
		}
	}
	if (!actual.length) actual.push(baseGroup);
	
	const aliases=Object.keys(PS_ACT_ALIASES).filter(key=>PS_ACT_ALIASES[key]===baseGroup);
	for (const gname of new Set([...actual,...aliases])) {
		try {
			if (typeof AssetActivitiesForGroup === "function") {
				const acts = AssetActivitiesForGroup(family, gname, "any") || [];
				for (const a of acts) push(a && a.Name);
			}
		} catch (e) {   }
	}

	
	try {
		if (typeof ActivityAllowedForGroup === "function" && typeof Player !== "undefined" && Player) {
			const allowed = actual.flatMap(g=>{ try { return ActivityAllowedForGroup(Player,g) || []; } catch { return []; } });
			for (const e of allowed) {
				if (!e || e.__psCustom) continue;
				if (e.Activity) push(e.Activity.Name);
				else if (typeof e.Name === "string") push(e.Name);
			}
		}
	} catch (e) {   }

	return out;
}

 
function PSInteractActivityLabel(baseGroup, activityName) {
	try {
		const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
		let group = null;
		try { if (typeof ActivityGetGroupOrMirror === "function") group = ActivityGetGroupOrMirror(family, baseGroup); } catch (e) {}
		if (!group) { try { if (typeof AssetGroupGet === "function") group = AssetGroupGet(family, baseGroup); } catch (e) {} }
		const gname = (group && group.Name) ? group.Name : baseGroup;
		let realGroup = gname;
		const map = { "ItemVulva": "ItemPenis", "ItemVulvaPiercings": "ItemGlans" };
		try {
			if (typeof Player !== "undefined" && Player && typeof Player.HasPenis === "function" && Player.HasPenis() && map[gname]) realGroup = map[gname];
		} catch (e) {}
		if (typeof ActivityDictionaryText === "function") {
			for (const g of new Set([realGroup,...PSVariantGroupsOf(baseGroup),map[gname]].filter(Boolean))) {
				for (const prefix of ["Label-ChatOther-","Label-ChatSelf-"]) {
					const tag = prefix+g+"-"+activityName;
					const txt = ActivityDictionaryText(tag);
					if (typeof txt==="string" && txt && txt!==tag && !/MISSING TEXT|TEXT NOT FOUND/i.test(txt)) return txt;
				}
			}
		}
		return activityName;
	} catch (e) { return activityName; }
}


function PSActPanelBase(group) {
	if (group && typeof ActivityGetGroupOrMirror==="function" && typeof Player!=="undefined" && Player?.AssetFamily) {
		const mirror=ActivityGetGroupOrMirror(Player.AssetFamily,group);
		if (mirror?.Name) return PSActBaseGroup(mirror.Name);
	}
	return PSActBaseGroup(group);
}


function PSActResolveGroup(sc,configured,panel) {
	const follow=configured==="@bound";
	const legacy=configured==="ItemMisc" && sc?.itemBind?.asset==="自定义贴图" && sc.itemBind.group===configured;
	const base=PSActPanelBase(panel);
	const fixed=!configured || configured==="any" || (!follow && PSActPanelBase(configured)===base);
	if (!fixed && !follow && !legacy) return null;
	if (!sc?.itemBind || sc.kind!=="item" || sc.itemNoItem || !panel) return fixed?panel:null;
	const worn=sc.pkgId ? PSPkgWornItems(Player,PSPkgFind(sc.pkgId)) : PSBoundItems(Player,sc.itemBind);
	const groups=worn.map(it=>it.Asset.Group.Name);
	if (groups.includes(panel)) return panel;
	const matches=groups.filter(g=>PSActPanelBase(g)===base);
	if (matches.length===1) return matches[0];
	
	if (legacy) return panel===configured && groups.length===1?groups[0]:null;
	return fixed?panel:null;
}

 
function PSActEntriesFor(C,group) {
	const out = [];
	const gname = group || C?.FocusGroup?.Name;
	if (!C || !gname || !PSStore.state) return out;
	const isSelf = PSCharIsSelf(C);
	for (const sc of PSStore.state.scripts) {
		if (!sc.actionEnabled || sc.enabled===false || !PSEntryEnabled(sc) || !PSLocalItemEligible(sc)) continue;
		const label = String(sc.actionName || "").trim();
		if (!label) continue;
		
		if (sc.actionTarget === "self" && !isSelf) continue;
		if (sc.actionTarget === "others" && isSelf) continue;
		const actual=PSActResolveGroup(sc,sc.actionGroup,gname);
		if (!actual) continue;
		out.push({
			Activity: { Name: "PlayScriptCustom", MaxProgress: 0 },
			Group: gname,
			__psActionGroup: actual,
			__psCustom: true,
			__psScriptId: sc.id,
			__psLabel: label.slice(0, 64),
		});
	}
	
	for (const sc of PSStore.state.scripts) {
		if (sc.enabled === false || !PSLocalItemEligible(sc)) continue;
		for (const en of PSEntriesOf(sc)) {
			if (en.enabled===false) continue;
			for (const [index,t] of (en.triggers || []).entries()) {
				if (!t || t.type !== "action") continue;
				const label = String(t.name || sc.name || "").trim();
				if (!label) continue;
				if (t.target === "self" && !isSelf) continue;
				if (t.target === "others" && isSelf) continue;
				const actual=PSActResolveGroup(sc,t.group,gname);
				if (!actual) continue;
				out.push({ Activity: { Name: "PlayScriptCustom", MaxProgress: 0 }, Group: gname, __psActionGroup:actual, __psCustom: true, __psScriptId: sc.id, __psEntryId: en.id || "", __psIndex:index, __psLabel: label.slice(0, 64) });
			}
		}
	}
	return out;
}


let PSActivityRefreshPending=false;
function PSRefreshDialogActivities() {
	const open=()=>typeof DialogMenuMode!=="undefined" && (DialogMenuMode==="activities" || DialogMenuMode==="items") &&
		typeof DialogBuildActivities==="function" && typeof CharacterGetCurrent==="function" &&
		typeof DialogActivity!=="undefined" && Array.isArray(DialogActivity);
	if (PSActivityRefreshPending || !open()) return;
	PSActivityRefreshPending=true;
	Promise.resolve().then(()=>{
		PSActivityRefreshPending=false;
		if (!open()) return;
		const C=CharacterGetCurrent();
		if (!C?.FocusGroup) return;
		const old=DialogActivity.filter(a=>a?.__psCustom), entries=PSActEntriesFor(C);
		const keys=["Group","__psActionGroup","__psScriptId","__psEntryId","__psIndex","__psLabel"];
		if (old.length===entries.length && old.every((a,i)=>keys.every(k=>a[k]===entries[i][k]))) return;
		DialogBuildActivities(C,true);
		if (DialogMenuMode==="items" && typeof DialogMenuButtonBuild==="function") DialogMenuButtonBuild(C);
	}).catch(e=>PSErr(e));
}


const PS_ACTIVITY_BTN_ICON = "data:image/webp;base64,UklGRqhLAABXRUJQVlA4WAoAAAAQAAAA7wAAnwAAQUxQSHQfAAABGYVt2zawkk71/4t7RET/M201oAVvQxZPYa0V7Pyq9LD/v/5365SZmZmZmZmZmZmZmZmZmZmZmZmZmRmG3/fH/3Oibs87layLU/SRrEwl68Iv0yXr4nQneypZZziZLmcq3el4Kp/h6OIUTxcnZyr/B+tSpnh4qeTJRU/5DNalTL7w16VMVzxhdHG6snR0p5JVynTJKk6RJcvTJeuWJrQ8laLfcDyVrAsfT6XIU/k12FMpKvxVymRPJU/2VPZwVJyup1KmqDjlDGfLlEylTFHJ0/0NLmayLH2UqWSVMpWskifL0l+eSpFLE1qZStaFk6nME1qZStEZjqdSlKmUyZ5K1nc4nkqRh69KmZKpOFnFKYWj4mRPxcm6OMXD0cUpKmUqWSVPPYNVymR5iJiACbh7GSfffQASdd8uAFNoDgcVgHQP3CPVPZRTSinnnMThqpKAVFV+m9664behPyjs9wdvS7rHcpJqdLgFoCoP+m/HPfEAPDJP2rPw/L1YL8vLt86L86ufkcftYbhPGAzHKiHAh1MoVbHPffUYPXt/\x2f0V6Dp6yx+PReYQejkUOXeTR+qlP0wvwp16Up+UhuWfetuGcEYc7CqVeCNWj8mw8V0/Mg3avEAaDQVk7GJSR++HheobO89Q9KAz3MkK143sSkEK4Fx6/p+txuM8oB0FVVeXiqsqUA/PAfe2n4EHircpCAB7PAykNRh67J2s/ykGqkmhWuYoD7rnH6knYwErjf6pJJQ/CE7YQAyrR6pRLJp7xkaCfzXi/SGU614PBIGXaqjRgg0fg3gjUevwucV88PPOsRNuVSh6KhUhJQuNpBgP30wNEmejIZDa497BtxtsFbHUfgOhUMW8uBvD4mAFxL01HdLBc9UkeT8M2b9bAorM9/EYRMePn5i0YFh2fZr9pREDjW4LA6/fm4c4zS70WOQIaz8Kx9ya8VpguNK/QYMSAxrNi4hWgS8XLwfh45CV7a5K7I1av08vTK4XHq5Sq1+ZicqRLIy/EhJ4kjUeJasFpMF1TvXHPXZUYnxYqX6Bz9GLXYD1Pt5klNL4kqPrPEaaLqn0ucZAkNH4kUKhekyp2EZFnIlQgNF4EqvqPBS2XOiJUr8KIkxj/TbJrxCY5tMimI131H4jhxHhgyjmrDUkBqmhp+P5at3KLOjby8DnXaJyWEzGEkFKrqpL77f57w143shMP03TTdrUnVI9StsS4PRM2fURO8rBNI6glifJ+eTqOMX/2lzpWTOIRo2yHaiQjtc7Vg7fdQIzbEw/OSzH79XiZ/v5Oz9YDglpQlSz3TM0n3FNPxhVukst7bU1iWwQWSLhlsNVCZRo3KeUkIHPh4VXZgdnD3EfnWozme4N753k5HoOc3H9cTvLiMekA3JgbESBhCttQsi1CdTTuSAoRqEIKj9fBgzg6BrF/b70kZ33lcmOKLPQQMchCvfD3zzH11duEqMZa6xoJqTWw/PrIdcadOTBr3ylvyf7DhE2fs0GPl+qVGd72MRkbnviC7DFQIwosen+AAJIfsMkX/sK8y2pAsWtRM0bUF26N2PQ2+yDLgMcRUnhgnpxd5/bC6/UiPDtv0pM3ldfuCXlFgFV22mD4xI/CkXIDgrVSSBTn8Mleh992npHSgG1qbbuewYDqtXHaW/RWVDbIFAq3Qhpa4lPyjI1QDqcTPw1L3d6hnGHryRWkj/ZVXrERzkpVT8zfDYu6yZN86hetF0SzdhE22EbYBhvUCjErTE4II1xjMdTn8Aw8be6rB7DpGmODx2fySB8Y2fP5OBuTSHXEvH2xaDCVp48b9gLgIhU0LVFrA0JqxK6BqZ6cMY16qMvhBo82UE8v10u3z/w1T7IMP+U16/UBArvDrAaYMxHTcPZjtsrkyoBUYKkVgCkWjRtcgMA0LA9tChOfFdDgX31AgOU/wYO1JZFac8HWcAPzppBwQ3hsOqJhIwnVUT2QJArdQK1tUaoX5QK5ZqhPYYm5A+Wn6ANWgNZf4jS/rA5EswVVUTQG19bD0RS6CAO4DgJUABhsTH3XAFaZshEYTK2HOHjkCGN7PicKBqo35rEJuEBsmvhhdXJCCJBoUKLQNGpUx4AAIzC1poXWhN68iKmVa4Z6syrwV8klQJmGqSvW5Y24bATmGgcAEqbYNcU2DRqJ+pYAgzEN2+AiAZtPHAsIyyCPE3pASd0oF6mcckY+2eYVmNvfkUJhF4iWipYawDRssKkr64LHRo2RAeShL4U3BbEtLsIUamT4iVrsuj+ZqFJ6c64Rg2taqjoCMOB6tk3zplgCAWzRqwwgzDhRLE6KD8t+ZxjpF9Qqxzh8/zw1b8ZjMEw5iLxSGFQjtwKQqG9MsUSh1ETDAsTFjBgEZhwZOeKCXhj51fvN7sVQlEPJtAP+wMz1/9W+o/3n4mh9VwYMiJZKIKkIU9cUiqalGoEAVwuue2pfsqg18tCXl7qLT93v7/HDnohXC+VoKwUd/nF6aKYRl3+qgGMeTRKooM0uQCrCBc3aotAUmtdHqw8nQGAAeagjcKoVlmP2fq/S83WaV6OEFMNKz9xDAIEUS8FgEAAk2m4AiabdmBEYEC6I3PHonCBErRk3yk/SzW2/Aek/fLQld9p7z8CnfvooSQlUCapMB7qmvpsBF9kgUSshXJO48rGYLNfI8jjBSsdZ/j/stfy8fJRnie9zm6seEGOmUHSsDSoSDQswhQbTqMHgvM9Sc94yiboG5CEPh2rCe+aBWnrSGddMC0FQptjqFFErCUANmdYKTGHgyufNHQiEhQGDPORBqV5/4x/223bLDlaivuhoG0Tr3YiwAQSZI80aCAmEqY0MuQIVGFyH3OeSTzULK9GtNm1WIyBAgpBeicU3uP0MCBnZGCMPGSnhaIgFtUnCdi43faEeOgZZdKMBCcBgu1WFroMkAPEHZkxFsoQlbBuwPCQol7EEqomjoz05loMFC/qRwvJcx1mmX1UAcsclagVg00oXGJAKTN2QN3vZ5k+oJOGUy+HQGwnGyPIQIJcsfdrlD5q71fzRkZwcQ1iw2uZ/+wse9rrs/Mu2ONuWDHoUmg43y7oGiVarABDFqic/a6VACaoFq81ZbP6yH3G+jc1QKOuW99pjhNbO+Nd7OFZ0p4JeuA0VaL9pZcgv0Y3NCpVE0oRT3twqE+PEI20/agMeCnhuPiEeOCE1YIxJE/ewE12aB6z8GaLckFsDqJ5dEPM276QXkSTCZ/gqgFc/1jq7TylLlBXcZSluenOlc0WTicLoJLq1GjDxYt5zDjWSajCu54aat071y3JESKt9MhgkpeHRHS57NUZ6swNUwV0lDuiVFa1WooMlNTWZp2ftXkkrbeM6Ahe4Xll9wCOuHiWR/\x2fZTwSCP2M4sP2eJ085N/V+2zhH3IYduAoHVqs60C2yam4A+12G9UKACq8YIVKdxCQi9v3p3s6JS5er2j75uGLGB7K3fCcCUSSut+wm2D1XZRWYyorPlejYIu4bmgi986dn/+q/MrmJN48LgGjdTG6pfdixVKCVS+AyUyRRWMUhg33fHWuQJWL8quweWPXBW6CxTV9RIFJnGEz7oatb1Hd9cP8UaFbim2AC267goVNtc2YSJVDknrbbfHGdT7JRtkGI49Df+6MVz6Bqzz7JLu7MalEzzqodU3jenPy0vwSUN5wCgmnYKA2X1hvzUjzgrjY2O9LImH52yqteg8mDarz7RBafYNancmW4BtaDxXE692YeKu/yBB1YlTarAQmC5AGHKef/6aKsuuk+IJo3lvBgtrvpbbf/Eia5NLEldu+PaXoVpl32y2Xe5xPfplQY1gGqwAFm4BiKj3+mnLL3dhOVPu9bq/V92xxuvNrVVZP/Aadcod4v5hqQCM9SKVE6/wl2nbLbDV+ulAFK9uhaFRuA4wpavwW5zbvfmVgTGdjnlOkfcCLXEUjll61On0C2RPW8/u0aoLa5RZ9nkOPf0ez8pqz16/2SbKgaQ6ggBcpGwYy+d4y42PfGsW94AgoHp53p+cGrIKgLMdSG61WmftYk1iFYKN4Q6qlaxPP4f2PvoB2/9p3LlYOoLkKnr2EsLnrcjHLDWtHdJjKkHEJ1osQAm0sWJNXBBe02t6Hzlsr/RGne3/79a4mVIVQrRRSBMoaOqtOCl+TorHjQ1HEx/NNkClN2MwAgwsE83RW52ULlVwnUAdwfk3qB6Zp6H+J0ejRNc4cpVTqEMrgGMjarEsn9q9xUXW/r2v+ByDE837S2VweLKiV2ki1lbsTWCxrDo0ir0T3SqcvqGT9DWR7vjBVWvSnUSElzwZuscNnex3QYH9pjkbOq7JeoRoj162d8wdRGZK6TVwtS36FqHnoZv+X/tOH/WFu951zOdaIW9b7NI5eR9ttj4VbvGFVecNGn2bGWnnQ8yzcoNWf9770ftZMAaf4WuDpx65cotMo2gbnHa8av1Uvxkc2eUms51f8DfdtwvrwBOm3/3HUcPWWarfRfzaqFK2NO/2n7LRDUmGpe3XveWvYOO+vfJoZtcXfDpCa2QG+tilXOv9bihv9jNzVYcxNEpc3oTMViHvQEHzJw/Emb0lQROjB75st9+M5ZwA6h3M1f+U08FmUhXm3dHasXQKU761X7NGJtM7NsOg/5gDtSceebUgVHGMiTs6VvOPEZIDQlMrTC1C8aWZv5waYS7KOgIHy2HISyVB13B7z4qa13XbDk6hnJ+0QVP7yEMMmBhhfU2SW7IiEKL2nLsBfvYUxYEuj7zzRjSk69g+nlI+0F0dMxbIYB/PR1j6lsKIxPyrKhGwEW4Jvbu8sNMLBHI3VVy6jNUYQhTOeUsa8NGREfUr+YCiMNWH2C5jpBd/euwi6WGGo/5xbhkKQKYLq94J6grjDqCxO3NxystM4zCgbOmbYVqlp2fo6IMyIBRXnnDkzjhFjn/7WOGODC2wd1VptPfWA5dYFomNbXtXh5scLtlDvkSP9oRju1U86/WWGpiVJTAGBBx5p/fbpHJnu8W2Mlc98oMHG3AdLn4+ZY7T4gO9ehe0ZwSFvz5Ey282AiAwl4nubnhygIjCxRFnvFhVl74mBOt5hIhsvbkMUcb09WqCdVmXyrHzkN07jyJ7Zh88F/px+gaUn/drY4zM1IoAJnQC3/1kih7bibmIx6y9bC/YQrGNrgpuXOSyUDgwxyWY+d1sCwxlWOcsOwlUZy8xO4BgVxkohyXOQEtXe8bXuGZ9jnfamDbNC4pgpOiO0Nx2iMVAFcH/mjR3WpP4W3yLhGmrth0n9uvDMhgUIQ8+SEjVm7G+fY/4mqXdEHbLDVahmgazo4RoCohR3eC+Y1fkASU+U/9xhy6Tm1a8tdMGiQaFLusduZRY8AIOwkNdvWgspMa48z/Ok3epMdwKHKdHJi67X9Yuhfm/Otr/VKBFNuX2fUo/5UIYC75sCp2W1vdm3G+N4hoKCyz4p4jkdoCgV3twgjIITX2tyfPI5XRMdo2gJKCwmnPu8oho9TewM5/6rwxxbaJVWb2EJASP3/FkJqwOqrtkatZ+exNENMpLwYjbGFkW3HiFew/mln0wvOgqmPMYBCc7BqMyYQA8fCfoAcDgayDftvu76MvtwvyzNtlpKqqWF7Zz0I0atRZalsKx1x9ZmwCZAtMrUW0nD/izmU1er47/9G5pZIFBjExBwXbjhjnEJh27l1Ovc3Re7NHVFEYBjt8+X+SQvtukz+wwXBZllPe8w3ExgwwxPzRI0ET4iMSky1krAiYODZGiNW1/tPt1yUITM2+UzavIsY2qkp22PpEW3Gtyx4jjlE/9fy5pq4mtyny1SYv+upsuclf2XLjDxMRjcogOlCq036PLLGRRcOuBreBEabYEG1sx3LOxsf7XL9tgwAyKGyw1mYUQIrl1h97Ixj4eGAaTV7x+HecQrvybWzPtLOd55ufbW4p0aQ7o5MdAoAbSW9Q7A1LgGWwgGhMxIPp+TQ7bHhISMgQRs66vQ3GOfC3TsqAXBFiVkNEtkO0O+hnneULAv2Y6US5m8gJMLWqiemymdiXQQCWMWBMEPac73PlnysCMmIRggGncMgXPTTGCiBVNGnm04HWJZ79ux/tCCOGYLVLAG6FpCak1hhAqilMrIcFYAGYQmNjRRawEwKQE9su8wVTBEUdac3hXqbV8zoBV8uusMJuFmWVBmoTAnArQA0J1BKJxgdjd8nEA1ONACzANYAN0obXOC0KkMo5C20oIJf/Yc3hnmhx4jZwB1BWfMB9g8rezgc7tguBaaVATbTWLpDAUE7c+G8pCFHfMrJl6vb2uZq9YgZD5NzUmJWcRItjPvLuxE7I5bo7hFT2Ft/o2CPtQ7RWNC7cnESzrr7N4fcfC8Z2jYEaGrThh2EKxXVhaieIulYzgaMOcugE+KmE2PuAZ9r0eDF3jKTGUBOm/SG/u1PEkYFqqFdXGIQd+a9kbAmxCwEQS6I6osmQOJiOVBhZE1c7/UDORqCNkgpcI0CNocbUAaQDF0nBgAHLtLDml91+MrViu1kIIjc2XLmoyRh7/JM7zqETYJm59BaclIX3IjdlQEXINcU17RRqn8IBn+GzjpQYwLTa/O1rxKqBQ6YVaOdvQ2xFzJz8lr95CnSiSCmk9Xdmk0MGakqSaLHa5PZhrbFrL5hit0r9CYBsFMZmUpv4W4PUglDteQPnmZwDHWk2v/1EjPPePok2Ss2g9nRizF/tuL0SwLRRHIhtADMLAZEfNjm5qbJ3+vcBVUmHpAPPV+Xx5/zUA8r2MNRIO1x5FcC0OdBgRfGCCRQZFYXeaT4DvbKkU8XXoZz3Re/Ooi0eYkJe4btXAcBtMSM1KggFzsN3TCyoH6rjLEca0LmBU59hrH/0A0htGXJj3vuWx/oGcHumI0AgVisgsTZNhuqLnkiKdHLmym4zDyLj1rTwbtCLsT1i6jRAgFN/cwykwaqX7NxQzDueghTo6DD6bY6Vk4YQdYKY+bPW+DYHUgVwOw6pMYAmTyjInGXhUgVyjXWqL9gb0NnV8AF/1HS41JYOldjii36zbarQnhOPBSGQueAdqY0cgGg0Vt9wBQZ0di5nrbFHSB0lMRSWqthipV+WY1sWIUoU7h+yIYd3cryQ7QLVcDGMDbujUqhOv3Q/Rdw+gZAA4c6zmsJpwdhmaya3oczHI1Fo/iqCHM71qYNABYDzggtiASl2Elzrof0q5kgHSAhEt6oRq+YjrjgxrblZDinh6BZkTrB0KDCZH4ZRGHtfRCEaTJv/wPhtvtrmKXZOFb/2cQe9UN3l90mxfRSr44xwIwYETnv+00+9zImO04sBIIfm4IQYwMR05teISGLdVcuKhuW5Pxq2OMEWKXZKKnd7JyGH3t8/2qpWkdvXQqlNEqgRkACH3nobf+rD/yl56cMvc4S/TxWFYyO9cMZzhgwYAv97RmXMNmQ3BrFUnLT0GqJTxRXMC7Ha+X9dxtSyTjtlkFtCq1VUKFFXArAVq5/\x2fo5c43/mnWm4M7viESwII16kGM7ek1kDmOBhi/janUWwmjfSrazwdsVMUZp2TDDfNbtRXqyQZQIDURJNqpL1pwe3PqRa/jU+46/a7MYAex7zC7UaXXZ8UC6qyOtJiZQIEIW+4eAqASLgJbb7Utvz5lauyUxJrbReoZv9VpjTQelErWisViYbVHgY7r5UH3/z4+zHIglBh4Z1+YD9FSFV/6uJnKjO1kvhkCMjlflcWcwP27DRv6qfedPl3QqBzJ2IIJTM6ABWpFaJuE20PKZUVpRK1doqQL3tXklSy0Ae83UGmOFQ3tpMCtX80RTWSj3rAYtU5lwO5Y8xtDrLC9D34Ph0ihFsg2m61pNZONOzB6DFPBSz83f/JvLKi2IRLJgE5nHPXMlHf3OUfPVLIq1AF07GRnS9G0RyLmz2wiu0SrRe4Rq0TnSlslwstdZQfeIyZlJm6oTp4ySoAkS+PqR+q051r6jKZPYmmgzM/i5DCOQ/e51Orbah1iKFRBqct0i4wyKJu6C358wlA5b0WLStcJ3JjlMvlj/ZtiHRySL/7fY3GWJ7wr37BD16VbRJqlcRQ6kSISdTYEKprPKOzQWX1eRBSHbEk5T+l882P/lJVrxo+2RVuql7bWi3AQwiRRLERoZpxxm2qAGQua+kyUd/V8No4K8aOE59w3WvdfBTmL/tf5ba0XmCG7H61z1k3q0pA5cRbRjQYq/23wIEudOKH3d5aZ725m/sqx9+ZCNidhpCEOktqjdxMiKPnONmSvRIg8x8mDVIDjnwb50CrE3bLRLy77842R/g6X2eNT/0DQwakjkMAUmfRItxQDL38WS/jyNWA2pKbI1HfwDdEtFY5RMhqVWLLU/wBcp7HJR9rkOjSGuGO6sAYnXunO/QzzMgltZldFw2NSBV3jFtTlSVrTdxi5ZBak8M5z7YevaDZv+RvhUyXCsBiaBXpo93gUf5qpUDdTYg0GtNh34fYClH2bu6y9qu2+Y0zaW3klplGGilHr3DU6hYQQ6Vcp/yG/\x2fvQX/LNlUtTqDD3BGQMuMAcdbUcWpADx93++Ngrvueff2hLUlxoT01+Hz8MVliuX3WMcFPIQ87V3PJ/BSqHohwOv96gAgurpuyd929VJaBk7Dq9Adf6/hlIcpj29xfZO4emclhijUFvxq8+8ll3DRKtlFvRqFVn6HXiCFe+99p9qOwIVfnJLrwGMAJCtcOV5wA5ACjjSIo+5LMefpASRu6P/MZFg9zc0a+mVAaiaKkYVxGV4Mj/+5ufzkAW5RlOG5JVz2nltfbpRdJgyh6r7ThhBsU3s8IB/UoU9gZnP89PTaEZed51H3tBDu5lWqw2dbxBHQPBOcH5/rAf9m32B1h2xagaU1P27vJc1J7zp+wbJv/t2/w+Gx660YyT77Img8p1yGGTc58uhybI4WTrbQDYqDVDrBGdHWNO0L+Y73Pki5n3WceioF6oTrf33JExJr/\x2f1css6geJBhW58B+YaDqHaRd+ppFrXGkM1ElWG+R2iA6Vi4AYVVFoCotAFIeEbQvZKdG42JhBis2QAzDlIx5y8rkjHhqGxIYAOyIydS1qYwSZnEzLY3WOP3+y27iNFJtBOcbR/7rQnzrl8iGNJwjcUPeKqYuveuTLWDnFZoCqXGG5u/z7X2pQdYwZ6szQ4E3pn/g0P5BWpjhp7em73uAlhdQxoo1yNxg1ItPdRkUQXXmlmRPk5sjhnF80fZjjbu2c2mJ1ghj3ifpKhClf/hQptIAcTvkHFrngrcDtAdQuma60ALmovtw+qyXNJv2HPc6RYgtI8aDp6251G4teWUhtwHWGUqumsLmhcjDyH/6JaGGKS6y6AnCmH1bmNpgGrHGc1TESs2hJVZ7lJDdTjcw44cGDCqt9BtWz6gl3XrcaBFh1rNaRvPwGy6bYXA5HubFL/o2sstOKFgpOqAWmXaLDDOomhEGdUP6SG7yLRAvlH3amPWdcRhUsJiwDjqkZU1hgGmqwjtUpXW0QYDuSMu32WrgVKZ5490kEV8B1f/OVtp1VDVJqDBegItEG1DKBhwwR7ZQBSqNcJ1qpKWlhWpvDtJ9/jH218s3+0y910NX86Ou+ritclaiWYdEaU2uB1UUCt8mOViVg8hbnWPJkxwMMWCAIzk3Af20ROTBlUjr5BbPVl7+5/nrfaZ2vct5jh9QKRMvrdX3bgjJA/GXr/9c7vpgzA3stPXvjCz9BmRXx4gdutAFlUhOLtQqlAKRUMu2E13ieCV5l8YzAqB1WI+PGSGZwm/uvv/Z/3bkPkNMAYOODSm0+p6zOcJR8ppOuS0iNmOktAwmb1Bs+xS63DDOXmhVB7UJDitwOg+0epzn1bZ58BkCWbaNUDR/lxuKg975ucKv+yJbHgu9+F/PK3NCSqGV1czj3Zp/1fEZueaXgClNoQAVgNWLHnDpGbp0DKAnAIBwAo3qSErXL3vJ5gJSINnVTXOzvnz1zssv6DzMm3uaxHT3pf686XMkIO/ZW++bEdpHicS4LKCtuc94UC0xtvWKL4EqAa2ypwIhAgoiV1Al27FEbbKcK7EQLB8OTt7mYdXaakLFNk7JOeex8l8t/cL7hSdcRvf6k3U9Mg3exbA5tk3XeT7gvTN79LGf8Uv1eHdEMsSL8su9zNYveYKiEoLSSsIk9iInaGCSQCEaSaoKkIkfL9Lj9r+OpM4/bAzhsSm+U8jj799Qbq4TLGZNnz7j9lTefPOPAzYGqpJUyIB+jvxMyVOXMT73rMivnZVbbZou1d79jAu2XWf2XLLPj97kNOPVe/Zxwc3as9KfOZ+f9+xztmFAyY+ez98AlzpmrGTn7vBk3dgMLrbn8dhSGJGodTE64FLZSpvaC1/tmSwEHTVp4zrwtTj9ldPro7V83rc0KprWSCClCDgA50Jt5YDpk8t8GUqQTlUuATMjnsxcONgLVuEYVhAs6IZAZPdENnn2Mcyy09NarzHwfGTj5Th9msNjqE84MTN/tJPstNjK64hg3tv7EafuueAjA3d3legtROPmvXva6K6/zv/82FTjQaFYTxmDT7kygWLm8YLgNyHKgQ5VkR1LkBn/08Xs0v2D/\x2f/111qeKtgy7bLvRB79WgEs+92Eb/9cPPgMZlIkRoMoLbzr5qABz9l1s30O+zWWz0U9deGzB5rdxvv91WWqrGIEkgaNqIl0vQHag84VZ6/iTDjlk6sTRnLMG/Rkzdjz5dV/MFiZHAygHA1LCgdocnSACUnKgVtmOFKZUUjclo2CG6EiX5kBrqxipnyQHgIxwNE0KyRFAknAgJVvC0YyfJgljMAghbJu3xwlWUDggDiwAABCAAJ0BKvAAoAA+MRSIQqIhIRaLrfggAwShLgAtjal/oH5Adl2Bj1P5Qe0DaP8l+DPyt6T05fb5+n+5j5j+kr9WewV+sX+T/Wb9Uu635hf2b/YD3mPS7/b/UA/s/+Z/\x2f/Yn+gT+1/pxfup8L/9j/4f7wezFmqv9A/F/3V+HX7Dwf/HvnX8D/df2m/xHtL/3fhT9K/gv9j/evVX+T/df8x/ev3B/vvud/tvBX4k/5v9u9gX8h/nX+P/Lj80vrZfsaXegX7Q/SP9N/j/3C/yfqAf6Xob9ef9v9zH2Afzj+of5v81P8L/\x2f/rD/a+D797/0HsA/zb+t/8P/A/k/9NP9H/1/8h/p/2v9q36V/h/+l/kv3d/yP/\x2f/Ab+Wf1D/S/3f/Of+P/Ef/\x2f/2/d/69/26/7nud/rX/4/z/cKjMozKMD6Tn9HzOY0jBtBTqJfTgiD6yDArJU/c9HJwqeWZL5l6HeRl72ERk9Cve9EkDAbnbRT/ZetHIp16PWe2JpN+ajwaX/3NfFpuKgrNlE4wmCFC1uHYDPM+dIzPC/IoS+wKDsErFSEegjhxzGomOsh7AEu/ZsRJ+fOBNNfbNL0mU2lKvWZ01AkM4b/BA7HZ2od7Xxqia0rO35S12xNn4+d10L2u/dZhGxOznuXvCu9f5Ib1AfZqiv3n+mx8NeUcfffy3XGS6eVbQ6ewvXiKkvVT6LmMaObokk9qBLfSle2RWmKW+HNycdJ2p04rVmKcIRep0CBNvt4aNawab2Bn+sh516HV6Aj27WZ/Y2neZr3HvI/aQalgSRjRCpvjIja9fbWOpv/ZmKj1TSTn/asZ/cnE2QyHK/f2kPtrFcbgF8AJGOotypUslIwFwDsj57wMGYCoQuVoEgJJOVbHp/fbpRJhFwkVBCdoYQCvrU5j+Ud7UZbDkyTaCvtLqnJE3/Oy/2J9i/\x2fkfBRapq5L/5Kx6CVzFfmC6pcbpW8uv9m1Ra1D+egHA7NKEpOGGwp4j5SQ7WQxsV5CWOueFOeCsc9OOrpULlTtE6kyRvwqcLNoMgBsIo40cSLp2pcs8qfITte+ieHGCGfnQIOIiRMBQhrfJ6zppGFV/3T25B6JGF/Nq6iyH8GmedRwIkfvFjpvHPNdVL8Y507eDEu5RZjzZAAe5VtSsSFe/DLaBUaSmU8XWv7MTxUAgzI9K854Sml982vnmn8Pf5JuVtwgvzi2SSXxmvQ8xKjv2cr4jEpsqmykNyxriBLgdlBKmho1PstN7z6bQap3nnds2+bKFAAp0j2MDFNfpTwd5Du5zspENs/90JgoV1qscOeJa+0fiAQvMc5JY8esHhSoH0imrN/EH9Q/09Ro9ts1duV+2u1uppzvuP9hOVI1ubFbOlO1SrZe1gAA/v+PvAL7Ric1wIuUYcVuC759BI31XimKgp9sfCfxvYxgM8EKs9mczz/iLnCxns9nk+QeS7a2b0I0fEwxgccClBqdQWP3CQMPdJp0Kz6m/7Ht0fp8g7+d9wda4jd+d8/4eL3SOBhaDD7hWmnExoCg9j7ZrdzSSNw1JmaKBhyW+UkvfguV4iKGrz4GsMlzWYg1WzNAhTeybBfH4k0PQC2SqGAYbl7b+eyfP5I3YQMtmaJdIm0QpiwGPT2YXEc9BLO+Y8or6osT/499GOC9LHJ9+bmTASFX2ZxK5JTAFB0CgeNYN/FvbIjuH58aYRx6LUmgZr5ks8xj2L1zOw9W1zEVxkpZd7LWXyTHsd1XhbdLUwewPST+46oYvmbchh85j33f5nYGM31b1KeS7ZSj/5VqPkIJwyFP8U3TD+ftfqiZAYfH9RD/\x2fnMZN/\x2f85n+Mbw+0DBgbu1MgeAAwleGPqHTjclqWPsM/5orl6GlI83gNO8O0YsGVovGzek+T0yyzCeTA0SB9EpnOzVML/OYQsbCSLWSiuX0hqIa/fFY8+FsBuauDo1jXXaQkqA/F0uKywdqP1tArBCM8Yd3oN/8XJD7uF+TNHHKsSmpU7xIGAciHqsepp9c4TOoVwBHlic66slDhZJEPXiJZ/bNtlmFoO0th/yGARhPsKudpcHr8zgHgu5/UMp2K7k+fMhT8CxK5lNF+qPt01v7ZX/qTJN0VF3vajx22XqL62jKeJsiWA7kiQfw5xUNgkP76j3sLqRTFoh4l5J1GKSpAOg/3tAIM/NSebWnTXSR2oLBsXjZj4nSXg3664fhqoX15aYhQ92E9yJdfeHDwe2Vf0tuliH7eXTB+NZOoiUtURSCtIrTPWWpsQimKuSDQCMhoei0xDeUTyteZz7W1MQHBu5aKU6lPxN2HmLiLrUgteDLXwyLAg5KR7XQQ4octJkRGgckZc5fwLRW54Mg0VACPj5TpvGjvBDRDCM0xNwc6PRH1HOdNHOIOkFJt1i5OefZMHlBtkQ0cm4C8vF0YLSxitWTXGicmwqunpa13CZvPT6PazhkHtIRuguZbVxBnBmJ3Q/kGTL/4jgADxeEsWJzT44G50G/iruHWj7onEco0UeKHlA4IkqqydXY5h3Sz3nkqqb5FTLNREC8VQ1yWcqUaWGa1NyW3n2xtHGneI/fTETDd4blchWOGtId7HLe1SQFBDLb4EF0ta3ZB10B/BaGFB1OFHJoEEiX32lhDXr9228ODPFkS4N7r4joxBVOl7WZcDk58dXE67B+taAfg0HS5BGAimZKduuEobY8R2tNe1KMoroWI911bogNqHEXHe9z+h4DZsJ8+xfRX4DFTdbrBtVKzKlu+LsGq36x8IL45lVzPUU3Jz7bpuvN4RjXoncfQf8C0AI50H8CY5guhBBGzBJWJFoPoTR7yvjfkXv8W/Jn21Kwz3WewM2CwkImcJUamTPXlRyElJInJTON2CQtiYdPuUBTD5PqHHCHDeRPRjTnsaHyjPd03z6WrOJUr2/QiCHvpyR3ms3SQQJnLfPC6t/LMeCRf8nTnugxOMmffYX5zlXx0QX8HXlBu6AcZx1clZkrbUPhF0wWzmtxfAjZ0zmi4UhKUumc4SxmXjhu7eCc/NEQZX3KrIvO017NNO50d9Wc/HxBUws2CbqkAbVc5WMiUucZpKKR1TUslKBohNoLtnaGhKkx44Zc4bvRo4DeVT5uopBQEfe7YZS3UGzPTj/lUYtth0OwtmBD2dzakhmVD3yjsyQ9l1KWs1QP4WHS2cilOdaG04D953yekCbDnV6+g02EBhdm1+IaqtaWmrtvYf2G1Ty3yQ/vQffIA23hvLMznvLAkFQ/rmpE9oD/GMtndEa/TkAveN+ig5+Ggdp27sUO0YGTXvvPpKEVWESfu+uC3wZiP57daXJioBJRwYV3kvL/+0LD3W6jBW0rVhp2zmO8N0ZlrYuAi+13q1qSuetM52nx8mqXFcaQBUrgefPSMgjsi7EIGjDAHxypEXVQblf/32l/\x2fG1n/\x2fDDWCVD6Gc+7W+ieJF/3VJ/\x2fum8reHwDGbzwXIODAVeXM4OTvsTOM44GrzOQuy/1WRXWr9hv1gkk7HAYLTwoTN+QopeF/OV4c3hmI/KxivKcaQF/1NWwTHzJWI3L04Q9r2lmG9Pw4KidzGJuG1aF8lPXctN2Dt7cdMlu+Fc21vnV6X7xlH0tTtFf46E+2EZjq+JMi6vKkltRVDFL6S1cXXr+97O21C40nNQzDOhiqnigo+HTdOUcx6EGEcue4XQhaU/UWk4RV9PduY8ZlDj9wPonoLE+LFXqyh0N/ZESPPNdzi4LibZIr6clNUIln8/ZTFWpo9dXvpqyT4NDlho8AhW9bMTFPf6+zClQrWo4r1dO7hECD36fepmK+Fwh9LV5WAsO1NPbVrZIGg8T5iW1uO75L7fn3DrCxZQngy6AF57dsC9eJHU3GZnaSsRnAlW4NeA28gV4U/MIxnznN5K0qnzgnQqeewHawKSu/YJia3zGNrcOXGw/Oq2W1RR9SY7nkzBjbh+fqTUJqVAXrjnBm95TnNkZkVAEydJVrjcT2Lol2dOq6P9p3/yx77c335lYqXSHfAKKAHvA2pLhaIhfEThklJedwRZeOcXh0OD76JyKylgGwbU603GWIVJSkP45gzIPyx3mBbX2W/PuqA2qDN3RhyuR9U9pgNabm4u0yh+0qjIpsybH6OtViwqJKXAPmSO78q7HqVc3Yjl5/1ccym7LvfwQCl6bGKu59Mww+Ni66bgZ5PT2SBxEfzZSIHHv65cP2b6LriOU+TEDrh9G325phoGXEa+fq9/2UPTbxoAM7nmYijRy0xgONwjj3oFJ2RJGOT7WwQt0U9gYYKJzN3rwyuu3N0AwV1Hh28UqlEbhO9kCMnoZhl6qcsG7QkFSlr2niaTXceWiLuuuaeuD3mPF1AtlcFg8kAuVIVpTwrX03D2GsAA2bf7nj7jBRIBs9aMLCy6hYlKWh9Zuqzs3tx3yP6n3A/zP8xZ8RepV8zv5V8569Exu3dZykbFdykKYk63yfI55lg1zXTwL8HWCOvNYC9hV6NHxydpivW5Zrk+nFhcRll+Mmyrwt7aHkBrPqE/HMjMpTH1uagR+C83rMB+lcNJHHBSl9eoGfK+Jev7rq2ji8xRm4/Hb7R/JmMtZFO64ObN+q3FjyIJ08TTttnIivaWOmROWsN8YBOced4TzTg8lMVVuW7psrZr3coAacfymr1hKp2sWBdYAhdzLMbndBBj/aZEDzsh5bYEF8BWJ4IHFZJMoejLdetz7DnAtJS32n1F2Med8WFvy05+LECkFc/QOktV86FbR+guaY0qBFF3T/pr/G/9UpBtWuGjGq6gI+agchGek9avJS2V6Hr6fA2w3KfbE1bdBdbOvRKjGRPNYXdPYhXKLgnxvblSuI7I7LkHnHcWqcYipMGpXk2oF6rdOrCPMX8hlK9HGUFhWK9anXY+zj41/ZB9ta4sbqgAba11fnZ01cWfVgBHY2mnOhdcXq8uPqXjIB/\x2f9/re7gc7z5g05nxCacncwQQTqRoO3OlyNGT/6pdhEDDX/qEZPzX95j6R0sK5KkITdE/xB9jCglU6rvoJ/HoOrGa9rMlI8UZxuJV1QaFik+9Wu7nT4UR4qRvmXVuCSmTrjDTOmJfJDxVJJ0aEt4IM4R5/y6Zq0ii4AzSa0MA2UYJjYSZrrCBztQSS4bO7IJTQeNHLkmyio2VWM0XF96+F0yiNHPG38HtVNLLXd4kh5keBLsw1G2/\x2f/CAefAK3m9L1vehZPlQug6B2/bIs9Q9aRozxsEUrCz7qCOz70YdS8UnkmOlXtD1p1oaJabyHZ/qb6GKLbWwnAZC/ZcnJXFHxtUeX+kmPYT6sAinXdH8HQZfohIg3jwhr/x16WAdLK8yFNVQPYiupdzGMxFxFeEXTjt4ZfdxcV0QcF/58iE20Qj8QFOSjD5pBG8PjJ46Cfx5y9fCWKHb+MKRBtRISZ2B7FZN3Nua2DFau4et0rQ2tKUqalR9JPN6ey/aJNWEgEziX/GTtF9fVZFZL0BcGIeN2J4NL7DBmkTvXtEWGv4/GR3cf3YUKwrBmvcz+gJDnSeVR1zrnb/g7O7D71MiJm4CrecwMYIuRy6GiW24CVJ5muAB+N8/0bsmNcGKXebB3t2Ke4X9/mCoiGVh7ntN82tGEll9K+9uxMHZ8P670GIl/jSr4lAljyIXxCloMDLMZAuwFAPBqbVVdeLUGHXO2rZCI5SwNSilOuUMOlnfkewkuEcQCe341m3jXFItq/vf3I+2eu8AsbkQnU7+4P9k7OdjJvX8oSym8SmKGwPlnPOBq2pbXtzVWmha8uoW2mQj9A3ih/YQHxnoZdlBTM7JYZYuPPGUOYmey2/PQxVnnRG/Eum04lCTHKQemPPQeSEMTLYyuGyU2W3B/TLB21AMjgwtMd2ms3yhFaATUrS65Bupl1YGwj3/6Vufp1VkeFbGW4MBNSe+CQVGtXnvtJj915g+tttIgac/y/+J/\x2fZiUO4H3a3TaVPs/vZJmAPcDsTGl2kG6Hv0nb722OUod/0JzZ7zUkHJmONpLfjmNtD/HWc970CvIKKinQl+byDbisEJeVqb65IXht35ChSsx0O+oZVQB5o0dgmUunSifa792QUL6ro2bhrMRVB6E/WEZ8u8kks8GF3HCBsyQ+FdoaxJZKO6kZvryvoozRxYdzphKDoaP2GaXHoRnz3K58RN8sGhrKxDhmv81eL54O65bF308jyE/mrSPDOeAta/IaGSh3ih1NOa7Rvjshict1q1DU4pleJxLdZU2bY4cmr2xyw7p3o1MroShOl/gzrCaOFnvL+dF3NqKWDruUIkUBucPWSIfEWZhPAfF2WepjwfLpnwzY8mXcb5sBXJW4YE+mpCm2WFfhVM4o8eRgqVaMGWSRB5nbnx/7xhU8U/Ubk41/aZLYZP+o3S4kV3U0kfU9VmW+du7kb2QtHS7GFoNCc+n4ZjCK7I1Er/oVkArld6vKy22Gm1cYy3VavTxeiv5wMe23w8X76OqJKDHZgbcdw68WRcflXYbvtvI2WMO1FF2G8LbJvluB7gCrcVwcEdOFxydKK2Fq8/x3P/2t+9HxLxomSQSucxn+yN+iwqiWifEfmK1CWQdQGc80juOVbmcYvjs/nWhqDPMBhCyZjkamy/ltOcAJa9XfGaMK08FYqOhiYjsnx9mOjzD6occ42XobYvWKgN4/\x2f/dnQA/OmDYvJKSgsRsThc/k5xHYuaSYtI6NjpxktjWiHEwr4LpdrgWEti3kD3mHXS85KikDMLsoFf6jAeMzB1YfCaFnSKmEgcxRRJ1GaVpF4B7WvUWCKAXTNoU6qp+aDy3mkoppzwqHsFR5Wf+V5zjvZw03esQejHRzWbg4J7j1vyjd882XKb2bo1cGeDg+f7jmk9ASKgC2TzLK4V8DPnKQab/YeiEHYAnBvzeW1W3WRnuj5O28DW2wHQVUjupSv8ePxAb36tsgSLfy1+zE3/eh0/C+Ms6VXUZjA7LvliZ2/qmBEq9Xup74XbSEdzZXVXpbOB29uvXcwHTsWG5GcsOJqXgsruhC4xn/V6IU0FQbNrmE/3iAe3yVEMt/lEW4f9x4d7jLJP6s57/aqvgnuneEikTpRHd7Ph1WZvVgKlBimFRg0MYa83Ixs9oG1zAPwPjg5pddMGIP6O2BJrWNiALIC7n9tQP4hQCpXz2ewR2Cwyf6F35hQlqPEdOASC6JoKSRzZRhkej2sMkoqFHRpeDcX6B1mHBluH/BvnkSuEZn1ERXWb34k5MlHUy2ouyH7VXmR3b9FV3VjvnHer2YYyafPsYTkUZORnfl9RsU2DSm7eFktLe6shyH6YUcVjaM6/dQgHglSfcJCdFRCfWA27i+1mg1LWNEc66/XP3t4B27uVHJYS6Gk3n5FR8lcq7j15M4p0ueQSUtAZDJL0ONgFeFTOwFrRClj0K41hmlVcGcISVxDr8w+wZcFpTRiLCwhxeoiRSXSlX3Jgdqf2bGhoXdL3c9WXKtGjU/nmh0rsid9tN08STCxA2SZqLcnfCWWrm8Vze342CRrdj4n+BHLnUzHRYzSIrZofxY40HltnIKv3FormFxSfkneyjl8w2KYKOBrhlA7FHyYQzqP9Ehr/4CyO7DEY+joc0x9H6bsCPlzGGCdhqiOuhX2+m8krZ4tqPLjkPWNyh6W6bFz/EwWF/3/OEh5o5wLhy4P3KDDtosvu23NeJcxDenIp1FuRbCnVR2D2HEghbcPntmeFY0hDO+gkhNo0/YGbjZ/r14SbL21oE4nkvz/gQVx0ObRntxhw4w/L/86XCTMAtmeT2Wzd7KwecXKkVGfs8VS3o0yoBZVKsWmeXJ5sV04/E+9MYwzCpthQup3YFXsnh7Qnp+5ayqqIgmvp7tYphqQrDJZMwOIeiafl+do/dAYJxQVRNWWHsv5QBz/zav/CwMf+REZNFlaGLM8AdXWNUMW/NISJhVimIDUKNTDvw/oShWb0WQkZTIo1DUrJNnPA6gVDUuclyYoO2OQ847qCwbCgFegpafi2jc39dwzc+ypURJg6wxS0cEx8haprcfnB5/5Hl1egISO4c9rLtqHTRo7Cf/6su3lvVxN7YmJfzcUJaEGah/RQXLsp0qVXWoqJvvHC0V0NhwvGyyaXfNf+wLrrjNZZMrlzsLjnJzLg+ntAzYlQASJtSv0/GwBPe6dZq0kBvBp5XvWQp5KHilkJfG/sg0FuwABSOd3dn6/EywpeRhQdmCOEikmHPtuw/Sy/5BBKaYZMjNG3/a641LXkhGrNWgiF5nETXvS8792cMpMYX/ws4SHcPURuDVRAi2bPhepswHytR3u/FZmYjW1LG7wg0fGAzZyi5oA6dAdhhRvQmd4bt95VvqNemjIKPA1zgMmBv7GHOgWRnYeC8swf53RGPWKl7YdaPaaaDiDSkfYItBKcmmuvDh4lcQMS4ow6g9VHZN+d6Fu0cRn2WeDcyD5Z4BkWhytS+WOSnyQoJvLcmTdHHSDmgJpx6PZZ8X0JZMUqCuaDSZ5k4ARoEy9VQwuhl4TDgJSdRw3zMBJvm75k7ZhShH5IEp1piXuxVq4aRm741fkBIHm04bWgMJN7XdIduzaS7lZ2gh2v1UpEUzagZdxSh6aJNswBFJFr8GhAHUSqV5oo95BvAvx0wkYMHCG1nQM2ZD0h9Qb82NSXYUQcQy/XGW+dtpB7rYH8kvHltuiJVDFFTR4nGEgLRv4puWX0v8JXVBTSadlBQLT4Po6TpPbPfe4BrCmrPL57c487NaCCGRHUJ/egjwJ8t2LGC18UOKWZYfAY2Ki4H0mF8ent8UejhgwuKR6cztIk/3NQVYUGSaxbggY5+cmhgnakkdjd4+sXs3Zyvg4HeG/6KDCriUAuTtuZxa5Bp00izcY6Z7bvzctLBWhFOWuvNTKzGTPwzua1KaxhbycGltdXyfsf8oN2tu1nyi2OtYvkV2+7tPucbOy728MDPynbIlxaJ8Ykv3EP8gUkSGy94mxBxW+p7aB8RNkjU1FvI2ufZY/Ue1oKqpErqezy9UDi5+do6+OCVKn/GzRIQxNu3m1lJGMtQUjTYbj1/se335aqbsYuwr2WXpP1uCkdGhFnbu93jN9UymgebwPLN58/7wilveYqm8Gz/rbPaLu18x7trrfd4v5eY5IVWqXcJVYd9MXg7ijGpoyTUlQdthxNHsgdFTD5qIBVy2JpUKIHpndmqBZzO3kE2TErMsqUpclhKZZEiI8wBThqlfwk9PXXcrov3vfz19IMyqAgLowug+R0waD3f0UoHewigurkv/qFxVmOfTuxTLrR0nW06SBXv0sR3fbMdd8h7gFsDWPCeTck3eHiBE27BLwmoLiRfCGw2aiLitzJY/TAT25PtQEf/B3YzvzCj0D/KUBYKG1bmVr05dbn3Ol4gIPbk8vYUzsiKcbSA/yqAva3KzCkY9wM+aM5E3pucrUUqrf1hN2fiHJr7zXBJ8DIS1q2qWH6wL685UPER4r4J9Ao8rdsVBpvm+CxV0rHg0bjmDmzA9+kCUDlxeK/ZrUUlReVAHwYSmLw0hnotq/9Il6gt8OLrBoRxVx5OP0i3li3SZFHB2I9VZSoaoo21QvM1dXlSySTSK0ZTto/Zls7moim1IKg4QYaSymoas8e3YbAx5xwoqN92vyt6U8gF1ey9wcsk8JoAI9V18sfNlTxyRqVKNAiB7mWD5FL9lsFTYxeO076/IeF4HzOeHTe95gO5Q3nIi+wNZNfHRa/kGU88hwdVocyutuq5MrqafnKYXAeBQlNk7kILTr7vzlTBR0CgqOkUoRzghPOP2geiRj3+ZdaGX29nfML5AdmwxOcXK6dDAjXhxdhipoXUxkVyY583UKHUdRe46gfNFGXM02bonyTWDevEhUbJRpD/zo9P9tbkXXndlrM2Q5iH8+4qL19wnQtopymj1Bn/DPW7eAJNaq7MegLL6O1zItbdBTuG3JSeD3XWiSaWnszcYHmTfps2kMNIlI4BYXDoaaatW2YOlqsfG4+mc0nIuJWSGS6CprCsH1+y+BoKX0GgFjxSk7S9msD51wzQi3TuXIhIfRsIPPQEsT592iLHjlOafvvoXj5VwuwTuuhOv5uD+sQOHqwx/K56oDBnqN9ksocJyOJY30SARaA31SsZUQoFE/7y5lOeYULuh+dhReKZ7Ub50mNV0yZn91aCnYKzVIaIBwjpKAyLdTSpXuQGSiheoekwMOACKrHM60xiVWAABvTHS4ioElD1ahSa6sRCTBmL0agmO4uhH7THs6aUNm8h7cBLC7GlwD9cgO9TMhkoQp3xQD/qZuulgzMuqOLGn7fiwTxaP9vVXaYMB/774c2aued8TLRw+m28LGYGD8ULoIoIMzeyXV7eiT5QTr9uFlmm0/wDXbefeuvskjAiGmXFi8zLP0FgLgLKc9YNvosVqigzfnTdSP/4F/iK0IUIzwxKOOOpp3DSqAxeBH8ynNF04x2DwX07mvC3MzO0wTHhCp0CTSTjev3DU4smzG0UkfutWqo4NxMkUMqXLbMB4gQHf7VAQRkFM4LqeuY6dWQEWbPnvrscbcd9zoVXqCXvPhNEsRZwy3A6DDWtZQvUs6Ly7ADDXRG4QLWX/HUAi5pSHhEQrzz7MPvJCYQweB5OWin2yADBXVdP4tNqK9Sr0IJkPv2QvnvXt5p+v46CFsqpKdXegXqnllgNMHe7xbtFzwrWqRpFPH8NtnRxSkZlkgUVuRRpcxZ3N2oWqQuA+yomZBlCEju3QxlGZHAAWYuERp7NH+35w8MHsabYdVPdSLF/RPfaMrjaqhFoegCXHq/IEZoBOusj+9305x3cKLL/1ddnHJ4xRcon24xysjKp/2FmAucsRXSRs/ChADqG0wIVe74FBD8v0jmyiWnW0RTnXGzJUnYbcUtzbjUDlW/fi4I5k4ptBEM4DPdK27tj5E8v9Mw4tnw3S/+t/ZGnkuAvFkL4Y85mD7GjEfNwg7DImmT33wxh3CpYCocxu7lPPDdxMLOfr94JN8wcWAXQ8K1Asw2RvQKjIZ7tGvvS2f8v8basY28TmZ7YLdkhmcTagGuv47Y81EW2E6XSJ0w8jm/BPv2A3FmzaIq35xXWLNtg/xr3sSXAL/eASONN4vfZJUUmu583k6oeaowri8Bd1+B2lG0WMfWix2mpzmRGLC3p3ZZO9gAjoG55g6ZWhTgoahzJudmFY7DGt/Eha2osNDx+/EoXClJJnIJgD/LbHBB3YYR+P9Df9UxzTg2Efz6lnuFUQeaRXIV10PH+LkjDYPSiWQbK0DqoIWkAhjJrxrdRUeFMLUbO69w/gFhHa8DFV5ERaQALQ+saneRBw3JEILwYzr/berNujLl/CEzNhvDbQRvwAUhc5C0kD8BEkTLW0Bqyw7r7NNflGkmj29BWSeCuswkP2wsYqSvfgiBWMxJ4P53eVgyi+rgz5SdEdf9M3PtYZU4gCO/CAnT/phzidZrrY5rCXtok8AOiz27dfUqcyPIlVypJamTFh5F34radxnBVlyTGDeC6CllLgzYIUcoLqEiw9NTjRA231+L3UcRRnFTpdaaRGBQGKur+7rrqyBl9yLAU4LOzXZiXNGLWfAk3DCN1epPoobxtQGl0iOoEphHA7czox7NsoQG8tnCfXBLKPR0Qs56YjJYZ4VUh+etiFXEGYSX1MuX4hjYjipi00pNbLOauJQnts3+j9fXhOYbystPojrKbeVeytMSfYSBmzzVWLQqOZZXKDDRf9HzH4rpZTUbhOWdopwksKRFnSr4Xmxi8Svc01COg3kh4PbhH0tckohAqEpRyxQKuy1OVhvoqPA6G6FqrQ+SGib7y5hE3H1YRvR/0SdKw0eJ4TzXP3ANrlBr8bo2wNfs9HY7PoenbbFURCuJes2bEAK+KtwTJwIRQTQ82xVBXct64CD5MWVAq9w1mXuLUldPLkw+NTx9OXaU4pSq/jsyXWQkX3shoBH5DzOgg08smU5sb/8D2J/IIZ0AYVFzOK112gEb5E1GeINQSzTh2k2ueodezLBk3FJPFF0808pZlI96LuL4AfxndhFYIOel+KjgcZD2hyvhdKTGj6TBs6CjouDDLMH/dqX/upokRg6rXr1bS6vXfpEZi3+Bv7w0L1xANG9BqZTgvn/gHzpjIdUjwqnA0E2D9MqPYNZgxoDVdtnd6/epsYtFIQNnLGYXKIwDTAwkY6YgvXhb9QGh7dGxVG5sdZN3u/VPj6wiDRhhDSqzqBWTKfFXZcmPmt4KgLgdDJgRHoCx4w01/jBRrSLkEbmCusTvoq3p7qFo1vz0Rfh+Oj3cRue12MC3nxTh635KDS0JUc4LYd0Xgb6sDxDF1HbnLbjc8c1irvl8yM8N2JHVEFfFsCLHBHAho76rQoKuhhiRnhjMluOGWYA9XgZgNEXb2IRy4b+p5NzYa6csaSSMyAmuVdIp2hXdqrYcHgHNh4xHKX4KBFNSo+wUP47W6+qgFHGlvryGs6/MqqFtVNkl8YiuQDcGEYTmle7SeDHf2t1KffrwO/zUvydsvhF9vgJlPU9r71lhxWZo4a+kkVJ48eHVLoEs3YaiL1cOmLk9UQkhO6li8s31lM+IUSjoJp0wsI+P/YAFgdIeDKxRiCoynFYCWlHbxlRiiICuqR+lNDqjridsAUNfzf3/eY/08999thHb9OV8QPdB4gVd8MANTL62sBNIFxqoYncEmZwNaMm3mgpzPyVFSjoEljwxYRLbcqD4h7mX4tv0k0W7BPWWzWucxekifFWcw7jUPZ/LbZOm1kLMqSc0IiPOiXsj1VZNpddxF9S2uwurZrl2xYQOU3il/2Nqr/9rlc3oN5oUZfi9GNTfVhnLkm9oVXGn7loNQ32GiFP2kIS5jn77KV6buJUNieBFOeXYMM+UKQUZwJKeZnO1dJW0QIlDS6llIB82vWJOEo3cXTybTXITUIqfZX2EiJaTMrucyX6jtZLrsAmNgFoWjf3vqVrqNPvqoImiTBrj5OP1ZBJBGZiQzmnCaBeIuML+X6iYSx7E8m3mv4snTvtvsZHxpbc54h0DFUK3W+Xw+e9OHEjV3bUfsj+rvnpljKMAJyZJbdSCyq5ZZSCbOhpsQ+hW+Dk5/X2EtVUsEN0ZMlfSn66ucjdKRwQ9YuhV+o06+svegyVB/gHo/QUJzu0JRbUlIV+Rfxq1jNt9yI8S3Was9/kuRoWP/Mf/H4hjkCtcmicMpRunJ4Lqge6AI0RcKYlMc67Kqk6i7knGNTJhtjuIOU1oTswned9I03xUK6Eu03FXIt2++mEj8qQ1lc/PlcKFskHmffKlfIBE79nuAl5b5eGheZS13ygEER38PvS02SGxjvt1OhgLVj/RiVQnnKZ6Mhf34EOc4LubR7uDIZVHbCy/UoDt9ah2T6XCe7UQD/U7ZvqMUuNsdufS24ESoemeMVmbidLRhBllwmyd+tj7Oe9/Y5JRQWGRML0G3YpBZZCtmqDInN69BBZZV2WSz7CZHxI1trxqxLn/bYh+zb+inPsNMCDY8zfh9UYVZ88fnJQALYOdP8Lxh2NfzZATdq+4qfBXSrnWBqPdaYRCZ3rsRRB03VklfOhaUv2YafOpZMCCIDmr57GCI0ORkjnbGFQ1uyhOsbSHKZ9yc2/G7yJSk2tdsAzMuI8AiqQ6ASvo9jW7B2xfdiyFTJlIzUvXBDaYgDRan/WXJf9JSdjpuXwujJaxXtjStJkjgQkHMBI7DOfu8MRTjQ+oNf0ZeuTQ6SDXlxGTIWYF0vgbNuof5xiKg1HpNKMx4+wkrfhOUXgnBGbQbNnn2UoUtXypOTSJRaIuP3pfZOWZ+tGZKaTIKN3DgyRUIbTy0fEcr4SmzgOh5VsXEyahEp+xiVVRsI6lRABNxNSXgLGkLiN38crlEuwXxbVH5ew4tZLbAh1wFqM30vEDlkrqQElaxhxsZsepCQkdIADtLJlKfGuzxmHXDDMlxtm2pR1qbI1YBlGL3CK85H8ynXMUxUE3wiZOHIk4OQSNMGu6z4FNRQNV8nnJGNhUOBO9RlRZEwzPK08TMLBBE5Eysl6rklvIahCIZcJhhGS2j8Y2B+tvCHfaoAGbcIXaZ8hzt/iNCQheqpRp1/fJXEnZOzySfecfLkZSUftpkVC2poyqLb0WfpEx0nrioyuVXhYC0MbVMlMSwafGUP8QOEkCtb/1HHl3XRP5J1XR7H537uJPXT/BR3E9Becr6A07S5pZYt43i7ckxBEHurP6Mof8Zl19MbHuctRINQ7/Q0QwZigsEaJXvCa+dgCpqK1G+ot4JbN/D7YCtI44VnxLwDsFsioqlKo7r7DAo9h+vX8Wtaql/8YEiktyB7FqUSu2gSW2n84qukuNns/A8A0GxpdC3caQCX2lxPOQInMMAZK3vsMNt9ACmbgSPL2MezCyR/2q9BR6IbI+WbBh+frfoXYxwTJIm0ZELPArFEqqJAHnHSO4uQNOutcp64SgepZDGbCzprQgyLJqTltKKvSPap6rkJcp5lEkOr4mKLGTIEYjRIDJ6CWM1l30kxy5dEuzCnbhe9gXdsI9c+Dr/GA8LSp2obBv0waa4MBI1nob28ZL3F2V+dC8X/K91JW6KZUrEPOT5Tw5AZGZH6c6pMKrKqdspD/tYjgy4RBwITJzP9iOYnyVfKZTa8Kp/Rny+T5MbFfdazMhRf8/tvZoRNXZPu6uHWNZIU6HOKLbxT88foWRfMr4dLn51+IMARUPPet464l7tFK5GyvIxzZYoVDtZUpN8R8ZaAbYf2ATvo9ZmvI4bgRwYaU9DNMqMusky0/tnTMBda0R6JGgHpALZJND5e4BrWM7zj9gTeHkFxtMW6wAgBnOTRgJvAB0b2PMPQVf2fsTENrG9k8QUmbHyZyFvzQOL1ZBekTjALbiysyiy/JMvl4L8V+ynGyzpjkRFn3VLcXiYp+1vcI+gU5RpGbg6jzLPVTjLO0EDtHQDE37G7YNZwo8nErnl1lpNcBzZr7FcfKUT0Tmu1GsmflFeUWURfFB/vlSmTuvQxbG3ZOH4g28niz0nbs/mePi8IkS3p+skPlSPP/jXglfOUs9g6OCB4XcQ3TAiORn6LQzAlgU77aBu5HGMltGt+DHFRbU9Eu99rNoKmGyM2qhg1AAA=";

function PSInstallActivityButtonHook(mod) {
	PSHookWhen(mod, "ElementButton.CreateForActivity", 10, (args, next) => {
		const activity = args[1];
		const custom = !!(activity && activity.__psCustom);
		if (custom) {
			const labelText = String(activity.__psLabel || "PlayScript");
			const options = (args[4] = args[4] || {});
			options.label = "▶ " + labelText;
			options.image = PS_ACTIVITY_BTN_ICON;
			options.labelPosition = "bottom";
			options.tooltip = [labelText];
			const htmlOptions = (args[5] = args[5] || {});
			htmlOptions.img = { ...htmlOptions.img, style: { ...htmlOptions.img?.style, "object-fit": "contain" } };
			htmlOptions.label = Object.assign({}, htmlOptions.label);
			htmlOptions.label.style = Object.assign({}, (htmlOptions.label && htmlOptions.label.style), {
				color: "#2ec4b6", fontWeight: "700",
			});
		}
		return next(args);
	});
}


 

 
function PSRegisterPropertyData() {
	try {
		if (typeof localStorage !== "undefined" && localStorage.getItem("PlayScriptSafeMode") === "1") return false;
		if (typeof PropertyDataEntry !== "function" || !PropertyData || typeof PropertyData !== "object") return false;
		if (PropertyData.PlayScript) return true;
		new PropertyDataEntry("PlayScript", {}, {
			validate(prop) {
				if (!prop || typeof prop !== "object" || Array.isArray(prop)) {
					return { status: "criticalError", errorDescription: ["Invalid PlayScript marker"] };
				}
				return { status: "ok", value: prop };
			},
			compare(a, b) {
				try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; }
			},
			isSubset(a, b) {
				if (a === undefined) return true;
				if (b === undefined) return false;
				try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; }
			},
		});
		return !!PropertyData.PlayScript;
	} catch (e) { return false; }
}


function PSPreserveItemMarker(props, out) {
	try {
		const mk = PSPropOf({Property:props});
		if (!mk || !out || !out.value || typeof out.value !== "object") return out;
		if (!out.value.PlayScript) out.value.PlayScript = mk;
	} catch (e) {   }
	return out;
}

 
function PSInputClear(input) {
	if (!input) return;
	input.value = "";
	try {
		input.dispatchEvent(new InputEvent("input"));
	} catch (e) {
		
	}
}


 
function PSHookWhen(mod, name, prio, hook) {
	const attempt = () => {
		try {
			mod.hookFunction(name, prio, hook);
			return "ok";
		} catch (e) {
			const msg = (e && e.message) ? String(e.message) : "";
			
			return (msg.indexOf("not found") >= 0 || msg.indexOf("is not object") >= 0) ? "wait" : e;
		}
	};
	const first = attempt();
	if (first === "ok") return;
	if (first !== "wait") { PSErr("hook " + name + " 失败", first); return; }
	const startAt = PSNow();
	const timer = setInterval(() => {
		const r = attempt();
		if (r === "ok") { clearInterval(timer); return; }
		if (r !== "wait") { clearInterval(timer); PSErr("hook " + name + " 失败", r); return; }
		if (PSNow() - startAt > 120000) {
			clearInterval(timer);
			PSErr("hook " + name + " 失败：2 分钟内目标函数未出现");
		}
	}, 300);
}

function PSActivityNameOf(value) {
	const name=typeof value==="string" ? value : value?.Activity?.Name ?? value?.Name;
	return typeof name==="string" ? name : "";
}

function PSInstallHooks(mod) {
	const safe = (fn) => (...args) => {
		try { return fn(...args); } catch (e) { PSErr(e); }
	};

	
	PSHookWhen(mod,"ChatRoomAllowItem",10,(args,next)=>{
		const result=next(args),data=args[0];
		if (PSWearActive && PSWearActive.C.MemberNumber===data?.MemberNumber && typeof data?.AllowItem==="boolean")
			PSWearActive.allowed=data.AllowItem;
		return result;
	});
	
	let userChat=null;
	PSHookWhen(mod, "ChatRoomSendChat", 10, (args, next) => {
		if (typeof document !== "undefined") {
			const input = document.getElementById("InputChat");
			const raw = input ? input.value : "";
			const t = (raw || "").trim().toLowerCase();
			if (t === "/ps" || t === "/play" || t === "/剧本" || t === "/演出") {
				PSInputClear(input);
				safe(PlayScriptToggle)();
				return;
			}
			const before=userChat, sent={text:null};
			userChat=sent;
			try { return next(args); }
			finally {
				userChat=before;
				if (sent.text) safe(()=>{
					PSStore.ensureAccount(Player.MemberNumber);
					PSTriggerFromText(sent.text,Player.MemberNumber);
				})();
			}
		}
		return next(args);
	});

	 
function PSActivityParts(content) {
	const s = String(content || "");
	const m = /^Chat(Self|Other)-([^-]+)-(.+)$/.exec(s);
	if (!m) return null;
	return { group: m[2], name: m[3], isSelf: m[1] === "Self" };
}
function PSReceivedInteraction(data) {
	const me=Player.MemberNumber, dict=Array.isArray(data.Dictionary)?data.Dictionary:[];
	const target=dict.find(d=>d && !d.Index && (d.TargetCharacter!=null ||
		["TargetCharacter","TargetCharacterName","DestinationCharacter","DestinationCharacterName"].includes(d.Tag)));
	if ((target?.TargetCharacter ?? target?.MemberNumber)!==me) return;
	const parts=PSActivityParts(data.Content);
	const group=dict.find(d=>d?.FocusGroupName)?.FocusGroupName || dict.find(d=>d?.AssetGroupName)?.AssetGroupName || parts?.group;
	const action=dict.find(d=>d?.ActivityName)?.ActivityName || parts?.name;
	const source=PSCharObjectOf(data.Sender);
	if (source && group && action) PSInteractDispatch(source,Player,action,PSActBaseGroup(group));
}


	PSHookWhen(mod, "ChatRoomMessage", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const data = args[0];
			if (!data || typeof data.Sender !== "number") return;
			if (typeof Player !== "undefined" && Player && data.Sender === Player.MemberNumber) return;
			if (data.Type === "Hidden") { PSOnHidden(data); return; }   
			if (data.Type === "Activity") { PSReceivedInteraction(data); return; }
			if (data.Type !== "Chat" && data.Type !== "Whisper" && data.Type !== "Emote") return;
			const txt = data.Content;
			if (txt && String(txt).trim()) PSTriggerFromText(String(txt), data.Sender);
		})();
		return res;
	});

	
	PSHookWhen(mod, "ServerSend", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const ch = args[0], data = args[1];
			if (userChat && ch==="ChatRoomChat" && ["Chat","Whisper","Emote"].includes(data?.Type) && typeof data.Content==="string")
				userChat.text=data.Content.trim();
			
			if (ch === "ChatRoomCharacterUpdate" || ch === "ChatRoomCharacterItemUpdate") {
				PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS);
				const C=typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter) && ChatRoomCharacter.find(c=>ch==="ChatRoomCharacterUpdate"?c.CharacterID===data.ID:c.MemberNumber===data.Target);
				if (C) PSWatchCharacter(C,Player.MemberNumber,true,ch==="ChatRoomCharacterItemUpdate"?data.Group:null);
			}
		})();
		return res;
	});

	
	PSHookWhen(mod, "ChatRoomLeave", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			
			PSResetRelays(true);
			PSRoomRelogArmed = null;
			PSEnterHistory.clear(); PSItemSnaps.clear();
			if (PSRuns.size) PSAbortCore(PSLeaveNodeActive === true, "noroom");
			if (PSQueue.length) PSQueue = [];
		})();
		return res;
	});

	
	
	PSHookWhen(mod, "ActivityAllowedForGroup", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const C = args[0];
			const entries = PSActEntriesFor(C,args[1]);
			if (entries.length && Array.isArray(res)) {
				PSLog("动作面板注入", entries.length, "条（部位:", C && C.FocusGroup && C.FocusGroup.Name, "）");
				for (const e of entries) res.push(e);
			}
		})();
		return res;
	});

	
	
	PSHookWhen(mod, "DialogActivityClick", 10, (args, next) => {
		const C = args[0];
		const clicked = args[1];
		if (clicked && clicked.__psCustom && clicked.__psScriptId) {
			safe(() => {
				const sc = PSFindScript(clicked.__psScriptId);
				if (sc && sc.enabled!==false && PSEntryEnabled(sc,clicked.__psEntryId) && PSLocalItemEligible(sc)) {
					const num=C?.MemberNumber ?? Player.MemberNumber;
					const data={name:clicked.__psLabel,group:clicked.__psActionGroup || clicked.Group,panelGroup:clicked.Group,isSelf:num===Player.MemberNumber};
					if (clicked.Group && C?.FocusGroup && C.FocusGroup.Name!==clicked.Group) return;
					if (Number.isInteger(clicked.__psIndex)) {
						PSDispatchTriggered({type:"action",char:num,scriptId:sc.id,entryId:clicked.__psEntryId || "",index:clicked.__psIndex,data});
					} else {
						if (clicked.Group && PSActResolveGroup(sc,sc.actionGroup,clicked.Group)!==data.group) return;
						PSFire(sc.id,{senderNum:Player.MemberNumber,targetNum:num,event:{kind:"action",data}});
					}
					
					try {
						if (typeof DialogLeave === "function" &&
							typeof CurrentScreen !== "undefined" && CurrentScreen === "ChatRoom") {
							DialogLeave();
						}
					} catch (e) {   }
				}
			})();
			return;
		}
		return next(args);
	});

	
	PSInstallActivityButtonHook(mod);

	
	
	PSHookWhen(mod, "LoginResponse", 10, (args, next) => {
		const C = args[0];
		
		
		if (C && typeof C === "object") {
			PSStore.lastLoginData = C;
			try {
				const keys = PSMeasureDataSize(C);
				let total = 0, selfBytes = 0;
				for (const k of Object.keys(keys)) {
					const b = keys[k];
					if (!isNaN(b)) {
						total += b;
						if (k === PSStore.cloudKey) selfBytes = b;
					}
				}
				PSStore.lastAccountSnapshot = { total, self: selfBytes, keys };
			} catch (e) {   }
		}
		const res = next(args);
		safe(() => {
			if (typeof Player !== "undefined" && Player &&
				Number.isInteger(Player.MemberNumber) && Player.MemberNumber > 0) {
				if (!C || typeof C !== "object" || C.MemberNumber !== Player.MemberNumber ||
					!C.ID || !C.Name || !C.AccountName) return;
				const {state:cloudState,ready}=PSStore.readAccount(C);
				const wasBound = PSStore.accountNum === Player.MemberNumber && PSStore.cloudReady;
				if (!ready) PSStore.cloudReady = false;
				PSStore.ensureAccount(Player.MemberNumber, cloudState, ready);
				if (wasBound && ready && !PSStore.state.pendingBio && !PSStore.state.pendingCloud) {
					const merged = PSStore.mergeBio(Player.MemberNumber);
					if (merged > 0) {
						PSStore.save();
						PSLog("BIO 备份：从玩家描述读回", merged, "个剧本");
					}
				}
				if (PSUI.open) PSUIRenderAll();
				PSToast(ready ? PST("toastDataLoaded", PSStore.state ? PSStore.state.scripts.length : 0) : PST("localDraft"));
			}
		})();
		return res;
	});

	
	
	PSHookWhen(mod, "ServerHandleRelog", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			if (res && typeof RelogData === "object" && RelogData && RelogData.ChatRoomName) {
				PSRoomRelogArmed = {room:RelogData.ChatRoomName, at:PSNow()};
			}
		})();
		return res;
	});

	
	PSHookWhen(mod, "ServerRoomJoin", 10, (args, next) => {
		const mark=PSRoomRelogArmed;
		const result=next(args);
		if (mark && args[0]===mark.room && result?.then) {
			const clear=()=>{ if (PSRoomRelogArmed===mark) PSRoomRelogArmed=null; };
			
			result.then(r=>{if (typeof r?.err==="function" ? r.err() : r?.err) clear();},clear);
		}
		return result;
	});

	
	
	
	
	
	
	PSHookWhen(mod, "ChatRoomSync", 10, (args, next) => {
		
		const mark=PSRoomRelogArmed;
		PSRoomRelogArmed=null;
		const reconnecting=!!mark && (!args[0]?.Name || mark.room===args[0].Name) && PSNow()-mark.at<30000;
		const res = next(args);
		const run = safe(() => {
			if (!PSStore.state) return;
			try { PSAbortGoneTargetRuns(); } catch (e) {   }
			if (!reconnecting) { PSEnterHistory.clear(); PSItemSnaps.clear(); PSDurationSuspend(); }
			const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
			
			try { PSWatchAll(); PSItemScan(); PSProbeRoom(); PSItemResumeAll(); } catch (e) {   }
			try { PSNoItemSpread(); PSAutoDeliverBindings(); } catch (e) {   }
			PSDispatchTriggered({ type: "room", char: me, data: { reconnect: !!reconnecting } });
			try {
				const present = [];
				const list = (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter)) ? ChatRoomCharacter : ((typeof Character !== "undefined" && Array.isArray(Character)) ? Character : []);
				for (const c of list) { if (c && Number.isInteger(c.MemberNumber) && c.MemberNumber !== me) present.push(c.MemberNumber); }
				if (present.length) PSDispatchTriggered({ type: "player", char: me, data: { nums: present } });
			} catch (e) {   }
			for (const sc of PSStore.state.scripts) {
				if (sc.enabled === false || !PSLocalItemEligible(sc)) continue;
				if (sc.roomTrigger) {
					if (reconnecting && sc.roomTriggerOnReconnect === false) {
						PSLog("进房触发（重连回房，按设置跳过）：", sc.name);
					} else {
						PSLog("进房触发：", sc.name);
						PSFire(sc.id, { senderNum: me });
					}
				}
				if (sc.playerTrigger && Array.isArray(sc.playerTargets) && sc.playerTargets.length) {
					const inRoom = sc.playerTargets.find((num) => PSTargetInRoom(num));
					if (inRoom) {
						PSLog("进房见到玩家触发：", sc.name, "#" + inRoom);
						PSFire(sc.id, { senderNum: me, targetNum: inRoom });
					}
				}
			}
		});
		if (res && typeof res.then === "function") {
			res.then(() => { run(); }, () => {}).catch(() => {});
			return res;
		}
		run();
		return res;
	});

	
	
	const syncHooks=["ChatRoomSyncCharacter","ChatRoomSyncItem"];
	if (typeof GameVersion!=="string" || !/^R135\b/.test(GameVersion)) syncHooks.push("ChatRoomSyncSingle");
	for (const sync of syncHooks) PSHookWhen(mod, sync, 10, (args, next) => {
		const res = next(args);
		safe(() => {
			PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS);
			const d=args[0],num=d?.Item?.Target ?? d?.Character?.MemberNumber;
			const C=typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter) && ChatRoomCharacter.find(c=>c.MemberNumber===num);
			if (C) PSWatchCharacter(C,d.Source ?? d.SourceMemberNumber,true,d.Item?.Group);
		})();
		return res;
	});

	
	PSHookWhen(mod, "ChatRoomCharacterUpdate", 10, (args, next) => {
		const res = next(args);
		safe(() => { PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS); })();
		return res;
	});

	
	PSHookWhen(mod, "ChatRoomSyncMemberLeave", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			PSRecordMemberLeave(args[0]?.SourceMemberNumber);
			PSItemSnaps.delete(args[0]?.SourceMemberNumber);
			if (args[0]?.SourceMemberNumber) PSDurationSuspend(args[0].SourceMemberNumber);
			PSAbortGoneTargetRuns();
		})();
		return res;
	});

	PSHookWhen(mod, "ChatRoomSyncMemberJoin", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const data = args[0];
			const num = data?.Character?.MemberNumber ?? data?.SourceMemberNumber;
			if (!Number.isInteger(num) || num <= 0 || !PSStore.state) return;
			const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
			if (num === me) return;   
			const joined=typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter) && ChatRoomCharacter.find(c=>c.MemberNumber===num);
			if (joined && Array.isArray(joined.Appearance)) PSWatchCharacter(joined);
			PSScheduleItemCheck(PS_ITEM_CHECK_DEBOUNCE_MS);   
			
			
			const visit=PSRecordMemberJoin(num);
			setTimeout(safe(()=>{
				
				if (PSEnterHistory.get(num)!==visit) return;
				PSDispatchTriggered({type:"player",char:num,data:{num}});
				PSDispatchTriggered({type:"others_enter",char:num,visit,data:{num}});
			}),255);
			for (const sc of PSStore.state.scripts) {
				if (sc.enabled === false || !PSLocalItemEligible(sc)) continue;
				if (sc.playerTrigger && Array.isArray(sc.playerTargets) && sc.playerTargets.includes(num)) {
					PSLog("玩家进房触发：", sc.name, "#" + num);
					PSFire(sc.id, { senderNum: me, targetNum: num });
				}
			}
		})();
		return res;
	});

	
	
	
	
	
	
	PSHookWhen(mod, "ActivityOrgasmStart", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const C = args[0];
			if (!C || typeof C.IsPlayer !== "function" || !C.IsPlayer() || !PSStore.state) return;
			if (!PSCanSend()) return;   
			const me = Player.MemberNumber;
			if (!Number.isInteger(me) || C.MemberNumber !== me) return;
			const ruined = (typeof ActivityOrgasmRuined !== "undefined" && ActivityOrgasmRuined);
			if (!ruined) PSCounterRecordOrgasm();
			PSDispatchTriggered({ type: ruined ? "orgasm_ruined" : "orgasm", char: me, data: { ruined: !!ruined } });
			for (const sc of PSStore.state.scripts) {
				if (sc.enabled === false || !PSLocalItemEligible(sc)) continue;
				if (!ruined && sc.orgasmTrigger) {
					PSLog("高潮触发：", sc.name);
					PSFire(sc.id, { senderNum: me });
				} else if (ruined && sc.orgasmDenyTrigger) {
					PSLog("拒绝高潮触发（毁坏高潮）：", sc.name);
					PSFire(sc.id, { senderNum: me });
				}
			}
		})();
		return res;
	});

	
	
	
	
	const PSInteractLastAt = {};
	function PSInteractDispatch(S, C, actName, group) {
		if (!PSStore.state || !PSCanSend()) return;
		if (!S || !C || !actName || !group) return;
		const me = (typeof Player !== "undefined" && Player && Number.isInteger(Player.MemberNumber)) ? Player.MemberNumber : null;
		if (!me) return;
		const sIsPlayer = !!(S && typeof S.IsPlayer === "function" && S.IsPlayer());
		const cIsPlayer = !!(C && typeof C.IsPlayer === "function" && C.IsPlayer());
		const sNum = (S && Number.isInteger(S.MemberNumber)) ? S.MemberNumber : null;
		const cNum = (C && Number.isInteger(C.MemberNumber)) ? C.MemberNumber : null;
		let target = null, other = null;
		if (cIsPlayer && sNum === me && cNum === me) { target = "myself"; other = me; }
		else if (cIsPlayer && cNum === me && sNum !== null && sNum !== me) { target = "self"; other = sNum; }
		else if (sIsPlayer && sNum === me && cNum > 0 && cNum !== me && (typeof C.IsOnline === "function" ? C.IsOnline() : cIsPlayer)) { target = "others"; other = cNum; }
		if (!target) return;
		if (target === "self" && S && typeof S.IsNpc === "function" && S.IsNpc()) return;
		const key = String(sNum) + ":" + String(cNum) + ":" + group + ":" + actName;
		const now = PSNow();
		if (PSInteractLastAt[key] && now - PSInteractLastAt[key] < 200) return;
		PSInteractLastAt[key] = now;
		PSLog("互动事件：", group, actName, "target=" + target, "other=" + other);
		if (target==="self" && other!==me) PSCounterRecordInteract(group, actName);
		const ev = { type: "interact", char: (target === "self" ? other : me), data: { action: actName, group: group, from: (target === "self" ? other : me), target: target, other: other } };
		if (other !== me) PSRecentInteractions.set(other, { ev, at: now });
		PSDispatchTriggered(ev);
		if (target === "self" && other !== me) {
			for (const sc of PSStore.state.scripts) {
				if (sc.enabled === false || !sc.interactTrigger || !PSLocalItemEligible(sc)) continue;
				if (!PSInteractHas(sc, group, actName)) continue;
				PSLog("互动触发：", sc.name, "#" + (other != null ? other : "?"), actName, "@" + group);
				PSFire(sc.id, { senderNum: other, targetNum: other });
			}
		}
	}

	PSHookWhen(mod, "ActivityEffect", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const S = args[0], C = args[1], A = args[2], Z = args[3];
			PSInteractDispatch(S, C, PSActivityNameOf(A), PSActBaseGroup(Z?.Name || Z || A?.Group?.Name || A?.Group || ""));
		})();
		return res;
	});
	PSHookWhen(mod, "ActivityRun", 10, (args, next) => {
		const res = next(args);
		safe(() => {
			const S = args[0], C = args[1], G = args[2], IA = args[3];
			const act = PSActivityNameOf(IA);
			PSInteractDispatch(S, C, act, PSActBaseGroup(String((G && G.Name) || "")));
		})();
		return res;
	});
}

function PSMain() {
	if (typeof window !== "undefined" && window.PlayScriptInstalled) {
		PSLog("已安装，跳过重复加载");
		return;
	}
	const tryRegister = (tries) => {
		if (typeof bcModSdk === "undefined" || !bcModSdk.registerMod) {
			if (tries > 600) {
				PSErr("等待 bcModSdk 超时（60 秒），mod 未能加载");
				return;
			}
			setTimeout(() => tryRegister(tries + 1), 100);
			return;
		}
		try {
			const mod = bcModSdk.registerMod({
				name: "PlayScript",
				fullName: "PlayScript — 关键词演出脚本引擎",
				version: PS_VERSION,
				repository: "https://github.com/pulsar-catnya/bc-playscript",
			}, { allowReplace: true });
			PSStore.load();
			try { for (const p of PSPackages()) p.lastSeenAt = PSNow(); } catch (e) {   }
			
			try {
				if (typeof Player !== "undefined" && Player && typeof Player.MemberNumber === "number") {
					PSStore.ensureAccount(Player.MemberNumber);
				}
			} catch (e) {   }
			
			PSUI.lang = PSStorage.get("PlayScriptLang") === "en" ? "en" : "zh";
			PSExposeAPI();
			PSInstallHooks(mod);
			if (PSCanSend()) PSWatchAll();
			
			if (PSTimeScanTimer) { clearInterval(PSTimeScanTimer); PSTimeScanTimer = null; }
			try {
				PSTimeScanTimer = setInterval(() => { try { PSTimeTriggerScan(); } catch (e) { PSErr(e); } }, 15000);
			} catch (e) {   }
			
			try {
				if (PSPktTimer) clearInterval(PSPktTimer);
				PSPktTimer = setInterval(() => { try { PSPktPump(); } catch (e) { PSErr(e); } }, 250);
			} catch (e) {   }
			if (typeof window !== "undefined") window.PlayScriptInstalled = true;
			
			try { PSUIDotBuild(); } catch (e) { PSErr("小圆点按钮构建失败", e); }
			PSLog("PlayScript v" + PS_VERSION + " 已加载。聊天室输入 /ps 开关演出脚本浮窗；控制台可用 PlayScriptOpen() / window.PlayScript");
		} catch (e) {
			PSErr("注册 mod 失败", e);
		}
	};
	tryRegister(0);
}





 

const PSText = {
	zh: {
		title: "PlayScript 演出脚本",
		tips: "拖标题栏移动 · 拖右下角拉伸 · 点节点卡片编辑台词 · 聊天里说出关键词自动演出",
		cmd: "聊天室输入 /ps 开关本窗",
		scriptsHeader: "剧本",
		localOnlyBadge: "本地存储",
		bioStorageBadge: "BIO存储",
		itemScriptBadge: "道具剧本",
		clearItemTitle: "清空包含道具剧本",
		clearItemBody: "当前有 {0} 个道具演出剧本（自定义拘束等）。清空会把它们、全部普通剧本，以及接收来的剧本包一起删除，且无法恢复。确定继续吗？",
		clearItemConfirm: "确认清空一切",
		scriptsHint: "点左侧选择剧本",
newFolder: "新建目录",
newSubFolder: "新建子目录",
untitledFolder: "未命名目录",
renameFolder: "重命名",
deleteFolder: "删除目录",
deleteFolderConfirm: "删除这个目录？里面的子目录和剧本会移到上一级。",
folderNamePh: "目录名",
moveTo: "移动到…",
copyTo: "复制到…",
folderPickTitle: "选择目录",
folderPickMove: "移动到目录",
folderPickCopy: "复制到目录",
folderPickMoveFolder: "移动目录到",
rootFolder: "未分组",
folderPickConfirm: "确定",
cancelBtn: "取消",
folderScriptCount: "{0} 个剧本",
folderEmpty: "空目录",
scriptMenuTitle: "剧本操作",
folderMenuTitle: "目录操作",
toastFolderAdded: "已新建目录",
toastFolderDeleted: "目录已删除（剧本已移到上一级）",
toastFolderRenamed: "目录已重命名",
toastMaxFolders: "目录数量已达上限（{0}）",
toastFolderDepth: "目录最多 {0} 层",
toastScriptMoved: "剧本已移动",
toastScriptCopied: "剧本已复制",
		guideBtn: "使用说明",
		newScript: "新建剧本",
		testRun: "手动触发",
		stop: "停止演出",
		exportBtn: "导出",
		exportOneBtn: "导出本剧本",
		importBtn: "导入",
		clearAll: "清空",
		clearAllConfirm: "确认清空",
		langBtn: "EN",
		minimizeTitle: "最小化（再点标题栏恢复）",
		closeTitle: "关闭浮窗",
		resizeTitle: "拖动拉伸窗口",
		editorResizeTitle: "拖动拉宽/收窄设置区",
		scriptSettings: "剧本设置",
		scriptName: "剧本名",
		keyword: "触发关键词",
		keywordPh: "如：天降正义",
		triggerSettings: "触发设置",
		chipOther: "其他",
		editorHint: "点画布顶部的 ▶ 触发块设置触发方式；点台词节点卡片编辑该句；点左侧剧本行回到这里",
		triggerTargetHint: "对指定玩家演出：说「关键词，对方名字/数字ID」或反过来（如「午时已到，瓦提娜」「天降正义 安缇妮」「255225，英雄不朽」「Vatina 在这停顿」），<target> 自动指向该玩家（英文昵称不分大小写）。剧本有用到 <target> 或服装节点「对目标角色」时，找不到该玩家 → 不执行并提示；剧本不用目标时照常触发。防误触：关键词前后必须是空格或符号，紧挨其它文字不会触发（「我喜欢苹果因为它好吃」不触发，「我喜欢 苹果，因为它好吃」触发）",
		triggerNoTarget: "找不到目标玩家：房间里没有「{0}」（名字或数字 ID 不匹配），本句未触发",
		matchMode: "匹配方式",
		matchContains: "包含关键词",
		matchExact: "完全相等",
		caseSensitive: "区分大小写",
		triggerWho: "谁能触发",
		whoSelf: "只有我",
		whoAnyone: "任何人",
		whoOthers: "除我以外",
		cooldown: "冷却（秒，0=关闭）",
		onRetrigger: "演出中再触发",
		retryIgnore: "忽略",
		retryRestart: "重新开始",
		retryQueue: "排队",
		enabled: "启用",
		actTrigger: "动作触发（游戏动作面板）",
		actHint: "点击角色身体部位的动作面板里会显示这个自定义动作，点它即触发本剧本（等同于手动触发）",
		actName: "动作名",
		actNamePh: "例如：即兴演出",
		actGroup: "出现部位",
		actPick: "选择部位…",
		actWinTitle: "选择动作出现部位",
		actCurrent: "当前：{0}",
		actAny: "任意部位",
		actDone: "完成",
		actTarget: "作用目标",
		actTargetSelf: "只能对自己（点自己的面板可见）",
		actTargetOthers: "只能对别人（点别人的面板可见）",
		otherTrigger: "其他触发",
		otherHint: "进房自动演出；见到指定玩家（对方进房 / 你进房时对方已在）也会触发（<target>=对方昵称）",
		roomTrigger: "进入房间触发",
		roomTriggerOnReconnect: "重连回房间时也触发",
		timeTrigger: "根据时间触发",
		timeTriggerHint: "设置一个或多个时间段+时区，当前时间命中即自动触发（只在聊天室内检查，每 15 秒一次）",
		playerTrigger: "见到玩家触发",
		playerTargetId: "玩家数字ID（可多个）",
		orgasmTrigger: "高潮触发",
		orgasmDenyTrigger: "拒绝高潮触发",
		orgasmHint: "自己高潮完成时触发「高潮触发」；被拒绝高潮（=毁坏高潮，如高潮锁「拒绝」模式）时触发「拒绝高潮触发」",
		interactTrigger: "别人对我互动触发",
		interactHint: "别的玩家对你做的互动动作命中时自动触发：先选身体部位，再选该部位上哪些动作会触发（绿格=该部位已有选中动作）",
		interactPick: "选择部位与动作…",
		interactGroupsN: "已选 {0} 个部位 / {1} 个动作",
		interactWinTitle: "选择互动触发部位",
		interactActWinTitle: "选择 {0} 的互动动作",
		interactActHint: "点动作切换选中（绿底=会触发），可多选",
		interactEmpty: "这个部位没有可选互动动作",
		interactBack: "返回部位",
		interactCurrent: "已选 {0} 个动作",
		dupScript: "复制剧本",
		delScript: "删除剧本",
		delScriptConfirm: "确认删除",
		nodeEdit: "台词节点",
		nodeType: "消息类型",
		typeChat: "普通消息",
		typeRp: "RP 动作 (*)",
		typeNarr: "旁白 (**)",
		typeAction: "Action 消息",
		typeLeave: "离开房间",
		leaveHint: "这个节点会让你离开当前房间（不发送任何台词）。通常放在剧本最后，之后的台词不会发出。",
		leavePreview: "离开当前房间（不发送台词）",
		forceLeave: "强行离开",
		forceLeaveHint: "勾选后跳过游戏的离房资格检查（被牵引绳拴住/无法行走/监狱/锁房等受限状态）与缓慢离房，立即离开并切回找房界面",
		typeOutfit: "服装道具变更",
		typeJudge: "判定",
		judgeEdit: "判定设置",
		judgeType: "判定类型",
		judgeCoin: "硬币（正/反）",
		judgeDice: "骰子",
		judgeCoinYesIs: "走「是」的一面",
		judgeCoinHeads: "正面 → 是",
		judgeCoinTails: "反面 → 是",
		judgeDiceExpr: "骰子指令",
		judgeDiceRule: "判定方式",
		judgeDiceThreshold: "阈值",
		judgeGte: "≥ 阈值 → 是",
		judgeLte: "≤ 阈值 → 是",
		judgePlayer: "玩家ID判定",
		judgePlayerHint: "判定当前演出的对方数字ID，按 ID 走不同分支；都不匹配走「其他玩家」。多个ID用逗号/空格分隔",
		judgePlayerIdsPh: "如 12345、67890",
		judgePlayerElse: "其他玩家",
		judgePlayerBranchPh: "分支{0}",
		judgeRelation: "玩家关系判定",
		judgeRelationHint: "按主人→恋人→M→白名单→好友匹配已设置的分支，未命中走其他。结果台词显示最高优先级的实际关系。",
		judgeRoom: "房间人数判定",
		judgeRoomHint: "判定当前房间人数，走第一个「人数在区间内」的分支（含上下限）。例如：2~5、6~10；最多 6 个分支",
		judgeRoomBranchRangeLabel: "{0}~{1}人",
		judgeCount: "次数扳机（触发次数判定）",
		judgeCountHint: "统计剧本触发次数或别人对我互动的次数，按次数区间走对应分支；最多 6 个分支",
		judgeCountSettings: "次数扳机设置",
		judgeCountMode: "统计类型",
		judgeCountScript: "剧本触发次数",
		judgeCountInteract: "互动触发次数",
		judgeCountOrgasm: "高潮次数",
		judgeCountOrgasmHint: "统计本剧本设置「高潮次数」之后玩家新发生的高潮次数（不包含设置前的历史高潮计数）",
		judgeCountNode: "本节点激活次数",
		judgeCountNodeHint: "统计剧本每次演出走到这个判定节点本身的次数；每次经过该节点时计数 +1",
		judgeCountScriptTarget: "统计的剧本",
		judgeCountInteractActions: "统计的互动",
		judgeCountValue: "当前次数",
		judgeCountReset: "手动清零",
		judgeCountAutoReset: "自动清零",
		judgeCountHours: "时",
		judgeCountMinutes: "分",
		judgeCountSeconds: "秒",
		judgeCountBranchRangeLabel: "{0}~{1}次",
		countPickScriptTitle: "选择剧本",
		judgeLottery: "抽奖球",
		judgeLotteryHint: "设置各颜色球数，每次判定从剩余球里无放回随机抽一个；抽完走「抽完」分支。最多红黄蓝绿白紫 6 种颜色，抽完分支不可删除",
		judgeLotterySettings: "抽奖箱设置",
		judgeLotteryTotal: "总球数：{0}",
		judgeLotteryReset: "重置抽奖箱",
		judgeLotteryResetBtn: "手动重置",
		judgeLotteryAutoReset: "自动重置",
		judgeLotteryBranches: "球分支（最多 6 色 + 抽完）",
		judgeLotteryAdd: "添加颜色分支",
		lotteryEmptyLabel: "抽完",
		lotteryEmptyPh: "（抽完分支，点此编辑）",
		lotteryStatusColor: "{0}：已抽{1} / 剩余{2}（配置{3}）",
		lotteryNoBalls: "还没有配置球",
		lotteryColor_red: "红",
		lotteryColor_yellow: "黄",
		lotteryColor_blue: "蓝",
		lotteryColor_green: "绿",
		lotteryColor_white: "白",
		lotteryColor_purple: "紫",
		relOwner: "主人",
		relMaster: "M",
		relLover: "恋人",
		relWhite: "白名单",
		relFriend: "好友",
		relNone: "其他",
		judgeShowResult: "显示判定结果",
		judgeLineType: "结果台词类型",
		judgeDefaultLine: "判定结果：<roll>",
		judgeYesPh: "（是分支，点此编辑）",
		judgeNoPh: "（否分支，点此编辑）",
		judgeDiceBranches: "结果分支（最多 6 个）",
		judgeDiceBranchesHint: "按点数范围走不同分支：1~10 走分支1、11~20 走分支2……添加分支会自动创建并连接一个台词节点",
		judgeBranchAdd: "添加分支",
		judgeBranchMax: "最多只能有 6 个结果分支",
		judgeBranchPh: "（分支{0}，点此编辑）",
		insertRoll: "插入判定结果",
		addJudge: "+ 添加判定",
		connectBtn: "连接…",
		connectDisconnect: "断开",
		connectHint: "连到某个节点作为下一句",
		connectWinTitle: "连接到：{0}",
		connectNone: "未连接",
		connectYes: "是",
		connectNo: "否",
		connectNext: "下一句",
		connectNextLabel: "连接下一句",
		connectPrev: "上一句",
		connectPrevLabel: "连接上一句",
		connectPrevHint: "选一个节点作为当前节点的上一句",
		connectFirstNode: "最上方节点（第一句）",
		connectJudgeBranch: "判定节点（{0}）· {1}",
		connectStopped: "（已断开，不再继续）",
		connectWouldLoop: "这样连接会循环演出刷屏，已取消本次连接",
		scriptKind: "剧本类型",
kindNormal: "普通演出剧本",
kindItem: "道具演出剧本（可随自定义拘束传输）",

	newScriptTitle: "新建剧本",
	newScriptName: "剧本名称",
	newScriptKind: "剧本类型",
	bindItemLabel: "绑定道具",
	bindPick: "选择自制物品",
	bindNone: "未绑定",
	bindChange: "更换",
	bindUnbind: "解除绑定",
	bindRequired: "道具演出剧本必须绑定一个自制（craft）物品",
	bindDuplicate: "该道具已绑定剧本「{0}」（目录：{1}）",
	bindCraftOnly: "要向其他玩家推送道具演出剧本，请先绑定一件 Craft 物品。",
	scaDraft: "未绑定 Craft · 仅供自己调试。绑定 Craft 后才能向其他玩家推送剧本。",
	scaBound: "已绑定 Craft · 仅响应这件物品上匹配的事件 UUID。",
	scaKindLock: "切换为普通剧本或无道具模式前，请先移除所有自定义拘束事件触发条件。",
	bindNoCraft: "没有找到自制物品：先用 /craft 制作一个。",
	bindCurrent: "当前绑定：{0}",
	unfiled: "未分组",
	itemNoItemLabel: "无道具的道具演出剧本",
	itemNoItemHint: "勾选后，接收方不需要身上有绑定的 craft 物品也能保持这个剧本启用；适合治疗药剂这类一次性演出。",
	pkgNoItem: "无道具",
	pkgScriptUninstall: "强制卸载",
	pkgScriptUninstallConfirm: "强制卸载剧本「{0}」？",
itemKindHint: "道具剧本不能发送普通消息或离开房间。推送时对方只接收这一份剧本。",
outfitSafetyLabel: "操作模式",
outfitNoBind: "临时应用需要穿戴绑定物品，且不能替换绑定物品本身。",
outfitSafetyClothes: "只改服装",
outfitSafetyItems: "只改道具",
outfitSafetyAsk: "征求许可",
outfitSafetyTemp: "临时应用",
outfitAskTitle: "是否允许改动外观",
outfitAskBody: "道具剧本请求改动你的外观（服装 / 道具）。同意后才会应用；不同意则跳过这一句。",
outfitAskOk: "允许",
		itemEventLabel: "响应的拘束事件",
itemEventNone: "关闭旧版事件",
itemEventMode: "模式切换（mode）",
itemEventLevel: "档位变化（level）",
itemEventAction: "一次性动作（action）",
itemEventCustom: "自定义（custom）",
itemEventHint: "旧版事件支持 {data.name}、{data.value} 等占位符。关闭后此设置会隐藏。新事件请在入口添加「自定义拘束事件」。",
		typeCall: "调用剧本",
callScriptLabel: "调用的剧本",
callPickNone: "（未选择）",
callModeLabel: "调用方式",
callModeParallel: "并行（立刻继续）",
callModeWait: "等待结束（按出口分支，最长 10 分钟）",
callModeTail: "尾部串联（演完直接接下一个）",
callArgsLabel: "传参 JSON（可选，用 {arg.键名} 取用）",
callBranchEnd: "（到此结束）",
callNoExit: "这个剧本没有可识别的出口（可能成环），无法按出口分支。",
callExitLabel: "出口：{0}",
		triggersTitle: "多触发条件（任一命中即可）",
triggersEmpty: "还没有额外触发条件，只有上面的基础触发。",
triggerAdd: "添加触发条件",
triggerDelete: "删除",
triggerType: "类型",
triggerAsset: "物品（可选）",
triggerField: "字段（可选，如 window / sensitivity）",
triggerDirection: "方向",
triggerDirAny: "任意变化",
triggerDirUp: "上升",
triggerDirDown: "下降",
triggerFrom: "旧值（可选）",
triggerTo: "新值（可选）",
triggerMin: "至少（秒，时长触发）",
handshakeLabel: "握手参数",
triggerHint: "物品字段可从她身上实际穿的物品里查：口球 gagLevel / sensitivity，拘束箱 window / legcuffs / armcuffs / device / structure / harness，跳蛋 prop.Intensity。",
triggerSave: "添加",
trigItemProp: "物品属性变化",
trigGagSensitivity: "口球敏感度变化",
trigGagInflate: "口球自动充气",
trigGagDeflate: "口球自动放气",
trigGagModule: "口球手动换档",
trigWear: "穿上拘束（操作者侧）",
trigRemove: "脱下拘束",
trigDuration: "穿戴时长",
trigScript: "被其他剧本调用",
trigSCA: "自定义拘束事件",
		entryName: "入口 {0}",
entryAdd: "添加入口（新的平行演出链）",
entryDelete: "删除入口",
entryStartFirst: "起点：第一个节点",
		typeVar: "数据（变量）",
		judgeVar: "变量比较",
judgeVarLeft: "左侧变量",
judgeVarRightKind: "右值类型",
judgeVarRightValue: "数值",
judgeVarRightVarOpt: "变量",
judgeVarRightVar: "变量 / 右值",
judgeVarNoBranch: "（不连接，直接结束）",
judgeVarGt: "大于 → 分支",
judgeVarLt: "小于 → 分支",
judgeVarEq: "等于 → 分支",
judgeVarGtPh: "大于分支",
judgeVarLtPh: "小于分支",
judgeVarEqPh: "等于分支",
varOpLabel: "操作",
varOpSet: "设为",
varOpAdd: "增加",
varOpSub: "减少",
varOpRandom: "随机整数",
varOpResetLottery: "重置抽奖奖池",
varOpLastLottery: "记录最后一次抽奖结果",
varNameLabel: "变量名",
varValueLabel: "数值",
varTargetLabel: "重置哪个抽奖节点",
varScopeLabel: "作用域",
varScopeRun: "运行变量（本次演出）",
varScopeScript: "剧本变量",
varScopeFolder: "目录变量",
varScopeGlobal: "全局变量",
		viewList: "列表",
viewCanvas: "画布",
autoLayout: "自动排列",
graphParallel: "并行",
graphHorizontal: "横向",
graphVertical: "纵向",
graphConvert: "转为画布",
graphConfirm: "将原有顺序转为可见连线。转换后仅使用画布，断线即停止，无法切回列表。",
graphNoStart: "入口未连接到可执行节点",
graphExit: "出口",
graphOther: "其他",
graphStart: "开始",
graphTriggers: "{0} 项触发",
graphFit: "适应",
graphLocate: "定位",
graphIn: "放大",
graphOut: "缩小",
graphReset: "实际大小",
graphCopy: "复制",
graphSelected: "选中 {0}",
graphEmpty: "等待输入…",
graphFocus: "专注",
graphExit: "退出专注",
graphLeft: "剧本栏",
graphRight: "属性栏",
graphHelp: "双击空白或将端口拖到空白处添加节点 · 点击连线断开 · 拖动画布平移 · 滚轮缩放 · Shift 框选 · Ctrl+D 复制 · Delete 删除 · F 适应 · G 查找入口 · PageUp / PageDown 切换入口 · 句点定位",
		extraLinksTitle: "附加连线（执行到本节点时顺带执行）",
extraLinksEmpty: "这个剧本没有别的节点可连。",
		undo: "撤销",
redo: "重做",
deleteSelected: "删除选中（{0}）",
wireDeleteHint: "点击删除这条连线",
		legacyPromptTitle: "旧版剧本兼容",
legacyPromptBody: "这个剧本用的是旧版触发设置。\n关键词、进房、见到玩家、时间触发会继续按旧方式工作。\n高潮、互动可以迁移成新版触发入口（独立的并行演出链）。",
legacyPromptNone: "没有可迁移的事件触发，保持旧版即可。",
legacyPromptMappable: "可迁移事件：{0} 条（高潮 / 毁坏高潮 / 互动）",
legacyPromptMigrate: "迁移（{0}）",
legacyPromptKeep: "保持旧版（不再提示）",
legacyPromptLater: "以后再说",
legacyEntryName: "旧版事件",
		trigKeyword: "关键词",
trigRoom: "进房",
trigPlayer: "见到玩家",
trigTime: "时间段",
trigAction: "动作面板(在互动面板新增动作)",
legacyPromptBody: "这个剧本用的是旧版触发设置。\n迁移后，关键词、进房、见到玩家、时间、高潮、互动、动作面板都会变成新版触发入口（独立的并行演出链），旧开关会关闭以避免重复触发。",
legacyPromptMappable: "可迁移触发：{0} 条（关键词 / 进房 / 见到玩家 / 时间 / 高潮 / 互动 / 动作面板）",
		trigKeywordText: "关键词（keyword）",
trigKeywordIds: "",
trigPlayerIds: "玩家 ID（逗号分隔）",
trigPlayerIdsPh: "12345, 67890",
trigTimeRules: "时间段（HH:MM-HH:MM;…）",
trigTimePh: "08:00-12:00;13:00-18:00",
triggerMode: "匹配方式",
keywordContains: "包含",
keywordExact: "完全一致",
		trigActionName: "动作名称",
trigActionGroup: "动作部位",
trigActionTarget: "出现在谁的面板",
		portInHint: "进入（从上一句连过来）",
portOutHint: "出去（往下走）",
portExtraHint: "附加连线（顺带执行）",
portYes: "是",
portNo: "否",
portElse: "其它",
portGt: "大于",
portLt: "小于",
portEq: "等于",
portOut: "下一句",
		saveBtn: "保存",
	createBtn: "创建",
pickItem: "选择物品…",
pickItemEmpty: "这个部位没有可用物品（或游戏数据未加载）。",
triggerOp: "变化逻辑",
trigOpAny: "任意变化",
trigOpIncrease: "增加（新值 > 旧值）",
trigOpDecrease: "减少（新值 < 旧值）",
trigOpFromTo: "从指定值到指定值",
triggerFieldAny: "（任意字段）",
trigRoomHint: "勾选后，掉线自动回到原房间时跳过此条件。主动离开再进房仍会触发。",
		ignoreReconnect: "忽略重连",
actTargetAny: "两边都行（自己 / 别人的面板都可见）",
actGroupAny: "任意部位",
		judgeBranchesSuffix: " 个分支",
judgePeopleSuffix: " 人",
judgeByNodeSuffix: " · 节点计数",
judgeBallsSuffix: " 球",
		nodeDisabledBadge: "已停用（执行到这里会跳过）",
		connectNoPrev: "（没有上一句）",
		insertVar: "插入变量占位符",
varPlaceholderTitle: "变量占位符",
varPlaceholderHint: "演出时替换为该变量的当前数值。",
varPlaceholderRow: "占位符 {var.{0}} 取值自",
varPlaceholderNone: "（选择变量）",
		judgeConnectByPorts: "分支连接请在画布上拖动右侧的端口。",
		trigOrgasm: "高潮触发",
trigOrgasmRuined: "拒绝高潮触发",
trigInteract: "互动触发(BC原版动作/插件自带动作)",
trigTimeAdd: "添加时间段",
timeRuleTzPh: "local / UTC+8 / Asia/Shanghai",
interactTargetLabel: "谁对谁",
interactTargetSelf: "别人对我（对方操作我）",
interactTargetOthers: "我对别人（我操作对方）",
interactActionsLabel: "限定动作（可空）",
interactActionsPh: "ItemArms:Slap; ItemMouth:Kiss",
interactActionsHint: "格式：部位:动作，多个用分号隔开；留空 = 任意互动。",
itemOrgasmHint: "只匹配当前穿戴绑定道具的玩家。高潮和拒绝高潮分别触发对应条件。",
		trigEdit: "编辑",
trigInteractPick: "选择互动动作…",
interactNoActions: "这个部位没有可用动作（或游戏数据未加载）。",
		interactTargetAny: "两边都行",
		judgeTimeWin: "时间区间判定",
		judgeTimeOther: "其他时间",
judgeRulesSuffix: " 段",
		trigTimeRepeat: "时间窗内允许重复触发",
trigTimeRepeatSec: "重复间隔（秒，0=每 15 秒检查一次）",
triggerCooldownLabel: "触发冷却（秒，0=不冷却）",
enterShared:"共享冷却",
enterPlayer:"单人冷却",
enterReturn:"离房后免触发",
enterHint:"单位为秒，0 关闭，最多 86400 秒。共享冷却影响所有人。单人冷却从该玩家上次触发或排队算起。离房后免触发从该玩家最近一次离房算起。所有已开启的冷却都结束后，再次进房才触发。",
		entryRetriggerLabel: "本剧本演出中被触发时的逻辑",
		addNodeBtn: "+ 添加节点",
varsBtn: "检查变量",
varsTitle: "变量检查",
varsEmpty: "还没有任何变量。",
varsScope: "作用域",
varsName: "变量名",
varsValue: "数值",
varsRunOf: "运行中：{0}",
		callByScriptName: "手动输入剧本名",
callNameLabel: "剧本名",
callNamePlaceholder: "填对方提供的剧本名（跨作者协作）",
		varNamePlaceholder: "选择已有变量，或直接输入新变量名",
		callEnvLabel: "变量环境",
callEnvSelf: "被调剧本原位置（用自身目录变量）",
callEnvCaller: "发起调用的剧本（读写调用方目录变量）",
		recvKeepDays: "暂停的包自动清理（天，0=不自动）",
		itemAutoCleanLabel: "自动清理传入的共享道具演出剧本",
		varCurrent: "{0} 当前值：{1}",
		varDeleteBtn: "删除",
closeBtn: "关闭",
		varOpCalc: "计算（多变量）",
varCalcLeftLabel: "写入变量（左值）",
varCalcOpLabel: "运算符",
varCalcRightLabel: "右值",
varCalcKindVar: "变量",
varCalcKindValue: "数值",
varCalcKindRandom: "随机",
varCalcRightVarLabel: "右值变量",
varCalcRightValueLabel: "右值数值",
varCalcMinLabel: "随机最小值",
varCalcMaxLabel: "随机最大值",
varCalcRangeValue: "手动输入",
varCalcRangeVar: "用变量",
		trigOthersEnter: "别人进入房间",
		durationAssetHint: "按资产名、Craft 名和制作者 UID 计时。短暂消失 30 秒内恢复可接续，期间不触发。",
pickItemManual: "手动输入物品名（Craft / 插件）",
pickItemManualPh: "例如 CraftGag 名字",
pickItemUse: "使用此名字",
pickItemWorn: "当前身穿 / 房间里出现的道具（含 Craft / 插件）",
		scanFieldsBtn: "扫描全部字段",
		trigOpToValue: "到指定值",
trigValueAny: "（空=任意）",
		outfitHint: "从房间读取或粘贴 BCX 代码（LZString 或 JSON）。演出时按设置应用，并检查游戏权限。",
		outfitTargetLabel: "应用目标",
		outfitTargetSelf: "对自己",
		outfitTargetTarget: "对目标角色（无目标时=自己）",
		outfitPreview: "服装变更",
		outfitBad: "服装代码无效：解析失败，这句已跳过（请确认粘贴了完整代码、无多余换行）",
		outfitBlocked: "服装应用失败：未成功应用任何内容，这句已跳过",
		outfitBlockedList: "服装应用失败：未成功应用任何内容（{0}），这句已跳过",
		outfitPartial: "服装部分被拦截（{0}）：其余已应用并同步",
		outfitApplied: "已对 {0} 应用服装",
		outfitAppliedSkip: "已对 {0} 应用服装（跳过 {1} 件不支持部位：{2}）",
		outfitAppliedClear: "已对 {0} 应用服装（清空 {1} 个代码未提及的部位）",
		outfitItemsModeLabel: "道具模式",
		outfitItemsModeAdd: "添加（只补上缺失的道具，不碰已有）",
		outfitItemsModeOverride: "覆盖（替换并清掉代码里没有的道具）",
		outfitSelectedOverride: "覆盖（只替换选中部位的道具）",
		outfitTargetGone: "目标角色已不在房间，服装未应用",
		outfitModeLabel: "应用范围",
		outfitBodyLabel: "身体",
		outfitClothesLabel: "服装",
		outfitItemsLabel: "道具",
		outfitCosLabel: "cos道具",
		outfitLocksLabel: "应用锁",
		outfitLocksHint: "勾选后代码里的锁/束缚属性会应用（对别人时走游戏权限校验，锁归属记为你）；不勾选则只换物品不带锁",
		outfitPickLabel: "道具部位",
		outfitPickBtn: "选择部位…",
		outfitGroupsAll: "全部组",
		outfitGroupsN: "已选 {0} 组",
		outfitWinTitle: "选择要应用的道具部位",
		outfitWinHint: "橙色 = 代码里有道具的部位，绿色 = 要应用的部位，点击切换；添加模式只有代码里有的部位可点，覆盖模式所有格子可点（选中但代码里没有道具的格子会被清空）",
		outfitNone: "按当前设置没有可应用的内容，这句已跳过",
		outfitNeedNode: "请先选中一个服装道具变更节点",
		outfitAll: "全选",
		outfitNoneBtn: "清空",
		nodeDelay: "延时（秒，0=立刻）",
		nodeText: "台词文本",
		nodeEnabled: "启用该句",
		skipJudgeHint: "停用时不做判定。分支只有一个明确去向时继续，有多个去向时只走并行线。",
		insertTime: "插入时间判定",
		timeRuleSection: "时间判定台词（<time>）",
		timeRuleHint: "从上到下匹配，<time>将会替换成第一个满足条件的备选演出句；没有命中 → 替换为空。时间用 24 小时制；时区可填 local、UTC+8、UTC-5:30，或 Asia/Shanghai、America/New_York 等；支持跨午夜（如 22:00~02:00）",
		timeRuleFrom: "开始时间",
		timeRuleTo: "结束时间",
		timeRuleTz: "时区",
		timeRuleText: "替换台词",
		timeRuleTextPh: "时间判定的备选演出句",
		timeRuleAdd: "添加时间段",
		insAfter: "在后面插入",
		insBefore: "在前面插入",
		moveUp: "上移",
		moveDown: "下移",
		delNode: "删除",
		delNodeConfirm: "确认删除",
		nodeHint: "点击节点卡片编辑台词，点「添加节点」新建。",
		triggerLabel: "触发",
		delayNow: "立刻",
		delayChip: "{0}秒",
		addNode: "+ 添加台词",
		nodeEmpty: "还没有台词：点「+ 添加台词」写第一句",
		noScript: "还没有剧本：点工具栏「新建剧本」",
		selectNodeFirst: "先在中间流程里点一个节点",
		statusIdle: "待机中：在聊天里说出触发关键词，演出自动开始",
		statusRunning: "▶ 演出中：「{0}」 第 {1}/{2} 句 · 下一句 {3}s",
		statusRunningMore: "（并行 {0} 个）",
		statusQueued: "排队中：还有 {0} 个剧本待演",
		importTitle: "导入剧本",
		importHint: "粘贴 JSON 或选择文件，检查预览后确认导入。",
		importFromText: "从文本导入",
		importFile: "选择文件",
		importClose: "关闭",
		toastStarted: "▶ 演出开始：「{0}」共 {1} 句",
		toastFinished: "演出结束：「{0}」",
		warnQuotaTitle: "保存失败",
		warnCloudTitle: "云端空间不足",
		saveQuota: "数据保存失败：浏览器存储空间已满（localStorage 配额），剧本只存在内存、刷新/重登会丢失！请清理其它插件的大数据（如 LSCG 备份），控制台 PlayScript.StorageInfo() 可查占用、PlayScript.CleanLSCGBackups() 可清 LSCG 备份",
		cloudTooBig: "剧本数据较大（约 {0} KiB 压缩后，上限 {1} KiB）未上传云端：只保存在本机，换电脑需用「导出/导入」迁移",
		bioTooBig: "BIO 备份放不下（玩家描述上限 10000 字符）：勾选的剧本太多，请减少勾选「在线备份存储」的剧本",
		cloudCapLabel: "每分区上限（KiB，0=不限）",
		cloudCheckBtn: "在线存储空间",
recvBtn: "接收设置",
recvTitle: "剧本包接收设置",
recvMode: "接收模式",
recvSemi: "半自动：好友 / 白名单 / 主从双方 / 恋人（含 BC-AFC 扩展）自动接受，其他人询问",
recvAuto: "全自动：直接接收，不询问",
recvManual: "手动：除免询问来源外，每次都询问",
recvReject: "拒绝：不接收，并回信让对方终止演出",
recvPassive: "被动：不接收，由对方的 PlayScript 演出",
recvMaxPack: "单包上限（字符）",
recvPkgs: "已安装的剧本包",
recvLocalOnly: "仅本机",
recvCloud: "账号存档",
recvQueued: "已排队同步",
recvNoPkg: "暂无已安装的剧本包",
recvRemove: "移除",
recvRemoveConfirm: "移除这个剧本包？对方放在你身上的道具演出会随之停止。",
pkgUntitled: "未命名剧本包",
pkgFrom: "来自 {0}",
pkgBound: "绑定道具 · {0}",
pkgScripts: "{0} 个剧本",
toastPkgInstalled: "已接收剧本包「{0}」",
askTitle: "收到剧本包",
askBody: "「{0}」来自 {1}，包含 {2} 个剧本。是否接收？接收后由你的 PlayScript 演出；选被动则由对方演出。",
askAccept: "接收",
askPassive: "被动（对方演）",
askReject: "拒绝（终止演出）",
		cloudWinTitle: "在线存储空间",
		cloudAccountUsed: "账号估算 / 保护线",
		cloudAccountAvailable: "保护线内剩余",
		cloudSelfUsed: "自有主存档",
		cloudSelfCap: "上限 {0}K",
		cloudExtension: "ExtensionSettings",
		cloudBioUsed: "BIO存储显示",
		cloudBioUsage: "已用 {0} 字符 / 总量 {1}；本插件 {2} 字符",
		cloudDetailTitle: "在线存储空间详细",
		cloudDetailBtn: "在线存储空间详细",
		cloudExportBtn: "导出",
		cloudImportBtn: "导入",
		cloudImportInvalid: "导入失败：无法解析 MD 备份",
		cloudImportDone: "已提交，待重登核对",
		cloudDetailNone: "没有账号数据键",
		cloudKeyPlayScript: "PlayScript（本插件）",
		cloudKeyDescription: "玩家描述（BIO）",
		cloudKeyExtensionSettings: "插件扩展设置（ExtensionSettings）",
		cloudKeyOnlineSharedSettings: "在线共享设置（OnlineSharedSettings）",
		cloudKeyLovership: "恋人关系（Lovership）",
		cloudKeyOwnership: "所有权/主人关系（Ownership）",
		cloudKeyPrivateCharacter: "私有角色（PrivateCharacter）",
		cloudKeyAFC: "AFC 扩展恋人",
		cloudKeyHeartLock: "HeartLock 心锁",
		cloudKeyLSCG: "LSCG",
		cloudKeyWCE: "WCE（{0}）",
		cloudKeyEcho: "Echo（{0}）",
		cloudKeyNested: "{0}",
		cloudKeyOther: "其他（{0}）",
		cloudAccountMissing: "未登录：暂无账号数据",
		cloudAccountPartial: "账号快照缺失：重连或下次登录前加载本插件后补全",
		cloudInfo: "在线存储：账号数据共 {0}K / 上限 {5}K，可用 {1}K；本插件占用 {2}K（上限 {3}K）；ExtensionSettings {4}K",
		cloudInfoNone: "在线存储：暂未收到登录账号数据（登录后重试）；本插件上限 {0}K",
		cloudInfoPartial: "在线存储：账号数据总量会在进行一次重连后补全，或请在下次登录前加载本插件即可登录后补全；本插件占用 {0}K（上限 {1}K）；ExtensionSettings {2}K；账号保护线 {3}K",
		cloudBioLabel: "在线备份存储（编码存 BIO，不进默认在线存储）",
		cloudBioHint: "勾选后该剧本会以编码形式存进玩家描述（BIO，上限 10000 字符），不再占用默认在线存储空间；和存进在线存储空间里的剧本一样不会因为换设备登录而丢失。取消勾选时，剧本确认存进在线存储空间后才会从 BIO 里删掉",
		bioUncheckHold: "云端未确认（未登录或超上限）：刚取消勾选的剧本暂留在 BIO，确认存进在线存储空间后会自动移出",
		toastAborted: "演出已中止：「{0}」",
		toastAbortRoom: "已离开聊天室，演出中止",
		toastBusy: "演出进行中，本次触发已忽略（剧本设置里可改成排队/重新开始）",
		toastQueued: "已排队：「{0}」（第 {1} 位）",
		toastQueueFull: "排队已满（8 个），本次触发丢弃",
		toastCooldown: "冷却中：约 {0} 秒后可再次触发",
		toastNeedRoom: "需要先进入聊天室",
		toastNothing: "当前没有正在进行的演出",
		toastExported: "已导出：复制到剪贴板并下载文件",
		toastExportFail: "导出失败（剪贴板不可用）",
		toastImported: "导入完成：新增 {0} 个，覆盖 {1} 个",
		toastImportBad: "导入失败：不是有效的 PlayScript 数据",
		toastCleared: "已清空全部剧本",
		toastNoSelScript: "请先在左侧选择一个剧本",
		toastMaxScripts: "剧本数量已达上限（{0} 个）",
		toastMaxEntries: "当前剧本的入口已达上限（{0} 个）",
		toastMaxNodes: "台词数量已达上限（{0} 句）",
		toastEmptyText: "这句台词是空的，不会被发送",
		toastEmptyNodes: "「{0}」没有可发送的台词（空台词/已停用）",
		toastKwEmpty: "请先填写触发关键词",
		toastNodeAdded: "已添加台词",
		toastScriptAdded: "已新建剧本",
		toastScriptDeleted: "剧本已删除",
		toastDup: "已复制剧本",
		exportDraft: "导出本机草稿",
		localDraft: "未读取账号主存档，云端与 BIO 同步已暂停。修改仅存本机草稿，请先导出，再于登录前加载插件。",
		toastDataLoaded: "已加载账号剧本数据（{0} 个剧本）",
	},
	en: {
		title: "PlayScript Stage",
		tips: "Drag title to move · drag corner to resize · click a node card to edit · say the keyword in chat to play",
		cmd: "Type /ps in chat to toggle",
		scriptsHeader: "Scripts",
		localOnlyBadge: "Local",
		bioStorageBadge: "BIO",
		itemScriptBadge: "Item script",
		clearItemTitle: "Clear item scripts too?",
		clearItemBody: "You have {0} item script(s) (custom restraints etc). Clearing will delete them, every normal script, and all received packages. This cannot be undone. Continue?",
		clearItemConfirm: "Clear everything",
		scriptsHint: "Select a script on the left",
newFolder: "New folder",
newSubFolder: "New subfolder",
untitledFolder: "Untitled folder",
renameFolder: "Rename",
deleteFolder: "Delete folder",
deleteFolderConfirm: "Delete this folder? Its subfolders and scripts will move up one level.",
folderNamePh: "Folder name",
moveTo: "Move to…",
copyTo: "Copy to…",
folderPickTitle: "Choose folder",
folderPickMove: "Move to folder",
folderPickCopy: "Copy to folder",
folderPickMoveFolder: "Move folder to",
rootFolder: "Ungrouped",
folderPickConfirm: "OK",
cancelBtn: "Cancel",
folderScriptCount: "{0} scripts",
folderEmpty: "Empty",
scriptMenuTitle: "Script actions",
folderMenuTitle: "Folder actions",
toastFolderAdded: "Folder created",
toastFolderDeleted: "Folder deleted (scripts moved up)",
toastFolderRenamed: "Folder renamed",
toastMaxFolders: "Folder limit reached ({0})",
toastFolderDepth: "Folders can be nested at most {0} levels",
toastScriptMoved: "Script moved",
toastScriptCopied: "Script copied",
		guideBtn: "Guide",
		newScript: "New script",
		testRun: "Manual trigger",
		stop: "Stop show",
		exportBtn: "Export",
		exportOneBtn: "Export this script",
		importBtn: "Import",
		clearAll: "Clear all",
		clearAllConfirm: "Confirm clear",
		langBtn: "中文",
		minimizeTitle: "Minimize (click title bar to restore)",
		closeTitle: "Close window",
		resizeTitle: "Drag to resize",
		editorResizeTitle: "Drag to resize the settings panel",
		scriptSettings: "Script settings",
		scriptName: "Script name",
		keyword: "Trigger keyword",
		keywordPh: "e.g. summon",
		triggerSettings: "Trigger settings",
		chipOther: "Other",
		editorHint: "Click the ▶ trigger block at the top of the canvas to edit triggers; click a line card to edit it; click the script row on the left to come back here",
		triggerTargetHint: "Target a player: say \"keyword, name-or-ID\" or the reverse (e.g. \"午时已到，瓦提娜\", \"天降正义 安缇妮\", \"255225，英雄不朽\", \"Vatina 在这停顿\") and <target> points to that player (names are case-insensitive). If the script uses <target> or an outfit node targeting others and no such player exists, the script won't run and a notice is shown; scripts without targets trigger normally. Anti-misfire: the keyword must be surrounded by spaces or punctuation — touching other characters won't trigger",
		triggerNoTarget: "Target not found: no player \"{0}\" in the room — trigger skipped",
		matchMode: "Match mode",
		matchContains: "Contains",
		matchExact: "Exact",
		caseSensitive: "Case sensitive",
		triggerWho: "Triggered by",
		whoSelf: "Only me",
		whoAnyone: "Anyone",
		whoOthers: "Others",
		cooldown: "Cooldown (sec, 0=off)",
		onRetrigger: "Re-trigger while playing",
		retryIgnore: "Ignore",
		retryRestart: "Restart",
		retryQueue: "Queue",
		enabled: "Enabled",
		actTrigger: "Action trigger (game action panel)",
		actHint: "This custom action appears in the action panel when clicking a body part; clicking it triggers this script (same as manual trigger)",
		actName: "Action name",
		actNamePh: "e.g. Improv show",
		actGroup: "Body part",
		actPick: "Pick part…",
		actWinTitle: "Pick body part",
		actCurrent: "Current: {0}",
		actAny: "Any part",
		actDone: "Done",
		actTarget: "Target",
		actTargetSelf: "Self only (visible on own panel)",
		actTargetOthers: "Others only (visible on others' panels)",
		otherTrigger: "Other triggers",
		otherHint: "Auto-play on room enter; also triggers when the target player enters the room or is already in a room you enter (<target> = their nickname)",
		roomTrigger: "Trigger on room enter",
		roomTriggerOnReconnect: "Also trigger when reconnecting back into the room",
		timeTrigger: "Trigger by time",
		timeTriggerHint: "Add one or more time ranges + timezones; the script fires when the current time matches (checked every 15s, only while in a chat room)",
		playerTrigger: "Trigger on seeing player",
		playerTargetId: "Player IDs (multiple ok)",
		orgasmTrigger: "Trigger on orgasm",
		orgasmDenyTrigger: "Trigger on denied orgasm",
		orgasmHint: "Fires when you orgasm; the deny trigger fires only on a ruined orgasm (e.g. orgasm lock deny mode).",
		interactTrigger: "Trigger on others' interactions",
		interactHint: "Fires when another player performs a selected activity on you: pick body parts first, then pick which activities trigger (green cell = part has selections)",
		interactPick: "Pick parts & actions…",
		interactGroupsN: "{0} parts / {1} actions selected",
		interactWinTitle: "Pick interaction trigger parts",
		interactActWinTitle: "Pick activities for {0}",
		interactActHint: "Click an activity to toggle it (green = will trigger); multi-select",
		interactEmpty: "No selectable activities for this part",
		interactBack: "Back to parts",
		interactCurrent: "{0} actions selected",
		dupScript: "Duplicate",
		delScript: "Delete script",
		delScriptConfirm: "Confirm delete",
		nodeEdit: "Line node",
		nodeType: "Message type",
		typeChat: "Chat",
		typeRp: "RP action (*)",
		typeNarr: "Narration (**)",
		typeAction: "Action",
		typeLeave: "Leave room",
		leaveHint: "This node makes you leave the current room (no message is sent). Usually placed last; following lines will not be sent.",
		leavePreview: "Leaves the current room (no message)",
		forceLeave: "Force leave",
		forceLeaveHint: "Bypasses the game's leave restrictions (leashed / can't walk / prison / locked room) and slow-leave, leaving immediately",
		typeOutfit: "Outfit change",
		typeJudge: "Judge",
		judgeEdit: "Judge settings",
		judgeType: "Judge type",
		judgeCoin: "Coin (heads/tails)",
		judgeDice: "Dice",
		judgeCoinYesIs: "Side that means yes",
		judgeCoinHeads: "Heads → yes",
		judgeCoinTails: "Tails → yes",
		judgeDiceExpr: "Dice roll",
		judgeDiceRule: "Rule",
		judgeDiceThreshold: "Threshold",
		judgeGte: "≥ threshold → yes",
		judgeLte: "≤ threshold → yes",
		judgePlayer: "Player ID",
		judgePlayerHint: "Judge the other player's numeric ID and route to matching branch; non-matches go to Other players. Separate multiple IDs with commas/spaces",
		judgePlayerIdsPh: "e.g. 12345, 67890",
		judgePlayerElse: "Other players",
		judgePlayerBranchPh: "Branch {0}",
		judgeRelation: "Relationship",
		judgeRelationHint: "Match configured branches in order of Owner → Lover → M → Whitelist → Friend → Other. The result line shows the highest actual relationship.",
		judgeRoom: "Room population",
		judgeRoomHint: "Judge the current room population, routed to the first branch whose range contains the current count (inclusive). Example: 2–5, 6–10; up to 6 branches",
		judgeRoomBranchRangeLabel: "{0}–{1} players",
		judgeCount: "Trigger counter",
		judgeCountHint: "Count script triggers or interactions from others, then route by count range; up to 6 branches",
		judgeCountSettings: "Trigger counter settings",
		judgeCountMode: "Count type",
		judgeCountScript: "Script triggers",
		judgeCountInteract: "Interaction triggers",
		judgeCountOrgasm: "Orgasm count",
		judgeCountOrgasmHint: "Counts orgasms that happen after this script was set to orgasm counting (does not include the game's historical orgasm count)",
		judgeCountNode: "Node activation count",
		judgeCountNodeHint: "Counts how many times the performance reaches this judge node itself; every pass through this node increments the counter",
		judgeCountScriptTarget: "Script to count",
		judgeCountInteractActions: "Interactions to count",
		judgeCountValue: "Current count",
		judgeCountReset: "Reset",
		judgeCountAutoReset: "Auto reset",
		judgeCountHours: "h",
		judgeCountMinutes: "m",
		judgeCountSeconds: "s",
		judgeCountBranchRangeLabel: "{0}–{1} times",
		countPickScriptTitle: "Pick script",
		judgeLottery: "Lottery balls",
		judgeLotteryHint: "Set the count for each color. Each check draws one ball without replacement from the remaining balls; when none remain it takes the \"empty\" branch. Up to red/yellow/blue/green/white/purple (6 colors); the empty branch cannot be deleted",
		judgeLotterySettings: "Lottery box settings",
		judgeLotteryTotal: "Total balls: {0}",
		judgeLotteryReset: "Reset box",
		judgeLotteryResetBtn: "Reset now",
		judgeLotteryAutoReset: "Auto reset",
		judgeLotteryBranches: "Ball branches (up to 6 colors + empty)",
		judgeLotteryAdd: "Add color branch",
		lotteryEmptyLabel: "Empty",
		lotteryEmptyPh: "(empty branch, click to edit)",
		lotteryStatusColor: "{0}: drawn {1} / left {2} (configured {3})",
		lotteryNoBalls: "No balls configured",
		lotteryColor_red: "Red",
		lotteryColor_yellow: "Yellow",
		lotteryColor_blue: "Blue",
		lotteryColor_green: "Green",
		lotteryColor_white: "White",
		lotteryColor_purple: "Purple",
		relOwner: "Owner",
		relMaster: "M",
		relLover: "Lover",
		relWhite: "Whitelist",
		relFriend: "Friend",
		relNone: "Other",
		judgeShowResult: "Show the result",
		judgeLineType: "Result line type",
		judgeDefaultLine: "Result: <roll>",
		judgeYesPh: "(Yes branch — click to edit)",
		judgeNoPh: "(No branch — click to edit)",
		judgeDiceBranches: "Result branches (max 6)",
		judgeDiceBranchesHint: "Route by roll result: 1~10 → branch 1, 11~20 → branch 2, etc. Adding a branch auto-creates and connects a line node",
		judgeBranchAdd: "Add branch",
		judgeBranchMax: "At most 6 result branches",
		judgeBranchPh: "(Branch {0} — click to edit)",
		insertRoll: "Insert result tag",
		addJudge: "+ Add judge",
		connectBtn: "Connect…",
		connectDisconnect: "Disconnect",
		connectHint: "Connect to a node as the next line",
		connectWinTitle: "Connect to: {0}",
		connectNone: "Not connected",
		connectYes: "Yes",
		connectNo: "No",
		connectNext: "Next",
		connectNextLabel: "Connect next",
		connectPrev: "Previous",
		connectPrevLabel: "Connect previous",
		connectPrevHint: "Choose a node to become this node's previous line",
		connectFirstNode: "Top node (first line)",
		connectJudgeBranch: "Judge ({0}) · {1}",
		connectStopped: "(disconnected, ends here)",
		connectWouldLoop: "This connection would loop the show forever; it was cancelled",
		scriptKind: "Script type",
kindNormal: "Normal show script",
kindItem: "Item show script (travels with a custom restraint)",

	newScriptTitle: "New script",
	newScriptName: "Script name",
	newScriptKind: "Script type",
	bindItemLabel: "Bound item",
	bindPick: "Pick a crafted item",
	bindNone: "Not bound",
	bindChange: "Change",
	bindUnbind: "Unbind",
	bindRequired: "An item show script must be bound to a crafted item",
	bindDuplicate: "That item is already bound to \"{0}\" (folder: {1})",
	bindCraftOnly: "Bind a crafted item to send this script to another player.",
	scaDraft: "No Craft bound · For your own testing only. Bind a crafted item before sending this script to another player.",
	scaBound: "Craft bound · Only matching event UUIDs on this item will trigger the script.",
	scaKindLock: "Remove all custom restraint event triggers before switching to a normal script or item-free mode.",
	bindNoCraft: "No crafted items found. Create one with /craft first.",
	bindCurrent: "Bound: {0}",
	unfiled: "Unfiled",
	itemNoItemLabel: "Item show script without the item",
	itemNoItemHint: "When checked, the receiver does not need to wear the bound crafted item for this script to stay active; useful for one-shot shows such as healing potions.",
	pkgNoItem: "Itemless",
	pkgScriptUninstall: "Force uninstall",
	pkgScriptUninstallConfirm: "Force uninstall script \"{0}\"?",
itemKindHint: "Item scripts cannot send chat messages or leave the room. The recipient receives only this script.",
outfitSafetyLabel: "Operation",
outfitNoBind: "Temporary mode requires the bound item and cannot replace it.",
outfitSafetyItems: "Items only",
outfitSafetyClothes: "Clothing only",
outfitSafetyAsk: "Ask permission",
outfitSafetyTemp: "Temporary",
outfitAskTitle: "Allow appearance change?",
outfitAskBody: "An item script wants to change your appearance (clothes / items). Accept to apply, decline to skip this line.",
outfitAskOk: "Allow",
		itemEventLabel: "Restraint event",
itemEventNone: "Disable legacy event",
itemEventMode: "Mode change (mode)",
itemEventLevel: "Level change (level)",
itemEventAction: "One-shot action (action)",
itemEventCustom: "Custom (custom)",
itemEventHint: "Legacy events support tags such as {data.name} and {data.value}. Disabling this setting hides it. For new events, add a custom restraint event trigger to an entry.",
		typeCall: "Call script",
callScriptLabel: "Target script",
callPickNone: "(none)",
callModeLabel: "Call mode",
callModeParallel: "Parallel (continue now)",
callModeWait: "Wait for end (branch by exit, up to 10 minutes)",
callModeTail: "Tail chain (run then follow)",
callArgsLabel: "Args JSON (optional, use {arg.key})",
callBranchEnd: "(end here)",
callNoExit: "This script has no detectable exits (maybe a loop); cannot branch by exit.",
callExitLabel: "Exit: {0}",
		triggersTitle: "Extra triggers (any match)",
triggersEmpty: "No extra triggers yet; only the basic trigger above.",
triggerAdd: "Add trigger",
triggerDelete: "Delete",
triggerType: "Type",
triggerAsset: "Asset (optional)",
triggerField: "Field (optional, e.g. window / sensitivity)",
triggerDirection: "Direction",
triggerDirAny: "Any change",
triggerDirUp: "Up",
triggerDirDown: "Down",
triggerFrom: "From (optional)",
triggerTo: "To (optional)",
triggerMin: "At least (seconds, duration)",
handshakeLabel: "Handshake number",
triggerHint: "Item fields: gagLevel / sensitivity for the futuristic gag; window / legcuffs / armcuffs / device / structure / harness for the crate; prop.Intensity for vibrators.",
triggerSave: "Add",
trigItemProp: "Item property change",
trigGagSensitivity: "Gag sensitivity change",
trigGagInflate: "Gag auto-inflate",
trigGagDeflate: "Gag auto-deflate",
trigGagModule: "Gag manual change",
trigWear: "Restraint put on (operator side)",
trigRemove: "Restraint taken off",
trigDuration: "Wearing duration",
trigScript: "Called by another script",
trigSCA: "Custom restraint event",
		entryName: "Entry {0}",
entryAdd: "Add entry (new parallel chain)",
entryDelete: "Delete entry",
entryStartFirst: "Start: first node",
		typeVar: "Data (variable)",
		judgeVar: "Variable compare",
judgeVarLeft: "Left variable",
judgeVarRightKind: "Right side",
judgeVarRightValue: "Number",
judgeVarRightVarOpt: "Variable",
judgeVarRightVar: "Variable / right",
judgeVarNoBranch: "(end here)",
judgeVarGt: "Greater → branch",
judgeVarLt: "Less → branch",
judgeVarEq: "Equal → branch",
judgeVarGtPh: "Greater branch",
judgeVarLtPh: "Less branch",
judgeVarEqPh: "Equal branch",
varOpLabel: "Operation",
varOpSet: "Set",
varOpAdd: "Add",
varOpSub: "Subtract",
varOpRandom: "Random integer",
varOpResetLottery: "Reset lottery pool",
varOpLastLottery: "Record last lottery result",
varNameLabel: "Variable",
varValueLabel: "Value",
varTargetLabel: "Lottery node to reset",
varScopeLabel: "Scope",
varScopeRun: "Run (this performance)",
varScopeScript: "Script",
varScopeFolder: "Folder",
varScopeGlobal: "Global",
		viewList: "List",
viewCanvas: "Canvas",
autoLayout: "Auto layout",
graphParallel: "Parallel",
graphHorizontal: "Horizontal",
graphVertical: "Vertical",
graphConvert: "Convert to canvas",
graphConfirm: "Convert the sequence to visible links. This permanently replaces list mode. Disconnected paths stop.",
graphNoStart: "No playable node connected to the entry",
graphExit: "Exit",
graphOther: "Other",
graphStart: "Start",
graphTriggers: "{0} triggers",
graphFit: "Fit",
graphLocate: "Locate",
graphIn: "Zoom in",
graphOut: "Zoom out",
graphReset: "Actual size",
graphCopy: "Duplicate",
graphSelected: "{0} selected",
graphEmpty: "Enter text…",
graphFocus: "Focus",
graphExit: "Restore",
graphLeft: "Scripts",
graphRight: "Inspector",
graphHelp: "Double-click or drag a port to empty space to add a node · Click a wire to remove it · Drag to pan · Wheel to zoom · Shift-drag to select · Ctrl+D duplicate · Delete remove · F fit · G find entry · PageUp / PageDown switch entry · Period to locate",
		extraLinksTitle: "Extra links (run along with this node)",
extraLinksEmpty: "No other nodes to link.",
		undo: "Undo",
redo: "Redo",
deleteSelected: "Delete selected ({0})",
wireDeleteHint: "Click to delete this link",
		legacyPromptTitle: "Legacy script compatibility",
legacyPromptBody: "This script uses the old trigger settings.\nKeyword, room-enter, player-seen and time triggers keep working as before.\nOrgasm and interaction triggers can be migrated into new trigger entries (separate parallel chains).",
legacyPromptNone: "No migratable event triggers; keeping the legacy version is fine.",
legacyPromptMappable: "Migratable events: {0} (orgasm / ruined orgasm / interaction)",
legacyPromptMigrate: "Migrate ({0})",
legacyPromptKeep: "Keep legacy (do not ask again)",
legacyPromptLater: "Later",
legacyEntryName: "Legacy events",
		trigKeyword: "Keyword",
trigRoom: "Room enter",
trigPlayer: "Player seen",
trigTime: "Time range",
trigAction: "Action panel",
legacyPromptBody: "This script uses the old trigger settings.\nAfter migrating, keyword, room-enter, player-seen, time, orgasm, interaction and action-panel triggers become new trigger entries (separate parallel chains); the old switches are turned off to avoid double firing.",
legacyPromptMappable: "Migratable triggers: {0} (keyword / room / player / time / orgasm / interaction / action)",
		trigKeywordText: "Keyword text",
trigPlayerIds: "Player IDs (comma separated)",
trigPlayerIdsPh: "12345, 67890",
trigTimeRules: "Time ranges (HH:MM-HH:MM;…)",
trigTimePh: "08:00-12:00;13:00-18:00",
triggerMode: "Match mode",
keywordContains: "Contains",
keywordExact: "Exact",
		trigActionName: "Action label",
trigActionGroup: "Body part",
trigActionTarget: "Show on whose panel",
		portInHint: "In (from previous)",
portOutHint: "Out (next)",
portExtraHint: "Extra link (run along)",
portYes: "Yes",
portNo: "No",
portElse: "Else",
portGt: ">",
portLt: "<",
portEq: "=",
portOut: "Next",
		saveBtn: "Save",
	createBtn: "Create",
pickItem: "Pick item…",
pickItemEmpty: "No usable item for this part (or game data not loaded).",
triggerOp: "Change logic",
trigOpAny: "Any change",
trigOpIncrease: "Increase (new > old)",
trigOpDecrease: "Decrease (new < old)",
trigOpFromTo: "From value to value",
triggerFieldAny: "(any field)",
trigRoomHint: "Skip automatic reconnects to the same room. Leaving and joining manually still triggers this entry.",
		ignoreReconnect: "Ignore reconnects",
actTargetAny: "Both (own and others panels)",
actGroupAny: "Any part",
		judgeBranchesSuffix: " branches",
judgePeopleSuffix: " players",
judgeByNodeSuffix: " · by node",
judgeBallsSuffix: " balls",
		nodeDisabledBadge: "Disabled (skipped during playback)",
		connectNoPrev: "(no previous node)",
		insertVar: "Insert variable",
varPlaceholderTitle: "Variable placeholders",
varPlaceholderHint: "Replaced with the current value of the variable at playback.",
varPlaceholderRow: "Placeholder {var.{0}} reads",
varPlaceholderNone: "(pick a variable)",
		judgeConnectByPorts: "Connect branches by dragging the right-side ports on the canvas.",
		trigOrgasm: "Orgasm",
trigOrgasmRuined: "Ruined orgasm",
trigInteract: "Interaction",
trigTimeAdd: "Add time range",
timeRuleTzPh: "local / UTC+8 / Asia/Shanghai",
interactTargetLabel: "Who acts on whom",
interactTargetSelf: "Others on me",
interactTargetOthers: "Me on others",
interactActionsLabel: "Actions (optional)",
interactActionsPh: "ItemArms:Slap; ItemMouth:Kiss",
interactActionsHint: "Format: part:action, separated by semicolons; empty = any interaction.",
itemOrgasmHint: "Only the wearer of the bound item can trigger this. Normal and ruined orgasms have separate triggers.",
		trigEdit: "Edit",
trigInteractPick: "Pick interactions…",
interactNoActions: "No available actions for this part (or game data not loaded).",
		interactTargetAny: "Both",
		judgeTimeWin: "Time window",
		judgeTimeOther: "Other times",
judgeRulesSuffix: " ranges",
		trigTimeRepeat: "Allow repeat within window",
trigTimeRepeatSec: "Repeat interval (sec, 0 = every 15s)",
triggerCooldownLabel: "Trigger cooldown (sec, 0 = none)",
enterShared:"Shared cooldown",
enterPlayer:"Per-player cooldown",
enterReturn:"Ignore returns",
enterHint:"Seconds, 0 to disable, maximum 86400. Shared cooldown applies to everyone. Per-player cooldown starts when that player triggers or queues a run. Ignore returns starts at their last exit. All enabled timers must expire before a new arrival can trigger.",
		entryRetriggerLabel: "When retriggered during playback",
		addNodeBtn: "+ Add node",
varsBtn: "Variables",
varsTitle: "Variable inspector",
varsEmpty: "No variables yet.",
varsScope: "Scope",
varsName: "Name",
varsValue: "Value",
varsRunOf: "Running: {0}",
		callByScriptName: "Type script name",
callNameLabel: "Script name",
callNamePlaceholder: "Name provided by the other author",
		varNamePlaceholder: "Pick an existing variable or type a new name",
		callEnvLabel: "Variable environment",
callEnvSelf: "Called script location (its own folder vars)",
callEnvCaller: "Caller script (read/write caller folder vars)",
		recvKeepDays: "Auto-remove paused packages after (days, 0 = never)",
		itemAutoCleanLabel: "Auto-remove imported shared item scripts",
		varCurrent: "{0} current value: {1}",
		varDeleteBtn: "Delete",
closeBtn: "Close",
		varOpCalc: "Calculate (multi-variable)",
varCalcLeftLabel: "Write to variable (left)",
varCalcOpLabel: "Operator",
varCalcRightLabel: "Right value",
varCalcKindVar: "Variable",
varCalcKindValue: "Number",
varCalcKindRandom: "Random",
varCalcRightVarLabel: "Right variable",
varCalcRightValueLabel: "Right number",
varCalcMinLabel: "Random min",
varCalcMaxLabel: "Random max",
varCalcRangeValue: "Manual",
varCalcRangeVar: "Variable",
		trigOthersEnter: "Someone enters the room",
		durationAssetHint: "Matches asset, craft name and creator UID. Brief gaps under 30 seconds preserve progress without firing.",
pickItemManual: "Type item name (craft/plugin)",
pickItemManualPh: "e.g. craft gag name",
pickItemUse: "Use this name",
pickItemWorn: "Worn / present items (incl. craft/plugin)",
		scanFieldsBtn: "Scan all fields",
		trigOpToValue: "To specific value",
trigValueAny: "(empty = any)",
		outfitHint: "Read from the room or paste a BCX code (LZString or JSON). Playback uses the node settings and game permissions.",
		outfitTargetLabel: "Apply to",
		outfitTargetSelf: "Self",
		outfitTargetTarget: "Target (falls back to self)",
		outfitPreview: "Outfit",
		outfitBad: "Invalid outfit code: parse failed, line skipped (make sure the full code was pasted, no stray line breaks)",
		outfitBlocked: "Outfit apply failed: nothing was applied, line skipped",
		outfitBlockedList: "Outfit not applied: nothing could be applied ({0}), line skipped",
		outfitPartial: "Outfit partially blocked ({0}): the rest applied and synced",
		outfitApplied: "Outfit applied to {0}",
		outfitAppliedSkip: "Outfit applied to {0} ({1} unsupported part(s) skipped: {2})",
		outfitAppliedClear: "Outfit applied to {0} ({1} slot(s) not in code cleared)",
		outfitItemsModeLabel: "Items mode",
		outfitItemsModeAdd: "Add (only fill empty slots, leave existing)",
		outfitItemsModeOverride: "Override (replace and remove items not in code)",
		outfitSelectedOverride: "Override (replace only selected slots)",
		outfitTargetGone: "Target has left the room, outfit not applied",
		outfitModeLabel: "Apply scope",
		outfitBodyLabel: "Body",
		outfitClothesLabel: "Clothes",
		outfitItemsLabel: "Items",
		outfitCosLabel: "Cosplay items",
		outfitLocksLabel: "Apply locks",
		outfitLocksHint: "When checked, lock/restraint properties from the code are applied (game permission checks apply for others; lock assigned to you); unchecked = items only, no locks",
		outfitPickLabel: "Item parts",
		outfitPickBtn: "Pick parts…",
		outfitGroupsAll: "All groups",
		outfitGroupsN: "{0} selected",
		outfitWinTitle: "Pick item parts to apply",
		outfitWinHint: "Orange = parts with items in the code, green = parts to apply; click to toggle. Add mode: only code parts are clickable. Override mode: every slot is clickable (a selected slot without a code item will be cleared)",
		outfitNone: "Nothing to apply with the current settings, line skipped",
		outfitNeedNode: "Select an outfit node first",
		outfitAll: "All",
		outfitNoneBtn: "None",
		nodeDelay: "Delay (sec, 0=immediate)",
		nodeText: "Line text",
		nodeEnabled: "Enable this line",
		skipJudgeHint: "A disabled condition is not evaluated. It follows a single unambiguous destination. With multiple destinations, only parallel links run.",
		insertTime: "Insert time tag",
		timeRuleSection: "Time-based line (<time>)",
		timeRuleHint: "Matched top to bottom: <time> is replaced with the first matching alternative line; no match → empty. 24-hour times. Timezone can be local, UTC+8, UTC-5:30, or Asia/Shanghai, America/New_York, etc. Cross-midnight ranges (e.g. 22:00~02:00) are supported",
		timeRuleFrom: "From",
		timeRuleTo: "To",
		timeRuleTz: "Timezone",
		timeRuleText: "Replacement text",
		timeRuleTextPh: "Alternative line for this time slot",
		timeRuleAdd: "Add time range",
		insAfter: "Insert after",
		insBefore: "Insert before",
		moveUp: "Move up",
		moveDown: "Move down",
		delNode: "Delete",
		delNodeConfirm: "Confirm delete",
		nodeHint: "Click a node card in the flow to edit its line. Use Add node to create a new one.",
		triggerLabel: "Trigger",
		delayNow: "now",
		delayChip: "{0}s",
		addNode: "+ Add line",
		nodeEmpty: "No lines yet. Click + Add line to write the first one.",
		noScript: "No scripts yet. Click New script in the toolbar.",
		selectNodeFirst: "Select a node in the flow first",
		statusIdle: "Idle: say a trigger keyword in chat to start the show",
		statusRunning: "▶ Playing: {0} — line {1}/{2}, next in {3}s",
		statusRunningMore: "(+{0} more)",
		statusQueued: "Queued: {0} script(s) waiting",
		importTitle: "Import scripts",
		importHint: "Paste JSON or select a file, then review and confirm.",
		importFromText: "Import from text",
		importFile: "Choose file",
		importClose: "Close",
		toastStarted: "▶ Started: {0} ({1} lines)",
		toastFinished: "Finished: {0}",
		warnQuotaTitle: "Save failed",
		warnCloudTitle: "Cloud space limit",
		saveQuota: "Save failed: browser storage quota exceeded — scripts exist only in memory and will be lost on reload! Clean up large data from other plugins (e.g. LSCG backups); console: PlayScript.StorageInfo() shows usage, PlayScript.CleanLSCGBackups() removes LSCG backups",
		cloudTooBig: "Script data is large (~{0}KB compressed, cap {1}KB) and was not uploaded to the account: stored locally only — use Export/Import to move it",
		bioTooBig: "BIO backup doesn't fit (profile description limit 10000 chars): too many scripts with \"online backup\" checked — uncheck some",
		cloudCapLabel: "Per partition (KiB, 0=unlimited)",
		cloudCheckBtn: "Online storage",
recvBtn: "Receiving",
recvTitle: "Script package receiving",
recvMode: "Receive mode",
recvSemi: "Semi-auto: friends / whitelist / owner / lover (incl. BC-AFC) accepted automatically, others asked",
recvAuto: "Auto: accept everything",
recvManual: "Manual: ask unless the sender is remembered",
recvReject: "Reject: decline and tell the sender to stop the show",
recvPassive: "Passive: decline; the sender performs it themselves",
recvMaxPack: "Max package size (chars)",
recvPkgs: "Installed packages",
recvLocalOnly: "Local only",
recvCloud: "Account storage",
recvQueued: "Sync queued",
recvNoPkg: "No packages installed",
recvRemove: "Remove",
recvRemoveConfirm: "Remove this package? The item show on you will stop with it.",
pkgUntitled: "Untitled package",
pkgFrom: "from {0}",
pkgBound: "Bound items · {0}",
pkgScripts: "{0} script(s)",
toastPkgInstalled: "Package received: {0}",
askTitle: "Incoming script package",
askBody: "{0} from {1} contains {2} script(s). Accept? Accept = your PlayScript performs it; Passive = the sender performs it.",
askAccept: "Accept",
askPassive: "Passive (sender performs)",
askReject: "Reject (stop the show)",
		cloudWinTitle: "Online storage",
		cloudAccountUsed: "Account / safety cap",
		cloudAccountAvailable: "Below safety cap",
		cloudSelfUsed: "Own scripts",
		cloudSelfCap: "cap {0}K",
		cloudExtension: "ExtensionSettings",
		cloudBioUsed: "BIO storage display",
		cloudBioUsage: "Used {0} chars / limit {1}; this plugin {2} chars",
		cloudDetailTitle: "Online storage details",
		cloudDetailBtn: "Online storage details",
		cloudExportBtn: "Export",
		cloudImportBtn: "Import",
		cloudImportInvalid: "Import failed: cannot parse the MD backup",
		cloudImportDone: "Queued, verify after signing in again",
		cloudDetailNone: "No account data keys",
		cloudKeyPlayScript: "PlayScript (this plugin)",
		cloudKeyDescription: "Player description (BIO)",
		cloudKeyExtensionSettings: "Plugin extension settings",
		cloudKeyOnlineSharedSettings: "Online shared settings",
		cloudKeyLovership: "Lovership",
		cloudKeyOwnership: "Ownership",
		cloudKeyPrivateCharacter: "Private character",
		cloudKeyAFC: "AFC extended lovers",
		cloudKeyHeartLock: "HeartLock",
		cloudKeyLSCG: "LSCG",
		cloudKeyWCE: "WCE ({0})",
		cloudKeyEcho: "Echo ({0})",
		cloudKeyNested: "{0}",
		cloudKeyOther: "Other ({0})",
		cloudAccountMissing: "Not logged in: no account data",
		cloudAccountPartial: "Account snapshot missing: reconnect or load this plugin before your next login",
		cloudInfo: "Online storage: account data {0}K / {5}K limit, {1}K available; this plugin uses {2}K (cap {3}K); ExtensionSettings {4}K",
		cloudInfoNone: "Online storage: no account data received yet (try after login); this plugin's cap is {0}K",
		cloudInfoPartial: "Online storage: account total will be filled in after a reconnect, or load this plugin before your next login so it can be captured after login; this plugin uses {0}K (cap {1}K); ExtensionSettings {2}K; account safety cap {3}K",
		cloudBioLabel: "Online backup (encoded into BIO, not in default online storage)",
		cloudBioHint: "When checked, this script is stored encoded in your profile description (BIO, 10000 char limit) instead of the default online storage; like scripts in the online storage, it won't be lost when logging in on another device. When unchecked, it is removed from the BIO only after it is confirmed saved to the online storage",
		bioUncheckHold: "Cloud not confirmed (not logged in or over the cap): the just-unchecked scripts stay in the BIO and will be removed automatically once confirmed in the online storage",
		toastAborted: "Aborted: {0}",
		toastAbortRoom: "Left the chat room, show aborted",
		toastBusy: "A show is running, trigger ignored (set Queue/Restart in script settings)",
		toastQueued: "Queued: {0} (#{1})",
		toastQueueFull: "Queue full (8), trigger dropped",
		toastCooldown: "Cooldown: about {0}s left",
		toastNeedRoom: "Enter a chat room first",
		toastNothing: "No show is running",
		toastExported: "Exported: copied to clipboard and downloaded",
		toastExportFail: "Export failed (clipboard unavailable)",
		toastImported: "Imported: {0} added, {1} replaced",
		toastImportBad: "Import failed: not valid PlayScript data",
		toastCleared: "All scripts cleared",
		toastNoSelScript: "Select a script on the left first",
		toastMaxScripts: "Script limit reached ({0})",
		toastMaxEntries: "Entry limit reached for this script ({0})",
		toastMaxNodes: "Line limit reached ({0})",
		toastEmptyText: "This line is empty and will be skipped",
		toastEmptyNodes: "{0} has no sendable lines (empty/disabled)",
		toastKwEmpty: "Fill in the trigger keyword first",
		toastNodeAdded: "Line added",
		toastScriptAdded: "Script created",
		toastScriptDeleted: "Script deleted",
		toastDup: "Script duplicated",
		exportDraft: "Export local draft",
		localDraft: "Account save unavailable. Cloud and BIO sync paused. Export local drafts before loading the plugin prior to login.",
		toastDataLoaded: "Account data loaded ({0} scripts)",
	},
};

 
function PST(key, ...args) {
	let t = (typeof PSUI !== "undefined" && PSUI && PSUI.lang === "en" && PSText.en && PSText.en[key]) ? PSText.en[key] : PSText.zh[key];
	if (t === undefined) t = String(key);
	if (args.length) {
		for (let i = 0; i < args.length; i++) t = t.replace("{" + i + "}", String(args[i]));
	}
	return t;
}


 

const PSUI = {
	lang: "zh",
	open: false,
	el: null,          
	titleEl: null, toolbarEl: null, bodyEl: null,
	btnCloud: null, cloudCapInp: null,   
	listEl: null, flowEl: null, editorEl: null, statusEl: null, cornerEl: null,
	importEl: null, importTextEl: null, importFileEl: null,
	textareaEl: null,  
	flowCards: [],     
	flowToolbarEl: null,   
	selectedRow: null, flowNameEl: null,   
	actWin:null, actCanvas:null, actChipEl:null, actOpen:false, picker:null,
	outfitWin: null, outfitOpen: false, outfitScriptId: null, outfitNodeId: null,
	outfitCodeGroups: [], outfitPickable: [], outfitBundle: [], outfitSel: [], outfitHover: null,
	outfitTitleEl: null, outfitChipEl: null, outfitCanvas: null,
	interactScriptId:null, interactKind:"script", interactNodeId:null,
	scriptPickWin: null, scriptPickListEl: null, scriptPickScriptId: null, scriptPickNodeId: null,
	countScriptId: null, countNodeId: null, countValueEl: null,
	connectWin: null, connectTitleEl: null, connectListEl: null, connectScriptId: null, connectNodeId: null, connectPort: "next",
	cloudWin: null, cloudTitleEl: null, cloudBodyEl: null,
	cloudDetailWin: null, cloudDetailTitleEl: null, cloudDetailBodyEl: null,
	warnWin: null, warnTitleEl: null, warnBodyEl: null,
	dot: null,
	toastEl: null, toastTimer: null,
	win: { x: null, y: null, w: 1380, h: 810, minimized: false, editorW: 340 },
	dotPos: null,
	folderOpen: {},       
	menuEl: null, menuDocHandler: null,
	textWin: null, textWinTitle: null, textWinInput: null, textWinCb: null,
	askWin: null, askBodyEl: null, askQueue: [], askCurrent: null,
	confirmWin: null, confirmTitleEl: null, confirmBodyEl: null, confirmOkBtn: null, confirmOkCb: null,
	recvWin: null, recvTitleEl: null, recvBodyEl: null, btnRecv: null,
	folderPickWin: null, folderPickTitleEl: null, folderPickListEl: null, folderPickInput: null, folderPick: null,
	selScriptId: null,
	canvasMode: true,   
	selNodeId: null,
	selTrigger: false,   
	drag: null,        
	resize: null,      
	dotDrag: null,     
	nodeDrag: null,    
	armed: {},         
	tickId: null,
	focusRequest: false,
	keyBound: false,
};

function PSStyle(el, obj) {
	for (const k in obj) el.style[k] = obj[k];
}

function PSEl(tag, style, html) {
	const e = document.createElement(tag);
	if (style) PSStyle(e, style);
	if (html !== undefined && html !== null) e.innerHTML = html;
	return e;
}

const PS_ACCENT = "#2ec4b6";
const PS_BG = "#1b1e2b";
const PS_PANEL = "#232838";
const PS_BORDER = "#3a4160";
const PS_TEXT = "#e8e8f0";
const PS_TEXT_DIM = "#9aa0b5";


function PSUISwitch(kind,id,label,checked,change) {
	const input=PSEl("input");
	input.type="checkbox";
	input.className="ps-switch";
	input.checked=checked;
	input.title=label;
	const attr="data-ps-"+kind+"-enabled";
	input.setAttribute(attr,id || "@default");
	input.setAttribute("role","switch");
	input.setAttribute("aria-label",label);
	input.setAttribute("aria-checked",String(checked));
	input.addEventListener("click",ev=>ev.stopPropagation());
	input.addEventListener("change",()=>{
		const editorY=PSUI.editorEl?.scrollTop, flowY=PSUI.flowEl?.scrollTop;
		change(input.checked);
		PSUIRenderAll();
		if (editorY!=null) PSUI.editorEl.scrollTop=editorY;
		if (flowY!=null) PSUI.flowEl.scrollTop=flowY;
		const next=Array.from(PSUI.el?.querySelectorAll?.("["+attr+"]") || []).find(el=>el.getAttribute(attr)===(id || "@default"));
		if (next) {
			next.classList.add("ps-switched");
			next.focus({preventScroll:true});
		}
	});
	return input;
}
function PSUIEnableRow(sc,subject,isEntry) {
	const label=isEntry ? PSIO("启用该入口","Enable this entry") : PST("nodeEnabled");
	const on=subject.enabled!==false;
	const row=PSEl("label",{display:"flex",alignItems:"center",gap:"8px",padding:"7px 10px",marginBottom:"8px",
		borderRadius:"7px",background:on?"#20383f":"#282e40",fontSize:"13px",cursor:"pointer",userSelect:"none"});
	row.appendChild(PSEl("span",{flex:"1",fontWeight:"600",color:PS_TEXT},PSEsc(label)));
	row.appendChild(PSEl("span",{fontSize:"12px",color:on?"#82e4d0":"#c5ccdd"},on?PSIO("已启用","On"):PSIO("已停用","Off")));
	row.appendChild(PSUISwitch(isEntry?"entry":"node",subject.id,label,on,enabled=>{
		if (isEntry) PSEntrySetEnabled(sc,subject.id,enabled);
		else PSUpdateNode(sc.id,subject.id,{enabled});
	}));
	return row;
}

 
function PSBigBtn(label, onClick, opts) {
	opts = opts || {};
	const b = PSEl("button", {
		padding: "10px 16px",
		fontSize: "15px",
		fontWeight: "600",
		fontFamily: "sans-serif",
		background: opts.bg || "#3a4160",
		color: "#ffffff",
		border: "1px solid #ffffff",
		borderRadius: "8px",
		cursor: "pointer",
	}, PSEsc(label));
	b.title = opts.title || "";
	b.addEventListener("click", (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); onClick(); });
	return b;
}

 
function PSSmallBtn(label, onClick, opts) {
	opts = opts || {};
	const b = PSEl("button", {
		padding: "4px 8px",
		fontSize: "12px",
		fontFamily: "sans-serif",
		background: opts.bg || "#2c3350",
		color: "#ffffff",
		border: "1px solid #6a7290",
		borderRadius: "6px",
		cursor: "pointer",
	}, PSEsc(label));
	b.title = opts.title || "";
	b.addEventListener("click", (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); onClick(); });
	return b;
}

 
function PSArm(key, el, confirmLabel, action, cancelOutside = false) {
	const pending = PSUI.armed[key];
	if (pending) {
		pending.cancel();
		if (pending.el === el && Date.now() < pending.until) {
			action();
			return;
		}
	}
	const origText = el.textContent;
	const origBg = el.style.background || "";
	const origBorder = el.style.borderColor || "";
	el.textContent = confirmLabel;
	PSStyle(el, { background: "#e74c3c", borderColor: "#ffb3b3" });
	function outside(e) {
		if (!el.contains(e.target)) cancel();
	}
	function cancel() {
		clearTimeout(t);
		if (cancelOutside) {
			document.removeEventListener("pointerdown", outside, true);
			document.removeEventListener("click", outside, true);
		}
		delete PSUI.armed[key];
		el.textContent = origText;
		PSStyle(el, { background: origBg, borderColor: origBorder });
	}
	const t = setTimeout(cancel, 3000);
	PSUI.armed[key] = { el, cancel, until: Date.now() + 3000 };
	if (cancelOutside) {
		document.addEventListener("pointerdown", outside, true);
		document.addEventListener("click", outside, true);
	}
}

 

function PSToast(msg) {
	if (typeof document === "undefined" || !document.body) { console.log("[PlayScript]", msg); return; }
	try {
		if (!PSUI.toastEl) {
			PSUI.toastEl = document.createElement("div");
			PSUI.toastEl.id = "ps-toast";
			PSStyle(PSUI.toastEl, {
				position: "fixed", left: "16px", top: "16px", zIndex: PSNextZ(),
				background: "#22283a", border: "1px solid " + PS_ACCENT, color: "#d7f7f2",
				borderRadius: "8px", padding: "10px 16px", fontSize: "14px",
				fontFamily: "sans-serif", transition: "opacity .4s", display: "none",
				maxWidth: "420px", pointerEvents: "none",
			});
			document.body.appendChild(PSUI.toastEl);
		}
		PSUI.toastEl.textContent = msg;
		PSUI.toastEl.style.display = "block";
		PSUI.toastEl.style.opacity = "1";
		if (PSUI.toastTimer) clearTimeout(PSUI.toastTimer);
		PSUI.toastTimer = setTimeout(() => {
			PSUI.toastTimer = null;
			if (PSUI.toastEl) PSUI.toastEl.style.display = "none";
		}, 2600);
	} catch (e) {   }
}

 

function PSUIDotClamp(x, y) {
	const vw = window.innerWidth || 1000, vh = window.innerHeight || 700;
	const size = 46;
	return {
		x: Math.min(Math.max(x, 4), Math.max(4, vw - size - 4)),
		y: Math.min(Math.max(y, 4), Math.max(4, vh - size - 4)),
	};
}

function PSUIDotSave() {
	if (!PSStore.state) return;
	PSStore.state.ui.dotPos = PSUI.dotPos;
	PSStore.requestSave();
}

function PSUIDotBuild() {
	if (PSUI.dot || typeof document === "undefined" || !document.body) return;
	let pos = (PSStore.state && PSStore.state.ui && PSStore.state.ui.dotPos) || null;
	if (!pos || typeof pos.x !== "number" || typeof pos.y !== "number") {
		pos = { x: (window.innerWidth || 1000) - 60, y: (window.innerHeight || 700) - 60 };
	}
	const clamped = PSUIDotClamp(pos.x, pos.y);
	PSUI.dotPos = clamped;

	const dot = document.createElement("div");
	dot.id = "ps-dot";
	PSStyle(dot, {
		position: "fixed", left: clamped.x + "px", top: clamped.y + "px",
		width: "46px", height: "46px", borderRadius: "50%",
		background: PS_ACCENT, color: "#0b2623",
		border: "2px solid #ffffff", boxShadow: "0 4px 14px rgba(0,0,0,.5)",
		display: "flex", alignItems: "center", justifyContent: "center",
		fontSize: "20px", fontWeight: "bold", cursor: "pointer",
		zIndex: PSNextZ(), userSelect: "none", fontFamily: "sans-serif",
	});
	dot.textContent = "▶";
	dot.title = "PlayScript（点击开关浮窗，按住拖动）";

	dot.addEventListener("mousedown", (ev) => {
		ev.preventDefault && ev.preventDefault();
		PSUI.dotDrag = { sx: ev.clientX, sy: ev.clientY, ox: PSUI.dotPos.x, oy: PSUI.dotPos.y, moved: false };
		const move = (e) => {
			if (!PSUI.dotDrag) return;
			const dx = e.clientX - PSUI.dotDrag.sx, dy = e.clientY - PSUI.dotDrag.sy;
			if (Math.abs(dx) + Math.abs(dy) > 5) PSUI.dotDrag.moved = true;
			const c = PSUIDotClamp(PSUI.dotDrag.ox + dx, PSUI.dotDrag.oy + dy);
			PSUI.dotPos = c;
			PSStyle(dot, { left: c.x + "px", top: c.y + "px" });
		};
		const up = () => {
			document.removeEventListener("mousemove", move);
			document.removeEventListener("mouseup", up);
			if (!PSUI.dotDrag) return;
			const moved = PSUI.dotDrag.moved;
			PSUI.dotDrag = null;
			if (moved) PSUIDotSave();
			else PlayScriptToggle();
		};
		document.addEventListener("mousemove", move);
		document.addEventListener("mouseup", up);
	});
	document.body.appendChild(dot);
	PSUI.dot = dot;
}

 
let PSModalZ = 1000000;   
function PSNextZ() {
	PSModalZ += 10;
	if (PSModalZ > 2000000000) PSModalZ = 1000010;   
	return String(PSModalZ);
}

 
function PSRaiseWin(el) {
	if (el && el.style) el.style.zIndex = PSNextZ();
}

 

function PSUIWinClamp() {
	const vw = window.innerWidth || 1000, vh = window.innerHeight || 700;
	PSUI.win.w = PSClamp(PSUI.win.w, PS_MIN_WIN_W, Math.max(PS_MIN_WIN_W, vw - 8));
	PSUI.win.h = PSClamp(PSUI.win.h, PS_MIN_WIN_H, Math.max(PS_MIN_WIN_H, vh - 8));
	PSUI.win.x = PSClamp(PSUI.win.x ?? (vw - PSUI.win.w) / 2, 4, Math.max(4, vw - PSUI.win.w - 4));
	PSUI.win.y = PSClamp(PSUI.win.y ?? (vh - PSUI.win.h) / 2, 4, Math.max(4, vh - PSUI.win.h - 4));
}

function PSUIWinSave() {
	if (!PSStore.state) return;
	PSStore.state.ui.win = { x: PSUI.win.x, y: PSUI.win.y, w: PSUI.win.w, h: PSUI.win.h, minimized: PSUI.win.minimized, editorW: PSUI.win.editorW };
	PSStore.requestSave();
}

function PSUIRoot() {
	if (PSUI.el || typeof document === "undefined" || !document.body) return PSUI.el;
	
	if (PSStore.state && PSStore.state.ui && PSStore.state.ui.win) {
		const g = PSStore.state.ui.win;
		if (typeof g.x === "number" && typeof g.y === "number") PSUI.win.x = g.x;
		if (typeof g.y === "number") PSUI.win.y = g.y;
		if (typeof g.w === "number") PSUI.win.w = g.w;
		if (typeof g.h === "number") PSUI.win.h = g.h;
		PSUI.win.minimized = !!g.minimized;
		if (typeof g.editorW === "number") PSUI.win.editorW = g.editorW;
	}
	PSUIWinClamp();

	const el = document.createElement("div");
	el.id = "ps-win";
	PSStyle(el, {
		position: "fixed", left: PSUI.win.x + "px", top: PSUI.win.y + "px",
		width: PSUI.win.w + "px", height: PSUI.win.h + "px",
		zIndex: PSNextZ(), background: PS_BG, border: "2px solid #ffffff",
		borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.6)",
		display: "none", color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px",
		overflow: "hidden",
	});
	PSUI.el = el;

	 
	const title = PSEl("div", {
		display: "flex", alignItems: "center", gap: "8px",
		padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER,
		cursor: "move", userSelect: "none",
	});
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "18px" }, "▶"));
	PSUI.titleText = PSEl("span", { fontWeight: "700", fontSize: "15px", flex: "1" }, PSEsc(PST("title")));
	title.appendChild(PSUI.titleText);
	const minBtn = PSSmallBtn("—", () => PSUIMinimizeToggle(), { title: PST("minimizeTitle") });
	const closeBtn = PSSmallBtn("✕", PlayScriptClose, { title: PST("closeTitle") });
	title.appendChild(minBtn);
	title.appendChild(closeBtn);
	title.addEventListener("mousedown", (ev) => {
		if (ev.target === minBtn || ev.target === closeBtn) return;
		PSUI.drag = { sx: ev.clientX, sy: ev.clientY, ox: PSUI.win.x, oy: PSUI.win.y };
		const move = (e) => {
			if (!PSUI.drag) return;
			PSUI.win.x = PSClamp(PSUI.drag.ox + e.clientX - PSUI.drag.sx, 4, Math.max(4, (window.innerWidth || 1000) - PSUI.win.w - 4));
			PSUI.win.y = PSClamp(PSUI.drag.oy + e.clientY - PSUI.drag.sy, 4, Math.max(4, (window.innerHeight || 700) - PSUI.win.h - 4));
			PSStyle(el, { left: PSUI.win.x + "px", top: PSUI.win.y + "px" });
		};
		const up = () => {
			document.removeEventListener("mousemove", move);
			document.removeEventListener("mouseup", up);
			PSUI.drag = null;
			PSUIWinSave();
		};
		document.addEventListener("mousemove", move);
		document.addEventListener("mouseup", up);
	});
	el.appendChild(title);

	 
	const bar = PSEl("div", {
		display: "flex", flexWrap: "nowrap", overflowX:"auto", whiteSpace:"nowrap", gap: "8px", alignItems: "center",
		padding: "8px 12px", background: "#20243a", borderBottom: "1px solid " + PS_BORDER,
	});
	PSUI.langBtnEl = PSBigBtn(PST("langBtn"), PSUILangToggle);
	PSUI.btnGuide = PSBigBtn(PST("guideBtn"), () => {
		window.open(PS_GUIDE_URL + PSIO("?lang=zh", "?lang=en"), "_blank", "noopener,noreferrer");
	}, { title: PS_GUIDE_URL });
	PSUI.btnNew = PSBigBtn(PST("newScript"), PSUINewScript);
	PSUI.btnTest = PSBigBtn(PST("testRun"), PSUITestRun, { bg: "#2c7a70" });
	PSUI.btnStop = PSBigBtn(PST("stop"), PSStop);
	PSUI.btnExport = PSBigBtn(PST("exportBtn"), PSUIExport);
	PSUI.btnImport = PSBigBtn(PST("importBtn"), PSUIImportToggle);
	const clearBtn = PSBigBtn(PST("clearAll"), () => {
		if (PSItemScriptCount() > 0) { PSUIClearAll(); return; }   
		PSArm("clearall", clearBtn, PST("clearAllConfirm"), () => { PSClearAll(); PSUIRenderAll(); });
	}, { bg: "#7a2c3a" });
	PSUI.btnClear = clearBtn;
	bar.appendChild(PSUI.btnGuide);
	bar.appendChild(PSUI.btnNew);
	bar.appendChild(PSUI.btnTest);
	bar.appendChild(PSUI.btnStop);
	bar.appendChild(PSUI.btnExport);
	bar.appendChild(PSUI.btnImport);
	PSUI.btnDraft = PSBigBtn(PST("exportDraft"), () => {
		const draft = PSStore.readCloud(PSStorage.get(PSStore.baseKey() + ":draft"));
		if (!draft) return PSToast(PST("toastExportFail"));
		const hidden=new Set(draft.folders.filter(f=>f.kind==="hidden").map(f=>f.id));
		PSUIExportDeliver(JSON.stringify({ app:"PlayScript",v:1,scripts:draft.scripts.filter(s=>!s.pkgId&&!hidden.has(s.folderId)),folders:draft.folders.filter(f=>!hidden.has(f.id)) }), "PlayScript-draft-" + PSStore.accountNum + ".txt");
	});
	bar.appendChild(PSUI.btnDraft);
	bar.appendChild(clearBtn);
	bar.appendChild(PSUI.langBtnEl);
	
	PSUI.btnCloud = PSBigBtn(PST("cloudCheckBtn"), () => {
		PSUICloudWinOpen();
		try { console.log("[PlayScript] 在线存储:", JSON.stringify(PSCloudInfo())); } catch (e) {   }
	});
	bar.appendChild(PSUI.btnCloud);
	
	PSUI.btnRecv = PSBigBtn(PST("recvBtn"), () => { PSUIRecvWinOpen(); });
	bar.appendChild(PSUI.btnRecv);
	PSUI.btnVars = PSBigBtn(PST("varsBtn"), () => { PSUIVarWinOpen(); });
	const helpGroup=PSEl("div",{display:"inline-flex",gap:"8px",whiteSpace:"nowrap"});
	PSUI.btnFeedback=PSBigBtn(PSIO("反馈","Feedback"),PSFeedbackOpen);
	helpGroup.appendChild(PSUI.btnVars);
	helpGroup.appendChild(PSUI.btnFeedback);
	bar.appendChild(helpGroup);
	const capWrap = PSEl("span", { display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: PS_TEXT_DIM });
	PSUI.capLabel=PSEl("span", {}, PSEsc(PST("cloudCapLabel")));
	capWrap.appendChild(PSUI.capLabel);
	PSUI.cloudCapInp = document.createElement("input");
	PSUI.cloudCapInp.type = "number";
	PSUI.cloudCapInp.min = "0";
	PSUI.cloudCapInp.step = "1";
	PSUI.cloudCapInp.value = String(PSStore.cloudCapKB());
	PSStyle(PSUI.cloudCapInp, {
		width: "56px", padding: "6px 6px", fontSize: "12px", borderRadius: "6px",
		background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif",
	});
	PSUI.cloudCapInp.addEventListener("change", () => {
		const n = Number(PSUI.cloudCapInp.value);
		PSStore.state.cloudCapKB = (isFinite(n) && n >= 0) ? n : PS_CLOUD_DEFAULT_CAP_KB;
		PSStore.requestSave();
		PSUIRenderAll();
	});
	capWrap.appendChild(PSUI.cloudCapInp);
	bar.appendChild(capWrap);
	PSUI.toolbarEl = bar;
	el.appendChild(bar);

	 
	const body = PSEl("div", {
		display: "flex", flex: "1", minHeight: "0",
		position: "absolute", left: "0", right: "0", top: "104px", bottom: "40px",
	});
	PSUI.listEl = PSEl("div", { width: "224px", minWidth: "224px", overflowY: "auto", background: "#181c2a", borderRight: "1px solid " + PS_BORDER, padding: "8px" });
	PSUI.flowEl = PSEl("div", { flex: "1", minWidth: "0", overflowY: "auto", overflowX: "auto", padding: "10px 14px" });
	const editorW = PSClamp(Number(PSUI.win.editorW) || 340, 300, 900);
	PSUI.win.editorW = editorW;
	PSUI.editorEl = PSEl("div", { width: editorW + "px", minWidth: editorW + "px", overflowY: "auto", background: "#181c2a", borderLeft: "1px solid " + PS_BORDER, padding: "10px" });
	
	const flowCol = PSEl("div", { flex: "1", minWidth: "0", display: "flex", flexDirection: "column", minHeight: "0" });
	PSUI.flowToolbarEl = PSEl("div", { display: "flex", gap: "8px", padding: "8px 14px", borderBottom: "1px solid " + PS_BORDER, background: "#141826", flexShrink: "0" });
	flowCol.appendChild(PSUI.flowToolbarEl);
	flowCol.appendChild(PSUI.flowEl);
	body.appendChild(PSUI.listEl);
	body.appendChild(flowCol);
	
	const editHandle = PSEl("div", { width: "6px", minWidth: "6px", cursor: "ew-resize", background: "#0f1320", borderLeft: "1px solid " + PS_BORDER, borderRight: "1px solid " + PS_BORDER });
	editHandle.title = PST("editorResizeTitle");
	editHandle.addEventListener("mousedown", (ev) => {
		ev.preventDefault && ev.preventDefault();
		ev.stopPropagation && ev.stopPropagation();
		const sx = ev.clientX, sw = PSUI.win.editorW;
		const move = (e) => {
			const w = PSClamp(sw + (sx - e.clientX), 270, Math.min(900,PSUI.win.w-350-(PSUI.listEl.style.display==="none"?0:241)));
			PSUI.win.editorW = w;
			PSStyle(PSUI.editorEl, { width: w + "px", minWidth: w + "px" });
		};
		const up = () => {
			document.removeEventListener("mousemove", move);
			document.removeEventListener("mouseup", up);
			PSUIWinSave();
		};
		document.addEventListener("mousemove", move);
		document.addEventListener("mouseup", up);
	});
	PSUI.editHandle = editHandle;
	body.appendChild(editHandle);
	body.appendChild(PSUI.editorEl);
	PSUI.bodyEl = body;
	el.appendChild(body);

	
 
	const corner = PSEl("div", {
		position: "absolute", right: "2px", bottom: "2px", width: "18px", height: "18px",
		cursor: "nwse-resize", zIndex: "6",
		borderRight: "2px solid #8891b8", borderBottom: "2px solid #8891b8",
	});
	corner.title = PST("resizeTitle");
	corner.addEventListener("mousedown", (ev) => {
		ev.preventDefault && ev.preventDefault();
		PSUI.resize = { sx: ev.clientX, sy: ev.clientY, ow: PSUI.win.w, oh: PSUI.win.h };
		const move = (e) => {
			if (!PSUI.resize) return;
			PSUI.win.w = PSClamp(PSUI.resize.ow + e.clientX - PSUI.resize.sx, PS_MIN_WIN_W, Math.max(PS_MIN_WIN_W, (window.innerWidth || 1000) - 8));
			PSUI.win.h = PSClamp(PSUI.resize.oh + e.clientY - PSUI.resize.sy, PS_MIN_WIN_H, Math.max(PS_MIN_WIN_H, (window.innerHeight || 700) - 8));
			PSStyle(el, { width: PSUI.win.w + "px", height: PSUI.win.h + "px" });
			PSGraphPanels();
		};
		const up = () => {
			document.removeEventListener("mousemove", move);
			document.removeEventListener("mouseup", up);
			PSUI.resize = null;
			PSUIWinSave();
		};
		document.addEventListener("mousemove", move);
		document.addEventListener("mouseup", up);
	});
	el.appendChild(corner);
	PSUI.cornerEl = corner;

	 
	PSUI.statusEl = PSEl("div", {
		position: "absolute", left: "0", right: "0", bottom: "0",
		padding: "8px 12px", background: "#141826", borderTop: "1px solid " + PS_BORDER,
		fontSize: "13px", color: "#9fd8d0",
	});
	el.appendChild(PSUI.statusEl);

	 
	PSUIImportBuild(el);

	 
	if (!PSUI.keyBound && typeof document.addEventListener === "function") {
		PSUI.keyBound = true;
		document.addEventListener("keydown", (e) => {
			if (e.key === "Escape") {
				if (e.isComposing || e.defaultPrevented) return;
				if (PSUI.feedback?.open) { e.preventDefault(); e.stopImmediatePropagation(); PSUI.feedback.close(); return; }
				const dialog = [
					[PSUI.actWin, PSUIActWinClose], [PSUI.triggerDialog?.overlay, PSUI.triggerDialog?.close], [PSUI.menuEl, PSUIMenuClose], [PSUI.confirmWin, PSUIConfirmClose],
					[PSUI.textWin, PSUITextDialogClose], [PSUI.folderPickWin, PSUIFolderPickClose],
					[PSUI.scriptPickWin, PSUIScriptPickClose], [PSUI.cloudDetailWin, PSUICloudDetailWinClose],
					[PSUI.cloudWin, PSUICloudWinClose], [PSUI.warnWin, PSUIWarnWinClose],
					[PSUI.recvWin, PSUIRecvWinClose], [PSUI.connectWin, PSUIConnectWinClose],
				].find(([win]) => win && win.style.display !== "none");
				if (dialog) dialog[1]();
				else if (PSUI.closeEntryNav) PSUI.closeEntryNav(true);
				else if (PSUI.open && PSUI.closeExport) PSUI.closeExport();
				else if (PSUI.open && PSUI.importEl && PSUI.importEl.style.display === "flex") PSUIImportToggle();
				else if (PSUI.outfitOpen) PSUIOutfitWinClose();

				else if (PSUI.open) PlayScriptClose();
				else return;
				e.preventDefault();
				e.stopImmediatePropagation();
			}
		}, true);
	}

	const styles=PSEl("style");
	styles.textContent=`
		#ps-win input.ps-switch {
			appearance:none; -webkit-appearance:none; box-sizing:border-box; display:block; flex:0 0 38px;
			width:38px; height:22px; margin:0; padding:3px; border:0; border-radius:12px; cursor:pointer;
			background:#596681; box-shadow:inset 0 0 0 1px #ffffff24;
		}
		#ps-win input.ps-switch:checked { background:#21b8a4; }
		#ps-win input.ps-switch::before {
			content:""; display:block; width:16px; height:16px; border-radius:50%; background:#fff; box-shadow:0 1px 3px #0006;
		}
		#ps-win input.ps-switch:checked::before { transform:translateX(16px); }
		#ps-win input.ps-switch:hover { filter:brightness(1.12); }
		#ps-win input.ps-switch:focus-visible { outline:2px solid #91f5e4; outline-offset:3px; }
		@media (prefers-reduced-motion:no-preference) {
			@keyframes ps-switch-slide { from { transform:translateX(0); } to { transform:translateX(16px); } }
			#ps-win input.ps-switched::before { animation:ps-switch-slide .15s ease-out reverse; }
			#ps-win input.ps-switched:checked::before { animation-direction:normal; }
		}`;
	el.appendChild(styles);
	document.body.appendChild(el);
	return el;
}

function PSUIMinimizeToggle() {
	PSUI.win.minimized = !PSUI.win.minimized;
	applyMin();
	PSUIWinSave();
	function applyMin() {
		if (!PSUI.bodyEl) return;
		PSUI.bodyEl.style.display = PSUI.win.minimized ? "none" : "flex";
		PSUI.toolbarEl.style.display = PSUI.win.minimized ? "none" : "flex";
		PSUI.statusEl.style.display = PSUI.win.minimized ? "none" : "block";
		PSUI.cornerEl.style.display = PSUI.win.minimized ? "none" : "block";
		if (PSUI.el) PSUI.el.style.height = PSUI.win.minimized ? "auto" : PSUI.win.h + "px";
	}
}

 

 

 
function PSUIMenuClose() {
	if (PSUI.menuEl) {
		try { if (PSUI.menuEl.parentNode) PSUI.menuEl.parentNode.removeChild(PSUI.menuEl); } catch (e) {   }
	}
	PSUI.menuEl = null;
	if (PSUI.menuDocHandler) {
		try { document.removeEventListener("click", PSUI.menuDocHandler); } catch (e) {   }
		PSUI.menuDocHandler = null;
	}
}

 
function PSUIMenuOpen(anchor, items) {
	PSUIMenuClose();
	if (!anchor || typeof document === "undefined" || !document.body) return;
	const menu = PSEl("div", {
		position: "fixed", zIndex: PSNextZ(), minWidth: "150px",
		background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "8px",
		boxShadow: "0 6px 24px rgba(0,0,0,.55)", padding: "4px", fontSize: "13px",
		color: "#ffffff",
	});
	const rect = (anchor.getBoundingClientRect && anchor.getBoundingClientRect()) || { left: 4, bottom: 40 };
	const vw = (typeof window !== "undefined" && window.innerWidth) ? window.innerWidth : 1280;
	const vh = (typeof window !== "undefined" && window.innerHeight) ? window.innerHeight : 800;
	const left = PSClamp(Number(rect.left) || 4, 4, Math.max(4, vw - 180));
	const top = PSClamp((Number(rect.bottom) || 0) + 2, 4, Math.max(4, vh - 140));
	PSStyle(menu, { left: left + "px", top: top + "px" });
	for (const it of items) {
		if (!it) continue;
		const row = PSEl("div", { padding: "7px 10px", borderRadius: "6px", cursor: "pointer", whiteSpace: "nowrap", color: "#ffffff" });
		row.textContent = it.label;
		if (it.danger) row.style.color = "#ff9d9d";
		row.addEventListener("mouseenter", () => { row.style.background = "#2c3452"; });
		row.addEventListener("mouseleave", () => { row.style.background = "transparent"; });
		row.addEventListener("click", (ev) => {
			if (ev && ev.stopPropagation) ev.stopPropagation();
			PSUIMenuClose();
			try { it.onClick(); } catch (e) { PSErr(e); }
		});
		menu.appendChild(row);
	}
	document.body.appendChild(menu);
	PSUI.menuEl = menu;
	PSUI.menuDocHandler = () => PSUIMenuClose();
	
	try {
		setTimeout(() => {
			if (!PSUI.menuDocHandler) return;
			try { document.addEventListener("click", PSUI.menuDocHandler); } catch (e) {   }
		}, 0);
	} catch (e) {   }
}

 
function PSUIMoreBtn(title, onClick) {
	const b = PSEl("button", {
		padding: "2px 7px", fontSize: "14px", lineHeight: "1", borderRadius: "6px",
		background: "transparent", color: PS_TEXT_DIM, border: "1px solid transparent",
		cursor: "pointer", fontFamily: "sans-serif",
	}, "⋯");
	if (title) b.title = title;
	b.addEventListener("click", (ev) => {
		if (ev && ev.stopPropagation) ev.stopPropagation();
		onClick(b);
	});
	return b;
}

 

function PSUITextDialogBuild() {
	if (PSUI.textWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-textwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "340px", zIndex: PSNextZ(), background: PS_BG, border: "2px solid #ffffff",
		borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	PSUI.textWinTitle = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.textWinTitle);
	title.appendChild(PSSmallBtn("✕", () => PSUITextDialogClose(), { title: PST("closeTitle") }));
	win.appendChild(title);
	const body = PSEl("div", { padding: "12px" });
	PSUI.textWinInput = document.createElement("input");
	PSUI.textWinInput.type = "text";
	PSUI.textWinInput.maxLength = 64;
	PSUI.textWinInput.placeholder = PST("folderNamePh");
	PSStyle(PSUI.textWinInput, { width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: "14px", borderRadius: "6px", background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif" });
	body.appendChild(PSUI.textWinInput);
	const bar = PSEl("div", { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "12px" });
	const ok = () => {
		const v = String((PSUI.textWinInput && PSUI.textWinInput.value) || "").trim();
		const cb = PSUI.textWinCb;
		PSUITextDialogClose();
		if (cb && v) { try { cb(v); } catch (e) { PSErr(e); } }
	};
	bar.appendChild(PSBigBtn(PST("cancelBtn"), () => PSUITextDialogClose()));
	bar.appendChild(PSBigBtn(PST("folderPickConfirm"), ok, { bg: "#2c7a70" }));
	body.appendChild(bar);
	win.appendChild(body);
	document.body.appendChild(win);
	PSUI.textWin = win;
}

function PSUITextDialogOpen(title, value, onOk) {
	PSUITextDialogBuild();
	if (!PSUI.textWin) return;
	PSUI.textWinCb = onOk || null;
	if (PSUI.textWinTitle) PSUI.textWinTitle.textContent = title || "";
	if (PSUI.textWinInput) {
		PSUI.textWinInput.value = (value == null) ? "" : String(value);
		try { PSUI.textWinInput.focus(); } catch (e) {   }
	}
	PSRaiseWin(PSUI.textWin);
	PSUI.textWin.style.display = "block";
}

function PSUITextDialogClose() {
	if (PSUI.textWin) PSUI.textWin.style.display = "none";
	PSUI.textWinCb = null;
}

 

function PSUIFolderPickBuild() {
	if (PSUI.folderPickWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-folderpickwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "380px", maxHeight: "72vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.7)",
		display: "none", color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	PSUI.folderPickTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.folderPickTitleEl);
	title.appendChild(PSSmallBtn("✕", () => { PSUIFolderPickClose(); }, { title: PST("closeTitle") }));
	win.appendChild(title);

	const bar = PSEl("div", { display: "flex", gap: "6px", padding: "8px 10px 4px" });
	PSUI.folderPickInput = document.createElement("input");
	PSUI.folderPickInput.type = "text";
	PSUI.folderPickInput.maxLength = 64;
	PSUI.folderPickInput.placeholder = PST("folderNamePh");
	PSStyle(PSUI.folderPickInput, { flex: "1", minWidth: "0", padding: "6px 8px", fontSize: "13px", borderRadius: "6px", background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif" });
	bar.appendChild(PSUI.folderPickInput);
	bar.appendChild(PSSmallBtn("＋ " + PST("newFolder"), () => {
		const nm = String((PSUI.folderPickInput && PSUI.folderPickInput.value) || "").trim();
		if (!nm) return;
		const f = PSFolderAdd(PSUI.folderPick ? PSUI.folderPick.sel : null, nm);
		if (PSUI.folderPickInput) PSUI.folderPickInput.value = "";
		if (f) { if (PSUI.folderPick) PSUI.folderPick.sel = f.id; PSUIFolderPickRender(); }
	}));
	win.appendChild(bar);

	PSUI.folderPickListEl = PSEl("div", { overflowY: "auto", maxHeight: "calc(72vh - 120px)", padding: "4px 10px 8px" });
	win.appendChild(PSUI.folderPickListEl);

	const foot = PSEl("div", { display: "flex", justifyContent: "flex-end", gap: "8px", padding: "8px 10px 10px", borderTop: "1px solid " + PS_BORDER });
	foot.appendChild(PSBigBtn(PST("cancelBtn"), () => { PSUIFolderPickClose(); }));
	foot.appendChild(PSBigBtn(PST("folderPickConfirm"), () => { PSUIFolderPickConfirm(); }, { bg: "#2c7a70" }));
	win.appendChild(foot);

	document.body.appendChild(win);
	PSUI.folderPickWin = win;
}

function PSUIFolderPickOpen(mode, opts) {
	PSUIFolderPickBuild();
	if (!PSUI.folderPickWin) return;
	opts = opts || {};
	PSUI.folderPick = { mode: mode || "move", scriptId: opts.scriptId || null, folderId: opts.folderId || null, sel: null };
	if (PSUI.folderPickTitleEl) {
		PSUI.folderPickTitleEl.textContent = mode === "copy" ? PST("folderPickCopy")
			: (mode === "folder" ? PST("folderPickMoveFolder") : PST("folderPickMove"));
	}
	PSUI.folderPickWin.style.display = "block";
	PSUIFolderPickRender();
}

function PSUIFolderPickClose() {
	if (PSUI.folderPickWin) PSUI.folderPickWin.style.display = "none";
}

function PSUIFolderPickRender() {
	const listEl = PSUI.folderPickListEl;
	const st = PSUI.folderPick;
	if (!listEl || !st) return;
	listEl.innerHTML = "";
	const addRow = (label, id, depth, disabled) => {
		const selected = (st.sel || null) === id;
		const row = PSEl("div", {
			display: "flex", alignItems: "center", gap: "6px", padding: "7px 8px",
			marginLeft: (depth * 12) + "px", marginBottom: "4px", borderRadius: "7px",
			background: selected ? "#2c3452" : "#20263a",
			border: "1px solid " + (selected ? PS_ACCENT : PS_BORDER),
			cursor: disabled ? "default" : "pointer", opacity: disabled ? "0.4" : "1",
		});
		row.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "12px" }, id ? "▶" : "·"));
		row.appendChild(PSEl("div", { flex: "1", minWidth: "0", fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(label)));
		if (id) row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "11px" }, String(PSFolderScripts(id, true).length)));
		if (!disabled) row.addEventListener("click", () => { st.sel = id; PSUIFolderPickRender(); });
		listEl.appendChild(row);
	};
	addRow(PST("rootFolder"), null, 0, false);
	const blocked = (st.mode === "folder" && st.folderId) ? new Set(PSFolderSubtreeIds(st.folderId)) : null;
	const walk = (parentId, depth) => {
		for (const f of PSFolderChildren(parentId)) {
			if (f.kind === "hidden") continue;   
			addRow(f.name, f.id, depth, !!(blocked && blocked.has(f.id)));
			walk(f.id, depth + 1);
		}
	};
	walk(null, 1);
}

function PSUIFolderPickConfirm() {
	const st = PSUI.folderPick;
	if (!st) return;
	const target = st.sel || null;
	if (st.mode === "move" && st.scriptId) PSMoveScriptTo(st.scriptId, target);
	else if (st.mode === "copy" && st.scriptId) {
		const c = PSCopyScriptTo(st.scriptId, target);
		if (c) { PSUISelectScript(c.id); return; }
	} else if (st.mode === "folder" && st.folderId) PSFolderMove(st.folderId, target);
	PSUIFolderPickClose();
	PSUIRenderAll();
}

 

function PSUIScriptRow(sc, depth) {
	const selected = sc.id === PSUI.selScriptId;
	const running = !!PSRunOfScript(sc.id);
	const storage = PSScriptStorage(sc);
	const row = PSEl("div", {
		display: "flex", alignItems: "center", gap: "6px",
		padding: "8px 8px", marginBottom: "6px", borderRadius: "8px",
		marginLeft: (depth * 10) + "px",
		background: selected ? "#2c3452" : "#20263a",
		border: selected ? "1px solid " + PS_ACCENT : "1px solid " + PS_BORDER,
		cursor: "pointer",
	});
	row.title = sc.name;
	const cb = document.createElement("input");
	cb.type = "checkbox";
	cb.checked = sc.enabled !== false;
	cb.addEventListener("change", () => { PSUpdateScript(sc.id, { enabled: cb.checked }); PSUIRenderAll(); });
	cb.addEventListener("click", (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); });
	row.appendChild(cb);
	if (running) row.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "12px" }, "▶"));
	const mid = PSEl("div", { flex: "1", minWidth: "0" });
	const nameEl = PSEl("div", { fontWeight: "600", fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(sc.name));
	if (selected) PSUI.selectedRow = { row, nameEl };
	const kwEl = PSEl("div", { color: PS_TEXT_DIM, fontSize: "12px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc((sc.keyword || "")));
	mid.appendChild(nameEl);
	mid.appendChild(kwEl);
	if (storage === "local") {
		mid.appendChild(PSEl("span", { display: "inline-block", marginTop: "3px", padding: "1px 6px", borderRadius: "6px", fontSize: "10px", background: "#5a2c3a", color: "#ffd9d9", border: "1px solid #b05252" }, PSEsc(PST("localOnlyBadge"))));
	} else if (storage === "bio") {
		mid.appendChild(PSEl("span", { display: "inline-block", marginTop: "3px", padding: "1px 6px", borderRadius: "6px", fontSize: "10px", background: "#c76d07", color: "#fff7e6", border: "1px solid #e8a64a" }, PSEsc(PST("bioStorageBadge"))));
	}
	
	if (sc.kind === "item") {
		mid.appendChild(PSEl("span", { display: "inline-block", marginTop: "3px", marginLeft: "4px", padding: "1px 6px", borderRadius: "6px", fontSize: "10px", background: "#2b3a5a", color: "#cfe0ff", border: "1px solid #4f6a9c" }, PSEsc(PST("itemScriptBadge"))));
	}
	row.appendChild(mid);
	row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "11px" }, String(sc.nodes.length)));
	row.appendChild(PSUIMoreBtn(PST("scriptMenuTitle"), (btn) => {
		PSUIMenuOpen(btn, [
			{ label: PST("moveTo"), onClick: () => PSUIFolderPickOpen("move", { scriptId: sc.id }) },
			{ label: PST("copyTo"), onClick: () => PSUIFolderPickOpen("copy", { scriptId: sc.id }) },
		]);
	}));
	row.addEventListener("click", () => { PSUISelectScript(sc.id); });
	return row;
}

function PSUIFolderRow(f, depth) {
	const wrap = PSEl("div", { marginBottom: "4px" });
	const open = PSUI.folderOpen[f.id] === true;   
	const agg = PSFolderAggState(f.id);
	const row = PSEl("div", {
		display: "flex", alignItems: "center", gap: "6px",
		padding: "7px 6px", borderRadius: "8px", background: "#1e2334",
		border: "1px solid " + PS_BORDER, marginLeft: (depth * 10) + "px",
	});
	const cb = document.createElement("input");
	cb.type = "checkbox";
	cb.checked = agg === "all";
	if (agg === "partial") cb.indeterminate = true;
	cb.title = PST("folderMenuTitle");
	cb.addEventListener("click", (ev) => {
		if (ev && ev.stopPropagation) ev.stopPropagation();
		if (ev && ev.preventDefault) ev.preventDefault();
		const cur = PSFolderAggState(f.id);
		PSFolderSetEnabled(f.id, cur !== "all");
		PSUIRenderAll();
	});
	row.appendChild(cb);
	const arrow = PSEl("span", { width: "14px", textAlign: "center", fontSize: "11px", color: PS_TEXT_DIM, cursor: "pointer", userSelect: "none" }, open ? "▾" : "▸");
	const toggle = () => { PSUI.folderOpen[f.id] = !open; PSUIListBuild(); };
	arrow.addEventListener("click", (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); toggle(); });
	row.appendChild(arrow);
	const nameEl = PSEl("div", { flex: "1", minWidth: "0", fontWeight: "700", fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(f.name));
	nameEl.addEventListener("click", toggle);
	row.appendChild(nameEl);
	const total = PSFolderScripts(f.id, true).length;
	row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "11px" }, total ? String(total) : PSEsc(PST("folderEmpty"))));
	row.appendChild(PSUIMoreBtn(PST("folderMenuTitle"), (btn) => {
		PSUIMenuOpen(btn, [
			{ label: PST("newSubFolder"), onClick: () => PSUITextDialogOpen(PST("newSubFolder"), "", (v) => { const nf = PSFolderAdd(f.id, v); if (nf) { PSUI.folderOpen[f.id] = true; PSUIListBuild(); } }) },
			{ label: PST("renameFolder"), onClick: () => PSUITextDialogOpen(PST("renameFolder"), f.name, (v) => { PSFolderRename(f.id, v); PSUIRenderAll(); }) },
			{ label: PST("moveTo"), onClick: () => PSUIFolderPickOpen("folder", { folderId: f.id }) },
			{ label: PST("deleteFolder"), danger: true, onClick: () => { if (confirm(PST("deleteFolderConfirm"))) { PSFolderDelete(f.id); PSUIRenderAll(); } } },
		]);
	}));
	wrap.appendChild(row);
	if (open) {
		for (const c of PSFolderChildren(f.id)) wrap.appendChild(PSUIFolderRow(c, depth + 1));
		for (const sc of PSStore.state.scripts) if (sc.folderId === f.id) wrap.appendChild(PSUIScriptRow(sc, depth + 1));
	}
	return wrap;
}

function PSUIListBuild() {
	const box = PSUI.listEl;
	if (!box) return;
	PSUI.selectedRow = null;
	box.innerHTML = "";
	const head = PSEl("div", { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 4px 8px", borderBottom: "1px solid " + PS_BORDER, marginBottom: "8px" });
	head.appendChild(PSEl("span", { fontWeight: "700", fontSize: "15px" }, PSEsc(PST("scriptsHeader"))));
	const right = PSEl("div", { display: "flex", alignItems: "center", gap: "6px" });
	right.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, String(PSStore.state.scripts.length)));
	right.appendChild(PSSmallBtn("＋ " + PST("newFolder"), () => {
		PSUITextDialogOpen(PST("newFolder"), "", (v) => { PSFolderAdd(null, v); PSUIRenderAll(); });
	}));
	head.appendChild(right);
	box.appendChild(head);

	const scripts = PSStore.state.scripts;
	const folders = PSFolders();
	if (!scripts.length && !folders.length) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "12px 6px" }, PSEsc(PST("noScript"))));
		return;
	}
	PSStore.refreshCloudInfo();
	
	for (const sc of scripts) if (!sc.folderId || !PSFolderById(sc.folderId)) box.appendChild(PSUIScriptRow(sc, 0));
	for (const f of PSFolderChildren(null)) if (f.kind !== "hidden") box.appendChild(PSUIFolderRow(f, 0));
}


 

function PSUINodeIcon(type) {
	const m = PSTypeMeta[type] || PSTypeMeta.chat;
	return m.icon;
}

function PSUINodeColor(type) {
	const m = PSTypeMeta[type] || PSTypeMeta.chat;
	return m.color;
}

 

 
function PSSCAEditable(sc) {
	return sc?.kind === "item" && sc.graphVersion === 1 && !sc.itemNoItem && !sc.pkgId && !PSScriptHidden(sc);
}

function PSGraphFocusEntry(sc, id, reveal=true) {
	if (!PSEntriesOf(sc).some(en=>(en.id || "")===(id || ""))) return;
	PSUI.selScriptId = sc.id;
	PSUI.selNodeId = null;
	PSUI.selTrigger = true;
	PSUI.canvasMode = PSUIDefaultViewFor(sc);
	if (reveal) {
		PSUI.graphFocus = false;
		PSUI.hideEditor = false;
		if (PSUI.win.w < 970) PSUI.hideScripts = true;
	}
	Object.assign(PSGraphView(sc), { entry: id || "", locate: true });
	if (PSUI.open) {
		if (PSUI.win.minimized) PSUIMinimizeToggle();
		PSUIRenderAll();
	} else PlayScriptOpen();
	PSRaiseWin(PSUI.el);
	PSGraphScrollEntry(id);
	document.getElementById?.("ps-graph")?.focus?.({preventScroll:true});
}

function PSGraphScrollEntry(id) {
	if (!PSUI.editorEl || PSUI.editorEl.style.display==="none") return;
	PSUI.editorEl.scrollTop=0;
	const rows = PSUI.editorEl?.querySelectorAll?.("[data-ps-entry-settings]") || [];
	for (const row of rows) {
		if (row.getAttribute("data-ps-entry-settings") === (id || "@default")) {
			row.scrollIntoView?.({block:"nearest"});
			break;
		}
	}
}

function PSSCACloseSetup() {
	const panel = PSUI.scaSetup;
	if (!panel) return;
	PSUI.scaSetup = null;
	window.removeEventListener?.("keydown", panel.key, true);
	panel.dialog.close?.();
	panel.dialog.remove();
}

function PSSCAOpenSetup({uuid, label}) {
	const state = PSStore.state, account = PSStore.accountNum;
	const valid = () => PSStore.state === state && PSStore.accountNum === account && PSSCAReady({v:1,uuid});
	if (!valid() || typeof document === "undefined" || !document.body) return false;
	PSSCACloseSetup();
	const t = PSIO, title = label || t("自定义拘束事件", "SCA event");
	const lookup = () => state.scripts.filter(PSSCAEditable).flatMap(sc => PSSCAEntries(sc, uuid).map(en => ({sc,en})));
	const matches = lookup();
	if (matches.length === 1) {
		PSGraphFocusEntry(matches[0].sc, matches[0].en.id);
		return true;
	}
	const locate = matches.length > 1;
	const editable = state.scripts.filter(PSSCAEditable);
	const choices = editable.filter(sc => (sc.entries?.length || 0) < PS_MAX_ENTRIES);
	function tag(el, name) { el.setAttribute("data-ps-sca", name); return el; }
	const dialog = tag(PSEl("dialog", {
		margin:"auto", padding:"18px", width:"450px", maxWidth:"calc(100vw - 24px)", maxHeight:"90vh",
		boxSizing:"border-box", overflow:"auto", background:PS_BG, color:PS_TEXT, border:"1px solid "+PS_BORDER,
		borderRadius:"12px", boxShadow:"0 12px 48px #0009", font:"14px/1.55 sans-serif", textAlign:"left"
	}), "setup");
	function line(text, style) {
		const el = PSEl("div", {overflowWrap:"anywhere", ...style});
		el.textContent = text;
		dialog.appendChild(el);
		return el;
	}
	const heading = t("自定义拘束联动", "SCA integration");
	dialog.setAttribute("aria-label", heading);
	line(heading, {fontSize:"17px",fontWeight:"bold"});
	line(title, {marginTop:"12px",color:PS_ACCENT});
	line("UUID · "+uuid, {fontSize:"12px",color:PS_TEXT_DIM,userSelect:"text",marginBottom:"16px"});
	const bar = () => line("", {display:"flex",gap:"8px",flexWrap:"wrap"});
	function button(parent, key, text, fn) {
		const b = tag(PSSmallBtn(text, fn), key);
		PSStyle(b, {padding:"8px 12px",fontSize:"13px"});
		parent.appendChild(b);
		return b;
	}
	const tabs = bar();
	const create = button(tabs, "new", t("新建道具剧本", "New item script"), () => mode(false));
	const append = button(tabs, "existing", t("追加到已有剧本", "Add to existing"), () => mode(true));
	append.disabled = !choices.length;
	if (append.disabled) PSStyle(append, {opacity:"0.5",cursor:"default"});
	if (locate) tabs.style.display = "none";
	const field = line("", {margin:"12px 0 5px"});
	const name = tag(PSUIInput(title.slice(0,64)), "name");
	name.maxLength = 64;
	const options = locate
		? matches.map(({sc,en}, i) => [String(i), sc.name+" · "+(en.name || PST("entryName",1))])
		: choices.map(sc => [sc.id, sc.name+" · "+PSItemBindLabel(sc.itemBind)]);
	const script = tag(PSUISelect(options[0]?.[0] || "", options.map(([v,s]) => '<option value="'+PSEsc(v)+'">'+PSEsc(s)+'</option>').join(""), () => { error.textContent = ""; }), "script");
	for (const el of [name,script]) {
		PSStyle(el, {width:"100%",boxSizing:"border-box"});
		dialog.appendChild(el);
	}
	const hint = line("", {marginTop:"10px",color:PS_TEXT_DIM,fontSize:"13px"});
	const error = tag(line("", {marginTop:"10px",color:"#ff9898"}), "error");
	error.setAttribute("role","alert");
	const actions = bar();
	actions.style.justifyContent = "flex-end";
	button(actions, "cancel", PST("cancelBtn"), PSSCACloseSetup);
	const confirm = button(actions, "confirm", "", submit);
	PSStyle(confirm, {background:PS_ACCENT,color:"#10141f",fontWeight:"bold"});
	let existing;
	function mode(useExisting) {
		existing = locate || useExisting;
		for (const b of [create,append]) {
			const active = (b === append) === existing;
			b.setAttribute("aria-pressed", String(active));
			b.style.flex = "1 1 auto";
			b.style.background = active ? "#235956" : "#2c3350";
			b.style.borderColor = active ? PS_ACCENT : PS_BORDER;
		}
		name.style.display = existing ? "none" : "block";
		script.style.display = existing ? "block" : "none";
		field.textContent = locate ? t("选择要定位的入口", "Choose an entry to open")
			: existing ? t("道具剧本", "Item script") : t("新剧本名称", "New script name");
		(existing ? script : name).setAttribute("aria-label", field.textContent);
		confirm.textContent = locate ? t("定位入口", "Open entry") : existing ? t("追加入口", "Add entry") : t("新建并编辑", "Create and edit");
		hint.textContent = locate ? t("多个入口使用了这个 UUID。", "Multiple entries use this UUID.")
			: t("新入口默认不连线。未绑定 Craft 时只能自己调试，给其他玩家使用前请在剧本中绑定 Craft。", "Connect the new entry on the canvas. You can test it yourself before binding a Craft in the script for use with others.");
		if (!locate && !editable.length) hint.textContent += t(" 暂无可追加入口的道具画布。", " No item canvases have an available entry.");
		if (!locate && choices.length < editable.length) hint.textContent += t(" 已满 "+PS_MAX_ENTRIES+" 个入口的剧本不可追加。", " Scripts with "+PS_MAX_ENTRIES+" entries are full.");
		error.textContent = "";
	}
	function submit() {
		if (PSUI.scaSetup?.dialog !== dialog) return;
		if (!valid()) { PSSCACloseSetup(); return; }
		const current = lookup();
		if (locate) {
			const chosen = matches[Number(script.value)];
			const hit = current.find(m => m.sc === chosen?.sc && m.en.id === chosen.en.id);
			if (hit) { PSSCACloseSetup(); PSGraphFocusEntry(hit.sc, hit.en.id); return; }
		}
		if (locate || current.length) { PSSCAOpenSetup({uuid,label}); return; }
		if (!existing && !name.value.trim()) { error.textContent = t("请填写剧本名称。", "Enter a script name."); return; }
		if (!existing && state.scripts.length >= PS_MAX_SCRIPTS) { error.textContent = PST("toastMaxScripts", PS_MAX_SCRIPTS); return; }
		const sc = existing ? PSFindScript(script.value) : PSAddScript(name.value.trim(), "");
		if (!sc || (existing && (!choices.includes(sc) || !PSSCAEditable(sc)))) {
			error.textContent = t("剧本已不可用。", "Script unavailable.");
			return;
		}
		if (sc.entries?.length >= PS_MAX_ENTRIES) { error.textContent = PST("toastMaxEntries",PS_MAX_ENTRIES); return; }
		const entries = (sc.entries || []).slice();
		
		if (existing && !entries.length) entries.push({
			...sc.graphEntry, id:PSUid("e"), name:PST("entryName",1),
			onRetrigger:sc.onRetrigger, triggers:sc.triggers || []
		});
		const id = PSUid("e");
		entries.push({id, name:title.slice(0,40), startNodeId:null, triggers:[{type:"sca_event",uuid,label}]});
		
		const history = PSHistories.get(sc);
		if (history) history.key = null;
		PSUpdateScript(sc.id, {entries, triggers:[], ...(existing ? {} : {kind:"item", itemBind:null, itemNoItem:false, cooldown:0})});
		PSHistories.get(sc).key = null;
		PSSCACloseSetup();
		PSGraphFocusEntry(sc, id);
	}
	mode(false);
	function key(ev) {
		if (ev.isComposing || (ev.key !== "Escape" && !(ev.key === "Enter" && ev.target === name))) return;
		ev.stopImmediatePropagation();
		ev.preventDefault();
		if (ev.key === "Escape") PSSCACloseSetup(); else submit();
	}
	PSUI.scaSetup = {dialog,key};
	window.addEventListener?.("keydown", key, true);
	dialog.addEventListener("cancel", PSSCACloseSetup);
	document.body.appendChild(dialog);
	if (dialog.showModal) dialog.showModal();
	else { dialog.setAttribute("open",""); PSRaiseWin(dialog); }
	(locate ? script : name).focus?.();
	return true;
}

function PSEntryAdd(sc) {
	if (!sc) return null;
	if (sc.entries?.length >= PS_MAX_ENTRIES) { PSToast(PST("toastMaxEntries", PS_MAX_ENTRIES)); return null; }
	const list = Array.isArray(sc.entries) ? sc.entries.slice() : [];
	if (!list.length) {
		
		list.push({
			id: PSUid("e"), name: PST("entryName", 1),
			...(sc.graphVersion === 1 ? sc.graphEntry : {startNodeId:sc.nodes[0]?.id || null,...(sc.graphEntry?.enabled===false ? {enabled:false} : {})}),
			onRetrigger: sc.onRetrigger,
			triggers: Array.isArray(sc.triggers) ? sc.triggers.slice() : [],
		});
	}
	const startNodeId = sc.graphVersion === 1 ? null : sc.nodes[0]?.id || null;
	const en = { id: PSUid("e"), name: PST("entryName", list.length + 1), startNodeId, triggers: [] };
	list.push(en);
	return PSUpdateScript(sc.id, { entries: list, triggers: [] }) ? en : null;
}

function PSEntryUpdate(sc, entryId, patch) {
	if (!sc) return;
	if (!entryId) return;   
	const list = (Array.isArray(sc.entries) ? sc.entries : []).map((e) => (e.id === entryId ? Object.assign({}, e, patch) : e));
	PSUpdateScript(sc.id, { entries: list });
}

function PSEntrySetTriggers(sc, entryId, triggers) {
	if (!sc) return;
	if (!entryId) { PSUpdateScript(sc.id, { triggers: triggers }); return; }
	const list = (Array.isArray(sc.entries) ? sc.entries : []).map((e) => (e.id === entryId ? Object.assign({}, e, { triggers: triggers }) : e));
	PSUpdateScript(sc.id, { entries: list });
}

 

function PSLegacyTriggerInfo(sc) {
	const mappable = [];
	if (!sc) return { mappable: mappable, hasLegacy: false };
	if (sc.keyword) mappable.push({ type: "keyword", text: sc.keyword, mode: sc.matchMode === "exact" ? "exact" : "contains", case: !!sc.caseSensitive, who: sc.triggerWho || "self" });
	if (sc.roomTrigger) mappable.push({ type: "room", reconnect: sc.roomTriggerOnReconnect !== false });
	if (sc.playerTrigger) mappable.push({ type: "player", ids: (Array.isArray(sc.playerTargets) ? sc.playerTargets : []).slice(0, 50) });
	if (sc.timeTrigger) mappable.push({ type: "time", repeat: true, rules: (Array.isArray(sc.timeRules) ? sc.timeRules : []).map((r) => ({ from: r.from, to: r.to, tz: r.tz || "" })) });
	if (sc.orgasmTrigger) mappable.push({ type: "orgasm" });
	if (sc.orgasmDenyTrigger) mappable.push({ type: "orgasm_ruined" });
	if (sc.interactTrigger) mappable.push({ type: "interact", target: "self", actions: (Array.isArray(sc.interactActions) ? sc.interactActions : []).slice(0, 50) });
	if (sc.actionEnabled && String(sc.actionName || "").trim()) mappable.push({ type: "action", name: String(sc.actionName).trim(), group: sc.actionGroup || "any", target: sc.actionTarget || "others" });
	const hasLegacy = mappable.length > 0 || !!sc.actionEnabled;
	return { mappable: mappable, hasLegacy: hasLegacy };
}

 
function PSMigrateLegacyTriggers(sc) {
	if (!sc) return 0;
	const info = PSLegacyTriggerInfo(sc);
	if (!info.mappable.length) {
		PSUpdateScript(sc.id, { legacyPromptDone: true });
		return 0;
	}
	const start = (Array.isArray(sc.nodes) && sc.nodes.length) ? sc.nodes[0].id : null;
	const entry = { id: PSUid("e"), name: PST("legacyEntryName"), startNodeId: start, triggers: info.mappable,
		...(PSEntryEnabled(sc) ? {} : {enabled:false}) };
	const list = (Array.isArray(sc.entries) ? sc.entries.slice() : []).concat([entry]);
	const saved = PSUpdateScript(sc.id, {
		entries: list,
		keyword: "", roomTrigger: false, playerTrigger: false, timeTrigger: false, actionEnabled: false,
		orgasmTrigger: false, orgasmDenyTrigger: false, interactTrigger: false,
		legacyPromptDone: true,
	});
	return saved ? info.mappable.length : 0;
}

 
function PSUILegacyMaybePrompt(sc) {
	if (!sc || sc.legacyPromptDone) return;
	if (Array.isArray(sc.entries) && sc.entries.length) return;
	const info = PSLegacyTriggerInfo(sc);
	if (!info.hasLegacy) return;
	PSUI.promptedLegacy = PSUI.promptedLegacy || new Set();
	if (PSUI.promptedLegacy.has(sc.id)) return;
	PSUI.promptedLegacy.add(sc.id);
	PSUILegacyPromptOpen(sc, info);
}

function PSUILegacyPromptOpen(sc, info) {
	if (!sc || typeof document === "undefined" || !document.body) return;
	const overlay = PSEl("div", {
		position: "fixed", inset: "0", background: "rgba(0,0,0,0.6)", zIndex: PSNextZ(),
		display: "flex", alignItems: "center", justifyContent: "center",
	});
	const box = PSEl("div", {
		background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "10px",
		padding: "14px", width: "min(92vw, 460px)", color: "#ffffff", fontFamily: "sans-serif",
		boxShadow: "0 8px 30px rgba(0,0,0,0.5)", lineHeight: "1.6",
	});
	const close = () => { try { document.body.removeChild(overlay); } catch (e) {   } };
	box.appendChild(PSEl("div", { fontSize: "16px", fontWeight: "700", marginBottom: "8px" }, PSEsc(PST("legacyPromptTitle"))));
	box.appendChild(PSEl("div", { fontSize: "13px", color: "#d8dcf0", whiteSpace: "pre-line", marginBottom: "10px" }, PSEsc(PST("legacyPromptBody"))));
	if (!info.mappable.length) {
		box.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "10px" }, PSEsc(PST("legacyPromptNone"))));
	} else {
		box.appendChild(PSEl("div", { fontSize: "12px", color: "#9fd8a0", marginBottom: "10px" }, PSEsc(PST("legacyPromptMappable", info.mappable.length))));
	}
	const btns = PSEl("div", { display: "flex", gap: "8px", justifyContent: "flex-end" });
	const later = PSEl("button", { padding: "8px 12px", background: "#3a4257", color: "#fff", border: "0", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }, PSEsc(PST("legacyPromptLater")));
	later.addEventListener("click", close);
	const keep = PSEl("button", { padding: "8px 12px", background: "#4a5568", color: "#fff", border: "0", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }, PSEsc(PST("legacyPromptKeep")));
	keep.addEventListener("click", () => { PSUpdateScript(sc.id, { legacyPromptDone: true }); close(); PSUIRenderAll(); });
	btns.appendChild(later);
	btns.appendChild(keep);
	if (info.mappable.length) {
		const mig = PSEl("button", { padding: "8px 12px", background: "#4ea1ff", color: "#10141f", border: "0", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "700" }, PSEsc(PST("legacyPromptMigrate", info.mappable.length)));
		mig.addEventListener("click", () => { PSMigrateLegacyTriggers(sc); close(); PSUIRenderAll(); });
		btns.appendChild(mig);
	}
	box.appendChild(btns);
	overlay.appendChild(box);
	overlay.addEventListener("click", (ev) => { if (ev && ev.target === overlay) close(); });
	try { document.body.appendChild(overlay); } catch (e) {   }
}

 
function PSTriggerLabel(t) {
	if (!t || typeof t !== "object") return "";
	const names = {
		item_prop: PST("trigItemProp"), gag_sensitivity: PST("trigGagSensitivity"),
		gag_inflate: PST("trigGagInflate"), gag_deflate: PST("trigGagDeflate"), gag_module: PST("trigGagModule"),
		wear: PST("trigWear"), remove: PST("trigRemove"), duration: PST("trigDuration"), script: PST("trigScript"),
		sca_event: PST("trigSCA"),
		orgasm:PST("trigOrgasm"), orgasm_ruined:PST("trigOrgasmRuined"),
		keyword: PST("trigKeyword"), room: PST("trigRoom"), player: PST("trigPlayer"), time: PST("trigTime"), action: PST("trigAction"), others_enter: PST("trigOthersEnter"),
	};
	let s = names[t.type] || String(t.type || "");
	const parts = [];
	if (t.type==="room" && t.reconnect===false) parts.push(PST("ignoreReconnect"));
	if (t.asset) parts.push(t.craft ? (t.asset + "（" + t.craft + "）") : t.asset);
	if (t.field) parts.push(t.field);
	if (t.direction === "up") parts.push("↑");
	else if (t.direction === "down") parts.push("↓");
	if (t.from !== undefined) parts.push(String(t.from) + "→");
	if (t.to !== undefined) parts.push("→" + String(t.to));
	if (t.by && t.type!=="duration") parts.push("#"+t.by);
	if (t.type==="duration") {
		if (t.by) parts.push("#"+t.by);
		parts.push(t.durationMode==="periodic"?PSIO("每 ","Every ")+(t.min||0)+"s":"≥"+(t.min||0)+"s");
		if (t.durationMode==="delayed") parts.push(PSIO("之后每 ","Then every ")+t.repeatSec+"s");
	} else if (t.min !== undefined) parts.push("≥" + String(t.min) + "s");
	if (t.type==="interact") parts.push(t.target==="myself"?PSIO("自己对自己","Me on myself"):PST(t.target==="others"?"interactTargetOthers":t.target==="any"?"interactTargetAny":"interactTargetSelf"));
	if (t.type==="wear" || t.type==="remove") {
		if (t.target==="self") parts.push(PSIO("只给自己","Self only"));
		if (t.target==="others") parts.push(PSIO("只给他人","Others only"));
	}
	if (t.type==="others_enter") {
		for (const [k,label] of [["cooldown","enterShared"],["playerCooldown","enterPlayer"],["returnCooldown","enterReturn"]])
			if (t[k]) parts.push(PST(label)+" "+t[k]+"s");
	}
	if (t.type==="script" && t.handshake) parts.push(PST("handshakeLabel")+" "+t.handshake);
	if (t.type==="sca_event") parts.push(t.label || t.uuid);
	if (t.type === "keyword" && t.text) parts.push(String(t.text));
	if (t.type === "player" && Array.isArray(t.ids) && t.ids.length) parts.push(t.ids.join("/"));
	if (t.type === "time" && Array.isArray(t.rules)) parts.push(t.rules.map((r) => String(r.from) + "-" + String(r.to)).join(", "));
	if (t.type==="action") {
		if (t.name) parts.push(String(t.name));
		parts.push(PSActGroupLabel(t.group || "any"), t.target==="self" ? PSIO("自己面板","Own panel") :
			t.target==="others" ? PSIO("他人面板","Others’ panels") : PSIO("双方的面板","Both panels"));
	}
	return s + (parts.length ? "：" + parts.join(" ") : "");
}

 
function PSExtConfigOf(group, name) {
	let g = group, n = name;
	let cfg = null;
	try { cfg = (typeof AssetFemale3DCGExtended !== "undefined" && AssetFemale3DCGExtended[g]) ? AssetFemale3DCGExtended[g][n] : null; } catch (e) {   }
	const origin = { group: group, name: name };
	for (let i = 0; i < 5 && cfg && cfg.CopyConfig; i++) {
		const cc = cfg.CopyConfig;
		const g2 = cc.GroupName || g, n2 = cc.AssetName || cc.Name;
		let parent = null;
		try { parent = (typeof AssetFemale3DCGExtended !== "undefined" && AssetFemale3DCGExtended[g2]) ? AssetFemale3DCGExtended[g2][n2] : null; } catch (e) {   }
		if (!parent) break;
		cfg = Object.assign({}, parent, cfg);
		g = g2; n = n2;
	}
	return { cfg: cfg, origin: origin };
}

 
function PSGroupOfAsset(name) {
	try {
		if (typeof AssetFemale3DCGExtended === "object" && AssetFemale3DCGExtended) {
			for (const g of Object.keys(AssetFemale3DCGExtended)) {
				if (AssetFemale3DCGExtended[g] && AssetFemale3DCGExtended[g][name]) return g;
			}
		}
	} catch (e) {   }
	return "";
}

 
function PSFieldValueOptions(group, name, field) {
	const out = [];
	const zh = !!(PSUI && PSUI.lang === "zh");
	if (field === "prop.Mode") {
		const modes = ["Off", "Low", "Medium", "High", "Maximum", "Random", "Escalate", "Tease", "Deny", "Edge"];
		const cn = ["关闭", "低", "一般", "高", "最多", "随机", "兴奋", "玩弄", "拒绝", "寸止"];
		modes.forEach((m, i) => {
			let label = "";
			try { if (typeof AssetTextGet === "function") label = String(AssetTextGet("VibeMode" + m) || ""); } catch (e) {   }
			if (!label || label === "VibeMode" + m) label = zh ? cn[i] : m;
			out.push({ v: m, label: label });
		});
		return out;
	}
	if (field === "prop.Intensity") {
		const cn = ["停止", "低", "一般", "高", "最高"];
		for (let v = -1; v <= 3; v++) {
			let label = "";
			try { if (typeof InterfaceTextGet === "function") label = String(InterfaceTextGet("Intensity" + v) || ""); } catch (e) {   }
			if (!label || label === "Intensity" + v) label = zh ? cn[v + 1] : (v < 0 ? "Off" : String(v));
			out.push({ v: v, label: label });
		}
		return out;
	}
	if (!field || field.indexOf("type.") !== 0) return out;
	const k = field.slice(5);
	const resolved = PSExtConfigOf(group, name);
	const ext = resolved.cfg;
	let list = null;
	if (ext && typeof ext === "object") {
		if (Array.isArray(ext.Modules)) {
			const m = ext.Modules.find((x) => x && x.Key === k);
			if (m && Array.isArray(m.Options)) list = m.Options;
		}
		if (!list && k === "g" && Array.isArray(ext.Options)) list = ext.Options;
	}
	if (!list || !list.length) return out;
	const base = String(resolved.origin.group || "") + String(resolved.origin.name || "");
	const optPrefix = (ext && ext.DialogPrefix && typeof ext.DialogPrefix.Option === "string") ? ext.DialogPrefix.Option : (base + "Option");
	for (let i = 0; i < list.length; i++) {
		let label = "";
		try { if (typeof AssetTextGet === "function") label = String(AssetTextGet(optPrefix + k + i) || ""); } catch (e) {   }
		if (!label) label = (list[i] && list[i].Name) ? String(list[i].Name) : String(i);
		out.push({ v: i, label: label });
	}
	return out;
}

 
const PS_MODULE_CN = {
	Window: "窗口",
	LegCuffs: "腿铐",
	ArmCuffs: "臂铐",
	Device: "装置",
	Structure: "结构",
	Harness: "吊带",
	Gate: "门",
	Plushies: "玩偶",
	Padlock: "挂锁",
	Base: "底座",
	Pattern: "图案",
	Decal: "贴花",
};
 
function PSModuleLabel(group, name, moduleName, prefix) {
	const base = String(group || "") + String(name || "");
	const key = String(prefix || (base + "Module")) + String(moduleName || "");
	let t = "";
	try { if (typeof AssetTextGet === "function") t = String(AssetTextGet(key) || ""); } catch (e) {   }
	if (PSUI && PSUI.lang === "zh") {
		if (t && /[\u4e00-\u9fff]/.test(t)) return t;
		return PS_MODULE_CN[moduleName] || t || String(moduleName || "");
	}
	return t || String(moduleName || "");
}

 
function PSAssetFieldDefs(group, name) {
	const list = [];
	const seen = new Set();
	const push = (key, label) => {
		if (!key || seen.has(key)) return;
		seen.add(key);
		list.push({ key: key, label: label || PSFieldLabel(key) });
	};
	const extResolved = PSExtConfigOf(group, name);
	const ext = extResolved.cfg;
	if (ext && typeof ext === "object") {
		if (Array.isArray(ext.Modules)) {
			const modPrefix = (ext.DialogPrefix && typeof ext.DialogPrefix.Module === "string") ? ext.DialogPrefix.Module : null;
			for (const m of ext.Modules) if (m && m.Key) push("type." + m.Key, PSModuleLabel(group, name, m.Name, modPrefix));
		}
		const arch = String(ext.Archetype || "");
		if (/vibrat/i.test(arch)) {
			push("prop.Mode", PSUI && PSUI.lang === "zh" ? "振动模式" : "Vibration mode");
			push("prop.Intensity", PSUI && PSUI.lang === "zh" ? "强度" : "Intensity");
		}
		if (!ext.Modules && (Array.isArray(ext.Options) || /typed/i.test(arch))) push("type.g", PSUI && PSUI.lang === "zh" ? "档位" : "Level");
		if (ext.BaselineProperty && typeof ext.BaselineProperty === "object") {
			for (const k of Object.keys(ext.BaselineProperty)) if (typeof ext.BaselineProperty[k] === "number") push("prop." + k);
		}
	}
	let a = null;
	try { a = (typeof AssetGet === "function") ? AssetGet("Female3DCG", group, name) : null; } catch (e) {   }
	if (a && typeof a === "object") {
		if (Array.isArray(a.Property)) for (const p of a.Property) { const nm = p && (p.Name || p); if (nm) push("prop." + nm); }
		if (Array.isArray(a.Modules)) for (const m of a.Modules) if (m && m.Key) push("type." + m.Key, PSModuleLabel(group, name, m.Name, null));
		if (Array.isArray(a.Layer)) {
			for (const layer of a.Layer) {
				if (!layer || typeof layer !== "object") continue;
				if (Array.isArray(layer.CreateLayerTypes)) for (const k of layer.CreateLayerTypes) if (k) push("type." + k);
				if (layer.AllowTypes && typeof layer.AllowTypes === "object") for (const k of Object.keys(layer.AllowTypes)) if (k) push("type." + k);
			}
		}
	}
	const scanC = (C) => {
		if (!C || !Array.isArray(C.Appearance)) return;
		for (const it of C.Appearance) {
			if (!it || !it.Asset || !it.Asset.Group || it.Asset.Group.Name !== group) continue;
			if (name && it.Asset.Name !== name) continue;
			for (const k of Object.keys(PSItemFieldsOf(it))) push(k);
		}
	};
	try { scanC(typeof Player !== "undefined" ? Player : null); } catch (e) {   }
	try { for (const C of (typeof Character !== "undefined" && Array.isArray(Character) ? Character : [])) scanC(C); } catch (e) {   }
	try { for (const C of (typeof ChatRoomCharacter !== "undefined" && Array.isArray(ChatRoomCharacter) ? ChatRoomCharacter : [])) scanC(C); } catch (e) {   }
	if (!list.length) push("type.g");
	return list;
}

function PSFieldKeysFor(group, name) {
	return PSAssetFieldDefs(group, name).map((d) => d.key);
}

 
function PSHandshakeInput(value,change) {
	const field=PSUIInput(value ?? "",null,{placeholder:PSIO("仅数字，留空匹配空值","Digits only, blank matches blank")});
	field.inputMode="numeric";
	field.maxLength=64;
	field.setAttribute("aria-label",PST("handshakeLabel"));
	field.addEventListener("input",()=>{field.value=field.value.replace(/[^0-9]/g,"");});
	field.addEventListener("change",()=>{
		field.value=PSHandshake(field.value) ?? "";
		if (change) change(field.value);
	});
	return field;
}
function PSUITriggerDialog(sc, entryId, editIndex) {
	if (!sc) return;
	const en = entryId ? (Array.isArray(sc.entries) ? sc.entries.find((e) => e.id === entryId) : null) : null;
	const enTriggers = en ? en.triggers : (Array.isArray(sc.triggers) ? sc.triggers : []);
	const existing = (editIndex !== undefined && editIndex !== null && enTriggers[editIndex]) ? enTriggers[editIndex] : null;
	const overlay = PSEl("div", {
		position: "fixed", inset: "0", background: "rgba(0,0,0,0.65)", zIndex: PSNextZ(),
		display: "flex", alignItems: "center", justifyContent: "center",
	});
	const box = PSEl("div", {
		background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "10px",
		padding: "14px", width: "min(92vw, 520px)", maxHeight: "86vh", overflowY: "auto",
		color: "#ffffff", fontFamily: "sans-serif", boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
	});
	box.appendChild(PSEl("div", { fontSize: "16px", fontWeight: "700", marginBottom: "10px" }, PSEsc(PST("triggerAdd"))));
	const close = () => {
		overlay.remove();
		PSUI.triggerDialog=null;
	};
	PSUI.triggerDialog={overlay,close};

	const canSCA = PSSCAEditable(sc);
	const typeSel = PSUISelect("keyword", [
		'<option value="keyword">' + PSEsc(PST("trigKeyword")) + "</option>",
		'<option value="action">' + PSEsc(PST("trigAction")) + "</option>",
		'<option value="item_prop">' + PSEsc(PST("trigItemProp")) + "</option>",
		canSCA ? '<option value="sca_event">' + PSEsc(PST("trigSCA")) + "</option>" : "",
		'<option value="wear">' + PSEsc(PST("trigWear")) + "</option>",
		'<option value="remove">' + PSEsc(PST("trigRemove")) + "</option>",
		'<option value="duration">' + PSEsc(PST("trigDuration")) + "</option>",
		'<option value="time">' + PSEsc(PST("trigTime")) + "</option>",
		'<option value="player">' + PSEsc(PST("trigPlayer")) + "</option>",
		'<option value="room">' + PSEsc(PST("trigRoom")) + "</option>",
		'<option value="script">' + PSEsc(PST("trigScript")) + "</option>",
		'<option value="orgasm">' + PSEsc(PST("trigOrgasm")) + "</option>",
		'<option value="orgasm_ruined">' + PSEsc(PST("trigOrgasmRuined")) + "</option>",
		'<option value="interact">' + PSEsc(PST("trigInteract")) + "</option>",
		'<option value="others_enter">' + PSEsc(PST("trigOthersEnter")) + "</option>",
	].join(""), () => {});
	box.appendChild(PSUIEditorRow(PST("triggerType"), typeSel));
	const trigCdInp = PSUIInput("0", () => {}, { type: "number" });
	const cooldownRow=PSUIEditorRow(PST("triggerCooldownLabel"),trigCdInp);
	box.appendChild(cooldownRow);

	const sec = {};
	const mk = (key) => { const d = PSEl("div", {}); box.appendChild(d); sec[key] = d; return d; };

	 
	const secProp = mk("prop");
	let propGroup = "";
	let assetCraft = "",assetBy=0;
	const boundProp=sc.kind==="item" || !!sc.pkgId;
	const assetInp = PSUIInput("", () => {}, { placeholder: PST("triggerAsset") });
	const assetRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center" });
	assetInp.addEventListener("change", () => {
		const nm = String(assetInp.value || "").trim();
		assetCraft = "";assetBy=0;fromVal=toVal="";
		propGroup = PSGroupOfAsset(nm) || propGroup;
		fillFieldDefs(PSAssetFieldDefs(propGroup, nm));
	});
	assetRow.appendChild(assetInp);
	const assetBtn = PSSmallBtn(PST("pickItem"), () => {
		PSUIItemListOpen(propGroup || "ItemArms", (name, defs, assetGroup, craft, by) => {
			assetBy=by || 0;fromVal=toVal="";
			assetInp.value = name;
			assetCraft = craft || "";
			propGroup = assetGroup;
			fillFieldDefs(defs);
		},assetInp.value,assetCraft,true,assetBy);
	});
	assetRow.appendChild(assetBtn);
	if(!boundProp) secProp.appendChild(PSUIEditorRow(PST("triggerAsset"), assetRow));
	secProp.appendChild(PSEl("div",{color:PS_TEXT_DIM,fontSize:"12px"},boundProp?
		PSIO("只检测穿戴者身上的绑定物品","Only the wearer's bound item") : PSIO("只检测自己身上的指定物品","Only the selected item on you")));
	const fieldSel = PSUISelect("", [""].map((f) => '<option value="">' + PSEsc(PST("triggerFieldAny")) + "</option>").join(""), () => {});
	const itemSource=PSEl("div",{margin:"0 0 8px",color:"#83e4d5",fontSize:"12px",overflowWrap:"anywhere"});
	secProp.appendChild(itemSource);
	const fillFieldDefs = (defs) => {
		itemSource.textContent=assetInp.value?[propGroup?PSActGroupLabel(propGroup):"",assetCraft?"Craft · "+assetCraft:"",assetBy?"#"+assetBy:"",boundProp?assetInp.value:""].filter(Boolean).join("  /  "):"";
		const opts = ["", ].concat((defs || []).map((d) => d.key));
		const labels = {};
		for (const d of (defs || [])) labels[d.key] = d.label;
		fieldSel.innerHTML = opts.map((f) => '<option value="' + PSEsc(f) + '">' + PSEsc(f ? (labels[f] || PSFieldLabel(f)) : PST("triggerFieldAny")) + "</option>").join("");
		try { renderValues(); } catch (e) {   }
	};
	const fieldRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center" });
	fieldRow.appendChild(fieldSel);
	fieldRow.appendChild(PSSmallBtn(PST("scanFieldsBtn"), () => {
		const prevField=fieldSel.value;
		fillFieldDefs(PSAssetFieldDefs(propGroup, String(assetInp.value || "").trim()));
		fieldSel.value=prevField;
		if (fieldSel.value!==prevField) {fieldSel.value="";fromVal=toVal="";}
		renderValues();
	}));
	secProp.appendChild(PSUIEditorRow(PST("triggerField"), fieldRow));
	const opSel = PSUISelect("any", [
		'<option value="any">' + PSEsc(PST("trigOpAny")) + "</option>",
		'<option value="increase">' + PSEsc(PST("trigOpIncrease")) + "</option>",
		'<option value="decrease">' + PSEsc(PST("trigOpDecrease")) + "</option>",
		'<option value="fromTo">' + PSEsc(PST("trigOpFromTo")) + "</option>",
		'<option value="toValue">' + PSEsc(PST("trigOpToValue")) + "</option>",
	].join(""), () => {});
	secProp.appendChild(PSUIEditorRow(PST("triggerOp"), opSel));
	let fromVal = "";
	let toVal = "";
	const fromWrap = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", flex: "1" });
	const toWrap = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", flex: "1" });
	secProp.appendChild(PSUIEditorRow(PST("triggerFrom"), fromWrap));
	secProp.appendChild(PSUIEditorRow(PST("triggerTo"), toWrap));
	const renderValControl = (wrap, get, set) => {
		wrap.innerHTML = "";
		const opts = PSFieldValueOptions(propGroup, String(assetInp.value || "").trim(), String(fieldSel.value || ""));
		if (opts.length) {
			const cur = String(get() === "" ? "" : get());
			const html = ['<option value="">' + PSEsc(PST("trigValueAny")) + "</option>"].concat(opts.map((o) => '<option value="' + o.v + '"' + (String(o.v) === cur ? " selected" : "") + ">" + PSEsc(o.label) + "</option>")).join("");
			wrap.appendChild(PSUISelect(cur, html, (v) => { set(v); }));
		} else {
			wrap.appendChild(PSUIInput(String(get()), (v) => { set(v); }, { type: "number" }));
		}
	};
	const renderValues = () => {
		renderValControl(fromWrap, () => fromVal, (v) => { fromVal = v; });
		renderValControl(toWrap, () => toVal, (v) => { toVal = v; });
	};
	fieldSel.addEventListener("change",()=>{fromVal=toVal="";renderValues();});
	opSel.addEventListener("change",()=>{fromVal=toVal="";renderValues();});
	if(boundProp) {
		const b=sc.itemBind;
		assetInp.value=b?.asset || "";propGroup=b?.group || "";assetCraft=b?.craft || "";assetBy=b?.by || 0;
		if (b) fillFieldDefs(PSAssetFieldDefs(propGroup,b.asset));
		else itemSource.textContent=PSIO("请先绑定 Craft 道具","Bind a crafted item first");
	}
	renderValues();

	 
	const secMin = mk("min");
	const durBound=sc.kind==="item" || !!sc.pkgId;
	const oldDur=existing?.type==="duration"?existing:null;
	let durRef=oldDur?{name:oldDur.asset,craft:oldDur.craft,by:oldDur.by,group:oldDur.group}:null;
	const durLabel=PSEl("div",{fontSize:"12px",color:"#83e4d5",overflowWrap:"anywhere",marginBottom:"8px"});
	function renderDurationItem(){
		const ref=durBound?sc.itemBind:durRef;
		durLabel.textContent=ref && (ref.name || ref.asset)?[ref.name || ref.asset,ref.craft,ref.by?"#"+ref.by:""].filter(Boolean).join(" · "):
			(durBound?PSIO("请先绑定 Craft 道具","Bind a crafted item first"):PSIO("请选择计时物品","Select an item to time"));
	}
	if (!durBound) {
		const btn=PSSmallBtn(PST("pickItem"),()=>PSPickerOpen({mode:"item",duration:true,group:durRef?.group || PSGroupOfAsset(durRef?.name) || "ItemArms",
			name:durRef?.name,craft:durRef?.craft,by:durRef?.by,save:r=>{durRef=r;renderDurationItem();}}));
		btn.id="ps-duration-pick";
		secMin.appendChild(PSUIEditorRow(PSIO("计时物品","Timed item"),btn));
	}
	renderDurationItem();
	secMin.appendChild(durLabel);
	const durMode=PSUISelect(oldDur?.durationMode || "once",[
		["once",PSIO("仅触发一次","Once")],["periodic",PSIO("周期性触发","Periodic")],["delayed",PSIO("首次满足后周期性触发","First delay, then repeat")]
	].map(([v,title])=>'<option value="'+v+'">'+PSEsc(title)+'</option>').join(""),()=>renderDuration());
	durMode.id="ps-duration-mode";
	secMin.appendChild(PSUIEditorRow(PSIO("触发方式","Mode"),durMode));
	const minInp=PSUIInput(String(oldDur?.min ?? 60),null,{type:"number",min:"0",step:"1"});
	const periodInp=PSUIInput(String(oldDur?.repeatSec || 60),null,{type:"number",min:"1",step:"1"});
	minInp.id="ps-duration-first";periodInp.id="ps-duration-period";
	const firstRow=PSUIEditorRow("",minInp),periodRow=PSUIEditorRow(PSIO("后续间隔（秒）","Repeat (s)"),periodInp);
	secMin.append(firstRow,periodRow,PSEl("div",{fontSize:"11px",color:PS_TEXT_DIM,lineHeight:"1.5"},PSEsc(PST("durationAssetHint"))));
	function renderDuration(){
		const periodic=durMode.value==="periodic";
		firstRow.firstElementChild.textContent=periodic?PSIO("每隔（秒）","Every (s)"):PSIO("首次等待（秒）","First delay (s)");
		minInp.min=periodic?"1":"0";
		periodRow.style.display=durMode.value==="delayed"?"flex":"none";
	}
	renderDuration();

	 
	const secScript = mk("script");
	const scriptKey=PSHandshakeInput(existing?.handshake);
	scriptKey.id="ps-trigger-handshake";
	secScript.appendChild(PSUIEditorRow(PST("handshakeLabel"),scriptKey));
	secScript.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.6"},PSIO("调用方填写相同数字时，从这个入口开始。不同入口请使用不同数字。","Use the same number on the calling node. Give each entry a different number.")));

	 
	const secKw = mk("kw");
	const kwInp = PSUIInput("", () => {}, { placeholder: PST("trigKeyword") });
	secKw.appendChild(PSUIEditorRow(PST("trigKeywordText"), kwInp));
	const kwModeSel = PSUISelect("contains", [
		'<option value="contains">' + PSEsc(PST("keywordContains")) + "</option>",
		'<option value="exact">' + PSEsc(PST("keywordExact")) + "</option>",
	].join(""), () => {});
	secKw.appendChild(PSUIEditorRow(PST("triggerMode"), kwModeSel));
	const kwCaseCb = document.createElement("input");
	kwCaseCb.type = "checkbox";
	secKw.appendChild(PSUIEditorRow(PST("caseSensitive"), kwCaseCb));
	const kwWhoSel = PSUISelect("self", [
		'<option value="self">' + PSEsc(PST("whoSelf")) + "</option>",
		'<option value="anyone">' + PSEsc(PST("whoAnyone")) + "</option>",
		'<option value="others">' + PSEsc(PST("whoOthers")) + "</option>",
	].join(""), () => {});
	secKw.appendChild(PSUIEditorRow(PST("triggerWho"), kwWhoSel));

	 
	const secIds = mk("ids");
	const idsInp = PSUIInput("", () => {}, { placeholder: PST("trigPlayerIdsPh") });
	secIds.appendChild(PSUIEditorRow(PST("trigPlayerIds"), idsInp));

	 
	const secTime = mk("time");
	let timeRules = [{ from: "08:00", to: "12:00", tz: "local" }];
	const timeRowsEl = PSEl("div", {});
	const renderTimeRows = () => {
		timeRowsEl.innerHTML = "";
		timeRules.forEach((r, i) => {
			const row = PSEl("div", { display: "flex", gap: "4px", alignItems: "center", marginBottom: "4px", flexWrap: "wrap" });
			const f = PSUIInput(r.from || "08:00", (v) => { r.from = v; }, { placeholder: "08:00" }); f.style.flex = "0 1 64px";
			const t = PSUIInput(r.to || "12:00", (v) => { r.to = v; }, { placeholder: "12:00" }); t.style.flex = "0 1 64px";
			const z = PSUIInput(r.tz || "local", (v) => { r.tz = v; }, { placeholder: PST("timeRuleTzPh") }); z.style.flex = "1 1 90px";
			row.appendChild(f);
			row.appendChild(PSEl("span", { color: PS_TEXT_DIM }, "-"));
			row.appendChild(t);
			row.appendChild(z);
			row.appendChild(PSSmallBtn("×", () => { timeRules.splice(i, 1); renderTimeRows(); }));
			timeRowsEl.appendChild(row);
		});
	};
	renderTimeRows();
	secTime.appendChild(PSUIEditorRow(PST("trigTimeRules"), timeRowsEl));
	secTime.appendChild(PSSmallBtn(PST("trigTimeAdd"), () => { timeRules.push({ from: "08:00", to: "12:00", tz: "local" }); renderTimeRows(); }));
	const timeRepeatCb = document.createElement("input");
	timeRepeatCb.type = "checkbox";
	secTime.appendChild(PSUIEditorRow(PST("trigTimeRepeat"), timeRepeatCb));
	const timeRepeatSecInp = PSUIInput("0", () => {}, { type: "number" });
	secTime.appendChild(PSUIEditorRow(PST("trigTimeRepeatSec"), timeRepeatSecInp));

	 
	const secAct = mk("act");
	const actNameInp = PSUIInput("", () => {}, { placeholder: PST("trigAction") });
	secAct.appendChild(PSUIEditorRow(PST("trigActionName"), actNameInp));
	const boundAction=sc.kind==="item" && !sc.itemNoItem && !!sc.itemBind;
	let actGroup=boundAction?"@bound":"any";
	const actGroupChip = PSEl("span", { padding: "6px 10px", borderRadius: "6px", background: "#10141f", border: "1px solid " + PS_BORDER, fontSize: "12px", color: PS_ACCENT }, PSEsc(PSActGroupLabel(actGroup)));
	const actGroupRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center" });
	const actPickBtn = PSSmallBtn(PST("actPick"), () => {
		PSUIActWinOpen((group) => { actGroup = group || "any"; actGroupChip.textContent = PSActGroupLabel(actGroup); }, {group:actGroup,bound:boundAction});
	});
	actGroupRow.appendChild(actPickBtn);
	actGroupRow.appendChild(actGroupChip);
	secAct.appendChild(PSUIEditorRow(PST("trigActionGroup"), actGroupRow));
	const actTargetSel = PSUISelect(boundAction?"self":"others", [
		'<option value="others">' + PSEsc(PST("actTargetOthers")) + "</option>",
		'<option value="self">' + PSEsc(PST("actTargetSelf")) + "</option>",
		'<option value="any">' + PSEsc(PST("actTargetAny")) + "</option>",
	].join(""), () => {});
	secAct.appendChild(PSUIEditorRow(PST("trigActionTarget"), actTargetSel));
	if (boundAction) secAct.appendChild(PSEl("div",{color:PS_TEXT_DIM,fontSize:"12px",lineHeight:"1.5"},
		PSIO("选择「跟随绑定物品」时，动作显示在穿戴者实际佩戴该物品的部位。目标决定打开自己还是他人的面板。","Follow bound item places the action at each slot where the wearer has this item. Target selects whose panel shows it.")));

	 
	const secInteract = mk("interact");
	const intTargetSel = PSUISelect("self", [
		'<option value="self">' + PSEsc(PST("interactTargetSelf")) + "</option>",
		'<option value="others">' + PSEsc(PST("interactTargetOthers")) + "</option>",
		'<option value="myself">' + PSIO("自己对自己","Me on myself") + "</option>",
		'<option value="any">' + PSEsc(PST("interactTargetAny")) + "</option>",
	].join(""), () => {});
	secInteract.appendChild(PSUIEditorRow(PST("interactTargetLabel"), intTargetSel));
	const intActions = [];
	const intChipsEl = PSEl("div", { display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "4px" });
	const renderIntChips = () => {
		intChipsEl.innerHTML = "";
		intActions.forEach((a, i) => {
			const chip = PSEl("span", { padding: "2px 6px", borderRadius: "4px", background: "#2c3350", fontSize: "11px", color: "#d8dcf0" }, PSEsc(PSActGroupLabel(a.g) + " · " + PSInteractActivityLabel(a.g,a.a) + " ×"));
			chip.style.cursor = "pointer";
			chip.addEventListener("click", () => { intActions.splice(i, 1); renderIntChips(); });
			intChipsEl.appendChild(chip);
		});
	};
	const intPickBtn = PSSmallBtn(PST("trigInteractPick"), () => {
		PSPickerOpen({mode:"interact", actions:intActions, limit:50, save:next=>{
			intActions.splice(0,intActions.length,...next);
			renderIntChips();
		}});
	});
	secInteract.appendChild(PSUIEditorRow(PST("interactActionsLabel"), intChipsEl));
	secInteract.appendChild(PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "4px" }, PSEsc("")));
	secInteract.appendChild(intPickBtn);
	secInteract.appendChild(PSEl("div", { fontSize: "11px", color: PS_TEXT_DIM, lineHeight: "1.5" }, PSEsc(PST("interactActionsHint"))));
	 
	const secOrg = mk("org");
	secOrg.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.5" }, PSEsc(PST(sc.kind==="item" || sc.pkgId?"itemOrgasmHint":"orgasmHint"))));
	 
	const secEquip=mk("equip");
	const boundEquip=sc.kind==="item" || !!sc.pkgId;
	const oldEquip=existing && ["wear","remove"].includes(existing.type)?existing:null;
	let equipGroup=oldEquip?.group || "", equipCraft=oldEquip?.craft || "", equipBy=oldEquip?.by || 0;
	const equipAsset=PSUIInput(oldEquip?.asset || "",()=>{equipGroup="";equipCraft="";equipBy=0;renderEquip();},{placeholder:PSIO("不限物品","Any item")});
	equipAsset.id="ps-equip-asset";
	const equipTarget=PSUISelect(oldEquip?.target || "any",[
		["any",PSIO("自己或他人","Self or others")],["self",PSIO("只给自己","Self only")],["others",PSIO("只给他人","Others only")]
	].map(([v,label])=>'<option value="'+v+'">'+PSEsc(label)+'</option>').join(""),()=>{});
	equipTarget.id="ps-equip-target";
	const equipHint=PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.6",overflowWrap:"anywhere"});
	function renderEquip() {
		const label=boundEquip?PSItemBindLabel(sc.itemBind):[equipGroup?PSActGroupLabel(equipGroup):"",equipCraft,equipBy?"#"+equipBy:"",equipAsset.value].filter(Boolean).join(" · ");
		equipHint.textContent=boundEquip?PSIO("穿上由操作者触发，脱下由穿戴者触发，含他人代为脱下。","Equip fires on the operator. Removal fires on the wearer, including removal by others. ")+label:
			(label?label+" · ":"")+PSIO("只记录本人操作。留空匹配任意道具，选中 Craft 时同时匹配名称和制作者 UID。","Only your actions count. Leave blank for any item. Crafts match by name and maker ID.");
	}
	if (!boundEquip) {
		const row=PSEl("div",{display:"flex",gap:"6px",alignItems:"center",flex:"1",minWidth:"0"});
		const pick=PSSmallBtn(PST("pickItem"),()=>PSUIItemListOpen(equipGroup || PSGroupOfAsset(equipAsset.value) || "ItemArms",(name,defs,g,craft,by)=>{
			equipBy=by || 0;equipGroup=g;equipCraft=craft || "";equipAsset.value=name;renderEquip();
		},equipAsset.value,equipCraft,true,equipBy));
		pick.id="ps-equip-pick";
		row.append(equipAsset,pick);
		secEquip.append(PSUIEditorRow(PST("triggerAsset"),row),PSUIEditorRow(PSIO("穿戴对象","Wearer"),equipTarget));
	}
	renderEquip();
	secEquip.appendChild(equipHint);
	const secEnter=mk("others_enter");
	const enterInput=(id,label)=>{
		const inp=PSUIInput("0",()=>{inp.value=String(PSEnterSeconds(inp.value));},{type:"number",min:"0",max:"86400",step:"1"});
		inp.id=id;
		secEnter.appendChild(PSUIEditorRow(PST(label),inp));
		return inp;
	};
	const playerCd=enterInput("ps-enter-player","enterPlayer");
	const returnCd=enterInput("ps-enter-return","enterReturn");
	secEnter.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.6"},PSEsc(PST("enterHint"))));
	const secRoom = mk("room");
	const ignoreLabel=PSEl("label",{display:"flex",gap:"6px",alignItems:"center",cursor:"pointer"});
	const ignoreReconnect=document.createElement("input");
	ignoreReconnect.type="checkbox";
	ignoreReconnect.id="ps-ignore-reconnect";
	ignoreReconnect.checked=existing?.type==="room" && existing.reconnect===false;
	ignoreLabel.appendChild(ignoreReconnect);
	ignoreLabel.appendChild(PSEl("span",{},PSEsc(PST("ignoreReconnect"))));
	secRoom.appendChild(ignoreLabel);
	secRoom.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.5", margin: "4px 0 8px" }, PSEsc(PST("trigRoomHint"))));

	 
	let scaUUID, scaLabel;
	if (canSCA) {
		const panel = mk("sca_event");
		const saved = existing?.type==="sca_event" ? existing : null;
		scaLabel = PSUIInput(saved?.label || "", null, { placeholder: PSIO("例如 位置 1 · 隐藏","e.g. Slot 1 · Hide") });
		scaLabel.id = "ps-sca-label";
		scaLabel.maxLength = 80;
		panel.appendChild(PSUIEditorRow(PSIO("事件备注","Event label"), scaLabel));
		scaUUID = PSUIInput(saved?.uuid || "", null, { placeholder: PSIO("粘贴事件 UUID","Paste an event UUID") });
		scaUUID.id = "ps-sca-uuid";
		scaUUID.readOnly = !!saved;
		scaUUID.spellcheck = false;
		scaUUID.autocomplete = "off";
		scaUUID.autocapitalize = "off";
		panel.appendChild(PSUIEditorRow(PSIO("事件 UUID","Event UUID"), scaUUID));
		const tools = PSEl("div", { display:"flex", gap:"6px", justifyContent:"flex-end", marginBottom:"8px" });
		const copy = PSSmallBtn(PSIO("复制 UUID","Copy UUID"), async () => {
			if (!scaUUID.value) return;
			try {
				await navigator.clipboard.writeText(scaUUID.value);
				PSToast(PSIO("已复制事件 UUID","Event UUID copied"));
			} catch {
				scaUUID.focus();
				scaUUID.select();
				PSToast(PSIO("已选中 UUID，请手动复制","UUID selected. Copy it manually."));
			}
		});
		copy.id = "ps-sca-copy";
		tools.appendChild(copy);
		if (saved) {
			const rebind = PSSmallBtn(PSIO("重新绑定","Rebind"), () => {
				scaUUID.readOnly = !scaUUID.readOnly;
				if (scaUUID.readOnly) scaUUID.value = saved.uuid;
				else { scaUUID.focus(); scaUUID.select(); }
				rebind.textContent = scaUUID.readOnly ? PSIO("重新绑定","Rebind") : PSIO("恢复原 UUID","Restore UUID");
			});
			rebind.id = "ps-sca-rebind";
			tools.appendChild(rebind);
		}
		panel.appendChild(tools);
		const hint = PSEl("div", { fontSize:"12px", color:PS_TEXT_DIM, lineHeight:"1.6" });
		hint.textContent = PSIO("事件按 UUID 匹配，修改备注不影响触发。重新绑定并保存后，原 UUID 将不再触发此条件。",
			"Events match by UUID. Editing the label does not change the binding. Saving a new UUID disconnects the old one.");
		panel.appendChild(hint);
	}

	const refresh = () => {
		for (const k of Object.keys(sec)) sec[k].style.display = "none";
		const v = typeSel.value;
		cooldownRow.style.display=v==="script"?"none":"flex";
		cooldownRow.firstElementChild.textContent=PST(v==="others_enter"?"enterShared":"triggerCooldownLabel");
		if (v==="others_enter") secEnter.style.display="block";
		if (v==="wear" || v==="remove") secEquip.style.display="block";
		if (v === "item_prop") sec.prop.style.display = "block";
		else if (v === "sca_event" && canSCA) sec.sca_event.style.display = "block";
		else if (v === "duration") sec.min.style.display = "block";
		else if (v === "script") sec.script.style.display = "block";
		else if (v === "keyword") sec.kw.style.display = "block";
		else if (v === "player") sec.ids.style.display = "block";
		else if (v === "time") sec.time.style.display = "block";
		else if (v === "action") sec.act.style.display = "block";
		else if (v === "room") sec.room.style.display = "block";
		else if (v === "interact") sec.interact.style.display = "block";
		else if (v === "orgasm" || v === "orgasm_ruined") sec.org.style.display = "block";
	};
	typeSel.addEventListener("change", refresh);
	refresh();
	if (existing) {
		typeSel.value = existing.type || "keyword";
		if (existing.type === "keyword") { kwInp.value = existing.text || ""; kwModeSel.value = existing.mode === "exact" ? "exact" : "contains"; kwWhoSel.value = existing.who || "self"; kwCaseCb.checked = existing.case === true; }
		if (existing.type === "player") idsInp.value = (Array.isArray(existing.ids) ? existing.ids : []).join(", ");
		if (existing.type === "time") {
			if (Array.isArray(existing.rules)) { timeRules = existing.rules.map((r) => ({ from: r.from, to: r.to, tz: r.tz || "local" })); renderTimeRows(); }
			timeRepeatCb.checked = existing.repeat === true;
			timeRepeatSecInp.value = String(existing.repeatSec || 0);
		}
		playerCd.value=String(existing.playerCooldown || 0);
		returnCd.value=String(existing.returnCooldown || 0);
		if (existing.cooldown) trigCdInp.value = String(existing.cooldown);
		if (existing.type === "interact") { intTargetSel.value = existing.target || "self"; intActions.length = 0; for (const a of (Array.isArray(existing.actions) ? existing.actions : [])) intActions.push(a); renderIntChips(); }
		if (existing.type === "action") { actNameInp.value = existing.name || ""; actGroup = existing.group || "any"; actGroupChip.textContent = PSActGroupLabel(actGroup); actTargetSel.value = existing.target || "any"; }
		if (existing.type === "item_prop") {
			if(!boundProp) {
				assetInp.value = existing.asset || "";
				assetCraft = String(existing.craft || "");
				assetBy=existing.by || 0;
				propGroup = existing.group || PSGroupOfAsset(existing.asset) || propGroup;
				fillFieldDefs(PSAssetFieldDefs(propGroup, String(existing.asset || "")));
			}
			if (existing.field) {
				fieldSel.value = existing.field;
				if (fieldSel.value !== existing.field) {
					fieldSel.innerHTML += '<option value="' + PSEsc(existing.field) + '">' + PSEsc(PSFieldLabel(existing.field)) + "</option>";
					fieldSel.value = existing.field;
				}
			}
			opSel.value = existing.op || "any";
			fromVal = (existing.from !== undefined) ? String(existing.from) : "";
			toVal = (existing.to !== undefined) ? String(existing.to) : "";
			renderValues();
		}
		refresh();
	}


	const btns = PSEl("div", { display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "10px" });
	const cancel = PSEl("button", { padding: "8px 12px", background: "#3a4257", color: "#fff", border: "0", borderRadius: "8px", cursor: "pointer" }, PSEsc(PST("cancelBtn")));
	cancel.addEventListener("click", close);
	const ok = PSEl("button", { padding: "8px 12px", background: "#4ea1ff", color: "#10141f", border: "0", borderRadius: "8px", cursor: "pointer", fontWeight: "700" }, PSEsc(PST("saveBtn")));
	ok.addEventListener("click", () => {
		const t = { type: typeSel.value };
		if (t.type==="room" && ignoreReconnect.checked) t.reconnect=false;
		if (t.type==="sca_event") {
			if (!canSCA) return;
			t.uuid = PSSCAUUID(scaUUID.value);
			if (!t.uuid) {
				scaUUID.focus();
				return PSToast(PSIO("请填写有效的事件 UUID，最长 256 个字符","Enter a valid event UUID of up to 256 characters"));
			}
			if (!existing && enTriggers.length>=20) return PSToast(PSIO("此入口已有 20 个触发条件","This entry already has 20 triggers"));
			if (PSSCAEntries(sc,t.uuid).some(e=>e.triggers.some((other,i)=>
				other.type==="sca_event" && other.uuid===t.uuid && (e.id!==(entryId || "") || i!==editIndex)))) {
				scaUUID.focus();
				return PSToast(PSIO("此剧本已使用该事件 UUID，请修改已有触发条件","This script already uses that event UUID. Edit the existing trigger."));
			}
			t.label = PSSCAText(scaLabel.value);
		}
		if (typeSel.value === "item_prop") {
			const asset = String(assetInp.value || "").trim();
			const field = String(fieldSel.value || "").trim();
			if (!asset || (boundProp && sc.itemNoItem)) return PSToast(PSIO("请选择物品或先绑定道具","Select or bind an item first"));
			if (assetCraft && !assetBy) return PSToast(PSIO("请重新选择含制作者 UID 的 Craft","Select a craft with its maker ID"));
			if (!boundProp) {
				t.asset=asset;
				if(propGroup) t.group=propGroup;
				if(assetCraft) {t.craft=assetCraft;t.by=assetBy;}
			}
			if ((opSel.value==="fromTo" && fromVal==="") || (["fromTo","toValue"].includes(opSel.value) && toVal===""))
				return PSToast(PSIO("请填完整变化值","Fill in the required values"));
			if (field) t.field = field;
			if (opSel.value !== "any") t.op = opSel.value;
			const strField = (String(fieldSel.value || "") === "prop.Mode");
			if (opSel.value!=="toValue" && String(fromVal || "") !== "") t.from = strField ? String(fromVal) : (Number(fromVal) || 0);
			if (String(toVal || "") !== "") t.to = strField ? String(toVal) : (Number(toVal) || 0);
		}
		if (!boundEquip && (t.type==="wear" || t.type==="remove")) {
			const name=equipAsset.value.trim().slice(0,64);
			if (name) {
				t.asset=name;
				if (equipGroup) t.group=equipGroup;
				if (equipCraft) {
					if(!equipBy) return PSToast(PSIO("请重新选择含制作者 UID 的 Craft","Select a craft with its maker ID"));
					t.craft=equipCraft;t.by=equipBy;
				}
			}
			if (equipTarget.value!=="any") t.target=equipTarget.value;
		}
		if (typeSel.value==="duration") {
			const ref=durBound?sc.itemBind:durRef;
			const asset=String(durBound?ref?.asset || "":ref?.name || "").trim();
			if (!asset || (durBound && sc.itemNoItem)) return PSToast(PSIO("请选择物品或先绑定道具","Select or bind an item first"));
			if (ref.craft && !(ref.by>0)) return PSToast(PSIO("无法确定 Craft 制作者 UID，请重新选择","Unknown craft author. Select again."));
			if (!durBound) {
				t.asset=asset;
				if (ref.group) t.group=ref.group;
				if (ref.craft) {t.craft=ref.craft;t.by=ref.by;}
			}
			if (!minInp.checkValidity() || !minInp.value || !Number.isSafeInteger(Number(minInp.value)) || (durMode.value==="delayed" && (!periodInp.value || !periodInp.checkValidity() || !Number.isSafeInteger(Number(periodInp.value)))))
				return PSToast(PSIO("秒数须为非负整数，重复间隔至少 1 秒","Use whole seconds. Repeat intervals must be at least one second."));
			t.min=Number(minInp.value);
			if (durMode.value!=="once") t.durationMode=durMode.value;
			if (durMode.value==="delayed") t.repeatSec=Number(periodInp.value);
		}
		if (typeSel.value==="script") {
			const key=PSHandshake(scriptKey.value);
			if (PSEntriesOf(sc).some(e=>e.id!==(entryId || "") && e.triggers?.some(t=>t.type==="script" && PSHandshake(t.handshake)===key))) {
				PSToast(PSIO("其他入口已使用此握手参数","Another entry already uses this number"));scriptKey.focus();return;
			}
			if (key) t.handshake=key;
		}
		if (typeSel.value==="keyword" && !kwInp.value.trim()) return PSToast(PSIO("请填写关键词","Enter a keyword"));
		if (typeSel.value === "keyword") { t.text = String(kwInp.value || "").trim().slice(0, 32); t.mode = kwModeSel.value === "exact" ? "exact" : "contains"; t.who = kwWhoSel.value || "self"; if (kwCaseCb.checked) t.case = true; }
		if (typeSel.value === "player") { t.ids = String(idsInp.value || "").split(/[^0-9]+/).map((x) => parseInt(x, 10)).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50); }
		if (t.type==="player" && !t.ids.length) return PSToast(PSIO("请填写玩家 UID","Enter a player UID"));
		if (typeSel.value === "time") {
			t.rules = timeRules.filter((r) => r && r.from && r.to).map((r) => ({ from: String(r.from).trim(), to: String(r.to).trim(), tz: String(r.tz || "").trim() })).slice(0, 20);
			if (!t.rules.length || t.rules.some(r=>PSTimeHMToMin(r.from)==null || PSTimeHMToMin(r.to)==null || PSTimeHMToMin(r.from)===PSTimeHMToMin(r.to) || PSTimeRuleMinutes(r.tz)==null))
				return PSToast(PSIO("请检查时间段及其时区，起止时间不能相同","Check time ranges and zones. Start and end must differ."));
			if (timeRepeatCb.checked) { t.repeat = true; t.repeatSec = Math.max(0, Math.floor(Number(timeRepeatSecInp.value) || 0)); }
		}
		if (t.type==="others_enter") {
			if (PSEnterSeconds(playerCd.value)) t.playerCooldown=PSEnterSeconds(playerCd.value);
			if (PSEnterSeconds(returnCd.value)) t.returnCooldown=PSEnterSeconds(returnCd.value);
		}
		const trigCd = PSEnterSeconds(trigCdInp.value);
		if (t.type!=="script" && trigCd > 0) t.cooldown = trigCd;
		if (typeSel.value === "interact") {
			t.target = intTargetSel.value || "self";
			t.actions = intActions.slice(0, 50);
		}
		if (typeSel.value === "action") { t.name = String(actNameInp.value || "").slice(0, 64); t.group = actGroup; t.target = actTargetSel.value || "others"; }
		const list = (Array.isArray(enTriggers) ? enTriggers.slice() : []);
		if (existing) list[editIndex] = t; else list.push(t);
		
		if (en && t.type==="sca_event" && t.label && existing?.type==="sca_event" && en.name===existing.label?.slice(0,40))
			PSEntryUpdate(sc, en.id, { name:t.label.slice(0,40), triggers:list });
		else PSEntrySetTriggers(sc, entryId || "", list);
		close();
		PSUIRenderAll();
	});
	btns.appendChild(cancel);
	btns.appendChild(ok);
	box.appendChild(btns);
	overlay.appendChild(box);
	overlay.addEventListener("click", (ev) => { if (ev && ev.target === overlay) close(); });
	try { document.body.appendChild(overlay); } catch (e) {   }
}

 
function PSVariantGroupsOf(group) {
	const base = PSActBaseGroup(group);
	const out = [];
	try {
		const list = (typeof AssetGroup !== "undefined" && Array.isArray(AssetGroup)) ? AssetGroup : [];
		for (const g of list) {
			if (!g || !g.Name) continue;
			if (PSActBaseGroup(g.Name) === base && out.indexOf(g.Name) < 0) out.push(g.Name);
		}
	} catch (e) {   }
	if (out.indexOf(base) < 0) out.unshift(base);
	if (out.includes(group)) return [group,...out.filter(g=>g!==group)];
	return out;
}
 
function PSAssetGroupName(base, assetName) {
	const list = (typeof AssetGroup !== "undefined" && Array.isArray(AssetGroup)) ? AssetGroup : [];
	for (const gname of PSVariantGroupsOf(base)) {
		const g = list.find((x) => x && x.Name === gname);
		if (g && Array.isArray(g.Asset) && g.Asset.some((a) => a && a.Name === assetName)) return gname;
	}
	return base;
}
function PSAssetsOfGroup(group) {
	try {
		const list = (typeof AssetGroup !== "undefined" && Array.isArray(AssetGroup)) ? AssetGroup : [];
		const seen = new Set();
		const out = [];
		for (const gname of PSVariantGroupsOf(group)) {
			const ag = list.find((g) => g && g.Name === gname);
			for (const a of ((ag && Array.isArray(ag.Asset)) ? ag.Asset : [])) {
				if (!a || !a.Name || a.IsCharacter || seen.has(a.Name)) continue;
				seen.add(a.Name);
				out.push(a);
			}
		}
		return out;
	} catch (e) { return []; }
}

function PSAssetFieldsOf(group, name) {
	try {
		const out = ["type.g"];
		const a = (typeof AssetGet === "function") ? AssetGet("Female3DCG", group, name) : null;
		
		if (a && Array.isArray(a.Layer)) {
			for (const layer of a.Layer) {
				if (!layer || typeof layer !== "object") continue;
				if (Array.isArray(layer.CreateLayerTypes)) {
					for (const k of layer.CreateLayerTypes) if (k && out.indexOf("type." + k) < 0) out.push("type." + k);
				}
				if (layer.AllowTypes && typeof layer.AllowTypes === "object") {
					for (const k of Object.keys(layer.AllowTypes)) if (k && out.indexOf("type." + k) < 0) out.push("type." + k);
				}
			}
		}
		if (a && Array.isArray(a.Modules)) {
			for (const mod of a.Modules) if (mod && mod.Key && out.indexOf("type." + mod.Key) < 0) out.push("type." + mod.Key);
		}
		if (a && Array.isArray(a.Property)) {
			for (const p of a.Property) {
				const nm = (p && (p.Name || p)) ? String(p.Name || p) : "";
				if (nm && out.indexOf("prop." + nm) < 0) out.push("prop." + nm);
			}
		}
		for (const k of ["Intensity", "AutoPunish", "AutoPunishUndoTimeSetting", "AutoPunishUndoTime", "InflateLevel"]) {
			if (out.indexOf("prop." + k) < 0) out.push("prop." + k);
		}
		return out;
	} catch (e) { return ["type.g", "prop.Intensity", "prop.AutoPunish", "prop.AutoPunishUndoTimeSetting", "prop.AutoPunishUndoTime", "prop.InflateLevel"]; }
}


function PSPickerItems(group,withAuthor=false) {
	const rows = new Map(), variants = PSVariantGroupsOf(group);
	const family = typeof Player!=="undefined" && Player?.AssetFamily || "Female3DCG";
	const assets = typeof AssetGroup!=="undefined" && Array.isArray(AssetGroup) ? AssetGroup : [];
	const catalog = new Map();
	for (const g of variants) {
		for (const a of assets.find(x=>x.Name===g)?.Asset || []) {
			if (a?.Name && !a.IsCharacter) catalog.set(g+"|"+a.Name,a);
		}
	}
	function add(g,name,craft="",source="",asset,author=0) {
		if (!name || PSActBaseGroup(g)!==PSActBaseGroup(group)) return;
		const by=withAuthor && craft?Number(author)||0:0;
		const id=JSON.stringify([g,name,craft,by]);
		if (!rows.has(id)) {
			const a=asset || catalog.get(g+"|"+name);
			rows.set(id,{id,group:g,name,craft,by,asset:a,title:a?.Description || name});
		}
		if (source) rows.get(id)[source]=true;
	}
	function collect(c,source) {
		for (const it of c?.Appearance || []) {
			const a=it?.Asset;
			if (a?.Group?.Name) add(a.Group.Name,a.Name,it.Craft?.Name || "",source,a,it.Craft?.MemberNumber);
		}
	}
	const player=typeof Player!=="undefined" ? Player : null;
	collect(player,"worn");
	for (const c of typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter)?ChatRoomCharacter:[]) if (c!==player) collect(c,"room");
	for (const c of typeof Character!=="undefined" && Array.isArray(Character)?Character:[]) if (c!==player) collect(c,"seen");
	for (const craft of player?.Crafting || []) {
		if (!craft?.Name || !craft.Item) continue;
		const candidates=typeof CraftingAssets!=="undefined" && CraftingAssets?.[craft.Item];
		if (Array.isArray(candidates) && candidates.length) {
			for (const a of candidates) if (a?.Group) add(a.Group.Name,craft.Item,craft.Name,"recipe",a,player.MemberNumber);
		} else for (const g of variants) {
			let a=catalog.get(g+"|"+craft.Item);
			try { if (!a && typeof AssetGet==="function") a=AssetGet(family,g,craft.Item); } catch {}
			if (a) add(g,craft.Item,craft.Name,"recipe",a,player.MemberNumber);
		}
	}
	for (const [key,a] of catalog) add(key.split("|")[0],a.Name,"","catalog",a);
	const score = r=>(r.group===group?0:10)+(r.worn?0:r.craft?1:r.room?2:3);
	return [...rows.values()].sort((a,b)=>score(a)-score(b));
}

function PSUIItemListOpen(group,cb,name="",craft="",duration=false,by=0) {
	PSPickerOpen({mode:"item",group,name,craft,duration,by,save:r=>{
		cb(r.name,PSAssetFieldDefs(r.group,r.name),r.group,r.craft,r.by);
	}});
}

 
function PSJudgeBranchArray(n) {
	if (!n || n.type !== "judge") return null;
	if (n.judgeType === "dice") return { key: "diceBranches", list: Array.isArray(n.diceBranches) ? n.diceBranches : [] };
	if (n.judgeType === "player") return { key: "playerBranches", list: Array.isArray(n.playerBranches) ? n.playerBranches : [] };
	if (n.judgeType === "relation") return { key: "relationBranches", list: Array.isArray(n.relationBranches) ? n.relationBranches : [] };
	if (n.judgeType === "timewin") return {key:"timeRules",list:n.timeRules || []};
	if (n.judgeType === "room") return { key: "roomBranches", list: Array.isArray(n.roomBranches) ? n.roomBranches : [] };
	if (n.judgeType === "count") return { key: "countBranches", list: Array.isArray(n.countBranches) ? n.countBranches : [] };
	if (n.judgeType === "lottery") return { key: "lotteryBalls", list: Array.isArray(n.lotteryBalls) ? n.lotteryBalls : [] };
	return null;
}

 
function PSJudgePorts(n) {
	if (!n || n.type !== "judge") return [];
	const jb = PSJudgeBranchArray(n);
	const outs = [];
	if (jb && (jb.list.length || n.judgeType !== "dice")) {
		jb.list.forEach((b, bi) => outs.push({ kind: "jbr:" + bi, label: PSJudgeBranchLabel(n, b, bi), color: "#7ee0c8", id: b && b.nodeId }));
		if (n.judgeType === "timewin") outs.push({kind:"else",label:PST("judgeTimeOther"),color:"#f0b3ff",id:n.elseId});
		else if (n.judgeType === "player") outs.push({ kind: "else", label: PST("judgePlayerElse"), color: "#f0b3ff", id: n.elseId });
		if (n.judgeType === "lottery") outs.push({ kind: "lotteryEmpty", label: PST("lotteryEmptyLabel"), color: "#f0b3ff", id: n.lotteryEmptyId });
		return outs;
	}
	if (n.judgeType === "var") {
		outs.push({ kind: "gt", label: PST("portGt"), color: "#7ee0c8", id: n.varGtId });
		outs.push({ kind: "lt", label: PST("portLt"), color: "#f08080", id: n.varLtId });
		outs.push({ kind: "eq", label: PST("portEq"), color: "#f0b3ff", id: n.varEqId });
		return outs;
	}
	outs.push({ kind: "yes", label: PST("portYes"), color: "#7ee0c8", id: n.yesId });
	outs.push({ kind: "no", label: PST("portNo"), color: "#f08080", id: n.noId });
	return outs;
}

function PSJudgeBranchLabel(n, b, bi) {
	if (!b) return "?";
	if (n.judgeType === "timewin") return PSTimeBranchLabel(b);
	if (n.judgeType === "dice") return (Number(b.from) === Number(b.to)) ? String(b.from) : (String(b.from) + "-" + String(b.to));
	if (n.judgeType === "player") return (Array.isArray(b.ids) && b.ids.length) ? b.ids.join("/") : PST("judgePlayerBranchPh", bi + 1);
	if (n.judgeType === "relation") return PSRelationLabel(b.rel);
	if (n.judgeType === "room") return PST("judgeRoomBranchRangeLabel", b.from, b.to);
	if (n.judgeType === "count") return PST("judgeCountBranchRangeLabel", b.from, b.to);
	if (n.judgeType === "lottery") return PSLotteryColorLabel(b.color);
	return "?";
}

function PSJudgeSummary(n) {
	const t = (n && n.judgeType) || "coin";
	if (t === "coin") return PST("judgeCoin");
	if (t === "dice") {
		const expr = String(n.diceExpr || "1d6");
		const br = Array.isArray(n.diceBranches) ? n.diceBranches : [];
		if (br.length) return PST("judgeDice") + " " + expr + " · " + br.length + PST("judgeBranchesSuffix");
		const op = n.diceRule === "lte" ? "≤" : (n.diceRule === "eq" ? "=" : "≥");
		return PST("judgeDice") + " " + expr + " " + op + " " + (Number(n.diceThreshold) || 0);
	}
	if (t === "player") return PST("judgePlayer") + " · " + new Set(PSNormalizePlayerBranches(n.playerBranches).flatMap(b => b.ids)).size + PST("judgePeopleSuffix");
	if (t === "relation") return PST("judgeRelation");
	if (t === "room") return PST("judgeRoom");
	if (t === "count") return PST("judgeCount") + (n.countMode === "node" ? PST("judgeByNodeSuffix") : "");
	if (t === "timewin") return PST("judgeTimeWin") + " · " + (Array.isArray(n.timeRules) ? n.timeRules.length : 0) + PST("judgeRulesSuffix");
	if (t === "lottery") return PST("judgeLottery") + " · " + (Array.isArray(n.lotteryBalls) ? n.lotteryBalls.length : 0) + PST("judgeBallsSuffix");
	if (t === "var") return PST("judgeVar")+" · "+PSCompareExpression(n);
	return PST("judgeDice");
}

function PSUITypeLabel(type) {
	return PST({ chat: "typeChat", rp: "typeRp", narr: "typeNarr", action: "typeAction", leave: "typeLeave", outfit: "typeOutfit", judge: "typeJudge", call: "typeCall", var: "typeVar" }[type] || "typeChat");
}

function PSUIDelayText(delay) {
	const d = Number(delay) || 0;
	if (d <= 0) return PST("delayNow");
	return PST("delayChip", (Math.round(d * 100) / 100));
}

 
function PSUIOutgoingLine(sc, n, port) {
	const el = PSEl("div", { textAlign: "center", padding: "1px 0 4px", lineHeight: "1.4" });
	const id = port === "yes" ? n.yesId : (port === "no" ? n.noId : n.nextId);
	const target = id ? PSUINodeTargetLabel(sc, id) : null;
	const head = port === "yes" ? PST("connectYes") : (port === "no" ? PST("connectNo") : "↓");
	el.appendChild(PSEl("span", {
		display: "inline-block", padding: "2px 10px", fontSize: "12px", borderRadius: "10px",
		background: target ? "#2a2140" : "#1c1e2a",
		color: target ? "#d9c2ff" : "#6a7290",
		border: "1px solid " + (target ? "#9f7fd0" : PS_BORDER),
		maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
	}, PSEsc(head + " → " + (target ? target : PST("connectNone")))));
	return el;
}

const PSGraphViews = new WeakMap();
const PS_GRAPH_W = 212;
function PSGraphView(sc) {
	if (!PSGraphViews.has(sc)) PSGraphViews.set(sc, { x: 0, y: 0, z: 1, fit: true, selected: new Set() });
	return PSGraphViews.get(sc);
}

function PSGraphPorts(n) {
	const ports = n.type === "judge" ? PSJudgePorts(n) : [{ kind: "out", id: n.nextId, label: PST("portOut"), color: "#71bcff" }];
	if (n.type === "call" && n.callMode === "wait") {
		(n.callBranches || []).forEach((b,i)=>ports.push({kind:"exit:"+i,label:PST("graphExit")+" "+(i+1),id:b?.nextId,color:"#7ee0c8"}));
		ports.push({kind:"fallback",label:PST("graphOther"),id:n.callFallbackId,color:"#f0b3ff"});
	}
	return ports.concat({ kind: "extra", label: PST("graphParallel"), color: "#b398ff" });
}


function PSGraphVertical() { return PSStorage.get("PlayScriptGraphDirection") === "vertical"; }
function PSGraphSetPos(sc,a,vertical) {
	const target = a.n || (a.en.id ? a.en : sc.graphEntry);
	if (target) Object.assign(target,vertical ? {verticalX:a.x,verticalY:a.y} : a.n ? {nx:a.x,ny:a.y} : {ex:a.x,ey:a.y});
}
function PSGraphLayout(sc, reset, vertical = PSGraphVertical()) {
	const nodes = new Map(), entries = [], links = [];
	sc.nodes.forEach((n, i) => {
		const ports = PSGraphPorts(n);
		nodes.set(n.id, { n, i, ports, w: vertical ? Math.max(PS_GRAPH_W,ports.length*(n.type==="judge" && ["timewin","room","count","player"].includes(n.judgeType)?(PSUI.lang==="en"?132:96):66)) : PS_GRAPH_W, h: vertical ? 116 : 84 + 22 * ports.length, depth: 0, parents: [], kids: [] });
	});
	const add = (a, b, port, index) => {
		if (!b || a === b) return;
		links.push({ a, b, port, index });
		if (a.n && !a.kids.includes(b)) {
			a.kids.push(b);
			b.parents.push(a);
		}
	};
	for (const a of nodes.values()) {
		a.ports.forEach((p, i) => {
			if (p.kind === "extra") {
				for (const id of a.n.extraIds || []) add(a, nodes.get(id), p, i);
			} else add(a, nodes.get(p.id), p, i);
		});
	}
	
	const pending = new Set(nodes.values()), order = [];
	while (pending.size) {
		let next;
		for (const item of pending) {
			if (item.parents.every(p => !pending.has(p))) { next = item; break; }
		}
		if (!next) next = pending.values().next().value;
		pending.delete(next);
		order.push(next);
		for (const child of next.kids) if (pending.has(child)) child.depth = Math.max(child.depth, next.depth + 1);
	}
	
	const groups = [], seen = new Set();
	function component(seed) {
		const part = {items:[], levels:[], w:0, h:0};
		groups.push(part);
		const visit = a => {
			if (seen.has(a)) return;
			seen.add(a);
			(part.levels[a.depth] ||= []).push(a);
			a.kids.forEach(visit);
			a.parents.forEach(visit);
		};
		if (seed) visit(seed);
		return part;
	}
	PSEntriesOf(sc).forEach((en,i)=>{
		const target=nodes.get(en.startNodeId);
		const port={kind:"entry",color:"#54dbb7",label:PST("graphStart")};
		const a={en,i,w:166,h:vertical?96:84,ports:[port]};
		entries.push(a);
		add(a,target,port,0);
		if (target) {
			(target.starts ||= []).push(a);
			if (!seen.has(target)) component(target);
		} else component().items.push(a);
	});
	for (const a of order) if (!seen.has(a)) component(a);

	
	const cross = a=>vertical ? a.w : a.h;
	const entrySpan = cross(entries[0]), entryStep = entrySpan + (vertical?38:32);
	const stack = a=>Math.max(cross(a), (a.starts?.length || 0)*entryStep - (entryStep-entrySpan));
	function place(part,a,u,v) {
		a.x=Math.round(vertical?v:u);
		a.y=Math.round(vertical?u:v);
		part.items.push(a);
		part.w=Math.max(part.w,a.x+a.w);
		part.h=Math.max(part.h,a.y+a.h);
	}
	for (const part of groups) {
		if (!part.levels.length) { place(part,part.items.pop(),0,0); continue; }
		let u=0;
		const spans=part.levels.map(col=>col.reduce((total,a)=>total+stack(a)+44,-44));
		const span=Math.max(...spans);
		part.levels.forEach((col,depth)=>{
			const lead=col.some(a=>a.starts) ? (vertical?150:252) : 0;
			for (const a of col) {
				const prev=a.parents.filter(p=>p.depth<depth);
				a.rank=prev.length ? prev.reduce((s,p)=>s+p.center+p.kids.indexOf(a)*12,0)/prev.length :
					a.starts?.[0]?.i ?? entries.length+a.i;
			}
			col.sort((a,b)=>a.rank-b.rank);
			let v=(span-spans[depth])/2;
			for (const a of col) {
				a.center=v+stack(a)/2;
				for (const [j,start] of (a.starts || []).entries())
					place(part,start,u,a.center-entrySpan/2+(j-(a.starts.length-1)/2)*entryStep);
				place(part,a,u+lead,a.center-cross(a)/2);
				v+=stack(a)+44;
			}
			u+=lead+(vertical?202:314);
		});
	}

	
	const gapX=110, gapY=62;
	const rowWidth=groups.reduce((w,g)=>w+g.w+gapX,0);
	function pack(limit,apply) {
		let x=0,y=0,h=0,w=0;
		for (const part of groups) {
			if (x && x+part.w>limit) { y+=h+gapY; x=0; h=0; }
			if (apply) for (const a of part.items) { a.x+=12+x; a.y+=vertical?12+y:40+y; }
			w=Math.max(w,x+part.w);
			h=Math.max(h,part.h);
			x+=part.w+gapX;
		}
		return Math.max(w/1.5,y+h)+0.08*(w+y+h);
	}
	let best=vertical ? rowWidth : 0;
	if (groups.length>=4) {
		let score=Infinity, width=0;
		for (const part of groups) {
			width+=part.w;
			const cost=pack(width,false);
			if (cost<score) { best=width; score=cost; }
			width+=gapX;
		}
	}
	pack(best,true);
	
	const taken=[];
	for (const part of groups) {
		for (const a of part.items) {
			const src=a.n || a.en;
			const px=vertical ? src.verticalX : a.n ? src.nx : src.ex;
			const py=vertical ? src.verticalY : a.n ? src.ny : src.ey;
			a.fixed=!reset && Number.isFinite(px) && Number.isFinite(py);
			if (a.fixed) {
				a.dx=px-a.x; a.dy=py-a.y; a.x=px; a.y=py;
				taken.push(a);
			}
		}
	}
	for (const part of groups) {
		const anchor=part.items.find(a=>a.fixed);
		for (const a of part.items) {
			if (a.fixed) continue;
			const near=a.n ? a.parents.find(p=>p.fixed) || a.starts?.find(e=>e.fixed) : nodes.get(a.en.startNodeId);
			const ref=near?.fixed ? near : anchor;
			if (ref) { a.x+=ref.dx; a.y+=ref.dy; }
			let other;
			while ((other=taken.find(b=>a.x<b.x+b.w+16 && a.x+a.w+16>b.x && a.y<b.y+b.h+16 && a.y+a.h+16>b.y))) {
				if (vertical) a.x=other.x+other.w+44;
				else a.y=other.y+other.h+44;
			}
			taken.push(a);
		}
	}
	return {vertical,nodes,entries,links,all:[...entries,...nodes.values()]};
}

function PSPlaceMissingNodes(sc) {
	const pos = new Map();
	if (sc) for (const [id, a] of PSGraphLayout(sc).nodes) pos.set(id, { x: a.x, y: a.y });
	return pos;
}

function PSUIAutoLayout() {
	const sc = PSFindScript(PSUI.selScriptId);
	if (!sc) return;
	PSUIHistoryPush(sc);
	const graph = PSGraphLayout(sc,true);
	for (const a of graph.all) PSGraphSetPos(sc,a,graph.vertical);
	const view=PSGraphView(sc);
	view.fit=true;
	view.locate=graph.entries.length>4 && (PSUI.selTrigger || !!PSUI.selNodeId);
	PSStore.requestSave();
}

const PSGraphRefs = ["nextId","yesId","noId","elseId","varGtId","varLtId","varEqId","lotteryEmptyId","callFallbackId","varTargetNode"];
function PSGraphMapLinks(node, map) {
	for (const key of PSGraphRefs) if (node[key]) node[key] = map(node[key]);
	node.extraIds = (node.extraIds || []).map(map).filter(Boolean);
	for (const key of ["diceBranches","playerBranches","relationBranches","roomBranches","countBranches","lotteryBalls","timeRules"]) {
		for (const branch of node[key] || []) if (branch && branch.nodeId) branch.nodeId = map(branch.nodeId);
	}
	for (const branch of node.callBranches || []) if (branch && branch.nextId) branch.nextId = map(branch.nextId);
}

function PSGraphEdit(sc, graph, selected, copy) {
	const group = Array.from(graph.nodes.values()).filter(a => selected.has(a.n.id));
	if (!group.length) return;
	if (copy && sc.nodes.length + group.length > PS_MAX_NODES) return PSToast(PST("toastMaxNodes", PS_MAX_NODES));
	PSUIHistoryPush(sc);
	const view = PSGraphView(sc);
	view.selected = new Set();
	PSUI.selTrigger = false;
	PSUI.selNodeId = null;
	if (copy) {
		const ids = new Map(group.map(a => [a.n.id, PSUid("n")]));
		const dy = Math.max(...graph.all.map(a => a.y + a.h)) + 44 - Math.min(...group.map(a => a.y));
		for (const a of group) {
			const n = JSON.parse(JSON.stringify(a.n));
			n.id = ids.get(a.n.id);
			delete n.nx; delete n.ny; delete n.verticalX; delete n.verticalY;
			PSGraphSetPos(sc,{n,x:a.x,y:a.y+dy},graph.vertical);
			PSGraphMapLinks(n, id => ids.get(id) || null);
			if (a.n.varTargetNode) n.varTargetNode=ids.get(a.n.varTargetNode) || a.n.varTargetNode;
			sc.nodes.push(n);
			view.selected.add(n.id);
		}
		PSUI.selNodeId = view.selected.values().next().value;
		view.locate = true;
	} else {
		sc.nodes = sc.nodes.filter(n => !selected.has(n.id));
		for (const n of sc.nodes) PSGraphMapLinks(n, id => selected.has(id) ? null : id);
		PSScanScriptLinks(sc);
	}
	PSStore.requestSave();
	PSUIRenderAll();
}


const PSHistories = new WeakMap();
function PSHistoryTouch(sc, key) {
	if (!sc) return;
	const h = PSHistories.get(sc);
	if (h && h.batch) return;
	const now = Date.now();
	if (h && h.key === key && now - h.at < 800) {
		h.at = now;
		return;
	}
	PSUIHistoryPush(sc);
	Object.assign(PSHistories.get(sc), { key, at: now });
}

function PSUIHistoryPush(sc) {
	if (!sc || PSHistories.get(sc)?.batch) return;
	if (!PSHistories.has(sc)) PSHistories.set(sc, { undo: [], redo: [] });
	const h = PSHistories.get(sc);
	h.undo.push(JSON.stringify({ nodes: sc.nodes, entries: sc.entries || [], graphEntry: sc.graphEntry, triggers: sc.triggers || [] }));
	if (h.undo.length > 50) h.undo.shift();
	h.redo.length = 0;
	h.key = null;
}

function PSUIHistoryStep(sc, redo) {
	const h = PSHistories.get(sc);
	if (!h) return false;
	const from = redo ? h.redo : h.undo;
	const to = redo ? h.undo : h.redo;
	if (!from.length) return false;
	h.key = null;
	to.push(JSON.stringify({ nodes: sc.nodes, entries: sc.entries || [], graphEntry: sc.graphEntry, triggers: sc.triggers || [] }));
	const snap = JSON.parse(from.pop());
	sc.nodes = snap.nodes;
	sc.entries = snap.entries;
	sc.graphEntry = snap.graphEntry;
	sc.triggers = snap.triggers || [];
	PSPruneDisabledEntries(sc);
	PSDurationRefresh();
	PSStore.requestSave();
	return true;
}

function PSGraphBranch(sc,kind,fromId,id) {
	if (kind === "entry") {
		const entry = fromId === "@default" ? sc.graphEntry : sc.entries.find(e=>e.id===fromId);
		if (!entry) return false;
		PSUIHistoryPush(sc);
		entry.startNodeId = id;
		PSStore.requestSave();
		return true;
	}
	if (kind === "fallback") PSUpdateNode(sc.id,fromId,{callFallbackId:id});
	else {
		const branches = sc.nodes.find(n=>n.id===fromId)?.callBranches;
		const index = Number(kind.slice(5));
		if (!branches?.[index]) return false;
		PSUpdateNode(sc.id,fromId,{callBranches:branches.map((b,i)=>i===index?{...b,nextId:id}:b)});
	}
	return true;
}

function PSUIConnect(sc, kind, fromId, toId) {
	if (!sc || !fromId || !toId || fromId === toId) return false;
	if (PSHistories.has(sc)) PSHistories.get(sc).key = null;
	if (kind === "entry" || kind === "fallback" || kind.startsWith("exit:")) return PSGraphBranch(sc,kind,fromId,toId);
	if (kind === "extra") {
		const n = sc.nodes.find((x) => x.id === fromId);
		if (!n) return false;
		const cur = (Array.isArray(n.extraIds) ? n.extraIds : []).filter((x) => x !== toId);
		cur.push(toId);
		PSUpdateNode(sc.id, fromId, { extraIds: cur });
		return true;
	}
	if (kind === "lotteryEmpty") {
		PSUpdateNode(sc.id, fromId, { lotteryEmptyId: toId });
		return true;
	}
	if (kind.indexOf("jbr:") === 0) {
		const n = sc.nodes.find((x) => x.id === fromId);
		const jb = PSJudgeBranchArray(n);
		const i = parseInt(kind.slice(4), 10);
		if (!jb || !jb.list[i]) return false;
		const br = jb.list.map((b, bi) => bi === i ? Object.assign({}, b, { nodeId: toId }) : b);
		const patch = {};
		patch[jb.key] = br;
		PSUpdateNode(sc.id, fromId, patch);
		return true;
	}
	const field = ({ out: "nextId", yes: "yesId", no: "noId", else: "elseId", gt: "varGtId", lt: "varLtId", eq: "varEqId" })[kind];
	if (!field) return false;
	const patch = {};
	patch[field] = toId;
	if (kind === "out") patch.stop = false;
	PSUpdateNode(sc.id, fromId, patch);
	return true;
}

function PSUIDisconnect(sc, kind, fromId, extraId) {
	if (sc && (kind === "entry" || kind === "fallback" || kind.startsWith("exit:"))) return PSGraphBranch(sc,kind,fromId,null);
	if (PSHistories.has(sc)) PSHistories.get(sc).key = null;
	if (!sc) return false;
	if (kind === "extra") {
		const n = sc.nodes.find((x) => x.id === fromId);
		if (!n) return false;
		PSUpdateNode(sc.id, fromId, { extraIds: (n.extraIds || []).filter((x) => x !== extraId) });
		return true;
	}
	if (kind === "lotteryEmpty") {
		PSUpdateNode(sc.id, fromId, { lotteryEmptyId: null });
		return true;
	}
	if (kind.indexOf("jbr:") === 0) {
		const n = sc.nodes.find((x) => x.id === fromId);
		const jb = PSJudgeBranchArray(n);
		const i = parseInt(kind.slice(4), 10);
		if (!jb || !jb.list[i]) return false;
		const br = jb.list.map((b, bi) => bi === i ? Object.assign({}, b, { nodeId: null }) : b);
		const patch = {};
		patch[jb.key] = br;
		PSUpdateNode(sc.id, fromId, patch);
		return true;
	}
	const field = ({ out: "nextId", yes: "yesId", no: "noId", else: "elseId", gt: "varGtId", lt: "varLtId", eq: "varEqId" })[kind];
	if (!field) return false;
	const patch = {};
	patch[field] = null;
	if (kind === "out") patch.stop = true;
	PSUpdateNode(sc.id, fromId, patch);
	return true;
}

function PSUISelectNode(id) {
	const sc = PSFindScript(PSUI.selScriptId);
	if (!sc) return;
	PSUI.selNodeId = id;
	PSUI.selTrigger = false;
	PSUIRenderAll();
}

function PSUIDefaultViewFor(sc) {
	return !sc || sc.graphVersion === 1;
}

function PSMigrateGraph(sc) {
	if (sc.graphVersion === 1) return;
	const nodes = sc.nodes;
	const run = {nodes,branchNodes:PSBranchNodeSet(nodes)};
	const starts = new Set((sc.entries || []).map(e=>e.startNodeId));
	for (const n of nodes) {
		if (n.type === "judge" || n.nextId) continue;
		const next = PSNodeNext(run,n);
		if (next && !starts.has(next.id)) n.nextId = next.id;
	}
	sc.graphEntry = {startNodeId:sc.entries?.length ? null : nodes[0]?.id || null,...(sc.graphEntry?.enabled===false ? {enabled:false} : {})};
	for (const en of sc.entries || []) if (!en.startNodeId) en.startNodeId = nodes[0]?.id || null;
	sc.graphVersion = 1;
	PSHistories.delete(sc);
	PSStore.requestSave();
}

function PSScanScriptLinks(sc) {
	if (!sc || !Array.isArray(sc.nodes)) return false;
	const ids = new Set(sc.nodes.map((n) => n.id));
	const ok = (x) => typeof x === "string" && ids.has(x);
	let changed = false;
	for (const n of sc.nodes) {
		PSGraphMapLinks(n,id=>{ if (ok(id)) return id; changed = true; return null; });
	}
	for (const en of [...(sc.entries || []), ...(sc.graphEntry ? [sc.graphEntry] : [])]) {
		if (en.startNodeId && !ok(en.startNodeId)) { en.startNodeId = null; changed = true; }
		if (sc.graphVersion !== 1 && en !== sc.graphEntry && !en.startNodeId && sc.nodes.length) { en.startNodeId = sc.nodes[0].id; changed = true; }
	}
	if (changed) PSStore.requestSave();
	return changed;
}

function PSUISelectScript(id) {
	PSUI.selScriptId = id;
	PSUI.selNodeId = null;
	PSUI.selTrigger = false;
	if (PSUI.win.w < 970) PSUI.hideScripts=true;
	const sc = PSFindScript(id);
	if (sc) { try { PSScanScriptLinks(sc); } catch (e) {   } }
	PSUI.canvasMode = PSUIDefaultViewFor(sc);
	PSUIRenderAll();
}

function PSGraphBody(n, sc) {
	if (n.type === "leave") return "";
	let body = "";
	if (n.type === "var") {
		const op=n.varOp || "set", name=n.varName || "?";
		const target=PSScopedLabel(n.varScope || "script",name);
		const source=PSDataOperand(n);
		if (op==="resetlottery" || op==="lastlottery") {
			const index=sc.nodes.findIndex(x=>x.id===n.varTargetNode && x.type==="judge" && x.judgeType==="lottery");
			body=(op==="lastlottery"?PST("varOpLastLottery"):PST("varOpResetLottery"))+" · "+(index<0?"?":"#"+(index+1));
			if (op==="lastlottery") body+="\n→ "+target;
		} else {
			const random=op==="random" || source?.kind==="random";
			const right=random?PSRandomLabel(n):source?.kind==="var"?PSScopedLabel(source.scope,source.name || "?"):String(source?.value ?? 0);
			const sign=op==="calc"?({"+":"+=","-":"−=","*":"×=","/":"÷="})[n.varCalcOp || "+"]:op==="add"?"+=":op==="sub"?"−=":"=";
			body=target+" "+sign+" "+right;
			if (random) {
				const vars=PSRandomBounds(n).filter(b=>b.kind==="var");
				if (vars.length) body+="\n"+vars.map(b=>PSScopedLabel(b.scope,b.name || "?")).join(" / ");
			} else if (n.varScope!=="run" && n.varName) body+="\n"+PST("varCurrent",name,PSVarGet(name,null,sc,n.varScope || "script"));
		}
	} else if (n.type === "call") {
		const t = n.callScriptId ? PSFindScript(n.callScriptId) : null;
		body = (n.callMode || "parallel") + " → " + (t?.name || n.callScriptName || "?")+(n.handshake?"\n"+PST("handshakeLabel")+" "+n.handshake:"");
	} else if (n.type === "judge") {
		body = PSJudgeSummary(n);
	} else {
		body = n.type === "outfit" ? (n.outfitOnly?PSWearLabel(n):PST("outfitPreview")) : String(n.text || "").slice(0, 100) || PST("graphEmpty");
	}
	return body;
}

function PSGraphPath(x, y, X, Y, lane) {
	const span = Math.min(160, Math.max(40, (X - x) * 0.48));
	if (lane == null && X > x) return "M"+x+","+y+" C"+(x+span)+","+y+" "+(X-span)+","+Y+" "+X+","+Y;
	const via = lane == null ? Math.min(y, Y) - 125 : lane;
	return "M"+x+","+y+" C"+(x+62)+","+y+" "+(x+12)+","+via+" "+(x+48)+","+via+
		" H"+(X-48)+" C"+(X-12)+","+via+" "+(X-62)+","+Y+" "+X+","+Y;
}


function PSGraphEntryOptions(entries, query) {
	const q=String(query || "").trim().toLowerCase(), number=/^#\d+$/.test(q)?Number(q.slice(1)):null;
	const results=[];
	entries.forEach((en,i)=>{
		const name=en.name || PST("entryName",i+1), triggers=en.triggers || [];
		const match=t=>[PSTriggerLabel(t),t.uuid,t.label].some(s=>s && s.toLowerCase().includes(q));
		const t=q && triggers.find(match);
		if (number!==null ? number!==i+1 : q && !name.toLowerCase().includes(q) && !t) return;
		const trigger=t || triggers[0];
		const info=trigger?.type==="sca_event" ? (trigger.label && trigger.label!==name ? trigger.label+" · " : "")+trigger.uuid :
			trigger ? PSTriggerLabel(trigger) : PST("triggersEmpty");
		results.push({en,i,name,info});
	});
	return results;
}

function PSGraphEntryPicker(wrap,sc,button) {
	if (PSUI.closeEntryNav) return PSUI.closeEntryNav(true);
	const entries=PSEntriesOf(sc), view=PSGraphView(sc);
	const panel=PSEl("div",{position:"absolute",zIndex:"5",left:"9px",top:"8px",width:"min(350px, calc(100% - 18px))",
		maxHeight:"calc(100% - 16px)",display:"flex",flexDirection:"column",boxSizing:"border-box",border:"1px solid #52627a",
		background:"#171e2c",borderRadius:"10px",padding:"9px",gap:"7px",boxShadow:"0 8px 28px #0008",cursor:"auto",touchAction:"auto"});
	const top=PSEl("div",{display:"flex",alignItems:"center",gap:"6px"});
	const field=PSEl("input",{minWidth:"0",flex:"1",padding:"8px 9px",fontSize:"13px",color:"#f1f5ff",background:"#101723",
		border:"1px solid #56dabc",outline:"none",borderRadius:"6px",userSelect:"text"});
	field.setAttribute("data-ps-entry-search","");
	field.placeholder=PSIO("搜索名称、触发条件、UUID 或 #序号","Name, trigger, UUID or #number");
	field.setAttribute("aria-label",field.placeholder);
	field.autocomplete="off";
	const count=PSEl("span",{fontSize:"12px",color:"#a3bfce",whiteSpace:"nowrap"});
	const exit=PSSmallBtn("×",()=>close(true));
	exit.title=PSIO("关闭","Close");
	top.appendChild(field); top.appendChild(count); top.appendChild(exit);
	const list=PSEl("div",{overflowY:"auto",overscrollBehavior:"contain",minHeight:"0",touchAction:"pan-y"});
	panel.appendChild(top); panel.appendChild(list); wrap.appendChild(panel);
	button.setAttribute("aria-expanded","true");
	let rows=[],cursor=0;
	function outside(ev) {
		if (!panel.contains(ev.target) && !button.contains(ev.target)) close(false);
	}
	function close(focus) {
		document.removeEventListener?.("pointerdown",outside,true);
		PSUI.closeEntryNav=null;
		panel.remove();
		button.setAttribute("aria-expanded","false");
		if (focus) wrap.focus({preventScroll:true});
	}
	function highlight(index,scroll) {
		if (!rows.length) return;
		cursor=PSClamp(index,0,rows.length-1);
		rows.forEach((row,i)=>{ row.style.background=i===cursor ? "#304759" : "transparent"; });
		if (scroll) rows[cursor].scrollIntoView?.({block:"nearest"});
	}
	function render() {
		const results=PSGraphEntryOptions(entries,field.value);
		count.textContent=results.length+" / "+entries.length;
		list.innerHTML="";
		list.scrollTop=0;
		const clipped={overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",display:"block"};
		rows=results.map(({en,i,name,info},index)=>{
			const row=PSEl("button",{display:"flex",alignItems:"center",gap:"8px",width:"100%",padding:"7px",
				border:"0",textAlign:"left",borderRadius:"6px",cursor:"pointer",color:"#e8edf6",fontSize:"13px"});
			row.setAttribute("data-ps-entry-go",en.id || "@default");
			row.title=name+"\n"+info;
			row.tabIndex=-1;
			const indexTag=PSEl("span",{font:"bold 12px monospace",color:"#7ce2cc"});
			indexTag.textContent=String(i+1).padStart(2,"0");
			const detail=PSEl("span",{flex:"1",minWidth:"0"});
			const title=PSEl("span",{...clipped,fontWeight:"600"});
			title.textContent=name;
			const hint=PSEl("span",{...clipped,fontSize:"11px",color:"#afbdce",marginTop:"3px"});
			hint.textContent=info;
			detail.appendChild(title); detail.appendChild(hint);
			row.appendChild(indexTag); row.appendChild(detail);
			const active=(view.entry || "")===(en.id || "");
			const status=PSEl("span",{fontSize:"11px",color:en.startNodeId?"#83e3d0":"#f3be86"});
			status.textContent=en.enabled===false ? PSIO("已停用","Disabled") : en.startNodeId ? (active ? "✓" : "") : PSIO("未连线","Unlinked");
			if (en.enabled===false) status.style.color="#ffadb6";
			row.appendChild(status);
			row.addEventListener("pointermove",()=>{ if (cursor!==index) highlight(index,false); });
			row.addEventListener("click",()=>{ close(false); PSGraphFocusEntry(sc,en.id,false); });
			list.appendChild(row);
			return row;
		});
		if (!rows.length) list.appendChild(PSEl("div",{padding:"12px",fontSize:"13px",color:PS_TEXT_DIM},PSIO("没有匹配的入口","No matching entries")));
		highlight(field.value ? 0 : results.findIndex(r=>r.en.id===view.entry),true);
	}
	PSUI.closeEntryNav=close;
	document.addEventListener?.("pointerdown",outside,true);
	panel.addEventListener("wheel",e=>e.stopPropagation());
	panel.addEventListener("pointerdown",e=>e.stopPropagation());
	field.addEventListener("input",render);
	field.addEventListener("keydown",e=>{
		e.stopPropagation();
		if (e.isComposing) return;
		if (e.key==="ArrowDown" || e.key==="ArrowUp") highlight(cursor+(e.key==="ArrowUp"?-1:1),true);
		else if (e.key==="Enter") rows[cursor]?.click();
		else return;
		e.preventDefault();
	});
	render();
	field.focus({preventScroll:true});
}

function PSUICanvasBuild(box, sc, toolbar, btn) {
	PSUI.armed.canvasDelete?.cancel();
	const view = PSGraphView(sc);
	const graph = PSGraphLayout(sc);
	const { nodes, links, all, vertical } = graph;
	const many=graph.entries.length>4;
	const entryIndex=()=>Math.max(0,graph.entries.findIndex(a=>a.en.id===view.entry));
	if (PSUI.selTrigger) view.entry=graph.entries[entryIndex()].en.id || "";
	const axes = a => vertical ? {x:a.y,y:a.x,w:a.h,h:a.w} : a;
	const el = (root, tag, style, text) => {
		const child = PSEl(tag, style, text == null ? null : PSEsc(String(text)));
		root.appendChild(child);
		return child;
	};
	const svg = (parent, tag, attrs) => {
		const item = document.createElementNS ? document.createElementNS("http:" + "/" + "/www.w3.org/2000/svg", tag) : document.createElement(tag);
		for (const key in attrs) item.setAttribute(key, String(attrs[key]));
		parent.appendChild(item);
		return item;
	};
	const wrap = el(box, "div", { flex: "1", minHeight: "0", position: "relative", overflow: "hidden", isolation: "isolate", userSelect: "none", touchAction: "none", cursor: "grab", outline: "none", backgroundColor: "#10131c", backgroundImage: "radial-gradient(circle, #353d51 1px, transparent 1.15px)" });
	wrap.id = "ps-graph";
	wrap.tabIndex = 0;
	const inner = el(wrap, "div", { position: "absolute", left: "0", top: "0", width: "0", height: "0", transformOrigin: "0 0" });
	const rootSVG = svg(inner, "svg", { width: 1, height: 1, style: "position:absolute;overflow:visible;pointer-events:none" });
	const wires = vertical ? svg(rootSVG,"g",{transform:"matrix(0 1 1 0 0 0)"}) : rootSVG;
	const selected = view.selected;
	if (PSUI.selNodeId && !selected.has(PSUI.selNodeId)) { selected.clear(); selected.add(PSUI.selNodeId); }
	if (PSUI.selTrigger || !PSUI.selNodeId) selected.clear();
	for (const id of selected) if (!nodes.has(id)) selected.delete(id);
	const action = (parent, name, fn, title) => {
		const b = btn(name, false);
		b.title = title || name;
		b.addEventListener("click", fn);
		parent.appendChild(b);
		return b;
	};
	function history(redo) {
		if (!PSUIHistoryStep(sc, redo)) return;
		selected.clear();
		if (!sc.nodes.some(n => n.id === PSUI.selNodeId)) PSUI.selNodeId = null;
		view.fit = true;
		view.locate = many && (PSUI.selTrigger || !!PSUI.selNodeId);
		PSUIRenderAll();
	}
	const openEntries=()=>PSGraphEntryPicker(wrap,sc,nav);
	const nav=action(toolbar,PSIO("入口","Entries")+" "+graph.entries.length+" ▾",openEntries,
		PSIO("查找入口 (G) · 上一个 / 下一个 (PageUp / PageDown)","Find entry (G) · Previous / next (PageUp / PageDown)"));
	nav.setAttribute("data-ps-entry-nav","");
	nav.setAttribute("aria-expanded","false");
	PSStyle(nav,{background:"#1c393c",border:"1px solid #356460",color:"#8de5d6",fontWeight:"600"});
	action(toolbar, PST("undo"), () => history(false), PST("undo")+"  Ctrl+Z");
	action(toolbar, PST("redo"), () => history(true), PST("redo")+"  Ctrl+Y");
	const controls = el(wrap,"div",{position:"absolute",left:"10px",bottom:"10px",display:"flex",alignItems:"center",gap:"3px",background:"#191e2df5",border:"1px solid #39415a",padding:"4px",borderRadius:"9px",cursor:"default"});
	const scaleAt = (z, x, y) => {
		const k = PSClamp(z, 0.006, 2.5) / view.z;
		view.x = x - (x - view.x) * k;
		view.y = y - (y - view.y) * k;
		view.z *= k;
		view.fit = false;
		transform();
	};
	const zoom = k => scaleAt(k ? view.z * k : 1, wrap.clientWidth / 2, wrap.clientHeight / 2);
	action(controls, "−", () => zoom(0.8), PST("graphOut"));
	const percent = action(controls, "100%", () => zoom(0), PST("graphReset"));
	action(controls, "+", () => zoom(1.25), PST("graphIn"));
	action(controls, PST("graphFit"), () => frame(all, true));
	action(controls, PST("graphLocate"), () => locate());
	action(controls,PST(vertical?"graphVertical":"graphHorizontal"),()=>{
		PSStorage.set("PlayScriptGraphDirection",vertical?"horizontal":"vertical");
		view.fit=true;
		view.locate=many && (PSUI.selTrigger || !!PSUI.selNodeId);
		PSUIRenderAll();
	},PST(vertical?"graphHorizontal":"graphVertical"));
	for (const b of Array.from(controls.children)) b.style.padding="6px";
	const multi = el(toolbar,"div",{display:"flex",marginLeft:"auto",gap:"5px",alignItems:"center"});
	const count = el(multi,"span",{color:"#93e5db",padding:"0 5px",fontSize:"12px"});
	action(multi,PST("graphCopy"),()=>PSGraphEdit(sc,graph,selected,true),"Ctrl+D");
	const del = action(multi,PST("delNode"),()=>{
		PSArm("canvasDelete",del,PST("delNodeConfirm"),()=>PSGraphEdit(sc,graph,selected,false),true);
	},"Delete");
	del.id = "ps-canvas-delete";
	PSStyle(del,{color:"#fff",background:"#7a2c3a",minWidth:PSUI.lang==="en"?"9em":"6em"});
	const mini = el(wrap,"div",{position:"absolute",right:"10px",bottom:"10px",width:"136px",height:"86px",border:"1px solid #404862",borderRadius:"7px",overflow:"hidden",cursor:"crosshair",background:"#171d2bf2"});
	mini.id = "ps-minimap";
	const map = svg(mini,"svg",{width:136,height:86});
	const viewport = svg(map,"rect",{stroke:"#7edfd6",fill:"#55dec41c",rx:2});
	let mx, my, mz;
	function bounds(list) {
		const x = Math.min(...list.map(a=>a.x)), y = Math.min(...list.map(a=>a.y));
		return { x, y, w: Math.max(...list.map(a=>a.x+a.w))-x, h: Math.max(...list.map(a=>a.y+a.h))-y };
	}
	function transform() {
		const {x,y,z} = view;
		inner.style.transform = "translate("+x+"px,"+y+"px) scale("+z+")";
		const pitch = z * 24 * Math.pow(2, Math.max(0,Math.ceil(Math.log2(0.55/z))));
		wrap.style.backgroundSize = pitch+"px "+pitch+"px";
		wrap.style.backgroundPosition = x+"px "+y+"px";
		percent.textContent = Math.round(z*100)+"%";
		mini.style.display = wrap.clientWidth >= 490 && wrap.clientHeight >= 235 && all.length > 2 ? "block" : "none";
		viewport.setAttribute("x",mx-x*mz/z);
		viewport.setAttribute("y",my-y*mz/z);
		viewport.setAttribute("width",wrap.clientWidth*mz/z);
		viewport.setAttribute("height",wrap.clientHeight*mz/z);
	}
	function frame(list, fit) {
		const r = bounds(list), w = wrap.clientWidth || 560, h = wrap.clientHeight || 400;
		const safe = w >= 490 && h >= 235 && all.length > 2 ? 109 : 55;
		view.z = Math.max(0.006,Math.min(fit ? 1 : 1.1,Math.max(40,w-54)/r.w,Math.max(40,h-safe-32)/r.h));
		view.x = (w-r.w*view.z)/2-r.x*view.z;
		view.y = (h-safe+14-r.h*view.z)/2-r.y*view.z;
		view.fit = fit;
		transform();
	}
	function locate() {
		const items = all.filter(a=>a.n && selected.has(a.n.id));
		if (items.length) return frame(items,false);
		const entry=graph.entries[entryIndex()], first=nodes.get(entry.en.startNodeId);
		if (first) {
			const r=bounds([entry,first]);
			const w=wrap.clientWidth || 560, h=wrap.clientHeight || 400;
			const safe=w>=490 && h>=235 && all.length>2 ? 109 : 55;
			if ((w-54)/r.w>=0.65 && (h-safe-32)/r.h>=0.65) return frame([entry,first],false);
		}
		frame([entry],false);
	}
	function paintSelection() {
		for (const a of all) {
			const on = a.n ? selected.has(a.n.id) : PSUI.selTrigger && (a.en.id || "") === (view.entry || "");
			a.el.style.boxShadow = on ? "0 0 0 2px #68e5d1,0 0 0 6px #56d4c51a,0 8px 22px #0006" : "0 5px 14px #0005";
			a.dot.setAttribute("fill",on ? "#fff" : a.color);
		}
		for (const l of links) if (l.a.en) {
			const on=PSUI.selTrigger && (l.a.en.id || "")===(view.entry || "");
			l.path.setAttribute("stroke-width",on ? 4 : 2.7);
			l.path.setAttribute("opacity",l.a.en.enabled===false ? 0.4 : many && PSUI.selTrigger && !on ? 0.55 : 1);
			if (l.a.en.enabled===false) l.path.setAttribute("stroke-dasharray","6 5");
		}
		multi.style.display = selected.size ? "flex" : "none";
		count.textContent = PST("graphSelected", selected.size);
	}
	const portY = (a,i) => vertical ? (i+0.5)*a.w/a.ports.length : a.en ? 59 : 91 + i * 22;
	const inputY = 53;
	function draw() {
		const r = bounds(all);
		mz = Math.min(120/r.w,70/r.h);
		mx = (136-r.w*mz)/2-r.x*mz;
		my = (86-r.h*mz)/2-r.y*mz;
		for (const a of all) {
			a.el.style.left = a.x+"px";
			a.el.style.top = a.y+"px";
			a.dot.setAttribute("x",mx+a.x*mz);
			a.dot.setAttribute("y",my+a.y*mz);
			a.dot.setAttribute("width",Math.max(2,mz*a.w));
			a.dot.setAttribute("height",Math.max(2,mz*a.h));
		}
		const rects = all.map(axes);
		for (const l of links) {
			const {index} = l, a=axes(l.a), b=axes(l.b);
			const x = a.x+a.w, y = a.y+portY(l.a,index), X = b.x, Y = b.y+(vertical?b.h/2:inputY);
			let lane;
			if (X < x || X-x > 200) {
				const obstacles = rects.filter((c,i)=>all[i]!==l.a && all[i]!==l.b && c.x+c.w>Math.min(x,X) && c.x<Math.max(x,X) && c.y<Math.max(y,Y)+14 && c.y+c.h>Math.min(y,Y)-14);
				if (X < x || obstacles.length) {
					const band = rects.filter(c=>c.x+c.w>=Math.min(x,X) && c.x<=Math.max(x,X));
					const top = Math.min(...band.map(c=>c.y),a.y,b.y)-28-index*4;
					const bottom = Math.max(...band.map(c=>c.y+c.h),a.y+a.h,b.y+b.h)+28+index*4;
					lane = y+Y-top*2 < bottom*2-y-Y ? top : bottom;
				}
			}
			const d = PSGraphPath(x,y,X,Y,lane);
			l.path.setAttribute("d",d);
			l.hit.setAttribute("d",d);
			l.arrow.setAttribute("transform","translate("+(X-9)+" "+Y+")");
		}
		transform();
	}
	for (const l of links) {
		const p = l.port;
		l.path = svg(wires,"path",{fill:"none",stroke:p.color,"stroke-width":2.7,"stroke-dasharray":p.kind==="extra"?"7 5":"none","stroke-linecap":"round"});
		l.arrow = svg(wires,"path",{d:"M-7 -5 L1 0 L-7 5 Z",fill:p.color});
		l.hit = svg(wires,"path",{fill:"none",stroke:"transparent","stroke-width":14,"data-wire":p.kind});

		l.hit.style.pointerEvents="stroke";
		l.hit.style.cursor="pointer";
		svg(l.hit,"title",{}).textContent=PST("wireDeleteHint");
		l.hit.addEventListener("mouseenter",()=>l.path.setAttribute("stroke","#ff899d"));
		l.hit.addEventListener("mouseleave",()=>l.path.setAttribute("stroke",p.color));
		l.hit.addEventListener("click",()=>{ PSUIDisconnect(sc,p.kind,l.a.n?.id || l.a.en.id || "@default",l.b.n.id); PSUIRenderAll(); });
	}
	for (const a of all) {
		const n = a.n, en = a.en;
		const color = a.color = n ? PSUINodeColor(n.type) : en.enabled===false ? "#a8b2c8" : "#56dabc";
		a.dot = svg(map,"rect",{rx:1.5});
		const card = a.el = el(inner,"div",{position:"absolute",width:a.w+"px",height:a.h+"px",boxSizing:"border-box",background:"#232938",border:"1px solid #475169",borderRadius:"12px",fontSize:"13px",color:"#e7ebf6",cursor:"move",opacity:n && n.enabled===false?"0.6":"1"});
		card.setAttribute(n?"data-node-id":"data-entry-id", n?n.id:en.id || "@default");
		if (en?.enabled===false) card.style.opacity="0.78";
		const header = el(card,"div",{display:"flex",alignItems:"center",gap:"8px",height:"32px",padding:"0 11px",borderRadius:"11px 11px 0 0",color,background:"linear-gradient(100deg,"+color+"30,"+color+"0d)",borderBottom:"1px solid #ffffff0d"});
		el(header,"span",{fontSize:"11px",fontWeight:"700",fontFamily:"monospace"},n?"#"+String(a.i+1).padStart(2,"0"):"▶"+(graph.entries.length>1 ? String(a.i+1).padStart(2,"0") : ""));
		if (en) header.title=en.name || PST("entryName",a.i+1);
		el(header,"span",{flex:"1",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",fontWeight:"bold"},n?PSUITypeLabel(n.type):en.name || PST("entryName",a.i+1));
		if ((n || en).enabled===false) {
			const badge=el(header,"span",{fontSize:"11px",color:"#ffadb6",whiteSpace:"nowrap"},PSIO("已停用","Disabled"));
			badge.title=n?PST("nodeDisabledBadge"):PSIO("暂停从此入口开始的新演出","New runs from this entry are disabled");
		} else if (n) el(header,"span",{fontSize:"11px",color:"#c1cce1"},PSUIDelayText(n.delay));
		const text = n ? PSGraphBody(n,sc) : PST("graphTriggers",(en.triggers || []).length);
		const preview = el(card,"div",{margin:"8px 14px",lineHeight:"18px",height:"36px",wordBreak:"break-word",overflow:"hidden",display:"-webkit-box",webkitLineClamp:"2",webkitBoxOrient:"vertical",color:n?"#e3e8f6":"#aebbd0"},text);
		if (n) {
			if (n.type==="var" || n.type==="judge") preview.title=text;
			PSUI.flowCards.push({id:n.id,el:card,previewEl:preview});
			el(card,"div",{position:"absolute",height:"1px",background:"#ffffff16",top:"79px",left:"12px",right:"12px"});
			el(card,"div",{position:"absolute",top:vertical?"-7px":(inputY-7)+"px",left:vertical?(a.w/2-7)+"px":"-7px",width:"10px",height:"10px",borderRadius:"50%",border:"2px solid #141824",background:"#a0aec7"}).title=PST("portInHint");
		}
		a.ports.forEach((p,i)=>{
			const y = portY(a,i);
			const label = el(card,"div",{position:"absolute",right:"14px",top:(y-11)+"px",lineHeight:"20px",color:p.color,fontSize:"12px",maxWidth:n?"175px":"62px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},p.label);
			if (vertical) PSStyle(label,{top:"auto",bottom:"11px",right:"auto",left:y+"px",transform:"translateX(-50%)",maxWidth:(a.w/a.ports.length-6)+"px"});
			label.title=p.label;
			const socket = el(card,"div",{position:"absolute",width:"20px",height:"20px",top:(y-11)+"px",right:"-11px",display:"grid",placeItems:"center",cursor:"crosshair"});
			if (vertical) PSStyle(socket,{top:"auto",bottom:"-11px",right:"auto",left:(y-11)+"px"});
			socket.setAttribute("data-port",p.kind);
			socket.title=p.kind==="extra"?PST("portExtraHint"):p.label;
			const filled = links.some(l=>l.a===a && l.index===i);
			el(socket,"div",{width:"9px",height:"9px",background:filled?p.color:"#151925",border:"2px solid "+p.color,borderRadius:"50%",boxShadow:"0 0 0 2px #111622"});
			socket.addEventListener("mouseenter",()=>socket.style.transform="scale(1.28)");
			socket.addEventListener("mouseleave",()=>socket.style.transform="");
			socket.addEventListener("pointerdown",e=>{
				e.stopPropagation();
				if (e.button!==0 || !beginGesture(e)) return;
				const line = svg(wires,"path",{fill:"none",stroke:p.color,"stroke-width":3,"stroke-dasharray":"6 4"});
				trackGesture(e, point=>line.setAttribute("d",PSGraphPath(axes(a).x+axes(a).w,axes(a).y+y,axes(point).x,axes(point).y)),(point,evt)=>{
					line.remove();
					if (!evt) return;
					const target = document.elementFromPoint(evt.clientX,evt.clientY)?.closest("[data-node-id]");
					if (!target || !inner.contains(target)) {
						if (document.elementFromPoint(evt.clientX,evt.clientY)===wrap && Math.hypot(e.clientX-evt.clientX,e.clientY-evt.clientY)>10) quickAdd(evt,a,p);
						return;
					}
					const id = target.getAttribute("data-node-id");
					if (PSUIConnect(sc,p.kind,n?n.id:en.id || "@default",id)) PSUIRenderAll();
				});
			});
		});
		card.addEventListener("pointerdown",e=>{
			if (e.button!==0) return;
			e.stopPropagation();
			const toggle = n && (e.ctrlKey || e.metaKey || e.shiftKey);
			if (!beginGesture(e,toggle)) return;
			if (toggle) {
				if (selected.has(n.id)) selected.delete(n.id); else selected.add(n.id);
				select(selected.values().next().value,null);
				return;
			}
			if (!n || !selected.has(n.id)) selected.clear();
			if (n) selected.add(n.id);
			select(n && n.id,en);
			const group = (n ? Array.from(selected, id=>nodes.get(id)) : [a]).map(item=>({item,x:item.x,y:item.y}));
			const start = world(e);
			let moved = false;
			trackGesture(e,(point,ev)=>{
				if (!moved && Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<3) return;
				moved = true;
				for (const g of group) {
					g.item.x = Math.round(g.x+point.x-start.x);
					g.item.y = Math.round(g.y+point.y-start.y);
				}
				draw();
			},(pt,evt)=>{
				if (!moved) return;
				if (!evt) { for (const g of group) Object.assign(g.item,{x:g.x,y:g.y}); draw(); return; }
				PSUIHistoryPush(sc);
				view.fit=false;
				for (const item of all) PSGraphSetPos(sc,item,vertical);
				PSStore.requestSave();
				PSUIRenderAll();
			});
		});
	}
	function select(id,en) {
		PSUI.armed.canvasDelete?.cancel();
		PSUI.selNodeId = id || null;
		PSUI.selTrigger = !!en;
		if (en) view.entry=en.id || "";
		paintSelection();
		PSUIEditorBuild();
		if (en) PSGraphScrollEntry(en.id);
		wrap.focus({preventScroll:true});
	}
	function world(e) {
		const r = wrap.getBoundingClientRect();
		return { x:(e.clientX-r.left-view.x)/view.z, y:(e.clientY-r.top-view.y)/view.z };
	}
	
	let active = false;
	function quickAdd(e, source, port) {
		const point=world(e);
		const types=PSTypeNames.filter(t=>sc.kind!=="item" || (t!=="chat" && t!=="leave"));
		const anchor={getBoundingClientRect:()=>({left:e.clientX,bottom:Math.min(e.clientY,window.innerHeight-types.length*36-20)})};
		PSUIMenuOpen(anchor,types.map(type=>({label:PSUITypeLabel(type),onClick:()=>{
			if (PSFindScript(PSUI.selScriptId)!==sc || !PSUI.open) return;
			if (sc.nodes.length >= PS_MAX_NODES) return PSToast(PST("toastMaxNodes",PS_MAX_NODES));
			PSUIHistoryPush(sc);
			const h=PSHistories.get(sc);
			h.batch=true;
			try {
				const start=sc.graphEntry.startNodeId;
				const n=PSAddNode(sc.id,{type,judgeType:"coin"});
				sc.graphEntry.startNodeId=start;
				PSGraphSetPos(sc,{n,x:Math.round(point.x-(vertical?PS_GRAPH_W/2:0)),y:Math.round(point.y-(vertical?0:inputY))},vertical);
				if (source) PSUIConnect(sc,port.kind,source.n?source.n.id:source.en.id || "@default",n.id);
				PSUI.selNodeId=n.id;
				PSUI.selTrigger=false;
				if (point.x+PS_GRAPH_W>(wrap.clientWidth-view.x)/view.z) view.locate=true;
			} finally { h.batch=false; h.key=null; }
			PSUIRenderAll();
		}})));
	}
	wrap.addEventListener("dblclick",e=>{
		if (e.target===wrap || e.target===inner) quickAdd(e);
	});
	
	
	function beginGesture(e,selectOnly=false) {
		if (active || !wrap.isConnected || !PSUI.open) return false;
		wrap.focus({preventScroll:true});
		if (active || !wrap.isConnected || !PSUI.open) return false;
		e.preventDefault();
		if (selectOnly) return true;
		try {
			wrap.setPointerCapture(e.pointerId);
			return wrap.hasPointerCapture(e.pointerId);
		} catch (err) {
			if (err.name==="InvalidStateError" || err.name==="NotFoundError") return false;
			throw err;
		}
	}
	function trackGesture(e,move,done) {
		active = true;
		const track = ev=>{ if (ev.pointerId===e.pointerId) move(world(ev),ev); };
		const finish = ev=>{
			if (ev.pointerId!==e.pointerId) return;
			active = false;
			wrap.removeEventListener("pointermove",track);
			wrap.removeEventListener("pointerup",finish);
			wrap.removeEventListener("pointercancel",finish);
			wrap.removeEventListener("lostpointercapture",finish);
			wrap.style.cursor="grab";
			const commit=ev.type==="pointerup" && wrap.isConnected && PSUI.open;
			if (done) done(commit?world(ev):null,commit?ev:null);
		};
		wrap.addEventListener("pointermove",track);
		wrap.addEventListener("pointerup",finish);
		wrap.addEventListener("pointercancel",finish);
		wrap.addEventListener("lostpointercapture",finish);
	}
	mini.addEventListener("pointerdown",e=>{
		e.stopPropagation();
		if (!beginGesture(e)) return;
		const r = mini.getBoundingClientRect();
		const go = (_,ev)=>{
			view.fit=false;
			view.x=wrap.clientWidth/2-(ev.clientX-r.left-mx)*view.z/mz;
			view.y=wrap.clientHeight/2-(ev.clientY-r.top-my)*view.z/mz;
			transform();
		};
		go(null,e);
		trackGesture(e,go);
	});
	wrap.addEventListener("pointerdown",e=>{
		if (e.target!==wrap && e.target!==inner) return;
		if ((e.button!==0 && e.button!==1) || !beginGesture(e)) return;
		const start = world(e);
		if (e.shiftKey && e.button===0) {
			const rect = el(inner,"div",{position:"absolute",border:"1px solid #72daca",background:"#54dbc31a",pointerEvents:"none"});
			trackGesture(e,pt=>{
				PSStyle(rect,{left:Math.min(start.x,pt.x)+"px",top:Math.min(start.y,pt.y)+"px",width:Math.abs(pt.x-start.x)+"px",height:Math.abs(pt.y-start.y)+"px"});
			},(pt,ev)=>{
				rect.remove();
				if (!ev) return;
				selected.clear();
				for (const a of nodes.values()) if (a.x+a.w>=Math.min(pt.x,start.x) && a.x<=Math.max(pt.x,start.x) && a.y+a.h>=Math.min(pt.y,start.y) && a.y<=Math.max(pt.y,start.y)) selected.add(a.n.id);
				select(selected.values().next().value,null);
			});
		} else {
			const x=view.x, y=view.y;
			wrap.style.cursor="grabbing";
			trackGesture(e,(_,ev)=>{
				view.fit=false;
				view.x=x+ev.clientX-e.clientX;
				view.y=y+ev.clientY-e.clientY;
				transform();
			},(_,ev)=>{
				if (ev && Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<3) { selected.clear(); select(null,null); }
			});
		}
	});
	wrap.addEventListener("wheel",e=>{
		const r=wrap.getBoundingClientRect();
		e.preventDefault();
		if (!active) scaleAt(view.z*Math.exp(-PSClamp(e.deltaY,-160,160)*0.0018),e.clientX-r.left,e.clientY-r.top);
	},{passive:false});
	wrap.addEventListener("keydown",e=>{
		if (active || e.target!==wrap) return;
		const key=e.key.toLowerCase(), ctrl=e.ctrlKey || e.metaKey;
		if (ctrl && (key==="z" || key==="y")) history(key==="y" || e.shiftKey);
		else if (ctrl && key==="d" && selected.size) PSGraphEdit(sc,graph,selected,true);
		else if (key==="delete" && selected.size) PSGraphEdit(sc,graph,selected,false);
		else if (ctrl && key==="a") { for (const id of nodes.keys()) selected.add(id); select(selected.values().next().value,null); }
		else if (key==="f") frame(all,true);
		else if (!ctrl && key==="g") { e.preventDefault(); e.stopPropagation(); openEntries(); return; }
		else if (key==="pageup" || key==="pagedown") {
			const i=PSClamp(entryIndex()+(key==="pageup"?-1:1),0,graph.entries.length-1);
			PSGraphFocusEntry(sc,graph.entries[i].en.id,false);
		}
		else if (key===".") locate();
		else return;
		e.preventDefault();
		e.stopPropagation();
		document.getElementById("ps-graph")?.focus?.({preventScroll:true});
	});
	const help=action(controls,"?",()=>PSUIWarnWinOpen(PST("viewCanvas"),PST("graphHelp")),PST("graphHelp"));
	help.style.color="#8aebd9";
	paintSelection();
	draw();
	if (view.fit) frame(all,true);
	else if (PSUI.focusRequest && PSUI.selNodeId) locate();
	if (view.locate || (!view.opened && many && view.z<0.48) || (PSUI.focusRequest && PSUI.selNodeId && view.z<0.65)) locate();
	view.opened=true;
	view.locate=false;
	if (typeof ResizeObserver !== "undefined") {
		const resize = new ResizeObserver(()=>{
			if (!wrap.clientWidth || !wrap.clientHeight) return;
			if (view.fit) frame(all,true); else transform();
		});
		resize.observe(wrap);
		PSUI.graphResize=resize;
	}
}

function PSGraphPanels() {
	if (!PSUI.listEl || !PSUI.editorEl) return;
	const editing = !!PSFindScript(PSUI.selScriptId) && PSUI.canvasMode;
	const narrow = PSUI.win.w < 970;
	const left = !editing || (!PSUI.graphFocus && (PSUI.hideScripts === undefined ? !narrow : !PSUI.hideScripts));
	const right = !editing || (!PSUI.graphFocus && !PSUI.hideEditor && (!left || !narrow));
	PSUI.listEl.style.display = left ? "block" : "none";
	PSUI.editorEl.style.display = right ? "block" : "none";
	if (PSUI.editHandle) PSUI.editHandle.style.display = right ? "block" : "none";
	const width = Math.max(270,Math.min(PSUI.win.editorW,PSUI.win.w-350-(left?241:0)));
	PSStyle(PSUI.editorEl,{width:width+"px",minWidth:width+"px"});
}

function PSUIFlowBuild() {
	PSUI.closeEntryNav?.();
	const box = PSUI.flowEl;
	if (!box) return;
	if (PSUI.graphResize) { PSUI.graphResize.disconnect(); PSUI.graphResize=null; }
	PSUI.canvasMode = PSUIDefaultViewFor(PSFindScript(PSUI.selScriptId));
	PSGraphPanels();
	box.innerHTML = "";
	PSUI.flowCards = [];
	PSUI.flowNameEl = null;
	if (PSUI.flowToolbarEl) PSUI.flowToolbarEl.innerHTML = "";
	PSStyle(box,{display:"flex",flexDirection:"column",minHeight:"0",overflow:PSUI.canvasMode?"hidden":"auto",padding:PSUI.canvasMode?"0":"10px 14px"});
	if (!PSUI.canvasMode) box.style.display="block";
	const sc = PSFindScript(PSUI.selScriptId);
	if (!sc) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "24px 10px", textAlign: "center" }, PSEsc(PST("noScript") + " / " + PST("scriptsHint"))));
		return;
	}

	 
	const viewBar = PSEl("div", { display: "flex", flexShrink:"0", flexWrap:"wrap", gap: "5px", padding:PSUI.canvasMode?"7px 10px":"0", marginBottom: PSUI.canvasMode?"0":"8px", alignItems: "center" });
	const mkViewBtn = (label, on) => PSEl("button", {
		padding: "5px 10px", fontSize: "12px", fontFamily: "sans-serif", borderRadius: "6px", cursor: "pointer",
		background: on ? PS_ACCENT : "#2c3350", color: on ? "#10141f" : "#ffffff", border: "1px solid " + PS_BORDER,
		}, label);
	if (sc.graphVersion !== 1) viewBar.appendChild(mkViewBtn(PST("viewList"), true));
	const canvasBtn = mkViewBtn(PST(sc.graphVersion === 1 ? "viewCanvas" : "graphConvert"), PSUI.canvasMode);
	viewBar.appendChild(canvasBtn);
	canvasBtn.addEventListener("click", () => {
		if (sc.graphVersion === 1) return PSUIRenderAll();
		PSUIConfirmOpen({title:PST("graphConvert"),message:PST("graphConfirm"),confirmLabel:PST("graphConvert"),danger:false,onConfirm:()=>{
			PSMigrateGraph(sc);
			PSUISelectScript(sc.id);
		}});
	});
	const autoBtn = mkViewBtn(PST("autoLayout"), false);
	autoBtn.addEventListener("click", () => { PSUIAutoLayout(); PSUIRenderAll(); });
	if (PSUI.canvasMode) viewBar.appendChild(autoBtn);
	box.appendChild(viewBar);
	 
	const addRow = PSEl("div", { display: "flex", gap: "8px", margin: "0" });
	const addBtn = PSBigBtn(PST("addNodeBtn"), () => {
		const sc2 = PSFindScript(PSUI.selScriptId);
		if (!sc2) return;   
		
		const sel = PSUI.selNodeId ? sc2.nodes.find((x) => x.id === PSUI.selNodeId) : null;
		let n = null;
		if (sel && sel.type !== "judge") {
			n = PSAddNodeAfter(sc2.id, sel.id, { type: sc2.kind==="item"?"narr":"chat", text: "", delay: 0, enabled: true }, PSUI.canvasMode);
		} else {
			const prev = sc2.nodes.length ? sc2.nodes[sc2.nodes.length - 1] : null;
			n = PSAddNode(sc2.id, { type: sc2.kind==="item"?"narr":"chat", text: "", delay: 0, enabled: true });
			if (sc2.graphVersion !== 1 && n && prev && prev.type !== "judge") Object.assign(prev, { nextId: n.id, stop: false });
		}
		if (n) {
			PSUI.selNodeId = n.id;
			PSUI.selTrigger = false;
			PSUI.focusRequest = true;
			PSUIRenderAll();
		}
	}, { bg: "#2c7a70" });
	addBtn.style.flex = PSUI.canvasMode ? "0 0 auto" : "1";
	if (PSUI.canvasMode) {
		PSStyle(addBtn,{fontSize:"13px",padding:"7px 12px",border:"1px solid #40988c"});
		PSStyle(addRow,{alignItems:"center",flexWrap:"wrap",minWidth:"0"});
		const name = PSEl("div",{display:"flex",alignItems:"center",gap:"8px",flex:"1",minWidth:"0",overflow:"hidden"});
		PSUI.flowNameEl = PSEl("span",{fontWeight:"600",whiteSpace:"nowrap",textOverflow:"ellipsis",overflow:"hidden"},PSEsc(sc.name));
		name.appendChild(PSUI.flowNameEl);
		name.appendChild(PSEl("span",{color:PS_TEXT_DIM,fontSize:"12px"},String(sc.nodes.length)));
		addRow.appendChild(name);
	}
	addRow.style.flex="1";
	addRow.appendChild(addBtn);
	
	if (PSUI.flowToolbarEl) {
		PSUI.flowToolbarEl.innerHTML = "";
		PSUI.flowToolbarEl.appendChild(addRow);
	} else {
		box.appendChild(addRow);
	}

	if (PSUI.canvasMode) {
		const toggle = (key,on,fn) => {
			const b=mkViewBtn(PST(key),on);
			b.addEventListener("click",()=>{ fn(); PSUIRenderAll(); });
			addRow.appendChild(b);
		};
		if (!PSUI.graphFocus) {
			toggle("graphLeft",PSUI.listEl.style.display!=="none",()=>{ PSUI.hideScripts=PSUI.listEl.style.display!=="none"; });
			toggle("graphRight",PSUI.editorEl.style.display!=="none",()=>{
				PSUI.hideEditor=PSUI.editorEl.style.display!=="none";
				if (!PSUI.hideEditor && PSUI.win.w<970) PSUI.hideScripts=true;
			});
		}
		toggle(PSUI.graphFocus?"graphExit":"graphFocus",!!PSUI.graphFocus,()=>{
			PSUI.graphFocus=!PSUI.graphFocus;
			Object.assign(PSGraphView(sc),{fit:true,locate:sc.entries?.length>4 && (PSUI.selTrigger || !!PSUI.selNodeId)});
		});
		PSUICanvasBuild(box, sc, viewBar, mkViewBtn);
		return;
	}

	 
	const trigSelected = !PSUI.selNodeId && PSUI.selTrigger;
	const trig = PSEl("div", {
		display: "flex", alignItems: "center", gap: "8px",
		padding: "10px 12px", borderRadius: "10px", marginBottom: "4px",
		background: trigSelected ? "#2c3452" : "#17302e",
		border: "1px solid " + (trigSelected ? PS_ACCENT : "#3f8f86"),
		cursor: "pointer",
	});
	trig.addEventListener("click", () => {
		PSUI.selNodeId = null;
		PSUI.selTrigger = true;
		PSUIRenderAll();
	});
	trig.appendChild(PSEl("span", { fontSize: "18px", color: PS_ACCENT }, "▶"));
	const trigMid = PSEl("div", { flex: "1", minWidth: "0" });
	trigMid.appendChild(PSEl("div", { fontSize: "11px", color: PS_ACCENT, fontWeight: "700" }, PSEsc(PST("triggerLabel"))));
	const kwPreview = PSEl("div", {
		fontSize: "13px", color: PS_TEXT, marginTop: "3px",
		whiteSpace: "pre-wrap", maxHeight: "38px", overflow: "hidden", wordBreak: "break-word",
	}, PSEsc(sc.keyword ? PSUINodePreview(sc.keyword) : PST("keywordPh")));
	trigMid.appendChild(kwPreview);
	trig.appendChild(trigMid);
	
	const chip = (txt, bg, fg) => PSEl("span", {
		display: "inline-block", padding: "2px 8px", marginLeft: "4px",
		fontSize: "11px", borderRadius: "8px", background: bg, color: fg,
		border: "1px solid " + PS_BORDER,
	}, PSEsc(txt));
	const chipRow = PSEl("div", { display: "flex", gap: "4px", flexWrap: "wrap", justifyContent: "flex-end" });
	chipRow.appendChild(chip(sc.matchMode === "exact" ? PST("matchExact") : PST("matchContains"), "#2a3150", "#c9d2f5"));
	chipRow.appendChild(chip(sc.triggerWho === "others" ? PST("whoOthers") : (sc.triggerWho === "anyone" ? PST("whoAnyone") : PST("whoSelf")), "#2a3150", "#c9d2f5"));
	if (sc.caseSensitive) chipRow.appendChild(chip("Aa", "#2a3150", "#c9d2f5"));
	if ((Number(sc.cooldown) || 0) > 0) chipRow.appendChild(chip(PST("delayChip", Number(sc.cooldown) || 0), "#2a3150", "#c9d2f5"));
	if (sc.actionEnabled) chipRow.appendChild(chip("▶", "#1d4d47", "#2ec4b6"));
	if (sc.roomTrigger || sc.playerTrigger || sc.orgasmTrigger || sc.orgasmDenyTrigger || sc.interactTrigger) chipRow.appendChild(chip(PST("chipOther"), "#2a3150", "#c9d2f5"));
	trig.appendChild(chipRow);
	box.appendChild(trig);

	if (!sc.nodes.length) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "18px 10px", textAlign: "center" }, PSEsc(PST("nodeEmpty"))));
	}

	 
	const byId = new Map(sc.nodes.map((n) => [n.id, n]));
	const branchSet = PSBranchNodeSet(sc.nodes);
	const mainChain = new Set(PSMainChainOrder(sc));
	const visited = new Set();
	const idxOf = (n) => sc.nodes.indexOf(n);

	const connector = (n) => {
		const conn = PSEl("div", { display: "flex", alignItems: "center", gap: "6px", padding: "2px 0", lineHeight: "1" });
		conn.appendChild(PSEl("span", { width: "22px", textAlign: "center", color: "#6a7290", fontSize: "14px" }, "↓"));
		conn.appendChild(PSEl("span", {
			display: "inline-block", padding: "2px 10px", fontSize: "12px",
			background: n.delay > 0 ? "#2a3150" : "#22301f",
			color: n.delay > 0 ? "#c9d2f5" : "#9fdc9a",
			border: "1px solid " + PS_BORDER, borderRadius: "10px",
		}, PSEsc(PSUIDelayText(n.delay))));
		return conn;
	};

	const makeCard = (n) => {
		const selected = n.id === PSUI.selNodeId;
		const card = PSEl("div", {
			display: "flex", alignItems: "flex-start", gap: "8px",
			padding: "10px 12px", borderRadius: "10px", marginBottom: "2px",
			maxWidth: "480px",
			background: selected ? "#2c3452" : "#20263a",
			border: "1px solid " + (selected ? PS_ACCENT : PSUINodeColor(n.type)),
			cursor: "pointer",
			opacity: n.enabled === false ? "0.55" : "1",
		});
		card.setAttribute("data-node-id", n.id);
		card.addEventListener("click", () => {
			PSUI.selNodeId = n.id;
			PSUI.selTrigger = false;
			PSUIRenderAll();
		});
		const handle = PSEl("span", { cursor: "grab", color: "#6a7290", fontSize: "14px", padding: "2px 0", userSelect: "none" }, "⋮⋮");
		handle.title = "拖动排序";
		handle.addEventListener("mousedown", (ev) => {
			ev.preventDefault && ev.preventDefault();
			ev.stopPropagation && ev.stopPropagation();
			PSUINodeDragStart(sc.id, n.id, idxOf(n));
		});
		card.appendChild(handle);
		const mid = PSEl("div", { flex: "1", minWidth: "0" });
		const label = PSEl("div", { fontSize: "11px", color: PSUINodeColor(n.type), fontWeight: "700" }, PSEsc(PSUITypeLabel(n.type)));
		mid.appendChild(label);
		const preview = PSEl("div", {
			fontSize: "13px", color: PS_TEXT, marginTop: "3px", whiteSpace: "pre-wrap",
			maxHeight: "42px", overflow: "hidden", wordBreak: "break-word",
		}, PSEsc(n.type === "leave" ? PST("leavePreview") : (n.type === "outfit" ? (n.outfitOnly?PSWearLabel(n):PST("outfitPreview") + "：" + PSUINodePreview(n.text)) : (n.type === "judge" ? PSUIJudgePreview(n) : PSUINodePreview(n.text)))));
		mid.appendChild(preview);
		card.appendChild(mid);
		card.appendChild(PSUISwitch("list-node",n.id,PST("nodeEnabled"),n.enabled!==false,enabled=>PSUpdateNode(sc.id,n.id,{enabled})));
		if (n.type !== "judge" && mainChain.has(n.id)) {
			card.appendChild(PSSmallBtn("↑", () => { PSMoveNode(sc.id, n.id, -1); PSUIRenderAll(); }, { title: PST("moveUp") }));
			card.appendChild(PSSmallBtn("↓", () => { PSMoveNode(sc.id, n.id, +1); PSUIRenderAll(); }, { title: PST("moveDown") }));
		}
		PSUI.flowCards.push({ id: n.id, el: card, previewEl: preview });
		return card;
	};

	const makeLane = (label, color) => {
		
		
		const lane = PSEl("div", { flex: "0 0 auto", width: "max-content", minWidth: "240px", borderLeft: "2px solid " + color, paddingLeft: "6px" });
		lane.appendChild(PSEl("div", { fontSize: "11px", color: "#d9c2ff", fontWeight: "700", marginBottom: "2px" }, PSEsc(label)));
		return lane;
	};

	const renderPath = (n, lane) => {
		if (!n || visited.has(n.id)) return;
		visited.add(n.id);
		if (n.type === "judge") {
			
			const jBox = PSEl("div", { display: "inline-flex", flexDirection: "column", alignItems: "stretch", verticalAlign: "top" });
			const card = makeCard(n);
			card.style.maxWidth = "none";
			jBox.appendChild(card);
			const cols = PSEl("div", { display: "flex", gap: "8px", alignItems: "flex-start", flexWrap: "nowrap" });
			
			let branchDefs;
			if (n.judgeType === "timewin") {
				branchDefs=PSJudgePorts(n).map(p=>({label:p.label,nodeId:p.id,color:"#3f8f86"}));
			} else if (n.judgeType === "dice" && Array.isArray(n.diceBranches) && n.diceBranches.length) {
				branchDefs = n.diceBranches.map((b) => ({ label: b.from + "~" + b.to, nodeId: b.nodeId, color: "#4e7fb0" }));
			} else if (n.judgeType === "player") {
				const pbs = Array.isArray(n.playerBranches) ? n.playerBranches : [];
				branchDefs = pbs.map((b, i) => ({ label: (b.ids && b.ids.length) ? b.ids.map((x) => "#" + x).join("/") : PST("judgePlayerBranchPh", i + 1), nodeId: b.nodeId, color: "#b07f2c" }));
				branchDefs.push({ label: PST("judgePlayerElse"), nodeId: n.elseId, color: "#7a2c3a" });
			} else if (n.judgeType === "relation") {
				const rbs = Array.isArray(n.relationBranches) ? n.relationBranches : [];
				branchDefs = rbs.map((b) => ({ label: PSRelationLabel(b.rel), nodeId: b.nodeId, color: "#2c7a9f" }));
			} else if (n.judgeType === "room") {
				const rbs = Array.isArray(n.roomBranches) ? n.roomBranches : [];
				branchDefs = rbs.map((b) => ({ label: PST("judgeRoomBranchRangeLabel", b.from, b.to), nodeId: b.nodeId, color: "#3f8f86" }));
			} else if (n.judgeType === "count") {
				const cbs = Array.isArray(n.countBranches) ? n.countBranches : [];
				branchDefs = cbs.map((b) => ({ label: PST("judgeCountBranchRangeLabel", b.from, b.to), nodeId: b.nodeId, color: "#b07f9f" }));
			} else if (n.judgeType === "lottery") {
				const lbs = PSNormalizeLotteryBalls(n.lotteryBalls);
				branchDefs = lbs.map((b) => ({ label: PSLotteryColorLabel(b.color), nodeId: b.nodeId, color: PS_LOTTERY_COLOR_MAP[b.color] || "#9aa0b5" }));
				branchDefs.push({ label: PST("lotteryEmptyLabel"), nodeId: n.lotteryEmptyId, color: "#7a2c3a" });
			} else {
				branchDefs = [
					{ label: PST("connectYes"), nodeId: n.yesId, color: "#2c7a70" },
					{ label: PST("connectNo"), nodeId: n.noId, color: "#7a2c3a" },
				];
			}
			branchDefs.forEach((bd) => {
				const lane = makeLane(bd.label, bd.color);
				cols.appendChild(lane);
				renderPath(byId.get(bd.nodeId), lane);
			});
			jBox.appendChild(cols);
			lane.appendChild(connector(n));
			lane.appendChild(jBox);
		} else {
			lane.appendChild(connector(n));
			lane.appendChild(makeCard(n));
			let next = n.nextId ? byId.get(n.nextId) : null;
			if (!next && !n.stop && !branchSet.has(n.id)) {
				const idx = idxOf(n);
				next = (idx >= 0 && idx < sc.nodes.length - 1) ? sc.nodes[idx + 1] : null;
			}
			renderPath(next, lane);
		}
	};
	if (sc.nodes.length) renderPath(sc.nodes[0], box);
	
	sc.nodes.forEach((n) => { if (!visited.has(n.id)) renderPath(n, box); });

}

function PSUINodePreview(text) {
	const t = String(text ?? "").replace(/\s+/g, " ").trim();
	if (!t) return "(空)";
	return t.length > 80 ? t.slice(0, 80) + "…" : t;
}

 
function PSUIJudgePreview(n) {
	if (n?.judgeType === "timewin" || n?.judgeType === "var") return PSJudgeSummary(n);
	if (n && n.judgeType === "relation") {
		const rbs = PSNormalizeRelationBranches(n.relationBranches);
		const parts = rbs.map((b) => PSRelationLabel(b.rel));
		return "关系：" + (parts.length ? parts.join("、") : "（未设置分支）");
	}
	if (n && n.judgeType === "room") {
		const rbs = PSNormalizeRoomBranches(n.roomBranches);
		const parts = rbs.map((b) => PST("judgeRoomBranchRangeLabel", b.from, b.to));
		return "房间人数：" + (parts.length ? parts.join("、") : "（未设置分支）");
	}
	if (n && n.judgeType === "count") {
		const cbs = PSNormalizeCountBranches(n.countBranches);
		const parts = cbs.map((b) => PST("judgeCountBranchRangeLabel", b.from, b.to));
		return (n.countMode === "interact" ? "互动次数：" : (n.countMode === "orgasm" ? "高潮次数：" : (n.countMode === "node" ? "本节点激活次数：" : "剧本触发次数："))) + (parts.length ? parts.join("、") : "（未设置分支）");
	}
	if (n && n.judgeType === "lottery") {
		const lbs = PSNormalizeLotteryBalls(n.lotteryBalls);
		const parts = lbs.map((b) => PSLotteryColorLabel(b.color) + "×" + b.count);
		return "抽奖球：" + (parts.length ? parts.join("、") : "（未设置球）");
	}
	if (n && n.judgeType === "player") {
		const pbs = PSNormalizePlayerBranches(n.playerBranches);
		const parts = pbs.map((b, i) => (b.ids && b.ids.length) ? b.ids.map((x) => "#" + x).join("/") : PST("judgePlayerBranchPh", i + 1));
		return "玩家ID：" + (parts.length ? parts.join("、") : "（未设置分支）") + (n.elseId ? " · " + PST("judgePlayerElse") : "");
	}
	if (n && n.judgeType === "dice") {
		if (Array.isArray(n.diceBranches) && n.diceBranches.length) {
			return (n.diceExpr || "1d6") + " · " + n.diceBranches.length + " 个结果分支";
		}
		const rule = n.diceRule === "lte" ? "≤" : "≥";
		return (n.diceExpr || "1d6") + " " + rule + " " + (n.diceThreshold || 4) + " → 是";
	}
	return "硬币：" + ((n && n.coinYesIs === "tails") ? "反面 → 是" : "正面 → 是");
}

 
function PSUINodeTargetLabel(sc, id) {
	const t = sc && Array.isArray(sc.nodes) ? sc.nodes.find((n) => n.id === id) : null;
	if (!t) return null;
	return PSUITypeLabel(t.type) + "：" + (t.type === "judge" ? PSUIJudgePreview(t) : PSUINodePreview(t.text));
}

 

function PSUINodeDragStart(scriptId, nodeId, fromIdx) {
	if (typeof document.addEventListener !== "function") return;
	PSUI.nodeDrag = { scriptId, nodeId, fromIdx, targetId: null };
	
	const cardEl = PSUI.flowCards.find((c) => c.id === nodeId);
	if (cardEl) cardEl.el.style.opacity = "0.4";
	const move = (e) => {
		if (!PSUI.nodeDrag) return;
		let overId = null;
		try {
			if (typeof document.elementFromPoint === "function") {
				const el = document.elementFromPoint(e.clientX, e.clientY);
				const card = el && typeof el.closest === "function" ? el.closest("[data-node-id]") : null;
				if (card) overId = card.getAttribute("data-node-id");
			}
		} catch (err) {   }
		
		PSUI.flowCards.forEach((c) => { c.el.style.outline = c.id === overId ? "2px dashed " + PS_ACCENT : ""; });
		PSUI.nodeDrag.targetId = overId;
	};
	const up = () => {
		document.removeEventListener("mousemove", move);
		document.removeEventListener("mouseup", up);
		const d = PSUI.nodeDrag;
		PSUI.nodeDrag = null;
		PSUI.flowCards.forEach((c) => { c.el.style.outline = ""; c.el.style.opacity = "1"; });
		if (d && d.targetId && d.targetId !== d.nodeId) {
			const sc = PSFindScript(d.scriptId);
			if (sc) {
				const toIdx = sc.nodes.findIndex((n) => n.id === d.targetId);
				if (toIdx >= 0 && PSMoveNodeTo(sc, d.nodeId, toIdx)) PSUIRenderAll();
			}
		}
	};
	document.addEventListener("mousemove", move);
	document.addEventListener("mouseup", up);
}

 

 
const PS_ACT_ALIASES = { "ItemHandheld":"ItemHands", "ItemPenis":"ItemVulva", "ItemGlans":"ItemVulvaPiercings" };


 
function PSActBaseGroup(name) {
	const n = String(name || "");
	if (Object.prototype.hasOwnProperty.call(PS_ACT_ALIASES,n)) return PS_ACT_ALIASES[n];
	return n.replace(/\d+$/, "");
}

 
function PSActZones() {
	const groups = new Map();
	for (const g of PSActZonesAll()) {
		const base = PSActBaseGroup(g.name);
		if (!groups.has(base) || g.name === base) groups.set(base,{name:base,zones:g.zones});
	}
	return [...groups.values()];
}

 
function PSActCanvasMap(cw, ch) {
	const s = Math.min(cw / 500, ch / 1000);
	return { s, ox: (cw - 500 * s) / 2, oy: (ch - 1000 * s) / 2 };
}

function PSActZoneHitTest(x,y,cw,ch,groups=PSActZones()) {
	const {s,ox,oy} = PSActCanvasMap(cw,ch);
	const ix = (x-ox)/s, iy = (y-oy)/s;
	for (const group of groups) {
		for (const [left,top,w,h] of group.zones) {
			if (ix>=left && iy>=top && ix<left+w && iy<top+h) return group.name;
		}
	}
	return null;
}


 
function PSActZonesAll() {
	const out = [];
	if (typeof AssetGroup === "undefined" || !Array.isArray(AssetGroup)) return out;
	for (const g of AssetGroup) {
		try { if (!g || typeof g.IsItem !== "function" || !g.IsItem()) continue; } catch (e) { continue; }
		if (!g.Name || !Array.isArray(g.Zone) || !g.Zone.length) continue;
		out.push({ name: g.Name, zones: g.Zone.slice() });
	}
	return out;
}

 
function PSActZoneHitTestAll(x,y,cw,ch) {
	return PSActZoneHitTest(x,y,cw,ch,PSActZonesAll());
}

 
function PSPreviewDrawChar(canvas, bundle) {
	const g = canvas.getContext ? canvas.getContext("2d") : null;
	if (!g) return false;
	const cw = canvas.width, ch = canvas.height;
	const { s, ox, oy } = PSActCanvasMap(cw, ch);
	g.fillStyle = "#141826";
	g.fillRect(0, 0, cw, ch);
	let drawn = false;
	let temp = null;
	try {
		if (typeof CharacterCreate === "function" && typeof CharacterRefresh === "function" &&
			typeof DrawCharacterSegment === "function") {
			const type = (typeof CharacterType !== "undefined" && CharacterType.SIMPLE) ? CharacterType.SIMPLE : "simple";
			const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
			temp = CharacterCreate(family, type, "PlayScriptPreview");
			const items = [];
			for (const b of (Array.isArray(bundle) ? bundle : [])) {
				if (!b || typeof b.Group !== "string" || typeof b.Name !== "string") continue;
				let it = null;
				try {
					if (typeof ServerBundledItemToAppearanceItem === "function") {
						it = PSOutfitBundleItem(temp,b.Group,b.Name,b);
					}
					if (!it && typeof AppearanceItem !== "undefined" && AppearanceItem &&
						typeof AppearanceItem.fromAsset === "function" && typeof AssetGet === "function") {
						const asset = AssetGet(family, b.Group, b.Name);
						if (asset) it = AppearanceItem.fromAsset(asset, { difficulty: b.Difficulty, color: b.Color, craft: b.Craft, property: b.Property });
					}
				} catch (e) { it = null; }
				if (it) items.push(it);
			}
			PSReplaceAppearance(temp,items);
			CharacterRefresh(temp, false, false);
			const seg = DrawCharacterSegment(temp, 0, 0, 500, 1000);
			if (seg && seg.width) {
				g.drawImage(seg, ox, oy, 500 * s, 1000 * s);
				drawn = true;
			}
		}
	} catch (e) { PSErr("预览绘制失败", e); }
	finally {
		if (temp && typeof CharacterDelete === "function") {
			try { CharacterDelete(temp); } catch (e) {   }
		}
	}
	if (!drawn) {
		g.fillStyle = "#2a3150";
		g.fillRect(ox, oy, 500 * s, 1000 * s);
		g.fillStyle = "#9aa0b5";
		g.font = "24px sans-serif";
		g.textAlign = "center";
		g.fillText("?", cw / 2, ch / 2);
	}
	return drawn;
}


 
function PSPreviewDrawZones(canvas, colorOf, zonesList) {
	const g = canvas.getContext ? canvas.getContext("2d") : null;
	if (!g || typeof colorOf !== "function") return;
	const cw = canvas.width, ch = canvas.height;
	const { s, ox, oy } = PSActCanvasMap(cw, ch);
	for (const grp of (zonesList || PSActZones())) {
		const c = colorOf(grp.name);
		if (!c) continue;
		for (const z of grp.zones) {
			const rx = ox + z[0] * s, ry = oy + z[1] * s, rw = z[2] * s, rh = z[3] * s;
			if (c.fill) { g.fillStyle = c.fill; g.fillRect(rx, ry, rw, rh); }
			g.strokeStyle = c.stroke;
			g.lineWidth = c.width || 1.5;
			g.strokeRect(rx, ry, rw, rh);
		}
	}
}


const PSPickerDictionaries=new Map();
function PSPickerDictionary(item) {
	const key=item?"Assets/Female3DCG":"Screens/Character/Preference/ActivityDictionary";
	if (!PSPickerDictionaries.has(key)) {
		const load=async suffix=>{
			const res=await fetch(key+suffix,{mode:"same-origin"});
			if(!res.ok) throw Error("Missing dictionary");
			return res.text();
		};
		const pending=Promise.all([load(".csv"),load("_CN.txt")]).then(([csv,txt])=>{
			const cn=new Map(),dict=new Map(),words=TranslationParseTXT(txt);
			for(let i=0;i+1<words.length;i+=2) cn.set(words[i],words[i+1]);
			for(const row of CommonParseCSV(csv)){
				if(item){
					const [group,name,en]=row;
					if(name && en) dict.set(group+"|"+name,{en,zh:cn.get(en)});
				} else if(row[0]?.startsWith("Label-Chat") && row[1]){
					dict.set(row[0],{en:row[1],zh:cn.get(row[0])});
				}
			}
			return dict;
		}).catch(()=>new Map());
		PSPickerDictionaries.set(key,pending);
	}
	return PSPickerDictionaries.get(key);
}


function PSPickerOpen(opts) {
	if (typeof document==="undefined" || !document.body) return;
	PSUIActWinClose();
	const tr=(zh,en)=>PSUI.lang==="en"?en:zh;
	const wear=opts.mode==="wear", item=opts.mode==="item" || wear, multi=opts.mode==="interact";
	let preview=wear?Player:null;
	const selected=new Map((opts.refs || []).map(r=>[r.group,r]));
	function matches(r) {
		const ref=selected.get(r.group);
		return !!ref && ref.name===r.name && (ref.craft || "")===r.craft && (!ref.by || ref.by===r.by);
	}
	function toggleWear(r) {
		const ref=PSWearRef(r);
		if (!ref) return;
		if (matches(r)) selected.delete(r.group);
		else selected.set(r.group,ref);
		render();
		summary.scrollTop=summary.scrollHeight;
	}
	const limit=opts.limit || PS_MAX_INTERACT_ACTIONS;
	const zones=item?PSActZonesAll():PSActZones();
	const groups=zones.map(g=>g.name);
	if (opts.mode==="action" && opts.bound) groups.unshift("@bound");
	const actions=PSInteractNormalizeActions(opts.actions);
	const initial=item?opts.group:PSActBaseGroup(opts.group || actions[0]?.g);
	let group=groups.includes(initial)?initial:!item&&!multi?"any":groups.includes("ItemHands")?"ItemHands":groups[0] || initial || "ItemArms";
	let hover=null, tab="all", picked=null;
	const cache=new Map();
	let dictionary=new Map();
	const label=g=>PSActGroupLabel(g);
	function actionText(g,a){
		const names=dictionary.get("Label-ChatOther-"+g+"-"+a) || dictionary.get("Label-ChatSelf-"+g+"-"+a);
		return {names,title:(PSUI.lang==="zh"?names?.zh:names?.en) || PSInteractActivityLabel(g,a)};
	}
	const rowStyle={display:"flex",alignItems:"center",gap:"8px",minWidth:"0"};
	const el=(parent,tag,style,text)=>{
		const node=PSEl(tag,style);
		if (text!=null) node.textContent=String(text);
		parent.appendChild(node);
		return node;
	};
	const btn=(parent,title,click,active=false)=>{
		const b=el(parent,"button",{padding:"8px 12px",borderRadius:"7px",background:active?"#154842":"#282f42",color:active?"#83f5dd":"#e3e9fa",border:"1px solid "+(active?"#43baaa":"#414b63"),font:"inherit",cursor:"pointer",lineHeight:"18px"},title);
		b.type="button";
		b.addEventListener("click",click);
		return b;
	};
	const input=(parent,hint)=>{
		const node=PSUIInput("",null,{placeholder:hint});
		node.setAttribute("aria-label",hint);
		parent.appendChild(node);
		return node;
	};
	const previous=document.activeElement;
	const overlay=el(document.body,"div",{position:"fixed",inset:"0",display:"grid",placeItems:"center",background:"rgba(4,7,15,.72)",zIndex:PSNextZ(),font:"14px/1.4 system-ui,sans-serif",color:"#edf1fb"});
	overlay.id="ps-picker";
	overlay.setAttribute("data-mode",opts.mode);
	overlay.addEventListener("click",e=>{ if(e.target===overlay) PSUIActWinClose(); });
	const panel=el(overlay,"div",{width:"min(960px,96vw)",height:"min(710px,95vh)",display:"flex",flexDirection:"column",background:"#191e2c",border:"1px solid #44516b",borderRadius:"15px",boxShadow:"0 25px 85px #0009",overflow:"hidden"});
	panel.setAttribute("role","dialog");
	panel.setAttribute("aria-modal","true");
	const title=wear?tr("仅道具模式 · 选择部位和道具","Item only · Choose slot and item"):item?tr("选择物品","Choose item"):multi?tr("选择互动动作","Choose interactions"):PST("actWinTitle");
	panel.setAttribute("aria-label",title);
	el(panel,"style",{},`
#ps-picker * {box-sizing:border-box}
#ps-picker button:hover:not(:disabled) {border-color:#6dd9c6!important;filter:brightness(1.13)}
#ps-picker button:focus-visible,#ps-picker input:focus-visible,#ps-picker select:focus-visible {outline:2px solid #74dfd0;outline-offset:-2px}
#ps-picker button:disabled {opacity:.45;cursor:default!important}
#ps-picker .ps-picker-main {display:grid;grid-template-columns:min(32%,300px) 1fr;flex:1;min-height:0}
#ps-picker .ps-picker-right {display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;min-height:0}
#ps-picker .ps-picker-tabs {display:flex;gap:6px;overflow:auto;flex-shrink:0}
#ps-picker .ps-picker-tabs button {white-space:nowrap;font-size:13px!important;padding:6px 10px!important}
@media(max-width:640px) {
#ps-picker .ps-picker-main {grid-template-columns:1fr;grid-template-rows:min(29vh,235px) minmax(0,1fr);overflow:auto}
#ps-picker .ps-picker-right {padding:9px;gap:7px;min-height:255px}
#ps-picker .ps-picker-tabs button {padding:4px 8px!important}
}
@media(max-height:480px) {#ps-picker .ps-picker-main {overflow:auto} #ps-picker .ps-picker-right {min-height:300px}}
`);
	const head=el(panel,"div",{...rowStyle,padding:"12px 16px",borderBottom:"1px solid #343e53"});
	el(head,"strong",{fontSize:"17px",flex:"1"},title);
	if (wear && opts.target!=="self") {
		const who=el(head,"select",{maxWidth:"42%",padding:"6px",color:"#eef4ff",background:"#293348",borderRadius:"6px"});
		who.setAttribute("aria-label",tr("预览库存","Preview inventory"));
		const candidates=[Player,...(typeof ChatRoomCharacter!=="undefined"?ChatRoomCharacter:[]).filter(c=>c!==Player && c.MemberNumber && ServerChatRoomGetAllowItem(Player,c))];
		for (const c of candidates) el(who,"option",{},tr("预览 · ","Preview · ")+(c===Player?tr("自己","Self"):PSCharDisplayName(c)+" #"+c.MemberNumber)).value=String(c.MemberNumber);
		who.addEventListener("change",()=>{preview=candidates.find(c=>String(c.MemberNumber)===who.value) || Player;cache.clear();choose(group);drawPlayer();});
	}
	btn(head,"×",PSUIActWinClose).setAttribute("aria-label",PST("closeTitle"));
	const body=el(panel,"div"); body.className="ps-picker-main";
	const left=el(body,"div",{display:"flex",flexDirection:"column",minHeight:"0",background:"#121725",padding:"10px",gap:"8px"});
	const stage=el(left,"div",{position:"relative",minHeight:"0",flex:"1"});
	const base=el(stage,"canvas",{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"contain",pointerEvents:"none"});
	const canvas=el(stage,"canvas",{position:"relative",width:"100%",height:"100%",display:"block",objectFit:"contain"});
	for (const c of [base,canvas]) { c.width=300; c.height=500; }
	const status=el(left,"div",{textAlign:"center",fontSize:"13px",color:"#88eed9",minHeight:"20px"});
	const right=el(body,"div"); right.className="ps-picker-right";
	const tools=el(right,"div",rowStyle);
	const select=el(tools,"select",{padding:"8px",background:"#293348",color:"#e9f0ff",border:"1px solid #485874",borderRadius:"7px",font:"inherit",maxWidth:"45%"});
	select.setAttribute("aria-label",tr("部位","Body part"));
	select.style.display=item||multi?"block":"none";
	const search=input(tools,item?tr("搜索物品、制作名称或 ID","Search item, craft or ID"):multi?tr("搜索动作名称或 ID","Search action or ID"):tr("搜索部位","Find a part"));
	search.type="search";
	const tabs=el(right,"div"); tabs.className="ps-picker-tabs";
	if(!item) tabs.style.display="none";
	const results=el(right,"div",{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(100%,"+(item?118:160)+"px),1fr))",alignContent:"start",gap:"8px",overflowY:"auto",flex:"1",minHeight:"0",paddingRight:"4px"});
	results.id="ps-picker-results";
	const summary=el(right,"div",{display:"flex",gap:"6px",flexWrap:"wrap",maxHeight:"80px",overflowY:"auto",flexShrink:"0"});
	const footer=el(panel,"div",{...rowStyle,flexWrap:"wrap",padding:"10px 14px",borderTop:"1px solid #384156"});
	const note=el(footer,"div",{flex:"1",fontSize:"13px",color:"#bac7df",overflowWrap:"anywhere"});
	if (wear) btn(footer,tr("清空","Clear"),()=>{selected.clear();render();});
	if (multi) btn(footer,tr("清空","Clear"),()=>{actions.length=0;render();});
	btn(footer,PST("cancelBtn"),PSUIActWinClose);
	const ok=btn(footer,tr("确认","Confirm"),()=>{
		const value=wear?[...selected.values()]:item?picked:multi?actions:group;
		if(!value) return;
		PSUIActWinClose();
		opts.save(value);
	},true);
	ok.id="ps-picker-confirm";
	PSStyle(ok,{background:"#268a79",color:"white",fontWeight:"650"});
	const count=g=>wear?Number(selected.has(g)):actions.filter(a=>a.g===g).length;
	const partTitle=g=>label(g)+((multi || wear) && count(g)?"  ·  "+count(g):"");
	function paint(){
		const ctx=canvas.getContext("2d");
		if(ctx) ctx.clearRect(0,0,canvas.width,canvas.height);
		PSPreviewDrawZones(canvas,g=>{
			if(g===hover) return {stroke:"#fff",fill:"#ffffff38",width:2};
			if(g===group) return {stroke:"#60e6d4",fill:"#2bcab74a",width:2.5};
			if((multi || wear) && count(g)) return {stroke:"#a79cff",fill:"#9580ff44",width:2};
			return {stroke:"#94a3bb",fill:"#7084a630",width:1.3};
		},zones);
		status.textContent=partTitle(hover || group);
		canvas.title=hover?partTitle(hover):"";
		canvas.style.cursor=hover?"pointer":"default";
	}
	function hit(e){
		const r=canvas.getBoundingClientRect();
		const s=Math.min(r.width/canvas.width,r.height/canvas.height);
		if(!s) return null;
		const x=(e.clientX-r.left-r.width/2)/s+canvas.width/2;
		const y=(e.clientY-r.top-r.height/2)/s+canvas.height/2;
		return PSActZoneHitTest(x,y,canvas.width,canvas.height,zones);
	}
	canvas.addEventListener("pointermove",e=>{const g=hit(e); if(hover!==g){ hover=g; paint(); }});
	canvas.addEventListener("pointerleave",()=>{hover=null;paint();});
	canvas.addEventListener("click",e=>{const g=hit(e);if(g)choose(g);});
	select.addEventListener("change",()=>choose(select.value));
	search.addEventListener("input",()=>{results.scrollTop=0;render();});
	function choose(g){
		group=g;
		search.value="";
		results.scrollTop=0;
		tab="all";
		if(item) picked=null;
		render();
	}
	function rowButton(text,detail,on,fn) {
		const b=btn(results,"",fn,on);
		PSStyle(b,{display:"flex",flexDirection:"column",alignItems:"stretch",gap:"4px",padding:"9px",textAlign:item?"center":"left",minWidth:"0",overflowWrap:"anywhere"});
		b.setAttribute("aria-pressed",String(on));
		el(b,"span",{fontWeight:"600"},(on?"✓  ":"")+text);
		if(detail && detail!==text) el(b,"span",{fontSize:"11px",lineHeight:"15px",color:on?"#99d8ce":"#a4b3cd"},detail);
		b.title=[text,detail].filter(Boolean).join(" · ");
		return b;
	}
	function toggle(g,a){
		const i=actions.findIndex(x=>x.g===g && x.a===a);
		if(i>=0) actions.splice(i,1);
		else if(actions.length<limit) actions.push({g,a});
		else {note.textContent=tr("已达选择上限 ","Selection limit ")+limit;return;}
		render();
	}
	function items(){
		if(!cache.has(group)) {
			try { cache.set(group,wear?PSWearRows(preview,group):PSPickerItems(group,opts.duration)); }
			catch(e) { PSErr("Picker",e);cache.set(group,[]); }
		}
		return cache.get(group);
	}
	
	const images=new Map();
	let imageTimer;
	function drawImages(){
		clearTimeout(imageTimer);
		for (const [img,entry] of images) {
			if (!img.isConnected) {images.delete(img);continue;}
			try {
				const data=DrawGetImage(entry.path);
				if (data?.width && data.height) {
					const scale=Math.min(1,300/Math.max(data.width,data.height));
					img.width=Math.max(1,Math.round(data.width*scale));
					img.height=Math.max(1,Math.round(data.height*scale));
					img.getContext("2d").drawImage(data,0,0,img.width,img.height);
					img.dataset.loaded="true";
					images.delete(img);
					continue;
				}
				if (Date.now()<entry.deadline) continue;
			} catch {}
			img.hidden=true;
			images.delete(img);
		}
		if (images.size) imageTimer=setTimeout(drawImages,150);
	}
	function queueImage(img) {
		images.set(img,{path:img.dataset.preview,deadline:Date.now()+20000});
	}
	const observer=item && typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
		for (const e of entries) if (e.target.isConnected) {
			if (e.isIntersecting) {queueImage(e.target);observer.unobserve(e.target);}
			else images.delete(e.target);
		}
		drawImages();
	},{root:results,rootMargin:"150px"}):null;
	function stopImages(){
		observer?.disconnect();clearTimeout(imageTimer);images.clear();
	}
	function render(){
		stopImages();
		const scroll=results.scrollTop;
		const focused=typeof results.contains==="function" && results.contains(document.activeElement)?Array.from(results.children).indexOf(document.activeElement):-1;
		const query=search.value.trim().toLowerCase();
		const match=(...values)=>!query || values.join(" ").toLowerCase().includes(query);
		for(const root of [results,summary,tabs,select]) root.innerHTML="";
		for(const g of groups) el(select,"option",{},partTitle(g)).value=g;
		select.value=group;
		paint();
		if(item){
			for(const [id,title] of wear?[["all",tr("全部","All")],["normal",tr("普通","Standard")],["craft","Craft"]]:[["all",tr("全部","All")],["worn",tr("身穿","Worn")],["room",tr("房间","Room")],["craft","Craft"],["catalog",tr("资源库","Catalog")],["manual",tr("手填","Manual")]]) {
				btn(tabs,title,()=>{tab=id;results.scrollTop=0;render();},tab===id).setAttribute("data-tab",id);
			}
			search.style.display=tab==="manual"?"none":"block";
			if(tab==="manual"){
				const manual=el(results,"div",{gridColumn:"1/-1",...rowStyle,flexWrap:"wrap"});
				const field=input(manual,PST("pickItemManualPh"));
				field.style.minWidth="120px";
				field.value=picked?.manual?picked.name:search.value;
				field.maxLength=64;
				const use=()=>{
					const name=field.value.trim();
					if(!name) return;
					picked={name,title:name,group:PSAssetGroupName(group,name),craft:"",manual:true};
					render();
					ok.focus();
				};
				btn(manual,PST("pickItemUse"),use);
				field.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing)use();});
			} else for(const r of items()){
				if(tab!=="all" && !r[tab]) continue;
				const names=dictionary.get(r.group+"|"+r.name) || dictionary.get(PSActBaseGroup(r.group)+"|"+r.name);
				const title=(PSUI.lang==="zh"?names?.zh:names?.en) || r.title;
				if(!match(r.title,title,names?.en,names?.zh,r.name,r.craft,r.by?"#"+r.by:"",r.group,label(r.group))) continue;
				const detail=[r.craft?title:r.name,label(r.group),opts.duration&&r.by?"#"+r.by:"",r.worn?tr("身穿","Worn"):wear&&r.craft?"Craft"+(r.by?" #"+r.by:""):r.recipe?tr("配方","Recipe"):r.room?tr("房间","Room"):""].filter(Boolean).join(" · ");
				const b=rowButton(r.craft || title,detail,wear?matches(r):picked===r,wear?()=>toggleWear(r):()=>{picked=r;render();});
				b.setAttribute("data-asset",r.name);
				if (wear || opts.duration) {
					if (r.by) b.setAttribute("data-by",String(r.by));
					if (r.craft) b.setAttribute("data-craft",r.craft);
					if (r.status) el(b,"span",{color:"#ffbd8c",fontSize:"11px"},String(r.status));
				}
				b.setAttribute("data-group",r.group);
				if(r.asset && typeof AssetGetPreviewPath==="function"){
					try {
						const image=el(b,"canvas",{position:"static",margin:"0",pointerEvents:"none",order:"-1",width:"100%",height:"72px",objectFit:"contain",borderRadius:"5px",background:"#d9dfeb"});
						image.setAttribute("aria-hidden","true");
						image.width=image.height=1;
						const a=r.asset;
						const hidden=typeof CharacterAppearanceItemIsHidden==="function" && CharacterAppearanceItemIsHidden(a.Name,a.DynamicGroupName || a.Group.Name);
						let suffix="";
						try {suffix=a.DynamicPreviewImage?.(preview || Player) || "";} catch {}
						image.dataset.preview=hidden?"Icons/HiddenItem.png":AssetGetPreviewPath(a)+"/"+a.Name+suffix+".png";
						if (observer) observer.observe(image);
						else queueImage(image);
					} catch {}
				}
			}
			if (wear) {
				for (const ref of selected.values()) {
					const chip=btn(summary,PSWearTitle(ref)+" ×",()=>{selected.delete(ref.group);render();},true);
					chip.dataset.removeSlot=ref.group;
					PSStyle(chip,{padding:"3px 8px",fontSize:"12px",maxWidth:"100%",overflowWrap:"anywhere"});
				}
				note.textContent=tr("已选 ","Selected ")+selected.size+tr(" 件 · 再点取消，同格换款。橙字表示当前不可用。"," · Click again to remove. One per slot. Orange means unavailable.");
				ok.disabled=false;
			} else {
				note.textContent=picked?[label(picked.group),picked.craft || "",opts.duration&&picked.by?"#"+picked.by:"",picked.name].filter(Boolean).join(" · "):tr("请选择物品","Select an item");
				el(summary,"span",{fontSize:"12px",color:"#acbcd5"},opts.duration?PST("durationAssetHint"):tr("优先列出当前格子的物品。同名物品换到同类格子仍可触发。","This slot appears first. Matching items also work across related slots."));
				ok.disabled=!picked;
			}
		} else if(multi){
			if(!cache.has(group)) cache.set(group,PSInteractActivityNames(group).map(a=>({a,...actionText(group,a)})));
			for(const {a,title,names} of cache.get(group)){
				if(!match(a,title,names?.zh,names?.en)) continue;
				const on=actions.some(x=>x.g===group && x.a===a);
				rowButton(title,a,on,()=>toggle(group,a)).setAttribute("data-activity",a);
			}
			for(const {g,a} of actions){
				const chip=btn(summary,label(g)+" · "+actionText(g,a).title+" ×",()=>toggle(g,a),true);
				PSStyle(chip,{padding:"3px 8px",fontSize:"12px",maxWidth:"100%",overflowWrap:"anywhere"});
			}
			note.textContent=actions.length?tr("已选动作 ","Selected ")+actions.length+" / "+limit:tr("未限定动作","Any interaction");
		} else {
			for(const g of ["any",...groups]){
				const names=PS_ACTION_GROUPS.find(x=>x.name===g);
				if(!match(label(g),g,names?.zh,names?.en))continue;
				rowButton(label(g),g==="@bound"?tr("实际穿戴部位","Worn slots"):g,group===g,()=>choose(g)).setAttribute("data-part",g);
			}
			note.textContent=PST("actCurrent",label(group));
		}

		if(!results.children.length) el(results,"div",{gridColumn:"1/-1",color:"#aebbd2",padding:"15px"},tr("没有匹配项，试试切换部位或清空搜索。","No matches. Try another part or clear the search."));
		results.scrollTop=scroll;
		if (!observer && images.size) drawImages();
		if(focused>=0 && results.children[focused]?.tagName==="BUTTON") results.children[focused].focus({preventScroll:true});
	}
	Object.assign(PSUI,{actWin:overlay,actCanvas:canvas,actChipEl:note,actOpen:true,picker:{previous,paint,choose}});
	if(item && opts.name) picked=items().find(r=>r.name===opts.name && r.craft===(opts.craft || "") && (!opts.by || r.by===opts.by)) || null;
	
	function drawPlayer() {
		if (PSUI.actCanvas!==canvas) return;
		const ctx=base.getContext("2d");
		if(!ctx) return;
		try {
			if (typeof Player!=="undefined" && (preview || Player)?.Canvas && typeof DrawCharacterSegment==="function") {
				const segment=DrawCharacterSegment(preview || Player,0,0,500,1000);
				ctx.clearRect(0,0,300,500);
				ctx.drawImage(segment,25,0,250,500);
				return;
			}
		} catch {}
		PSPreviewDrawChar(base,PSInteractBundle());
	}
	drawPlayer();
	if((item || multi) && typeof TranslationParseTXT==="function" && typeof fetch==="function") {
		PSPickerDictionary(item).then(dict=>{
			if(PSUI.actCanvas!==canvas || !dict.size) return;
			dictionary=dict;
			if(multi) cache.clear();
			if(tab!=="manual") render();
		});
	}
	const retry=setTimeout(drawPlayer,550);
	PSUI.picker.cleanup=()=>{clearTimeout(retry);stopImages();};
	render();
	overlay.addEventListener("keydown",e=>{
		if(e.key!=="Tab")return;
		const focusable=[...panel.querySelectorAll("input,select,button:not(:disabled)")].filter(n=>n.offsetWidth);
		const first=focusable[0],last=focusable.at(-1);
		if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
		else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
	});
	ok.focus({preventScroll:true});
}


function PSRoomOutfitCode(c) {
	const rows=[];
	for(const it of c.Appearance) {
		if(!it.Asset?.Group || PSOutfitClassOf({Group:it.Asset.Group.Name},c.AssetFamily)==="none") continue;
		const b=WardrobeAssetBundle(it);
		if(b.Property) {
			b.Property={...b.Property};
			for(const k of ["PlayScript","Password","CombinationNumber","LockMemberNumber","MemberNumberListKeys","Hint","RemoveTimer","MemberNumberList"])
				delete b.Property[k];
		}
		rows.push(b);
	}
	if(!rows.length) return null;
	const code=LZString.compressToBase64(JSON.stringify(rows));
	return code.length<=PS_MAX_CODE && PSDecodeOutfitCode(code)?.length===rows.length ? code : null;
}

function PSRoomOutfitOpen(scriptId,nodeId) {
	PSUIActWinClose();
	const previous=document.activeElement, tr=PSIO;
	function add(parent,tag,cls,label) {
		const e=document.createElement(tag);
		e.className=cls;
		if(label!=null) e.textContent=label;
		parent.appendChild(e);
		return e;
	}
	const overlay=add(document.body,"div",""), title=tr("从房间玩家读取","Read from room");
	overlay.id="ps-outfit-scan";
	overlay.style.zIndex=PSNextZ();
	add(overlay,"style","",`
#ps-outfit-scan{position:fixed;inset:0;background:#04070fc4;display:grid;place-items:center;color:#edf1fb;font:14px/1.45 system-ui,sans-serif}
#ps-outfit-scan *{box-sizing:border-box}
#ps-outfit-scan .dialog{width:min(980px,96vw);height:min(760px,95vh);display:flex;flex-direction:column;background:#191e2c;border:1px solid #44516b;border-radius:16px;overflow:hidden;box-shadow:0 20px 70px #0009}
#ps-outfit-scan .bar{display:flex;align-items:center;gap:10px;padding:12px 18px;background:#202738}
#ps-outfit-scan strong{font-size:17px;overflow-wrap:anywhere}
#ps-outfit-scan .dim{font-size:13px;color:#b2bfd6}
#ps-outfit-scan button{padding:7px 14px;background:#2c3549;color:inherit;border:1px solid #465370;border-radius:8px;font:inherit;cursor:pointer;white-space:nowrap}
#ps-outfit-scan button:hover:not(:disabled){border-color:#83f5dd}
#ps-outfit-scan .close{margin-left:auto;font-size:21px;padding:0 10px}
#ps-outfit-scan .main{display:grid;grid-template-columns:minmax(0,1fr) 29%;grid-template-rows:100%;flex:1;min-height:0}
#ps-outfit-scan .players{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:max(230px,calc(50% - 6px));gap:12px;overflow:auto;padding:16px;align-content:start}
#ps-outfit-scan .card{display:flex;flex-direction:column;align-items:center;padding:8px;background:radial-gradient(ellipse at 50% 44%,#414e66,#222a3c 80%);border-radius:12px}
#ps-outfit-scan .card[aria-pressed=true]{border-color:#71ebcf;box-shadow:inset 0 0 0 1px #71ebcf;background:radial-gradient(ellipse,#396065,#17353c);color:#91ffe0}
#ps-outfit-scan canvas{position:static;margin:0;height:0;flex:1;min-height:0;width:100%;object-fit:contain}
#ps-outfit-scan b{max-width:100%;overflow:hidden;text-overflow:ellipsis}
#ps-outfit-scan .side{display:flex;flex-direction:column;gap:6px;padding:18px;background:#121724;overflow:auto}
#ps-outfit-scan .items{overflow:auto;overflow-wrap:anywhere;margin-top:6px}
#ps-outfit-scan .row{padding:10px 0;border-top:1px solid #30394e}
#ps-outfit-scan small{color:#83dfce}
#ps-outfit-scan .foot span{margin-right:auto}
#ps-outfit-scan .ok{background:#83f5dd;color:#102b2c;font-weight:bold}
#ps-outfit-scan button:disabled{opacity:.4;cursor:default}
@media(max-width:680px){
#ps-outfit-scan .main{grid-template-columns:100%;grid-template-rows:62% 38%}
#ps-outfit-scan .players{grid-template-columns:repeat(2,minmax(0,1fr));padding:8px;gap:8px}
#ps-outfit-scan .bar,#ps-outfit-scan .side{padding:8px;gap:4px}
#ps-outfit-scan .foot .dim{font-size:11px}
}
`);
	const box=add(overlay,"div","dialog");
	box.setAttribute("role","dialog");
	box.setAttribute("aria-modal","true");
	box.setAttribute("aria-label",title);
	const head=add(box,"div","bar");
	add(head,"strong","",title);
	const count=add(head,"span","dim");
	const close=add(head,"button","close","×");
	close.setAttribute("aria-label",tr("关闭","Close"));
	close.onclick=PSUIActWinClose;
	const main=add(box,"div","main"),grid=add(main,"div","players"),side=add(main,"div","side");
	const who=add(side,"strong",""), info=add(side,"div","dim"), list=add(side,"div","items");
	const foot=add(box,"div","bar foot"),note=add(foot,"span","dim",tr("记录身体外观、服装和道具。演出时按节点设置应用。","Saves body, clothing and items. Node settings apply during playback."));
	const cancel=add(foot,"button","",tr("取消","Cancel")),ok=add(foot,"button","ok",tr("填入代码","Use outfit"));
	cancel.onclick=PSUIActWinClose;
	const cards=new Map();
	let selected=null,last="",dictionary=new Map();
	PSPickerDictionary(true).then(dict=>{dictionary=dict;});
	function room() {
		return typeof ChatRoomData!=="undefined" && ChatRoomData && typeof ChatRoomCharacter!=="undefined" && Array.isArray(ChatRoomCharacter)
			? ChatRoomCharacter.filter(c=>c?.MemberNumber && Array.isArray(c.Appearance)) : [];
	}
	function refresh() {
		const people=room();
		const current=people.find(c=>c.MemberNumber===selected);
		if(!current) selected=null;
		ok.disabled=!current;
		const total=people.length ? people.length+tr(" 人"," players") : tr("当前不在房间内","No room");
		if(count.textContent!==total) count.textContent=total;
		for(const [uid,card] of cards) if(!people.some(c=>c.MemberNumber===uid)) {
			card.btn.remove();
			cards.delete(uid);
		}
		for(const c of people) {
			const uid=c.MemberNumber;
			if(!cards.has(uid)) {
				const btn=add(grid,"button","card"),canvas=add(btn,"canvas","");
				canvas.width=250; canvas.height=500;
				btn.dataset.uid=String(uid);
				btn.onclick=()=>{selected=uid;refresh();};
				cards.set(uid,{btn,canvas,name:add(btn,"b","")});
				add(btn,"span","dim","UID "+uid);
			}
			const {btn,canvas,name}=cards.get(uid);
			const label=PSCharDisplayName(c)+(uid===Player.MemberNumber?tr("（自己）"," (you)"):"");
			if(name.textContent!==label) name.textContent=name.title=label;
			if(btn.getAttribute("aria-pressed")!==String(uid===selected)) btn.setAttribute("aria-pressed",String(uid===selected));
			if(btn.offsetTop+btn.offsetHeight<grid.scrollTop || btn.offsetTop>grid.scrollTop+grid.clientHeight) continue;
			
			const ctx=canvas.getContext("2d");
			ctx.clearRect(0,0,250,500);
			
			if(c.Canvas?.width) ctx.drawImage(c.Canvas,(c.Canvas.width-500)/2,CanvasUpperOverflow,500,1000,0,0,250,500);
		}
		const rows=[];
		for(const it of current?.Appearance || []) {
			const a=it.Asset,g=a?.Group;
			if(!g || PSOutfitClassOf({Group:g.Name},current.AssetFamily)!=="items") continue;
			const names=dictionary.get(g.Name+"|"+a.Name);
			rows.push([PSActGroupLabel(g.Name) || g.Description || g.Name,[it.Craft?.Name,tr(names?.zh,names?.en) || a.Description || a.Name].filter(Boolean).join(" · ")]);
		}
		const name=current?PSCharDisplayName(current)+" #"+selected:tr("选择一位玩家","Select a player");
		const key=JSON.stringify([name,rows]);
		if(key===last) return;
		last=key;
		who.textContent=name;
		info.textContent=current?tr("身上道具 · ","Items · ")+rows.length:tr("选择后在这里查看道具","Select to view equipped items");
		list.replaceChildren();
		if(current && !rows.length) add(list,"div","dim",tr("未穿戴道具","No items equipped"));
		for(const [group,label] of rows) {
			const row=add(list,"div","row");
			add(row,"small","",group);
			add(row,"div","",label);
		}
	}
	ok.onclick=()=>{
		const c=room().find(c=>c.MemberNumber===selected);
		if(!c) return refresh();
		const n=PSFindScript(scriptId)?.nodes.find(n=>n.id===nodeId);
		if(n?.type!=="outfit" || n.outfitOnly) return PSUIActWinClose();
		let code;
		try { code=PSRoomOutfitCode(c); } catch(e) { PSErr("RoomOutfit",e); }
		if(!code || !PSUpdateNode(scriptId,nodeId,{text:code})) {
			note.textContent=tr("读取失败或代码过长，请检查玩家外观。","Unable to read outfit or code too long.");
			return;
		}
		PSUIActWinClose();
		PSUIRenderAll();
	};
	overlay.onclick=e=>{if(e.target===overlay) PSUIActWinClose();};
	overlay.onkeydown=e=>{
		if(e.key==="Escape"){e.stopPropagation();PSUIActWinClose();}
		if(e.key!=="Tab") return;
		const end=ok.disabled?cancel:ok;
		if(e.shiftKey && e.target===close){e.preventDefault();end.focus();}
		if(!e.shiftKey && e.target===end){e.preventDefault();close.focus();}
	};
	const timer=setInterval(refresh,500);
	Object.assign(PSUI,{actWin:overlay,actOpen:true,picker:{previous,cleanup:()=>clearInterval(timer)}});
	refresh();
	cancel.focus();
}

function PSUIActWinClose() {
	const old=PSUI.picker;
	if (!old) return;
	old.cleanup?.();
	PSUI.actWin.remove();
	Object.assign(PSUI,{picker:null,actWin:null,actCanvas:null,actChipEl:null,actOpen:false,interactScriptId:null,interactNodeId:null});
	if (old.previous?.isConnected) old.previous.focus({preventScroll:true});
}

function PSUIActPreviewDraw() { PSUI.picker?.paint?.(); }
function PSUIActWinSelect(group) { PSUI.picker?.choose?.(group); }
function PSUIActWinOpen(cb,opts={}) {
	const sc=PSFindScript(PSUI.selScriptId);
	if (!sc && typeof cb!=="function") return;
	PSPickerOpen({mode:"action",group:opts.group || sc?.actionGroup || "any",bound:opts.bound,save:typeof cb==="function"?cb:group=>{
		PSUpdateScript(sc.id,{actionGroup:group});
		PSUIRenderAll();
	}});
}

function PSInteractWinClose() { PSUIActWinClose(); }
function PSInteractWinOpen() {
	const sc=PSFindScript(PSUI.selScriptId);
	if (!sc) return;
	PSPickerOpen({mode:"interact",actions:sc.interactActions,save:next=>{
		PSUpdateScript(sc.id,{interactActions:next});
		PSUIRenderAll();
	}});
	PSUI.interactScriptId=sc.id;
	PSUI.interactKind="script";
}

function PSInteractWinOpenForNode(scriptId,nodeId) {
	const n=PSFindScript(scriptId)?.nodes.find(x=>x.id===nodeId);
	if (!n) return;
	PSPickerOpen({mode:"interact",actions:n.countInteractActions,save:next=>{
		PSUpdateNode(scriptId,nodeId,{countInteractActions:next});
		PSUIRenderAll();
	}});
	PSUI.interactScriptId=scriptId;
	PSUI.interactNodeId=nodeId;
	PSUI.interactKind="count";
}

 
function PSInteractNode() {
	const sc = PSFindScript(PSUI.interactScriptId);
	if (PSUI.interactKind === "count" && PSUI.interactNodeId && sc) return sc.nodes.find((n) => n.id === PSUI.interactNodeId) || null;
	return null;
}

function PSCountInteractGroups(node) {
	if (!node || !Array.isArray(node.countInteractActions)) return [];
	const seen = new Set();
	const out = [];
	for (const x of node.countInteractActions) {
		if (x && typeof x.g === "string" && !seen.has(x.g)) { seen.add(x.g); out.push(x.g); }
	}
	return out;
}

function PSCountInteractGroupCount(node, group) {
	if (!node || !Array.isArray(node.countInteractActions)) return 0;
	return node.countInteractActions.filter((x) => x && x.g === group).length;
}

function PSCountInteractHas(node, group, action) {
	if (!node || !Array.isArray(node.countInteractActions)) return false;
	return node.countInteractActions.some((x) => x && x.g === group && x.a === action);
}

function PSInteractBundle() {
	try {
		if (typeof Player !== "undefined" && Player && typeof ServerAppearanceBundle === "function") {
			return ServerAppearanceBundle(Player) || [];
		}
	} catch (e) {   }
	return [];
}

 

function PSUIOutfitNode() {
	const sc = PSFindScript(PSUI.outfitScriptId);
	return sc ? (sc.nodes.find((n) => n.id === PSUI.outfitNodeId) || null) : null;
}

function PSUIOutfitWinOpen() {
	const sc = PSFindScript(PSUI.selScriptId);
	const node = sc ? sc.nodes.find((n) => n.id === PSUI.selNodeId) : null;
	if (!node || node.type !== "outfit") { PSToast(PST("outfitNeedNode")); return; }
	PSUI.outfitScriptId = sc.id;
	PSUI.outfitNodeId = node.id;
	
	const bundle = PSDecodeOutfitCode(PSNormalizeCode(node.text)) || [];
	const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
	const codeGroups = [];
	for (const b of bundle) {
		const cls = PSOutfitClassOf(b, family);
		if (cls !== "items" || typeof b.Group !== "string") continue;
		if (!codeGroups.includes(b.Group)) codeGroups.push(b.Group);
	}
	PSUI.outfitCodeGroups = codeGroups;
	PSUI.outfitBundle = bundle;
	
	
	const override = node && node.outfitItemsMode === "override";
	PSUI.outfitPickable = override ? PSActZonesAll().map((z) => z.name) : codeGroups.slice();
	
	const sel = Array.isArray(node.outfitGroups) ? node.outfitGroups.slice() : PSUI.outfitPickable.slice();
	PSUI.outfitSel = sel;
	PSUI.outfitHover = null;
	PSUIOutfitWinBuild();
	if (!PSUI.outfitWin) return;
	PSUI.outfitOpen = true;
	PSRaiseWin(PSUI.outfitWin);
	PSUI.outfitWin.style.display = "block";
	PSUIOutfitWinRender();
}

function PSUIOutfitWinClose() {
	PSUI.outfitOpen = false;
	PSUI.outfitHover = null;
	if (PSUI.outfitWin) PSUI.outfitWin.style.display = "none";
}

function PSUIOutfitWinSave() {
	const node = PSUIOutfitNode();
	if (node) PSUpdateNode(PSUI.outfitScriptId, node.id, { outfitGroups: PSUI.outfitSel.slice() });
	PSUIOutfitWinRender();
	PSUIRenderAll();   
}

function PSUIOutfitToggle(name) {
	if (!PSUI.outfitPickable.includes(name)) return;   
	const i = PSUI.outfitSel.indexOf(name);
	if (i >= 0) PSUI.outfitSel.splice(i, 1);
	else PSUI.outfitSel.push(name);
	PSUIOutfitWinSave();
}

function PSUIOutfitAll() {
	PSUI.outfitSel = PSUI.outfitPickable.slice();
	PSUIOutfitWinSave();
}

function PSUIOutfitNone() {
	PSUI.outfitSel = [];
	PSUIOutfitWinSave();
}

function PSUIOutfitWinRender() {
	if (!PSUI.outfitWin) return;
	const node = PSUIOutfitNode();
	if (PSUI.outfitTitleEl) PSUI.outfitTitleEl.textContent = PST("outfitWinTitle") + (node ? "" : "");
	if (PSUI.outfitChipEl) PSUI.outfitChipEl.textContent = PST("outfitGroupsN", PSUI.outfitSel.length, PSUI.outfitPickable.length);
	if (!PSUI.outfitCanvas) return;
	
	PSPreviewDrawChar(PSUI.outfitCanvas, PSUI.outfitBundle);
	
	
	
	PSPreviewDrawZones(PSUI.outfitCanvas, (name) => {
		const hasItem = PSUI.outfitCodeGroups.includes(name);
		const isSel = PSUI.outfitSel.includes(name);
		const isHover = name === PSUI.outfitHover;
		if (isSel) return { fill: "rgba(76,175,80,0.35)", stroke: "#66bb6a", width: 2.5 };
		if (isHover) return { fill: "rgba(255,255,255,0.18)", stroke: "rgba(255,255,255,0.85)", width: 2 };
		if (hasItem) return { fill: "rgba(255,152,0,0.30)", stroke: "#ff9f43", width: 2 };
		return { fill: "#80808040", stroke: "#808080", width: 1.5 };
	}, PSActZonesAll());
}

function PSUIOutfitWinBuild() {
	if (PSUI.outfitWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-outfitwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "380px", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});

	const title = PSEl("div", {
		display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px",
		background: "#141826", borderBottom: "1px solid " + PS_BORDER, userSelect: "none",
	});
	title.appendChild(PSEl("span", { color: "#9fd8a0", fontSize: "16px" }, "▶"));
	PSUI.outfitTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.outfitTitleEl);
	const closeBtn = PSSmallBtn("✕", PSUIOutfitWinClose, { title: PST("closeTitle") });
	title.appendChild(closeBtn);
	win.appendChild(title);

	const hint = PSEl("div", { padding: "6px 12px", fontSize: "12px", color: PS_TEXT_DIM, borderBottom: "1px solid " + PS_BORDER });
	hint.textContent = PST("outfitWinHint");
	win.appendChild(hint);

	const canvas = document.createElement("canvas");
	canvas.width = 300;
	canvas.height = 500;
	PSStyle(canvas, {
		display: "block", position: "relative", width: "300px", height: "500px",
		margin: "8px auto 0", cursor: "crosshair",
	});
	canvas.addEventListener("click", (ev) => {
		try {
			const rect = canvas.getBoundingClientRect();
			const x = (ev.clientX - rect.left) * (canvas.width / Math.max(1, rect.width));
			const y = (ev.clientY - rect.top) * (canvas.height / Math.max(1, rect.height));
			const hit = PSActZoneHitTestAll(x, y, canvas.width, canvas.height);
			if (hit) PSUIOutfitToggle(hit);
		} catch (e) { PSErr("道具部位选择点击失败", e); }
	});
	canvas.addEventListener("mousemove", (ev) => {
		try {
			const rect = canvas.getBoundingClientRect();
			const x = (ev.clientX - rect.left) * (canvas.width / Math.max(1, rect.width));
			const y = (ev.clientY - rect.top) * (canvas.height / Math.max(1, rect.height));
			const hit = PSActZoneHitTestAll(x, y, canvas.width, canvas.height);
			if (hit !== PSUI.outfitHover) { PSUI.outfitHover = hit; PSUIOutfitWinRender(); }
		} catch (e) {   }
	});
	canvas.addEventListener("mouseleave", () => {
		if (PSUI.outfitHover !== null) { PSUI.outfitHover = null; PSUIOutfitWinRender(); }
	});
	win.appendChild(canvas);

	const foot = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px" });
	foot.appendChild(PSBigBtn(PST("outfitAll"), PSUIOutfitAll));
	foot.appendChild(PSBigBtn(PST("outfitNoneBtn"), PSUIOutfitNone));
	PSUI.outfitChipEl = PSEl("span", {
		flex: "1", textAlign: "center", padding: "8px 10px", borderRadius: "6px",
		background: "#10141f", border: "1px solid " + PS_BORDER, color: "#9fd8a0", fontSize: "13px",
	});
	foot.appendChild(PSUI.outfitChipEl);
	foot.appendChild(PSBigBtn(PST("actDone"), PSUIOutfitWinClose, { bg: "#2c7a70" }));
	win.appendChild(foot);

	document.body.appendChild(win);
	PSUI.outfitWin = win;
	PSUI.outfitCanvas = canvas;
}

 

function PSUIEditorRow(labelText, control) {
	const row = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const lab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	lab.textContent = labelText;
	row.appendChild(lab);
	row.appendChild(control);
	return row;
}

function PSUIInput(value, onchange, opts) {
	opts = opts || {};
	const inp = document.createElement("input");
	inp.type = opts.type || "text";
	inp.value = value;
	if (opts.placeholder) inp.placeholder = opts.placeholder;
	if (opts.min !== undefined) { inp.min = opts.min; }
	if (opts.max !== undefined) { inp.max = opts.max; }
	if (opts.step !== undefined) { inp.step = opts.step; }
	PSStyle(inp, {
		flex: "1", minWidth: "0", padding: "8px 10px", fontSize: "13px", borderRadius: "6px",
		background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif",
	});
	if (onchange) inp.addEventListener("change", () => onchange(inp.value));
	return inp;
}

function PSUISelect(value, optionsHTML, onchange) {
	const sel = PSEl("select", {
		flex: "1", minWidth: "0", padding: "8px 6px", fontSize: "13px", borderRadius: "6px",
		background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif",
	}, optionsHTML);
	sel.value = value;
	sel.addEventListener("change", () => onchange(sel.value));
	return sel;
}

 
function PSUIItemBinding(box, sc) {
	const sca = PSSCAHasTrigger(sc);
	const draft = PSSCAIsDraft(sc);
	const incomplete = sca && sc.itemBind && (!sc.itemBind.group || !Number.isSafeInteger(sc.itemBind.by));
	const row = PSEl("div", { display:"flex", alignItems:"center", gap:"8px", marginBottom:"6px" });
	row.appendChild(PSEl("span", { fontSize:"13px", color:PS_TEXT_DIM }, PSEsc(PST("bindItemLabel"))));
	row.appendChild(PSEl("span", { flex:"1", minWidth:"0", overflowWrap:"anywhere", fontSize:"13px", color:PS_TEXT }, PSEsc(PSItemBindLabel(sc.itemBind))));
	if (!sc.pkgId) {
		const bind = PSSmallBtn(draft ? PSIO("绑定 Craft","Bind Craft") : PST("bindChange"), () => {
			PSUICraftPickOpen((r) => {
				if (sca && (!r.group || !Number.isSafeInteger(r.by) || r.by<=0))
					return PSToast(PSIO("未找到该 Craft 的部位或制作者 UID，请检查物品是否已加载","Missing Craft slot or author ID. Check that the item is loaded."));
				if (PSItemBindKey(r)!==PSItemBindKey(sc.itemBind) && PSItemBindConflictToast(r)) return;
				PSUpdateScript(sc.id, { itemBind:r });
				PSUIRenderAll();
			});
		});
		if (sca) bind.id = "ps-sca-bind";
		row.appendChild(bind);
		if (sc.itemBind) row.appendChild(PSSmallBtn(PST("bindUnbind"), () => {
			PSUpdateScript(sc.id, { itemBind:null });
			PSUIRenderAll();
		}));
	}
	box.appendChild(row);
	const hint = PSEl("div", { fontSize:"12px", color:draft || incomplete ? "#ffcc8b" : PS_TEXT_DIM, lineHeight:"1.5", marginBottom:"8px" });
	if (sca) hint.id = draft ? "ps-sca-draft" : "ps-sca-bound";
	hint.textContent = incomplete ? PSIO("此 Craft 缺少部位或制作者 UID，请重新绑定。","This Craft lacks a slot or author ID. Bind it again.") :
		PST(draft ? "scaDraft" : sca ? "scaBound" : "bindCraftOnly");
	box.appendChild(hint);
}

function PSUIEditorBuild() {
	const box = PSUI.editorEl;
	if (!box) return;
	box.innerHTML = "";
	PSUI.textareaEl = null;
	const sc = PSFindScript(PSUI.selScriptId);
	if (!sc) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "20px 10px", textAlign: "center" }, PSEsc(PST("scriptsHint"))));
		return;
	}

	 
	const node = sc.nodes.find((n) => n.id === PSUI.selNodeId) || null;
	if (node) {
		PSUINodeEditor(box, sc, node);
		return;
	}

	 
	if (PSUI.selTrigger) {
		PSUITriggerSection(box, sc);
		return;
	}

	 
	PSUILegacyMaybePrompt(sc);
	const sec1 = PSEl("div", { padding: "10px", borderRadius: "8px", background: PS_PANEL, marginBottom: "10px" });
	sec1.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "8px", color: PS_ACCENT }, PSEsc(PST("scriptSettings"))));
	
	const nameInp = PSUIInput(sc.name, (v) => {
		if (!PSUpdateScript(sc.id, { name: v })) return;
		nameInp.value = sc.name;
		if (PSUI.selScriptId !== sc.id) return;
		if (PSUI.selectedRow) {
			PSUI.selectedRow.row.title = sc.name;
			PSUI.selectedRow.nameEl.textContent = sc.name;
		}
		if (PSUI.flowNameEl) PSUI.flowNameEl.textContent = sc.name;
	});
	sec1.appendChild(PSUIEditorRow(PST("scriptName"), nameInp));
	
	if (PSItemScriptsEnabled || sc.kind === "item") {
		const sca = PSSCAHasTrigger(sc);
		const kindSel = PSUISelect(sc.kind === "item" ? "item" : "normal", [
			'<option value="normal">' + PSEsc(PST("kindNormal")) + "</option>",
			'<option value="item">' + PSEsc(PST("kindItem")) + "</option>",
		].join(""), (v) => { PSUpdateScript(sc.id, { kind: v }); PSUIRenderAll(); });
		if (sca && sc.kind==="item") { kindSel.disabled = true; kindSel.title = PST("scaKindLock"); }
		sec1.appendChild(PSUIEditorRow(PST("scriptKind"), kindSel));
		if (sc.kind === "item") {
			sec1.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.6", marginBottom: "8px" }, PSEsc(PST("itemKindHint"))));
			
			if (sc.itemEvent) {
				const evSel = PSUISelect(sc.itemEvent, [
					'<option value="">' + PSEsc(PST("itemEventNone")) + "</option>",
					'<option value="mode">' + PSEsc(PST("itemEventMode")) + "</option>",
					'<option value="level">' + PSEsc(PST("itemEventLevel")) + "</option>",
					'<option value="action">' + PSEsc(PST("itemEventAction")) + "</option>",
					'<option value="custom">' + PSEsc(PST("itemEventCustom")) + "</option>",
				].join(""), (v) => { PSUpdateScript(sc.id, { itemEvent: v }); PSUIRenderAll(); });
				evSel.id = "ps-legacy-item-event";
				sec1.appendChild(PSUIEditorRow(PST("itemEventLabel"), evSel));
				sec1.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.6", marginBottom: "8px" }, PSEsc(PST("itemEventHint"))));
			}
			PSUIItemBinding(sec1, sc);
			const noItemRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" });
			const noItemCb = document.createElement("input");
			noItemCb.type = "checkbox";
			noItemCb.checked = sc.itemNoItem === true;
			if (sca && !noItemCb.checked) { noItemCb.disabled = true; noItemCb.title = PST("scaKindLock"); }
			noItemCb.addEventListener("change", () => { PSUpdateScript(sc.id, { itemNoItem: noItemCb.checked }); PSUIRenderAll(); });
			noItemRow.appendChild(noItemCb);
			noItemRow.appendChild(PSEl("span", { fontSize: "13px", color: PS_TEXT }, PSEsc(PST("itemNoItemLabel"))));
			sec1.appendChild(noItemRow);
			sec1.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.5", marginBottom: "8px" }, PSEsc(PST(sca ? "scaKindLock" : "itemNoItemHint"))));
		}
	}
	
	const bioRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const bioLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	bioLab.textContent = PST("cloudBioLabel");
	bioRow.appendChild(bioLab);
	const bioCb = document.createElement("input");
	bioCb.type = "checkbox";
	bioCb.checked = !!sc.cloudBio;
	bioCb.addEventListener("change", () => { PSUpdateScript(sc.id, { cloudBio: bioCb.checked }); PSUIRenderAll(); });
	bioRow.appendChild(bioCb);
	sec1.appendChild(bioRow);
	const bioHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
	bioHint.textContent = PST("cloudBioHint");
	sec1.appendChild(bioHint);
	const btnRow = PSEl("div", { display: "flex", gap: "8px", flexWrap: "wrap" });
	const expOneBtn = PSSmallBtn(PST("exportOneBtn"), () => PSUIExportScript(sc.id));
	const dupBtn = PSSmallBtn(PST("dupScript"), () => { const c = PSDuplicateScript(sc.id); if (c) PSUISelectScript(c.id); });
	const delBtn = PSSmallBtn(PST("delScript"), () => PSArm("delscript:" + sc.id, delBtn, PST("delScriptConfirm"), () => { PSDeleteScript(sc.id); PSUIRenderAll(); }), { bg: "#7a2c3a" });
	btnRow.appendChild(expOneBtn);
	btnRow.appendChild(dupBtn);
	btnRow.appendChild(delBtn);
	sec1.appendChild(btnRow);
	box.appendChild(sec1);
	box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "14px 10px", textAlign: "center" }, PSEsc(PST("editorHint"))));
}


 
function PSUITriggerSection(box, sc) {
	const sec1 = PSEl("div", { padding: "10px", borderRadius: "8px", background: PS_PANEL, marginBottom: "10px" });
	sec1.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "8px", color: PS_ACCENT }, PSEsc(PST("triggerLabel")) + " · " + PSEsc(PST("triggerSettings"))));
	if (sc.kind==="item" && PSSCAHasTrigger(sc)) PSUIItemBinding(sec1, sc);
	
	const legacyBox = PSEl("div", {});
	legacyBox.style.display = PSUI.canvasMode ? "none" : "block";
	sec1.appendChild(legacyBox);

	const kwInp = PSUIInput(sc.keyword, (v) => { PSUpdateScript(sc.id, { keyword: v }); PSUIRenderAll(); }, { placeholder: PST("keywordPh") });
	legacyBox.appendChild(PSUIEditorRow(PST("keyword"), kwInp));

	const matchSel = PSUISelect(sc.matchMode, [
		'<option value="contains">' + PSEsc(PST("matchContains")) + "</option>",
		'<option value="exact">' + PSEsc(PST("matchExact")) + "</option>",
	].join(""), (v) => { PSUpdateScript(sc.id, { matchMode: v }); PSUIRenderAll(); });
	legacyBox.appendChild(PSUIEditorRow(PST("matchMode"), matchSel));

	const whoSel = PSUISelect(sc.triggerWho, [
		'<option value="self">' + PSEsc(PST("whoSelf")) + "</option>",
		'<option value="anyone">' + PSEsc(PST("whoAnyone")) + "</option>",
		'<option value="others">' + PSEsc(PST("whoOthers")) + "</option>",
	].join(""), (v) => { PSUpdateScript(sc.id, { triggerWho: v }); PSUIRenderAll(); });
	legacyBox.appendChild(PSUIEditorRow(PST("triggerWho"), whoSel));

	const caseCb = document.createElement("input");
	caseCb.type = "checkbox";
	caseCb.checked = !!sc.caseSensitive;
	caseCb.addEventListener("change", () => { PSUpdateScript(sc.id, { caseSensitive: caseCb.checked }); PSUIRenderAll(); });
	const caseRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const caseLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	caseLab.textContent = PST("caseSensitive");
	caseRow.appendChild(caseLab);
	caseRow.appendChild(caseCb);
	legacyBox.appendChild(caseRow);

	const cdInp = PSUIInput(String(sc.cooldown), (v) => { PSUpdateScript(sc.id, { cooldown: v }); PSUIRenderAll(); }, { type: "number", min: "0", max: String(PS_MAX_DELAY), step: "1" });
	sec1.appendChild(PSUIEditorRow(PSIO("入口冷却（秒）","Entry cooldown (s)"),cdInp));
	const shareCd=document.createElement("input");
	shareCd.type="checkbox";shareCd.checked=!!sc.sharedCooldown;
	shareCd.onchange=()=>PSUpdateScript(sc.id,{sharedCooldown:shareCd.checked});
	sec1.appendChild(PSUIEditorRow(PSIO("各入口共享冷却","Share cooldown across entries"),shareCd));

	const retrySel = PSUISelect(sc.onRetrigger, [
		'<option value="ignore">' + PSEsc(PST("retryIgnore")) + "</option>",
		'<option value="restart">' + PSEsc(PST("retryRestart")) + "</option>",
		'<option value="queue">' + PSEsc(PST("retryQueue")) + "</option>",
	].join(""), (v) => { PSUpdateScript(sc.id, { onRetrigger: v }); PSUIRenderAll(); });
	legacyBox.appendChild(PSUIEditorRow(PST("onRetrigger"), retrySel));

	 
	const entries = PSEntriesOf(sc);
	const realEntries = Array.isArray(sc.entries) && sc.entries.length > 0;
	const compact=PSUI.canvasMode && entries.length>4;
	const current=PSUI.canvasMode ? PSGraphView(sc).entry || "" : null;
	const active=Math.max(0,entries.findIndex(en=>en.id===current));
	if (compact) {
		const row=PSEl("div",{display:"flex",alignItems:"center",gap:"5px",margin:"4px 0 8px"});
		const go=i=>{ if (entries[i]) PSGraphFocusEntry(sc,entries[i].id,false); };
		const arrow=(step,title)=>{
			const b=PSSmallBtn(step<0?"‹":"›",()=>go(active+step));
			b.title=title;
			b.disabled=!entries[active+step];
			PSStyle(b,{fontSize:"19px",padding:"3px 9px",opacity:b.disabled?"0.4":"1"});
			return b;
		};
		const picker=PSUISelect(entries[active].id,entries.map((en,i)=>'<option value="'+PSEsc(en.id)+'">'+
			PSEsc(String(i+1).padStart(2,"0")+" · "+(en.enabled===false?PSIO("[停用] ","[Off] "):"")+(en.name || PST("entryName",i+1)))+'</option>').join(""),
			id=>PSGraphFocusEntry(sc,id,false));
		picker.setAttribute("data-ps-entry-select","");
		picker.title=PSIO("切换入口","Switch entry");
		row.appendChild(arrow(-1,PSIO("上一个入口","Previous entry")));
		row.appendChild(picker);
		row.appendChild(arrow(1,PSIO("下一个入口","Next entry")));
		sec1.appendChild(row);
	}
	entries.forEach((en, idx) => {
		if (compact && idx!==active) return;
		const enBox = PSEl("div", { border: "1px solid " + PS_BORDER, borderRadius: "6px", padding: "8px", marginBottom: "8px", background: "#171d2e" });
		enBox.setAttribute("data-ps-entry-settings", en.id || "@default");
		if (current===en.id) enBox.style.borderColor="#448f84";
		const head = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		if (!compact) head.appendChild(PSEl("div", { flex: "1", minWidth:"0", overflowWrap:"anywhere", fontWeight: "600", fontSize: "13px", color: "#ffffff" }, PSEsc(en.name || PST("entryName", idx + 1))));
		if (realEntries) {
			head.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM, whiteSpace: "nowrap" }, PSIO("再次触发","Retrigger")));
			head.appendChild(PSUISelect(en.onRetrigger || "ignore", [
				'<option value="ignore">' + PSEsc(PST("retryIgnore")) + "</option>",
				'<option value="restart">' + PSEsc(PST("retryRestart")) + "</option>",
				'<option value="queue">' + PSEsc(PST("retryQueue")) + "</option>",
			].join(""), (v) => { PSEntryUpdate(sc, en.id, { onRetrigger: v }); PSUIRenderAll(); }));
			const del = PSEl("button", { padding: "2px 8px", fontSize: "12px", background: "#7a3d4a", color: "#ffffff", border: "0", borderRadius: "6px", cursor: "pointer" }, PSEsc(PST("entryDelete")));
			del.addEventListener("click", () => {
				PSUpdateScript(sc.id, {entries:sc.entries.filter(e=>e.id!==en.id)});
				if (PSUI.canvasMode && current===en.id) {
					const next=PSEntriesOf(sc);
					PSGraphFocusEntry(sc,next[Math.min(idx,next.length-1)].id,false);
				} else PSUIRenderAll();
			});
			head.appendChild(del);
		}
		enBox.appendChild(head);
		enBox.appendChild(PSUIEnableRow(sc,en,true));
		if (compact) {
			const start=sc.nodes.findIndex(n=>n.id===en.startNodeId);
			if (start<0) {
				enBox.appendChild(PSEl("div",{color:"#efbf87",fontSize:"12px",margin:"8px 0"},
					PSIO("未连线。将「开始」拖到节点上，或拖到空白处新建节点。","Unlinked. Drag Start to a node or to empty space to create one.")));
			} else {
				const first=sc.nodes[start];
				const jump=PSSmallBtn(PSIO("定位起点","Locate start")+"  #"+String(start+1).padStart(2,"0")+" · "+PSUITypeLabel(first.type),()=>{
					PSGraphView(sc).locate=true;
					PSUISelectNode(first.id);
				});
				jump.setAttribute("data-ps-entry-start",first.id);
				PSStyle(jump,{color:"#83e3d0",borderColor:"#355956",background:"#1d3439",margin:"3px 0 9px"});
				enBox.appendChild(jump);
			}
		}
		const list = Array.isArray(en.triggers) ? en.triggers : [];
		if (!list.length) enBox.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px" }, PSEsc(PST("triggersEmpty"))));
		list.forEach((t, i) => {
			const row = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" });
			const summary = PSEl("div", { flex:"1", minWidth:"0", overflowWrap:"anywhere", fontSize:"13px", lineHeight:"1.4" }, PSEsc(PSTriggerLabel(t)));
			if (t.type==="sca_event") { summary.className="ps-sca-trigger"; summary.title=t.uuid; }
			row.appendChild(summary);
			const edit2 = PSEl("button", { padding: "2px 8px", fontSize: "12px", background: "#3a4a6a", color: "#ffffff", border: "0", borderRadius: "4px", cursor: "pointer" }, PSEsc(PST("trigEdit")));
			edit2.addEventListener("click", () => PSUITriggerDialog(sc, en.id, i));
			row.appendChild(edit2);
			const del2 = PSEl("button", { padding: "2px 8px", fontSize: "12px", background: "#7a3d4a", color: "#ffffff", border: "0", borderRadius: "6px", cursor: "pointer" }, PSEsc(PST("triggerDelete")));
			del2.addEventListener("click", () => { const l2 = list.slice(); l2.splice(i, 1); PSEntrySetTriggers(sc, en.id, l2); PSUIRenderAll(); });
			row.appendChild(del2);
			enBox.appendChild(row);
		});
		const addT = PSEl("button", { padding: "4px 8px", fontSize: "12px", background: "#3a4a6a", color: "#ffffff", border: "1px solid " + PS_BORDER, borderRadius: "6px", cursor: "pointer" }, PSEsc(PST("triggerAdd")));
		addT.addEventListener("click", () => PSUITriggerDialog(sc, en.id));
		enBox.appendChild(addT);
		sec1.appendChild(enBox);
	});
	const addEntryBtn = PSEl("button", { padding: "6px 10px", fontSize: "12px", fontWeight: "600", background: "#4a6a3a", color: "#ffffff", border: "1px solid " + PS_BORDER, borderRadius: "6px", cursor: "pointer", marginBottom: "8px" }, PSEsc(PST("entryAdd")));
	addEntryBtn.setAttribute("data-ps-entry-add","");
	addEntryBtn.disabled = entries.length >= PS_MAX_ENTRIES;
	if (addEntryBtn.disabled) {
		addEntryBtn.textContent = PST("toastMaxEntries", PS_MAX_ENTRIES);
		PSStyle(addEntryBtn, {background:"#384153",cursor:"default"});
	}
	addEntryBtn.addEventListener("click", () => {
		const en = PSEntryAdd(sc);
		if (en && PSUI.canvasMode) PSGraphFocusEntry(sc,en.id);
		else PSUIRenderAll();
	});
	sec1.appendChild(addEntryBtn);

	
	const targetHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, margin: "6px 0 8px", lineHeight: "1.5" });
	targetHint.textContent = PST("triggerTargetHint");
	if (!PSUI.canvasMode || entries.some((en,i)=>(!compact || active===i) && en.triggers?.some(t=>t.type==="keyword"))) sec1.appendChild(targetHint);

	 
	const actSec = PSEl("div", {
		padding: "8px", borderRadius: "6px", background: "#1a2134",
		border: "1px solid " + PS_BORDER, marginBottom: "8px",
	});
	const actHead = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" });
	actHead.appendChild(PSEl("span", { fontSize: "14px", color: PS_ACCENT, fontWeight: "700" }, "▶"));
	const actTitle = PSEl("span", { fontWeight: "700", fontSize: "13px", flex: "1" });
	actTitle.textContent = PST("actTrigger");
	actHead.appendChild(actTitle);
	const actCb = document.createElement("input");
	actCb.type = "checkbox";
	actCb.checked = !!sc.actionEnabled;
	actCb.addEventListener("change", () => { PSUpdateScript(sc.id, { actionEnabled: actCb.checked }); PSUIRenderAll(); });
	actHead.appendChild(actCb);
	actSec.appendChild(actHead);
	const actHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px" });
	actHint.textContent = PST("actHint");
	actSec.appendChild(actHint);
	const actNameInp = PSUIInput(sc.actionName, (v) => { PSUpdateScript(sc.id, { actionName: v }); PSUIRenderAll(); }, { placeholder: PST("actNamePh") });
	actSec.appendChild(PSUIEditorRow(PST("actName"), actNameInp));
	const actGroupRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const actGroupLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	actGroupLab.textContent = PST("actGroup");
	actGroupRow.appendChild(actGroupLab);
	const pickBtn = PSSmallBtn("▶ " + PST("actPick"), PSUIActWinOpen);
	pickBtn.style.flex = "1";
	actGroupRow.appendChild(pickBtn);
	actGroupRow.appendChild(PSEl("span", {
		padding: "6px 10px", borderRadius: "6px", background: "#10141f",
		border: "1px solid " + PS_BORDER, fontSize: "13px", color: PS_ACCENT,
	}, PSEsc(PSActGroupLabel(sc.actionGroup || "any"))));
	actSec.appendChild(actGroupRow);
	const actTargetSel = PSUISelect(sc.actionTarget || "others", [
		'<option value="self">' + PSEsc(PST("actTargetSelf")) + "</option>",
		'<option value="others">' + PSEsc(PST("actTargetOthers")) + "</option>",
	].join(""), (v) => { PSUpdateScript(sc.id, { actionTarget: v }); PSUIRenderAll(); });
	actSec.appendChild(PSUIEditorRow(PST("actTarget"), actTargetSel));
	if (PSUI.canvasMode) actSec.style.display = "none";
	sec1.appendChild(actSec);

	 
	const otherSec = PSEl("div", {
		padding: "8px", borderRadius: "6px", background: "#1a2134",
		border: "1px solid " + PS_BORDER, marginBottom: "8px",
	});
	const otherHead = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" });
	const otherTitle = PSEl("span", { fontWeight: "700", fontSize: "13px", flex: "1" });
	otherTitle.textContent = PST("otherTrigger");
	otherHead.appendChild(otherTitle);
	otherSec.appendChild(otherHead);
	const otherHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px" });
	otherHint.textContent = PST("otherHint");
	otherSec.appendChild(otherHint);
	const roomRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const roomLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	roomLab.textContent = PST("roomTrigger");
	roomRow.appendChild(roomLab);
	const roomCb = document.createElement("input");
	roomCb.type = "checkbox";
	roomCb.checked = !!sc.roomTrigger;
	roomCb.addEventListener("change", () => { PSUpdateScript(sc.id, { roomTrigger: roomCb.checked }); PSUIRenderAll(); });
	roomRow.appendChild(roomCb);
	otherSec.appendChild(roomRow);
	
	if (sc.roomTrigger) {
		const rcRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", paddingLeft: "18px" });
		const rcLab = PSEl("label", { width: "92px", minWidth: "92px", fontSize: "12px", color: PS_TEXT_DIM });
		rcLab.textContent = PST("roomTriggerOnReconnect");
		rcRow.appendChild(rcLab);
		const rcCb = document.createElement("input");
		rcCb.type = "checkbox";
		rcCb.checked = sc.roomTriggerOnReconnect !== false;
		rcCb.addEventListener("change", () => { PSUpdateScript(sc.id, { roomTriggerOnReconnect: rcCb.checked }); PSUIRenderAll(); });
		rcRow.appendChild(rcCb);
		otherSec.appendChild(rcRow);
	}
	const plRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const plLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	plLab.textContent = PST("playerTrigger");
	plRow.appendChild(plLab);
	const plCb = document.createElement("input");
	plCb.type = "checkbox";
	plCb.checked = !!sc.playerTrigger;
	plCb.addEventListener("change", () => { PSUpdateScript(sc.id, { playerTrigger: plCb.checked }); PSUIRenderAll(); });
	plRow.appendChild(plCb);
	otherSec.appendChild(plRow);
	const plIdInp = PSUIInput((Array.isArray(sc.playerTargets) ? sc.playerTargets : []).join("、"), (v) => {
		const nums = String(v || "").split(/[、,，\s]+/).map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50);
		PSUpdateScript(sc.id, { playerTargets: nums });
		PSUIRenderAll();
	}, { type: "text", placeholder: "12345、67890" });
	otherSec.appendChild(PSUIEditorRow(PST("playerTargetId"), plIdInp));

	
	const ttRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const ttLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	ttLab.textContent = PST("timeTrigger");
	ttRow.appendChild(ttLab);
	const ttCb = document.createElement("input");
	ttCb.type = "checkbox";
	ttCb.checked = !!sc.timeTrigger;
	ttCb.addEventListener("change", () => { PSUpdateScript(sc.id, { timeTrigger: ttCb.checked }); PSUIRenderAll(); });
	ttRow.appendChild(ttCb);
	otherSec.appendChild(ttRow);
	if (sc.timeTrigger) {
		const tsec = PSEl("div", { padding: "6px 8px", borderRadius: "6px", background: "#141a2c", marginBottom: "8px" });
		const tHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px" });
		tHint.textContent = PST("timeTriggerHint");
		tsec.appendChild(tHint);
		const tRules = Array.isArray(sc.timeRules) ? sc.timeRules.slice() : [];
		const commitT = (next) => { PSUpdateScript(sc.id, { timeRules: next }); PSUIRenderAll(); };
		const setTField = (rid, key, val) => commitT(tRules.map((r) => (r.id === rid ? Object.assign({}, r, { [key]: val }) : r)));
		const delTRule = (rid) => commitT(tRules.filter((r) => r.id !== rid));
		tRules.forEach((r) => {
			const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
			const fromInp = PSUIInput(r.from || "06:00", (v) => setTField(r.id, "from", v), { type: "text", placeholder: "06:00" });
			fromInp.title = PST("timeRuleFrom");
			fromInp.style.flex = "0 1 70px";
			row.appendChild(fromInp);
			row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, "~"));
			const toInp = PSUIInput(r.to || "11:00", (v) => setTField(r.id, "to", v), { type: "text", placeholder: "11:00" });
			toInp.title = PST("timeRuleTo");
			toInp.style.flex = "0 1 70px";
			row.appendChild(toInp);
			const tzInp = PSUIInput(r.tz || "", (v) => setTField(r.id, "tz", v), { placeholder: "UTC+8 / local" });
			tzInp.title = PST("timeRuleTz");
			tzInp.style.minWidth = "86px";
			tzInp.style.flex = "1 1 120px";
			row.appendChild(tzInp);
			const delBtn = PSSmallBtn("✕", () => delTRule(r.id), { bg: "#5a2c3a" });
			delBtn.title = PST("delScript");
			row.appendChild(delBtn);
			tsec.appendChild(row);
		});
		const addT = PSSmallBtn(PST("timeRuleAdd"), () => commitT(tRules.concat([{ id: PSUid("tt"), from: "06:00", to: "11:00", tz: "UTC+8" }])));
		tsec.appendChild(addT);
		otherSec.appendChild(tsec);
	}

	
	const orgHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px" });
	orgHint.textContent = PST(sc.kind==="item" || sc.pkgId?"itemOrgasmHint":"orgasmHint");
	otherSec.appendChild(orgHint);
	const orgRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const orgLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	orgLab.textContent = PST("orgasmTrigger");
	orgRow.appendChild(orgLab);
	const orgCb = document.createElement("input");
	orgCb.type = "checkbox";
	orgCb.checked = !!sc.orgasmTrigger;
	orgCb.addEventListener("change", () => { PSUpdateScript(sc.id, { orgasmTrigger: orgCb.checked }); PSUIRenderAll(); });
	orgRow.appendChild(orgCb);
	otherSec.appendChild(orgRow);
	const orgDenyRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const orgDenyLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	orgDenyLab.textContent = PST("orgasmDenyTrigger");
	orgDenyRow.appendChild(orgDenyLab);
	const orgDenyCb = document.createElement("input");
	orgDenyCb.type = "checkbox";
	orgDenyCb.checked = !!sc.orgasmDenyTrigger;
	orgDenyCb.addEventListener("change", () => { PSUpdateScript(sc.id, { orgasmDenyTrigger: orgDenyCb.checked }); PSUIRenderAll(); });
	orgDenyRow.appendChild(orgDenyCb);
	otherSec.appendChild(orgDenyRow);

	
	const interRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const interLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	interLab.textContent = PST("interactTrigger");
	interRow.appendChild(interLab);
	const interCb = document.createElement("input");
	interCb.type = "checkbox";
	interCb.checked = !!sc.interactTrigger;
	interCb.addEventListener("change", () => { PSUpdateScript(sc.id, { interactTrigger: interCb.checked }); PSUIRenderAll(); });
	interRow.appendChild(interCb);
	otherSec.appendChild(interRow);
	if (sc.interactTrigger) {
		const interHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "6px", paddingLeft: "18px" });
		interHint.textContent = PST("interactHint");
		otherSec.appendChild(interHint);
		const interPickRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", paddingLeft: "18px" });
		const interPickBtn = PSSmallBtn("▶ " + PST("interactPick"), PSInteractWinOpen);
		interPickBtn.style.flex = "1";
		interPickRow.appendChild(interPickBtn);
		interPickRow.appendChild(PSEl("span", {
			padding: "6px 10px", borderRadius: "6px", background: "#10141f",
			border: "1px solid " + PS_BORDER, fontSize: "13px", color: "#9fd8a0",
		}, PSEsc(PST("interactGroupsN", PSInteractGroups(sc).length, (Array.isArray(sc.interactActions) ? sc.interactActions.length : 0)))));
		otherSec.appendChild(interPickRow);
	}

	if (PSUI.canvasMode) otherSec.style.display = "none";
	sec1.appendChild(otherSec);
	box.appendChild(sec1);
}

 
function PSUINodeEditor(box, sc, node) {
	const sec2 = PSEl("div", { padding: "10px", borderRadius: "8px", background: PS_PANEL });
	sec2.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "8px", color: PS_ACCENT }, PSEsc(PST("nodeEdit"))));

	 
	const typeRow = PSEl("div", { display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" });
	
	const typeList = (sc.kind === "item") ? PSTypeNames.filter((t) => t !== "chat" && t !== "leave") : PSTypeNames;
	typeList.forEach((t) => {
		const active = node.type === t;
		const b = PSEl("button", {
			padding: "8px 10px", fontSize: "13px", fontWeight: "600", fontFamily: "sans-serif",
			background: active ? PSUINodeColor(t) : "#2c3350",
			color: active ? "#10141f" : "#ffffff",
			border: "1px solid " + (active ? "#ffffff" : PS_BORDER),
			borderRadius: "8px", cursor: "pointer",
		}, PSEsc(PSUITypeLabel(t)));
		b.addEventListener("click", () => {
			if (t === "judge" && node.type !== "judge") {
				
				if (sc.nodes.length + 2 > PS_MAX_NODES) return PSToast(PST("toastMaxNodes", PS_MAX_NODES));
				PSUIHistoryPush(sc);
				const h = PSHistories.get(sc);
				h.batch = true;
				try {
					const idx = sc.nodes.indexOf(node);
					const yesN = PSAddNode(sc.id, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeYesPh"), delay: 0, enabled: true }, idx + 1);
					const noN = PSAddNode(sc.id, { type: sc.kind==="item"?"narr":"chat", text: PST("judgeNoPh"), delay: 0, enabled: true }, idx + 2);
					PSUpdateNode(sc.id, node.id, { type: "judge", text: PST("judgeDefaultLine"), showResult: false, yesId: yesN.id, noId: noN.id, nextId: null, stop: false });
				} finally { h.batch=false; h.key=null; }
				PSGraphView(sc).fit=true;
			} else {
				PSUpdateNode(sc.id, node.id, { type: t });
			}
			PSUIRenderAll();
		});
		typeRow.appendChild(b);
	});
	sec2.appendChild(typeRow);

	if (node.type === "call") {
		const callSec = PSEl("div", { display: "flex", flexDirection: "column", gap: "6px", marginBottom: "10px", padding: "8px", border: "1px solid " + PS_BORDER, borderRadius: "8px" });
		const others = (PSStore.state.scripts || []).filter((s) => s.id !== sc.id);
		const manual = "__name__";
		const callWarning=PSEl("div",{fontSize:"12px",color:"#ffc38b",lineHeight:"1.6"});
		callWarning.id="ps-call-warning";
		function checkEntry(id,name) {
			const named=others.filter(x=>x.name===String(name || "").trim());
			const target=PSFindScript(id) || (named.length===1?named[0]:null);
			const entries=target?PSEntriesOf(target):[];
			const warn=entries.length>1 && !entries.some(e=>e.triggers?.some(t=>t.type==="script")) && (sc.graphVersion===1 || target?.graphVersion===1);
			callWarning.style.display=warn?"block":"none";
			callWarning.textContent=warn?PSIO("目标剧本有多个入口，请在要执行的入口添加「被其他剧本调用」触发条件。","Add a ‘Called by script’ trigger to the intended entry of the multi-entry script."):"";
		}
		const opts = ['<option value="">' + PSEsc(PST("callPickNone")) + "</option>"].concat(others.map((s) => '<option value="' + PSEsc(s.id) + '"' + (s.id === node.callScriptId ? " selected" : "") + ">" + PSEsc(s.name) + "</option>"));
		opts.push('<option value="' + manual + '"' + (!node.callScriptId && node.callScriptName ? " selected" : "") + ">" + PSEsc(PST("callByScriptName")) + "</option>");
		callSec.appendChild(PSUIEditorRow(PST("callScriptLabel"), PSUISelect(node.callScriptId || (node.callScriptName ? manual : ""), opts.join(""), (v) => {
			if (v === manual) PSUpdateNode(sc.id, node.id, { callScriptId: null });
			else PSUpdateNode(sc.id, node.id, { callScriptId: v || null, callScriptName: "" });
			PSUIRenderAll();
		})));
		if (!node.callScriptId || !PSFindScript(node.callScriptId)) {
			callSec.appendChild(PSUIEditorRow(PST("callNameLabel"), PSUIInput(node.callScriptName || "", (v) => { PSUpdateNode(sc.id, node.id, { callScriptName: v });checkEntry(null,v); }, { type: "text", placeholder: PST("callNamePlaceholder") })));
		}
		callSec.appendChild(callWarning);
		checkEntry(node.callScriptId,node.callScriptName);
		const callKey=PSHandshakeInput(node.handshake,v=>{
			PSUpdateNode(sc.id,node.id,{handshake:v});
			PSUIRenderAll();
		});
		callKey.id="ps-call-handshake";
		callSec.appendChild(PSUIEditorRow(PST("handshakeLabel"),callKey));
		callSec.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.5"},PSIO("先找剧本 ID，找不到再按名称查找。握手参数要与目标入口一致。","Look up by ID, then by name. Match the target entry’s handshake number.")));
		callSec.appendChild(PSUIEditorRow(PST("callModeLabel"), PSUISelect(node.callMode || "parallel", [
			'<option value="parallel">' + PSEsc(PST("callModeParallel")) + "</option>",
			'<option value="wait">' + PSEsc(PST("callModeWait")) + "</option>",
			'<option value="tail">' + PSEsc(PST("callModeTail")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { callMode: v }); PSUIRenderAll(); })));
		callSec.appendChild(PSUIEditorRow(PST("callEnvLabel"), PSUISelect(node.callEnv || "self", [
			'<option value="self">' + PSEsc(PST("callEnvSelf")) + "</option>",
			'<option value="caller">' + PSEsc(PST("callEnvCaller")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { callEnv: v }); PSUIRenderAll(); })));
		callSec.appendChild(PSUIEditorRow(PST("callArgsLabel"), PSUIInput(node.callArgs || "", (v) => { PSUpdateNode(sc.id, node.id, { callArgs: v }); })));
		if (node.callMode === "wait" && node.callScriptId) {
			const exits = PSCallExitsOf(node.callScriptId,node.handshake);
			const cur = Array.isArray(node.callBranches) ? node.callBranches : [];
			const nodeOpts = ['<option value="">' + PSEsc(PST("callBranchEnd")) + "</option>"].concat(sc.nodes.filter((n) => n.id !== node.id).map((n, i) => '<option value="' + PSEsc(n.id) + '">' + PSEsc("#" + (i + 1) + " " + String(n.text || "").slice(0, 16)) + "</option>")).join("");
			if (!exits.length) {
				callSec.appendChild(PSEl("div", { fontSize: "12px", color: "#f08080" }, PSEsc(PST("callNoExit"))));
			} else {
				for (const ex of exits) {
					const hit = cur.find((b) => b && b.exitId === ex.id);
					const label = PST("callExitLabel", String(ex.text || "…"));
					callSec.appendChild(PSUIEditorRow(label, PSUISelect((hit && hit.nextId) || "", nodeOpts, (v) => {
						const list = cur.filter((b) => b && b.exitId !== ex.id);
						list.push({ exitId: ex.id, nextId: v || null });
						PSUpdateNode(sc.id, node.id, { callBranches: list });
						PSUIRenderAll();
					})));
				}
			}
		}
		sec2.appendChild(callSec);
	}

	if (node.type === "var") {
		const varSec = PSEl("div", { display: "flex", flexDirection: "column", gap: "6px", marginBottom: "10px", padding: "8px", border: "1px solid " + PS_BORDER, borderRadius: "8px" });
		const opSel = PSUISelect(node.varOp || "set", [
			'<option value="set">' + PSEsc(PST("varOpSet")) + "</option>",
			'<option value="add">' + PSEsc(PST("varOpAdd")) + "</option>",
			'<option value="sub">' + PSEsc(PST("varOpSub")) + "</option>",
			'<option value="random">' + PSEsc(PST("varOpRandom")) + "</option>",
			'<option value="calc">' + PSEsc(PST("varOpCalc")) + "</option>",
			'<option value="lastlottery">' + PSEsc(PST("varOpLastLottery")) + "</option>",
			'<option value="resetlottery">' + PSEsc(PST("varOpResetLottery")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { varOp: v }); PSUIRenderAll(); });
		varSec.appendChild(PSUIEditorRow(PST("varOpLabel"), opSel));
		if (node.varOp === "resetlottery" || node.varOp === "lastlottery") {
			const targets = sc.nodes.filter((n) => n.type === "judge" && n.judgeType === "lottery" && n.id !== node.id);
			const tOpts = ['<option value="">' + PSIO("选择奖池…","Select a lottery pool…") + "</option>"].concat(targets.map((n, i) => '<option value="' + PSEsc(n.id) + '"' + (n.id === node.varTargetNode ? " selected" : "") + ">" + PSEsc("#" + (sc.nodes.indexOf(n) + 1) + " " + String(n.text || "").slice(0, 14)) + "</option>")).join("");
			const poolSelect=PSUISelect(node.varTargetNode || "", tOpts, (v) => { PSUpdateNode(sc.id, node.id, { varTargetNode: v || null }); PSUIRenderAll(); });
			poolSelect.id="ps-data-lottery";
			varSec.appendChild(PSUIEditorRow(node.varOp==="lastlottery"?PSIO("抽奖节点","Lottery node"):PST("varTargetLabel"),poolSelect));
			if (node.varOp==="lastlottery") {
				const hint=PSIO("0 未抽取或空池","0 No draw or empty pool")+" · "+PS_LOTTERY_COLORS.map((c,i)=>(i+1)+" "+PSLotteryColorLabel(c)).join(" · ");
				varSec.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM},PSEsc(hint)));
			}
		}
		if (node.varOp!=="resetlottery") {
			varSec.appendChild(PSUIEditorRow(PST("varScopeLabel"), PSUISelect(node.varScope || "script", [
				'<option value="run">' + PSEsc(PST("varScopeRun")) + "</option>",
				'<option value="script">' + PSEsc(PST("varScopeScript")) + "</option>",
				'<option value="folder">' + PSEsc(PST("varScopeFolder")) + "</option>",
				'<option value="global">' + PSEsc(PST("varScopeGlobal")) + "</option>",
			].join(""), (v) => { PSUpdateNode(sc.id, node.id, { varScope: v }); PSUIRenderAll(); })));
			PSUIDataFields(varSec,sc,node);
		}
		sec2.appendChild(varSec);
	}
	const delayMin = PSNodeDelayMin(node);
	const delayInp = PSUIInput(String(Math.max(delayMin, Number(node.delay) || 0)), (v) => {
		const d = Math.max(delayMin, Number(v) || 0);
		PSUpdateNode(sc.id, node.id, { delay: d });
		PSUIRenderAll();
	}, { type: "number", min: String(delayMin), max: String(PS_MAX_DELAY), step: "0.05" });
	sec2.appendChild(PSUIEditorRow(PST("nodeDelay"), delayInp));

	const isLeave = node.type === "leave";
	const isOutfit = node.type === "outfit";
	const isJudge = node.type === "judge";
	if (isLeave) {
		
		const leaveHint = PSEl("div", {
			padding: "10px", borderRadius: "6px", background: "#2a1a1e",
			border: "1px solid #f08080", color: "#f3c3c3", fontSize: "13px", marginBottom: "8px",
		});
		leaveHint.textContent = PST("leaveHint");
		sec2.appendChild(leaveHint);
		
		const forceRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
		const forceLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
		forceLab.textContent = PST("forceLeave");
		forceRow.appendChild(forceLab);
		const forceCb = document.createElement("input");
		forceCb.type = "checkbox";
		forceCb.checked = !!node.force;
		forceCb.addEventListener("change", () => { PSUpdateNode(sc.id, node.id, { force: forceCb.checked }); PSUIRenderAll(); });
		forceRow.appendChild(forceCb);
		sec2.appendChild(forceRow);
		const forceHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		forceHint.textContent = PST("forceLeaveHint");
		sec2.appendChild(forceHint);
		PSUI.textareaEl = null;
	} else if (isOutfit) {
		const operation=PSOutfitMode(sc,node.outfitSafety);
		const mode=PSUISelect(node.outfitOnly?"item":"code",
			'<option value="code">'+PSIO("衣服与道具模式","Clothing and items")+'</option><option value="item">'+PSIO("仅道具模式","Item only")+'</option>',
			v=>{PSUpdateNode(sc.id,node.id,{outfitOnly:v==="item",...(v==="item" && operation==="clothes"?{outfitSafety:"items"}:{})});PSUIRenderAll();});
		mode.id="ps-outfit-mode";
		sec2.appendChild(PSUIEditorRow(PSIO("变更模式","Mode"),mode));
		const outfitTargetSel = PSUISelect(node.outfitTarget === "self" ? "self" : "target", [
			'<option value="target">' + PSEsc(PST("outfitTargetTarget")) + "</option>",
			'<option value="self">' + PSEsc(PST("outfitTargetSelf")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { outfitTarget: v }); PSUIRenderAll(); });
		sec2.appendChild(PSUIEditorRow(PST("outfitTargetLabel"), outfitTargetSel));
		if (operation!=="normal") {
			const options=[["clothes","Clothes"],["items","Items"],["ask","Ask"],["temp","Temp"]];
			const safetySel=PSUISelect(operation,options.map(([id,label])=>
				'<option value="'+id+'">'+PSEsc(PST("outfitSafety"+label))+'</option>').join(""),v=>{
				PSUpdateNode(sc.id,node.id,{outfitSafety:v,...(v==="clothes"?{outfitOnly:false}:{})});
				PSUIRenderAll();
			});
			safetySel.id="ps-outfit-operation";
			sec2.appendChild(PSUIEditorRow(PST("outfitSafetyLabel"),safetySel));
			const help={
				clothes:PSIO("只应用代码中的服装，保留道具。","Apply clothing and leave items unchanged."),
				items:PSIO("只应用道具，保留现有服装。","Apply items and leave clothing unchanged."),
				ask:PSIO("穿戴者同意后才应用。整套代码可同时更换服装与道具。","Requires wearer approval for clothing and items."),
				temp:PSIO("临时更换服装与道具。移除绑定物品时还原。","Restore clothing and items when the bound item is removed.")
			};
			const tip=operation==="temp" && sc.itemNoItem?PSIO(" 无道具剧本没有可供还原的绑定物品，执行时跳过。"," Requires a bound item."):
				["ask","temp"].includes(operation) && node.outfitTarget!=="self"?
				PSIO(" 仅能对运行剧本的穿戴者生效，目标为他人会跳过。"," Only available for the local wearer."):"";
			sec2.appendChild(PSEl("div",{fontSize:"12px",lineHeight:"1.6",color:PS_TEXT_DIM,marginBottom:"8px"},PSEsc(help[operation]+tip)));
		}
		const addItemsMode=()=>{
			const select=PSUISelect(node.outfitItemsMode==="override"?"override":"add",[
				'<option value="add">'+PSEsc(PST("outfitItemsModeAdd"))+'</option>',
				'<option value="override">'+PSEsc(PST(node.outfitOnly?"outfitSelectedOverride":"outfitItemsModeOverride"))+'</option>'
			].join(""),v=>{PSUpdateNode(sc.id,node.id,{outfitItemsMode:v});PSUIRenderAll();});
			select.id="ps-outfit-items-mode";
			PSStyle(select,{flex:"1",minWidth:"0"});
			sec2.appendChild(PSUIEditorRow(PST("outfitItemsModeLabel"),select));
		};
		if (node.outfitOnly) {
			addItemsMode();
			PSUI.textareaEl=null;
			const refs=PSWearRefs(node);
			const pick=PSSmallBtn(PSWearLabel(node),()=>PSPickerOpen({
				mode:"wear",target:node.outfitTarget,group:refs[0]?.group,refs,
				save:outfitPicks=>{PSUpdateNode(sc.id,node.id,{outfitPicks});PSUIRenderAll();}
			}));
			pick.id="ps-outfit-item";
			PSStyle(pick,{flex:"1",minWidth:"0",whiteSpace:"normal",overflowWrap:"anywhere",padding:"10px"});
			sec2.appendChild(PSUIEditorRow(PSIO("部位与道具","Slot and item"),pick));
			const hint=(node.outfitItemsMode==="override"
				? PSIO("逐格穿戴，选中部位有道具时替换，空位直接穿上。未选中的部位保持不变。","Fill or replace selected slots only. Other slots stay unchanged.")
				: PSIO("只穿到选中的空位。已有道具的部位会跳过，继续处理下一件。","Only fill selected empty slots. Occupied slots are skipped."))
				+PSIO(" 可跨部位多选，每格一件。已穿同款或缺少指定 Craft 时跳过。"," Select one item per slot. Matching items and missing crafts are skipped.");
			sec2.appendChild(PSEl("div",{fontSize:"12px",lineHeight:"1.6",color:PS_TEXT_DIM,padding:"6px 0"},PSEsc(hint)));
		} else {
			
			const outfitHint = PSEl("div", {
				padding: "10px", borderRadius: "6px", background: "#1e2a1e",
				border: "1px solid #9fd8a0", color: "#cfeccf", fontSize: "13px", marginBottom: "8px",
			});
			outfitHint.textContent = PST("outfitHint");
			const capture=PSSmallBtn(PSIO("从房间玩家读取","Read from room"),()=>PSRoomOutfitOpen(sc.id,node.id),{bg:"#18534f"});
			capture.id="ps-outfit-room";
			capture.style.marginBottom="8px";
			sec2.appendChild(capture);
			sec2.appendChild(outfitHint);
			const ta = document.createElement("textarea");
			ta.rows = 5;
			ta.value = node.text;
			PSStyle(ta, {
				width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: "12px", borderRadius: "6px",
				background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER,
				fontFamily: "monospace", resize: "vertical", marginBottom: "8px", wordBreak: "break-all",
			});
			const applyInput = () => {
				PSUpdateNode(sc.id, node.id, { text: ta.value });
				const card = PSUI.flowCards.find((c) => c.id === node.id);
				if (card && card.previewEl) card.previewEl.textContent = PST("outfitPreview") + "：" + PSUINodePreview(ta.value);
			};
			ta.addEventListener("input", applyInput);
			sec2.appendChild(ta);
			PSUI.textareaEl = ta;
			
			const flags=PSOutfitScope(node,operation);
			if (operation==="normal") {
				const scopeRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "8px" });
				const scopeLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
				scopeLab.textContent = PST("outfitModeLabel");
				scopeRow.appendChild(scopeLab);
				const mkFlag = (key, labelKey, val) => {
					const box = PSEl("div", { display: "flex", alignItems: "center", gap: "4px" });
					const cb = document.createElement("input");
					cb.type = "checkbox";
					cb.checked = !!val;
					cb.addEventListener("change", () => { PSUpdateNode(sc.id, node.id, { [key]: cb.checked }); PSUIRenderAll(); });
					box.appendChild(cb);
					const lab = PSEl("span", { fontSize: "13px", color: PS_TEXT });
					lab.textContent = PST(labelKey);
					box.appendChild(lab);
					return box;
				};
				scopeRow.appendChild(mkFlag("outfitBody", "outfitBodyLabel", flags.outfitBody));
				scopeRow.appendChild(mkFlag("outfitClothes", "outfitClothesLabel", flags.outfitClothes));
				scopeRow.appendChild(mkFlag("outfitItems", "outfitItemsLabel", flags.outfitItems));
				scopeRow.appendChild(mkFlag("outfitCos", "outfitCosLabel", flags.outfitCos));
				sec2.appendChild(scopeRow);
			}
			if (flags.outfitItems) {
				
				const locksRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
				const locksLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
				locksLab.textContent = PST("outfitLocksLabel");
				locksRow.appendChild(locksLab);
				const locksCb = document.createElement("input");
				locksCb.type = "checkbox";
				locksCb.checked = !!node.outfitLocks;
				locksCb.addEventListener("change", () => { PSUpdateNode(sc.id, node.id, { outfitLocks: locksCb.checked }); PSUIRenderAll(); });
				locksRow.appendChild(locksCb);
				sec2.appendChild(locksRow);
				const locksHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
				locksHint.textContent = PST("outfitLocksHint");
				sec2.appendChild(locksHint);
			}
			
			if (flags.outfitItems) {
				addItemsMode();
				const pickRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
				const pickLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
				pickLab.textContent = PST("outfitPickLabel");
				pickRow.appendChild(pickLab);
				const pickBtn = PSSmallBtn(PST("outfitPickBtn"), PSUIOutfitWinOpen);
				pickBtn.style.flex = "1";
				pickRow.appendChild(pickBtn);
				const chipText = Array.isArray(node.outfitGroups) ? PST("outfitGroupsN", node.outfitGroups.length, 0) : PST("outfitGroupsAll");
				pickRow.appendChild(PSEl("span", {
					padding: "6px 10px", borderRadius: "6px", background: "#10141f",
					border: "1px solid " + PS_BORDER, fontSize: "13px", color: "#9fd8a0",
				}, PSEsc(chipText)));
				sec2.appendChild(pickRow);
			}
		}
	} else if (isJudge) {
		PSUIJudgeEditor(sec2, sc, node);
	} else if (node.type === "call" || node.type === "var") {
		
		PSUI.textareaEl = null;
	} else {
		const ta = document.createElement("textarea");
		ta.rows = 4;
		ta.value = node.text;
		PSStyle(ta, {
			width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: "13px", borderRadius: "6px",
			background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER,
			fontFamily: "sans-serif", resize: "vertical", marginBottom: "8px",
		});
		const hadTime = String(node.text || "").indexOf(PS_TIME_TOKEN) >= 0;
		const applyInput = () => {
			PSUpdateNode(sc.id, node.id, { text: ta.value });
			
			if ((String(ta.value || "").indexOf(PS_TIME_TOKEN) >= 0) !== hadTime) { PSUIRenderAll(); return; }
			
			const card = PSUI.flowCards.find((c) => c.id === node.id);
			if (card && card.previewEl) card.previewEl.textContent = PSUINodePreview(ta.value);
		};
		ta.addEventListener("input", applyInput);
		sec2.appendChild(ta);
		PSUI.textareaEl = ta;

		ta.maxLength=PSNodeTextCap(node.type);
		PSPersonTokenButtons(sec2, ta, applyInput, sc);
		const tagRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" });
		const insertToken = (token) => {
			const pos = (typeof ta.selectionStart === "number") ? ta.selectionStart : ta.value.length;
			const end = (typeof ta.selectionEnd === "number") ? ta.selectionEnd : pos;
			ta.value = ta.value.slice(0, pos) + token + ta.value.slice(end);
			applyInput();
			try { ta.focus(); } catch (e) {   }
		};
		const tagBtn3 = PSSmallBtn(PST("insertTime"), () => { insertToken(PS_TIME_TOKEN); PSUIRenderAll(); });
		tagBtn3.title = PS_TIME_TOKEN;
		tagRow.appendChild(tagBtn3);
		const varBtn = PSSmallBtn(PST("insertVar"), () => {
			const list = PSUIVarNames(sc);
			insertToken("{var." + (list[0] || "count") + "}");
			PSUIRenderAll();
		});
		tagRow.appendChild(varBtn);
		sec2.appendChild(tagRow);

		
		if (String(node.text || "").indexOf(PS_TIME_TOKEN) >= 0) {
			PSUITimeRuleSection(sec2, sc, node);
		}
		if (/\{var\.[^}]*\}/.test(String(node.text || ""))) {
			PSUIVarPlaceholderSection(sec2, sc, node);
		}

	}

	sec2.appendChild(PSUIEnableRow(sc,node,false));
	if (node.enabled===false && node.type==="judge") {
		sec2.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,marginBottom:"8px"},PSEsc(PST("skipJudgeHint"))));
	}

	const nbtnRow = PSEl("div", { display: "flex", gap: "6px", flexWrap: "wrap" });
	if (!PSUIDefaultViewFor(sc)) {
		const opts = { type: node.type, text: "", delay: 0, enabled: true };
		const selectInserted = n => {
			if (!n) return;
			PSUI.selNodeId = n.id;
			PSUI.focusRequest = true;
			PSUIRenderAll();
		};
		nbtnRow.appendChild(PSSmallBtn(PST("insBefore"), () => selectInserted(PSAddNode(sc.id, opts, sc.nodes.indexOf(node)))));
		nbtnRow.appendChild(PSSmallBtn(PST("insAfter"), () => selectInserted(PSAddNodeAfter(sc.id, node.id, opts))));
		if (node.type !== "judge" && new Set(PSMainChainOrder(sc)).has(node.id)) {
			nbtnRow.appendChild(PSSmallBtn(PST("moveUp"), () => { PSMoveNode(sc.id, node.id, -1); PSUIRenderAll(); }));
			nbtnRow.appendChild(PSSmallBtn(PST("moveDown"), () => { PSMoveNode(sc.id, node.id, +1); PSUIRenderAll(); }));
		}
	}
	const delNodeBtn = PSSmallBtn(PST("delNode"), () => PSArm("delnode:" + node.id, delNodeBtn, PST("delNodeConfirm"), () => { PSDeleteNode(sc.id, node.id); PSUIRenderAll(); }), { bg: "#7a2c3a" });
	nbtnRow.appendChild(delNodeBtn);
	sec2.appendChild(nbtnRow);
	box.appendChild(sec2);
}


 
 
function PSUIVarNames(sc) {
	return [...new Set(PSVarScopes.flatMap(scope=>PSReadableVarNames(sc,scope)))].sort();
}

 
function PSPersonTokenButtons(box, input, save, sc, explain=true) {
	const sca = sc?.kind==="item" && PSSCAHasTrigger(sc);
	const roles = [
		[PS_NICK_TOKEN, PSIO("自己","Me"), PSIO("运行剧本的我","The player running the script")],
		[PS_TARGET_TOKEN, PSIO("目标","Target"), PSIO("指定玩家或对方，单人时为自己","Named player or counterpart, otherwise me")],
		[PS_ACTOR_TOKEN, PSIO("操作者","Actor"), sca ? PSIO("操作者，匿名时显示「某人」","Actor or “Someone” for anonymous events") : PSIO("发言人或实际操作者","Speaker or person performing the action")],
		[PS_WEARER_TOKEN, PSIO("穿戴者","Wearer"), PSIO("物品穿戴者，无穿戴事件时为自己","Item wearer, otherwise me")],
		[PS_OWNER_TOKEN, PSIO("作者","Author"), PSIO("收到的剧本包作者，本地剧本为自己","Received package author, otherwise me")],
	];
	const eventTags = sca ? [
		["{data.label}", PSIO("事件备注","Event label")],
		["{data.itemName}", PSIO("物品名","Item name")],
		["{data.craftAuthorName}", PSIO("Craft 制作者","Craft maker")],
		["{data.group}", PSIO("部位","Slot")],
	] : [];
	const row=PSEl("div",{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"6px"});
	for (const [token,label,description] of [...roles,...eventTags]) {
		const button=PSSmallBtn(label+" "+token,()=>{
			const start=input.selectionStart ?? input.value.length;
			const end=input.selectionEnd ?? start;
			if (input.maxLength>=0 && input.value.length-(end-start)+token.length>input.maxLength) {
				PSToast(PSIO("剩余字数不足，请先缩短台词","Shorten the line before inserting this tag"));
				return;
			}
			input.setRangeText(token,start,end,"end");
			save();
			input.focus();
		},{title:token+" · "+(description || label)});
		if (description) button.dataset.personToken=token;
		else button.dataset.scaToken=token;
		row.appendChild(button);
	}
	box.appendChild(row);
	if (explain) {
		const hint=PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.5",marginBottom:"8px"});
		hint.textContent=roles.map(([token,,description])=>token+" "+description).join("  ·  ");
		if (sca) hint.textContent+=PSIO("  ·  {data.…} 取自触发本次演出的自定义拘束事件。","  ·  {data.…} reads fields from the custom restraint event that started the performance.");
		box.appendChild(hint);
	}
}

 
function PSUIVarPlaceholderSection(box, sc, node) {
	const text = String(node.text || "");
	const names = [];
	const re = /\{var\.([^{}\r\n]{1,32})\}/g;
	let m;
	while ((m = re.exec(text))) { if (names.indexOf(m[1]) < 0) names.push(m[1]); }
	if (!names.length) return;
	const sec = PSEl("div", { padding: "8px", borderRadius: "8px", border: "1px solid " + PS_BORDER, marginBottom: "10px" });
	sec.appendChild(PSEl("div", { fontSize: "12px", fontWeight: "600", color: "#8fd3ff", marginBottom: "6px" }, PSEsc(PST("varPlaceholderTitle"))));
	sec.appendChild(PSEl("div", { fontSize: "11px", color: PS_TEXT_DIM, marginBottom: "6px" }, PSEsc(PST("varPlaceholderHint"))));
	const known = PSUIVarNames(sc);
	for (const nm of names) {
		const opts = ['<option value="">' + PSEsc(PST("varPlaceholderNone")) + "</option>"]
			.concat(known.map((k) => '<option value="' + PSEsc(k) + '"' + (k === nm ? " selected" : "") + ">" + PSEsc(k) + "</option>"))
			.join("");
		const sel = PSUISelect(nm, opts, (v) => {
			if (!v || v === nm) return;
			const next = String(node.text || "").split("{var." + nm + "}").join("{var." + v + "}");
			PSUpdateNode(sc.id, node.id, { text: next });
			PSUIRenderAll();
		});
		sec.appendChild(PSUIEditorRow(PST("varPlaceholderRow", nm), sel));
	}
	box.appendChild(sec);
}

function PSUITimeRuleSection(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#1a2134", border: "1px solid " + PS_BORDER, marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", fontSize: "13px", color: PS_ACCENT, marginBottom: "6px" }, PSEsc(PST("timeRuleSection"))));
	const hint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px", lineHeight: "1.5" });
	hint.textContent = PST("timeRuleHint");
	sec.appendChild(hint);

	const rules = Array.isArray(node.timeRules) ? node.timeRules.map(r=>({...r})) : [];
	const commit = (nextRules) => { PSUpdateNode(sc.id, node.id, { timeRules: nextRules }); PSUIRenderAll(); };
	const setField = (rid, key, val) => {
		const next = rules.map((r) => (r.id === rid ? Object.assign({}, r, { [key]: val }) : r));
		commit(next);
	};
	const delRule = (rid) => commit(rules.filter((r) => r.id !== rid));

	rules.forEach((r) => {
		
		const row1 = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "4px" });
		const fromInp = PSUIInput(r.from || "06:00", (v) => setField(r.id, "from", v), { type: "text", placeholder: "06:00" });
		fromInp.title = PST("timeRuleFrom");
		fromInp.style.flex = "0 1 70px";
		row1.appendChild(fromInp);
		row1.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, "~"));
		const toInp = PSUIInput(r.to || "11:00", (v) => setField(r.id, "to", v), { type: "text", placeholder: "11:00" });
		toInp.title = PST("timeRuleTo");
		toInp.style.flex = "0 1 70px";
		row1.appendChild(toInp);
		const tzInp = PSUIInput(r.tz || "", (v) => setField(r.id, "tz", v), { placeholder: "UTC+8 / local" });
		tzInp.title = PST("timeRuleTz");
		tzInp.style.minWidth = "86px";
		tzInp.style.flex = "1 1 130px";
		row1.appendChild(tzInp);
		sec.appendChild(row1);
		
		const row2 = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "8px" });
		const textInp = PSUIInput(r.text || "", null, { placeholder: PST("timeRuleTextPh") });
		textInp.maxLength=200;
		const saveText=()=>{
			r.text=textInp.value;
			PSUpdateNode(sc.id,node.id,{timeRules:rules});
		};
		textInp.addEventListener("input",saveText);
		textInp.title = PST("timeRuleText");
		row2.appendChild(textInp);
		const delBtn = PSSmallBtn("✕", () => delRule(r.id), { bg: "#5a2c3a" });
		delBtn.title = PST("delScript");
		row2.appendChild(delBtn);
		sec.appendChild(row2);
		PSPersonTokenButtons(sec,textInp,saveText,sc,r===rules[0]);
	});

	const addBtn = PSSmallBtn(PST("timeRuleAdd"), () => {
		const next = rules.concat([{ id: PSUid("tr"), from: "06:00", to: "11:00", tz: "UTC+8", text: "" }]);
		commit(next);
	});
	sec.appendChild(addBtn);
	box.appendChild(sec);
}

 
function PSUIConnectEditorRow(box, sc, node, port) {
	const id = port === "yes" ? node.yesId : (port === "no" ? node.noId : node.nextId);
	
	
	const branchSet = PSBranchNodeSet(sc.nodes);
	const idx = sc.nodes.indexOf(node);
	const stopped = !id && !!node.stop;
	const implicitNext = (sc.graphVersion !== 1 && port === "next" && !id && !stopped && !branchSet.has(node.id) && idx >= 0 && idx < sc.nodes.length - 1) ? sc.nodes[idx + 1] : null;
	const row = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const lab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	lab.textContent = port === "yes" ? PST("connectYes") : (port === "no" ? PST("connectNo") : PST("connectNextLabel"));
	row.appendChild(lab);
	if (id || implicitNext || stopped) {
		const t = id ? PSUINodeTargetLabel(sc, id)
			: stopped ? PST("connectStopped")
			: (PSUITypeLabel(implicitNext.type) + "：" + (implicitNext.type === "judge" ? PSUIJudgePreview(implicitNext) : PSUINodePreview(implicitNext.text)));
		const info = PSEl("div", { flex: "1", minWidth: "0", fontSize: "12px", color: stopped ? PS_TEXT_DIM : PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
		info.textContent = t || id;
		info.title = t || id;
		row.appendChild(info);
		if (id || implicitNext) {
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, port); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, port));
			row.appendChild(btn);
		}
	} else {
		const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, port));
		row.appendChild(btn);
		row.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc(PST("connectHint"))));
	}
	box.appendChild(row);
}

 
function PSUIConnectPrevEditorRow(box, sc, node) {
	const mainChain = PSMainChainOrder(sc);
	const isFirst = mainChain[0] === node.id;
	const infos = sc.graphVersion === 1 ? PSNodeIncomingInfos(sc.nodes,node.id).filter(p=>p.port!=="implicit") : isFirst ? [] : PSNodeIncomingInfos(sc.nodes, node.id);
	const row = PSEl("div", { display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "8px" });
	const lab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM, paddingTop: "4px" });
	lab.textContent = PST("connectPrevLabel");
	row.appendChild(lab);
	const list = PSEl("div", { flex: "1", minWidth: "0" });

	const addInfo = (text, onClick) => {
		const line = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" });
		const info = PSEl("div", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
		info.textContent = text;
		info.title = text;
		line.appendChild(info);
		if (onClick) {
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { onClick(); PSUIRenderAll(); });
			line.appendChild(disc);
		}
		list.appendChild(line);
	};

	if (isFirst) {
		addInfo(PST("connectFirstNode"), null);
	} else if (!infos.length) {
		addInfo(PST("connectNoPrev"), null);
	} else if (infos.length) {
		for (const inc of infos) {
			if (inc.kind === "branch") {
				const text = PST("connectJudgeBranch", PSUITypeLabel(inc.judge.type) + "：" + PSUIJudgePreview(inc.judge), inc.label);
				addInfo(text, () => PSNodeDisconnect(sc.id, inc.judge.id, inc.port));
			} else {
				const prev = inc.node;
				const text = PSUITypeLabel(prev.type) + "：" + (prev.type === "judge" ? PSUIJudgePreview(prev) : PSUINodePreview(prev.text));
				addInfo(text, () => PSNodeDisconnect(sc.id, prev.id, "next"));
			}
		}
	} else {
		const line = PSEl("div", { display: "flex", alignItems: "center", gap: "8px" });
		const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "prev"));
		line.appendChild(btn);
		line.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc(PST("connectPrevHint"))));
		list.appendChild(line);
	}
	row.appendChild(list);
	box.appendChild(row);
}


function PSScopedLabel(scope,name) {
	return ({run:PSIO("运行","Run"),script:PSIO("剧本","Script"),folder:PSIO("目录","Folder"),global:PSIO("全局","Global")})[scope]+" · "+name;
}
function PSUIVariablePicker(sc) {
	const t=PSIO;
	const options=new Map();
	for (const scope of PSVarScopes) {
		for (const name of PSReadableVarNames(sc,scope)) {
			if (PSValidVarName(name)) options.set(scope+":"+name,PSScopedLabel(scope,name));
		}
	}
	function select(scope,name,change) {
		const val=name?scope+":"+name:"";
		const items=new Map([["",t("选择变量…","Select variable…")],...options]);
		if (val && !items.has(val)) items.set(val,PSScopedLabel(scope,name)+t("（未找到）"," (missing)"));
		const html=Array.from(items,([v,text])=>'<option value="'+PSEsc(v)+'">'+PSEsc(text)+'</option>').join("");
		return PSUISelect(val,html,v=>{
			const i=v.indexOf(":");
			change(i<0?scope:v.slice(0,i),v.slice(i+1));
		});
	}
	return {select,empty:!options.size};
}

function PSUIDataFields(panel,sc,node) {
	const t=PSIO, scope=node.varScope || "script";
	const update=patch=>{if (PSUpdateNode(sc.id,node.id,patch)) PSUIRenderAll();};
	const names=PSReadableVarNames(sc,scope).filter(PSValidVarName);
	const current=node.varName || "";
	const options=['<option value="">'+t("新建变量…","New variable…")+'</option>',...names.map(name=>'<option value="'+PSEsc(name)+'">'+PSEsc(name)+'</option>')];
	const nameBox=PSEl("div",{display:"grid",gap:"5px",minWidth:"0",flex:"1"});
	const input=PSUIInput("",v=>{
		const name=v.trim();
		if (!name) {input.value="";return;}
		if (PSUpdateNode(sc.id,node.id,{varName:name})) PSUIRenderAll();
		else input.value="";
	},{placeholder:t("输入新变量名（最多 32 字）","New name (max 32)")});
	input.id="ps-data-new";
	const target=PSUISelect(current,options.join(""),v=>{
		if (v) update({varName:v});
		else {
			PSUpdateNode(sc.id,node.id,{varName:""});
			input.style.display="block";input.focus();PSUIFlowBuild();
		}
	});
	target.id="ps-data-target";
	input.style.display=current?"none":"block";
	nameBox.appendChild(target);nameBox.appendChild(input);
	panel.appendChild(PSUIEditorRow(PST("varNameLabel"),nameBox));
	if (scope==="folder" && !sc.folderId && !sc.pkgId)
		panel.appendChild(PSEl("div",{color:"#ffbe88",fontSize:"12px"},t("未分组。写入目录变量需要所属目录或调用方提供目录。","A folder or caller folder is required.")));
	if (node.varOp==="random") {PSUIRandomRange(panel,sc,node);return;}
	const calc=node.varOp==="calc", source=PSDataOperand(node);
	if (!source) return;
	if (calc) {
		const signs=["+","-","*","/"].map(op=>'<option value="'+op+'">'+op+'</option>').join("");
		panel.appendChild(PSUIEditorRow(PST("varCalcOpLabel"),PSUISelect(node.varCalcOp || "+",signs,v=>update({varCalcOp:v}))));
	}
	const kinds='<option value="value">'+t("固定值","Number")+'</option><option value="var">'+PST("varCalcKindVar")+'</option>'+
		(calc?'<option value="random">'+PST("varCalcKindRandom")+'</option>':"");
	const kind=PSUISelect(source.kind,kinds,v=>update({[source.key+"Kind"]:v}));
	kind.id="ps-data-kind";
	panel.appendChild(PSUIEditorRow(t("数据来源","Source"),kind));
	if (source.kind==="random") {PSUIRandomRange(panel,sc,node);return;}
	if (source.kind==="var") {
		const select=PSUIVariablePicker(sc).select(source.scope,source.name,(scope,name)=>update({[source.key+"Scope"]:scope,[source.key+"Var"]:name}));
		select.id="ps-data-source";
		panel.appendChild(PSUIEditorRow(t("来源变量","Variable"),select));
	} else {
		const field=calc?"varCalcRightValue":"varValue";
		const amount=PSUIInput(String(source.value),v=>{
			if (!v.trim() || !PSUpdateNode(sc.id,node.id,{[field]:Number(v)})) amount.value=String(node[field] ?? 0);
			else PSUIFlowBuild();
		},{type:"number",step:"any"});
		amount.id="ps-data-value";
		panel.appendChild(PSUIEditorRow(PST("varValueLabel"),amount));
	}
	if (calc && node.varCalcOp==="/") panel.appendChild(PSEl("div",{color:PS_TEXT_DIM,fontSize:"12px"},t("除数为 0 时写入 0。","Division by zero writes 0.")));
}

function PSUIRandomRange(panel,sc,node) {
	const bounds=PSRandomBounds(node);
	const picker=bounds.some(b=>b.kind==="var")?PSUIVariablePicker(sc):null;
	const update=patch=>{PSUpdateNode(sc.id,node.id,patch);PSUIRenderAll();};
	for (const b of bounds) {
		const group=PSEl("div",{padding:"8px",background:"#141a2c",borderRadius:"7px",display:"grid",gap:"6px"});
		const type=PSUISelect(b.kind,'<option value="value">'+PSIO("固定值","Number")+'</option><option value="var">'+PST("varCalcRangeVar")+'</option>',
			kind=>update({[b.key+"Kind"]:kind}));
		type.id="ps-range-"+b.side+"Kind";
		const row=PSUIEditorRow(PST("varCalc"+b.side+"Label"),type);
		PSStyle(row.children[0],{width:"90px",minWidth:"90px"});
		row.style.marginBottom="0";
		group.appendChild(row);
		let input;
		if (b.kind==="var") {
			input=picker.select(b.scope,b.name,(scope,name)=>update({[b.key+"Scope"]:scope,[b.key+"Var"]:name}));
		} else {
			input=PSUIInput(String(b.value),v=>{
				const number=Number(v);
				if (!v.trim() || !Number.isFinite(number)) {input.value=String(b.value);return;}
				b.value=Math.floor(number);
				input.value=String(b.value);
				PSUpdateNode(sc.id,node.id,{[b.key+"Value"]:b.value});
				PSUIFlowBuild();
			},{type:"number",step:"1"});
		}
		input.id="ps-range-"+b.side;
		input.title=PST("varCalc"+b.side+"Label");
		group.appendChild(input);
		panel.appendChild(group);
	}
	const hint=PSEl("div",{fontSize:"12px",lineHeight:"1.5",color:PS_TEXT_DIM});
	hint.textContent=PSIO("两端向下取整，包含两端。填反时自动交换。","Both bounds are rounded down and included. Reversed bounds are swapped.");
	if (picker?.empty) hint.textContent+=PSIO(" 暂无可选变量。"," No variables available.");
	panel.appendChild(hint);
}

function PSUICompareEditor(box,sc,node) {
	const t=PSIO;
	const panel=PSEl("div",{padding:"10px",background:"#141a2c",borderRadius:"8px",marginBottom:"10px"});
	panel.id="ps-compare";
	const picker=PSUIVariablePicker(sc);
	const update=patch=>{
		PSUpdateNode(sc.id,node.id,patch);
		PSUIRenderAll();
	};
	function field(label,key,control) {
		control.id="ps-compare-"+key;
		control.title=label;
		const row=PSUIEditorRow(label,control);
		PSStyle(row.children[0],{width:"76px",minWidth:"76px"});
		panel.appendChild(row);
	}
	function select(label,key,value,items,change) {
		const html=Array.from(items,([v,text])=>'<option value="'+PSEsc(v)+'">'+PSEsc(text)+'</option>').join("");
		field(label,key,PSUISelect(value,html,change));
	}
	function variable(label,key) {
		const scope=PSCompareScope(node,key), name=node[key];
		const scopeKey=key==="varRightVar"?"varRightScope":key+"Scope";
		field(label,key,picker.select(scope,name,(scope,name)=>update({[key]:name,[scopeKey]:scope})));
	}
	const preview=PSEl("div",{fontSize:"13px",fontWeight:"bold",color:PS_ACCENT,overflowWrap:"anywhere",lineHeight:"1.5"});
	function operand(left) {
		const key=left?"varLeftKind":"varRightKind";
		const kind=left?PSCompareKind(node):node.varRightKind;
		select(left?t("运算项类型","Operand type"):PST("judgeVarRightKind"),key,kind,
			[["value",t("固定值","Number")],["var",PST("judgeVarRightVarOpt")]],v=>update({[key]:v}));
		const label=left?t("运算项","Operand"):t("右侧","Right");
		if (kind==="var") variable(label,left?"varLeft2":"varRightVar");
		else {
			const valueKey=left?"varLeftValue":"varRightValue";
			const input=PSUIInput(String(node[valueKey] || 0),v=>{
				const value=Number(v);
				if (!v.trim() || !Number.isFinite(value)) {input.value=String(node[valueKey] || 0);return;}
				PSUpdateNode(sc.id,node.id,{[valueKey]:value});
				preview.textContent=PSCompareExpression(node);
				PSUIFlowBuild();
			},{type:"number",step:"any"});
			field(label,valueKey,input);
		}
	}
	variable(PST("judgeVarLeft"),"varLeft");
	const op=PSCompareOp(node);
	select(PST("varCalcOpLabel"),"varLeftOp",op,[
		["none",t("不运算","None")],["+",t("＋ 加","＋ Add")],["-",t("− 减","− Subtract")],
		["*",t("× 乘","× Multiply")],["/",t("÷ 除","÷ Divide")]
	],v=>update({varLeftOp:v}));
	if (op!=="none") operand(true);
	panel.appendChild(PSEl("div",{borderTop:"1px solid "+PS_BORDER,margin:"10px 0"}));
	operand(false);
	preview.textContent=PSCompareExpression(node);
	panel.appendChild(preview);
	const hint=PSEl("div",{color:PS_TEXT_DIM,fontSize:"12px",lineHeight:"1.5",marginTop:"5px"});
	hint.textContent=picker.empty?t("暂无变量。可先在数据节点设置变量名。","Define a variable on a data node first."):
		t("仅比较，不改写变量。未赋值按 0 读取。","Read only. Unset variables count as 0.");
	if (op==="/") hint.textContent+=t(" 除数为 0 时左侧按 0 比较。"," Division by zero yields 0.");
	panel.appendChild(hint);
	box.appendChild(panel);
}

function PSUIJudgeEditor(box, sc, node) {
	const sec = PSEl("div", { padding: "10px", borderRadius: "8px", background: "#1f1830", border: "1px solid #9f7fd0", marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "8px", color: "#f0b3ff" }, PSEsc(PST("judgeEdit"))));

	
	const typeSel = PSUISelect(PSNormalizeJudgeType(node.judgeType), [
		'<option value="coin">' + PSEsc(PST("judgeCoin")) + "</option>",
		'<option value="dice">' + PSEsc(PST("judgeDice")) + "</option>",
		'<option value="player">' + PSEsc(PST("judgePlayer")) + "</option>",
		'<option value="relation">' + PSEsc(PST("judgeRelation")) + "</option>",
		'<option value="room">' + PSEsc(PST("judgeRoom")) + "</option>",
		'<option value="count">' + PSEsc(PST("judgeCount")) + "</option>",
		'<option value="lottery">' + PSEsc(PST("judgeLottery")) + "</option>",
		'<option value="timewin">' + PSEsc(PST("judgeTimeWin")) + "</option>",
		'<option value="var">' + PSEsc(PST("judgeVar")) + "</option>",
	].join(""), (v) => { PSJudgeSwitchType(sc.id, node.id, v); PSUIRenderAll(); });
	sec.appendChild(PSUIEditorRow(PST("judgeType"), typeSel));

	if (node.judgeType === "dice") {
		const exprInp = PSUIInput(node.diceExpr || "1d6", (v) => { if (!PSValidDiceExpr(v)) PSToast(PSIO("骰子格式为 1d20，最多 100 颗，每颗 2 到 9999 面","Use 1d20 format, 1–100 dice with 2–9999 sides")); PSUpdateNode(sc.id, node.id, { diceExpr: v }); PSUIRenderAll(); }, { placeholder: "1d6 / 1d100 / 2d100" });
		sec.appendChild(PSUIEditorRow(PST("judgeDiceExpr"), exprInp));
	} else if (node.judgeType === "player") {
		const playerHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		playerHint.textContent = PST("judgePlayerHint");
		sec.appendChild(playerHint);
	} else if (node.judgeType === "relation") {
		const relHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		relHint.textContent = PST("judgeRelationHint");
		sec.appendChild(relHint);
	} else if (node.judgeType === "room") {
		const roomHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		roomHint.textContent = PST("judgeRoomHint");
		sec.appendChild(roomHint);
	} else if (node.judgeType === "var") {

		PSUICompareEditor(sec,sc,node);
	} else if (node.judgeType === "count") {
		const countHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		countHint.textContent = PST("judgeCountHint");
		sec.appendChild(countHint);
	} else if (node.judgeType === "lottery") {
		const lotteryHint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
		lotteryHint.textContent = PST("judgeLotteryHint");
		sec.appendChild(lotteryHint);
	} else if (node.judgeType === "coin") {
		const coinSel = PSUISelect(node.coinYesIs === "tails" ? "tails" : "heads", [
			'<option value="heads">' + PSEsc(PST("judgeCoinHeads")) + "</option>",
			'<option value="tails">' + PSEsc(PST("judgeCoinTails")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { coinYesIs: v }); PSUIRenderAll(); });
		sec.appendChild(PSUIEditorRow(PST("judgeCoinYesIs"), coinSel));
	}

	if (node.judgeType === "count") PSUIJudgeCountSection(sec, sc, node);
	if (node.judgeType === "lottery") PSUIJudgeLotterySection(sec, sc, node);

	
	const showRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const showLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	showLab.textContent = PST("judgeShowResult");
	showRow.appendChild(showLab);
	const showCb = document.createElement("input");
	showCb.type = "checkbox";
	showCb.checked = node.showResult !== false;
	showCb.addEventListener("change", () => { PSUpdateNode(sc.id, node.id, { showResult: showCb.checked }); PSUIRenderAll(); });
	showRow.appendChild(showCb);
	sec.appendChild(showRow);

	if (node.showResult !== false) {
		
		const lineSel = PSUISelect(sc.kind==="item" && node.judgeLineType==="chat"?"narr":node.judgeLineType || "chat", [
			sc.kind==="item"?"":'<option value="chat">' + PSEsc(PST("typeChat")) + "</option>",
			'<option value="rp">' + PSEsc(PST("typeRp")) + "</option>",
			'<option value="narr">' + PSEsc(PST("typeNarr")) + "</option>",
			'<option value="action">' + PSEsc(PST("typeAction")) + "</option>",
		].join(""), (v) => { PSUpdateNode(sc.id, node.id, { judgeLineType: v }); PSUIRenderAll(); });
		sec.appendChild(PSUIEditorRow(PST("judgeLineType"), lineSel));

		const ta = document.createElement("textarea");
		ta.rows = 3;
		ta.value = node.text;
		const hasTime = node.judgeType!=="timewin" && ta.value.includes(PS_TIME_TOKEN);
		PSStyle(ta, { width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: "13px", borderRadius: "6px", background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif", resize: "vertical", marginBottom: "8px" });
		const applyInput = () => {
			PSUpdateNode(sc.id, node.id, { text: ta.value });
			const card = PSUI.flowCards.find((c) => c.id === node.id);
			if (node.judgeType!=="timewin" && ta.value.includes(PS_TIME_TOKEN)!==hasTime) { PSUIRenderAll(); return; }
			if (card && card.previewEl) card.previewEl.textContent = PSUIJudgePreview(node) + (node.showResult !== false ? " · " + PSUINodePreview(ta.value) : "");
		};
		ta.addEventListener("input", applyInput);
		sec.appendChild(ta);
		PSUI.textareaEl = ta;
		const trow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" });
		const ins = (token) => {
			const pos = (typeof ta.selectionStart === "number") ? ta.selectionStart : ta.value.length;
			const end = (typeof ta.selectionEnd === "number") ? ta.selectionEnd : pos;
			ta.value = ta.value.slice(0, pos) + token + ta.value.slice(end);
			applyInput();
			try { ta.focus(); } catch (e) {   }
		};
		ta.maxLength=PSNodeTextCap(node.type);
		PSPersonTokenButtons(sec, ta, applyInput, sc);
		if (node.judgeType!=="timewin") trow.appendChild(PSSmallBtn(PST("insertTime"), () => ins(PS_TIME_TOKEN)));
		trow.appendChild(PSSmallBtn(PST("insertRoll"), () => { ins(PS_ROLL_TOKEN); PSUIRenderAll(); }));
		sec.appendChild(trow);
		if (hasTime) PSUITimeRuleSection(sec,sc,node);
	}

	
	if (node.judgeType === "dice") {
		PSUIJudgeDiceBranches(sec, sc, node);
	} else if (node.judgeType === "player") {
		PSUIJudgePlayerBranches(sec, sc, node);
	} else if (node.judgeType === "relation") {
		PSUIJudgeRelationBranches(sec, sc, node);
	} else if (node.judgeType === "room") {
		PSUIJudgeRoomBranches(sec, sc, node);
	} else if (node.judgeType === "count") {
		PSUIJudgeCountBranches(sec, sc, node);
	} else if (node.judgeType === "timewin") {
		PSUIJudgeTimeBranches(sec, sc, node);
	} else if (node.judgeType === "lottery") {
		PSUIJudgeLotteryBranches(sec, sc, node);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.5" }, PSEsc(PST("judgeConnectByPorts"))));
	}
	box.appendChild(sec);
}

function PSUIJudgeTimeBranches(box, sc, node) {
	const sec=PSEl("div",{padding:"8px",borderRadius:"7px",background:"#141a2c",fontSize:"12px"});
	sec.id="ps-time-branches";
	const hint=PSEl("div",{color:PS_TEXT_DIM,lineHeight:"1.5",marginBottom:"8px"});
	hint.textContent=PSIO("按顺序取首个命中区间，含开始、不含结束。可跨午夜。未命中走「其他时间」，未连线则结束。","First match wins. Start inclusive, end exclusive. Overnight ranges supported. Unconnected outputs stop.");
	sec.appendChild(hint);
	const row=()=>PSEl("div",{display:"flex",alignItems:"center",gap:"5px",marginBottom:"6px"});
	function commit(rules) {
		PSUpdateNode(sc.id,node.id,{timeRules:rules});
		PSUIRenderAll();
	}
	function connection(port,target) {
		const line=row();
		const info=PSEl("span",{flex:"1",minWidth:"0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:target?PS_ACCENT:PS_TEXT_DIM});
		info.textContent=target?PSUINodeTargetLabel(sc,target):PSIO("未连接","Unconnected");
		info.title=info.textContent;
		line.appendChild(info);
		line.appendChild(PSSmallBtn(PST(target?"connectDisconnect":"connectBtn"),()=>{
			if (target) {PSNodeDisconnect(sc.id,node.id,port);PSUIRenderAll();}
			else PSUIConnectWinOpen(sc.id,node.id,port);
		}));
		sec.appendChild(line);
	}
	node.timeRules.forEach((r,i)=>{
		const fields=row();
		function field(key,title) {
			const inp=PSUIInput(r[key] || (key==="tz"?"local":""),v=>{
				const value=v.trim();
				const current=node.timeRules.find(x=>x.id===r.id);
				if (!current) return;
				const valid=key==="tz" ? (value.length<=64 && PSTimeRuleMinutes(value)!=null) : PSTimeHMToMin(value)!=null;
				if (!valid) {
					inp.value=current[key];
					PSToast(PSIO("时间或时区无效，已保留原值","Invalid time or time zone. Previous value retained."));
					return;
				}
				const next=node.timeRules.map(x=>x.id===r.id?{...x,[key]:value}:x);
				PSUpdateNode(sc.id,node.id,{timeRules:next});
				PSUIFlowBuild();
			});
			inp.title=PST(title);
			inp.style.padding="6px 4px";
			inp.style.flex=key==="tz"?"1 1 80px":"0 1 52px";
			fields.appendChild(inp);
		}
		fields.appendChild(PSEl("span",{color:PS_ACCENT},String(i+1)));
		field("from","timeRuleFrom");
		fields.appendChild(PSEl("span",{},"–"));
		field("to","timeRuleTo");
		field("tz","timeRuleTz");
		fields.appendChild(PSSmallBtn("✕",()=>commit(node.timeRules.filter(x=>x.id!==r.id)),{bg:"#682c3b",title:PSIO("移除时间段","Remove time range")}));
		sec.appendChild(fields);
		connection("time:"+r.id,r.nodeId);
	});
	sec.appendChild(PSSmallBtn(PST("timeRuleAdd"),()=>commit([...node.timeRules,{from:"10:00",to:"11:00",tz:"local",nodeId:null}])));
	sec.appendChild(PSEl("div",{margin:"10px 0 4px",color:"#f0b3ff",fontWeight:"bold"},PST("judgeTimeOther")));
	connection("else",node.elseId);
	box.appendChild(sec);
}

 
function PSJudgeEditRange(branches,id,key,value,min) {
	return branches.map(b=>{
		if (b.id!==id) return b;
		if (key==="nodeId") return {...b,nodeId:value};
		if (String(value).trim()==="" || !Number.isFinite(Number(value))) return b;
		const v=PSClamp(Math.trunc(Number(value)),min,100000);
		return key==="from" ? {...b,from:v,to:Math.max(v,b.to)} : {...b,from:Math.min(v,b.from),to:v};
	});
}

function PSUIJudgeDiceBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", fontSize: "13px", color: "#f0b3ff", marginBottom: "6px" }, PSEsc(PST("judgeDiceBranches"))));
	const hint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" });
	hint.textContent = PST("judgeDiceBranchesHint");
	sec.appendChild(hint);

	const branches = PSNormalizeDiceBranches(node.diceBranches);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { diceBranches: next }); PSUIRenderAll(); };
	const setField = (bid,key,val) => commit(PSJudgeEditRange(branches,bid,key,val,1));
	const del = (bid) => commit(branches.filter((b) => b.id !== bid));

	branches.forEach((b, i) => {
		const row1 = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "4px" });
		const fromInp = PSUIInput(String(b.from), (v) => setField(b.id, "from", v), { type: "number", min: "1", step: "1" });
		fromInp.dataset.judgeBound="from";
		fromInp.style.flex = "0 1 70px";
		row1.appendChild(fromInp);
		row1.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, "~"));
		const toInp = PSUIInput(String(b.to), (v) => setField(b.id, "to", v), { type: "number", min: "1", step: "1" });
		toInp.dataset.judgeBound="to";
		toInp.style.flex = "0 1 70px";
		row1.appendChild(toInp);
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: t ? PS_ACCENT : "#6a7290", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t || PST("connectNone")));
		row1.appendChild(info);
		if (b.nodeId) {
			const disc = PSSmallBtn(PST("connectDisconnect"), () => setField(b.id, "nodeId", null));
			row1.appendChild(disc);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row1.appendChild(delBtn);
		sec.appendChild(row1);
	});

	if (branches.length < PS_MAX_JUDGE_BRANCHES) {
		const addBtn = PSSmallBtn(PST("judgeBranchAdd"), () => { PSJudgeAddDiceBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}
	box.appendChild(sec);
}


 
function PSUIJudgePlayerBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });

	const branches = PSNormalizePlayerBranches(node.playerBranches);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { playerBranches: next }); PSUIRenderAll(); };
	const setIds = (bid, val) => commit(branches.map((b) => (b.id === bid ? Object.assign({}, b, { ids: PSNormalizePlayerIds(String(val || "").split(/[、,，\s]+/).map((x) => Number(x))) }) : b)));
	const del = (bid) => commit(branches.filter((b) => b.id !== bid));

	branches.forEach((b, i) => {
		const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		row.appendChild(PSEl("span", { width: "46px", minWidth: "46px", fontSize: "12px", color: "#f0b3ff" }, PSEsc(PST("judgePlayerBranchPh", i + 1))));
		const idsInp = PSUIInput((b.ids || []).join("、"), (v) => setIds(b.id, v), { type: "text", placeholder: PST("judgePlayerIdsPh") });
		idsInp.style.flex = "1 1 110px";
		idsInp.style.minWidth = "80px";
		row.appendChild(idsInp);
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		if (t) {
			const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
			info.title = t;
			row.appendChild(info);
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "player:" + b.id); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "player:" + b.id));
			row.appendChild(btn);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row.appendChild(delBtn);
		sec.appendChild(row);
	});

	if (branches.length < PS_MAX_JUDGE_BRANCHES) {
		const addBtn = PSSmallBtn(PST("judgeBranchAdd"), () => { PSJudgeAddPlayerBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}

	
	const elseRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
	elseRow.appendChild(PSEl("span", { width: "46px", minWidth: "46px", fontSize: "12px", color: "#f0b3ff" }, PSEsc(PST("judgePlayerElse"))));
	const t = node.elseId ? PSUINodeTargetLabel(sc, node.elseId) : null;
	if (t) {
		const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
		info.title = t;
		elseRow.appendChild(info);
		const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "else"); PSUIRenderAll(); });
		elseRow.appendChild(disc);
	} else {
		const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "else"));
		elseRow.appendChild(btn);
		elseRow.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc(PST("connectHint"))));
	}
	sec.appendChild(elseRow);

	box.appendChild(sec);
}


 
function PSUIJudgeRelationBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });

	const branches = PSNormalizeRelationBranches(node.relationBranches);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { relationBranches: next }); PSUIRenderAll(); };
	const setRel = (bid, rel) => commit(branches.map((b) => (b.id === bid ? Object.assign({}, b, { rel }) : b)));
	const del = (bid) => commit(branches.filter((b) => b.id !== bid));

	branches.forEach((b) => {
		const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		const relSel = PSUISelect(b.rel, PS_RELATION_ORDER.filter(r=>r===b.rel || !branches.some(x=>x.rel===r)).map((r) => '<option value="' + r + '">' + PSEsc(PSRelationLabel(r)) + "</option>").join(""), (v) => setRel(b.id, v));
		relSel.style.flex = "1 1 110px";
		relSel.style.minWidth = "84px";
		row.appendChild(relSel);
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		if (t) {
			const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
			info.title = t;
			row.appendChild(info);
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "relation:" + b.id); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "relation:" + b.id));
			row.appendChild(btn);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row.appendChild(delBtn);
		sec.appendChild(row);
	});

	if (branches.length < PS_MAX_JUDGE_BRANCHES) {
		const addBtn = PSSmallBtn(PST("judgeBranchAdd"), () => { PSJudgeAddRelationBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}

	box.appendChild(sec);
}


 
function PSUIJudgeRoomBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });

	const branches = PSNormalizeRoomBranches(node.roomBranches);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { roomBranches: next }); PSUIRenderAll(); };
	const setField = (bid,key,val) => commit(PSJudgeEditRange(branches,bid,key,val,1));
	const del = (bid) => commit(branches.filter((b) => b.id !== bid));

	branches.forEach((b, i) => {
		const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		row.appendChild(PSEl("span", { width: "46px", minWidth: "46px", fontSize: "12px", color: "#f0b3ff" }, PSEsc(PST("judgePlayerBranchPh", i + 1))));
		const fromInp = PSUIInput(String(b.from), (v) => setField(b.id, "from", v), { type: "number", min: "1", step: "1" });
		fromInp.dataset.judgeBound="from";
		fromInp.style.flex = "0 1 70px";
		row.appendChild(fromInp);
		row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, "~"));
		const toInp = PSUIInput(String(b.to), (v) => setField(b.id, "to", v), { type: "number", min: "1", step: "1" });
		toInp.dataset.judgeBound="to";
		toInp.style.flex = "0 1 70px";
		row.appendChild(toInp);
		row.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc("人")));
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		if (t) {
			const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
			info.title = t;
			row.appendChild(info);
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "room:" + b.id); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "room:" + b.id));
			row.appendChild(btn);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row.appendChild(delBtn);
		sec.appendChild(row);
	});

	if (branches.length < PS_MAX_JUDGE_BRANCHES) {
		const addBtn = PSSmallBtn(PST("judgeBranchAdd"), () => { PSJudgeAddRoomBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}

	box.appendChild(sec);
}

 

function PSUIScriptPickBuild() {
	if (PSUI.scriptPickWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-scriptpickwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "360px", maxHeight: "70vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	title.appendChild(PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" }, PSEsc(PST("countPickScriptTitle"))));
	title.appendChild(PSSmallBtn("✕", PSUIScriptPickClose, { title: PST("closeTitle") }));
	win.appendChild(title);
	PSUI.scriptPickListEl = PSEl("div", { overflowY: "auto", maxHeight: "calc(70vh - 44px)", padding: "8px" });
	win.appendChild(PSUI.scriptPickListEl);
	document.body.appendChild(win);
	PSUI.scriptPickWin = win;
}

function PSUIScriptPickOpen(scriptId, nodeId) {
	PSUIScriptPickBuild();
	if (!PSUI.scriptPickWin) return;
	PSUI.scriptPickScriptId = scriptId;
	PSUI.scriptPickNodeId = nodeId;
	PSUI.scriptPickWin.style.display = "block";
	PSUIScriptPickRender();
}

function PSUIScriptPickClose() {
	if (PSUI.scriptPickWin) PSUI.scriptPickWin.style.display = "none";
}

function PSUIScriptPickRender() {
	const listEl = PSUI.scriptPickListEl;
	if (!listEl || !PSStore.state) return;
	listEl.innerHTML = "";
	const sc = PSFindScript(PSUI.scriptPickScriptId);
	const node = sc ? sc.nodes.find((n) => n.id === PSUI.scriptPickNodeId) : null;
	if (!sc || !node) return;
	for (const s of PSStore.state.scripts) {
		const row = PSEl("div", {
			display: "flex", alignItems: "center", gap: "8px", padding: "8px", marginBottom: "6px",
			borderRadius: "8px", background: node.countScriptId === s.id ? "#2c3452" : "#20263a",
			border: "1px solid " + (node.countScriptId === s.id ? PS_ACCENT : PS_BORDER), cursor: "pointer",
		});
		row.appendChild(PSEl("span", { width: "18px", fontSize: "14px", color: PS_ACCENT }, "▶"));
		const mid = PSEl("div", { flex: "1", minWidth: "0" });
		mid.appendChild(PSEl("div", { fontSize: "13px", color: PS_TEXT, fontWeight: "700" }, PSEsc(s.name || "未命名剧本")));
		mid.appendChild(PSEl("div", { fontSize: "11px", color: PS_TEXT_DIM }, PSEsc(s.keyword || "（无触发词）")));
		row.appendChild(mid);
		row.addEventListener("click", () => {
			PSUpdateNode(sc.id, node.id, { countScriptId: s.id, countValue: 0, countNextResetAt: null });
			PSUIScriptPickClose();
			PSUIRenderAll();
		});
		listEl.appendChild(row);
	}
}

 
function PSUIRefreshCountValue() {
	if (typeof document === "undefined" || !PSUI.countValueEl) return;
	const sc = PSFindScript(PSUI.countScriptId);
	const node = sc ? sc.nodes.find((n) => n.id === PSUI.countNodeId) : null;
	if (!sc || !node || node.type !== "judge" || node.judgeType !== "count") return;
	PSUI.countValueEl.textContent = String(PSCounterValue(node));
}

 
function PSUIJudgeCountSection(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#1f1830", border: "1px solid #b07f9f", marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", fontSize: "13px", color: "#f0b3ff", marginBottom: "6px" }, PSEsc(PST("judgeCountSettings"))));

	const modeSel = PSUISelect(node.countMode === "interact" ? "interact" : (node.countMode === "orgasm" ? "orgasm" : (node.countMode === "node" ? "node" : "script")), [
		'<option value="script">' + PSEsc(PST("judgeCountScript")) + "</option>",
		'<option value="interact">' + PSEsc(PST("judgeCountInteract")) + "</option>",
		'<option value="orgasm">' + PSEsc(PST("judgeCountOrgasm")) + "</option>",
		'<option value="node">' + PSEsc(PST("judgeCountNode")) + "</option>",
	].join(""), (v) => { PSUpdateNode(sc.id, node.id, { countMode: v, countValue: 0, countNextResetAt: null, countOrgasmBaseline: v === "orgasm" ? PSOrgasmCountNow() : null }); PSUIRenderAll(); });
	sec.appendChild(PSUIEditorRow(PST("judgeCountMode"), modeSel));

	if (node.countMode === "interact") {
		const pickRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
		const pickLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
		pickLab.textContent = PST("judgeCountInteractActions");
		pickRow.appendChild(pickLab);
		const pickBtn = PSSmallBtn("▶ " + PST("interactPick"), () => PSInteractWinOpenForNode(sc.id, node.id));
		pickBtn.style.flex = "1";
		pickRow.appendChild(pickBtn);
		pickRow.appendChild(PSEl("span", {
			padding: "6px 10px", borderRadius: "6px", background: "#10141f",
			border: "1px solid " + PS_BORDER, fontSize: "13px", color: "#9fd8a0",
		}, PSEsc(PST("interactGroupsN", PSCountInteractGroups(node).length, (Array.isArray(node.countInteractActions) ? node.countInteractActions.length : 0)))));
		sec.appendChild(pickRow);
	} else if (node.countMode === "orgasm") {
		const hint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px", lineHeight: "1.5" });
		hint.textContent = PST("judgeCountOrgasmHint");
		sec.appendChild(hint);
	} else if (node.countMode === "node") {
		const hint = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px", lineHeight: "1.5" });
		hint.textContent = PST("judgeCountNodeHint");
		sec.appendChild(hint);
	} else {
		const pickRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
		const pickLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
		pickLab.textContent = PST("judgeCountScriptTarget");
		pickRow.appendChild(pickLab);
		const target = PSFindScript(node.countScriptId) || sc;
		const pickBtn = PSSmallBtn(target.name || PST("countPickScriptTitle"), () => PSUIScriptPickOpen(sc.id, node.id));
		pickBtn.style.flex = "1";
		pickRow.appendChild(pickBtn);
		sec.appendChild(pickRow);
	}

	const val = PSCounterValue(node);
	const counterRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const counterLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	counterLab.textContent = PST("judgeCountValue");
	counterRow.appendChild(counterLab);
	const valueEl = PSEl("span", { flex: "1", padding: "6px 10px", borderRadius: "6px", background: "#10141f", border: "1px solid " + PS_BORDER, color: PS_ACCENT, fontSize: "13px" }, PSEsc(String(val)));
	PSUI.countScriptId = sc.id;
	PSUI.countNodeId = node.id;
	PSUI.countValueEl = valueEl;
	counterRow.appendChild(valueEl);
	const resetBtn = PSSmallBtn(PST("judgeCountReset"), () => { PSCounterReset(node); PSUIRenderAll(); }, { bg: "#7a2c3a" });
	counterRow.appendChild(resetBtn);
	sec.appendChild(counterRow);

	const autoRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const autoLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	autoLab.textContent = PST("judgeCountAutoReset");
	autoRow.appendChild(autoLab);
	const autoCb = document.createElement("input");
	autoCb.type = "checkbox";
	autoCb.checked = node.countAutoReset === true;
	autoCb.addEventListener("change", () => {
		const on = autoCb.checked;
		const total = Math.max(1, Number(node.countResetSecs) || 86400);
		PSUpdateNode(sc.id, node.id, { countAutoReset: on, countNextResetAt: on ? Date.now() + total * 1000 : null });
		PSUIRenderAll();
	});
	autoRow.appendChild(autoCb);
	sec.appendChild(autoRow);

	if (node.countAutoReset === true) {
		const secs = Math.max(1, Number(node.countResetSecs) || 86400);
		const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
		const periodRow = PSEl("div", { display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px", paddingLeft: "18px" });
		const mkInp = (val, label, max) => {
			const inp = PSUIInput(String(val), null, { type: "number", min: "0", max: String(max || 9999), step: "1" });
			inp.style.width = "56px";
			periodRow.appendChild(inp);
			periodRow.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, PSEsc(label)));
			return inp;
		};
		const hInp = mkInp(h, PST("judgeCountHours"), 9999);
		const mInp = mkInp(m, PST("judgeCountMinutes"), 59);
		const sInp = mkInp(s, PST("judgeCountSeconds"), 59);
		const applyPeriod = () => {
			const total = Math.max(1, (Number(hInp.value) || 0) * 3600 + (Number(mInp.value) || 0) * 60 + (Number(sInp.value) || 0));
			PSUpdateNode(sc.id, node.id, { countResetSecs: total, countNextResetAt: Date.now() + total * 1000 });
		};
		hInp.addEventListener("change", applyPeriod);
		mInp.addEventListener("change", applyPeriod);
		sInp.addEventListener("change", applyPeriod);
		sec.appendChild(periodRow);
	}

	box.appendChild(sec);
}

 
function PSUIJudgeCountBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });
	const branches = PSNormalizeCountBranches(node.countBranches);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { countBranches: next }); PSUIRenderAll(); };
	const setField = (bid,key,val) => commit(PSJudgeEditRange(branches,bid,key,val,0));
	const del = (bid) => commit(branches.filter((b) => b.id !== bid));

	branches.forEach((b, i) => {
		const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		row.appendChild(PSEl("span", { width: "46px", minWidth: "46px", fontSize: "12px", color: "#f0b3ff" }, PSEsc(PST("judgePlayerBranchPh", i + 1))));
		const fromInp = PSUIInput(String(b.from), (v) => setField(b.id, "from", v), { type: "number", min: "0", step: "1" });
		fromInp.dataset.judgeBound="from";
		fromInp.style.flex = "0 1 70px";
		row.appendChild(fromInp);
		row.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, "~"));
		const toInp = PSUIInput(String(b.to), (v) => setField(b.id, "to", v), { type: "number", min: "0", step: "1" });
		toInp.dataset.judgeBound="to";
		toInp.style.flex = "0 1 70px";
		row.appendChild(toInp);
		row.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc("次")));
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		if (t) {
			const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
			info.title = t;
			row.appendChild(info);
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "count:" + b.id); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "count:" + b.id));
			row.appendChild(btn);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row.appendChild(delBtn);
		sec.appendChild(row);
	});

	if (branches.length < PS_MAX_JUDGE_BRANCHES) {
		const addBtn = PSSmallBtn(PST("judgeBranchAdd"), () => { PSJudgeAddCountBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}
	box.appendChild(sec);
}

 

function PSUIJudgeLotterySection(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#1f1830", border: "1px solid #b07f9f", marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", fontSize: "13px", color: "#f0b3ff", marginBottom: "6px" }, PSEsc(PST("judgeLotterySettings"))));

	const balls = PSNormalizeLotteryBalls(node.lotteryBalls);
	const total = balls.reduce((s, b) => s + (Number(b.count) || 0), 0);
	sec.appendChild(PSEl("div", { fontSize: "13px", color: PS_ACCENT, marginBottom: "8px" }, PSEsc(PST("judgeLotteryTotal", total))));

	const statusParts = [];
	for (const c of PS_LOTTERY_COLORS) {
		const ball = balls.find((b) => b.color === c);
		const count = ball ? Number(ball.count) || 0 : 0;
		const drawn = PSLotteryDrawnOf(node, c);
		const rem = PSLotteryRemainingOf(node, c);
		if (count > 0 || drawn > 0) statusParts.push(PST("lotteryStatusColor", PSLotteryColorLabel(c), drawn, rem, count));
	}
	const status = PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px", whiteSpace: "pre-wrap", lineHeight: "1.5" });
	status.textContent = statusParts.length ? statusParts.join("；") : PST("lotteryNoBalls");
	sec.appendChild(status);

	const resetRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const resetLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	resetLab.textContent = PST("judgeLotteryReset");
	resetRow.appendChild(resetLab);
	const resetBtn = PSSmallBtn(PST("judgeLotteryResetBtn"), () => { PSLotteryReset(node); PSUIRenderAll(); }, { bg: "#7a2c3a" });
	resetBtn.style.flex = "1";
	resetRow.appendChild(resetBtn);
	sec.appendChild(resetRow);

	const autoRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" });
	const autoLab = PSEl("label", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM });
	autoLab.textContent = PST("judgeLotteryAutoReset");
	autoRow.appendChild(autoLab);
	const autoCb = document.createElement("input");
	autoCb.type = "checkbox";
	autoCb.checked = node.lotteryAutoReset === true;
	autoCb.addEventListener("change", () => {
		const on = autoCb.checked;
		const totalSecs = Math.max(1, Number(node.lotteryResetSecs) || 86400);
		PSUpdateNode(sc.id, node.id, { lotteryAutoReset: on, lotteryNextResetAt: on ? Date.now() + totalSecs * 1000 : null });
		PSUIRenderAll();
	});
	autoRow.appendChild(autoCb);
	sec.appendChild(autoRow);

	if (node.lotteryAutoReset === true) {
		const secs = Math.max(1, Number(node.lotteryResetSecs) || 86400);
		const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
		const periodRow = PSEl("div", { display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px", paddingLeft: "18px" });
		const mkInp = (val, label, max) => {
			const inp = PSUIInput(String(val), null, { type: "number", min: "0", max: String(max || 9999), step: "1" });
			inp.style.width = "56px";
			periodRow.appendChild(inp);
			periodRow.appendChild(PSEl("span", { color: PS_TEXT_DIM, fontSize: "12px" }, PSEsc(label)));
			return inp;
		};
		const hInp = mkInp(h, PST("judgeCountHours"), 9999);
		const mInp = mkInp(m, PST("judgeCountMinutes"), 59);
		const sInp = mkInp(s, PST("judgeCountSeconds"), 59);
		const applyPeriod = () => {
			const totalSecs = Math.max(1, (Number(hInp.value) || 0) * 3600 + (Number(mInp.value) || 0) * 60 + (Number(sInp.value) || 0));
			PSUpdateNode(sc.id, node.id, { lotteryResetSecs: totalSecs, lotteryNextResetAt: Date.now() + totalSecs * 1000 });
		};
		hInp.addEventListener("change", applyPeriod);
		mInp.addEventListener("change", applyPeriod);
		sInp.addEventListener("change", applyPeriod);
		sec.appendChild(periodRow);
	}

	box.appendChild(sec);
}

function PSUIJudgeLotteryBranches(box, sc, node) {
	const sec = PSEl("div", { padding: "8px", borderRadius: "6px", background: "#141a2c", border: "1px solid " + PS_BORDER, marginBottom: "8px" });
	sec.appendChild(PSEl("div", { fontWeight: "700", fontSize: "13px", color: "#f0b3ff", marginBottom: "6px" }, PSEsc(PST("judgeLotteryBranches"))));

	const balls = PSNormalizeLotteryBalls(node.lotteryBalls);
	const commit = (next) => { PSUpdateNode(sc.id, node.id, { lotteryBalls: next }); PSUIRenderAll(); };
	const setCount = (bid, val) => commit(balls.map((b) => (b.id === bid ? Object.assign({}, b, { count: Math.max(0, Math.min(100000, Number(val) || 0)) }) : b)));
	const del = (bid) => commit(balls.filter((b) => b.id !== bid));

	balls.forEach((b) => {
		const row = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
		const chip = PSEl("span", { width: "60px", minWidth: "60px", padding: "4px 6px", borderRadius: "6px", textAlign: "center", fontSize: "12px", fontWeight: "700", background: PS_LOTTERY_COLOR_MAP[b.color] || "#9aa0b5", color: b.color === "white" ? "#10141f" : "#ffffff" }, PSEsc(PSLotteryColorLabel(b.color)));
		row.appendChild(chip);
		const countInp = PSUIInput(String(b.count), (v) => setCount(b.id, v), { type: "number", min: "0", step: "1" });
		countInp.style.flex = "0 1 70px";
		row.appendChild(countInp);
		row.appendChild(PSEl("span", { fontSize: "12px", color: PS_TEXT_DIM }, PSEsc("个")));
		const t = b.nodeId ? PSUINodeTargetLabel(sc, b.nodeId) : null;
		if (t) {
			const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
			info.title = t;
			row.appendChild(info);
			const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "lottery:" + b.id); PSUIRenderAll(); });
			row.appendChild(disc);
		} else {
			const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "lottery:" + b.id));
			row.appendChild(btn);
		}
		const delBtn = PSSmallBtn("✕", () => del(b.id), { bg: "#5a2c3a" });
		row.appendChild(delBtn);
		sec.appendChild(row);
	});

	
	const emptyRow = PSEl("div", { display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" });
	const emptyChip = PSEl("span", { width: "60px", minWidth: "60px", padding: "4px 6px", borderRadius: "6px", textAlign: "center", fontSize: "12px", fontWeight: "700", background: "#7a2c3a", color: "#ffffff" }, PSEsc(PST("lotteryEmptyLabel")));
	emptyRow.appendChild(emptyChip);
	const t = node.lotteryEmptyId ? PSUINodeTargetLabel(sc, node.lotteryEmptyId) : null;
	if (t) {
		const info = PSEl("span", { flex: "1", minWidth: "0", fontSize: "12px", color: PS_ACCENT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(t));
		info.title = t;
		emptyRow.appendChild(info);
		const disc = PSSmallBtn(PST("connectDisconnect"), () => { PSNodeDisconnect(sc.id, node.id, "lotteryEmpty"); PSUIRenderAll(); });
		emptyRow.appendChild(disc);
	} else {
		const btn = PSSmallBtn(PST("connectBtn"), () => PSUIConnectWinOpen(sc.id, node.id, "lotteryEmpty"));
		emptyRow.appendChild(btn);
	}
	sec.appendChild(emptyRow);

	if (balls.length < PS_LOTTERY_COLORS.length) {
		const addBtn = PSSmallBtn(PST("judgeLotteryAdd"), () => { PSJudgeAddLotteryBranch(sc.id, node.id); PSUIRenderAll(); });
		sec.appendChild(addBtn);
	} else {
		sec.appendChild(PSEl("div", { fontSize: "12px", color: "#6a7290" }, PSEsc(PST("judgeBranchMax"))));
	}
	box.appendChild(sec);
}

function PSUIRenderStatus() {
	if (!PSUI.statusEl) return;
	let html;
	if (PSRuns.size) {
		const A = PSActive || PSRuns.values().next().value;
		const remain = Math.max(0, A.nextAt - PSNow());
		html = PST("statusRunning", PSEsc(A.name), A.idx + 1, A.nodes.length, (remain / 1000).toFixed(1));
		if (PSRuns.size > 1) html += " " + PST("statusRunningMore", PSRuns.size);
	} else if (PSQueue.length) {
		html = PST("statusQueued", PSQueue.length);
	} else {
		html = PST("statusIdle");
	}
	if (PSStore.accountNum && !PSStore.cloudReady) html = PSEsc(PST("localDraft"));
	if (PSStore.conflict) html += " · " + (PSUI.lang === "en" ? "Review local history" : "请查看本机历史");
	PSUI.statusEl.innerHTML = html;
}

 

function PSImportStamp() {
	const st=PSStore.state;
	return PSPkgHash(JSON.stringify([PSStore.accountNum,PSStore.cloudReady,st.scripts,st.folders,st.vars]));
}
function PSUIImportBuild(root) {
	const t=PSIO;
	const overlay=PSEl("div",{position:"absolute",inset:"0",background:"rgba(9,13,24,.93)",zIndex:"5",display:"none",padding:"14px",overflowY:"auto",alignItems:"flex-start"});
	overlay.id="ps-import";
	const panel=PSEl("div",{width:"100%",boxSizing:"border-box",maxWidth:"670px",margin:"auto",padding:"16px",borderRadius:"12px",background:PS_PANEL,border:"1px solid "+PS_BORDER});
	const header=PSEl("div",{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"});
	const title=PSEl("strong",{flex:"1",fontSize:"16px",color:PS_ACCENT});
	header.appendChild(title);
	header.appendChild(PSSmallBtn("✕",PSUIImportToggle));
	panel.appendChild(header);
	const source=PSEl("div",{}), preview=PSEl("div",{});
	preview.id="ps-import-preview";
	const hint=PSEl("div",{fontSize:"13px",color:PS_TEXT_DIM,lineHeight:"1.5",marginBottom:"10px"});
	const ta=PSEl("textarea",{width:"100%",boxSizing:"border-box",padding:"10px",fontSize:"12px",borderRadius:"7px",background:"#10141f",color:PS_TEXT,border:"1px solid "+PS_BORDER,fontFamily:"monospace",resize:"vertical",marginBottom:"8px"});
	ta.rows=7;
	const file=document.createElement("input");
	file.type="file"; file.accept=".txt,.json"; file.style.maxWidth="100%";
	const error=PSEl("div",{whiteSpace:"pre-wrap",overflowWrap:"anywhere",color:"#ffad99",fontSize:"13px",margin:"9px 0"});
	const actions=PSEl("div",{display:"flex",gap:"8px",flexWrap:"wrap"});
	const back=PSBigBtn("",()=>doc?reset(false):PSUIImportToggle());
	const action=PSBigBtn("",()=>doc?commit():parse(),{bg:"#286b64"});
	action.id="ps-import-action";
	actions.appendChild(action); actions.appendChild(back);
	for (const el of [hint,ta,file]) source.appendChild(el);
	for (const el of [source,preview,error,actions]) panel.appendChild(el);
	overlay.appendChild(panel);
	root.appendChild(overlay);
	let doc=null, choices=Object.create(null), stamp="", ticket=0;
	function reset(clear) {
		ticket++; doc=null; choices=Object.create(null);
		error.textContent=""; file.value="";
		if (clear) ta.value="";
		source.style.display="block"; preview.style.display="none"; preview.innerHTML="";
		title.textContent=t("导入剧本","Import scripts");
		hint.textContent=t("选择文件或粘贴分享码、JSON，核对内容后再确认。个人快照请从「本机历史」载入。","Choose a file or paste a share code or JSON, then review. Use Local history for private snapshots.");
		ta.placeholder=t("粘贴 PS1 分享码或 JSON…","Paste PS1 code or JSON…");
		action.textContent=t("预览导入","Preview import");
		action.disabled=false;
		action.style.opacity="1";action.style.cursor="pointer";
		back.textContent=t("取消","Cancel");
	}
	function parse() {
		try {
			doc=PSReadImport(ta.value);
			stamp=PSImportStamp();
			render();
		} catch(e) {reset(false);error.textContent=e.message;}
	}
	function render() {
		const y=preview.scrollTop;
		let summary;
		try { summary=PSImportPlan(doc,{choices}).summary; }
		catch(e) { reset(false); error.textContent=e.message; return; }
		source.style.display="none";preview.style.display="block";preview.innerHTML="";
		title.textContent=t("导入预览","Import preview")+" · "+doc.scripts.length+t(" 个剧本"," scripts")+" / "+doc.folders.length+t(" 个目录"," folders");
		back.textContent=t("返回","Back");
		action.textContent=t("确认导入","Confirm import");
		action.disabled=!summary.ok || !(summary.added || summary.replaced || summary.folders);
		action.style.opacity=action.disabled?"0.5":"1";
		action.style.cursor=action.disabled?"not-allowed":"pointer";
		error.textContent=summary.errors.join("\n");
		const note=(text,color=PS_TEXT_DIM)=>preview.appendChild(PSEl("div",{fontSize:"12px",lineHeight:"1.55",overflowWrap:"anywhere",color,margin:"6px 0"},PSEsc(text)));
		const bar=PSEl("div",{display:"flex",gap:"6px",alignItems:"center",flexWrap:"wrap"});
		bar.appendChild(PSEl("span",{fontSize:"12px",color:PS_TEXT_DIM},t("整组处理","All scripts")));
		for (const [mode,label] of [["default",t("跳过冲突","Skip conflicts")],["copy",t("全部作为副本","Copy all")],["replace",t("覆盖冲突","Replace conflicts")]]) {
			const b=PSSmallBtn(label,()=>{
				choices=Object.create(null);
				for (const sc of doc.scripts) choices[sc.id]=mode;
				render();
			});
			b.id="ps-import-"+mode;
			bar.appendChild(b);
		}
		preview.appendChild(bar);
		note(t("同 ID 默认跳过。确认前不会写入，导入前自动留存快照。","Matching IDs are skipped by default. A snapshot is saved before import."));
		const rows=PSEl("div",{maxHeight:"min(34vh,320px)",overflowY:"auto",display:"grid",gap:"5px"});
		rows.id="ps-import-rows";
		const labels={add:t("新增","Add"),replace:t("覆盖","Replace"),copy:t("作为副本","Copy"),skip:t("跳过","Skip")};
		for (const row of summary.rows) {
			const line=PSEl("div",{display:"flex",alignItems:"center",flexWrap:"wrap",gap:"8px",padding:"8px",background:"#182134",borderRadius:"7px",borderLeft:"3px solid "+(row.mode==="replace"?"#ffa874":row.mode==="skip"?PS_BORDER:PS_ACCENT)});
			const info=PSEl("div",{flex:"1 1 155px",minWidth:"0",overflowWrap:"anywhere"});
			const name=PSEl("div",{fontSize:"13px",fontWeight:"600",color:PS_TEXT},PSEsc(row.name));
			name.title=row.id;info.appendChild(name);
			const detail=[row.existing?t("同 ID 已存在","Matching ID"):t("新剧本","New"),row.count+t(" 个节点"," nodes")];
			if (row.existing) detail.push(t("本机","Local")+" "+row.localName+" ("+row.localCount+")");
			if (row.dependencies.length) detail.push("→ "+[...new Set(row.dependencies)].join(", "));
			info.appendChild(PSEl("div",{fontSize:"11px",color:PS_TEXT_DIM,marginTop:"3px"},PSEsc(detail.join(" · "))));
			const opts=[row.existing?"replace":"add","copy","skip"].map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join("");
			const sel=PSUISelect(row.mode,opts,value=>{choices[row.id]=value;const pos=rows.scrollTop;render();const list=document.getElementById("ps-import-rows");if(list)list.scrollTop=pos;});
			sel.style.flex="0 0 112px";
			sel.title=row.name;
			line.appendChild(info);line.appendChild(sel);rows.appendChild(line);
		}
		preview.appendChild(rows);
		if (summary.copied) note(t("副本会保留触发条件，原稿和副本可能同时触发。","Copies retain triggers. Both versions may run."),"#ffcc8b");
		if (summary.folderVars.length) note(t("目录变量","Folder variables")+" · "+summary.folderVars.join(", "));
		if (summary.globals.length) note(t("全局变量（不导入来源账号的值）","Global variables (no source values)")+" · "+summary.globals.join(", "));
		for (const w of summary.warnings) note("⚠ "+w,"#ffcc8b");
		note(t("新增 ","Add ")+summary.added+t("（含副本 "," (copies ")+summary.copied+t("） · 覆盖 ",") · Replace ")+summary.replaced+t(" · 跳过 "," · Skip ")+summary.skipped+t(" · 新目录 "," · New folders ")+summary.folders,PS_ACCENT);
		preview.scrollTop=y;
	}
	function commit() {
		try {
			if (stamp!==PSImportStamp()) {
				reset(false);error.textContent=t("本机内容已变化，请重新预览。","Local data changed. Preview again.");return;
			}
			const plan=PSImportPlan(doc,{choices});
			if (!plan.summary.ok) {render();return;}
			const r=PSCommitImport(plan);
			if (r.replaced) {PSUI.selScriptId=null;PSUI.selNodeId=null;}
			PSUIImportToggle();
			PSUIRenderAll();
			PSToast(t("已导入 ","Added ")+r.added+t(" · 覆盖 "," · Replaced ")+r.replaced+t(" · 跳过 "," · Skipped ")+r.skipped);
		} catch(e) { error.textContent=e.message; }
	}
	file.addEventListener("change",()=>{
		const f=file.files?.[0]; if (!f) return;
		const gen=++ticket;
		const reader=new FileReader();
		reader.onload=()=>{if(gen===ticket){ta.value=String(reader.result||"");parse();}};
		reader.onerror=()=>{if(gen===ticket)error.textContent=t("文件读取失败","Could not read file");};
		reader.readAsText(f);
	});
	ta.addEventListener("input",()=>{ticket++;error.textContent="";});
	PSUI.importEl=overlay;PSUI.importTextEl=ta;PSUI.importFileEl=file;PSUI.resetImport=reset;
	reset(true);
}
function PSUIImportToggle() {
	if (!PSUI.importEl) return;
	const show=PSUI.importEl.style.display!=="flex";
	PSUI.resetImport(true);
	PSUI.importEl.style.display=show?"flex":"none";
}

 

 
function PSUIExportDeliver(text, fileName) {
	let copied = false;
	try {
		if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
			navigator.clipboard.writeText(text);
			copied = true;
		}
	} catch (e) {   }
	if (!copied) {
		try {
			const ta = document.createElement("textarea");
			ta.value = text;
			ta.style.position = "fixed";
			ta.style.opacity = "0";
			document.body.appendChild(ta);
			ta.select && ta.select();
			if (document.execCommand) document.execCommand("copy");
			ta.remove();
			copied = true;
		} catch (e) {   }
	}
	try {
		const blob = new Blob([text], { type: "application/json" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = fileName;
		document.body.appendChild(a);
		a.click();
		a.remove();
	} catch (e) {   }
	PSToast(copied ? PST("toastExported") : PST("toastExportFail"));
}

function PSUIExport() { PSOpenExportCenter(null); }
function PSUIExportScript(id) { PSOpenExportCenter(id); }

function PSOpenExportCenter(id) {
	const t=PSIO, st=PSStore.state;
	if (!st || !PSUI.el) return;
	const scripts=st.scripts.filter(sc=>!sc.pkgId && !PSScriptHidden(sc));
	if (!scripts.length || (id!==null && !scripts.some(sc=>sc.id===id))) {
		PSToast(t("没有可分享的剧本","No scripts available to share")); return;
	}
	PSUI.closeExport?.();
	const stamp=PSImportStamp(), selected=new Set(id===null?scripts.map(sc=>sc.id):[id]);
	const overlay=PSEl("div",{position:"absolute",inset:"0",background:"rgba(9,13,24,.93)",zIndex:"5",padding:"14px",overflowY:"auto",display:"flex",alignItems:"flex-start"});
	overlay.id="ps-export";
	const panel=PSEl("div",{width:"100%",maxWidth:"720px",margin:"auto",boxSizing:"border-box",background:PS_PANEL,border:"1px solid "+PS_BORDER,borderRadius:"12px",padding:"16px",fontSize:"13px",lineHeight:"1.5"});
	const row=()=>PSEl("div",{display:"flex",gap:"8px",flexWrap:"wrap",alignItems:"center"});
	const header=row(), tools=row(), actions=row();
	function close() { overlay.remove(); PSUI.closeExport=null; }
	PSUI.closeExport=close;
	header.appendChild(PSEl("strong",{flex:"1",fontSize:"16px",color:PS_ACCENT},t("导出中心","Export scripts")));
	header.appendChild(PSSmallBtn("✕",close));
	const field={boxSizing:"border-box",padding:"8px",color:PS_TEXT,background:"#10141f",border:"1px solid "+PS_BORDER,borderRadius:"6px"};
	const search=PSEl("input",{...field,flex:"1",minWidth:"130px"});
	search.type="search"; search.placeholder=t("搜索剧本名或目录路径","Search scripts or folders");
	tools.style.margin="12px 0";
	tools.appendChild(search);
	const list=PSEl("div",{maxHeight:"min(27vh,250px)",overflowY:"auto",border:"1px solid "+PS_BORDER,borderRadius:"7px"});
	const rows=scripts.map(sc=>{
		const label=PSEl("label",{display:"flex",gap:"8px",alignItems:"center",padding:"6px 9px",cursor:"pointer",borderBottom:"1px solid "+PS_BORDER});
		const box=PSEl("input",{accentColor:PS_ACCENT});
		box.type="checkbox";
		const name=PSEl("span",{flex:"1",overflowWrap:"anywhere"}), folder=PSEl("span",{maxWidth:"45%",color:PS_TEXT_DIM,overflowWrap:"anywhere"});
		name.textContent=sc.name;
		folder.textContent=PSFolderPathLabel(sc.folderId);
		label.title=sc.id;
		for (const el of [box,name,folder]) label.appendChild(el);
		list.appendChild(label);
		box.addEventListener("change",()=>{choose(sc.id,box.checked);render();});
		return {id:sc.id,box,label,key:(name.textContent+" "+folder.textContent).toLowerCase()};
	});
	search.addEventListener("input",()=>{
		const q=search.value.trim().toLowerCase();
		for (const r of rows) r.label.style.display=r.key.includes(q)?"flex":"none";
	});
	function choose(key,on) { if (on) selected.add(key); else selected.delete(key); }
	function batch(on) {
		for (const r of rows) if (r.label.style.display!=="none") choose(r.id,on);
		render();
	}
	tools.appendChild(PSSmallBtn(t("全选匹配","Select matches"),()=>batch(true)));
	tools.appendChild(PSSmallBtn(t("取消匹配","Deselect matches"),()=>batch(false)));
	tools.appendChild(PSSmallBtn(t("清空","Clear"),()=>{selected.clear();render();}));
	const full=PSEl("input",{accentColor:PS_ACCENT});
	full.type="checkbox"; full.checked=id===null;
	const folders=PSEl("label",{display:"block",marginTop:"8px",cursor:"pointer"});
	folders.appendChild(full);
	folders.appendChild(PSEl("span",{},t(" 附带全部可见目录及变量（含空目录）"," Include all visible folders and variables, even empty folders")));
	full.addEventListener("change",render);
	const summary=PSEl("div",{color:PS_ACCENT,fontWeight:"bold",marginTop:"10px"});
	const details=PSEl("div",{margin:"5px 0 10px",overflowWrap:"anywhere",maxHeight:"18vh",overflowY:"auto",whiteSpace:"pre-wrap"});
	const privacy=PSEl("div",{color:PS_TEXT_DIM,marginBottom:"10px"},t("包含剧本与目录变量值。全局变量只附名称。分享码可离线解码，请先核对内容。","Script and folder values are included. Globals are names only. Codes can be decoded offline."));
	const status=PSEl("div",{marginTop:"6px",color:"#ffd499"});
	const output=PSEl("textarea",{...field,width:"100%",display:"none",fontFamily:"monospace"});
	output.readOnly=true; output.rows=3;
	let bundle, json, generation=0;
	function current() {
		if (bundle && stamp===PSImportStamp()) return true;
		status.textContent=t("本机内容已变化，请重新打开导出中心。","Data changed. Reopen the export panel.");
		output.value=""; output.style.display="none"; return false;
	}
	const download=PSBigBtn(t("下载 JSON","Download JSON"),()=>{
		if (!current()) return;
		const name=selected.size===1?bundle.scripts[0].name.replace(/[\\/:*?\x22<>|\s]/g,"_").slice(0,40):"scripts";
		const ok=PSUIDownloadText("PlayScript-"+name+"-"+new Date().toISOString().slice(0,10)+".json",json,"application/json");
		status.textContent=ok?t("已请求下载","Download requested"):t("下载失败","Download failed");
	});
	const copy=PSBigBtn(t("复制分享码","Copy share code"),async()=>{
		if (!current()) return;
		const gen=++generation;
		try {output.value=PSShareCode(bundle);}
		catch(e) {status.textContent=e.message;return;}
		output.style.display="block";
		const size=" · "+output.value.length+t(" 字符"," characters");
		try {
			await navigator.clipboard.writeText(output.value);
			if (gen===generation) status.textContent=t("分享码已复制","Code copied")+size;
		} catch(e) {
			if (gen!==generation) return;
			status.textContent=t("未能自动复制，请手动复制下方分享码","Copy the selected code manually")+size;
			output.focus();output.select();
		}
	},{bg:"#176d69"});
	actions.appendChild(download); actions.appendChild(copy); actions.appendChild(PSSmallBtn(t("完成","Done"),close));
	function render() {
		generation++;
		output.style.display="none"; output.value=""; status.textContent=""; details.textContent="";
		for (const r of rows) {
			r.box.checked=selected.has(r.id);
			r.label.style.background=r.box.checked?"#203d48":"transparent";
		}
		full.disabled=selected.size!==rows.length;
		if (full.disabled) full.checked=false;
		bundle=selected.size?PSShareBundle([...selected],full.checked):null;
		for (const b of [download,copy]) {b.disabled=!bundle;b.style.opacity=bundle?"1":".45";}
		if (!bundle) {summary.textContent=t("请选择要分享的剧本","Select scripts to share");return;}
		json=JSON.stringify(bundle);
		const extra=bundle.scripts.filter(sc=>!selected.has(sc.id));
		summary.textContent=t("已选 ","Selected ")+selected.size+t(" · 自动附带 "," · Dependencies ")+extra.length+t(" · 共 "," · Total ")+bundle.scripts.length+t(" 个剧本"," scripts")+" · JSON "+(new TextEncoder().encode(json).length/1024).toFixed(1)+" KiB";
		const lines=[];
		const show=(title,items)=>{if(items.length) lines.push(title+" · "+items.join("、"));};
		show(t("选中","Selected"),bundle.scripts.slice(0,selected.size).map(sc=>sc.name));
		show(t("自动附带","Dependencies"),extra.map(sc=>sc.name));
		show(t("目录","Folders"),bundle.folders.map(f=>PSFolderPathLabel(f.id)));
		show(t("全局变量","Globals"),bundle.requiredGlobals);
		details.textContent=[...bundle.warnings.map(w=>"⚠ "+w),...lines].join("\n");
		details.scrollTop=0;
	}
	for (const el of [header,tools,list,folders,summary,details,privacy,actions,status,output]) panel.appendChild(el);
	overlay.appendChild(panel);PSUI.el.appendChild(overlay);
	render();
}

 

function PSUIConnectWinBuild() {
	if (PSUI.connectWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-connectwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "360px", maxHeight: "70vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
		display2: "none",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: "#f0b3ff", fontSize: "16px" }, "↳"));
	PSUI.connectTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.connectTitleEl);
	const closeBtn = PSSmallBtn("✕", PSUIConnectWinClose, { title: PST("closeTitle") });
	title.appendChild(closeBtn);
	win.appendChild(title);
	PSUI.connectListEl = PSEl("div", { overflowY: "auto", maxHeight: "calc(70vh - 44px)", padding: "8px" });
	win.appendChild(PSUI.connectListEl);
	document.body.appendChild(win);
	PSUI.connectWin = win;
}

function PSUIConnectWinOpen(scriptId, nodeId, port) {
	PSUIConnectWinBuild();
	if (!PSUI.connectWin) return;
	const sc = PSFindScript(scriptId);
	const node = sc ? sc.nodes.find((n) => n.id === nodeId) : null;
	if (!sc || !node) return;
	PSUI.connectScriptId = scriptId;
	PSUI.connectNodeId = nodeId;
	PSUI.connectPort = port;
	PSRaiseWin(PSUI.connectWin);
	PSUI.connectWin.style.display = "block";
	PSUIConnectWinRender();
}

function PSUIConnectWinClose() {
	if (PSUI.connectWin) PSUI.connectWin.style.display = "none";
}

function PSUIConnectWinRender() {
	const box = PSUI.connectListEl;
	if (!box) return;
	box.innerHTML = "";
	const sc = PSFindScript(PSUI.connectScriptId);
	if (!sc) return;
	const port = PSUI.connectPort;
	let portLabel = PST("connectNext");
	if (port === "yes") portLabel = PST("connectYes");
	else if (port === "no") portLabel = PST("connectNo");
	else if (port === "else" || String(port).startsWith("time:")) {
		const src=sc.nodes.find(n=>n.id===PSUI.connectNodeId);
		portLabel=src?.judgeType==="timewin" ? PSTimeBranchLabel(src.timeRules.find(r=>"time:"+r.id===port)) : PST("judgePlayerElse");
	}
	else if (port === "prev") portLabel = PST("connectPrev");
	else if (typeof port === "string" && port.indexOf("player:") === 0) {
		const bid = port.slice("player:".length);
		const node = sc.nodes.find((n) => n.id === PSUI.connectNodeId);
		const idx = node && Array.isArray(node.playerBranches) ? node.playerBranches.findIndex((b) => b.id === bid) : -1;
		portLabel = PST("judgePlayerBranchPh", idx >= 0 ? idx + 1 : 1);
	}
	else if (typeof port === "string" && port.indexOf("relation:") === 0) {
		const bid = port.slice("relation:".length);
		const node = sc.nodes.find((n) => n.id === PSUI.connectNodeId);
		const br = node && Array.isArray(node.relationBranches) ? node.relationBranches.find((b) => b.id === bid) : null;
		portLabel = br ? PSRelationLabel(br.rel) : PST("judgeRelation");
	}
	else if (typeof port === "string" && port.indexOf("room:") === 0) {
		const bid = port.slice("room:".length);
		const node = sc.nodes.find((n) => n.id === PSUI.connectNodeId);
		const br = node && Array.isArray(node.roomBranches) ? node.roomBranches.find((b) => b.id === bid) : null;
		portLabel = br ? PST("judgeRoomBranchRangeLabel", br.from, br.to) : PST("judgeRoom");
	}
	else if (typeof port === "string" && port.indexOf("count:") === 0) {
		const bid = port.slice("count:".length);
		const node = sc.nodes.find((n) => n.id === PSUI.connectNodeId);
		const br = node && Array.isArray(node.countBranches) ? node.countBranches.find((b) => b.id === bid) : null;
		portLabel = br ? PST("judgeCountBranchRangeLabel", br.from, br.to) : PST("judgeCount");
	}
	else if (typeof port === "string" && port.indexOf("lottery:") === 0) {
		const bid = port.slice("lottery:".length);
		const node = sc.nodes.find((n) => n.id === PSUI.connectNodeId);
		const br = node && Array.isArray(node.lotteryBalls) ? node.lotteryBalls.find((b) => b.id === bid) : null;
		portLabel = br ? PSLotteryColorLabel(br.color) : PST("judgeLottery");
	}
	else if (port === "lotteryEmpty") {
		portLabel = PST("lotteryEmptyLabel");
	}
	if (PSUI.connectTitleEl) PSUI.connectTitleEl.textContent = PST("connectWinTitle", portLabel);
	const others = sc.nodes.filter((n) => n.id !== PSUI.connectNodeId);
	if (!others.length) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, padding: "10px", textAlign: "center" }, PSEsc(PST("connectNone"))));
		return;
	}
	others.forEach((n) => {
		const row = PSEl("div", {
			display: "flex", alignItems: "center", gap: "8px", padding: "8px", marginBottom: "6px",
			borderRadius: "8px", background: "#20263a", border: "1px solid " + PSUINodeColor(n.type), cursor: "pointer",
		});
		row.appendChild(PSEl("span", { width: "18px", fontSize: "14px", color: PSUINodeColor(n.type) }, n.type === "judge" ? "" : "▶"));
		const mid = PSEl("div", { flex: "1", minWidth: "0" });
		mid.appendChild(PSEl("div", { fontSize: "11px", color: PSUINodeColor(n.type), fontWeight: "700" }, PSEsc(PSUITypeLabel(n.type))));
		const pv = n.type === "judge" ? PSUIJudgePreview(n) : PSUINodePreview(n.text);
		mid.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT, whiteSpace: "pre-wrap", overflow: "hidden", maxHeight: "30px", wordBreak: "break-word" }, PSEsc(pv)));
		row.appendChild(mid);
		row.addEventListener("click", () => {
			const r = (PSUI.connectPort === "prev")
				? PSNodeConnectPrevious(PSUI.connectScriptId, PSUI.connectNodeId, n.id)
				: PSNodeConnect(PSUI.connectScriptId, PSUI.connectNodeId, PSUI.connectPort, n.id);
			if (r.ok) { PSUIConnectWinClose(); PSUIRenderAll(); }
			
		});
		box.appendChild(row);
	});
}

 

function PSUIWarnWinBuild() {
	if (PSUI.warnWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-warnwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "440px", maxHeight: "80vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: "#f0b3ff", fontSize: "16px" }, "!"));
	PSUI.warnTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.warnTitleEl);
	title.appendChild(PSSmallBtn("✕", PSUIWarnWinClose, { title: PST("closeTitle") }));
	win.appendChild(title);
	PSUI.warnBodyEl = PSEl("div", { padding: "12px 14px", overflowY: "auto", maxHeight: "calc(80vh - 44px)", lineHeight: "1.5", fontSize: "13px" });
	win.appendChild(PSUI.warnBodyEl);
	document.body.appendChild(win);
	PSUI.warnWin = win;
}

function PSUIWarnWinOpen(title, message) {
	PSUIWarnWinBuild();
	if (!PSUI.warnWin) return;
	if (PSUI.warnTitleEl) PSUI.warnTitleEl.textContent = title;
	if (PSUI.warnBodyEl) PSUI.warnBodyEl.textContent = message;
	PSRaiseWin(PSUI.warnWin);
	PSUI.warnWin.style.display = "block";
}

function PSUIWarnWinClose() {
	if (PSUI.warnWin) PSUI.warnWin.style.display = "none";
}

 

function PSFeedbackOpen() {
	if (PSUI.feedback?.open) return;
	const dialog=PSEl("dialog",{margin:"auto",padding:"20px",width:"420px",maxWidth:"calc(100vw - 32px)",maxHeight:"85vh",boxSizing:"border-box",overflow:"auto",background:PS_BG,color:PS_TEXT,border:"1px solid "+PS_BORDER,borderRadius:"12px",boxShadow:"0 12px 48px #0009",font:"15px/1.6 sans-serif",textAlign:"left"});
	dialog.id="ps-feedback";
	dialog.setAttribute("aria-labelledby","ps-feedback-title");
	const line=(text,style={})=>{
		const el=PSEl("div",style);
		el.textContent=text;
		dialog.appendChild(el);
		return el;
	};
	line(PSIO("反馈 PlayScript 问题","Report a PlayScript issue"),{fontSize:"18px",fontWeight:"700",marginBottom:"12px"}).id="ps-feedback-title";
	line(PSIO("在大厅选择「束缚俱乐部经典版」（女区），进入以下任一房间。","Select Bondage Club Classic and join either room."));
	line("YeS  /  YeS 2",{fontWeight:"700",fontSize:"18px",color:PS_ACCENT,margin:"5px 0 14px"});
	line(PSIO("在房间里私聊以下玩家，发送问题描述和截图。","Whisper the player below with a description of the issue and a screenshot."));
	line(PSIO("瓦缇娜  ·  #255225","瓦缇娜 (Vatina)  ·  #255225"),{fontWeight:"700",fontSize:"17px",color:PS_ACCENT,marginTop:"5px",userSelect:"text"});
	const footer=PSEl("div",{display:"flex",justifyContent:"flex-end",marginTop:"18px"});
	footer.appendChild(PSBigBtn(PST("closeBtn"),()=>dialog.close(),{bg:"#2c7a70"}));
	dialog.appendChild(footer);
	dialog.addEventListener("close",()=>{dialog.remove();if(PSUI.feedback===dialog) PSUI.feedback=null;},{once:true});
	document.body.appendChild(dialog);
	PSUI.feedback=dialog;
	dialog.showModal();
}

function PSUIConfirmBuild() {
	if (PSUI.confirmWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-confirmwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "440px", zIndex: PSNextZ(), background: PS_BG, border: "2px solid #ffffff",
		borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.75)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: "#f0b3ff", fontSize: "16px" }, "!"));
	PSUI.confirmTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.confirmTitleEl);
	win.appendChild(title);
	PSUI.confirmBodyEl = PSEl("div", { padding: "14px", lineHeight: "1.7", fontSize: "13px", maxHeight: "50vh", overflowY: "auto" });
	win.appendChild(PSUI.confirmBodyEl);
	const bar = PSEl("div", { display: "flex", justifyContent: "flex-end", gap: "8px", padding: "0 12px 12px" });
	bar.appendChild(PSBigBtn(PST("cancelBtn"), () => PSUIConfirmClose()));
	PSUI.confirmOkBtn = PSBigBtn(PST("folderPickConfirm"), () => {
		const cb = PSUI.confirmOkCb;
		PSUI.confirmCancelCb=null;
		PSUIConfirmClose();
		if (cb) { try { cb(); } catch (e) { PSErr(e); } }
	}, { bg: "#7a2c3a" });
	bar.appendChild(PSUI.confirmOkBtn);
	win.appendChild(bar);
	document.body.appendChild(win);
	PSUI.confirmWin = win;
}

function PSUIConfirmOpen(opts) {
	if (PSUI.confirmCancelCb) return false;
	opts = opts || {};
	PSUIConfirmBuild();
	if (!PSUI.confirmWin) return false;
	if (PSUI.confirmTitleEl) PSUI.confirmTitleEl.textContent = String(opts.title || "");
	if (PSUI.confirmBodyEl) PSUI.confirmBodyEl.textContent = String(opts.message || "");
	if (PSUI.confirmOkBtn) {
		PSUI.confirmOkBtn.textContent = String(opts.confirmLabel || PST("folderPickConfirm"));
		PSUI.confirmOkBtn.style.background = opts.danger === false ? "#2c7a70" : "#7a2c3a";
	}
	PSUI.confirmCancelCb=opts.onCancel || null;
	PSUI.confirmOkCb = (typeof opts.onConfirm === "function") ? opts.onConfirm : null;
	PSUI.confirmWin.style.display = "block";
	return true;
}

function PSUIConfirmClose() {
	if (PSUI.confirmWin) PSUI.confirmWin.style.display = "none";
	PSUI.confirmOkCb = null;
	const cancel=PSUI.confirmCancelCb;
	PSUI.confirmCancelCb=null;
	if (cancel) cancel();
}

 

 
function PSItemScriptCount() {
	if (!PSStore.state || !Array.isArray(PSStore.state.scripts)) return 0;
	let n = 0;
	for (const s of PSStore.state.scripts) if (s && s.kind === "item") n++;
	return n;
}

 
function PSUIClearAll() {
	if (!PSStore.state) return { ok: false, why: "nostate" };
	const n = PSItemScriptCount();
	if (n > 0) {
		PSUIConfirmOpen({
			title: PST("clearItemTitle"),
			message: PST("clearItemBody", n),
			confirmLabel: PST("clearItemConfirm"),
			onConfirm: () => { PSClearAll(); PSUIRenderAll(); },
		});
		return { ok: false, confirm: true, count: n };
	}
	PSClearAll();
	PSUIRenderAll();
	return { ok: true, count: 0 };
}

 

function PSSourceLabel(id) {
	const name=PSCharDisplayName(PSCharObjectOf(id));
	return name && name!=="#"+id ? name+" (#"+id+")" : "#"+id;
}
function PSPackageSource(body,owner) {
	const list=Array.isArray(body.items)?body.items:[];
	const names=list.map(it=>{
		if (!it?.assetName) return "";
		let name=String(it.assetName);
		try { name=AssetGet(Player.AssetFamily,it.group,name)?.Description || name; } catch {}
		return (it.craft?String(it.craft)+" - ":"")+name;
	}).filter(Boolean);
	return PSSourceLabel(owner)+(names.length?PSIO(" 的「"," · “")+names.join("、")+PSIO("」","”"):"");
}
function PSUIAskAcceptBuild() {
	if (PSUI.askWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-askwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "min(480px,94vw)", maxHeight:"90vh", overflowY:"auto", zIndex: PSNextZ(), background: PS_BG, border: "2px solid #ffffff",
		borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflowX: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	title.appendChild(PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" }, PSEsc(PST("askTitle"))));
	win.appendChild(title);
	PSUI.askBodyEl = PSEl("div", { overflowWrap:"anywhere",padding: "12px 14px", lineHeight: "1.7", fontSize: "13px" });
	win.appendChild(PSUI.askBodyEl);
	const bar = PSEl("div", { display:"flex", flexWrap:"wrap", justifyContent:"flex-end", gap: "8px", padding: "0 12px 12px" });
	bar.appendChild(PSBigBtn(PST("askReject"), () => PSUIAskAnswer("rejected"), { bg: "#7a2c3a" }));
	bar.appendChild(PSBigBtn(PST("askPassive"), () => PSUIAskAnswer("passive")));
	bar.appendChild(PSBigBtn(PST("askAccept"), () => PSUIAskAnswer("ok"), { bg: "#2c7a70" }));
	const trust=PSBigBtn(PSIO("接收并以后都不再询问该来源","Accept and remember this sender"),()=>PSUIAskAnswer("trust"),{bg:"#345475"});
	trust.style.width="100%";
	bar.appendChild(trust);
	win.appendChild(bar);
	document.body.appendChild(win);
	PSUI.askWin = win;
}

function PSUIAskAcceptNext() {
	if (!PSUI.askWin) return;
	if (!Array.isArray(PSUI.askQueue)) PSUI.askQueue = [];
	if (!PSUI.askQueue.length) {
		PSUI.askWin.style.display = "none";
		PSUI.askCurrent = null;
		return;
	}
	PSUI.askCurrent = PSUI.askQueue[0];
	const body = PSUI.askCurrent.body || {};
	const n = Array.isArray(body.scripts) ? body.scripts.length : 0;
	if (PSUI.askBodyEl) {
		PSUI.askBodyEl.textContent = PST("askBody", String(body.name || PST("pkgUntitled")), PSPackageSource(body,PSUI.askCurrent.owner), n);
	}
	PSRaiseWin(PSUI.askWin);
	PSUI.askWin.style.display = "block";
}

function PSUIAskAnswer(ans) {
	if (!Array.isArray(PSUI.askQueue)) PSUI.askQueue = [];
	const item = PSUI.askQueue.shift();
	if (ans==="trust" && item) {
		PSTrustSource(item.owner,true);
		ans="ok";
		if (PSUI.recvWin?.style.display==="block") PSUIRecvWinRender();
	}
	PSUI.askCurrent = null;
	if (PSUI.askWin) PSUI.askWin.style.display = "none";
	if (item && typeof item.cb === "function") {
		try { item.cb(ans); } catch (e) { PSErr(e); }
		
		if (PSSettings().trustedSources.includes(item.owner)) {
			const same=PSUI.askQueue.filter(q=>q.owner===item.owner);
			PSUI.askQueue=PSUI.askQueue.filter(q=>q.owner!==item.owner);
			for (const q of same) try {q.cb("ok");} catch(e) {PSErr(e);}
		}
	}
	PSUIAskAcceptNext();
}

 

function PSUIRecvWinBuild() {
	if (PSUI.recvWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-recvwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "min(480px,94vw)", maxHeight: "80vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,.7)",
		display: "none", color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	PSUI.recvTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" }, PSEsc(PST("recvTitle")));
	title.appendChild(PSUI.recvTitleEl);
	title.appendChild(PSSmallBtn("✕", () => PSUIRecvWinClose(), { title: PST("closeTitle") }));
	win.appendChild(title);
	PSUI.recvBodyEl = PSEl("div", { padding: "10px 12px 14px", overflowY: "auto", maxHeight: "calc(80vh - 44px)" });
	win.appendChild(PSUI.recvBodyEl);
	document.body.appendChild(win);
	PSUI.recvWin = win;
}

 
function PSUIVarWinOpen() {
	const overlay = PSEl("div", { position: "fixed", inset: "0", background: "rgba(0,0,0,0.65)", zIndex: PSNextZ(), display: "flex", alignItems: "center", justifyContent: "center" });
	const box = PSEl("div", { background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "10px", padding: "14px", width: "min(92vw, 560px)", maxHeight: "82vh", overflowY: "auto", color: "#fff", fontFamily: "sans-serif" });
	const close = () => { try { document.body.removeChild(overlay); } catch (e) {   } };
	box.appendChild(PSEl("div", { fontSize: "16px", fontWeight: "700", marginBottom: "8px" }, PSEsc(PST("varsTitle"))));
	let total = 0;
	const addSection = (title, store, scopeLabel) => {
		const keys = Object.keys(store || {}).filter((k) => k !== "__proto__");
		if (!keys.length) return;
		total += keys.length;
		box.appendChild(PSEl("div", { fontSize: "12px", fontWeight: "700", color: "#8fd3ff", margin: "8px 0 4px" }, PSEsc(title + " · " + scopeLabel)));
		keys.sort().forEach((k) => {
			const row = PSEl("div", { display: "flex", gap: "8px", alignItems: "center", padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" });
			row.appendChild(PSEl("div", { flex: "1", minWidth: "0", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis" }, PSEsc(k)));
			row.appendChild(PSEl("div", { width: "70px", textAlign: "right", fontSize: "12px", color: "#9fd8a0" }, PSEsc(String(Number(store[k]) || 0))));
			row.appendChild(PSEl("div", { width: "110px", textAlign: "right", fontSize: "11px", color: PS_TEXT_DIM }, PSEsc(scopeLabel)));
			const del = PSEl("button", { padding: "2px 7px", fontSize: "11px", background: "#7a3d4a", color: "#fff", border: "0", borderRadius: "5px", cursor: "pointer" }, PSEsc(PST("varDeleteBtn")));
			del.addEventListener("click", () => {
				try { delete store[k]; } catch (e) {   }
				PSStore.requestSave();
				close();
				PSUIVarWinOpen();
			});
			row.appendChild(del);
			box.appendChild(row);
		});
	};
	if (typeof PSRuns !== "undefined" && PSRuns.size) {
		for (const [key, A] of PSRuns) {
			if (!A) continue;
			addSection(PST("varsRunOf", A.name || key), A.vars, PST("varScopeRun"));
		}
	}
	for (const sc of (PSStore.state && Array.isArray(PSStore.state.scripts) ? PSStore.state.scripts : [])) {
		addSection(sc.name || sc.id, sc.vars, PST("varScopeScript"));
	}
	for (const f of (PSStore.state && Array.isArray(PSStore.state.folders) ? PSStore.state.folders : [])) {
		addSection(f.name || f.id, f.vars, PST("varScopeFolder"));
	}
	addSection(PST("varScopeGlobal"), PSStore.state ? PSStore.state.vars : null, PST("varScopeGlobal"));
	if (!total) box.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, margin: "8px 0" }, PSEsc(PST("varsEmpty"))));
	const btns = PSEl("div", { display: "flex", justifyContent: "flex-end", marginTop: "10px" });
	const ok = PSEl("button", { padding: "8px 12px", background: "#4ea1ff", color: "#10141f", border: "0", borderRadius: "8px", cursor: "pointer", fontWeight: "700" }, PSEsc(PST("closeBtn")));
	ok.addEventListener("click", close);
	btns.appendChild(ok);
	box.appendChild(btns);
	overlay.appendChild(box);
	overlay.addEventListener("click", (ev) => { if (ev && ev.target === overlay) close(); });
	try { document.body.appendChild(overlay); } catch (e) {   }
}

function PSUIRecvWinOpen() {
	PSUIRecvWinBuild();
	if (!PSUI.recvWin) return;
	PSUIRecvWinRender();
	PSRaiseWin(PSUI.recvWin);
	PSUI.recvWin.style.display = "block";
}

function PSUIRecvWinClose() {
	if (PSUI.recvWin) PSUI.recvWin.style.display = "none";
}

function PSUIRecvWinRender() {
	const box = PSUI.recvBodyEl;
	if (!box) return;
	box.innerHTML = "";
	const st = PSSettings();
	box.appendChild(PSEl("div", { fontWeight: "700", color: PS_ACCENT, marginBottom: "6px" }, PSEsc(PST("recvMode"))));
	const modes = [
		["semi", "recvSemi"], ["auto", "recvAuto"], ["manual", "recvManual"],
		["reject", "recvReject"], ["passive", "recvPassive"],
	];
	for (const pair of modes) {
		const row = PSEl("label", { display: "flex", alignItems: "flex-start", gap: "8px", padding: "6px 8px", marginBottom: "4px", borderRadius: "8px", background: st.acceptMode === pair[0] ? "#2c3452" : "#20263a", border: "1px solid " + (st.acceptMode === pair[0] ? PS_ACCENT : PS_BORDER), cursor: "pointer", fontSize: "13px" });
		const radio = document.createElement("input");
		radio.type = "radio";
		radio.name = "ps-accept-mode";
		radio.checked = st.acceptMode === pair[0];
		radio.style.marginTop = "2px";
		radio.addEventListener("change", () => { if (radio.checked) { PSSetAcceptMode(pair[0]); PSUIRecvWinRender(); } });
		row.appendChild(radio);
		row.appendChild(PSEl("span", { lineHeight: "1.5" }, PSEsc(PST(pair[1]))));
		box.appendChild(row);
	}
	if (st.trustedSources.length) {
		box.appendChild(PSEl("div",{margin:"10px 0",color:PS_ACCENT},PSIO("免询问来源（仅接收剧本包）","Remembered senders (packages only)")));
		for (const id of st.trustedSources) {
			const row=PSEl("div",{display:"flex",gap:"8px",alignItems:"center",marginBottom:"6px"});
			row.appendChild(PSEl("span",{flex:"1",overflowWrap:"anywhere"},PSEsc(PSSourceLabel(id))));
			row.appendChild(PSSmallBtn(PSIO("取消免询问","Forget"),()=>{PSTrustSource(id,false);PSUIRecvWinRender();}));
			box.appendChild(row);
		}
	}
	const policy=PSEl("div",{margin:"12px 0",padding:"10px",background:"#20263a",borderRadius:"8px"});
	const labels=[
		["手动 · 除临时应用外每次询问","Manual · Ask except for temporary changes"],
		["半自动 · 与半自动接收使用相同的关系判断","Semi-auto · Same relationship rules as packages"],
		["自动 · 允许执行","Automatic · Allow changes"],
		["拒绝 · 跳过整个节点","Reject · Skip the node"],
		["仅服装 · 跳过所有道具","Clothing only · Skip items"],
		["仅道具 · 跳过所有服装","Items only · Skip clothing"]
	];
	const title=PSIO("服装道具变更许可","Appearance permissions");
	policy.appendChild(PSEl("div",{color:PS_ACCENT,fontWeight:"700",marginBottom:"8px"},title));
	const pick=PSUISelect(st.receiveOutfit,PS_RECEIVE_OUTFIT.map((v,i)=>'<option value="'+v+'">'+PSEsc(PSIO(...labels[i]))+'</option>').join(""),PSSetReceiveOutfit);
	pick.id="ps-receive-outfit";pick.setAttribute("aria-label",title);pick.style.width="100%";
	policy.appendChild(pick);
	policy.appendChild(PSEl("div",{fontSize:"12px",color:PS_TEXT_DIM,lineHeight:"1.5",marginTop:"6px"},PSIO("临时应用无需询问，仍遵守拒绝和类别限制。移除绑定道具后自动还原。免询问来源仅适用于收包。","Temporary changes skip prompts, respect rejection and category limits, and revert on removal. Remembered senders apply to packages only.")));
	box.appendChild(policy);
	const capRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", margin: "10px 0 12px" });
	capRow.appendChild(PSEl("span", { fontSize: "13px", color: PS_TEXT_DIM }, PSEsc(PST("recvMaxPack"))));
	const capInp = document.createElement("input");
	capInp.type = "number";
	capInp.min = "1024";
	capInp.max = String(PS_MAX_PACK_CHARS);
	capInp.step = "1";  
	capInp.value = String(st.maxPackChars);
	PSStyle(capInp, { width: "96px", padding: "5px 7px", fontSize: "13px", borderRadius: "6px", background: "#10141f", color: PS_TEXT, border: "1px solid " + PS_BORDER, fontFamily: "sans-serif" });
	capInp.addEventListener("change", () => { PSSetMaxPackChars(capInp.value); PSUIRecvWinRender(); });
	capRow.appendChild(capInp);
	box.appendChild(capRow);
	const cleanRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", margin: "0 0 10px" });
	const cleanCb = document.createElement("input");
	cleanCb.type = "checkbox";
	cleanCb.checked = PSSettings().itemAutoClean !== false;
	cleanCb.addEventListener("change", () => { PSSetItemAutoClean(cleanCb.checked); PSUIRecvWinRender(); });
	cleanRow.appendChild(cleanCb);
	cleanRow.appendChild(PSEl("span", { fontSize: "13px", color: PS_TEXT_DIM }, PSEsc(PST("itemAutoCleanLabel"))));
	box.appendChild(cleanRow);
	if (PSSettings().itemAutoClean === false) {
		const keepRow = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", margin: "0 0 12px" });
		keepRow.appendChild(PSEl("span", { fontSize: "13px", color: PS_TEXT_DIM }, PSEsc(PST("recvKeepDays"))));
		const keepInp = document.createElement("input");
		keepInp.type = "number";
		keepInp.min = "0";
		keepInp.max = "3650";
		keepInp.step = "1";
		keepInp.value = String(PSSettings().itemKeepDays || 0);
		PSStyle(keepInp, { width: "88px", padding: "5px 7px", fontSize: "13px", borderRadius: "6px", background: "#10141f", color: "#ffffff", border: "1px solid " + PS_BORDER });
		keepInp.addEventListener("change", () => { PSSetItemKeepDays(keepInp.value); PSUIRecvWinRender(); });
		keepRow.appendChild(keepInp);
		box.appendChild(keepRow);
	}

	box.appendChild(PSEl("div", { fontWeight: "700", color: PS_ACCENT, margin: "10px 0 6px" }, PSEsc(PST("recvPkgs"))));
	const pkgs = PSPackages();
	if (!pkgs.length) {
		box.appendChild(PSEl("div", { color: PS_TEXT_DIM, fontSize: "13px", padding: "6px 2px" }, PSEsc(PST("recvNoPkg"))));
		return;
	}
	for (const p of pkgs.slice()) {
		const row = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px", marginBottom: "6px", borderRadius: "8px", background: "#20263a", border: "1px solid " + PS_BORDER });
		const mid = PSEl("div", { flex: "1", minWidth: "0" });
		mid.appendChild(PSEl("div", { fontSize: "13px", fontWeight: "700" }, PSEsc(p.name || PST("pkgUntitled"))));
		mid.appendChild(PSEl("div", { fontSize: "11px", color: PS_TEXT_DIM }, PSEsc(PST("pkgFrom", PSSourceLabel(p.owner || 0))) + " · " + PSEsc(PST("pkgScripts", (p.scripts || []).length))));
		const stored = (PSStore.state.syncedPackages || []).includes(p.pkgId);
		mid.appendChild(PSEl("div", { fontSize: "11px", color: stored ? "#8fd3ff" : "#ffc478" },
			PSEsc(PST(stored ? (PSStore.packageQueued ? "recvQueued" : "recvCloud") : "recvLocalOnly"))));
		const binds = (Array.isArray(p.items) ? p.items : []).map((it) => String(it.assetName || "") + (it.craft ? ("（" + it.craft + "）") : "")).filter(Boolean);
		if (binds.length) mid.appendChild(PSEl("div", { fontSize: "11px", color: "#8fd3ff" }, PSEsc(PST("pkgBound", binds.join("、")))));
		row.appendChild(mid);
		row.appendChild(PSSmallBtn(PST("recvRemove"), () => {
			if (confirm(PST("recvRemoveConfirm"))) { PSPkgRemove(p.pkgId); PSUIRecvWinRender(); }
		}, { bg: "#7a2c3a" }));
		box.appendChild(row);
		const scripts = (Array.isArray(p.scripts) ? p.scripts : []).map((id) => PSFindScript(id)).filter(Boolean);
		for (const sc of scripts) {
			const sub = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "4px 8px 4px 20px", marginTop: "-2px", marginBottom: "4px", fontSize: "12px", color: PS_TEXT_DIM });
			sub.appendChild(PSEl("span", { flex: "1", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, PSEsc(sc.name || sc.id) + (sc.itemNoItem ? " · " + PST("pkgNoItem") : "")));
			sub.appendChild(PSSmallBtn(PST("pkgScriptUninstall"), () => {
				if (!confirm(PST("pkgScriptUninstallConfirm", sc.name || sc.id))) return;
				PSPkgRemoveScript(p.pkgId, sc.id);
				PSUIRecvWinRender();
			}, { bg: "#5a3340" }));
			box.appendChild(sub);
		}
	}
}

 

function PSUICloudWinBuild() {
	if (PSUI.cloudWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-cloudwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "440px", maxHeight: "80vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER, userSelect: "none" });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	PSUI.cloudTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.cloudTitleEl);
	title.appendChild(PSSmallBtn("✕", PSUICloudWinClose, { title: PST("closeTitle") }));
	win.appendChild(title);
	PSUI.cloudBodyEl = PSEl("div", { padding: "12px 14px", overflowY: "auto", maxHeight: "calc(80vh - 44px)" });
	win.appendChild(PSUI.cloudBodyEl);
	document.body.appendChild(win);
	PSUI.cloudWin = win;
}

function PSUICloudWinOpen() {
	PSUICloudWinBuild();
	if (!PSUI.cloudWin) return;
	PSRaiseWin(PSUI.cloudWin);
	PSUI.historyOpen = !!PSStore.conflict;
	PSUI.cloudWin.style.width = "min(480px, 94vw)";
	PSUI.cloudWin.style.display = "block";
	PSUICloudWinRender();
}

function PSUICloudWinClose() {
	if (PSUI.cloudWin) PSUI.cloudWin.style.display = "none";
}

 

function PSUICloudDetailWinBuild() {
	if (PSUI.cloudDetailWin || typeof document === "undefined" || !document.body) return;
	const win = document.createElement("div");
	win.id = "ps-clouddetailwin";
	PSStyle(win, {
		position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
		width: "min(760px, 94vw)", maxHeight: "90vh", zIndex: PSNextZ(), background: PS_BG,
		border: "2px solid #ffffff", borderRadius: "10px",
		boxShadow: "0 8px 40px rgba(0,0,0,.7)", display: "none",
		color: PS_TEXT, fontFamily: "sans-serif", fontSize: "14px", overflow: "hidden",
	});
	const title = PSEl("div", { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "#141826", borderBottom: "1px solid " + PS_BORDER, userSelect: "none" });
	title.appendChild(PSEl("span", { color: PS_ACCENT, fontSize: "16px" }, "▶"));
	PSUI.cloudDetailTitleEl = PSEl("span", { fontWeight: "700", fontSize: "14px", flex: "1" });
	title.appendChild(PSUI.cloudDetailTitleEl);
	title.appendChild(PSSmallBtn("✕", PSUICloudDetailWinClose, { title: PST("closeTitle") }));
	win.appendChild(title);
	PSUI.cloudDetailBodyEl = PSEl("div", { padding: "12px 14px", overflowY: "auto", maxHeight: "calc(80vh - 44px)" });
	win.appendChild(PSUI.cloudDetailBodyEl);
	document.body.appendChild(win);
	PSUI.cloudDetailWin = win;
}

function PSUICloudDetailWinOpen() {
	PSUICloudDetailWinBuild();
	if (!PSUI.cloudDetailWin) return;
	PSRaiseWin(PSUI.cloudDetailWin);
	PSUI.cloudDetailWin.style.display = "block";
	PSUICloudDetailWinRender();
}

function PSUICloudDetailWinClose() {
	if (PSUI.cloudDetailWin) PSUI.cloudDetailWin.style.display = "none";
}

 

function PSUIDownloadText(filename, text, mime = "text/markdown;charset=utf-8") {
	try {
		if (typeof document === "undefined" || typeof Blob === "undefined") return false;
		const blob = new Blob([text], { type: mime });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		setTimeout(() => { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 0);
		return true;
	} catch (e) { PSErr("导出文件失败", e); return false; }
}

function PSUIPickTextFile(cb) {
	try {
		if (typeof document === "undefined" || typeof FileReader === "undefined") return;
		const inp = document.createElement("input");
		inp.type = "file";
		inp.accept = ".md,.txt,text/markdown,text/plain";
		inp.style.display = "none";
		document.body.appendChild(inp);
		inp.addEventListener("change", () => {
			const f = inp.files && inp.files[0];
			if (!f) { inp.remove(); return; }
			const r = new FileReader();
			r.onload = () => { try { cb(String(r.result || ""), f.name); } catch (e) { PSErr("读取文件失败", e); } inp.remove(); };
			r.onerror = () => { PSErr("读取文件失败"); inp.remove(); };
			r.readAsText(f, "utf-8");
		});
		inp.click();
	} catch (e) { PSErr("选择文件失败", e); }
}

function PSCloudDetailEntry(key) {
	return PSCloudDetailEntries().find((x) => x.key === key) || null;
}

const PSDetailType=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
const PSDetailLocal=()=>PSStore.baseKey()+":detailRollback";

function PSDetailWritable(top,sub) {
	if (top==="Description" && sub==null) return true;
	return PSDetailGroups.includes(top) && typeof sub==="string" && sub.trim() && sub.length<=256 && !Object.hasOwn(Object.prototype,sub) && sub!=="prototype" && !/[.$\x00-\x1f]/.test(sub)
		&& !PSDetailShard.test(sub) && !PSDetailNative(top,sub);
}


function PSDetailArchive(entries) {
	const rows=entries.map(e=>{
		PSIOCheck(!e.broken && e.value!==undefined,"分片损坏或数据缺失","Broken partition or missing value",e.key);
		return {key:e.key,type:PSDetailType(e.value),raw:e.value};
	});
	const doc={app:"PlayScript-storage",version:2,plugin:PS_VERSION,account:PSStore.accountNum,at:new Date().toISOString(),rows};
	const hash=PSPkgHash(JSON.stringify(doc));
	return JSON.stringify({...doc,hash});
}

function PSDetailDownload(archive) {
	const doc=JSON.parse(archive),rows=doc.rows;
	const name=rows.length===1 ? rows[0].key.replace(/[^A-Za-z0-9_.-]+/g,"_") : "all";
	const md=["# PlayScript · "+PSIO("在线存储备份","Online storage backup"),"",
		"UID #"+doc.account+" · "+doc.plugin+" · "+doc.at+" · "+rows.length+" "+PSIO("项","entries"),
		PSIO("包含私人数据，请妥善保存。恢复时只读取原始数据区。","Private data. Keep safe. Only the raw section is restored."),
		"","~~~playscript-storage",archive,"~~~","", "## "+PSIO("可读预览","Readable preview")];
	for (const r of rows) {
		const d=PSCloudDetailDecode(r.raw);
		md.push("",JSON.stringify(r.key)+" · "+r.type+" · "+PSDetailBytes(r.raw)+" B · "+d.encoding,"~~~json",JSON.stringify(d.value,null,2),"~~~");
	}
	if (!PSUIDownloadText("PlayScript-"+doc.account+"-"+name+".md",md.join("\n")+"\n")) PSToast(PSIO("下载失败","Download failed"));
}

function PSCloudDetailExport(key) {
	try {
		let entries=PSCloudDetailEntries().filter(e=>key ? e.key===key :
			(e.group!=="BC" || e.top==="Description" && !!PSBioUnpack(PSDetailDescription(e.value))));
		if (!key && entries.some(e=>e.broken)) {
			const names=entries.filter(e=>e.broken).map(e=>e.key).join("\n");
			if (!confirm(PSIO("下列分区损坏，仅导出其余数据？","Skip damaged partitions and export the rest?")+"\n"+names)) return;
			entries=entries.filter(e=>!e.broken);
		}
		PSIOCheck(entries.length,"没有可导出的插件数据","No plugin data available");
		PSDetailDownload(PSDetailArchive(entries));
	} catch(err) { PSToast(err.message); }
}

function PSDetailRead(text) {
	const marker=/^~~~playscript-storage\r?\n([^\r\n]+)\r?\n~~~\r?$/m.exec(text);
	if (marker) {
		const {hash,...doc}=JSON.parse(marker[1]);
		PSIOCheck(doc.app==="PlayScript-storage" && doc.version===2 && hash===PSPkgHash(JSON.stringify(doc))
			&& Array.isArray(doc.rows) && doc.rows.length && new Set(doc.rows.map(r=>r.key)).size===doc.rows.length
			&& doc.rows.every(r=>typeof r.key==="string" && Object.hasOwn(r,"raw") && r.type===PSDetailType(r.raw)),
			"备份校验失败或版本不支持","Invalid checksum or unsupported backup");
		PSIOCheck(doc.account===PSStore.accountNum,"备份 UID 与当前账号不符","Backup UID differs from current account");
		return doc;
	}
	const b=PSCloudDetailParseBackup(text);
	PSIOCheck(!text.includes("~~~playscript-storage") && b?.key && b.encoding && /^# PlayScript 在线存储备份\r?$/m.test(text.replace(/^\uFEFF/,"")),
		"旧备份缺少原始键名或编码","Missing legacy backup key or encoding");
	PSIOCheck(/^(?:object|plain|json|desc|d3|(?:u|c|z|p|lz-base64|lz-utf16)(?:-string)?)$/.test(b.encoding),
		"未知备份编码","Unknown backup encoding");
	return {version:1,rows:[{key:b.key,raw:PSCloudDetailEncode(b.value,b.encoding)}]};
}


function PSCloudDetailParseMd(text) {
	try {
		let s = String(text || "");
		if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
		const m = /```json\s*\r?\n([\s\S]*?)\r?\n```/.exec(s);
		if (m) return JSON.parse(m[1]);
		const bare = s.trim().replace(/^```[a-zA-Z]*\r?\n?/, "").replace(/\r?\n?```$/, "");
		return JSON.parse(bare);
	} catch (e) { return null; }
}

 
function PSCloudDetailParseBackup(text) {
	const value = PSCloudDetailParseMd(text);
	if (value===null && !/\x60{3}json\s*\r?\nnull\r?\n\x60{3}/.test(text)) return null;
	const s = String(text || "").replace(/^\uFEFF/, "");
	const m = /^- 编码: (.+?)\s*$/m.exec(s);
	const key=/^- 键: ([^\r\n]+)\r?$/m.exec(s);
	return {value,key:key?.[1],encoding:m?.[1].trim()};
}

 
function PSCloudDetailDecode(v) {
	if (typeof v !== "string") return { value: v, encoding: "object" };
	if (v.startsWith("d3:")) {
		try { return { value: PSCodecDecode(v,"d3"), encoding:"d3" }; } catch (e) {   }
	}
	
	try {
		if (v.length > 0 && v.charCodeAt(0) === 9580 && typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromUTF16 === "function") {
			const d = LZString.decompressFromUTF16(v.slice(1));
			if (d != null && d !== "") return { value: d, encoding: "desc" };
		}
	} catch (e) {   }
	
	try {
		if (v.indexOf("u:") === 0 && typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromUTF16 === "function") {
			const d = LZString.decompressFromUTF16(v.slice(2));
			if (d != null && d !== "") {
				try { return { value: JSON.parse(d), encoding: "u" }; } catch (e) { return { value: d, encoding: "u-string" }; }
			}
		}
	} catch (e) {   }
	try {
		if ((v.indexOf("c:") === 0 || v.indexOf("z:") === 0) && typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
			const d = LZString.decompressFromBase64(v.slice(2));
			if (d != null && d !== "") {
				try { return { value: JSON.parse(d), encoding:v[0] }; } catch (e) { return { value: d, encoding:v[0]+"-string" }; }
			}
		}
	} catch (e) {   }
	try {
		if (v.indexOf("p:") === 0 && typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
			const d = LZString.decompressFromBase64(PSDeobfuscate(v.slice(2)));
			if (d != null && d !== "") {
				try { return { value: JSON.parse(d), encoding: "p" }; } catch (e) { return { value: d, encoding: "p-string" }; }
			}
		}
	} catch (e) {   }
	try {
		const obj = JSON.parse(v);
		return { value: obj, encoding: "json" };
	} catch (e) {   }
	try {
		if (/^[A-Za-z0-9+/=]+$/.test(v) && typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromBase64 === "function") {
			const d = LZString.decompressFromBase64(v);
			if (d != null && d !== "" && typeof LZString.compressToBase64 === "function" && LZString.compressToBase64(d) === v) {
				try { return { value: JSON.parse(d), encoding: "lz-base64" }; }
				catch (e2) { return { value: d, encoding: "lz-base64-string" }; }
			}
		}
	} catch (e) {   }
	try {
		if (typeof LZString !== "undefined" && LZString && typeof LZString.decompressFromUTF16 === "function" && typeof LZString.compressToUTF16 === "function") {
			const d = LZString.decompressFromUTF16(v);
			if (d != null && d !== "" && LZString.compressToUTF16(d) === v) {
				try { return { value: JSON.parse(d), encoding: "lz-utf16" }; }
				catch (e2) { return { value: d, encoding: "lz-utf16-string" }; }
			}
		}
	} catch (e) {   }
	return { value: v, encoding: "plain" };
}

 
function PSCloudDetailEncode(value, encoding) {
	try {
		if (encoding === "object") return value;
		if (encoding === "d3") return PSCodecEncode(value,"d3") || PSStore.encodeCloud(value);
		if (encoding === "json") return JSON.stringify(value);
		const json = typeof value === "string" ? value : JSON.stringify(value);
		if (encoding === "desc") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToUTF16 !== "function") return value;
			return String.fromCharCode(9580) + LZString.compressToUTF16(json);
		}
		if (encoding === "u" || encoding === "u-string") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToUTF16 !== "function") return value;
			return "u:" + LZString.compressToUTF16(json);
		}
		if (encoding === "c" || encoding === "c-string" || encoding === "z" || encoding === "z-string") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToBase64 !== "function") return value;
			return (encoding.startsWith("z")?"z:":"c:") + LZString.compressToBase64(json);
		}
		if (encoding === "p" || encoding === "p-string") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToBase64 !== "function") return value;
			return "p:" + PSObfuscate(LZString.compressToBase64(json));
		}
		if (encoding === "lz-base64" || encoding === "lz-base64-string") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToBase64 !== "function") return value;
			return LZString.compressToBase64(json);
		}
		if (encoding === "lz-utf16" || encoding === "lz-utf16-string") {
			if (typeof LZString === "undefined" || !LZString || typeof LZString.compressToUTF16 !== "function") return value;
			return LZString.compressToUTF16(json);
		}
	} catch (e) {   }
	return value;
}


function PSDetailNext(key,value) {
	const st=PSStore,cur=st.state;
	const check=(ok)=>PSIOCheck(ok,"分区无效、超限或与现有剧本冲突","Invalid partition, size limit or script conflict");
	let next;
	if (key===st.cacheKey) {
		const copy=st.readCache(value);
		check(copy && !copy.partition);
		return null;
	}
	if (key===st.cloudKey) {
		const main=st.readCloud(value);
		check(main && !main.partition && !main.packages.length && !main.scripts.some(s=>s.pkgId || s.cloudBio)
			&& !main.folders.some(f=>f.kind==="hidden"));
		next={...cur,...main,scripts:main.scripts.concat(cur.scripts.filter(s=>s.pkgId || s.cloudBio || PSScriptHidden(s))),
			folders:main.folders.concat(cur.folders.filter(f=>f.kind==="hidden")),packages:cur.packages,
			itemMarks:cur.itemMarks,itemResume:cur.itemResume,itemFolderVars:cur.itemFolderVars,syncedPackages:cur.syncedPackages || [],
			pendingBio:cur.pendingBio,bioBase:cur.bioBase,pendingCloud:!!cur.pendingCloud};
	} else if (key===st.receivedKey) {
		const part=st.joinReceived(cur,{[key]:value});
		check(part);
		const synced=new Set(cur.syncedPackages || []);
		const keep=cur.packages.filter(p=>!synced.has(p.pkgId));
		check(!keep.some(p=>part.packages.some(q=>q.pkgId===p.pkgId)));
		const ids=new Set(keep.map(p=>p.pkgId)), scripts=new Set(keep.flatMap(p=>p.scripts));
		next={...part,syncedPackages:part.packages.map(p=>p.pkgId),packages:part.packages.concat(keep),
			scripts:part.scripts.concat(cur.scripts.filter(s=>ids.has(s.pkgId))),
			folders:part.folders.concat(cur.folders.filter(f=>keep.some(p=>p.folderId===f.id))),
			itemFolderVars:keep.length?{...cur.itemFolderVars,...part.itemFolderVars}:part.itemFolderVars};
		for (const [fp,m] of Object.entries(cur.itemMarks)) if (ids.has(m?.pkg)) next.itemMarks[fp]=m;
		for (const id of scripts) if (cur.itemResume[id]) next.itemResume[id]=cur.itemResume[id];
	} else if (key==="Description") {
		const desc=PSDetailDescription(value);
		check(desc!=null && desc.length<=PS_BIO_MAX);
		const bio=PSBioUnpack(desc);
		check(bio || !desc.includes(PS_BIO_START) && !desc.includes(PS_BIO_MARK));
		if (!bio && !cur.scripts.some(s=>s.cloudBio)) return null;
		const restored=st.readCloud(JSON.stringify({v:1,scripts:bio || [],folders:cur.folders}));
		check(restored && !restored.scripts.some(s=>s.pkgId));
		next={...cur,scripts:cur.scripts.filter(s=>!s.cloudBio).concat(restored.scripts.map(s=>({...s,cloudBio:true}))),pendingBio:false};
	} else return null;
	check(next.scripts.length<=PS_MAX_SCRIPTS && next.folders.length<=PS_MAX_FOLDERS);
	PSIOUnique(next.scripts,"Scripts");
	PSIOUnique(next.folders,"Folders");
	next.revision=Math.max(cur.revision || 0,next.revision || 0);
	return next;
}

function PSDetailPlan(row,target) {
	const st=PSStore;
	PSIOCheck(st.canSync() && (!st.lastLoginData?.MemberNumber || st.lastLoginData.MemberNumber===st.accountNum) && Player.CharacterID && (typeof ServerSocket==="undefined" || ServerSocket?.connected),
		"同步暂停，请连接并在登录前加载插件","Sync paused. Connect and load the plugin before login");
	PSIOCheck(!target || row.key===target,"备份键名与所选项目不符","Backup key does not match the selected row");
	const key=row.key==="PlayScriptData" ? "ExtensionSettings.PlayScriptData" : row.key;
	const [top,sub=null,...extra]=key.split(".");
	PSIOCheck(!extra.length && PSDetailWritable(top,sub),"该字段只读或键名无效","Read-only field or invalid key");
	const ext=top==="ExtensionSettings",own=ext && PSDetailOwn(sub);
	const value=row.key==="PlayScriptData" && PSIOObject(row.raw)?JSON.stringify(row.raw):row.raw;
	const old=PSCloudDetailEntry(key);
	PSIOCheck(!old || old.top===top && old.sub===sub,"键名冲突","Ambiguous key");
	PSIOCheck(!old?.broken && (old || ext || top==="Description"),"原始项目缺失或分片损坏","Missing original entry or damaged partition");
	PSIOCheck(value!==undefined && (!old || old.value==null || PSDetailType(old.value)===PSDetailType(value)),
		"数据类型不匹配","Incompatible data type");
	const data=PSDetailSource(),before=data[top];
	if (own && sub===st.receivedKey) PSIOCheck(st.readCloud(st.partitionRaw(before,st.cloudKey)),
		"请先恢复自有主存档","Restore the main archive first");
	const next=own || top==="Description" ? PSDetailNext(sub || top,value) : null;
	let update=sub ? {...before,[sub]:value} : value;
	if (own) {
		const plan=st.partitionPlan(before || {},sub,value);
		PSIOCheck(!plan.reason,"分区上限、账号保护线或消息限制","Partition, account or packet limit",plan.reason);
		update=plan.after;
	} else {
		const packet=ext?{[key]:value}:{[top]:update};
		PSIOCheck(PSUTF8Bytes("42"+JSON.stringify(["AccountUpdate",packet]))<=PSCloudLimit(),"超过消息上限","Packet limit exceeded");
	}
	const delta=PSDetailBytes(update)-(before===undefined?0:PSDetailBytes(before));
	const projected=st.accountBytes(data.ExtensionSettings)+delta;
	PSIOCheck(projected<=PS_ACCOUNT_LIMIT,"超过账号 4 MiB 保护线","Account exceeds 4 MiB guard");
	return {key,top,sub,own,old,next,value,update,projected};
}

function PSDetailCommit(plan) {
	const {top,sub,own,old,next,value,update}=plan, st=PSStore;
	const rollback=PSDetailLocal(),previous=old && PSStorage.get(rollback);
	const fail=()=>{
		if (old) {
			if (previous) PSStorage.set(rollback,previous);
			else PSStorage.remove(rollback);
		}
		throw Error(PSIO("同步提交失败，请检查连接并重登核对","Sync submission failed. Check connection and sign in again"));
	};
	if (next) PSIOCheck(st.snapshot("import"),"本机历史写入失败，已取消","History write failed. Cancelled");
	if (old) PSIOCheck(PSStorage.set(rollback,PSDetailArchive([old])),"本机备份写入失败，已取消","Could not save rollback copy. Cancelled");
	if (own) {
		if (!st.writePartition(sub,value)) fail();
	} else {
		const prev=Player[top],had=prev && Object.hasOwn(prev,sub),prior=prev?.[sub];
		try {
			if (sub) { Player[top] ||= {}; Player[top][sub]=value; }
			else Player.Description=PSDetailDescription(value);
			if (top==="ExtensionSettings" && typeof ServerPlayerExtensionSettingsSync==="function") ServerPlayerExtensionSettingsSync(sub);
			else {
				const msg=top==="ExtensionSettings"?{["ExtensionSettings."+sub]:value}:{[top]:update};
				if (typeof ServerAccountUpdate==="undefined" || !ServerAccountUpdate?.QueueData) throw Error("AccountUpdate unavailable");
				ServerAccountUpdate.QueueData(msg,true);
			}
		} catch {
			if (!sub || !prev) Player[top]=prev;
			else if (had) prev[sub]=prior;
			else delete prev[sub];
			fail();
		}
		const login=st.lastLoginData ||= {};
		if (top==="Description" && st.lastAccountSnapshot) {
			const snap=st.lastAccountSnapshot;
			snap.keys ||= {};
			snap.total+=PSDetailBytes(value)-(snap.keys.Description || 0);
			snap.keys.Description=PSDetailBytes(value);
		}
		login[top]=sub?Player[top]:value;
	}
	let saved=true;
	if (next) {
		PSQueue=[];
		if (PSRuns.size) PSAbortCore(true,"restore");
		PSEventQueues.clear();
		PSInEvents.clear();
		const pending=!!st.saveTimer;
		if (pending) {clearTimeout(st.saveTimer); st.saveTimer=null;}
		st.state=next;
		if (sub===st.cloudKey) {
			st.lastMainContent=JSON.stringify({...st.cloudView([]),revision:0,modifiedAt:0});
			st.needsMigration=false;
		}
		if (sub===st.receivedKey) st.packageQueued=true;
		if (top==="Description") next.bioBase=st.bioHash();
		next.cloudBase=st.cloudFingerprint();
		next.awaitingCloud=true;
		saved=st.writeLocal(st.baseKey());
		PSUI.selScriptId=null;
		PSUI.selNodeId=null;
		PSDurationRefresh();
		if (pending) st.requestSave();
	}
	st.refreshCloudInfo();
	if (typeof document!=="undefined" && PSUI.el) {
		if (next) PSUIRenderAll();
		else {
			if (PSUI.cloudWin?.style.display==="block") PSUICloudWinRender();
			if (PSUI.cloudDetailWin?.style.display==="block") PSUICloudDetailWinRender();
		}
	}
	return saved;
}

function PSCloudDetailRestore(e,value) {
	try {
		const key=e.sub==null?e.top:e.top+"."+e.sub;
		return PSDetailCommit(PSDetailPlan({key,raw:value},e.key));
	} catch(err) { PSToast(err.message); return false; }
}


function PSDetailSplit(old) {
	const {scripts,folders,packages,itemMarks,itemResume,itemFolderVars}=old;
	const main={v:1,cloudLayout:2,ui:old.ui,settings:old.settings,vars:old.vars,cloudCapKB:old.cloudCapKB,
		scripts:scripts.filter(s=>!s.pkgId && !s.cloudBio),folders:folders.filter(f=>f.kind!=="hidden")};
	const received={v:1,partition:"received",scripts:scripts.filter(s=>s.pkgId),folders:folders.filter(f=>f.kind==="hidden"),
		packages,itemMarks,itemResume,itemFolderVars};
	const raw=PSStore.encodeCloud(received);
	PSIOCheck(PSStore.joinReceived(main,{[PSStore.receivedKey]:raw}),"旧合并档的接收包无效","Invalid packages in legacy combined archive");
	return [{key:"ExtensionSettings.PlayScriptData",raw:PSStore.encodeCloud(main)},{key:"ExtensionSettings.PlayScriptReceived",raw}];
}

function PSCloudDetailImport(key) {
	const account=PSStore.accountNum;
	PSUIPickTextFile(text=>{
		try {
			const doc=PSDetailRead(text);
			
			if (doc.rows.length===1 && ["PlayScriptData","ExtensionSettings.PlayScriptData"].includes(doc.rows[0].key)) {
				const raw=doc.rows[0].raw,old=PSStore.readCloud(PSIOObject(raw)?JSON.stringify(raw):raw);
				if (old?.packages.length && !old.partition) {
					PSIOCheck(!key || key===doc.rows[0].key,"备份键名与所选项目不符","Backup key mismatch");
					doc.rows=PSDetailSplit(old);
					doc.split=true;
				}
			}
			const apply=row=>{
				try {
					PSIOCheck(account===PSStore.accountNum,"账号已切换","Account changed");
					const plan=PSDetailPlan(row,key);
					const lines=[PSIO("恢复到 ","Restore to ")+plan.key+" · #"+account,
						(plan.old?plan.old.bytes+" B":PSIO("新建","New"))+" → "+PSDetailBytes(plan.value)+" B",
						PSIO("预计剩余 ","Estimated free ")+((PS_ACCOUNT_LIMIT-plan.projected)/1024).toFixed(1)+" KiB"];
					if (doc.split) lines.push(PSIO("旧合并档已拆分，本次仅恢复所选分区。","Legacy archive split. Only the selected partition will be restored."));
					if (doc.version===1) lines.push(PSIO("旧版备份没有 UID 和校验值，原始格式可能变化。","Legacy backup without UID or checksum. Formatting may change."));
					if (plan.old) lines.push(PSIO("将覆盖当前值，并替换本机上一次导入前的备份。","Replaces this entry and the previous local rollback copy."));
					if (plan.next) lines.push(PSIO("将停止演出并替换该分区的本机内容。","Stops playback and replaces local data for this partition."));
					lines.push(PSIO("请确认备份来源可信。继续？","Use trusted backups only. Continue?"));
					if (!confirm(lines.join("\n"))) return;
					const saved=PSDetailCommit(plan);
					PSToast(saved ? PSIO("已在本机应用并提交同步，待重登核对","Applied locally and queued. Verify after signing in again") :
						PSIO("已提交同步，但本机存档写入失败，请重登核对","Sync queued but local save failed. Verify after signing in again"));
				} catch(err) { PSToast(err.message); }
			};
			if (key || doc.rows.length===1) {
				const row=key?doc.rows.find(r=>r.key===key):doc.rows[0];
				PSIOCheck(row,"备份键名与所选项目不符","Backup key does not match the selected row");
				return apply(row);
			}
			const box=PSUI.cloudDetailBodyEl;
			box.innerHTML="";
			const pick=PSEl("select",{width:"100%",margin:"12px 0",padding:"8px"});
			for (const r of doc.rows) pick.add(new Option(r.key+" · "+PSDetailBytes(r.raw)+" B",r.key));
			box.append(PSIO("从备份中选择一项恢复","Choose one entry to restore"),pick,
				PSSmallBtn(PSIO("预览恢复","Review restore"),()=>apply(doc.rows[pick.selectedIndex])),
				PSSmallBtn(PSIO("返回","Back"),PSUICloudDetailWinRender));
		} catch(err) { PSToast(err instanceof SyntaxError ? PST("cloudImportInvalid") : err.message); }
	});
}

function PSUICloudDetailWinRender() {
	const box=PSUI.cloudDetailBodyEl;
	if (!box) return;
	const t=PSIO,account=PSStore.accountNum;
	const entries=PSCloudDetailEntries();
	box.innerHTML="";
	PSUI.cloudDetailTitleEl.textContent=PST("cloudDetailTitle")+" · "+entries.length;
	const text=(s,style={})=>{const el=PSEl("div",style);el.textContent=s;return el;};
	const bar=PSEl("div",{display:"flex",gap:"6px",alignItems:"center",flexWrap:"wrap"});
	const filter=PSEl("input",{minWidth:"110px",width:"150px",flex:"1",color:PS_TEXT,background:PS_BG,padding:"6px",border:"1px solid "+PS_BORDER,borderRadius:"5px"});
	filter.type="search";
	filter.placeholder=t("搜索键名或插件","Find key or mod");
	filter.value=PSUI.detailSearch || "";
	const order=PSEl("select",{padding:"5px",borderRadius:"5px",background:PS_PANEL,color:PS_TEXT});
	order.add(new Option(t("按占用 ↓","Size ↓"),"size"));
	order.add(new Option(t("按占用 ↑","Size ↑"),"small"));
	order.add(new Option(t("按插件分组","Group by mod"),"group"));
	order.value=PSUI.detailOrder || "size";
	bar.append(filter,order,PSSmallBtn(t("刷新","Refresh"),PSUICloudDetailWinRender),
		PSSmallBtn(t("全部导出","Export all"),()=>PSCloudDetailExport()));
	if (PSStore.canSync()) bar.append(PSSmallBtn(t("从备份恢复","Restore from file"),()=>PSCloudDetailImport()));
	if (account && PSStorage.get(PSDetailLocal())) bar.append(PSSmallBtn(t("导出上次覆盖前的值","Export previous value"),()=>{
		const archive=PSStorage.get(PSDetailLocal());
		if (archive && account===PSStore.accountNum) {
			try { PSDetailDownload(archive); } catch { PSToast(PST("cloudImportInvalid")); }
		}
	}));
	const note={fontSize:"12px",color:PS_TEXT_DIM,margin:"8px 0",lineHeight:"1.5"};
	const list=PSEl("div",{overflowY:"auto",maxHeight:"51vh",paddingRight:"6px"});
	box.append(bar);
	if (!PSStore.canSync()) box.append(text(t("数据不完整，当前仅可导出。请在登录前加载插件，再重登核对。","Partial data, export only. Load before signing in and reconnect."),{...note,color:"#f6c178"}));
	box.append(text(t("登录数据与当前设置的估算。占用含键名及分片。全部导出包含插件数据，使用 BIO 存档时也含完整简介，请妥善保管。","Estimates from login and current settings. Storage includes keys and shards. Export all includes private mod data and the full profile when BIO scripts are present."),note),list);
	const draw=()=>{
		list.scrollTop=0;
		PSUI.detailSearch=filter.value;
		PSUI.detailOrder=order.value;
		const q=filter.value.trim().toLowerCase();
		const shown=entries.filter(e=>(e.key+" "+e.label+" "+e.group).toLowerCase().includes(q));
		if (order.value==="group") shown.sort((a,b)=>Number(a.group==="BC")-Number(b.group==="BC") || a.group.localeCompare(b.group));
		if (order.value==="small") shown.reverse();
		list.innerHTML="";
		if (!shown.length) list.append(text(entries.length?t("没有匹配项","No matches"):PST("cloudDetailNone"),note));
		let group=null;
		for (const e of shown) {
			if (order.value==="group" && group!==e.group) {
				group=e.group;
				list.append(text(group,{color:PS_ACCENT,fontWeight:"bold",marginTop:"12px",overflowWrap:"anywhere"}));
			}
			const r=PSEl("div",{display:"flex",alignItems:"center",flexWrap:"wrap",gap:"6px",padding:"9px 0",borderBottom:"1px solid "+PS_BORDER,fontSize:"13px"});
			r.dataset.key=e.key;
			const label=text(e.label,{minWidth:"120px",flex:"1",overflowWrap:"anywhere"});
			label.append(text(e.key,{fontSize:"12px",marginTop:"4px",color:PS_TEXT_DIM,fontFamily:"monospace"}));
			const size=text(t("占用 ","Storage ")+(e.stored/1024).toFixed(1)+" KiB · "+e.stored+" B",{textAlign:"right",fontSize:"12px"});
			size.append(text(e.broken?t("分片损坏","Broken shards"):t("值 ","Value ")+e.bytes+" B"+(e.parts>1?" · "+e.parts+t(" 键"," keys"):""),{marginTop:"4px",color:e.broken?"#ff9980":PS_TEXT_DIM}));
			r.append(label,size);
			if (!e.broken) r.append(PSSmallBtn(PST("cloudExportBtn"),()=>PSCloudDetailExport(e.key)));
			if (!e.broken && PSDetailWritable(e.top,e.sub) && PSStore.canSync()) r.append(PSSmallBtn(PST("cloudImportBtn"),()=>PSCloudDetailImport(e.key)));
			else r.append(text(t("只读","Read only"),{color:PS_TEXT_DIM,minWidth:"40px",textAlign:"center"}));
			list.append(r);
		}
	};
	filter.oninput=draw;
	order.onchange=draw;
	draw();
}


function PSUILocalVersions(box) {
	const en = PSUI.lang === "en";
	const t = (zh, eng) => en ? eng : zh;
	const label = {
		cloudBackup:t("云端主档备份","Cloud backup"), auto:t("自动保存","Auto"), manual:t("手动保存","Manual"), conflict:t("冲突副本","Conflict"),
		remote:t("账号更新前","Before sync"), delete:t("删除前","Before delete"), clear:t("清空前","Before clear"),
		import:t("导入前","Before import"), restore:t("恢复前","Before restore"), file:t("从文件载入","From file")
	};
	const st = PSStore, account = st.accountNum;
	const note = (text,color=PS_TEXT_DIM) => box.appendChild(PSEl("div",{fontSize:"12px",lineHeight:"1.5",color,margin:"7px 0"},PSEsc(text)));
	const tools = PSEl("div",{display:"flex",gap:"6px",flexWrap:"wrap",marginTop:"10px"});
	box.appendChild(tools);
	const toggle = PSSmallBtn((PSUI.historyOpen ? "▾ " : "▸ ") + t("本机历史","Local history"),()=>{
		PSUI.historyOpen = !PSUI.historyOpen;
		PSUICloudWinRender();
	});
	toggle.id = "ps-history-toggle";
	tools.appendChild(toggle);
	if (st.state?.pendingBio) note(t("简介尚未保存，最新版本保留在本机。","BIO pending. Latest version kept locally."),"#ffd18b");
	if (st.conflict) note(st.canRepair ? t("本机主存档损坏，已暂停同步。请选择可用版本恢复。","Damaged local save. Sync paused. Select a version to restore.") :
		t("存档有差异。可保留当前版本，或查看并恢复冲突副本。","Versions differ. Keep the current save or review a conflict copy."),"#ffd18b");
	if (!PSUI.historyOpen || !account) return;
	const fail = () => PSToast(t("操作失败，请检查存档、登录状态和本机空间。","Check the save, login and local space."));
	tools.appendChild(PSSmallBtn(t("保存快照","Snapshot"),()=>{
		if (account !== st.accountNum || !st.snapshot("manual")) return fail();
		PSUICloudWinRender();
	}));
	if (typeof Player!=="undefined" && Player?.ExtensionSettings?.[st.cacheKey]) {
		tools.appendChild(PSSmallBtn(t("载入云端备份","Load cloud backup"),()=>{
			if (account!==st.accountNum || !st.stageCloudBackup()) return fail();
			PSUICloudWinRender();
			PSToast(t("备份已加入本机历史，当前存档未更改。","Added backup to local history. Current save unchanged."));
		}));
	}
	tools.appendChild(PSSmallBtn(t("载入快照文件","Load snapshot"),()=>PSUIPickTextFile(text=>{
		try {
			const doc = JSON.parse(text);
			if (account !== st.accountNum || doc.app !== "PlayScript-local" || doc.account !== account ||
				doc.version !== 1 || typeof doc.raw !== "string" || !st.readCloud(doc.raw) || PSPkgHash(doc.raw) !== doc.hash) return fail();
			if (!confirm(t("仅载入本人可信的快照。添加到本机历史？当前存档不会被替换。","Only use your own trusted snapshot. Add to history without replacing the current save?"))) return;
			if (!st.snapshot("file", st.state, doc.raw)) return fail();
			PSUICloudWinRender();
		} catch (e) { fail(); }
	})));
	if (st.conflict && st.canSync()) tools.appendChild(PSSmallBtn(t("保留当前版本","Keep current"),()=>{
		st.conflict = false;
		PSUIRenderAll();
	}));
	const list = st.history();
	note(t("仅限本浏览器 · 最多 12 份历史和 3 份冲突副本。清除站点数据前请导出。","This browser only · Up to 12 versions and 3 conflicts. Export before clearing site data."));
	const group = PSEl("div",{display:"grid",gap:"7px"});
	group.id = "ps-history-list";
	box.appendChild(group);
	if (!list.length) note(t("暂无历史版本","No snapshots yet"));
	for (const r of list) {
		const data = st.readCloud(r.raw);
		const color = r.conflict ? "#ffd18b" : PS_ACCENT;
		const card = PSEl("div",{padding:"9px",background:"#1c2436",border:"1px solid "+PS_BORDER,borderRadius:"8px",minWidth:"0"});
		group.appendChild(card);
		const line = PSEl("div",{display:"flex",alignItems:"center",gap:"6px",flexWrap:"wrap"});
		card.appendChild(line);
		line.appendChild(PSEl("strong",{fontSize:"13px",color},PSEsc(label[r.reason] || label.auto)));
		line.appendChild(PSEl("span",{fontSize:"11px",flex:"1",color:PS_TEXT_DIM},PSEsc(r.at ? new Date(r.at).toLocaleString() : "—")));
		if (!data) { card.appendChild(PSEl("span",{color:"#ffab98"},t("校验失败","Invalid snapshot"))); continue; }
		const details = PSEl("details",{fontSize:"12px",marginTop:"6px",lineHeight:"1.6",overflowWrap:"anywhere"});
		const desc = "R"+(data.revision||0)+" · "+data.scripts.length+t(" 剧本"," scripts")+" · "+data.packages.length+t(" 接收包"," packages")+" · "+(r.raw.length/512).toFixed(1)+" KiB";
		details.appendChild(PSEl("summary",{cursor:"pointer",color:PS_TEXT_DIM},PSEsc(desc)));
		for (const sc of data.scripts) details.appendChild(PSEl("div",{},PSEsc((sc.pkgId ? "◇ " : "• ")+sc.name+" ("+sc.nodes.length+")")));
		card.appendChild(details);
		line.appendChild(PSSmallBtn(t("导出","Export"),()=>{
			if (account !== st.accountNum || !PSUIDownloadText("PlayScript-local-"+account+"-"+r.at+".txt",
				JSON.stringify({app:"PlayScript-local",version:1,account,hash:PSPkgHash(r.raw),raw:r.raw}))) fail();
		}));
		if (st.canSync() || st.canRepair) line.appendChild(PSSmallBtn(t("恢复","Restore"),()=>{
			if (!confirm(t("将替换当前全部剧本、设置和接收包，并按正常规则同步。恢复前会保存当前版本。继续？","Replace scripts, settings and packages, then sync? The current version will be saved first."))) return;
			if (!st.restore(r)) return fail();
			PSUIRenderAll();
			PSToast(t("已恢复到本机，请核对同步状态。","Restored locally. Check sync status."));
		}));
	}
}

function PSUICloudWinRender() {
	const box = PSUI.cloudBodyEl;
	if (!box) return;
	box.innerHTML = "";
	if (PSUI.cloudTitleEl) PSUI.cloudTitleEl.textContent = PST("cloudWinTitle");
	const info = PSCloudInfo();
	const bio = PSCloudBioUsage();
	const loggedIn = typeof Player !== "undefined" && Player && typeof Player.CharacterID === "string" && Player.CharacterID !== "";
	const kb = (n) => (isFinite(Number(n)) ? ((Number(n)/1024).toFixed(1) + " KiB") : "—");
	const row = (label, value, dim) => {
		const r = PSEl("div", { display: "flex", gap: "10px", padding: "7px 0", borderBottom: "1px solid " + PS_BORDER, fontSize: "13px" });
		const l = PSEl("div", { width: "150px", minWidth: "150px", color: PS_TEXT_DIM });
		l.textContent = label;
		r.appendChild(l);
		const v = PSEl("div", { flex: "1", textAlign: "right", color: dim ? PS_TEXT_DIM : PS_TEXT, wordBreak: "break-all" });
		v.textContent = value;
		r.appendChild(v);
		box.appendChild(r);
	};
	row(PST("cloudAccountUsed"),
		info.used == null ? (loggedIn ? PST("cloudAccountPartial") : PST("cloudAccountMissing"))
		: (kb(info.used) + " / " + kb(info.limit)));
	if (info.available != null) row(PST("cloudAccountAvailable"), kb(info.available));
	row(PSIO("单条消息上限","Message limit"),info.packetLimit+" B");
	row(PSIO("自设分区上限","Partition cap"),info.capKB?kb(info.capKB*1024):PSIO("不限，仍受账号保护线约束","Unlimited within account cap"));
	const section=(bytes,count)=>kb(bytes)+(count>1 ? PSIO(" · "+count+" 片"," · "+count+" chunks") : "");
	row(PST("cloudSelfUsed"),section(info.self,info.parts.main));
	row(PSIO("接收的道具剧本","Received scripts"),section(info.received,info.parts.received));
	row(PSIO("主存档备份","Main backup"),section(info.cache,info.parts.cache));
	row(PST("cloudExtension"), kb(info.extensionBytes) + PSIO("（" + info.extensionChars + " 字符）"," (" + info.extensionChars + " characters)"));
	row(PST("cloudBioUsed"), bio.used == null ? "—" : PST("cloudBioUsage", bio.used, bio.total, bio.pluginUsed == null ? "—" : bio.pluginUsed));

	
	const detailBtn = PSSmallBtn(PST("cloudDetailBtn"), PSUICloudDetailWinOpen);
	detailBtn.style.width = "100%";
	detailBtn.style.marginTop = "10px";
	box.appendChild(detailBtn);
	const st = PSStore.state;
	if (st) {
		const en = PSUI.lang === "en";
		const status = !PSStore.cloudReady ? (en ? "Paused" : "同步暂停") :
			st.pendingCloud ? (en ? "Changes pending" : "有更改尚未同步") :
			st.awaitingCloud ? (en ? "Queued, unverified" : "已排队，待重登核对") : (en ? "Read from account" : "已从账号读回");
		row(en ? "Current revision" : "当前修订", "R"+(st.revision||0)+" · "+status);
		if (st.modifiedAt) row(en ? "Last saved" : "上次保存", new Date(st.modifiedAt).toLocaleString());
		PSUILocalVersions(box);
	}
}

function PSUIRenderAll() {
	if (!PSUI.el) PSUIRoot();
	if (!PSUI.el) return;
	PSUIListBuild();
	PSUIFlowBuild();
	PSUIEditorBuild();
	PSUIRenderStatus();
	if (PSUI.cloudWin && PSUI.cloudWin.style.display !== "none") PSUICloudWinRender();
	if (PSUI.cloudDetailWin && PSUI.cloudDetailWin.style.display !== "none") PSUICloudDetailWinRender();
	
	if (PSUI.langBtnEl) PSUI.langBtnEl.textContent = PST("langBtn");
	if (PSUI.titleText) PSUI.titleText.textContent = PST("title");
	
	if (PSUI.btnGuide) PSUI.btnGuide.textContent = PST("guideBtn");
	if (PSUI.btnNew) PSUI.btnNew.textContent = PST("newScript");
	if (PSUI.btnTest) PSUI.btnTest.textContent = PST("testRun");
	if (PSUI.btnStop) PSUI.btnStop.textContent = PST("stop");
	if (PSUI.btnExport) PSUI.btnExport.textContent = PST("exportBtn");
	if (PSUI.btnImport) PSUI.btnImport.textContent = PST("importBtn");
	if (PSUI.btnDraft) {
		PSUI.btnDraft.textContent = PST("exportDraft");
		PSUI.btnDraft.style.display = PSStore.cloudReady && PSStorage.get(PSStore.baseKey() + ":draft") ? "" : "none";
	}
	if (PSUI.btnCloud) PSUI.btnCloud.textContent = PST("cloudCheckBtn") + (PSStore.conflict ? " !" : "");
	if (PSUI.btnRecv) PSUI.btnRecv.textContent = PST("recvBtn");
	if (PSUI.btnVars) PSUI.btnVars.textContent=PST("varsBtn");
	if (PSUI.btnFeedback) PSUI.btnFeedback.textContent=PSIO("反馈","Feedback");
	if (PSUI.capLabel) PSUI.capLabel.textContent=PST("cloudCapLabel");
	if (PSUI.cloudCapInp && PSStore.state) PSUI.cloudCapInp.value = String(PSStore.cloudCapKB());
	if (PSUI.btnClear && !PSUI.armed["clearall"]) PSUI.btnClear.textContent = PST("clearAll");
	if (PSUI.focusRequest) {
		PSUI.focusRequest = false;
		try { if (PSUI.textareaEl) PSUI.textareaEl.focus(); } catch (e) {   }
	}
}

function PSUILangToggle() {
	PSUI.lang = PSUI.lang === "zh" ? "en" : "zh";
	PSStorage.set("PlayScriptLang", PSUI.lang);
	PSUIRenderAll();
}

 

function PlayScriptOpen() {
	if (PSUI.open) return;
	if (typeof document === "undefined" || !document.body) return;
	PSUI.open = true;
	try { PSStore.refreshCloudInfo(); } catch (e) {   }
	const el = PSUIRoot();
	if (!el) return;
	PSUIDotBuild();
	PSUI.win.minimized = false;
	PSUIWinClamp();
	PSStyle(el, { left: PSUI.win.x + "px", top: PSUI.win.y + "px", width: PSUI.win.w + "px", height: PSUI.win.h + "px" });
	el.style.display = "block";
	PSUI.bodyEl.style.display = "flex";
	PSUI.toolbarEl.style.display = "flex";
	PSUI.statusEl.style.display = "block";
	PSUI.cornerEl.style.display = "block";
	PSUIRenderAll();
	if (!PSUI.tickId) {
		PSUI.tickId = setInterval(() => {
			if (PSRuns.size) PSUIRenderStatus();
		}, 250);
	}
}

function PlayScriptClose() {
	PSUI.closeEntryNav?.();
	PSUI.feedback?.close();
	PSUIActWinClose();
	PSUI.triggerDialog?.close();
	if (!PSUI.open) return;
	PSUI.closeExport?.();
	PSUI.armed.canvasDelete?.cancel();
	PSUI.open = false;
	if (PSUI.graphResize) { PSUI.graphResize.disconnect(); PSUI.graphResize=null; }
	if (PSUI.tickId) { clearInterval(PSUI.tickId); PSUI.tickId = null; }
	if (PSUI.el) PSUI.el.style.display = "none";
}

function PlayScriptToggle() {
	if (PSUI.open) PlayScriptClose();
	else PlayScriptOpen();
}

 

 
function PSUICraftPickOpen(cb) {
	const overlay = PSEl("div", { position: "fixed", inset: "0", background: "rgba(0,0,0,0.65)", zIndex: PSNextZ(), display: "flex", alignItems: "center", justifyContent: "center" });
	const box = PSEl("div", { background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "10px", padding: "14px", width: "min(92vw, 440px)", maxHeight: "76vh", overflowY: "auto", color: PS_TEXT });
	box.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "8px" }, PSEsc(PST("bindPick"))));
	const recipes = PSCraftRecipes();
	if (!recipes.length) box.appendChild(PSEl("div", { fontSize: "12px", color: PS_TEXT_DIM, marginBottom: "8px" }, PSEsc(PST("bindNoCraft"))));
	for (const r of recipes) {
		const b = PSEl("button", { display: "block", width: "100%", textAlign: "left", padding: "7px 10px", marginBottom: "4px", background: "#2c3350", color: "#fff", border: "1px solid " + PS_BORDER, borderRadius: "6px", cursor: "pointer" }, PSEsc(PSItemBindLabel(r)));
		b.addEventListener("click", () => { try { document.body.removeChild(overlay); } catch (e) {   } cb(r); });
		box.appendChild(b);
	}
	const cancel = PSEl("button", { padding: "7px 12px", background: "#3a4257", color: "#fff", border: "0", borderRadius: "6px", cursor: "pointer", marginTop: "6px" }, PSEsc(PST("cancelBtn")));
	cancel.addEventListener("click", () => { try { document.body.removeChild(overlay); } catch (e) {   } });
	box.appendChild(cancel);
	overlay.appendChild(box);
	overlay.addEventListener("click", (ev) => { if (ev && ev.target === overlay) { try { document.body.removeChild(overlay); } catch (e) {   } } });
	try { document.body.appendChild(overlay); } catch (e) {   }
}

function PSUINewScript() {
	if (!PSStore.state) return;
	const overlay = PSEl("div", { position: "fixed", inset: "0", background: "rgba(0,0,0,0.65)", zIndex: PSNextZ(), display: "flex", alignItems: "center", justifyContent: "center" });
	const box = PSEl("div", { background: "#20263a", border: "1px solid " + PS_BORDER, borderRadius: "10px", padding: "14px", width: "min(92vw, 420px)", color: PS_TEXT });
	box.appendChild(PSEl("div", { fontWeight: "700", marginBottom: "10px" }, PSEsc(PST("newScriptTitle"))));
	const nameInp = PSUIInput("", () => {}, { placeholder: PST("newScriptName") });
	box.appendChild(PSUIEditorRow(PST("newScriptName"), nameInp));
	let kind = "normal";
	let bind = null;
	const kindOpts = '<option value="normal">' + PSEsc(PST("kindNormal")) + "</option>" + (PSItemScriptsEnabled ? ('<option value="item">' + PSEsc(PST("kindItem")) + "</option>") : "");
	const kindSel = PSUISelect("normal", kindOpts, (v) => {
		kind = v === "item" ? "item" : "normal";
		bindRow.style.display = (kind === "item") ? "flex" : "none";
		bindHint.style.display = (kind === "item") ? "block" : "none";
	});
	box.appendChild(PSUIEditorRow(PST("newScriptKind"), kindSel));
	const bindRow = PSEl("div", { display: "none", alignItems: "center", gap: "8px", marginBottom: "6px" });
	const bindLabelEl = PSEl("span", { flex: "1", fontSize: "13px", color: PS_TEXT_DIM }, PSEsc(PST("bindNone")));
	const pickBtn = PSSmallBtn(PST("bindPick"), () => {
		PSUICraftPickOpen((r) => { bind = r; bindLabelEl.textContent = PSItemBindLabel(r); });
	});
	bindRow.appendChild(PSEl("span", { width: "110px", minWidth: "110px", fontSize: "13px", color: PS_TEXT_DIM }, PSEsc(PST("bindItemLabel"))));
	bindRow.appendChild(bindLabelEl);
	bindRow.appendChild(pickBtn);
	box.appendChild(bindRow);
	const bindHint = PSEl("div", { display: "none", fontSize: "12px", color: PS_TEXT_DIM, lineHeight: "1.5", marginBottom: "8px" }, PSEsc(PST("bindCraftOnly")));
	box.appendChild(bindHint);
	const btns = PSEl("div", { display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "10px" });
	const cancel = PSEl("button", { padding: "8px 12px", background: "#3a4257", color: "#fff", border: "0", borderRadius: "8px", cursor: "pointer" }, PSEsc(PST("cancelBtn")));
	cancel.addEventListener("click", () => { try { document.body.removeChild(overlay); } catch (e) {   } });
	btns.appendChild(cancel);
	const ok = PSEl("button", { padding: "8px 12px", background: "#4ea1ff", color: "#10141f", border: "0", borderRadius: "8px", cursor: "pointer", fontWeight: "700" }, PSEsc(PST("createBtn")));
	ok.addEventListener("click", () => {
		if (kind === "item") {
			if (!bind) { PSToast(PST("bindRequired")); return; }
			if (PSItemBindConflictToast(bind)) return;
		}
		const s = PSAddScript(String(nameInp.value || "").trim(), "");
		if (!s) return;
		if (kind === "item") PSUpdateScript(s.id, { kind: "item", itemBind: bind });
		try { document.body.removeChild(overlay); } catch (e) {   }
		PSUISelectScript(s.id);
	});
	btns.appendChild(ok);
	box.appendChild(btns);
	overlay.appendChild(box);
	overlay.addEventListener("click", (ev) => { if (ev && ev.target === overlay) { try { document.body.removeChild(overlay); } catch (e) {   } } });
	try { document.body.appendChild(overlay); } catch (e) {   }
}

function PSUITestRun() {
	const sc = PSFindScript(PSUI.selScriptId);
	if (!sc) { PSToast(PST("toastNoSelScript")); return; }
	const entryId=PSUI.canvasMode && PSUI.selTrigger ? PSGraphView(sc).entry || "" : "";
	const r = PSFire(sc.id, { manual: true,entryId });
	if (r && r.ok) PSUIRenderStatus();
}


 

function PSExposeAPI() {
	const g = (typeof globalThis !== "undefined") ? globalThis
		: (typeof window !== "undefined" ? window : null);
	if (!g) return;
	const api = {
		scaEventVersion: 1,
		Open: PlayScriptOpen,
		Close: PlayScriptClose,
		Toggle: PlayScriptToggle,
		State: () => ({
			open: PSUI.open,
			running: PSRuns.size > 0,
			runningCount: PSRuns.size,
			runs: Array.from(PSRuns.values()).map((A) => ({ scriptId: A.scriptId, name: A.name, idx: A.idx, total: A.nodes.length, nextAt: A.nextAt })),
			active: PSActive ? {
				scriptId: PSActive.scriptId, name: PSActive.name,
				idx: PSActive.idx, total: PSActive.nodes.length, nextAt: PSActive.nextAt,
			} : null,
			queue: PSQueue.slice(),
			scripts: (PSStore.state ? PSStore.state.scripts.length : 0),
			folders: (PSStore.state && Array.isArray(PSStore.state.folders) ? PSStore.state.folders.length : 0),
		}),
		AddScript: (name, keyword) => PSAddScript(name, keyword),
		DeleteScript: (id) => PSDeleteScript(id),
		DuplicateScript: (id) => PSDuplicateScript(id),
		RenameScript: (id, name) => PSUpdateScript(id, { name }),
		UpdateScript: (id, patch) => PSUpdateScript(id, patch),
		AddFolder: (name, parentId) => PSFolderAdd(parentId, name),
		RenameFolder: (id, name) => PSFolderRename(id, name),
		DeleteFolder: (id) => PSFolderDelete(id),
		MoveFolder: (id, parentId) => PSFolderMove(id, parentId),
		MoveScriptTo: (scriptId, folderId) => PSMoveScriptTo(scriptId, folderId),
		CopyScriptTo: (scriptId, folderId) => PSCopyScriptTo(scriptId, folderId),
		SetFolderEnabled: (id, enabled) => PSFolderSetEnabled(id, enabled),
		
		PushScript: (scriptId, target, cb, opts) => PSPkgPush(scriptId, target, cb, opts),
		BindItem: (scriptId, target, items) => PSBindItem(scriptId, target, items),
		ItemEvent: (item, kind, data) => PSItemEvent(item, kind, data),
		SendEvent: (pkgId, kind, data, target) => PSEventPush(pkgId, kind, data, target),
		Packages: () => PSPackages().map((p) => ({ pkgId: p.pkgId, name: p.name, owner: p.owner, scripts: (p.scripts || []).length, state: p.state })),
		RemovePackage: (pkgId) => PSPkgRemove(pkgId),
		Debug: {
			EnableItemScripts: (on) => { PSItemScriptsEnabled = on !== false; try { PSUIRenderAll(); } catch (e) {   } return PSItemScriptsEnabled; },
			ItemScriptsEnabled: () => PSItemScriptsEnabled,
		},
		SetAcceptMode: (mode) => PSSetAcceptMode(mode),
		AcceptMode: () => PSSettings().acceptMode,
		FolderState: (id) => PSFolderAggState(id),
		AddNode: (scriptId, node, atIdx) => PSAddNode(scriptId, node, atIdx),
		UpdateNode: (scriptId, nodeId, patch) => PSUpdateNode(scriptId, nodeId, patch),
		DeleteNode: (scriptId, nodeId) => PSDeleteNode(scriptId, nodeId),
		MoveNode: (scriptId, nodeId, dir) => PSMoveNode(scriptId, nodeId, dir),
		ConnectPrevious: (scriptId, nodeId, targetId) => PSNodeConnectPrevious(scriptId, nodeId, targetId),
		DisconnectPrevious: (scriptId, nodeId) => PSNodeDisconnectPrevious(scriptId, nodeId),
		Fire: (scriptId, opts) => PSFire(scriptId, opts || { manual: true }),
		Stop: PSStop,
		IsRunning: () => PSRuns.size > 0,
		Version: () => PS_VERSION,
		LastOutfitBlocked: () => PSLastOutfitBlocked.slice(),
		LastOutfitCleared: () => PSLastOutfitCleared.slice(),
		StorageInfo: PSStorageInfo,
		CleanLSCGBackups: PSCleanLSCGBackups,
		CloudInfo: PSCloudInfo,
		CloudLimit: PSCloudLimit,
		CloudBioUsage: PSCloudBioUsage,
		
		DebugOutfit: (code) => {
			const bundle = PSDecodeOutfitCode(PSNormalizeCode(code));
			if (!bundle) return { version: PS_VERSION, error: "decode-failed" };
			const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
			const flags = PSOutfitFlagsFromNode({});
			const items = bundle.map((b) => {
				const cls = PSOutfitClassOf(b, family);
				return {
					Group: b.Group, Name: b.Name, cls,
					checkedByDefault: PSOutfitClassAllowed(cls, flags),
					assetFound: (typeof AssetGet === "function") ? !!(AssetGet(family, b.Group, b.Name)) : null,
				};
			});
			return { version: PS_VERSION, family, items };
		},
		Export: PSExportJSON,
		ExportScript: PSExportScriptJSON,
		ExportCode: PSExportCode,
		PreviewImport: PSPreviewImport,
		Import: PSImportJSON,
		Clear: PSClearAll,
	};
	g.PlayScript = api;
	if (typeof window!=="undefined" && typeof window.addEventListener==="function") {
		for (const [name,handler] of [["setup",PSSCASetup],["trigger",PSSCATrigger]]) {
			window.addEventListener("SCA:PlayScript:"+name,ev=>{
				if (g.PlayScript!==api) return;
				try { handler(ev.detail); } catch (e) { PSErr("SCA "+name,e); }
			});
		}
	}
	g.PlayScriptOpen = PlayScriptOpen;
	g.PlayScriptClose = PlayScriptClose;
	g.PlayScriptToggle = PlayScriptToggle;
}


 


if (typeof window !== "undefined" && typeof window.document !== "undefined") {
	PSMain();
}

if (typeof module !== "undefined" && module.exports) {
	module.exports = {
		PSSCAUUID, PSSCAEntries, PSSCAHasTrigger, PSSCAIsDraft, PSSCASetup, PSSCATrigger, PSSCAEligible, PSSCAValidPackage,
		PSSCAOpenSetup, PSSCACloseSetup, PSExposeAPI, PSGraphView, PSGraphEntryOptions, PSGraphFocusEntry,
		PSStore, PSStorage, PSNow, PSText, PST,
		PSFolders, PSFolderById, PSFolderChildren, PSFolderDepth, PSFolderSubtreeIds, PSFolderScripts,
		PSFolderAggState, PSFolderSetEnabled, PSFolderAdd, PSFolderRename, PSFolderMove, PSFolderDelete,
		PSMoveScriptTo, PSCopyScriptTo, PSScriptHidden, PS_MAX_FOLDERS, PS_MAX_FOLDER_DEPTH, PS_MAX_ENTRIES,
		PSMatchText, PSMatchInfo, PSTriggerTargetOf, PSTriggerTargetAttempt, PSScriptUsesTarget, PSAddScript, PSNormalizeItemBind, PSItemBindKey, PSItemBindScriptOf, PSCraftRecipes, PSDeleteScript, PSDuplicateScript, PSUpdateScript,
		PSAddNode, PSDeleteNode, PSMoveNode, PSMoveNodeTo, PSUpdateNode,
		PSExportJSON, PSExportScriptJSON, PSExportCode, PSImportJSON, PSPreviewImport, PSClearAll,
		PSNormalizeText, PSNodeTextCap, PSNormalizeCode, PSSendChat, PSSendRp, PSSendNarr, PSSendAction, PSSendNode,
		PSSendLeave, PSSendOutfit,
		PSOutfitMode, PSOutfitScope, PSWearRef, PSWearRows, PSWearMatches, PSDecodeOutfitCode, PSApplyOutfit, PSOutfitRemoveDependents, PSOutfitClassOf, PSOutfitFlagsFromNode, PSOutfitClassAllowed, PSOutfitPrepareBundle,
		PSSendEmoteDirect, PSEmoteBlocked, PSChatReplyId,
		PS_NICK_TOKEN, PSCharDisplayName, PSCharObjectOf, PSTriggerName, PSApplyTokens,
		PS_TARGET_TOKEN, PSCharIsSelf, PSTargetInRoom,
		PS_TIME_TOKEN, PSTimeBranchResult, PSTimeHMToMin, PSTimeRuleMinutes, PSTimeRuleMatch, PSTimeRuleText, PSNormalizeTimeRules, PSNormalizeTimeTriggerRules, PSTimeTriggerScan,
		PS_ROLL_TOKEN, PSJudgeRoll, PSJudgeEditRange, PSNormalizeDiceBranches, PSJudgeAddDiceBranch, PSJudgeBranchSubtree, PSJudgeSwitchType, PSNodeEdges, PSNodeConnectionWouldCycle, PSBranchNodeSet, PSNodeConnect, PSNodeDisconnect, PSNodePreviousOf, PSNodeIncomingInfo, PSNodeIncomingInfos, PSNodeConnectPrevious, PSNodeDisconnectPrevious, PSMainChainOrder, PSAddNodeAfter, PSValidDiceExpr, PSNormalizeJudgeType, PSNormalizePlayerIds, PSNormalizePlayerBranches, PSJudgeAddPlayerBranch, PSPortTarget,
		PS_RELATION_ORDER, PSRelationLabel, PSNormalizeRelationBranches, PSJudgeAddRelationBranch, PSRelationOf, PSAFCIsExtendedLover,
		PSRoomPlayerCount, PSNormalizeRoomBranches, PSJudgeAddRoomBranch,
		PSNormalizeCountBranches, PSJudgeAddCountBranch, PSCounterResetIfDue, PSCounterValue, PSCounterReset, PSCounterRecordScript, PSCounterRecordInteract, PSOrgasmCountNow, PSCounterRecordOrgasm, PSCounterRecordNode,
		PS_LOTTERY_COLORS, PSLotteryColorLabel, PSNormalizeLotteryBalls, PSNormalizeLotteryDrawn, PSLotteryResetIfDue, PSLotteryReset, PSLotteryDraw, PSLotteryRemainingOf, PSLotteryRemainingTotal, PSJudgeAddLotteryBranch,
		PSInteractNode, PSCountInteractGroups, PSCountInteractGroupCount, PSCountInteractHas, PSInteractWinOpenForNode,
		PS_ACT_ALIASES,
		PSFire, PSRun, PSNodeNext, PSFinish, PSAbortCore, PSStop, PSTriggerFromText, PSCanSend,
		PSInstallHooks, PSInputClear, PSHookWhen, PSActivityNameOf, PSReplaceAppearance, PSOutfitWearSaved,
		PS_ACTION_GROUPS, PSActGroupLabel, PSActEntriesFor, PSInstallActivityButtonHook,
		PSActZones, PSActCanvasMap, PSActZoneHitTest, PSUIActPreviewDraw, PSUIActWinOpen, PSUIActWinClose, PSUIActWinSelect,
		PSActBaseGroup,
		PSInteractNormalizeActions, PSInteractGroups, PSInteractGroupCount, PSInteractHas, PSInteractActivityNames, PSInteractActivityLabel,
		PSInteractWinOpen, PSInteractWinClose, PSPickerOpen, PSPickerItems,
		PSActZonesAll, PSActZoneHitTestAll,
		PSPreviewDrawChar, PSPreviewDrawZones,
		PSUIOutfitWinOpen, PSUIOutfitWinClose, PSUIOutfitToggle, PSUIOutfitAll, PSUIOutfitNone, PSUIOutfitWinRender,
		PSUI, PSUIRenderAll, PSUIRenderStatus, PSUIListBuild, PSUIFlowBuild, PSUIEditorBuild,
		PSUIDotBuild, PSToast, PSUINodePreview, PSUIWinClamp, PSUIExport, PSUIExportScript, PSUITimeRuleSection,
		PSUIJudgePreview, PSUIConnectWinOpen, PSUIConnectWinClose,
		PlayScriptOpen, PlayScriptClose, PlayScriptToggle,
		PSUIVarWinOpen, PSUIRecvWinOpen, PSUIRecvWinClose, PSUIRecvWinRender, PSUIAskAcceptBuild, PSUIAskAcceptNext, PSUIAskAnswer,
		PSUIConfirmOpen, PSUIConfirmClose, PSUIClearAll, PSItemScriptCount,
		PSVersion: () => PS_VERSION, PSLastOutfitBlocked: () => PSLastOutfitBlocked.slice(), PSLastOutfitCleared: () => PSLastOutfitCleared.slice(),
		PSStorageInfo, PSCleanLSCGBackups, PSCloudInfo, PSCloudLimit, PSCloudSelfBytes, PSCloudBioUsage, PSCloudScriptIds, PSScriptIsCloud, PSScriptStorage, PSCloudKeyLabel, PSCloudDetailEntries, PSDetailArchive, PSDetailRead, PSDetailSplit, PSDetailPlan, PSDetailCommit, PSCloudDetailExport, PSCloudDetailImport, PSCloudDetailParseMd, PSCloudDetailParseBackup, PSCloudDetailDecode, PSCloudDetailEncode, PSCloudDetailRestore, PSObfuscate, PSDeobfuscate, PSBioPack, PSBioUnpack, PSBioBlockBounds, PSUTF8Bytes, PSMeasureDataSize, PSByteToKB,
		PSDebugOutfit: (code) => {
			const bundle = PSDecodeOutfitCode(PSNormalizeCode(code));
			if (!bundle) return { version: PS_VERSION, error: "decode-failed" };
			const family = (typeof Player !== "undefined" && Player && typeof Player.AssetFamily === "string" && Player.AssetFamily) ? Player.AssetFamily : "Female3DCG";
			return {
				version: PS_VERSION, family,
				items: bundle.map((b) => {
					const cls = PSOutfitClassOf(b, family);
					return { Group: b.Group, Name: b.Name, cls, assetFound: (typeof AssetGet === "function") ? !!(AssetGet(family, b.Group, b.Name)) : null };
				}),
			};
		},
		PSActive: () => PSActive, PSQueueOf: () => PSQueue.slice(), PSLastFireOf: () => PSLastFire,
		PSRunsOf: () => PSRuns, PSRunOfScript, PSGateLogOf: () => PSGateLog.slice(),
		PSOnHidden, PSOnHello, PSOnPack, PSOnPackOk, PSOnEvt, PSOnEvtOk, PSOnAck, PSOnBye,
		PSPkgHash, PSPkgCanonical, PSPkgEncode, PSPkgDecode, PSPkgFromScript, PSPkgInstall, PSPkgRemove, PSPkgRemoveScript, PSPkgFind, PSPackages,
		PSPkgSnapshot, PSPkgRestoreSnapshot, PSItemScriptsEnabled: () => PSItemScriptsEnabled,
		PSPktResetBudget: () => { PSPktTokens = PS_PKT_BURST; PSPktRefillAt = PSNow(); PSPktOutbox.length = 0; },
		PSScheduleItemCheck, PSItemCheckPending: () => !!PSItemCheckTimer, PSItemEvent,
		PSWatchAll, PSWatchCharacter, PSInitTriggers, PSTriggerMatches, PSItemSnaps, PSRecordMemberLeave,
		PSCallTarget, PSCallEntry, PSCallExitsOf, PSCallBranchFor, PSRunCount: () => PSRuns.size, PSItemResumeAll, PSVarGet, PSVarSet, PSVarApply, PSReadableVarNames, PSNextZ, PSRaiseWin,
		PSUIConnect, PSUIDisconnect, PSAssetFieldsOf, PSAssetsOfGroup, PSVariantGroupsOf, PSAssetGroupName, PSScanScriptLinks, PSUIItemListOpen, PSItemFieldsOf, PSFieldLabel, PSFieldKeysFor, PSAssetFieldDefs, PSFieldValueOptions, PSPreserveItemMarker, PSRegisterPropertyData, PSItemFingerprint, PSGraphLayout, PSGraphPlan, PSMigrateGraph, PSGraphEdit, PSUIHistoryPush, PSUIHistoryStep, PSUIAutoLayout, PSUISelectNode, PSJudgeSummary, PSPlaceMissingNodes, PSJudgePorts, PSJudgeBranchArray, PSUISelectScript,
		PSAddNodeAfter, PSUIAutoLayout, PSNodeDelayMin, PSUISelectScript,
		PSMigrateLegacyTriggers, PSLegacyTriggerInfo, PSActEntriesFor,
		PSDispatchTriggered, PSDurationTick, PSEntriesOf, PSEntryAdd, PSEntrySetTriggers,
		PSEntryEnabled, PSEntrySetEnabled, PSUITestRun,
		PSBoundItems, PSPkgWornItems, PSPkgForItem, PSCraftSlotMatches,
		PSDurationReset, PSDurationObserve, PSDurationRunDue, PSDurationRefresh, PSDurationSuspend,
		PSPropOf, PSPropWrite, PSPropHeal, PSItemScan, PSPkgProbe, PSProbeRoom, PSProbeDelegated, PSBindItem, PSBindingGet, PSItemSpecsFor, PSCharCarriesPkg, PSCharCarriesBind, PSAutoDeliverBindings, PSFindBoundTarget, PSFindRoomItem, PSFindSelfItem, PSPkgAbortRuns,
		PS_PKG_EMBED_MAX, PS_PROP_MAX_BYTES, PS_ITEM_GAP_MS, PSDelegatedMap: () => PSDelegated,
		PSSetItemScriptsEnabled: (on) => { PSItemScriptsEnabled = on !== false; return PSItemScriptsEnabled; },
		PSPkgPush, PSEventPush, PSEventFlush, PSEventQueueOf, PSInEventsOf, PSInEventsDrain, PSApplyIncomingEvent,
		PSAcceptDecision, PSSettings, PSSetAcceptMode, PSSetReceiveOutfit, PSReceivedOutfit, PSTrustSource, PSPackageSource, PSSetMaxPackChars, PSPktPump, PSPktOutbox, PSDelegated,
		PS_PKT_TAG, PS_MAX_PACK_CHARS, PS_ACCEPT_MODES, PS_AUTO_RELATIONS,
	};
}

})();

