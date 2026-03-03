var Qu=Object.defineProperty;var Ju=(s,t,e)=>t in s?Qu(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var y=(s,t,e)=>Ju(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();const Uc="15.1.22",za=(s,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:s}),Va=(s,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:s}),lr=(s,t)=>({startTime:t,type:"setValue",value:s}),qc=(s,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:s}),$c=(s,t,{startTime:e,target:n,timeConstant:i})=>n+(t-n)*Math.exp((e-s)/i),Xn=s=>s.type==="exponentialRampToValue",Oi=s=>s.type==="linearRampToValue",Je=s=>Xn(s)||Oi(s),Rr=s=>s.type==="setValue",Le=s=>s.type==="setValueCurve",Li=(s,t,e,n)=>{const i=s[t];return i===void 0?n:Je(i)||Rr(i)?i.value:Le(i)?i.values[i.values.length-1]:$c(e,Li(s,t-1,i.startTime,n),i)},Ua=(s,t,e,n,i)=>e===void 0?[n.insertTime,i]:Je(e)?[e.endTime,e.value]:Rr(e)?[e.startTime,e.value]:Le(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,Li(s,t-1,e.startTime,i)],cr=s=>s.type==="cancelAndHold",hr=s=>s.type==="cancelScheduledValues",Ye=s=>cr(s)||hr(s)?s.cancelTime:Xn(s)||Oi(s)?s.endTime:s.startTime,qa=(s,t,e,{endTime:n,value:i})=>e===i?i:0<e&&0<i||e<0&&i<0?e*(i/e)**((s-t)/(n-t)):0,$a=(s,t,e,{endTime:n,value:i})=>e+(s-t)/(n-t)*(i-e),td=(s,t)=>{const e=Math.floor(t),n=Math.ceil(t);return e===n?s[e]:(1-(t-e))*s[e]+(1-(n-t))*s[n]},ed=(s,{duration:t,startTime:e,values:n})=>{const i=(s-e)/t*(n.length-1);return td(n,i)},xi=s=>s.type==="setTarget";class nd{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=Ye(t);if(cr(t)||hr(t)){const n=this._automationEvents.findIndex(o=>hr(t)&&Le(o)?o.startTime+o.duration>=e:Ye(o)>=e),i=this._automationEvents[n];if(n!==-1&&(this._automationEvents=this._automationEvents.slice(0,n)),cr(t)){const o=this._automationEvents[this._automationEvents.length-1];if(i!==void 0&&Je(i)){if(o!==void 0&&xi(o))throw new Error("The internal list is malformed.");const r=o===void 0?i.insertTime:Le(o)?o.startTime+o.duration:Ye(o),a=o===void 0?this._defaultValue:Le(o)?o.values[o.values.length-1]:o.value,c=Xn(i)?qa(e,r,a,i):$a(e,r,a,i),l=Xn(i)?za(c,e,this._currenTime):Va(c,e,this._currenTime);this._automationEvents.push(l)}if(o!==void 0&&xi(o)&&this._automationEvents.push(lr(this.getValue(e),e)),o!==void 0&&Le(o)&&o.startTime+o.duration>e){const r=e-o.startTime,a=(o.values.length-1)/o.duration,c=Math.max(2,1+Math.ceil(r*a)),l=r/(c-1)*a,h=o.values.slice(0,c);if(l<1)for(let u=1;u<c;u+=1){const p=l*u%1;h[u]=o.values[u-1]*(1-p)+o.values[u]*p}this._automationEvents[this._automationEvents.length-1]=qc(h,o.startTime,r)}}}else{const n=this._automationEvents.findIndex(r=>Ye(r)>e),i=n===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[n-1];if(i!==void 0&&Le(i)&&Ye(i)+i.duration>e)return!1;const o=Xn(t)?za(t.value,t.endTime,this._currenTime):Oi(t)?Va(t.value,e,this._currenTime):t;if(n===-1)this._automationEvents.push(o);else{if(Le(t)&&e+t.duration>Ye(this._automationEvents[n]))return!1;this._automationEvents.splice(n,0,o)}}return!0}flush(t){const e=this._automationEvents.findIndex(n=>Ye(n)>t);if(e>1){const n=this._automationEvents.slice(e-1),i=n[0];xi(i)&&n.unshift(lr(Li(this._automationEvents,e-2,i.startTime,this._defaultValue),i.startTime)),this._automationEvents=n}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(r=>Ye(r)>t),n=this._automationEvents[e],i=(e===-1?this._automationEvents.length:e)-1,o=this._automationEvents[i];if(o!==void 0&&xi(o)&&(n===void 0||!Je(n)||n.insertTime>t))return $c(t,Li(this._automationEvents,i-1,o.startTime,this._defaultValue),o);if(o!==void 0&&Rr(o)&&(n===void 0||!Je(n)))return o.value;if(o!==void 0&&Le(o)&&(n===void 0||!Je(n)||o.startTime+o.duration>t))return t<o.startTime+o.duration?ed(t,o):o.values[o.values.length-1];if(o!==void 0&&Je(o)&&(n===void 0||!Je(n)))return o.value;if(n!==void 0&&Xn(n)){const[r,a]=Ua(this._automationEvents,i,o,n,this._defaultValue);return qa(t,r,a,n)}if(n!==void 0&&Oi(n)){const[r,a]=Ua(this._automationEvents,i,o,n,this._defaultValue);return $a(t,r,a,n)}return this._defaultValue}}const sd=s=>({cancelTime:s,type:"cancelAndHold"}),id=s=>({cancelTime:s,type:"cancelScheduledValues"}),od=(s,t)=>({endTime:t,type:"exponentialRampToValue",value:s}),rd=(s,t)=>({endTime:t,type:"linearRampToValue",value:s}),ad=(s,t,e)=>({startTime:t,target:s,timeConstant:e,type:"setTarget"}),ld=()=>new DOMException("","AbortError"),cd=s=>(t,e,[n,i,o],r)=>{s(t[i],[e,n,o],a=>a[0]===e&&a[1]===n,r)},hd=s=>(t,e,n)=>{const i=[];for(let o=0;o<n.numberOfInputs;o+=1)i.push(new Set);s.set(t,{activeInputs:i,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},ud=s=>(t,e)=>{s.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},ts=new WeakSet,jc=new WeakMap,Br=new WeakMap,Gc=new WeakMap,Dr=new WeakMap,so=new WeakMap,Wc=new WeakMap,ur=new WeakMap,dr=new WeakMap,pr=new WeakMap,Hc={construct(){return Hc}},dd=s=>{try{const t=new Proxy(s,Hc);new t}catch{return!1}return!0},ja=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,Ga=(s,t)=>{const e=[];let n=s.replace(/^[\s]+/,""),i=n.match(ja);for(;i!==null;){const o=i[1].slice(1,-1),r=i[0].replace(/([\s]+)?;?$/,"").replace(o,new URL(o,t).toString());e.push(r),n=n.slice(i[0].length).replace(/^[\s]+/,""),i=n.match(ja)}return[e.join(";"),n]},Wa=s=>{if(s!==void 0&&!Array.isArray(s))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},Ha=s=>{if(!dd(s))throw new TypeError("The given value for processorCtor should be a constructor.");if(s.prototype===null||typeof s.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},pd=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>{let d=0;return(m,b,g={credentials:"omit"})=>{const f=h.get(m);if(f!==void 0&&f.has(b))return Promise.resolve();const _=l.get(m);if(_!==void 0){const w=_.get(b);if(w!==void 0)return w}const k=o(m),v=k.audioWorklet===void 0?i(b).then(([w,T])=>{const[x,C]=Ga(w,T),E=`${x};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${C}
})})(window,'_AWGS')`;return e(E)}).then(()=>{const w=p._AWGS.pop();if(w===void 0)throw new SyntaxError;n(k.currentTime,k.sampleRate,()=>w(class{},void 0,(T,x)=>{if(T.trim()==="")throw t();const C=dr.get(k);if(C!==void 0){if(C.has(T))throw t();Ha(x),Wa(x.parameterDescriptors),C.set(T,x)}else Ha(x),Wa(x.parameterDescriptors),dr.set(k,new Map([[T,x]]))},k.sampleRate,void 0,void 0))}):Promise.all([i(b),Promise.resolve(s(u,u))]).then(([[w,T],x])=>{const C=d+1;d=C;const[E,S]=Ga(w,T),P=`${E};((AudioWorkletProcessor,registerProcessor)=>{${S}
})(${x?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${x?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${x?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${C}',class extends AudioWorkletProcessor{process(){return !1}})`,R=new Blob([P],{type:"application/javascript; charset=utf-8"}),D=URL.createObjectURL(R);return k.audioWorklet.addModule(D,g).then(()=>{if(a(k))return k;const N=r(k);return N.audioWorklet.addModule(D,g).then(()=>N)}).then(N=>{if(c===null)throw new SyntaxError;try{new c(N,`__sac${C}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(D))});return _===void 0?l.set(m,new Map([[b,v]])):_.set(b,v),v.then(()=>{const w=h.get(m);w===void 0?h.set(m,new Set([b])):w.add(b)}).finally(()=>{const w=l.get(m);w!==void 0&&w.delete(b)}),v}},me=(s,t)=>{const e=s.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},io=(s,t)=>{const e=Array.from(s).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[n]=e;return s.delete(n),n},Xc=(s,t,e,n)=>{const i=me(s,t),o=io(i,r=>r[0]===e&&r[1]===n);return i.size===0&&s.delete(t),o},Qs=s=>me(Wc,s),es=s=>{if(ts.has(s))throw new Error("The AudioNode is already stored.");ts.add(s),Qs(s).forEach(t=>t(!0))},Zc=s=>"port"in s,Js=s=>{if(!ts.has(s))throw new Error("The AudioNode is not stored.");ts.delete(s),Qs(s).forEach(t=>t(!1))},fr=(s,t)=>{!Zc(s)&&t.every(e=>e.size===0)&&Js(s)},fd=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>{const d=new WeakMap;return(m,b,g,f,_)=>{const{activeInputs:k,passiveInputs:v}=o(b),{outputs:w}=o(m),T=a(m),x=C=>{const E=c(b),S=c(m);if(C){const M=Xc(v,m,g,f);s(k,m,M,!1),!_&&!u(m)&&e(S,E,g,f),p(b)&&es(b)}else{const M=n(k,m,g,f);t(v,f,M,!1),!_&&!u(m)&&i(S,E,g,f);const I=r(b);if(I===0)h(b)&&fr(b,k);else{const A=d.get(b);A!==void 0&&clearTimeout(A),d.set(b,setTimeout(()=>{h(b)&&fr(b,k)},I*1e3))}}};return l(w,[b,g,f],C=>C[0]===b&&C[1]===g&&C[2]===f,!0)?(T.add(x),h(m)?s(k,m,[g,f,x],!0):t(v,f,[m,g,x],!0),!0):!1}},md=s=>(t,e,[n,i,o],r)=>{const a=t.get(n);a===void 0?t.set(n,new Set([[i,e,o]])):s(a,[i,e,o],c=>c[0]===i&&c[1]===e,r)},gd=s=>(t,e)=>{const n=s(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(n).connect(t.destination);const i=()=>{e.removeEventListener("ended",i),e.disconnect(n),n.disconnect()};e.addEventListener("ended",i)},yd=s=>(t,e)=>{s(t).add(e)},bd={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},vd=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...bd,...c},u=n(l,h),p=o(l)?t():null;super(a,!1,u,p),this._nativeAnalyserNode=u}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Lt=(s,t)=>s.context===t,_d=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Lt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},zi=s=>{try{s.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},Pe=()=>new DOMException("","IndexSizeError"),Fr=s=>{s.getChannelData=(t=>e=>{try{return t.call(s,e)}catch(n){throw n.code===12?Pe():n}})(s.getChannelData)},xd={numberOfChannels:1},wd=(s,t,e,n,i,o,r,a)=>{let c=null;return class Yc{constructor(h){if(i===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:u,numberOfChannels:p,sampleRate:d}={...xd,...h};c===null&&(c=new i(1,1,44100));const m=n!==null&&t(o,o)?new n({length:u,numberOfChannels:p,sampleRate:d}):c.createBuffer(p,u,d);if(m.numberOfChannels===0)throw e();return typeof m.copyFromChannel!="function"?(r(m),Fr(m)):t(zi,()=>zi(m))||a(m),s.add(m),m}static[Symbol.hasInstance](h){return h!==null&&typeof h=="object"&&Object.getPrototypeOf(h)===Yc.prototype||s.has(h)}}},jt=-34028234663852886e22,Vt=-jt,Ue=s=>ts.has(s),kd={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},Cd=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...kd,...h},d=i(u,p),m=r(u),b=m?t():null;super(l,!1,d,b),this._audioBufferSourceNodeRenderer=b,this._isBufferNullified=!1,this._isBufferSet=p.buffer!==null,this._nativeAudioBufferSourceNode=d,this._onended=null,this._playbackRate=e(this,m,d.playbackRate,Vt,jt)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw n();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const h=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=h;const u=this._nativeAudioBufferSourceNode.onended;this._onended=u!==null&&u===h?l:u}get playbackRate(){return this._playbackRate}start(l=0,h=0,u){if(this._nativeAudioBufferSourceNode.start(l,h,u),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=u===void 0?[l,h]:[l,h,u]),this.context.state!=="closed"){es(this);const p=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",p),Ue(this)&&Js(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",p)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},Ed=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const p=Lt(u,h);if(!p){const d={buffer:u.buffer,channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,loop:u.loop,loopEnd:u.loopEnd,loopStart:u.loopStart,playbackRate:u.playbackRate.value};u=t(h,d),r!==null&&u.start(...r),a!==null&&u.stop(a)}return o.set(h,u),p?await s(h,l.playbackRate,u.playbackRate):await n(h,l.playbackRate,u.playbackRate),await i(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=o.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},Td=s=>"playbackRate"in s,Sd=s=>"frequency"in s&&"gain"in s,Md=s=>"offset"in s,Id=s=>!("frequency"in s)&&"gain"in s,Ad=s=>"detune"in s&&"frequency"in s&&!("gain"in s),Nd=s=>"pan"in s,Ut=s=>me(jc,s),ti=s=>me(Gc,s),mr=(s,t)=>{const{activeInputs:e}=Ut(s);e.forEach(i=>i.forEach(([o])=>{t.includes(s)||mr(o,[...t,s])}));const n=Td(s)?[s.playbackRate]:Zc(s)?Array.from(s.parameters.values()):Sd(s)?[s.Q,s.detune,s.frequency,s.gain]:Md(s)?[s.offset]:Id(s)?[s.gain]:Ad(s)?[s.detune,s.frequency]:Nd(s)?[s.pan]:[];for(const i of n){const o=ti(i);o!==void 0&&o.activeInputs.forEach(([r])=>mr(r,t))}Ue(s)&&Js(s)},Kc=s=>{mr(s.destination,[])},Pd=s=>s===void 0||typeof s=="number"||typeof s=="string"&&(s==="balanced"||s==="interactive"||s==="playback"),Rd=(s,t,e,n,i,o,r,a,c)=>class extends s{constructor(h={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let u;try{u=new c(h)}catch(m){throw m.code===12&&m.message==="sampleRate is not in range"?e():m}if(u===null)throw n();if(!Pd(h.latencyHint))throw new TypeError(`The provided value '${h.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(h.sampleRate!==void 0&&u.sampleRate!==h.sampleRate)throw e();super(u,2);const{latencyHint:p}=h,{sampleRate:d}=u;if(this._baseLatency=typeof u.baseLatency=="number"?u.baseLatency:p==="balanced"?512/d:p==="interactive"||p===void 0?256/d:p==="playback"?1024/d:Math.max(2,Math.min(128,Math.round(p*d/128)))*128/d,this._nativeAudioContext=u,c.name==="webkitAudioContext"?(this._nativeGainNode=u.createGain(),this._nativeOscillatorNode=u.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(u.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,u.state==="running"){this._state="suspended";const m=()=>{this._state==="suspended"&&(this._state=null),u.removeEventListener("statechange",m)};u.addEventListener("statechange",m)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),Kc(this)}))}createMediaElementSource(h){return new i(this,{mediaElement:h})}createMediaStreamDestination(){return new o(this)}createMediaStreamSource(h){return new r(this,{mediaStream:h})}createMediaStreamTrackSource(h){return new a(this,{mediaStreamTrack:h})}resume(){return this._state==="suspended"?new Promise((h,u)=>{const p=()=>{this._nativeAudioContext.removeEventListener("statechange",p),this._nativeAudioContext.state==="running"?h():this.resume().then(h,u)};this._nativeAudioContext.addEventListener("statechange",p)}):this._nativeAudioContext.resume().catch(h=>{throw h===void 0||h.code===15?t():h})}suspend(){return this._nativeAudioContext.suspend().catch(h=>{throw h===void 0?t():h})}},Bd=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p=r(u),d=i(u,h,p),m=p?t(a):null;super(l,!1,d,m),this._isNodeOfNativeOfflineAudioContext=p,this._nativeAudioDestinationNode=d}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},Dd=s=>{const t=new WeakMap,e=async(n,i)=>{const o=i.destination;return t.set(i,o),await s(n,i,o),o};return{render(n,i){const o=t.get(i);return o!==void 0?Promise.resolve(o):e(n,i)}}},Fd=(s,t,e,n,i,o,r,a)=>(c,l)=>{const h=l.listener,u=()=>{const w=new Float32Array(1),T=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),x=r(l);let C=!1,E=[0,0,-1,0,1,0],S=[0,0,0];const M=()=>{if(C)return;C=!0;const R=n(l,256,9,0);R.onaudioprocess=({inputBuffer:D})=>{const N=[o(D,w,0),o(D,w,1),o(D,w,2),o(D,w,3),o(D,w,4),o(D,w,5)];N.some((z,U)=>z!==E[U])&&(h.setOrientation(...N),E=N);const V=[o(D,w,6),o(D,w,7),o(D,w,8)];V.some((z,U)=>z!==S[U])&&(h.setPosition(...V),S=V)},T.connect(R)},I=R=>D=>{D!==E[R]&&(E[R]=D,h.setOrientation(...E))},A=R=>D=>{D!==S[R]&&(S[R]=D,h.setPosition(...S))},P=(R,D,N)=>{const V=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:D});V.connect(T,0,R),V.start(),Object.defineProperty(V.offset,"defaultValue",{get(){return D}});const z=s({context:c},x,V.offset,Vt,jt);return a(z,"value",U=>()=>U.call(z),U=>$=>{try{U.call(z,$)}catch(B){if(B.code!==9)throw B}M(),x&&N($)}),z.cancelAndHoldAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.cancelAndHoldAtTime),z.cancelScheduledValues=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.cancelScheduledValues),z.exponentialRampToValueAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.exponentialRampToValueAtTime),z.linearRampToValueAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.linearRampToValueAtTime),z.setTargetAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.setTargetAtTime),z.setValueAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.setValueAtTime),z.setValueCurveAtTime=(U=>x?()=>{throw i()}:(...$)=>{const B=U.apply(z,$);return M(),B})(z.setValueCurveAtTime),z};return{forwardX:P(0,0,I(0)),forwardY:P(1,0,I(1)),forwardZ:P(2,-1,I(2)),positionX:P(6,0,A(0)),positionY:P(7,0,A(1)),positionZ:P(8,0,A(2)),upX:P(3,0,I(3)),upY:P(4,1,I(4)),upZ:P(5,0,I(5))}},{forwardX:p,forwardY:d,forwardZ:m,positionX:b,positionY:g,positionZ:f,upX:_,upY:k,upZ:v}=h.forwardX===void 0?u():h;return{get forwardX(){return p},get forwardY(){return d},get forwardZ(){return m},get positionX(){return b},get positionY(){return g},get positionZ(){return f},get upX(){return _},get upY(){return k},get upZ(){return v}}},Vi=s=>"context"in s,ei=s=>Vi(s[0]),Fn=(s,t,e,n)=>{for(const i of s)if(e(i)){if(n)return!1;throw Error("The set contains at least one similar element.")}return s.add(t),!0},Xa=(s,t,[e,n],i)=>{Fn(s,[t,e,n],o=>o[0]===t&&o[1]===e,i)},Za=(s,[t,e,n],i)=>{const o=s.get(t);o===void 0?s.set(t,new Set([[e,n]])):Fn(o,[e,n],r=>r[0]===e,i)},ls=s=>"inputs"in s,Ui=(s,t,e,n)=>{if(ls(t)){const i=t.inputs[n];return s.connect(i,e,0),[i,e,0]}return s.connect(t,e,n),[t,e,n]},Qc=(s,t,e)=>{for(const n of s)if(n[0]===t&&n[1]===e)return s.delete(n),n;return null},Od=(s,t,e)=>io(s,n=>n[0]===t&&n[1]===e),Jc=(s,t)=>{if(!Qs(s).delete(t))throw new Error("Missing the expected event listener.")},th=(s,t,e)=>{const n=me(s,t),i=io(n,o=>o[0]===e);return n.size===0&&s.delete(t),i},qi=(s,t,e,n)=>{ls(t)?s.disconnect(t.inputs[n],e,0):s.disconnect(t,e,n)},ut=s=>me(Br,s),zs=s=>me(Dr,s),Mn=s=>ur.has(s),Ri=s=>!ts.has(s),Ya=(s,t)=>new Promise(e=>{if(t!==null)e(!0);else{const n=s.createScriptProcessor(256,1,1),i=s.createGain(),o=s.createBuffer(1,2,44100),r=o.getChannelData(0);r[0]=1,r[1]=1;const a=s.createBufferSource();a.buffer=o,a.loop=!0,a.connect(n).connect(s.destination),a.connect(i),a.disconnect(i),n.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,h=>h===1)?e(!0):e(!1),a.stop(),n.onaudioprocess=null,a.disconnect(n),n.disconnect(s.destination)},a.start()}}),Po=(s,t)=>{const e=new Map;for(const n of s)for(const i of n){const o=e.get(i);e.set(i,o===void 0?1:o+1)}e.forEach((n,i)=>t(i,n))},$i=s=>"context"in s,Ld=s=>{const t=new Map;s.connect=(e=>(n,i=0,o=0)=>{const r=$i(n)?e(n,i,o):e(n,i),a=t.get(n);return a===void 0?t.set(n,[{input:o,output:i}]):a.every(c=>c.input!==o||c.output!==i)&&a.push({input:o,output:i}),r})(s.connect.bind(s)),s.disconnect=(e=>(n,i,o)=>{if(e.apply(s),n===void 0)t.clear();else if(typeof n=="number")for(const[r,a]of t){const c=a.filter(l=>l.output!==n);c.length===0?t.delete(r):t.set(r,c)}else if(t.has(n))if(i===void 0)t.delete(n);else{const r=t.get(n);if(r!==void 0){const a=r.filter(c=>c.output!==i&&(c.input!==o||o===void 0));a.length===0?t.delete(n):t.set(n,a)}}for(const[r,a]of t)a.forEach(c=>{$i(r)?s.connect(r,c.output,c.input):s.connect(r,c.output)})})(s.disconnect)},zd=(s,t,e,n)=>{const{activeInputs:i,passiveInputs:o}=ti(t),{outputs:r}=Ut(s),a=Qs(s),c=l=>{const h=ut(s),u=zs(t);if(l){const p=th(o,s,e);Xa(i,s,p,!1),!n&&!Mn(s)&&h.connect(u,e)}else{const p=Od(i,s,e);Za(o,p,!1),!n&&!Mn(s)&&h.disconnect(u,e)}};return Fn(r,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),Ue(s)?Xa(i,s,[e,c],!0):Za(o,[s,e,c],!0),!0):!1},Vd=(s,t,e,n)=>{const{activeInputs:i,passiveInputs:o}=Ut(t),r=Qc(i[n],s,e);return r===null?[Xc(o,s,e,n)[2],!1]:[r[2],!0]},Ud=(s,t,e)=>{const{activeInputs:n,passiveInputs:i}=ti(t),o=Qc(n,s,e);return o===null?[th(i,s,e)[1],!1]:[o[2],!0]},Or=(s,t,e,n,i)=>{const[o,r]=Vd(s,e,n,i);if(o!==null&&(Jc(s,o),r&&!t&&!Mn(s)&&qi(ut(s),ut(e),n,i)),Ue(e)){const{activeInputs:a}=Ut(e);fr(e,a)}},Lr=(s,t,e,n)=>{const[i,o]=Ud(s,e,n);i!==null&&(Jc(s,i),o&&!t&&!Mn(s)&&ut(s).disconnect(zs(e),n))},qd=(s,t)=>{const e=Ut(s),n=[];for(const i of e.outputs)ei(i)?Or(s,t,...i):Lr(s,t,...i),n.push(i[0]);return e.outputs.clear(),n},$d=(s,t,e)=>{const n=Ut(s),i=[];for(const o of n.outputs)o[1]===e&&(ei(o)?Or(s,t,...o):Lr(s,t,...o),i.push(o[0]),n.outputs.delete(o));return i},jd=(s,t,e,n,i)=>{const o=Ut(s);return Array.from(o.outputs).filter(r=>r[0]===e&&(n===void 0||r[1]===n)&&(i===void 0||r[2]===i)).map(r=>(ei(r)?Or(s,t,...r):Lr(s,t,...r),o.outputs.delete(r),r[0]))},Gd=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,m,b)=>class extends l{constructor(f,_,k,v){super(k),this._context=f,this._nativeAudioNode=k;const w=h(f);u(w)&&e(Ya,()=>Ya(w,b))!==!0&&Ld(k),Br.set(this,k),Wc.set(this,new Set),f.state!=="closed"&&_&&es(this),s(this,v,k)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(f){this._nativeAudioNode.channelCount=f}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(f){this._nativeAudioNode.channelCountMode=f}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(f){this._nativeAudioNode.channelInterpretation=f}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(f,_=0,k=0){if(_<0||_>=this._nativeAudioNode.numberOfOutputs)throw i();const v=h(this._context),w=m(v);if(p(f)||d(f))throw o();if(Vi(f)){const C=ut(f);try{const S=Ui(this._nativeAudioNode,C,_,k),M=Ri(this);(w||M)&&this._nativeAudioNode.disconnect(...S),this.context.state!=="closed"&&!M&&Ri(f)&&es(f)}catch(S){throw S.code===12?o():S}if(t(this,f,_,k,w)){const S=c([this],f);Po(S,n(w))}return f}const T=zs(f);if(T.name==="playbackRate"&&T.maxValue===1024)throw r();try{this._nativeAudioNode.connect(T,_),(w||Ri(this))&&this._nativeAudioNode.disconnect(T,_)}catch(C){throw C.code===12?o():C}if(zd(this,f,_,w)){const C=c([this],f);Po(C,n(w))}}disconnect(f,_,k){let v;const w=h(this._context),T=m(w);if(f===void 0)v=qd(this,T);else if(typeof f=="number"){if(f<0||f>=this.numberOfOutputs)throw i();v=$d(this,T,f)}else{if(_!==void 0&&(_<0||_>=this.numberOfOutputs)||Vi(f)&&k!==void 0&&(k<0||k>=f.numberOfInputs))throw i();if(v=jd(this,T,f,_,k),v.length===0)throw o()}for(const x of v){const C=c([this],x);Po(C,a)}}},Wd=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>(d,m,b,g=null,f=null)=>{const _=b.value,k=new nd(_),v=m?n(k):null,w={get defaultValue(){return _},get maxValue(){return g===null?b.maxValue:g},get minValue(){return f===null?b.minValue:f},get value(){return b.value},set value(T){b.value=T,w.setValueAtTime(T,d.context.currentTime)},cancelAndHoldAtTime(T){if(typeof b.cancelAndHoldAtTime=="function")v===null&&k.flush(d.context.currentTime),k.add(i(T)),b.cancelAndHoldAtTime(T);else{const x=Array.from(k).pop();v===null&&k.flush(d.context.currentTime),k.add(i(T));const C=Array.from(k).pop();b.cancelScheduledValues(T),x!==C&&C!==void 0&&(C.type==="exponentialRampToValue"?b.exponentialRampToValueAtTime(C.value,C.endTime):C.type==="linearRampToValue"?b.linearRampToValueAtTime(C.value,C.endTime):C.type==="setValue"?b.setValueAtTime(C.value,C.startTime):C.type==="setValueCurve"&&b.setValueCurveAtTime(C.values,C.startTime,C.duration))}return w},cancelScheduledValues(T){return v===null&&k.flush(d.context.currentTime),k.add(o(T)),b.cancelScheduledValues(T),w},exponentialRampToValueAtTime(T,x){if(T===0)throw new RangeError;if(!Number.isFinite(x)||x<0)throw new RangeError;const C=d.context.currentTime;return v===null&&k.flush(C),Array.from(k).length===0&&(k.add(l(_,C)),b.setValueAtTime(_,C)),k.add(r(T,x)),b.exponentialRampToValueAtTime(T,x),w},linearRampToValueAtTime(T,x){const C=d.context.currentTime;return v===null&&k.flush(C),Array.from(k).length===0&&(k.add(l(_,C)),b.setValueAtTime(_,C)),k.add(a(T,x)),b.linearRampToValueAtTime(T,x),w},setTargetAtTime(T,x,C){return v===null&&k.flush(d.context.currentTime),k.add(c(T,x,C)),b.setTargetAtTime(T,x,C),w},setValueAtTime(T,x){return v===null&&k.flush(d.context.currentTime),k.add(l(T,x)),b.setValueAtTime(T,x),w},setValueCurveAtTime(T,x,C){const E=T instanceof Float32Array?T:new Float32Array(T);if(u!==null&&u.name==="webkitAudioContext"){const S=x+C,M=d.context.sampleRate,I=Math.ceil(x*M),A=Math.floor(S*M),P=A-I,R=new Float32Array(P);for(let N=0;N<P;N+=1){const V=(E.length-1)/C*((I+N)/M-x),z=Math.floor(V),U=Math.ceil(V);R[N]=z===U?E[z]:(1-(V-z))*E[z]+(1-(U-V))*E[U]}v===null&&k.flush(d.context.currentTime),k.add(h(R,x,C)),b.setValueCurveAtTime(R,x,C);const D=A/M;D<S&&p(w,R[R.length-1],D),p(w,E[E.length-1],S)}else v===null&&k.flush(d.context.currentTime),k.add(h(E,x,C)),b.setValueCurveAtTime(E,x,C);return w}};return e.set(w,b),t.set(w,d),s(w,v),w},Hd=s=>({replay(t){for(const e of s)if(e.type==="exponentialRampToValue"){const{endTime:n,value:i}=e;t.exponentialRampToValueAtTime(i,n)}else if(e.type==="linearRampToValue"){const{endTime:n,value:i}=e;t.linearRampToValueAtTime(i,n)}else if(e.type==="setTarget"){const{startTime:n,target:i,timeConstant:o}=e;t.setTargetAtTime(i,n,o)}else if(e.type==="setValue"){const{startTime:n,value:i}=e;t.setValueAtTime(i,n)}else if(e.type==="setValueCurve"){const{duration:n,startTime:i,values:o}=e;t.setValueCurveAtTime(o,i,n)}else throw new Error("Can't apply an unknown automation.")}});class eh{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((n,i)=>t.call(e,n,i,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const Xd={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},Zd=(s,t,e,n,i,o,r,a,c,l,h,u,p,d)=>class extends t{constructor(b,g,f){var _;const k=a(b),v=c(k),w=h({...Xd,...f});p(w);const T=dr.get(k),x=T==null?void 0:T.get(g),C=v||k.state!=="closed"?k:(_=r(k))!==null&&_!==void 0?_:k,E=i(C,v?null:b.baseLatency,l,g,x,w),S=v?n(g,w,x):null;super(b,!0,E,S);const M=[];E.parameters.forEach((A,P)=>{const R=e(this,v,A);M.push([P,R])}),this._nativeAudioWorkletNode=E,this._onprocessorerror=null,this._parameters=new eh(M),v&&s(k,this);const{activeInputs:I}=o(this);u(E,I)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(b){const g=typeof b=="function"?d(this,b):null;this._nativeAudioWorkletNode.onprocessorerror=g;const f=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=f!==null&&f===g?b:f}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function ji(s,t,e,n,i){if(typeof s.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),s.copyFromChannel(t[e],n,i);else{const o=s.getChannelData(n);if(t[e].byteLength===0)t[e]=o.slice(i,i+128);else{const r=new Float32Array(o.buffer,i*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(r)}}}const nh=(s,t,e,n,i)=>{typeof s.copyToChannel=="function"?t[e].byteLength!==0&&s.copyToChannel(t[e],n,i):t[e].byteLength!==0&&s.getChannelData(n).set(t[e],i)},Gi=(s,t)=>{const e=[];for(let n=0;n<s;n+=1){const i=[],o=typeof t=="number"?t:t[n];for(let r=0;r<o;r+=1)i.push(new Float32Array(128));e.push(i)}return e},Yd=(s,t)=>{const e=me(pr,s),n=ut(t);return me(e,n)},Kd=async(s,t,e,n,i,o,r)=>{const a=t===null?Math.ceil(s.context.length/128)*128:t.length,c=n.channelCount*n.numberOfInputs,l=i.reduce((g,f)=>g+f,0),h=l===0?null:e.createBuffer(l,a,e.sampleRate);if(o===void 0)throw new Error("Missing the processor constructor.");const u=Ut(s),p=await Yd(e,s),d=Gi(n.numberOfInputs,n.channelCount),m=Gi(n.numberOfOutputs,i),b=Array.from(s.parameters.keys()).reduce((g,f)=>({...g,[f]:new Float32Array(128)}),{});for(let g=0;g<a;g+=128){if(n.numberOfInputs>0&&t!==null)for(let f=0;f<n.numberOfInputs;f+=1)for(let _=0;_<n.channelCount;_+=1)ji(t,d[f],_,_,g);o.parameterDescriptors!==void 0&&t!==null&&o.parameterDescriptors.forEach(({name:f},_)=>{ji(t,b,f,c+_,g)});for(let f=0;f<n.numberOfInputs;f+=1)for(let _=0;_<i[f];_+=1)m[f][_].byteLength===0&&(m[f][_]=new Float32Array(128));try{const f=d.map((k,v)=>u.activeInputs[v].size===0?[]:k),_=r(g/e.sampleRate,e.sampleRate,()=>p.process(f,m,b));if(h!==null)for(let k=0,v=0;k<n.numberOfOutputs;k+=1){for(let w=0;w<i[k];w+=1)nh(h,m[k],w,v+w,g);v+=i[k]}if(!_)break}catch(f){s.dispatchEvent(new ErrorEvent("processorerror",{colno:f.colno,filename:f.filename,lineno:f.lineno,message:f.message}));break}}return h},Qd=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,m,b)=>(g,f,_)=>{const k=new WeakMap;let v=null;const w=async(T,x)=>{let C=h(T),E=null;const S=Lt(C,x),M=Array.isArray(f.outputChannelCount)?f.outputChannelCount:Array.from(f.outputChannelCount);if(u===null){const I=M.reduce((D,N)=>D+N,0),A=i(x,{channelCount:Math.max(1,I),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,I)}),P=[];for(let D=0;D<T.numberOfOutputs;D+=1)P.push(n(x,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:M[D]}));const R=r(x,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1});R.connect=t.bind(null,P),R.disconnect=c.bind(null,P),E=[A,P,R]}else S||(C=new u(x,g));if(k.set(x,E===null?C:E[2]),E!==null){if(v===null){if(_===void 0)throw new Error("Missing the processor constructor.");if(p===null)throw new Error("Missing the native OfflineAudioContext constructor.");const N=T.channelCount*T.numberOfInputs,V=_.parameterDescriptors===void 0?0:_.parameterDescriptors.length,z=N+V;v=Kd(T,z===0?null:await(async()=>{const $=new p(z,Math.ceil(T.context.length/128)*128,x.sampleRate),B=[],Y=[];for(let it=0;it<f.numberOfInputs;it+=1)B.push(r($,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1})),Y.push(i($,{channelCount:f.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:f.channelCount}));const st=await Promise.all(Array.from(T.parameters.values()).map(async it=>{const xt=o($,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:it.value});return await d($,it,xt.offset),xt})),H=n($,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,N+V)});for(let it=0;it<f.numberOfInputs;it+=1){B[it].connect(Y[it]);for(let xt=0;xt<f.channelCount;xt+=1)Y[it].connect(H,xt,it*f.channelCount+xt)}for(const[it,xt]of st.entries())xt.connect(H,0,N+it),xt.start(0);return H.connect($.destination),await Promise.all(B.map(it=>m(T,$,it))),b($)})(),x,f,M,_,l)}const I=await v,A=e(x,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[P,R,D]=E;I!==null&&(A.buffer=I,A.start(0)),A.connect(P);for(let N=0,V=0;N<T.numberOfOutputs;N+=1){const z=R[N];for(let U=0;U<M[N];U+=1)P.connect(z,V+U,U);V+=M[N]}return D}if(S)for(const[I,A]of T.parameters.entries())await s(x,A,C.parameters.get(I));else for(const[I,A]of T.parameters.entries())await d(x,A,C.parameters.get(I));return await m(T,x,C),C};return{render(T,x){a(x,T);const C=k.get(x);return C!==void 0?Promise.resolve(C):w(T,x)}}},Jd=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,m,b,g,f,_,k)=>class extends m{constructor(w,T){super(w,T),this._nativeContext=w,this._audioWorklet=s===void 0?void 0:{addModule:(x,C)=>s(this,x,C)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new i(this)}createBuffer(w,T,x){return new e({length:T,numberOfChannels:w,sampleRate:x})}createBufferSource(){return new n(this)}createChannelMerger(w=6){return new o(this,{numberOfInputs:w})}createChannelSplitter(w=6){return new r(this,{numberOfOutputs:w})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(w=1){return new h(this,{maxDelayTime:w})}createDynamicsCompressor(){return new u(this)}createGain(){return new p(this)}createIIRFilter(w,T){return new d(this,{feedback:T,feedforward:w})}createOscillator(){return new b(this)}createPanner(){return new g(this)}createPeriodicWave(w,T,x={disableNormalization:!1}){return new f(this,{...x,imag:T,real:w})}createStereoPanner(){return new _(this)}createWaveShaper(){return new k(this)}decodeAudioData(w,T,x){return l(this._nativeContext,w).then(C=>(typeof T=="function"&&T(C),C),C=>{throw typeof x=="function"&&x(C),C})}},tp={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},ep=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...tp,...h},d=i(u,p),m=r(u),b=m?e():null;super(l,!1,d,b),this._Q=t(this,m,d.Q,Vt,jt),this._detune=t(this,m,d.detune,1200*Math.log2(Vt),-1200*Math.log2(Vt)),this._frequency=t(this,m,d.frequency,l.sampleRate/2,0),this._gain=t(this,m,d.gain,40*Math.log10(Vt),jt),this._nativeBiquadFilterNode=d,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,h,u){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,h,u)}catch(p){throw p.code===11?n():p}if(l.length!==h.length||h.length!==u.length)throw n()}},np=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Lt(l,c);if(!h){const u={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,u)}return o.set(c,l),h?(await s(c,a.Q,l.Q),await s(c,a.detune,l.detune),await s(c,a.frequency,l.frequency),await s(c,a.gain,l.gain)):(await n(c,a.Q,l.Q),await n(c,a.detune,l.detune),await n(c,a.frequency,l.frequency),await n(c,a.gain,l.gain)),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},sp=(s,t)=>(e,n)=>{const i=t.get(e);if(i!==void 0)return i;const o=s.get(e);if(o!==void 0)return o;try{const r=n();return r instanceof Promise?(s.set(e,r),r.catch(()=>!1).then(a=>(s.delete(e),t.set(e,a),a))):(t.set(e,r),r)}catch{return t.set(e,!1),!1}},ip={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},op=(s,t,e,n,i)=>class extends s{constructor(r,a){const c=n(r),l={...ip,...a},h=e(c,l),u=i(c)?t():null;super(r,!1,h,u)}},rp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Lt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},ap={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},lp=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h=o({...ap,...c}),u=e(l,h),p=i(l)?t():null;super(a,!1,u,p)}},cp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Lt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},hp=s=>(t,e,n)=>s(e,t,n),up=s=>(t,e,n=0,i=0)=>{const o=t[n];if(o===void 0)throw s();return $i(e)?o.connect(e,0,i):o.connect(e,0)},dp=s=>(t,e)=>{const n=s(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),i=t.createBuffer(1,2,44100);return n.buffer=i,n.loop=!0,n.connect(e),n.start(),()=>{n.stop(),n.disconnect(e)}},pp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},fp=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...pp,...l},p=n(h,u),d=o(h),m=d?e():null;super(c,!1,p,m),this._constantSourceNodeRenderer=m,this._nativeConstantSourceNode=p,this._offset=t(this,d,p.offset,Vt,jt),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeConstantSourceNode.onended=l;const h=this._nativeConstantSourceNode.onended;this._onended=h!==null&&h===l?c:h}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){es(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),Ue(this)&&Js(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},mp=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const p=Lt(u,h);if(!p){const d={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,offset:u.offset.value};u=t(h,d),r!==null&&u.start(r),a!==null&&u.stop(a)}return o.set(h,u),p?await s(h,l.offset,u.offset):await n(h,l.offset,u.offset),await i(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=o.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},gp=s=>t=>(s[0]=t,s[0]),yp={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},bp=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h={...yp,...c},u=e(l,h),d=i(l)?t():null;super(a,!1,u,d),this._isBufferNullified=!1,this._nativeConvolverNode=u,h.buffer!==null&&o(this,h.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,o(this,0)}else this._isBufferNullified=!1,o(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},vp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Lt(a,r)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=s(r,l)}return n.set(r,a),ls(a)?await e(o,r,a.inputs[0]):await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},_p=(s,t)=>(e,n,i)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,n,i)}catch(o){throw o.name==="SyntaxError"?s():o}},xp=()=>new DOMException("","DataCloneError"),Ka=s=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(n=>{const i=()=>{e.onmessage=null,t.close(),e.close(),n()};e.onmessage=()=>i();try{t.postMessage(s,[s])}catch{}finally{i()}})},wp=(s,t,e,n,i,o,r,a,c,l,h)=>(u,p)=>{const d=r(u)?u:o(u);if(i.has(p)){const m=e();return Promise.reject(m)}try{i.add(p)}catch{}return t(c,()=>c(d))?d.decodeAudioData(p).then(m=>(Ka(p).catch(()=>{}),t(a,()=>a(m))||h(m),s.add(m),m)):new Promise((m,b)=>{const g=async()=>{try{await Ka(p)}catch{}},f=_=>{b(_),g()};try{d.decodeAudioData(p,_=>{typeof _.copyFromChannel!="function"&&(l(_),Fr(_)),s.add(_),g().then(()=>m(_))},_=>{f(_===null?n():_)})}catch(_){f(_)}})},kp=(s,t,e,n,i,o,r,a)=>(c,l)=>{const h=t.get(c);if(h===void 0)throw new Error("Missing the expected cycle count.");const u=o(c.context),p=a(u);if(h===l){if(t.delete(c),!p&&r(c)){const d=n(c),{outputs:m}=e(c);for(const b of m)if(ei(b)){const g=n(b[0]);s(d,g,b[1],b[2])}else{const g=i(b[0]);d.connect(g,b[1])}}}else t.set(c,h-l)},Cp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},Ep=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...Cp,...l},p=n(h,u),d=o(h),m=d?e(u.maxDelayTime):null;super(c,!1,p,m),this._delayTime=t(this,d,p.delayTime),r(this,u.maxDelayTime)}get delayTime(){return this._delayTime}},Tp=(s,t,e,n,i)=>o=>{const r=new WeakMap,a=async(c,l)=>{let h=e(c);const u=Lt(h,l);if(!u){const p={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,delayTime:h.delayTime.value,maxDelayTime:o};h=t(l,p)}return r.set(l,h),u?await s(l,c.delayTime,h.delayTime):await n(l,c.delayTime,h.delayTime),await i(c,l,h),h};return{render(c,l){const h=r.get(l);return h!==void 0?Promise.resolve(h):a(c,l)}}},Sp=s=>(t,e,n,i)=>s(t[i],o=>o[0]===e&&o[1]===n),Mp=s=>(t,e)=>{s(t).delete(e)},Ip=s=>"delayTime"in s,Ap=(s,t,e)=>function n(i,o){const r=Vi(o)?o:e(s,o);if(Ip(r))return[];if(i[0]===r)return[i];if(i.includes(r))return[];const{outputs:a}=t(r);return Array.from(a).map(c=>n([...i,r],c[0])).reduce((c,l)=>c.concat(l),[])},wi=(s,t,e)=>{const n=t[e];if(n===void 0)throw s();return n},Np=s=>(t,e=void 0,n=void 0,i=0)=>e===void 0?t.forEach(o=>o.disconnect()):typeof e=="number"?wi(s,t,e).disconnect():$i(e)?n===void 0?t.forEach(o=>o.disconnect(e)):i===void 0?wi(s,t,n).disconnect(e,0):wi(s,t,n).disconnect(e,0,i):n===void 0?t.forEach(o=>o.disconnect(e)):wi(s,t,n).disconnect(e,0),Pp={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Rp=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...Pp,...h},d=n(u,p),m=r(u),b=m?e():null;super(l,!1,d,b),this._attack=t(this,m,d.attack),this._knee=t(this,m,d.knee),this._nativeDynamicsCompressorNode=d,this._ratio=t(this,m,d.ratio),this._release=t(this,m,d.release),this._threshold=t(this,m,d.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const h=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=h,i()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const h=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=h,i()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Bp=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Lt(l,c);if(!h){const u={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,u)}return o.set(c,l),h?(await s(c,a.attack,l.attack),await s(c,a.knee,l.knee),await s(c,a.ratio,l.ratio),await s(c,a.release,l.release),await s(c,a.threshold,l.threshold)):(await n(c,a.attack,l.attack),await n(c,a.knee,l.knee),await n(c,a.ratio,l.ratio),await n(c,a.release,l.release),await n(c,a.threshold,l.threshold)),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Dp=()=>new DOMException("","EncodingError"),Fp=s=>t=>new Promise((e,n)=>{if(s===null){n(new SyntaxError);return}const i=s.document.head;if(i===null)n(new SyntaxError);else{const o=s.document.createElement("script"),r=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(r),c=s.onerror,l=()=>{s.onerror=c,URL.revokeObjectURL(a)};s.onerror=(h,u,p,d,m)=>{if(u===a||u===s.location.href&&p===1&&d===1)return l(),n(m),!1;if(c!==null)return c(h,u,p,d,m)},o.onerror=()=>{l(),n(new SyntaxError)},o.onload=()=>{l(),e()},o.src=a,o.type="module",i.appendChild(o)}}),Op=s=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,n,i){if(n!==null){let o=this._listeners.get(n);o===void 0&&(o=s(this,n),typeof n=="function"&&this._listeners.set(n,o)),this._nativeEventTarget.addEventListener(e,o,i)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,n,i){const o=n===null?void 0:this._listeners.get(n);this._nativeEventTarget.removeEventListener(e,o===void 0?null:o,i)}},Lp=s=>(t,e,n)=>{Object.defineProperties(s,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return n()}finally{s!==null&&(delete s.currentFrame,delete s.currentTime)}},zp=s=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw s()},Vp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},Up=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...Vp,...c},u=n(l,h),p=o(l),d=p?e():null;super(a,!1,u,d),this._gain=t(this,p,u.gain,Vt,jt)}get gain(){return this._gain}},qp=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Lt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,u)}return o.set(c,l),h?await s(c,a.gain,l.gain):await n(c,a.gain,l.gain),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},$p=(s,t)=>e=>t(s,e),jp=s=>t=>{const e=s(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},Gp=s=>t=>{var e;return(e=s.get(t))!==null&&e!==void 0?e:0},Wp=s=>t=>{const e=s(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},Hp=s=>t=>s.get(t),At=()=>new DOMException("","InvalidStateError"),Xp=s=>t=>{const e=s.get(t);if(e===void 0)throw At();return e},Zp=(s,t)=>e=>{let n=s.get(e);if(n!==void 0)return n;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return n=new t(1,1,44100),s.set(e,n),n},Yp=s=>t=>{const e=s.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},oo=()=>new DOMException("","InvalidAccessError"),Kp=s=>{s.getFrequencyResponse=(t=>(e,n,i)=>{if(e.length!==n.length||n.length!==i.length)throw oo();return t.call(s,e,n,i)})(s.getFrequencyResponse)},Qp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},Jp=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h=i(l),u={...Qp,...c},p=t(l,h?null:a.baseLatency,u),d=h?e(u.feedback,u.feedforward):null;super(a,!1,p,d),Kp(p),this._nativeIIRFilterNode=p,o(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},sh=(s,t,e,n,i,o,r,a,c,l,h)=>{const u=l.length;let p=a;for(let d=0;d<u;d+=1){let m=e[0]*l[d];for(let b=1;b<i;b+=1){const g=p-b&c-1;m+=e[b]*o[g],m-=s[b]*r[g]}for(let b=i;b<n;b+=1)m+=e[b]*o[p-b&c-1];for(let b=i;b<t;b+=1)m-=s[b]*r[p-b&c-1];o[p]=l[d],r[p]=m,p=p+1&c-1,h[d]=m}return p},tf=(s,t,e,n)=>{const i=e instanceof Float64Array?e:new Float64Array(e),o=n instanceof Float64Array?n:new Float64Array(n),r=i.length,a=o.length,c=Math.min(r,a);if(i[0]!==1){for(let m=0;m<r;m+=1)o[m]/=i[0];for(let m=1;m<a;m+=1)i[m]/=i[0]}const l=32,h=new Float32Array(l),u=new Float32Array(l),p=t.createBuffer(s.numberOfChannels,s.length,s.sampleRate),d=s.numberOfChannels;for(let m=0;m<d;m+=1){const b=s.getChannelData(m),g=p.getChannelData(m);h.fill(0),u.fill(0),sh(i,r,o,a,c,h,u,0,l,b,g)}return p},ef=(s,t,e,n,i)=>(o,r)=>{const a=new WeakMap;let c=null;const l=async(h,u)=>{let p=null,d=t(h);const m=Lt(d,u);if(u.createIIRFilter===void 0?p=s(u,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):m||(d=u.createIIRFilter(r,o)),a.set(u,p===null?d:p),p!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const g=new e(h.context.destination.channelCount,h.context.length,u.sampleRate);c=(async()=>{await n(h,g,g.destination);const f=await i(g);return tf(f,u,o,r)})()}const b=await c;return p.buffer=b,p.start(0),p}return await n(h,u,d),d};return{render(h,u){const p=a.get(u);return p!==void 0?Promise.resolve(p):l(h,u)}}},nf=(s,t,e,n,i,o)=>r=>(a,c)=>{const l=s.get(a);if(l===void 0){if(!r&&o(a)){const h=n(a),{outputs:u}=e(a);for(const p of u)if(ei(p)){const d=n(p[0]);t(h,d,p[1],p[2])}else{const d=i(p[0]);h.disconnect(d,p[1])}}s.set(a,c)}else s.set(a,l+c)},sf=(s,t)=>e=>{const n=s.get(e);return t(n)||t(e)},of=(s,t)=>e=>s.has(e)||t(e),rf=(s,t)=>e=>s.has(e)||t(e),af=(s,t)=>e=>{const n=s.get(e);return t(n)||t(e)},lf=s=>t=>s!==null&&t instanceof s,cf=s=>t=>s!==null&&typeof s.AudioNode=="function"&&t instanceof s.AudioNode,hf=s=>t=>s!==null&&typeof s.AudioParam=="function"&&t instanceof s.AudioParam,uf=(s,t)=>e=>s(e)||t(e),df=s=>t=>s!==null&&t instanceof s,pf=s=>s!==null&&s.isSecureContext,ff=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o),c=t(a,r);if(n(a))throw TypeError();super(o,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},mf={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},gf=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o);if(n(a))throw new TypeError;const c={...mf,...r},l=t(a,c);super(o,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},yf=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o),c=t(a,r);if(n(a))throw new TypeError;super(o,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},bf=(s,t,e)=>class extends s{constructor(i,o){const r=e(i),a=t(r,o);super(i,!0,a,null)}},vf=(s,t,e,n,i,o)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,so.set(this,a),n(a)&&i.set(a,new Set),this._destination=new s(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?o(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},Vs=s=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=s.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},_f=(s,t)=>(e,n,i)=>{const o=new Set;return e.connect=(r=>(a,c=0,l=0)=>{const h=o.size===0;if(t(a))return r.call(e,a,c,l),s(o,[a,c,l],u=>u[0]===a&&u[1]===c&&u[2]===l,!0),h&&n(),a;r.call(e,a,c),s(o,[a,c],u=>u[0]===a&&u[1]===c,!0),h&&n()})(e.connect),e.disconnect=(r=>(a,c,l)=>{const h=o.size>0;if(a===void 0)r.apply(e),o.clear();else if(typeof a=="number"){r.call(e,a);for(const p of o)p[1]===a&&o.delete(p)}else{t(a)?r.call(e,a,c,l):r.call(e,a,c);for(const p of o)p[0]===a&&(c===void 0||p[1]===c)&&(l===void 0||p[2]===l)&&o.delete(p)}const u=o.size===0;h&&u&&i()})(e.disconnect),e},ft=(s,t,e)=>{const n=t[e];n!==void 0&&n!==s[e]&&(s[e]=n)},Et=(s,t)=>{ft(s,t,"channelCount"),ft(s,t,"channelCountMode"),ft(s,t,"channelInterpretation")},Qa=s=>typeof s.getFloatTimeDomainData=="function",xf=s=>{s.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);s.getByteTimeDomainData(e);const n=Math.max(e.length,s.fftSize);for(let i=0;i<n;i+=1)t[i]=(e[i]-128)*.0078125;return t}},wf=(s,t)=>(e,n)=>{const i=e.createAnalyser();if(Et(i,n),!(n.maxDecibels>n.minDecibels))throw t();return ft(i,n,"fftSize"),ft(i,n,"maxDecibels"),ft(i,n,"minDecibels"),ft(i,n,"smoothingTimeConstant"),s(Qa,()=>Qa(i))||xf(i),i},kf=s=>s===null?null:s.hasOwnProperty("AudioBuffer")?s.AudioBuffer:null,yt=(s,t,e)=>{const n=t[e];n!==void 0&&n!==s[e].value&&(s[e].value=n)},Cf=s=>{s.start=(t=>{let e=!1;return(n=0,i=0,o)=>{if(e)throw At();t.call(s,n,i,o),e=!0}})(s.start)},zr=s=>{s.start=(t=>(e=0,n=0,i)=>{if(typeof i=="number"&&i<0||n<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(s,e,n,i)})(s.start)},Vr=s=>{s.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(s,e)})(s.stop)},Ef=(s,t,e,n,i,o,r,a,c,l,h)=>(u,p)=>{const d=u.createBufferSource();return Et(d,p),yt(d,p,"playbackRate"),ft(d,p,"buffer"),ft(d,p,"loop"),ft(d,p,"loopEnd"),ft(d,p,"loopStart"),t(e,()=>e(u))||Cf(d),t(n,()=>n(u))||c(d),t(i,()=>i(u))||l(d,u),t(o,()=>o(u))||zr(d),t(r,()=>r(u))||h(d,u),t(a,()=>a(u))||Vr(d),s(u,d),d},Tf=s=>s===null?null:s.hasOwnProperty("AudioContext")?s.AudioContext:s.hasOwnProperty("webkitAudioContext")?s.webkitAudioContext:null,Sf=(s,t)=>(e,n,i)=>{const o=e.destination;if(o.channelCount!==n)try{o.channelCount=n}catch{}i&&o.channelCountMode!=="explicit"&&(o.channelCountMode="explicit"),o.maxChannelCount===0&&Object.defineProperty(o,"maxChannelCount",{value:n});const r=s(e,{channelCount:n,channelCountMode:o.channelCountMode,channelInterpretation:o.channelInterpretation,gain:1});return t(r,"channelCount",a=>()=>a.call(r),a=>c=>{a.call(r,c);try{o.channelCount=c}catch(l){if(c>o.maxChannelCount)throw l}}),t(r,"channelCountMode",a=>()=>a.call(r),a=>c=>{a.call(r,c),o.channelCountMode=c}),t(r,"channelInterpretation",a=>()=>a.call(r),a=>c=>{a.call(r,c),o.channelInterpretation=c}),Object.defineProperty(r,"maxChannelCount",{get:()=>o.maxChannelCount}),r.connect(o),r},Mf=s=>s===null?null:s.hasOwnProperty("AudioWorkletNode")?s.AudioWorkletNode:null,If=s=>{const{port1:t}=new MessageChannel;try{t.postMessage(s)}finally{t.close()}},Af=(s,t,e,n,i)=>(o,r,a,c,l,h)=>{if(a!==null)try{const u=new a(o,c,h),p=new Map;let d=null;if(Object.defineProperties(u,{channelCount:{get:()=>h.channelCount,set:()=>{throw s()}},channelCountMode:{get:()=>"explicit",set:()=>{throw s()}},onprocessorerror:{get:()=>d,set:m=>{typeof d=="function"&&u.removeEventListener("processorerror",d),d=typeof m=="function"?m:null,typeof d=="function"&&u.addEventListener("processorerror",d)}}}),u.addEventListener=(m=>(...b)=>{if(b[0]==="processorerror"){const g=typeof b[1]=="function"?b[1]:typeof b[1]=="object"&&b[1]!==null&&typeof b[1].handleEvent=="function"?b[1].handleEvent:null;if(g!==null){const f=p.get(b[1]);f!==void 0?b[1]=f:(b[1]=_=>{_.type==="error"?(Object.defineProperties(_,{type:{value:"processorerror"}}),g(_)):g(new ErrorEvent(b[0],{..._}))},p.set(g,b[1]))}}return m.call(u,"error",b[1],b[2]),m.call(u,...b)})(u.addEventListener),u.removeEventListener=(m=>(...b)=>{if(b[0]==="processorerror"){const g=p.get(b[1]);g!==void 0&&(p.delete(b[1]),b[1]=g)}return m.call(u,"error",b[1],b[2]),m.call(u,b[0],b[1],b[2])})(u.removeEventListener),h.numberOfOutputs!==0){const m=e(o,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return u.connect(m).connect(o.destination),i(u,()=>m.disconnect(),()=>m.connect(o.destination))}return u}catch(u){throw u.code===11?n():u}if(l===void 0)throw n();return If(h),t(o,r,l,h)},ih=(s,t)=>s===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(s*t))))),Nf=s=>new Promise((t,e)=>{const{port1:n,port2:i}=new MessageChannel;n.onmessage=({data:o})=>{n.close(),i.close(),t(o)},n.onmessageerror=({data:o})=>{n.close(),i.close(),e(o)},i.postMessage(s)}),Pf=async(s,t)=>{const e=await Nf(t);return new s(e)},Rf=(s,t,e,n)=>{let i=pr.get(s);i===void 0&&(i=new WeakMap,pr.set(s,i));const o=Pf(e,n);return i.set(t,o),o},Bf=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>(d,m,b,g)=>{if(g.numberOfInputs===0&&g.numberOfOutputs===0)throw c();const f=Array.isArray(g.outputChannelCount)?g.outputChannelCount:Array.from(g.outputChannelCount);if(f.some(L=>L<1))throw c();if(f.length!==g.numberOfOutputs)throw t();if(g.channelCountMode!=="explicit")throw c();const _=g.channelCount*g.numberOfInputs,k=f.reduce((L,W)=>L+W,0),v=b.parameterDescriptors===void 0?0:b.parameterDescriptors.length;if(_+v>6||k>6)throw c();const w=new MessageChannel,T=[],x=[];for(let L=0;L<g.numberOfInputs;L+=1)T.push(r(d,{channelCount:g.channelCount,channelCountMode:g.channelCountMode,channelInterpretation:g.channelInterpretation,gain:1})),x.push(i(d,{channelCount:g.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:g.channelCount}));const C=[];if(b.parameterDescriptors!==void 0)for(const{defaultValue:L,maxValue:W,minValue:kt,name:mt}of b.parameterDescriptors){const ot=o(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:g.parameterData[mt]!==void 0?g.parameterData[mt]:L===void 0?0:L});Object.defineProperties(ot.offset,{defaultValue:{get:()=>L===void 0?0:L},maxValue:{get:()=>W===void 0?Vt:W},minValue:{get:()=>kt===void 0?jt:kt}}),C.push(ot)}const E=n(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,_+v)}),S=ih(m,d.sampleRate),M=a(d,S,_+v,Math.max(1,k)),I=i(d,{channelCount:Math.max(1,k),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,k)}),A=[];for(let L=0;L<g.numberOfOutputs;L+=1)A.push(n(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:f[L]}));for(let L=0;L<g.numberOfInputs;L+=1){T[L].connect(x[L]);for(let W=0;W<g.channelCount;W+=1)x[L].connect(E,W,L*g.channelCount+W)}const P=new eh(b.parameterDescriptors===void 0?[]:b.parameterDescriptors.map(({name:L},W)=>{const kt=C[W];return kt.connect(E,0,_+W),kt.start(0),[L,kt.offset]}));E.connect(M);let R=g.channelInterpretation,D=null;const N=g.numberOfOutputs===0?[M]:A,V={get bufferSize(){return S},get channelCount(){return g.channelCount},set channelCount(L){throw e()},get channelCountMode(){return g.channelCountMode},set channelCountMode(L){throw e()},get channelInterpretation(){return R},set channelInterpretation(L){for(const W of T)W.channelInterpretation=L;R=L},get context(){return M.context},get inputs(){return T},get numberOfInputs(){return g.numberOfInputs},get numberOfOutputs(){return g.numberOfOutputs},get onprocessorerror(){return D},set onprocessorerror(L){typeof D=="function"&&V.removeEventListener("processorerror",D),D=typeof L=="function"?L:null,typeof D=="function"&&V.addEventListener("processorerror",D)},get parameters(){return P},get port(){return w.port2},addEventListener(...L){return M.addEventListener(L[0],L[1],L[2])},connect:s.bind(null,N),disconnect:l.bind(null,N),dispatchEvent(...L){return M.dispatchEvent(L[0])},removeEventListener(...L){return M.removeEventListener(L[0],L[1],L[2])}},z=new Map;w.port1.addEventListener=(L=>(...W)=>{if(W[0]==="message"){const kt=typeof W[1]=="function"?W[1]:typeof W[1]=="object"&&W[1]!==null&&typeof W[1].handleEvent=="function"?W[1].handleEvent:null;if(kt!==null){const mt=z.get(W[1]);mt!==void 0?W[1]=mt:(W[1]=ot=>{h(d.currentTime,d.sampleRate,()=>kt(ot))},z.set(kt,W[1]))}}return L.call(w.port1,W[0],W[1],W[2])})(w.port1.addEventListener),w.port1.removeEventListener=(L=>(...W)=>{if(W[0]==="message"){const kt=z.get(W[1]);kt!==void 0&&(z.delete(W[1]),W[1]=kt)}return L.call(w.port1,W[0],W[1],W[2])})(w.port1.removeEventListener);let U=null;Object.defineProperty(w.port1,"onmessage",{get:()=>U,set:L=>{typeof U=="function"&&w.port1.removeEventListener("message",U),U=typeof L=="function"?L:null,typeof U=="function"&&(w.port1.addEventListener("message",U),w.port1.start())}}),b.prototype.port=w.port1;let $=null;Rf(d,V,b,g).then(L=>$=L);const Y=Gi(g.numberOfInputs,g.channelCount),st=Gi(g.numberOfOutputs,f),H=b.parameterDescriptors===void 0?[]:b.parameterDescriptors.reduce((L,{name:W})=>({...L,[W]:new Float32Array(128)}),{});let it=!0;const xt=()=>{g.numberOfOutputs>0&&M.disconnect(I);for(let L=0,W=0;L<g.numberOfOutputs;L+=1){const kt=A[L];for(let mt=0;mt<f[L];mt+=1)I.disconnect(kt,W+mt,mt);W+=f[L]}},q=new Map;M.onaudioprocess=({inputBuffer:L,outputBuffer:W})=>{if($!==null){const kt=u(V);for(let mt=0;mt<S;mt+=128){for(let ot=0;ot<g.numberOfInputs;ot+=1)for(let gt=0;gt<g.channelCount;gt+=1)ji(L,Y[ot],gt,gt,mt);b.parameterDescriptors!==void 0&&b.parameterDescriptors.forEach(({name:ot},gt)=>{ji(L,H,ot,_+gt,mt)});for(let ot=0;ot<g.numberOfInputs;ot+=1)for(let gt=0;gt<f[ot];gt+=1)st[ot][gt].byteLength===0&&(st[ot][gt]=new Float32Array(128));try{const ot=Y.map((ne,Ze)=>{if(kt[Ze].size>0)return q.set(Ze,S/128),ne;const No=q.get(Ze);return No===void 0?[]:(ne.every(Yu=>Yu.every(Ku=>Ku===0))&&(No===1?q.delete(Ze):q.set(Ze,No-1)),ne)});it=h(d.currentTime+mt/d.sampleRate,d.sampleRate,()=>$.process(ot,st,H));for(let ne=0,Ze=0;ne<g.numberOfOutputs;ne+=1){for(let bs=0;bs<f[ne];bs+=1)nh(W,st[ne],bs,Ze+bs,mt);Ze+=f[ne]}}catch(ot){it=!1,V.dispatchEvent(new ErrorEvent("processorerror",{colno:ot.colno,filename:ot.filename,lineno:ot.lineno,message:ot.message}))}if(!it){for(let ot=0;ot<g.numberOfInputs;ot+=1){T[ot].disconnect(x[ot]);for(let gt=0;gt<g.channelCount;gt+=1)x[mt].disconnect(E,gt,ot*g.channelCount+gt)}if(b.parameterDescriptors!==void 0){const ot=b.parameterDescriptors.length;for(let gt=0;gt<ot;gt+=1){const ne=C[gt];ne.disconnect(E,0,_+gt),ne.stop()}}E.disconnect(M),M.onaudioprocess=null,mn?xt():qn();break}}}};let mn=!1;const gn=r(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Un=()=>M.connect(gn).connect(d.destination),qn=()=>{M.disconnect(gn),gn.disconnect()},Xu=()=>{if(it){qn(),g.numberOfOutputs>0&&M.connect(I);for(let L=0,W=0;L<g.numberOfOutputs;L+=1){const kt=A[L];for(let mt=0;mt<f[L];mt+=1)I.connect(kt,W+mt,mt);W+=f[L]}}mn=!0},Zu=()=>{it&&(Un(),xt()),mn=!1};return Un(),p(V,Xu,Zu)},oh=(s,t)=>{const e=s.createBiquadFilter();return Et(e,t),yt(e,t,"Q"),yt(e,t,"detune"),yt(e,t,"frequency"),yt(e,t,"gain"),ft(e,t,"type"),e},Df=(s,t)=>(e,n)=>{const i=e.createChannelMerger(n.numberOfInputs);return s!==null&&s.name==="webkitAudioContext"&&t(e,i),Et(i,n),i},Ff=s=>{const t=s.numberOfOutputs;Object.defineProperty(s,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw At()}}),Object.defineProperty(s,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw At()}}),Object.defineProperty(s,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw At()}})},ni=(s,t)=>{const e=s.createChannelSplitter(t.numberOfOutputs);return Et(e,t),Ff(e),e},Of=(s,t,e,n,i)=>(o,r)=>{if(o.createConstantSource===void 0)return e(o,r);const a=o.createConstantSource();return Et(a,r),yt(a,r,"offset"),t(n,()=>n(o))||zr(a),t(i,()=>i(o))||Vr(a),s(o,a),a},cs=(s,t)=>(s.connect=t.connect.bind(t),s.disconnect=t.disconnect.bind(t),s),Lf=(s,t,e,n)=>(i,{offset:o,...r})=>{const a=i.createBuffer(1,2,44100),c=t(i,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(i,{...r,gain:o}),h=a.getChannelData(0);h[0]=1,h[1]=1,c.buffer=a,c.loop=!0;const u={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(m){l.channelCount=m},get channelCountMode(){return l.channelCountMode},set channelCountMode(m){l.channelCountMode=m},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(m){l.channelInterpretation=m},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(m){c.onended=m},addEventListener(...m){return c.addEventListener(m[0],m[1],m[2])},dispatchEvent(...m){return c.dispatchEvent(m[0])},removeEventListener(...m){return c.removeEventListener(m[0],m[1],m[2])},start(m=0){c.start.call(c,m)},stop(m=0){c.stop.call(c,m)}},p=()=>c.connect(l),d=()=>c.disconnect(l);return s(i,c),n(cs(u,l),p,d)},zf=(s,t)=>(e,n)=>{const i=e.createConvolver();if(Et(i,n),n.disableNormalization===i.normalize&&(i.normalize=!n.disableNormalization),ft(i,n,"buffer"),n.channelCount>2||(t(i,"channelCount",o=>()=>o.call(i),o=>r=>{if(r>2)throw s();return o.call(i,r)}),n.channelCountMode==="max"))throw s();return t(i,"channelCountMode",o=>()=>o.call(i),o=>r=>{if(r==="max")throw s();return o.call(i,r)}),i},rh=(s,t)=>{const e=s.createDelay(t.maxDelayTime);return Et(e,t),yt(e,t,"delayTime"),e},Vf=s=>(t,e)=>{const n=t.createDynamicsCompressor();if(Et(n,e),e.channelCount>2||e.channelCountMode==="max")throw s();return yt(n,e,"attack"),yt(n,e,"knee"),yt(n,e,"ratio"),yt(n,e,"release"),yt(n,e,"threshold"),n},Zt=(s,t)=>{const e=s.createGain();return Et(e,t),yt(e,t,"gain"),e},Uf=s=>(t,e,n)=>{if(t.createIIRFilter===void 0)return s(t,e,n);const i=t.createIIRFilter(n.feedforward,n.feedback);return Et(i,n),i};function qf(s,t){const e=t[0]*t[0]+t[1]*t[1];return[(s[0]*t[0]+s[1]*t[1])/e,(s[1]*t[0]-s[0]*t[1])/e]}function $f(s,t){return[s[0]*t[0]-s[1]*t[1],s[0]*t[1]+s[1]*t[0]]}function Ja(s,t){let e=[0,0];for(let n=s.length-1;n>=0;n-=1)e=$f(e,t),e[0]+=s[n];return e}const jf=(s,t,e,n)=>(i,o,{channelCount:r,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:h})=>{const u=ih(o,i.sampleRate),p=l instanceof Float64Array?l:new Float64Array(l),d=h instanceof Float64Array?h:new Float64Array(h),m=p.length,b=d.length,g=Math.min(m,b);if(m===0||m>20)throw n();if(p[0]===0)throw t();if(b===0||b>20)throw n();if(d[0]===0)throw t();if(p[0]!==1){for(let C=0;C<b;C+=1)d[C]/=p[0];for(let C=1;C<m;C+=1)p[C]/=p[0]}const f=e(i,u,r,r);f.channelCount=r,f.channelCountMode=a,f.channelInterpretation=c;const _=32,k=[],v=[],w=[];for(let C=0;C<r;C+=1){k.push(0);const E=new Float32Array(_),S=new Float32Array(_);E.fill(0),S.fill(0),v.push(E),w.push(S)}f.onaudioprocess=C=>{const E=C.inputBuffer,S=C.outputBuffer,M=E.numberOfChannels;for(let I=0;I<M;I+=1){const A=E.getChannelData(I),P=S.getChannelData(I);k[I]=sh(p,m,d,b,g,v[I],w[I],k[I],_,A,P)}};const T=i.sampleRate/2;return cs({get bufferSize(){return u},get channelCount(){return f.channelCount},set channelCount(C){f.channelCount=C},get channelCountMode(){return f.channelCountMode},set channelCountMode(C){f.channelCountMode=C},get channelInterpretation(){return f.channelInterpretation},set channelInterpretation(C){f.channelInterpretation=C},get context(){return f.context},get inputs(){return[f]},get numberOfInputs(){return f.numberOfInputs},get numberOfOutputs(){return f.numberOfOutputs},addEventListener(...C){return f.addEventListener(C[0],C[1],C[2])},dispatchEvent(...C){return f.dispatchEvent(C[0])},getFrequencyResponse(C,E,S){if(C.length!==E.length||E.length!==S.length)throw s();const M=C.length;for(let I=0;I<M;I+=1){const A=-Math.PI*(C[I]/T),P=[Math.cos(A),Math.sin(A)],R=Ja(d,P),D=Ja(p,P),N=qf(R,D);E[I]=Math.sqrt(N[0]*N[0]+N[1]*N[1]),S[I]=Math.atan2(N[1],N[0])}},removeEventListener(...C){return f.removeEventListener(C[0],C[1],C[2])}},f)},Gf=(s,t)=>s.createMediaElementSource(t.mediaElement),Wf=(s,t)=>{const e=s.createMediaStreamDestination();return Et(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},Hf=(s,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((o,r)=>o.id<r.id?-1:o.id>r.id?1:0);const n=e.slice(0,1),i=s.createMediaStreamSource(new MediaStream(n));return Object.defineProperty(i,"mediaStream",{value:t}),i},Xf=(s,t)=>(e,{mediaStreamTrack:n})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(n);const i=new MediaStream([n]),o=e.createMediaStreamSource(i);if(n.kind!=="audio")throw s();if(t(e))throw new TypeError;return o},Zf=s=>s===null?null:s.hasOwnProperty("OfflineAudioContext")?s.OfflineAudioContext:s.hasOwnProperty("webkitOfflineAudioContext")?s.webkitOfflineAudioContext:null,Yf=(s,t,e,n,i,o)=>(r,a)=>{const c=r.createOscillator();return Et(c,a),yt(c,a,"detune"),yt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):ft(c,a,"type"),t(e,()=>e(r))||zr(c),t(n,()=>n(r))||o(c,r),t(i,()=>i(r))||Vr(c),s(r,c),c},Kf=s=>(t,e)=>{const n=t.createPanner();return n.orientationX===void 0?s(t,e):(Et(n,e),yt(n,e,"orientationX"),yt(n,e,"orientationY"),yt(n,e,"orientationZ"),yt(n,e,"positionX"),yt(n,e,"positionY"),yt(n,e,"positionZ"),ft(n,e,"coneInnerAngle"),ft(n,e,"coneOuterAngle"),ft(n,e,"coneOuterGain"),ft(n,e,"distanceModel"),ft(n,e,"maxDistance"),ft(n,e,"panningModel"),ft(n,e,"refDistance"),ft(n,e,"rolloffFactor"),n)},Qf=(s,t,e,n,i,o,r,a,c,l)=>(h,{coneInnerAngle:u,coneOuterAngle:p,coneOuterGain:d,distanceModel:m,maxDistance:b,orientationX:g,orientationY:f,orientationZ:_,panningModel:k,positionX:v,positionY:w,positionZ:T,refDistance:x,rolloffFactor:C,...E})=>{const S=h.createPanner();if(E.channelCount>2||E.channelCountMode==="max")throw r();Et(S,E);const M={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},I=e(h,{...M,channelInterpretation:"speakers",numberOfInputs:6}),A=n(h,{...E,gain:1}),P=n(h,{...M,gain:1}),R=n(h,{...M,gain:0}),D=n(h,{...M,gain:0}),N=n(h,{...M,gain:0}),V=n(h,{...M,gain:0}),z=n(h,{...M,gain:0}),U=i(h,256,6,1),$=o(h,{...M,curve:new Float32Array([1,1]),oversample:"none"});let B=[g,f,_],Y=[v,w,T];const st=new Float32Array(1);U.onaudioprocess=({inputBuffer:q})=>{const mn=[c(q,st,0),c(q,st,1),c(q,st,2)];mn.some((Un,qn)=>Un!==B[qn])&&(S.setOrientation(...mn),B=mn);const gn=[c(q,st,3),c(q,st,4),c(q,st,5)];gn.some((Un,qn)=>Un!==Y[qn])&&(S.setPosition(...gn),Y=gn)},Object.defineProperty(R.gain,"defaultValue",{get:()=>0}),Object.defineProperty(D.gain,"defaultValue",{get:()=>0}),Object.defineProperty(N.gain,"defaultValue",{get:()=>0}),Object.defineProperty(V.gain,"defaultValue",{get:()=>0}),Object.defineProperty(z.gain,"defaultValue",{get:()=>0});const H={get bufferSize(){},get channelCount(){return S.channelCount},set channelCount(q){if(q>2)throw r();A.channelCount=q,S.channelCount=q},get channelCountMode(){return S.channelCountMode},set channelCountMode(q){if(q==="max")throw r();A.channelCountMode=q,S.channelCountMode=q},get channelInterpretation(){return S.channelInterpretation},set channelInterpretation(q){A.channelInterpretation=q,S.channelInterpretation=q},get coneInnerAngle(){return S.coneInnerAngle},set coneInnerAngle(q){S.coneInnerAngle=q},get coneOuterAngle(){return S.coneOuterAngle},set coneOuterAngle(q){S.coneOuterAngle=q},get coneOuterGain(){return S.coneOuterGain},set coneOuterGain(q){if(q<0||q>1)throw t();S.coneOuterGain=q},get context(){return S.context},get distanceModel(){return S.distanceModel},set distanceModel(q){S.distanceModel=q},get inputs(){return[A]},get maxDistance(){return S.maxDistance},set maxDistance(q){if(q<0)throw new RangeError;S.maxDistance=q},get numberOfInputs(){return S.numberOfInputs},get numberOfOutputs(){return S.numberOfOutputs},get orientationX(){return P.gain},get orientationY(){return R.gain},get orientationZ(){return D.gain},get panningModel(){return S.panningModel},set panningModel(q){S.panningModel=q},get positionX(){return N.gain},get positionY(){return V.gain},get positionZ(){return z.gain},get refDistance(){return S.refDistance},set refDistance(q){if(q<0)throw new RangeError;S.refDistance=q},get rolloffFactor(){return S.rolloffFactor},set rolloffFactor(q){if(q<0)throw new RangeError;S.rolloffFactor=q},addEventListener(...q){return A.addEventListener(q[0],q[1],q[2])},dispatchEvent(...q){return A.dispatchEvent(q[0])},removeEventListener(...q){return A.removeEventListener(q[0],q[1],q[2])}};u!==H.coneInnerAngle&&(H.coneInnerAngle=u),p!==H.coneOuterAngle&&(H.coneOuterAngle=p),d!==H.coneOuterGain&&(H.coneOuterGain=d),m!==H.distanceModel&&(H.distanceModel=m),b!==H.maxDistance&&(H.maxDistance=b),g!==H.orientationX.value&&(H.orientationX.value=g),f!==H.orientationY.value&&(H.orientationY.value=f),_!==H.orientationZ.value&&(H.orientationZ.value=_),k!==H.panningModel&&(H.panningModel=k),v!==H.positionX.value&&(H.positionX.value=v),w!==H.positionY.value&&(H.positionY.value=w),T!==H.positionZ.value&&(H.positionZ.value=T),x!==H.refDistance&&(H.refDistance=x),C!==H.rolloffFactor&&(H.rolloffFactor=C),(B[0]!==1||B[1]!==0||B[2]!==0)&&S.setOrientation(...B),(Y[0]!==0||Y[1]!==0||Y[2]!==0)&&S.setPosition(...Y);const it=()=>{A.connect(S),s(A,$,0,0),$.connect(P).connect(I,0,0),$.connect(R).connect(I,0,1),$.connect(D).connect(I,0,2),$.connect(N).connect(I,0,3),$.connect(V).connect(I,0,4),$.connect(z).connect(I,0,5),I.connect(U).connect(h.destination)},xt=()=>{A.disconnect(S),a(A,$,0,0),$.disconnect(P),P.disconnect(I),$.disconnect(R),R.disconnect(I),$.disconnect(D),D.disconnect(I),$.disconnect(N),N.disconnect(I),$.disconnect(V),V.disconnect(I),$.disconnect(z),z.disconnect(I),I.disconnect(U),U.disconnect(h.destination)};return l(cs(H,S),it,xt)},Jf=s=>(t,{disableNormalization:e,imag:n,real:i})=>{const o=n instanceof Float32Array?n:new Float32Array(n),r=i instanceof Float32Array?i:new Float32Array(i),a=t.createPeriodicWave(r,o,{disableNormalization:e});if(Array.from(n).length<2)throw s();return a},si=(s,t,e,n)=>s.createScriptProcessor(t,e,n),tm=(s,t)=>(e,n)=>{const i=n.channelCountMode;if(i==="clamped-max")throw t();if(e.createStereoPanner===void 0)return s(e,n);const o=e.createStereoPanner();return Et(o,n),yt(o,n,"pan"),Object.defineProperty(o,"channelCountMode",{get:()=>i,set:r=>{if(r!==i)throw t()}}),o},em=(s,t,e,n,i,o)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},h={...l,oversample:"none"},u=(m,b,g,f)=>{const _=new Float32Array(16385),k=new Float32Array(16385);for(let E=0;E<16385;E+=1){const S=E/16384*c;_[E]=Math.cos(S),k[E]=Math.sin(S)}const v=e(m,{...l,gain:0}),w=n(m,{...h,curve:_}),T=n(m,{...h,curve:a}),x=e(m,{...l,gain:0}),C=n(m,{...h,curve:k});return{connectGraph(){b.connect(v),b.connect(T.inputs===void 0?T:T.inputs[0]),b.connect(x),T.connect(g),g.connect(w.inputs===void 0?w:w.inputs[0]),g.connect(C.inputs===void 0?C:C.inputs[0]),w.connect(v.gain),C.connect(x.gain),v.connect(f,0,0),x.connect(f,0,1)},disconnectGraph(){b.disconnect(v),b.disconnect(T.inputs===void 0?T:T.inputs[0]),b.disconnect(x),T.disconnect(g),g.disconnect(w.inputs===void 0?w:w.inputs[0]),g.disconnect(C.inputs===void 0?C:C.inputs[0]),w.disconnect(v.gain),C.disconnect(x.gain),v.disconnect(f,0,0),x.disconnect(f,0,1)}}},p=(m,b,g,f)=>{const _=new Float32Array(16385),k=new Float32Array(16385),v=new Float32Array(16385),w=new Float32Array(16385),T=Math.floor(16385/2);for(let N=0;N<16385;N+=1)if(N>T){const V=(N-T)/(16384-T)*c;_[N]=Math.cos(V),k[N]=Math.sin(V),v[N]=0,w[N]=1}else{const V=N/(16384-T)*c;_[N]=1,k[N]=0,v[N]=Math.cos(V),w[N]=Math.sin(V)}const x=t(m,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),C=e(m,{...l,gain:0}),E=n(m,{...h,curve:_}),S=e(m,{...l,gain:0}),M=n(m,{...h,curve:k}),I=n(m,{...h,curve:a}),A=e(m,{...l,gain:0}),P=n(m,{...h,curve:v}),R=e(m,{...l,gain:0}),D=n(m,{...h,curve:w});return{connectGraph(){b.connect(x),b.connect(I.inputs===void 0?I:I.inputs[0]),x.connect(C,0),x.connect(S,0),x.connect(A,1),x.connect(R,1),I.connect(g),g.connect(E.inputs===void 0?E:E.inputs[0]),g.connect(M.inputs===void 0?M:M.inputs[0]),g.connect(P.inputs===void 0?P:P.inputs[0]),g.connect(D.inputs===void 0?D:D.inputs[0]),E.connect(C.gain),M.connect(S.gain),P.connect(A.gain),D.connect(R.gain),C.connect(f,0,0),A.connect(f,0,0),S.connect(f,0,1),R.connect(f,0,1)},disconnectGraph(){b.disconnect(x),b.disconnect(I.inputs===void 0?I:I.inputs[0]),x.disconnect(C,0),x.disconnect(S,0),x.disconnect(A,1),x.disconnect(R,1),I.disconnect(g),g.disconnect(E.inputs===void 0?E:E.inputs[0]),g.disconnect(M.inputs===void 0?M:M.inputs[0]),g.disconnect(P.inputs===void 0?P:P.inputs[0]),g.disconnect(D.inputs===void 0?D:D.inputs[0]),E.disconnect(C.gain),M.disconnect(S.gain),P.disconnect(A.gain),D.disconnect(R.gain),C.disconnect(f,0,0),A.disconnect(f,0,0),S.disconnect(f,0,1),R.disconnect(f,0,1)}}},d=(m,b,g,f,_)=>{if(b===1)return u(m,g,f,_);if(b===2)return p(m,g,f,_);throw i()};return(m,{channelCount:b,channelCountMode:g,pan:f,..._})=>{if(g==="max")throw i();const k=s(m,{..._,channelCount:1,channelCountMode:g,numberOfInputs:2}),v=e(m,{..._,channelCount:b,channelCountMode:g,gain:1}),w=e(m,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:f});let{connectGraph:T,disconnectGraph:x}=d(m,b,v,w,k);Object.defineProperty(w.gain,"defaultValue",{get:()=>0}),Object.defineProperty(w.gain,"maxValue",{get:()=>1}),Object.defineProperty(w.gain,"minValue",{get:()=>-1});const C={get bufferSize(){},get channelCount(){return v.channelCount},set channelCount(I){v.channelCount!==I&&(E&&x(),{connectGraph:T,disconnectGraph:x}=d(m,I,v,w,k),E&&T()),v.channelCount=I},get channelCountMode(){return v.channelCountMode},set channelCountMode(I){if(I==="clamped-max"||I==="max")throw i();v.channelCountMode=I},get channelInterpretation(){return v.channelInterpretation},set channelInterpretation(I){v.channelInterpretation=I},get context(){return v.context},get inputs(){return[v]},get numberOfInputs(){return v.numberOfInputs},get numberOfOutputs(){return v.numberOfOutputs},get pan(){return w.gain},addEventListener(...I){return v.addEventListener(I[0],I[1],I[2])},dispatchEvent(...I){return v.dispatchEvent(I[0])},removeEventListener(...I){return v.removeEventListener(I[0],I[1],I[2])}};let E=!1;const S=()=>{T(),E=!0},M=()=>{x(),E=!1};return o(cs(C,k),S,M)}},nm=(s,t,e,n,i,o,r)=>(a,c)=>{const l=a.createWaveShaper();if(o!==null&&o.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);Et(l,c);const h=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(h!==null&&h.length<2)throw t();ft(l,{curve:h},"curve"),ft(l,c,"oversample");let u=null,p=!1;return r(l,"curve",b=>()=>b.call(l),b=>g=>(b.call(l,g),p&&(n(g)&&u===null?u=s(a,l):!n(g)&&u!==null&&(u(),u=null)),g)),i(l,()=>{p=!0,n(l.curve)&&(u=s(a,l))},()=>{p=!1,u!==null&&(u(),u=null)})},sm=(s,t,e,n,i)=>(o,{curve:r,oversample:a,...c})=>{const l=o.createWaveShaper(),h=o.createWaveShaper();Et(l,c),Et(h,c);const u=e(o,{...c,gain:1}),p=e(o,{...c,gain:-1}),d=e(o,{...c,gain:1}),m=e(o,{...c,gain:-1});let b=null,g=!1,f=null;const _={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(w){u.channelCount=w,p.channelCount=w,l.channelCount=w,d.channelCount=w,h.channelCount=w,m.channelCount=w},get channelCountMode(){return l.channelCountMode},set channelCountMode(w){u.channelCountMode=w,p.channelCountMode=w,l.channelCountMode=w,d.channelCountMode=w,h.channelCountMode=w,m.channelCountMode=w},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(w){u.channelInterpretation=w,p.channelInterpretation=w,l.channelInterpretation=w,d.channelInterpretation=w,h.channelInterpretation=w,m.channelInterpretation=w},get context(){return l.context},get curve(){return f},set curve(w){if(w!==null&&w.length<2)throw t();if(w===null)l.curve=w,h.curve=w;else{const T=w.length,x=new Float32Array(T+2-T%2),C=new Float32Array(T+2-T%2);x[0]=w[0],C[0]=-w[T-1];const E=Math.ceil((T+1)/2),S=(T+1)/2-1;for(let M=1;M<E;M+=1){const I=M/E*S,A=Math.floor(I),P=Math.ceil(I);x[M]=A===P?w[A]:(1-(I-A))*w[A]+(1-(P-I))*w[P],C[M]=A===P?-w[T-1-A]:-((1-(I-A))*w[T-1-A])-(1-(P-I))*w[T-1-P]}x[E]=T%2===1?w[E-1]:(w[E-2]+w[E-1])/2,l.curve=x,h.curve=C}f=w,g&&(n(f)&&b===null?b=s(o,u):b!==null&&(b(),b=null))},get inputs(){return[u]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(w){l.oversample=w,h.oversample=w},addEventListener(...w){return u.addEventListener(w[0],w[1],w[2])},dispatchEvent(...w){return u.dispatchEvent(w[0])},removeEventListener(...w){return u.removeEventListener(w[0],w[1],w[2])}};r!==null&&(_.curve=r instanceof Float32Array?r:new Float32Array(r)),a!==_.oversample&&(_.oversample=a);const k=()=>{u.connect(l).connect(d),u.connect(p).connect(h).connect(m).connect(d),g=!0,n(f)&&(b=s(o,u))},v=()=>{u.disconnect(l),l.disconnect(d),u.disconnect(p),p.disconnect(h),h.disconnect(m),m.disconnect(d),g=!1,b!==null&&(b(),b=null)};return i(cs(_,d),k,v)},$t=()=>new DOMException("","NotSupportedError"),im={numberOfChannels:1},om=(s,t,e,n,i)=>class extends s{constructor(r,a,c){let l;if(typeof r=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:r,sampleRate:c};else if(typeof r=="object")l=r;else throw new Error("The given parameters are not valid.");const{length:h,numberOfChannels:u,sampleRate:p}={...im,...l},d=n(u,h,p);t(Vs,()=>Vs(d))||d.addEventListener("statechange",(()=>{let m=0;const b=g=>{this._state==="running"&&(m>0?(d.removeEventListener("statechange",b),g.stopImmediatePropagation(),this._waitForThePromiseToSettle(g)):m+=1)};return b})()),super(d,u),this._length=h,this._nativeOfflineAudioContext=d,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",i(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,Kc(this)}))}_waitForThePromiseToSettle(r){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(r):setTimeout(()=>this._waitForThePromiseToSettle(r))}},rm={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},am=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...rm,...l},p=e(h,u),d=o(h),m=d?n():null,b=c.sampleRate/2;super(c,!1,p,m),this._detune=t(this,d,p.detune,153600,-153600),this._frequency=t(this,d,p.frequency,b,-b),this._nativeOscillatorNode=p,this._onended=null,this._oscillatorNodeRenderer=m,this._oscillatorNodeRenderer!==null&&u.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=u.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeOscillatorNode.onended=l;const h=this._nativeOscillatorNode.onended;this._onended=h!==null&&h===l?c:h}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){es(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),Ue(this)&&Js(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},lm=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null,c=null;const l=async(h,u)=>{let p=e(h);const d=Lt(p,u);if(!d){const m={channelCount:p.channelCount,channelCountMode:p.channelCountMode,channelInterpretation:p.channelInterpretation,detune:p.detune.value,frequency:p.frequency.value,periodicWave:r===null?void 0:r,type:p.type};p=t(u,m),a!==null&&p.start(a),c!==null&&p.stop(c)}return o.set(u,p),d?(await s(u,h.detune,p.detune),await s(u,h.frequency,p.frequency)):(await n(u,h.detune,p.detune),await n(u,h.frequency,p.frequency)),await i(h,u,p),p};return{set periodicWave(h){r=h},set start(h){a=h},set stop(h){c=h},render(h,u){const p=o.get(u);return p!==void 0?Promise.resolve(p):l(h,u)}}},cm={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},hm=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...cm,...l},p=e(h,u),d=o(h),m=d?n():null;super(c,!1,p,m),this._nativePannerNode=p,this._orientationX=t(this,d,p.orientationX,Vt,jt),this._orientationY=t(this,d,p.orientationY,Vt,jt),this._orientationZ=t(this,d,p.orientationZ,Vt,jt),this._positionX=t(this,d,p.positionX,Vt,jt),this._positionY=t(this,d,p.positionY,Vt,jt),this._positionZ=t(this,d,p.positionZ,Vt,jt),r(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},um=(s,t,e,n,i,o,r,a,c,l)=>()=>{const h=new WeakMap;let u=null;const p=async(d,m)=>{let b=null,g=o(d);const f={channelCount:g.channelCount,channelCountMode:g.channelCountMode,channelInterpretation:g.channelInterpretation},_={...f,coneInnerAngle:g.coneInnerAngle,coneOuterAngle:g.coneOuterAngle,coneOuterGain:g.coneOuterGain,distanceModel:g.distanceModel,maxDistance:g.maxDistance,panningModel:g.panningModel,refDistance:g.refDistance,rolloffFactor:g.rolloffFactor},k=Lt(g,m);if("bufferSize"in g)b=n(m,{...f,gain:1});else if(!k){const v={..._,orientationX:g.orientationX.value,orientationY:g.orientationY.value,orientationZ:g.orientationZ.value,positionX:g.positionX.value,positionY:g.positionY.value,positionZ:g.positionZ.value};g=i(m,v)}if(h.set(m,b===null?g:b),b!==null){if(u===null){if(r===null)throw new Error("Missing the native OfflineAudioContext constructor.");const M=new r(6,d.context.length,m.sampleRate),I=t(M,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});I.connect(M.destination),u=(async()=>{const A=await Promise.all([d.orientationX,d.orientationY,d.orientationZ,d.positionX,d.positionY,d.positionZ].map(async(P,R)=>{const D=e(M,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:R===0?1:0});return await a(M,P,D.offset),D}));for(let P=0;P<6;P+=1)A[P].connect(I,0,P),A[P].start(0);return l(M)})()}const v=await u,w=n(m,{...f,gain:1});await c(d,m,w);const T=[];for(let M=0;M<v.numberOfChannels;M+=1)T.push(v.getChannelData(M));let x=[T[0][0],T[1][0],T[2][0]],C=[T[3][0],T[4][0],T[5][0]],E=n(m,{...f,gain:1}),S=i(m,{..._,orientationX:x[0],orientationY:x[1],orientationZ:x[2],positionX:C[0],positionY:C[1],positionZ:C[2]});w.connect(E).connect(S.inputs[0]),S.connect(b);for(let M=128;M<v.length;M+=128){const I=[T[0][M],T[1][M],T[2][M]],A=[T[3][M],T[4][M],T[5][M]];if(I.some((P,R)=>P!==x[R])||A.some((P,R)=>P!==C[R])){x=I,C=A;const P=M/m.sampleRate;E.gain.setValueAtTime(0,P),E=n(m,{...f,gain:0}),S=i(m,{..._,orientationX:x[0],orientationY:x[1],orientationZ:x[2],positionX:C[0],positionY:C[1],positionZ:C[2]}),E.gain.setValueAtTime(1,P),w.connect(E).connect(S.inputs[0]),S.connect(b)}}return b}return k?(await s(m,d.orientationX,g.orientationX),await s(m,d.orientationY,g.orientationY),await s(m,d.orientationZ,g.orientationZ),await s(m,d.positionX,g.positionX),await s(m,d.positionY,g.positionY),await s(m,d.positionZ,g.positionZ)):(await a(m,d.orientationX,g.orientationX),await a(m,d.orientationY,g.orientationY),await a(m,d.orientationZ,g.orientationZ),await a(m,d.positionX,g.positionX),await a(m,d.positionY,g.positionY),await a(m,d.positionZ,g.positionZ)),ls(g)?await c(d,m,g.inputs[0]):await c(d,m,g),g};return{render(d,m){const b=h.get(m);return b!==void 0?Promise.resolve(b):p(d,m)}}},dm={disableNormalization:!1},pm=(s,t,e,n)=>class ah{constructor(o,r){const a=t(o),c=n({...dm,...r}),l=s(a,c);return e.add(l),l}static[Symbol.hasInstance](o){return o!==null&&typeof o=="object"&&Object.getPrototypeOf(o)===ah.prototype||e.has(o)}},fm=(s,t)=>(e,n,i)=>(s(n).replay(i),t(n,e,i)),mm=(s,t,e)=>async(n,i,o)=>{const r=s(n);await Promise.all(r.activeInputs.map((a,c)=>Array.from(a).map(async([l,h])=>{const p=await t(l).render(l,i),d=n.context.destination;!e(l)&&(n!==d||!e(n))&&p.connect(o,h,c)})).reduce((a,c)=>[...a,...c],[]))},gm=(s,t,e)=>async(n,i,o)=>{const r=t(n);await Promise.all(Array.from(r.activeInputs).map(async([a,c])=>{const h=await s(a).render(a,i);e(a)||h.connect(o,c)}))},ym=(s,t,e,n)=>i=>s(Vs,()=>Vs(i))?Promise.resolve(s(n,n)).then(o=>{if(!o){const r=e(i,512,0,1);i.oncomplete=()=>{r.onaudioprocess=null,r.disconnect()},r.onaudioprocess=()=>i.currentTime,r.connect(i.destination)}return i.startRendering()}):new Promise(o=>{const r=t(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});i.oncomplete=a=>{r.disconnect(),o(a.renderedBuffer)},r.connect(i.destination),i.startRendering()}),bm=s=>(t,e)=>{s.set(t,e)},vm=s=>(t,e)=>s.set(t,e),_m=(s,t,e,n,i,o,r,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(n(l)).map(h=>e(h).render(h,l)))).then(()=>i(l)).then(h=>(typeof h.copyFromChannel!="function"?(r(h),Fr(h)):t(o,()=>o(h))||a(h),s.add(h),h)),xm={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},wm=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...xm,...c},u=e(l,h),p=o(l),d=p?n():null;super(a,!1,u,d),this._pan=t(this,p,u.pan)}get pan(){return this._pan}},km=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Lt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,u)}return o.set(c,l),h?await s(c,a.pan,l.pan):await n(c,a.pan,l.pan),ls(l)?await i(a,c,l.inputs[0]):await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Cm=s=>()=>{if(s===null)return!1;try{new s({length:1,sampleRate:44100})}catch{return!1}return!0},Em=(s,t)=>async()=>{if(s===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),n=new t(1,128,44100),i=URL.createObjectURL(e);let o=!1,r=!1;try{await n.audioWorklet.addModule(i);const a=new s(n,"a",{numberOfOutputs:0}),c=n.createOscillator();a.port.onmessage=()=>o=!0,a.onprocessorerror=()=>r=!0,c.connect(a),c.start(0),await n.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(i)}return o&&!r},Tm=(s,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),n=s(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(i=>{e.oncomplete=()=>{n.disconnect(),i(e.currentTime!==0)},e.startRendering()})},Sm=()=>new DOMException("","UnknownError"),Mm={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},Im=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...Mm,...l},p=e(h,u),m=o(h)?n():null;super(c,!0,p,m),this._isCurveNullified=!1,this._nativeWaveShaperNode=p,r(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},Am=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Lt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=s(r,l)}return n.set(r,a),ls(a)?await e(o,r,a.inputs[0]):await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},Nm=()=>typeof window>"u"?null:window,Pm=(s,t)=>e=>{e.copyFromChannel=(n,i,o=0)=>{const r=s(o),a=s(i);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)n[u]=l[u+r]},e.copyToChannel=(n,i,o=0)=>{const r=s(o),a=s(i);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)l[u+r]=n[u]}},Rm=s=>t=>{t.copyFromChannel=(e=>(n,i,o=0)=>{const r=s(o),a=s(i);if(r<t.length)return e.call(t,n,a,r)})(t.copyFromChannel),t.copyToChannel=(e=>(n,i,o=0)=>{const r=s(o),a=s(i);if(r<t.length)return e.call(t,n,a,r)})(t.copyToChannel)},Bm=s=>(t,e)=>{const n=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=n),s(t,"buffer",i=>()=>{const o=i.call(t);return o===n?null:o},i=>o=>i.call(t,o===null?n:o))},Dm=(s,t)=>(e,n)=>{n.channelCount=1,n.channelCountMode="explicit",Object.defineProperty(n,"channelCount",{get:()=>1,set:()=>{throw s()}}),Object.defineProperty(n,"channelCountMode",{get:()=>"explicit",set:()=>{throw s()}});const i=e.createBufferSource();t(n,()=>{const a=n.numberOfInputs;for(let c=0;c<a;c+=1)i.connect(n,0,c)},()=>i.disconnect(n))},lh=(s,t,e)=>s.copyFromChannel===void 0?s.getChannelData(e)[0]:(s.copyFromChannel(t,e),t[0]),ch=s=>{if(s===null)return!1;const t=s.length;return t%2!==0?s[Math.floor(t/2)]!==0:s[t/2-1]+s[t/2]!==0},ii=(s,t,e,n)=>{let i=s;for(;!i.hasOwnProperty(t);)i=Object.getPrototypeOf(i);const{get:o,set:r}=Object.getOwnPropertyDescriptor(i,t);Object.defineProperty(s,t,{get:e(o),set:n(r)})},Fm=s=>({...s,outputChannelCount:s.outputChannelCount!==void 0?s.outputChannelCount:s.numberOfInputs===1&&s.numberOfOutputs===1?[s.channelCount]:Array.from({length:s.numberOfOutputs},()=>1)}),Om=s=>({...s,channelCount:s.numberOfOutputs}),Lm=s=>{const{imag:t,real:e}=s;return t===void 0?e===void 0?{...s,imag:[0,0],real:[0,0]}:{...s,imag:Array.from(e,()=>0),real:e}:e===void 0?{...s,imag:t,real:Array.from(t,()=>0)}:{...s,imag:t,real:e}},hh=(s,t,e)=>{try{s.setValueAtTime(t,e)}catch(n){if(n.code!==9)throw n;hh(s,t,e+1e-7)}},zm=s=>{const t=s.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},Vm=s=>{const t=s.createBufferSource(),e=s.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},Um=s=>{const t=s.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},Ur=s=>{const t=s.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},uh=s=>{const t=s.createBuffer(1,1,44100),e=s.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},qr=s=>{const t=s.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},qm=s=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(s)}finally{t.close(),e.close()}},$m=s=>{s.start=(t=>(e=0,n=0,i)=>{const o=s.buffer,r=o===null?n:Math.min(o.duration,n);o!==null&&r>o.duration-.5/s.context.sampleRate?t.call(s,e,0,0):t.call(s,e,r,i)})(s.start)},dh=(s,t)=>{const e=t.createGain();s.connect(e);const n=(i=>()=>{i.call(s,e),s.removeEventListener("ended",n)})(s.disconnect);s.addEventListener("ended",n),cs(s,e),s.stop=(i=>{let o=!1;return(r=0)=>{if(o)try{i.call(s,r)}catch{e.gain.setValueAtTime(0,r)}else i.call(s,r),o=!0}})(s.stop)},hs=(s,t)=>e=>{const n={value:s};return Object.defineProperties(e,{currentTarget:n,target:n}),typeof t=="function"?t.call(s,e):t.handleEvent.call(s,e)},jm=cd(Fn),Gm=md(Fn),Wm=Sp(io),ph=new WeakMap,Hm=Gp(ph),ve=sp(new Map,new WeakMap),Me=Nm(),fh=wf(ve,Pe),$r=jp(Ut),Rt=mm(Ut,$r,Mn),Xm=_d(fh,ut,Rt),ht=Xp(so),We=Zf(Me),ct=df(We),mh=new WeakMap,gh=Op(hs),oi=Tf(Me),jr=lf(oi),Gr=cf(Me),yh=hf(Me),Us=Mf(Me),_t=Gd(hd(jc),fd(jm,Gm,Ui,Wm,qi,Ut,Hm,Qs,ut,Fn,Ue,Mn,Ri),ve,nf(ur,qi,Ut,ut,zs,Ue),Pe,oo,$t,kp(Ui,ur,Ut,ut,zs,ht,Ue,ct),Ap(mh,Ut,me),gh,ht,jr,Gr,yh,ct,Us),Zm=vd(_t,Xm,Pe,fh,ht,ct),Wr=new WeakSet,tl=kf(Me),bh=gp(new Uint32Array(1)),Hr=Pm(bh,Pe),Xr=Rm(bh),vh=wd(Wr,ve,$t,tl,We,Cm(tl),Hr,Xr),ro=gd(Zt),_h=gm($r,ti,Mn),Re=hp(_h),us=Ef(ro,ve,zm,Vm,Um,Ur,uh,qr,$m,Bm(ii),dh),Be=fm(Wp(ti),_h),Ym=Ed(Re,us,ut,Be,Rt),_e=Wd(ud(Gc),mh,Dr,Hd,sd,id,od,rd,ad,lr,qc,oi,hh),Km=Cd(_t,Ym,_e,At,us,ht,ct,hs),Qm=Bd(_t,Dd,Pe,At,Sf(Zt,ii),ht,ct,Rt),Jm=np(Re,oh,ut,Be,Rt),On=vm(ph),t0=ep(_t,_e,Jm,oo,oh,ht,ct,On),pn=_f(Fn,Gr),e0=Dm(At,pn),fn=Df(oi,e0),n0=rp(fn,ut,Rt),s0=op(_t,n0,fn,ht,ct),i0=cp(ni,ut,Rt),o0=lp(_t,i0,ni,ht,ct,Om),r0=Lf(ro,us,Zt,pn),ds=Of(ro,ve,r0,Ur,qr),a0=mp(Re,ds,ut,Be,Rt),l0=fp(_t,_e,a0,ds,ht,ct,hs),xh=zf($t,ii),c0=vp(xh,ut,Rt),h0=bp(_t,c0,xh,ht,ct,On),u0=Tp(Re,rh,ut,Be,Rt),d0=Ep(_t,_e,u0,rh,ht,ct,On),wh=Vf($t),p0=Bp(Re,wh,ut,Be,Rt),f0=Rp(_t,_e,p0,wh,$t,ht,ct,On),m0=qp(Re,Zt,ut,Be,Rt),g0=Up(_t,_e,m0,Zt,ht,ct),y0=jf(oo,At,si,$t),ao=ym(ve,Zt,si,Tm(Zt,We)),b0=ef(us,ut,We,Rt,ao),v0=Uf(y0),_0=Jp(_t,v0,b0,ht,ct,On),x0=Fd(_e,fn,ds,si,$t,lh,ct,ii),kh=new WeakMap,w0=vf(Qm,x0,gh,ct,kh,hs),Ch=Yf(ro,ve,Ur,uh,qr,dh),k0=lm(Re,Ch,ut,Be,Rt),C0=am(_t,_e,Ch,k0,ht,ct,hs),Eh=dp(us),E0=sm(Eh,At,Zt,ch,pn),lo=nm(Eh,At,E0,ch,pn,oi,ii),T0=Qf(Ui,At,fn,Zt,si,lo,$t,qi,lh,pn),Th=Kf(T0),S0=um(Re,fn,ds,Zt,Th,ut,We,Be,Rt,ao),M0=hm(_t,_e,Th,S0,ht,ct,On),I0=Jf(Pe),A0=pm(I0,ht,new WeakSet,Lm),N0=em(fn,ni,Zt,lo,$t,pn),Sh=tm(N0,$t),P0=km(Re,Sh,ut,Be,Rt),R0=wm(_t,_e,Sh,P0,ht,ct),B0=Am(lo,ut,Rt),D0=Im(_t,At,lo,B0,ht,ct,On),Mh=pf(Me),Zr=Lp(Me),Ih=new WeakMap,F0=Zp(Ih,We),O0=Mh?pd(ve,$t,Fp(Me),Zr,zp(ld),ht,F0,ct,Us,new WeakMap,new WeakMap,Em(Us,We),Me):void 0,L0=uf(jr,ct),z0=wp(Wr,ve,xp,Dp,new WeakSet,ht,L0,zi,Vs,Hr,Xr),Ah=Jd(O0,Zm,vh,Km,t0,s0,o0,l0,h0,z0,d0,f0,g0,_0,w0,C0,M0,A0,R0,D0),V0=ff(_t,Gf,ht,ct),U0=gf(_t,Wf,ht,ct),q0=yf(_t,Hf,ht,ct),$0=Xf(At,ct),j0=bf(_t,$0,ht),G0=Rd(Ah,At,$t,Sm,V0,U0,q0,j0,oi),Yr=Yp(kh),W0=yd(Yr),Nh=up(Pe),H0=Mp(Yr),Ph=Np(Pe),Rh=new WeakMap,X0=$p(Rh,me),Z0=Bf(Nh,Pe,At,fn,ni,ds,Zt,si,$t,Ph,Zr,X0,pn),Y0=Af(At,Z0,Zt,$t,pn),K0=Qd(Re,Nh,us,fn,ni,ds,Zt,H0,Ph,Zr,ut,Us,We,Be,Rt,ao),Q0=Hp(Ih),J0=bm(Rh),el=Mh?Zd(W0,_t,_e,K0,Y0,Ut,Q0,ht,ct,Us,Fm,J0,qm,hs):void 0,tg=_p($t,We),eg=_m(Wr,ve,$r,Yr,ao,zi,Hr,Xr),ng=om(Ah,ve,At,tg,eg),sg=sf(so,jr),ig=of(Br,Gr),og=rf(Dr,yh),rg=af(so,ct);function re(s){return s===void 0}function tt(s){return s!==void 0}function ag(s){return typeof s=="function"}function je(s){return typeof s=="number"}function Sn(s){return Object.prototype.toString.call(s)==="[object Object]"&&s.constructor===Object}function lg(s){return typeof s=="boolean"}function ee(s){return Array.isArray(s)}function Ge(s){return typeof s=="string"}function ki(s){return Ge(s)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(s)}function j(s,t){if(!s)throw new Error(t)}function Gt(s,t,e=1/0){if(!(t<=s&&s<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${s}`)}function Bh(s){!s.isOffline&&s.state!=="running"&&co('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let Dh=!1,nl=!1;function sl(s){Dh=s}function cg(s){re(s)&&Dh&&!nl&&(nl=!0,co("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let Fh=console;function hg(...s){Fh.log(...s)}function co(...s){Fh.warn(...s)}function ug(s){return new G0(s)}function dg(s,t,e){return new ng(s,t,e)}const Jt=typeof self=="object"?self:null,pg=Jt&&(Jt.hasOwnProperty("AudioContext")||Jt.hasOwnProperty("webkitAudioContext"));function fg(s,t,e){return j(tt(el),"AudioWorkletNode only works in a secure context (https or localhost)"),new(s instanceof(Jt==null?void 0:Jt.BaseAudioContext)?Jt==null?void 0:Jt.AudioWorkletNode:el)(s,t,e)}function xe(s,t,e,n){var i=arguments.length,o=i<3?t:n===null?n=Object.getOwnPropertyDescriptor(t,e):n,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")o=Reflect.decorate(s,t,e,n);else for(var a=s.length-1;a>=0;a--)(r=s[a])&&(o=(i<3?r(o):i>3?r(t,e,o):r(t,e))||o);return i>3&&o&&Object.defineProperty(t,e,o),o}function vt(s,t,e,n){function i(o){return o instanceof e?o:new e(function(r){r(o)})}return new(e||(e=Promise))(function(o,r){function a(h){try{l(n.next(h))}catch(u){r(u)}}function c(h){try{l(n.throw(h))}catch(u){r(u)}}function l(h){h.done?o(h.value):i(h.value).then(a,c)}l((n=n.apply(s,t||[])).next())})}class mg{constructor(t,e,n,i){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(i||44100),.001),this.updateInterval=n,this._createClock()}_createWorker(){const t=new Blob([`
			// the initial timeout time
			let timeoutTime =  ${(this._updateInterval*1e3).toFixed(1)};
			// onmessage callback
			self.onmessage = function(msg){
				timeoutTime = parseInt(msg.data);
			};
			// the tick function which posts a message
			// and schedules a new tick
			function tick(){
				setTimeout(tick, timeoutTime);
				self.postMessage('tick');
			}
			// call tick initially
			tick();
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),n=new Worker(e);n.onmessage=this._callback.bind(this),this._worker=n}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function In(s){return og(s)}function on(s){return ig(s)}function Bi(s){return rg(s)}function Hn(s){return sg(s)}function gg(s){return s instanceof vh}function yg(s,t){return s==="value"||In(t)||on(t)||gg(t)}function ae(s,...t){if(!t.length)return s;const e=t.shift();if(Sn(s)&&Sn(e))for(const n in e)yg(n,e[n])?s[n]=e[n]:Sn(e[n])?(s[n]||Object.assign(s,{[n]:{}}),ae(s[n],e[n])):Object.assign(s,{[n]:e[n]});return ae(s,...t)}function bg(s,t){return s.length===t.length&&s.every((e,n)=>t[n]===e)}function F(s,t,e=[],n){const i={},o=Array.from(t);if(Sn(o[0])&&n&&!Reflect.has(o[0],n)&&(Object.keys(o[0]).some(a=>Reflect.has(s,a))||(ae(i,{[n]:o[0]}),e.splice(e.indexOf(n),1),o.shift())),o.length===1&&Sn(o[0]))ae(i,o[0]);else for(let r=0;r<e.length;r++)tt(o[r])&&(i[e[r]]=o[r]);return ae(s,i)}function vg(s){return s.constructor.getDefaults()}function Kn(s,t){return re(s)?t:s}function Ft(s,t){return t.forEach(e=>{Reflect.has(s,e)&&delete s[e]}),s}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class He{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||Jt&&this.toString()===Jt.TONE_DEBUG_CLASS)&&hg(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}He.version=Uc;const Kr=1e-6;function ns(s,t){return s>t+Kr}function gr(s,t){return ns(s,t)||de(s,t)}function Wi(s,t){return s+Kr<t}function de(s,t){return Math.abs(s-t)<Kr}function _g(s,t,e){return Math.max(Math.min(s,e),t)}class le extends He{constructor(){super(),this.name="Timeline",this._timeline=[];const t=F(le.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if(j(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];j(gr(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const n=this._search(t,e);return n!==-1?this._timeline[n]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const n=this._search(t,e);return n+1<this._timeline.length?this._timeline[n+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const n=this._search(t);return n-1>=0?this._timeline[n-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(de(this._timeline[e].time,t)){for(let n=e;n>=0&&de(this._timeline[n].time,t);n--)e=n;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&gr(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let n=0;const i=this._timeline.length;let o=i;if(i>0&&this._timeline[i-1][e]<=t)return i-1;for(;n<o;){let r=Math.floor(n+(o-n)/2);const a=this._timeline[r],c=this._timeline[r+1];if(de(a[e],t)){for(let l=r;l<this._timeline.length;l++){const h=this._timeline[l];if(de(h[e],t))r=l;else break}return r}else{if(Wi(a[e],t)&&ns(c[e],t))return r;ns(a[e],t)?o=r:n=r+1}}return-1}_iterate(t,e=0,n=this._timeline.length-1){this._timeline.slice(e,n+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const n=this._search(t);return n!==-1&&this._iterate(e,0,n),this}forEachAfter(t,e){const n=this._search(t);return this._iterate(e,n+1),this}forEachBetween(t,e,n){let i=this._search(t),o=this._search(e);return i!==-1&&o!==-1?(this._timeline[i].time!==t&&(i+=1),this._timeline[o].time===e&&(o-=1),this._iterate(n,i,o)):i===-1&&this._iterate(n,0,o),this}forEachFrom(t,e){let n=this._search(t);for(;n>=0&&this._timeline[n].time>=t;)n--;return this._iterate(e,n+1),this}forEachAtTime(t,e){const n=this._search(t);if(n!==-1&&de(this._timeline[n].time,t)){let i=n;for(let o=n;o>=0&&de(this._timeline[o].time,t);o--)i=o;this._iterate(o=>{e(o)},i,n)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const Oh=[];function ho(s){Oh.push(s)}function xg(s){Oh.forEach(t=>t(s))}const Lh=[];function uo(s){Lh.push(s)}function wg(s){Lh.forEach(t=>t(s))}class ri extends He{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(i=>{re(this._events)&&(this._events={}),this._events.hasOwnProperty(i)||(this._events[i]=[]),this._events[i].push(e)}),this}once(t,e){const n=(...i)=>{e(...i),this.off(t,n)};return this.on(t,n),this}off(t,e){return t.split(/\W+/).forEach(i=>{if(re(this._events)&&(this._events={}),this._events.hasOwnProperty(i))if(re(e))this._events[i]=[];else{const o=this._events[i];for(let r=o.length-1;r>=0;r--)o[r]===e&&o.splice(r,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const n=this._events[t].slice(0);for(let i=0,o=n.length;i<o;i++)n[i].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const n=Object.getOwnPropertyDescriptor(ri.prototype,e);Object.defineProperty(t.prototype,e,n)})}dispose(){return super.dispose(),this._events=void 0,this}}class zh extends ri{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class ai extends zh{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new le,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const n=F(ai.getDefaults(),arguments,["context"]);n.context?(this._context=n.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=ug({latencyHint:n.latencyHint}),this._latencyHint=n.latencyHint),this._ticker=new mg(this.emit.bind(this,"tick"),n.clockSource,n.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=n.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(xg(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,n){return this._context.createBuffer(t,e,n)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,n){return this._context.createPeriodicWave(t,e,n)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return j(Hn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return j(Hn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return j(Hn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){j(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){j(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){j(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){j(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return fg(this.rawContext,t,e)}addAudioWorkletModule(t){return vt(this,void 0,void 0,function*(){j(tt(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return vt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return Hn(this._context)?this._context.resume():Promise.resolve()}close(){return vt(this,void 0,void 0,function*(){Hn(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&wg(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),n=e.getChannelData(0);for(let o=0;o<n.length;o++)n[o]=t;const i=this._context.createBufferSource();return i.channelCount=1,i.channelCountMode="explicit",i.buffer=e,i.loop=!0,i.start(0),this._constants.set(t,i),i}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const n=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:n+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const n=++this._timeoutIds,i=()=>{const o=this.now();this._timeouts.add({callback:()=>{t(),i()},id:n,time:o+e})};return i(),n}}class kg extends zh{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,n){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,n){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return vt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function K(s,t){ee(t)?t.forEach(e=>K(s,e)):Object.defineProperty(s,t,{enumerable:!0,writable:!1})}function Qr(s,t){ee(t)?t.forEach(e=>Qr(s,e)):Object.defineProperty(s,t,{writable:!0})}const nt=()=>{};class lt extends He{constructor(){super(),this.name="ToneAudioBuffer",this.onload=nt;const t=F(lt.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,Ge(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:nt,onload:nt,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:It().sampleRate}set(t){return t instanceof lt?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return vt(this,void 0,void 0,function*(){const e=lt.load(t).then(n=>{this.set(n),this.onload(this)});lt.downloads.push(e);try{yield e}finally{const n=lt.downloads.indexOf(e);lt.downloads.splice(n,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=ee(t)&&t[0].length>0,n=e?t.length:1,i=e?t[0].length:t.length,o=It(),r=o.createBuffer(n,i,o.sampleRate),a=!e&&n===1?[t]:t;for(let c=0;c<n;c++)r.copyToChannel(a[c],c);return this._buffer=r,this}toMono(t){if(je(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const n=this.numberOfChannels;for(let i=0;i<n;i++){const o=this.toArray(i);for(let r=0;r<o.length;r++)e[r]+=o[r]}e=e.map(i=>i/n),this.fromArray(e)}return this}toArray(t){if(je(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let n=0;n<this.numberOfChannels;n++)e[n]=this.getChannelData(n);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){j(this.loaded,"Buffer is not loaded");const n=Math.floor(t*this.sampleRate),i=Math.floor(e*this.sampleRate);j(n<i,"The start time must be less than the end time");const o=i-n,r=It().createBuffer(this.numberOfChannels,o,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)r.copyToChannel(this.getChannelData(a).subarray(n,i),a);return new lt(r)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new lt().fromArray(t)}static fromUrl(t){return vt(this,void 0,void 0,function*(){return yield new lt().load(t)})}static load(t){return vt(this,void 0,void 0,function*(){const e=lt.baseUrl===""||lt.baseUrl.endsWith("/")?lt.baseUrl:lt.baseUrl+"/",n=yield fetch(e+t);if(!n.ok)throw new Error(`could not load url: ${t}`);const i=yield n.arrayBuffer();return yield It().decodeAudioData(i)})}static supportsType(t){const e=t.split("."),n=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+n)!==""}static loaded(){return vt(this,void 0,void 0,function*(){for(yield Promise.resolve();lt.downloads.length;)yield lt.downloads[0]})}}lt.baseUrl="";lt.downloads=[];class po extends ai{constructor(){super({clockSource:"offline",context:Bi(arguments[0])?arguments[0]:dg(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:Bi(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=Bi(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return vt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const n=Math.floor(this.sampleRate/128);t&&e%n===0&&(yield new Promise(i=>setTimeout(i,1)))}})}render(){return vt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new lt(e)})}close(){return Promise.resolve()}}const Vh=new kg;let wn=Vh;function It(){return wn===Vh&&pg&&Cg(new ai),wn}function Cg(s,t=!1){t&&wn.dispose(),Hn(s)?wn=new ai(s):Bi(s)?wn=new po(s):wn=s}function Eg(){return wn.resume()}if(Jt&&!Jt.TONE_SILENCE_LOGGING){const t=` * Tone.js v${Uc} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function Uh(s){return Math.pow(10,s/20)}function Tg(s){return 20*(Math.log(s)/Math.LN10)}function qh(s){return Math.pow(2,s/12)}let fo=440;function Sg(){return fo}function Mg(s){fo=s}function kn(s){return Math.round($h(s))}function $h(s){return 69+12*Math.log2(s/fo)}function jh(s){return fo*Math.pow(2,(s-69)/12)}class Jr extends He{constructor(t,e,n){super(),this.defaultUnits="s",this._val=e,this._units=n,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const n=parseInt(t,10),i=e==="."?1.5:1;return n===1?this._beatsToUnits(this._getTimeSignature())*i:this._beatsToUnits(4/n)*i},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,n)=>{let i=0;return t&&t!=="0"&&(i+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(i+=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(i+=this._beatsToUnits(parseFloat(n)/4)),i},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof Jr&&this.fromType(this._val),re(this._val))return this._noArg();if(Ge(this._val)&&re(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(Sn(this._val)){let t=0;for(const e in this._val)if(tt(this._val[e])){const n=this._val[e],i=new this.constructor(this.context,e).valueOf()*n;t+=i}return t}if(tt(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return Ge(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class fe extends Jr{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new fe(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const n=new this.constructor(this.context,t).valueOf(),i=this.valueOf(),a=Math.round(i/n)*n-i;return i+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let o=1;o<9;o++){const r=Math.pow(2,o);e.push(r+"n."),e.push(r+"n"),e.push(r+"t")}e.push("0");let n=e[0],i=new fe(this.context,e[0]).toSeconds();return e.forEach(o=>{const r=new fe(this.context,o).toSeconds();Math.abs(r-t)<Math.abs(i-t)&&(n=o,i=r)}),n}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const n=Math.floor(e/this._getTimeSignature());let i=e%1*4;e=Math.floor(e)%this._getTimeSignature();const o=i.toString();return o.length>3&&(i=parseFloat(parseFloat(o).toFixed(3))),[n,e,i].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return kn(this.toFrequency())}_now(){return this.context.now()}}class Wt extends fe{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return Sg()}static set A4(t){Mg(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:Wt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const i=Ig[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?i:Wt.mtof(i)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,n){let i=1;return t&&t!=="0"&&(i*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(i*=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(i*=this._beatsToUnits(parseFloat(n)/4)),i}}})}transpose(t){return new Wt(this.context,this.valueOf()*qh(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return kn(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/Wt.A4);let n=Math.round(12*e)+57;const i=Math.floor(n/12);return i<0&&(n+=-12*i),Ag[n%12]+i.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return jh(t)}static ftom(t){return kn(t)}}const Ig={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},Ag=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Gh(s,t){return new Wt(It(),s,t)}class Ps extends fe{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class Xt extends He{constructor(){super();const t=F(Xt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:It()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return cg(t),new fe(this.context,t).toSeconds()}toFrequency(t){return new Wt(this.context,t).toFrequency()}toTicks(t){return new Ps(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(n=>{re(t[n])&&delete e[n]}),e}get(){const t=vg(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const n=this[e];tt(n)&&tt(n.value)&&tt(n.setValueAtTime)?t[e]=n.value:n instanceof Xt?t[e]=n._getPartialProperties(t[e]):ee(n)||je(n)||Ge(n)||lg(n)?t[e]=n:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&tt(this[e])&&(this[e]&&tt(this[e].value)&&tt(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof Xt?this[e].set(t[e]):this[e]=t[e])}),this}}class ta extends le{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,n){return Gt(e,0),this.add(Object.assign({},n,{state:t,time:e})),this}getLastState(t,e){const n=this._search(e);for(let i=n;i>=0;i--){const o=this._timeline[i];if(o.state===t)return o}}getNextState(t,e){const n=this._search(e);if(n!==-1)for(let i=n;i<this._timeline.length;i++){const o=this._timeline[i];if(o.state===t)return o}}}class Q extends Xt{constructor(){const t=F(Q.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,j(tt(t.param)&&(In(t.param)||t.param instanceof Q),"param must be an AudioParam");!In(t.param);)t.param=t.param._param;this._swappable=tt(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new le(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,tt(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Xt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return tt(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return tt(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return tt(this.maxValue)&&tt(this.minValue)&&Gt(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?Uh(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?Tg(t):t}setValueAtTime(t,e){const n=this.toSeconds(e),i=this._fromType(t);return j(isFinite(i)&&isFinite(n),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(i),this.log(this.units,"setValueAtTime",t,n),this._events.add({time:n,type:"setValueAtTime",value:i}),this._param.setValueAtTime(i,n),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),n=this._events.getAfter(e),i=this._events.get(e);let o=this._initialValue;if(i===null)o=this._initialValue;else if(i.type==="setTargetAtTime"&&(n===null||n.type==="setValueAtTime")){const r=this._events.getBefore(i.time);let a;r===null?a=this._initialValue:a=r.value,i.type==="setTargetAtTime"&&(o=this._exponentialApproach(i.time,a,i.value,i.constant,e))}else if(n===null)o=i.value;else if(n.type==="linearRampToValueAtTime"||n.type==="exponentialRampToValueAtTime"){let r=i.value;if(i.type==="setTargetAtTime"){const a=this._events.getBefore(i.time);a===null?r=this._initialValue:r=a.value}n.type==="linearRampToValueAtTime"?o=this._linearInterpolate(i.time,r,n.time,n.value,e):o=this._exponentialInterpolate(i.time,r,n.time,n.value,e)}else o=i.value;return this._toType(o)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const n=this._fromType(t),i=this.toSeconds(e);return j(isFinite(n)&&isFinite(i),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this._events.add({time:i,type:"linearRampToValueAtTime",value:n}),this.log(this.units,"linearRampToValueAtTime",t,i),this._param.linearRampToValueAtTime(n,i),this}exponentialRampToValueAtTime(t,e){let n=this._fromType(t);n=de(n,0)?this._minOutput:n,this._assertRange(n);const i=this.toSeconds(e);return j(isFinite(n)&&isFinite(i),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:i,type:"exponentialRampToValueAtTime",value:n}),this.log(this.units,"exponentialRampToValueAtTime",t,i),this._param.exponentialRampToValueAtTime(n,i),this}exponentialRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialRampToValueAtTime(t,n+this.toSeconds(e)),this}linearRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.linearRampToValueAtTime(t,n+this.toSeconds(e)),this}targetRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialApproachValueAtTime(t,n,e),this}exponentialApproachValueAtTime(t,e,n){e=this.toSeconds(e),n=this.toSeconds(n);const i=Math.log(n+1)/Math.log(200);return this.setTargetAtTime(t,e,i),this.cancelAndHoldAtTime(e+n*.9),this.linearRampToValueAtTime(t,e+n),this}setTargetAtTime(t,e,n){const i=this._fromType(t);j(isFinite(n)&&n>0,"timeConstant must be a number greater than 0");const o=this.toSeconds(e);return this._assertRange(i),j(isFinite(i)&&isFinite(o),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:n,time:o,type:"setTargetAtTime",value:i}),this.log(this.units,"setTargetAtTime",t,o,n),this._param.setTargetAtTime(i,o,n),this}setValueCurveAtTime(t,e,n,i=1){n=this.toSeconds(n),e=this.toSeconds(e);const o=this._fromType(t[0])*i;this.setValueAtTime(this._toType(o),e);const r=n/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*i;this.linearRampToValueAtTime(this._toType(c),e+a*r)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return j(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),n=this._fromType(this.getValueAtTime(e));j(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+n);const i=this._events.get(e),o=this._events.getAfter(e);return i&&de(i.time,e)?o?(this._param.cancelScheduledValues(o.time),this._events.cancel(o.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):o&&(this._param.cancelScheduledValues(o.time),this._events.cancel(o.time),o.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(n),e):o.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(n),e)),this._events.add({time:e,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,e),this}rampTo(t,e=.1,n){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,n):this.linearRampTo(t,e,n),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const n=this._events.get(e);if(n&&n.type==="setTargetAtTime"){const i=this._events.getAfter(n.time),o=i?i.time:e+2,r=(o-e)/10;for(let a=e;a<o;a+=r)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,i=>{i.type==="cancelScheduledValues"?t.cancelScheduledValues(i.time):i.type==="setTargetAtTime"?t.setTargetAtTime(i.value,i.time,i.constant):t[i.type](i.value,i.time)}),this}setParam(t){j(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,n,i,o){return n+(e-n)*Math.exp(-(o-t)/i)}_linearInterpolate(t,e,n,i,o){return e+(i-e)*((o-t)/(n-t))}_exponentialInterpolate(t,e,n,i,o){return e*Math.pow(i/e,(o-t)/(n-t))}}class O extends Xt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return tt(this.input)?In(this.input)||this.input instanceof Q?1:this.input.numberOfInputs:0}get numberOfOutputs(){return tt(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return tt(t)&&(t instanceof O||on(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(n=>{n.channelCount=t.channelCount,n.channelCountMode=t.channelCountMode,n.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();j(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,n=0){return ge(this,t,e,n),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return co("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,n=0){return Wh(this,t,e,n),this}chain(...t){return hn(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),tt(this.input)&&(this.input instanceof O?this.input.dispose():on(this.input)&&this.input.disconnect()),tt(this.output)&&(this.output instanceof O?this.output.dispose():on(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function hn(...s){const t=s.shift();s.reduce((e,n)=>(e instanceof O?e.connect(n):on(e)&&ge(e,n),n),t)}function ge(s,t,e=0,n=0){for(j(tt(s),"Cannot connect from undefined node"),j(tt(t),"Cannot connect to undefined node"),(t instanceof O||on(t))&&j(t.numberOfInputs>0,"Cannot connect to node with no inputs"),j(s.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof O||t instanceof Q;)tt(t.input)&&(t=t.input);for(;s instanceof O;)tt(s.output)&&(s=s.output);In(t)?s.connect(t,e):s.connect(t,e,n)}function Wh(s,t,e=0,n=0){if(tt(t))for(;t instanceof O;)t=t.input;for(;!on(s);)tt(s.output)&&(s=s.output);In(t)?s.disconnect(t,e):on(t)?s.disconnect(t,e,n):s.disconnect()}class Z extends O{constructor(){const t=F(Z.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new Q({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),K(this,"gain")}static getDefaults(){return Object.assign(O.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class ss extends O{constructor(t){super(t),this.onended=nt,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new Z({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const n=this.toSeconds(e);return this._startTime!==-1&&n>=this._startTime&&(this._stopTime===-1||n<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(O.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:nt})}_startGain(t,e=1){j(this._startTime===-1,"Source cannot be started more than once");const n=this.toSeconds(this._fadeIn);return this._startTime=t+n,this._startTime=Math.max(this._startTime,this.context.currentTime),n>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+n):this._gainNode.gain.exponentialApproachValueAtTime(e,t,n)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){j(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const n=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+n),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==nt&&(this.onended(this),this.onended=nt,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),j(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=nt,this}}class ea extends ss{constructor(){const t=F(ea.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),ge(this._source,this._gainNode),this.offset=new Q({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(ss.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class J extends O{constructor(){const t=F(J.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new ea({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(O.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,n=0){return mo(this,t,e,n),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,n){return this._param.exponentialRampTo(t,e,n),this}linearRampTo(t,e,n){return this._param.linearRampTo(t,e,n),this}targetRampTo(t,e,n){return this._param.targetRampTo(t,e,n),this}exponentialApproachValueAtTime(t,e,n){return this._param.exponentialApproachValueAtTime(t,e,n),this}setTargetAtTime(t,e,n){return this._param.setTargetAtTime(t,e,n),this}setValueCurveAtTime(t,e,n,i){return this._param.setValueCurveAtTime(t,e,n,i),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,n){return this._param.rampTo(t,e,n),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function mo(s,t,e,n){(t instanceof Q||In(t)||t instanceof J&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof J&&(t.overridden=!0)),ge(s,t,e,n)}class na extends Q{constructor(){const t=F(na.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new le(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Q.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,n){e=this.toSeconds(e),this.setRampPoint(e);const i=this._fromType(t),o=this._events.get(e),r=Math.round(Math.max(1/n,1));for(let a=0;a<=r;a++){const c=n*a+e,l=this._exponentialApproach(o.time,o.value,i,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const n=this.toSeconds(e);super.setValueAtTime(t,e);const i=this._events.get(n),o=this._events.previousEvent(i),r=this._getTicksUntilEvent(o,n);return i.ticks=Math.max(r,0),this}linearRampToValueAtTime(t,e){const n=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const i=this._events.get(n),o=this._events.previousEvent(i),r=this._getTicksUntilEvent(o,n);return i.ticks=Math.max(r,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const n=this._fromType(t),i=this._events.get(e),o=Math.round(Math.max((e-i.time)*10,1)),r=(e-i.time)/o;for(let a=0;a<=o;a++){const c=r*a+i.time,l=this._exponentialInterpolate(i.time,i.value,e,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if(re(t.ticks)){const r=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(r,t.time)}const n=this._fromType(this.getValueAtTime(t.time));let i=this._fromType(this.getValueAtTime(e));const o=this._events.get(e);return o&&o.time===e&&o.type==="setValueAtTime"&&(i=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(n+i)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),n=this._events.get(e);return Math.max(this._getTicksUntilEvent(n,e),0)}getDurationOfTicks(t,e){const n=this.toSeconds(e),i=this.getTicksAtTime(e);return this.getTimeOfTick(i+t)-n}getTimeOfTick(t){const e=this._events.get(t,"ticks"),n=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&n&&n.type==="linearRampToValueAtTime"&&e.value!==n.value){const i=this._fromType(this.getValueAtTime(e.time)),r=(this._fromType(this.getValueAtTime(n.time))-i)/(n.time-e.time),a=Math.sqrt(Math.pow(i,2)-2*r*(e.ticks-t)),c=(-i+a)/r,l=(-i-a)/r;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const n=this.toSeconds(e),i=this.toSeconds(t),o=this.getTicksAtTime(n);return this.getTicksAtTime(n+i)-o}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class sa extends J{constructor(){const t=F(sa.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new na({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(J.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class ia extends Xt{constructor(){const t=F(ia.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new ta,this._tickOffset=new le,this._ticksAtTime=new le,this._secondsAtTime=new le,this.frequency=new sa({context:this.context,units:t.units,value:t.frequency}),K(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},Xt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const n=this.toSeconds(t);return this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),tt(e)&&this.setTicksAtTime(e,n),this._ticksAtTime.cancel(n),this._secondsAtTime.cancel(n)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const n=this._state.get(e);n&&n.time>0&&(this._tickOffset.cancel(n.time),this._state.cancel(n.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),n=this._state.getLastState("stopped",e),i=this._ticksAtTime.get(e),o={state:"paused",time:e};this._state.add(o);let r=i||n,a=i?i.ticks:0,c=null;return this._state.forEachBetween(r.time,e+this.sampleTime,l=>{let h=r.time;const u=this._tickOffset.get(l.time);u&&u.time>=r.time&&(a=u.ticks,h=u.time),r.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(h),l.time!==o.time&&(c={state:l.state,time:l.time,ticks:a})),r=l}),this._state.remove(o),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),n=this.frequency.timeToTicks(t,e);this.setTicksAtTime(n,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),n={state:"paused",time:t};this._state.add(n);const i=this._secondsAtTime.get(t);let o=i||e,r=i?i.seconds:0,a=null;return this._state.forEachBetween(o.time,t+this.sampleTime,c=>{let l=o.time;const h=this._tickOffset.get(c.time);h&&h.time>=o.time&&(r=h.seconds,l=h.time),o.state==="started"&&c.state!=="started"&&(r+=c.time-l,c.time!==n.time&&(a={state:c.state,time:c.time,seconds:r})),o=c}),this._state.remove(n),a&&this._secondsAtTime.add(a),r}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const n=this._tickOffset.get(e),i=this._state.get(e),o=Math.max(n.time,i.time),r=this.frequency.getTicksAtTime(o)+t-n.ticks;return this.frequency.getTimeOfTick(r)}forEachTickBetween(t,e,n){let i=this._state.get(t);this._state.forEachBetween(t,e,r=>{i&&i.state==="started"&&r.state!=="started"&&this.forEachTickBetween(Math.max(i.time,t),r.time-this.sampleTime,n),i=r});let o=null;if(i&&i.state==="started"){const r=Math.max(i.time,t),a=this.frequency.getTicksAtTime(r),c=this.frequency.getTicksAtTime(i.time),l=a-c;let h=Math.ceil(l)-l;h=de(h,1)?0:h;let u=this.frequency.getTimeOfTick(a+h);for(;u<e;){try{n(u,Math.round(this.getTicksAtTime(u)))}catch(p){o=p;break}u+=this.frequency.getDurationOfTicks(1,u)}}if(o)throw o;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class go extends Xt{constructor(){const t=F(go.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=nt,this._lastUpdate=0,this._state=new ta("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new ia({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,K(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(Xt.getDefaults(),{callback:nt,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){Bh(this.context);const n=this.toSeconds(t);return this.log("start",n),this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),this._tickSource.start(n,e),n<this._lastUpdate&&this.emit("start",n,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const n=this.toSeconds(e),i=this.getTicksAtTime(n);return this._tickSource.getTimeOfTick(i+t,n)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,n=>{switch(n.state){case"started":const i=this._tickSource.getTicksAtTime(n.time);this.emit("start",n.time,i);break;case"stopped":n.time!==0&&this.emit("stop",n.time);break;case"paused":this.emit("pause",n.time);break}}),this._tickSource.forEachTickBetween(t,e,(n,i)=>{this.callback(n,i)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}ri.mixin(go);class is extends O{constructor(){const t=F(is.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new Q({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),K(this,"delayTime")}static getDefaults(){return Object.assign(O.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class ps extends O{constructor(){const t=F(ps.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new Z({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,K(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class oa extends O{constructor(){const t=F(oa.getDefaults(),arguments);super(t),this.name="Destination",this.input=new ps({context:this.context}),this.output=new Z({context:this.context}),this.volume=this.input.volume,hn(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),hn(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}ho(s=>{s.destination=new oa({context:s})});uo(s=>{s.destination.dispose()});class Ng extends O{constructor(){super(...arguments),this.name="Listener",this.positionX=new Q({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new Q({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new Q({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new Q({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new Q({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new Q({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new Q({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new Q({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new Q({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(O.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}ho(s=>{s.listener=new Ng({context:s})});uo(s=>{s.listener.dispose()});class ra extends He{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=F(ra.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const n=t.urls[e];this.add(e,n,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:nt,onload:nt,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return j(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,n=nt,i=nt){return Ge(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new lt(this.baseUrl+e,n,i))):this._buffers.set(t.toString(),new lt(e,n,i)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class Hi extends Wt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return kn(super._frequencyToUnits(t))}_ticksToUnits(t){return kn(super._ticksToUnits(t))}_beatsToUnits(t){return kn(super._beatsToUnits(t))}_secondsToUnits(t){return kn(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return jh(this.toMidi())}transpose(t){return new Hi(this.context,this.toMidi()+t)}}class Zn extends Ps{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class Pg extends Xt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new le,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}ho(s=>{s.draw=new Pg({context:s})});uo(s=>{s.draw.dispose()});class Rg extends He{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){j(tt(t.time),"Events must have a time property"),j(tt(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Bg(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const n of e)if(n.event===t){this._removeNode(n),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let n,i=null;if(e>0)if(t.left.right===null)n=t.left,n.right=t.right,i=n;else{for(n=t.left.right;n.right!==null;)n=n.right;n.parent&&(n.parent.right=n.left,i=n.parent,n.left=t.left,n.right=t.right)}else if(t.right.left===null)n=t.right,n.left=t.left,i=n;else{for(n=t.right.left;n.left!==null;)n=n.left;n.parent&&(n.parent.left=n.right,i=n.parent,n.left=t.left,n.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=n:t.parent.right=n:this._setRoot(n),i&&this._rebalance(i)}t.dispose()}_rotateLeft(t){const e=t.parent,n=t.isLeftChild(),i=t.right;i&&(t.right=i.left,i.left=t),e!==null?n?e.left=i:e.right=i:this._setRoot(i)}_rotateRight(t){const e=t.parent,n=t.isLeftChild(),i=t.left;i&&(t.left=i.right,i.right=t),e!==null?n?e.left=i:e.right=i:this._setRoot(i)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let n=e[0];for(let i=1;i<e.length;i++)e[i].low>n.low&&(n=e[i]);return n.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(n=>e.push(n)),e.forEach(n=>{n.event&&t(n.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const n=[];this._root.search(t,n),n.forEach(i=>{i.event&&e(i.event)})}return this}forEachFrom(t,e){if(this._root!==null){const n=[];this._root.searchAfter(t,n),n.forEach(i=>{i.event&&e(i.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Bg{constructor(t,e,n){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=n,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class Dg extends He{constructor(t){super(),this.name="TimelineValue",this._timeline=new le({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class Ie extends O{constructor(){super(F(Ie.getDefaults(),arguments,["context"]))}connect(t,e=0,n=0){return mo(this,t,e,n),this}}class Ln extends Ie{constructor(){const t=F(Ln.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,ee(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):ag(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(J.getDefaults(),{length:1024})}setMap(t,e=1024){const n=new Float32Array(e);for(let i=0,o=e;i<o;i++){const r=i/(o-1)*2-1;n[i]=t(r,i)}return this.curve=n,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(n=>n.includes(t));j(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class yo extends Ie{constructor(){const t=F(yo.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new Ln({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(Ie.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class un{constructor(t,e){this.id=un._eventId++,this._remainderTime=0;const n=Object.assign(un.getDefaults(),e);this.transport=t,this.callback=n.callback,this._once=n.once,this.time=Math.floor(n.time),this._remainderTime=n.time-this.time}static getDefaults(){return{callback:nt,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}un._eventId=0;class aa extends un{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const n=Object.assign(aa.getDefaults(),e);this.duration=n.duration,this._interval=n.interval,this._nextTick=n.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},un.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return Wi(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new Zn(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){Wi(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new Zn(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);ns(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class bo extends Xt{constructor(){const t=F(bo.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new Dg(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new le,this._repeatedEvents=new Rg,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new go({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),K(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(Xt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const n=e%(this._swingTicks*2)/(this._swingTicks*2),i=Math.sin(n*Math.PI)*this._swingAmount;t+=new Zn(this.context,this._swingTicks*2/3).toSeconds()*i}sl(!0),this._timeline.forEachAtTime(e,n=>n.invoke(t)),sl(!1)}schedule(t,e){const n=new un(this,{callback:t,time:new Ps(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}scheduleRepeat(t,e,n,i=1/0){const o=new aa(this,{callback:t,duration:new fe(this.context,i).toTicks(),interval:new fe(this.context,e).toTicks(),time:new Ps(this.context,n).toTicks()});return this._addEvent(o,this._repeatedEvents)}scheduleOnce(t,e){const n=new un(this,{callback:t,once:!0,time:new Ps(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,n=>this.clear(n.id)),this._repeatedEvents.forEachFrom(e,n=>this.clear(n.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new Zn(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let n;return tt(e)&&(n=this.toTicks(e)),this._clock.start(t,n),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){ee(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new fe(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new fe(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new Zn(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new Zn(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),n=this._clock.frequency.timeToTicks(t,e);this.ticks=n}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const n=this._clock.getTicksAtTime(e),i=this._clock.frequency.getDurationOfTicks(Math.ceil(n)-n,e),o=e+i;this.emit("stop",o),this._clock.setTicksAtTime(t,o),this.emit("start",o,this._clock.getSecondsAtTime(o))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),n=this.getTicksAtTime(e),i=t-n%t;return this._clock.nextTickTime(i,e)}}syncSignal(t,e){const n=this.now();let i=this.bpm,o=1/(60/i.getValueAtTime(n)/this.PPQ),r=[];if(t.units==="time"){const c=.015625/o,l=new Z(c),h=new yo(-1),u=new Z(c);i.chain(l,h,u),i=u,o=1/o,r=[l,h,u]}e||(t.getValueAtTime(n)!==0?e=t.getValueAtTime(n)/o:e=0);const a=new Z(e);return i.connect(a),a.connect(t._param),r.push(a),this._syncedSignals.push({initial:t.value,nodes:r,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const n=this._syncedSignals[e];n.signal===t&&(n.nodes.forEach(i=>i.dispose()),n.signal.value=n.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),Qr(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}ri.mixin(bo);ho(s=>{s.transport=new bo({context:s})});uo(s=>{s.transport.dispose()});class Tt extends O{constructor(t){super(t),this.input=void 0,this._state=new ta("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=nt,this._syncedStop=nt,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new ps({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,K(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,onstop:nt,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,n){let i=re(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(i=this._clampToCurrentTime(i),!this._synced&&this._state.getValueAtTime(i)==="started")j(ns(i,this._state.get(i).time),"Start time must be strictly greater than previous start time"),this._state.cancel(i),this._state.setStateAtTime("started",i),this.log("restart",i),this.restart(i,e,n);else if(this.log("start",i),this._state.setStateAtTime("started",i),this._synced){const o=this._state.get(i);o&&(o.offset=this.toSeconds(Kn(e,0)),o.duration=n?this.toSeconds(n):void 0);const r=this.context.transport.schedule(a=>{this._start(a,e,n)},i);this._scheduled.push(r),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>i&&this._syncedStart(this.now(),this.context.transport.seconds)}else Bh(this.context),this._start(i,e,n);return this}stop(t){let e=re(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||tt(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const n=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(n)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,n){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,n)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(ns(e,0)){const n=this._state.get(e);if(n&&n.state==="started"&&n.time!==e){const i=e-this.toSeconds(n.time);let o;n.duration&&(o=this.toSeconds(n.duration)-i),this._start(t,this.toSeconds(n.offset)+i,o)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=nt,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class li extends ss{constructor(){const t=F(li.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,ge(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new Q({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new lt(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(ss.getDefaults(),{url:new lt,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,n,i=1){j(this.buffer.loaded,"buffer is either not set or not loaded");const o=this.toSeconds(t);this._startGain(o,i),this.loop?e=Kn(e,this.loopStart):e=Kn(e,0);let r=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;gr(r,a)&&(r=(r-c)%l+c),de(r,this.buffer.duration)&&(r=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,Wi(r,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(o,r)),tt(n)){let a=this.toSeconds(n);a=Math.max(a,0),this.stop(o+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class An extends Tt{constructor(){const t=F(An.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(Tt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if(j(t in il,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=il[this._type];this._source=new li({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const $n=44100*5,Ro=2,De={brown:null,pink:null,white:null},il={get brown(){if(!De.brown){const s=[];for(let t=0;t<Ro;t++){const e=new Float32Array($n);s[t]=e;let n=0;for(let i=0;i<$n;i++){const o=Math.random()*2-1;e[i]=(n+.02*o)/1.02,n=e[i],e[i]*=3.5}}De.brown=new lt().fromArray(s)}return De.brown},get pink(){if(!De.pink){const s=[];for(let t=0;t<Ro;t++){const e=new Float32Array($n);s[t]=e;let n,i,o,r,a,c,l;n=i=o=r=a=c=l=0;for(let h=0;h<$n;h++){const u=Math.random()*2-1;n=.99886*n+u*.0555179,i=.99332*i+u*.0750759,o=.969*o+u*.153852,r=.8665*r+u*.3104856,a=.55*a+u*.5329522,c=-.7616*c-u*.016898,e[h]=n+i+o+r+a+c+l+u*.5362,e[h]*=.11,l=u*.115926}}De.pink=new lt().fromArray(s)}return De.pink},get white(){if(!De.white){const s=[];for(let t=0;t<Ro;t++){const e=new Float32Array($n);s[t]=e;for(let n=0;n<$n;n++)e[n]=Math.random()*2-1}De.white=new lt().fromArray(s)}return De.white}};function zn(s,t){return vt(this,void 0,void 0,function*(){const e=t/s.context.sampleRate,n=new po(1,e,s.context.sampleRate);return new s.constructor(Object.assign(s.get(),{frequency:2/e,detune:0,context:n})).toDestination().start(0),(yield n.render()).getChannelData(0)})}class la extends ss{constructor(){const t=F(la.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],ge(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new Q({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new Q({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),K(this,["frequency","detune"])}static getDefaults(){return Object.assign(ss.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class bt extends Tt{constructor(){const t=F(bt.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),K(this,"frequency"),this.detune=new J({context:this.context,units:"cents",value:t.detune}),K(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(Tt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),n=new la({context:this.context,onended:()=>this.onstop(this)});this._oscillator=n,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return bt._periodicWaveCache.find(e=>e.phase===this._phase&&bg(e.partials,this._partials));{const t=bt._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const n=this._getCachedPeriodicWave();if(tt(n)){const{partials:i,wave:o}=n;this._wave=o,this._partials=i,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[i,o]=this._getRealImaginary(t,this._phase),r=this.context.createPeriodicWave(i,o);this._wave=r,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),bt._periodicWaveCache.push({imag:o,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:i,type:this._type,wave:this._wave}),bt._periodicWaveCache.length>100&&bt._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Gt(t,0);let e=this._type;const n=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(n&&(e=n[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const i=new Float32Array(t);this._partials.forEach((o,r)=>i[r]=o),this._partials=Array.from(i),this.type=this._type}}_getRealImaginary(t,e){let i=2048;const o=new Float32Array(i),r=new Float32Array(i);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,i=a,this._partials.length===0)return[o,r]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),i=a):this._partialCount=0,this._partials=[]}for(let c=1;c<i;++c){const l=2/(c*Math.PI);let h;switch(t){case"sine":h=c<=a?1:0,this._partials[c-1]=h;break;case"square":h=c&1?2*l:0,this._partials[c-1]=h;break;case"sawtooth":h=l*(c&1?1:-1),this._partials[c-1]=h;break;case"triangle":c&1?h=2*(l*l)*(c-1>>1&1?-1:1):h=0,this._partials[c-1]=h;break;case"custom":h=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}h!==0?(o[c]=-h*Math.sin(e*c),r[c]=h*Math.cos(e*c)):(o[c]=0,r[c]=0)}return[o,r]}_inverseFFT(t,e,n){let i=0;const o=t.length;for(let r=0;r<o;r++)i+=t[r]*Math.cos(r*n)+e[r]*Math.sin(r*n);return i}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let n=0;const i=Math.PI*2,o=32;for(let r=0;r<o;r++)n=Math.max(this._inverseFFT(t,e,r/o*i),n);return _g(-this._inverseFFT(t,e,this._phase)/n,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}bt._periodicWaveCache=[];class ca extends Ie{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new Ln({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class ye extends J{constructor(){const t=F(ye.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new Z({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class vo extends Tt{constructor(){const t=F(vo.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new ca({context:this.context}),this._modulationNode=new Z({context:this.context}),this._carrier=new bt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new bt({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),K(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(bt.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class ci extends Tt{constructor(){const t=F(ci.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new Z({context:this.context,gain:0}),this._carrier=new bt({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new bt({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new ye({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),K(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(bt.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class hi extends Tt{constructor(){const t=F(hi.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new Z({context:this.context,gain:0}),this._thresh=new Ln({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new J({context:this.context,units:"audioRange",value:t.width}),this._triangle=new bt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),K(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(Tt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class _o extends Tt{constructor(){const t=F(_o.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,K(this,["frequency","detune"])}static getDefaults(){return Object.assign(bt.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,n=t/(this._oscillators.length-1);this._forEach((i,o)=>i.detune.value=e+n*o)}}get count(){return this._oscillators.length}set count(t){if(Gt(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const n=new bt({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):nt});this.type==="custom"&&(n.partials=this._partials),this.frequency.connect(n.frequency),this.detune.connect(n.detune),n.detune.overridden=!1,n.connect(this.output),this._oscillators[e]=n}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,n)=>e.phase=this._phase+n/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class xo extends Tt{constructor(){const t=F(xo.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new ye({context:this.context,value:2}),this._pulse=new hi({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new bt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),K(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(Tt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const ol={am:vo,fat:_o,fm:ci,oscillator:bt,pulse:hi,pwm:xo};class dn extends Tt{constructor(){const t=F(dn.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),K(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(bt.getDefaults(),ci.getDefaults(),vo.getDefaults(),_o.getDefaults(),hi.getDefaults(),xo.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=ol[t],n=this.now();if(this._oscillator){const i=this._oscillator;i.stop(n),this.context.setTimeout(()=>i.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(n)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof ol[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&je(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&je(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&Ge(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return vt(this,arguments,void 0,function*(t=1024){return zn(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class ha extends J{constructor(){super(F(ha.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new Z({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,hn(this._constantSource,this._sum)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class ui extends Ie{constructor(){const t=F(ui.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new ye({context:this.context,value:t.max-t.min}),this._add=this.output=new ha({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(Ie.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class ua extends Ie{constructor(){super(F(ua.getDefaults(),arguments)),this.name="Zero",this._gain=new Z({context:this.context}),this.output=this._gain,this.input=void 0,ge(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),Wh(this.context.getConstant(0),this._gain),this}}class be extends O{constructor(){const t=F(be.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=Q.prototype._fromType,this._toType=Q.prototype._toType,this._is=Q.prototype._is,this._clampValue=Q.prototype._clampValue,this._oscillator=new bt(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new Z({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new J({context:this.context,units:"audioRange",value:0}),this._zeros=new ua({context:this.context}),this._a2g=new ca({context:this.context}),this._scaler=this.output=new ui({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),K(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(bt.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,n=this.max;this._units=t,this.min=e,this.max=n}get state(){return this._oscillator.state}connect(t,e,n){return(t instanceof Q||t instanceof J)&&(this.convert=t.convert,this.units=t.units),mo(this,t,e,n),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function Hh(s,t=1/0){const e=new WeakMap;return function(n,i){Reflect.defineProperty(n,i,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(o){Gt(o,s,t),e.set(this,o)}})}}function Xe(s,t=1/0){const e=new WeakMap;return function(n,i){Reflect.defineProperty(n,i,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(o){Gt(this.toSeconds(o),s,t),e.set(this,o)}})}}class wo extends Tt{constructor(){const t=F(wo.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new lt({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(Tt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1,reverse:!1})}load(t){return vt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=nt){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,n){return super.start(t,e,n),this}_start(t,e,n){this._loop?e=Kn(e,this._loopStart):e=Kn(e,0);const i=this.toSeconds(e),o=n;n=Kn(n,Math.max(this._buffer.duration-i,0));let r=this.toSeconds(n);r=r/this._playbackRate,t=this.toSeconds(t);const a=new li({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+r),this._state.setStateAtTime("stopped",t+r,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&re(o)?a.start(t,i):a.start(t,i,r-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(n=>n.stop(e))}restart(t,e,n){return super.restart(t,e,n),this}_restart(t,e,n){var i;(i=[...this._activeSources].pop())===null||i===void 0||i.stop(t),this._start(t,e,n)}seek(t,e){const n=this.toSeconds(e);if(this._state.getValueAtTime(n)==="started"){const i=this.toSeconds(t);this._stop(n),this._start(n,i)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Gt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Gt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),n=this._state.getNextState("stopped",e);n&&n.implicitEnd&&(this._state.cancel(n.time),this._activeSources.forEach(i=>i.cancelStop())),this._activeSources.forEach(i=>{i.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}xe([Xe(0)],wo.prototype,"fadeIn",void 0);xe([Xe(0)],wo.prototype,"fadeOut",void 0);class Fg extends Ie{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new Ln({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class Ot extends O{constructor(){const t=F(Ot.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new J({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(O.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(Ge(t))return t;{let n;for(n in Ci)if(Ci[n][e]===t)return n;return t}}_setCurve(t,e,n){if(Ge(n)&&Reflect.has(Ci,n)){const i=Ci[n];Sn(i)?t!=="_decayCurve"&&(this[t]=i[e]):this[t]=i}else if(ee(n)&&t!=="_decayCurve")this[t]=n;else throw new Error("Envelope: invalid curve: "+n)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let i=this.toSeconds(this.attack);const o=this.toSeconds(this.decay),r=this.getValueAtTime(t);if(r>0){const a=1/i;i=(1-r)/a}if(i<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,i,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,i,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=r&&r<=a[c]){a=this._attackCurve.slice(c),a[0]=r;break}this._sig.setValueCurveAtTime(a,t,i,e)}if(o&&this.sustain<1){const a=e*this.sustain,c=t+i;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,o+c):this._sig.exponentialApproachValueAtTime(a,c,o)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const n=this.toSeconds(this.release);n<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,n,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,n,t):(j(ee(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,n,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),this.triggerAttack(e,n),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,n=0){return mo(this,t,e,n),this}asArray(){return vt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,n=new po(1,e,this.context.sampleRate),i=this.toSeconds(this.attack)+this.toSeconds(this.decay),o=i+this.toSeconds(this.release),r=o*.1,a=o+r,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:n}));return c._sig.toDestination(),c.triggerAttackRelease(e*(i+r)/a,0),(yield n.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}xe([Xe(0)],Ot.prototype,"attack",void 0);xe([Xe(0)],Ot.prototype,"decay",void 0);xe([Hh(0,1)],Ot.prototype,"sustain",void 0);xe([Xe(0)],Ot.prototype,"release",void 0);const Ci=(()=>{let t,e;const n=[];for(t=0;t<128;t++)n[t]=Math.sin(t/127*(Math.PI/2));const i=[],o=6.4;for(t=0;t<127;t++){e=t/127;const p=Math.sin(e*(Math.PI*2)*o-Math.PI/2)+1;i[t]=p/10+e*.83}i[127]=1;const r=[],a=5;for(t=0;t<128;t++)r[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const p=Math.pow(e,3)*4+.2,d=Math.cos(p*Math.PI*2*e);l[t]=Math.abs(d*(1-e))}function h(p){const d=new Array(p.length);for(let m=0;m<p.length;m++)d[m]=1-p[m];return d}function u(p){return p.slice(0).reverse()}return{bounce:{In:h(l),Out:l},cosine:{In:n,Out:u(n)},exponential:"exponential",linear:"linear",ripple:{In:i,Out:h(i)},sine:{In:c,Out:h(c)},step:{In:r,Out:h(r)}}})();let Ae=class Xh extends O{constructor(){const t=F(Xh.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new ps({context:this.context,volume:t.volume}),this.volume=this._volume.volume,K(this,"volume")}static getDefaults(){return Object.assign(O.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const n=this["_original_"+t]=this[t];this[t]=(...i)=>{const o=i[e],r=this.context.transport.schedule(a=>{i[e]=a,n.apply(this,i)},o);this._scheduledEvents.push(r)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,n,i){const o=this.toSeconds(n),r=this.toSeconds(e);return this.triggerAttack(t,o,i),this.triggerRelease(o+r),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}};class Pt extends Ae{constructor(){const t=F(Pt.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(Ae.getDefaults(),{detune:0,onsilence:nt,portamento:0})}triggerAttack(t,e,n=1){this.log("triggerAttack",t,e,n);const i=this.toSeconds(e);return this._triggerEnvelopeAttack(i,n),this.setNote(t,i),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const n=this.toSeconds(e),i=t instanceof Wt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(n)>.05){const o=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(i,o,n)}else this.frequency.setValueAtTime(i,n);return this}}xe([Xe(0)],Pt.prototype,"portamento",void 0);class di extends Ot{constructor(){super(F(di.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new Z({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class Nn extends Pt{constructor(){const t=F(Nn.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new dn(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new di(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),K(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(Pt.getDefaults(),{envelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(Ft(dn.getDefaults(),[...Object.keys(Tt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),i=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+i)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class qs extends Pt{constructor(){const t=F(qs.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new Nn({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new Nn({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new J({context:this.context,units:"frequency"}),this.detune=new J({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new ye({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new Z({context:this.context,gain:0}),K(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(Pt.getDefaults(),{harmonicity:3,oscillator:Object.assign(Ft(dn.getDefaults(),[...Object.keys(Tt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(Ft(dn.getDefaults(),[...Object.keys(Tt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class da extends qs{constructor(){super(F(da.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new ca({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class Xi extends O{constructor(){const t=F(Xi.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new Q({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new Q({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new Q({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new Q({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(O.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){j(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let r=0;r<t;r++){const c=Math.pow(r/t,2)*19980+20;e[r]=c}const n=new Float32Array(t),i=new Float32Array(t),o=this.context.createBiquadFilter();return o.type=this.type,o.Q.value=this.Q.value,o.frequency.value=this.frequency.value,o.gain.value=this.gain.value,o.getFrequencyResponse(e,n,i),n}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class ie extends O{constructor(){const t=F(ie.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new Z({context:this.context}),this.output=new Z({context:this.context}),this._filters=[],this._filters=[],this.Q=new J({context:this.context,units:"positive",value:t.Q}),this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.gain=new J({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,K(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(O.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){j(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(n=>n.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=je(t)?t:parseInt(t,10),n=[-12,-24,-48,-96];let i=n.indexOf(e);j(i!==-1,`rolloff can only be ${n.join(", ")}`),i+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(o=>o.disconnect()),this._filters=new Array(i);for(let o=0;o<i;o++){const r=new Xi({context:this.context});r.type=this._type,this.frequency.connect(r.frequency),this.detune.connect(r.detune),this.Q.connect(r.Q),this.gain.connect(r.gain),this._filters[o]=r}this._internalChannels=this._filters,hn(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new Xi({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),n=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((o,r)=>n[r]*=o)}),e.dispose(),n}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),Qr(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class Zi extends Ot{constructor(){const t=F(Zi.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new yo({context:this.context,value:t.exponent}),this._scale=this.output=new ui({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(Ot.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Gt(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class pe extends Pt{constructor(){const t=F(pe.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new dn(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new ie(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new Zi(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new di(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),K(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(Pt.getDefaults(),{envelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(Ft(ie.getDefaults(),Object.keys(O.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(Ft(Zi.getDefaults(),Object.keys(O.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(Ft(dn.getDefaults(),Object.keys(Tt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),i=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+i)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class Rs extends Pt{constructor(){const t=F(Rs.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new pe(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new pe(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new be({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new Z({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new J({context:this.context,units:"frequency",value:440}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),K(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return ae(Pt.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:ae(Ft(pe.getDefaults(),Object.keys(Pt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:ae(Ft(pe.getDefaults(),Object.keys(Pt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class he extends qs{constructor(){const t=F(he.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new ye({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(qs.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const rl=[1,1.483,1.932,2.546,2.63,3.897];class pa extends Pt{constructor(){const t=F(pa.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency=new J({context:this.context,units:"frequency"}),this._amplitude=new Z({context:this.context,gain:0}).connect(this.output),this._highpass=new ie({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<rl.length;e++){const n=new ci({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):nt,type:"square"});n.connect(this._highpass),this._oscillators[e]=n;const i=new ye({context:this.context,value:rl[e]});this._freqMultipliers[e]=i,this.frequency.chain(i,n.frequency),this.detune.connect(n.detune)}this._filterFreqScaler=new ui({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new Ot({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return ae(Pt.getDefaults(),{envelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(n=>n.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(n=>{n.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class pi extends Nn{constructor(){const t=F(pi.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,K(this,["oscillator","envelope"])}static getDefaults(){return ae(Pt.getDefaults(),Nn.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const n=this.toSeconds(e),i=this.toFrequency(t instanceof Wt?t.toFrequency():t),o=i*this.octaves;return this.oscillator.frequency.setValueAtTime(o,n),this.oscillator.frequency.exponentialRampToValueAtTime(i,n+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}xe([Hh(0)],pi.prototype,"octaves",void 0);xe([Xe(0)],pi.prototype,"pitchDecay",void 0);class fa extends Ae{constructor(){const t=F(fa.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new An(Object.assign({context:this.context},t.noise)),this.envelope=new di(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(Ae.getDefaults(),{envelope:Object.assign(Ft(Ot.getDefaults(),Object.keys(O.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(Ft(An.getDefaults(),Object.keys(Tt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,n),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const ma=new Set;function ga(s){ma.add(s)}function Zh(s,t){const e=`registerProcessor("${s}", ${t})`;ma.add(e)}function Og(){return Array.from(ma).join(`
`)}class Lg extends O{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=nt;const e=URL.createObjectURL(new Blob([Og()],{type:"text/javascript"})),n=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(n,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const zg=`
	/**
	 * The base AudioWorkletProcessor for use in Tone.js. Works with the {@link ToneAudioWorklet}. 
	 */
	class ToneAudioWorkletProcessor extends AudioWorkletProcessor {

		constructor(options) {
			
			super(options);
			/**
			 * If the processor was disposed or not. Keep alive until it's disposed.
			 */
			this.disposed = false;
		   	/** 
			 * The number of samples in the processing block
			 */
			this.blockSize = 128;
			/**
			 * the sample rate
			 */
			this.sampleRate = sampleRate;

			this.port.onmessage = (event) => {
				// when it receives a dispose 
				if (event.data === "dispose") {
					this.disposed = true;
				}
			};
		}
	}
`;ga(zg);const Vg=`
	/**
	 * Abstract class for a single input/output processor. 
	 * has a 'generate' function which processes one sample at a time
	 */
	class SingleIOProcessor extends ToneAudioWorkletProcessor {

		constructor(options) {
			super(Object.assign(options, {
				numberOfInputs: 1,
				numberOfOutputs: 1
			}));
			/**
			 * Holds the name of the parameter and a single value of that
			 * parameter at the current sample
			 * @type { [name: string]: number }
			 */
			this.params = {}
		}

		/**
		 * Generate an output sample from the input sample and parameters
		 * @abstract
		 * @param input number
		 * @param channel number
		 * @param parameters { [name: string]: number }
		 * @returns number
		 */
		generate(){}

		/**
		 * Update the private params object with the 
		 * values of the parameters at the given index
		 * @param parameters { [name: string]: Float32Array },
		 * @param index number
		 */
		updateParams(parameters, index) {
			for (const paramName in parameters) {
				const param = parameters[paramName];
				if (param.length > 1) {
					this.params[paramName] = parameters[paramName][index];
				} else {
					this.params[paramName] = parameters[paramName][0];
				}
			}
		}

		/**
		 * Process a single frame of the audio
		 * @param inputs Float32Array[][]
		 * @param outputs Float32Array[][]
		 */
		process(inputs, outputs, parameters) {
			const input = inputs[0];
			const output = outputs[0];
			// get the parameter values
			const channelCount = Math.max(input && input.length || 0, output.length);
			for (let sample = 0; sample < this.blockSize; sample++) {
				this.updateParams(parameters, sample);
				for (let channel = 0; channel < channelCount; channel++) {
					const inputSample = input && input.length ? input[channel][sample] : 0;
					output[channel][sample] = this.generate(inputSample, channel, this.params);
				}
			}
			return !this.disposed;
		}
	};
`;ga(Vg);const Ug=`
	/**
	 * A multichannel buffer for use within an AudioWorkletProcessor as a delay line
	 */
	class DelayLine {
		
		constructor(size, channels) {
			this.buffer = [];
			this.writeHead = []
			this.size = size;

			// create the empty channels
			for (let i = 0; i < channels; i++) {
				this.buffer[i] = new Float32Array(this.size);
				this.writeHead[i] = 0;
			}
		}

		/**
		 * Push a value onto the end
		 * @param channel number
		 * @param value number
		 */
		push(channel, value) {
			this.writeHead[channel] += 1;
			if (this.writeHead[channel] > this.size) {
				this.writeHead[channel] = 0;
			}
			this.buffer[channel][this.writeHead[channel]] = value;
		}

		/**
		 * Get the recorded value of the channel given the delay
		 * @param channel number
		 * @param delay number delay samples
		 */
		get(channel, delay) {
			let readHead = this.writeHead[channel] - Math.floor(delay);
			if (readHead < 0) {
				readHead += this.size;
			}
			return this.buffer[channel][readHead];
		}
	}
`;ga(Ug);const Yh="feedback-comb-filter",qg=`
	class FeedbackCombFilterWorklet extends SingleIOProcessor {

		constructor(options) {
			super(options);
			this.delayLine = new DelayLine(this.sampleRate, options.channelCount || 2);
		}

		static get parameterDescriptors() {
			return [{
				name: "delayTime",
				defaultValue: 0.1,
				minValue: 0,
				maxValue: 1,
				automationRate: "k-rate"
			}, {
				name: "feedback",
				defaultValue: 0.5,
				minValue: 0,
				maxValue: 0.9999,
				automationRate: "k-rate"
			}];
		}

		generate(input, channel, parameters) {
			const delayedSample = this.delayLine.get(channel, parameters.delayTime * this.sampleRate);
			this.delayLine.push(channel, input + delayedSample * parameters.feedback);
			return delayedSample;
		}
	}
`;Zh(Yh,qg);class ya extends Lg{constructor(){const t=F(ya.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new Z({context:this.context}),this.output=new Z({context:this.context}),this.delayTime=new Q({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new Q({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),K(this,["resonance","delayTime"])}_audioWorkletName(){return Yh}static getDefaults(){return Object.assign(O.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){hn(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const n=t.parameters.get("feedback");this.resonance.setParam(n)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class ba extends O{constructor(){const t=F(ba.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new Z({context:this.context}),this.output=new Z({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(O.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),n=1/(2*Math.PI*e);if(this._type==="lowpass"){const i=1/(n*this.context.sampleRate),o=i-1;this._filter=this.context.createIIRFilter([i,0],[1,o])}else{const i=1/(n*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,i])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let o=0;o<t;o++){const a=Math.pow(o/t,2)*19980+20;e[o]=a}const n=new Float32Array(t),i=new Float32Array(t);return this._filter.getFrequencyResponse(e,n,i),n}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class va extends O{constructor(){const t=F(va.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new ya({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new ba({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(O.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class Qn extends Ae{constructor(){const t=F(Qn.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new An({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new va({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return ae(Ae.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const n=this.toFrequency(t);e=this.toSeconds(e);const i=1/n;return this._lfcf.delayTime.setValueAtTime(i,e),this._noise.start(e),this._noise.stop(e+i*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class zt extends Ae{constructor(){const t=F(zt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=i=>this.releaseAll(i),j(!je(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const n=this._voices.indexOf(this._dummyVoice);this._voices.splice(n,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(Ae.getDefaults(),{maxPolyphony:32,options:{},voice:Nn})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(n=>n.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return j(t instanceof Pt,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else co("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,n){t.forEach(i=>{const o=new Hi(this.context,i).toMidi(),r=this._getNextAvailableVoice();r&&(r.triggerAttack(i,e,n),this._activeVoices.push({midi:o,voice:r,released:!1}),this.log("triggerAttack",i,e))})}_triggerRelease(t,e){t.forEach(n=>{const i=new Hi(this.context,n).toMidi(),o=this._activeVoices.find(({midi:r,released:a})=>r===i&&!a);o&&(o.voice.triggerRelease(e),o.released=!0,this.log("triggerRelease",n,e))})}_scheduleEvent(t,e,n,i){j(!this.disposed,"Synth was already disposed"),n<=this.now()?t==="attack"?this._triggerAttack(e,n,i):this._triggerRelease(e,n):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,n,i)},n-this.now())}triggerAttack(t,e,n){Array.isArray(t)||(t=[t]);const i=this.toSeconds(e);return this._scheduleEvent("attack",t,i,n),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("release",t,n),this}triggerAttackRelease(t,e,n,i){const o=this.toSeconds(n);if(this.triggerAttack(t,o,i),ee(e)){j(ee(t),"If the duration is an array, the notes must also be an array"),t=t;for(let r=0;r<t.length;r++){const a=e[Math.min(r,e.length-1)],c=this.toSeconds(a);j(c>0,"The duration must be greater than 0"),this.triggerRelease(t[r],o+c)}}else{const r=this.toSeconds(e);j(r>0,"The duration must be greater than 0"),this.triggerRelease(t,o+r)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=Ft(t,["onsilence","context"]);return this.options=ae(this.options,e),this._voices.forEach(n=>n.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:n})=>{n.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class ko extends Ae{constructor(){const t=F(ko.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(n=>{const i=parseInt(n,10);if(j(ki(n)||je(i)&&isFinite(i),`url key is neither a note or midi pitch: ${n}`),ki(n)){const o=new Wt(this.context,n).toMidi();e[o]=t.urls[n]}else je(i)&&isFinite(i)&&(e[i]=t.urls[i])}),this._buffers=new ra({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(Ae.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:nt,onerror:nt,release:.1,urls:{}})}_findClosest(t){let n=0;for(;n<96;){if(this._buffers.has(t+n))return-n;if(this._buffers.has(t-n))return n;n++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,n=1){return this.log("triggerAttack",t,e,n),Array.isArray(t)||(t=[t]),t.forEach(i=>{const o=$h(new Wt(this.context,i).toFrequency()),r=Math.round(o),a=o-r,c=this._findClosest(r),l=r-c,h=this._buffers.get(l),u=qh(c+a),p=new li({url:h,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:u}).connect(this.output);p.start(e,0,h.duration/u,n),ee(this._activeSources.get(r))||this._activeSources.set(r,[]),this._activeSources.get(r).push(p),p.onended=()=>{if(this._activeSources&&this._activeSources.has(r)){const d=this._activeSources.get(r),m=d.indexOf(p);m!==-1&&d.splice(m,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(n=>{const i=new Wt(this.context,n).toMidi();if(this._activeSources.has(i)&&this._activeSources.get(i).length){const o=this._activeSources.get(i);e=this.toSeconds(e),o.forEach(r=>{r.stop(e)}),this._activeSources.set(i,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(n=>{for(;n.length;)n.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,n,i=1){const o=this.toSeconds(n);return this.triggerAttack(t,o,i),ee(e)?(j(ee(t),"notes must be an array when duration is array"),t.forEach((r,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(r,o+this.toSeconds(c))})):this.triggerRelease(t,o+this.toSeconds(e)),this}add(t,e,n){if(j(ki(t)||isFinite(t),`note must be a pitch or midi: ${t}`),ki(t)){const i=new Wt(this.context,t).toMidi();this._buffers.add(i,e,n)}else this._buffers.add(t,e,n);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}xe([Xe(0)],ko.prototype,"attack",void 0);xe([Xe(0)],ko.prototype,"release",void 0);class Co extends O{constructor(){const t=F(Co.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new Fg({context:this.context}),this.a=new Z({context:this.context,gain:0}),this.b=new Z({context:this.context,gain:0}),this.output=new Z({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new J({context:this.context,units:"normalRange",value:t.fade}),K(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",ge(this._split,this.a.gain,0),ge(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(O.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class Ne extends O{constructor(t){super(t),this.name="Effect",this._dryWet=new Co({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new Z({context:this.context}),this.effectReturn=new Z({context:this.context}),this.input=new Z({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],K(this,"wet")}static getDefaults(){return Object.assign(O.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class al extends Ne{constructor(t){super(t),this.name="LFOEffect",this._lfo=new be({context:this.context,frequency:t.frequency,amplitude:t.depth}),this.depth=this._lfo.amplitude,this.frequency=this._lfo.frequency,this.type=t.type,K(this,["frequency","depth"])}static getDefaults(){return Object.assign(Ne.getDefaults(),{frequency:1,type:"sine",depth:1})}start(t){return this._lfo.start(t),this}stop(t){return this._lfo.stop(t),this}sync(){return this._lfo.sync(),this}unsync(){return this._lfo.unsync(),this}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class _a extends al{constructor(){const t=F(_a.getDefaults(),arguments,["frequency","baseFrequency","octaves"]);super(t),this.name="AutoFilter",this.filter=new ie(Object.assign(t.filter,{context:this.context})),this.connectEffect(this.filter),this._lfo.connect(this.filter.frequency),this.octaves=t.octaves,this.baseFrequency=t.baseFrequency}static getDefaults(){return Object.assign(al.getDefaults(),{baseFrequency:200,octaves:2.6,filter:{type:"lowpass",rolloff:-12,Q:1}})}get baseFrequency(){return this._lfo.min}set baseFrequency(t){this._lfo.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._lfo.max=this._lfo.min*Math.pow(2,t)}dispose(){return super.dispose(),this.filter.dispose(),this}}class xa extends O{constructor(){const t=F(xa.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new Q({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",K(this,"pan")}static getDefaults(){return Object.assign(O.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const $g="bit-crusher",jg=`
	class BitCrusherWorklet extends SingleIOProcessor {

		static get parameterDescriptors() {
			return [{
				name: "bits",
				defaultValue: 12,
				minValue: 1,
				maxValue: 16,
				automationRate: 'k-rate'
			}];
		}

		generate(input, _channel, parameters) {
			const step = Math.pow(0.5, parameters.bits - 1);
			const val = step * Math.floor(input / step + 0.5);
			return val;
		}
	}
`;Zh($g,jg);class fi extends O{constructor(){const t=F(fi.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(O.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class mi extends O{constructor(){const t=F(mi.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(O.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class os extends O{constructor(t){super(t),this.name="StereoEffect",this.input=new Z({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new Co({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new fi({context:this.context,channels:2}),this._merge=new mi({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),K(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),hn(...t),ge(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),hn(...t),ge(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(O.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class ll extends os{constructor(t){super(t),this.feedback=new J({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new Z({context:this.context}),this._feedbackR=new Z({context:this.context}),this._feedbackSplit=new fi({context:this.context,channels:2}),this._feedbackMerge=new mi({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),K(this,["feedback"])}static getDefaults(){return Object.assign(os.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class ue extends ll{constructor(){const t=F(ue.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new be({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new be({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new is({context:this.context}),this._delayNodeR=new is({context:this.context}),this.frequency=this._lfoL.frequency,K(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(ll.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class Yi extends Ne{constructor(){const t=F(Yi.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new Ln({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(Ne.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,n=Math.PI/180;this._shaper.setMap(i=>Math.abs(i)<.001?0:(3+e)*i*20*n/(Math.PI+e*Math.abs(i)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class cl extends Ne{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new Z({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,K(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(Ne.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class Ki extends cl{constructor(){const t=F(Ki.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new is({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),K(this,"delayTime")}static getDefaults(){return Object.assign(cl.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class Qi extends os{constructor(){const t=F(Qi.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new be({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new be({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new J({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),K(this,["frequency","Q"])}static getDefaults(){return Object.assign(os.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const n=[];for(let i=0;i<t;i++){const o=this.context.createBiquadFilter();o.type="allpass",this.Q.connect(o.Q),e.connect(o.frequency),n.push(o)}return n}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class Dt extends Ne{constructor(){const t=F(Dt.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Gt(e,.001),this._decay=e;const n=this.toSeconds(t.preDelay);Gt(n,0),this._preDelay=n,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(Ne.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Gt(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Gt(t,0),this._preDelay=t,this.generate()}generate(){return vt(this,void 0,void 0,function*(){const t=this.ready,e=new po(2,this._decay+this._preDelay,this.context.sampleRate),n=new An({context:e}),i=new An({context:e}),o=new mi({context:e});n.connect(o,0,0),i.connect(o,0,1);const r=new Z({context:e}).toDestination();o.connect(r),n.start(0),i.start(0),r.gain.setValueAtTime(0,0),r.gain.setValueAtTime(1,this._preDelay),r.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(nt),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class wa extends os{constructor(){const t=F(wa.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new be({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new be({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new Z({context:this.context}),this._amplitudeR=new Z({context:this.context}),this.frequency=new J({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new J({context:this.context,value:t.depth,units:"normalRange"}),K(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(os.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Bs extends Ne{constructor(){const t=F(Bs.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new is({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new be({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,K(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(Ne.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class ka extends O{constructor(){const t=F(ka.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new Z({context:this.context}),this._split=new fi({context:this.context,channels:t.channels}),this.input.connect(this._split),Gt(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(O.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const n=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(n):this._type==="waveform"&&t.getFloatTimeDomainData(n)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,n)=>{e.fftSize=t*2,this._buffers[n]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){j(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class $s extends O{constructor(){super(F($s.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new ka({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class Ca extends $s{constructor(){const t=F(Ca.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(O.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?Uh(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return j(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class Ea extends $s{constructor(){const t=F(Ea.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign($s.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class wt extends O{constructor(){const t=F(wt.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new Z({context:this.context}),wt._allSolos.has(this.context)||wt._allSolos.set(this.context,new Set),wt._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(O.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),wt._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){wt._soloed.has(this.context)||wt._soloed.set(this.context,new Set),wt._soloed.get(this.context).add(this)}_removeSolo(){wt._soloed.has(this.context)&&wt._soloed.get(this.context).delete(this)}_isSoloed(){return wt._soloed.has(this.context)&&wt._soloed.get(this.context).has(this)}_noSolos(){return!wt._soloed.has(this.context)||wt._soloed.has(this.context)&&wt._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),wt._allSolos.get(this.context).delete(this),this._removeSolo(),this}}wt._allSolos=new Map;wt._soloed=new Map;class Ta extends O{constructor(){const t=F(Ta.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new xa({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new ps({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,K(this,["pan","volume"])}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class nn extends O{constructor(){const t=F(nn.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new wt({solo:t.solo,context:this.context}),this._panVol=this.output=new Ta({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),K(this,["pan","volume"])}static getDefaults(){return Object.assign(O.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return nn.buses.has(t)||nn.buses.set(t,new Z({context:this.context})),nn.buses.get(t)}send(t,e=0){const n=this._getBus(t),i=new Z({context:this.context,units:"decibels",gain:e});return this.connect(i),i.connect(n),i}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}nn.buses=new Map;class ke extends O{constructor(){const t=F(ke.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new Q({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new Q({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new Q({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new Q({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new Q({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),K(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(O.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class Sa extends O{constructor(){const t=F(Sa.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new ke({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,K(this,"threshold")}static getDefaults(){return Object.assign(O.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}class Ma extends O{constructor(){const t=F(Ma.getDefaults(),arguments,["url","onload"]);super(t),this.name="Convolver",this._convolver=this.context.createConvolver(),this._buffer=new lt(t.url,e=>{this.buffer=e,t.onload()}),this.input=new Z({context:this.context}),this.output=new Z({context:this.context}),this._buffer.loaded&&(this.buffer=this._buffer),this.normalize=t.normalize,this.input.chain(this._convolver,this.output)}static getDefaults(){return Object.assign(O.getDefaults(),{normalize:!0,onload:nt})}load(t){return vt(this,void 0,void 0,function*(){this.buffer=yield this._buffer.load(t)})}get buffer(){return this._buffer.length?this._buffer:null}set buffer(t){t&&this._buffer.set(t),this._convolver.buffer&&(this.input.disconnect(),this._convolver.disconnect(),this._convolver=this.context.createConvolver(),this.input.chain(this._convolver,this.output));const e=this._buffer.get();this._convolver.buffer=e||null}get normalize(){return this._convolver.normalize}set normalize(t){this._convolver.normalize=t}dispose(){return super.dispose(),this._buffer.dispose(),this._convolver.disconnect(),this}}function Gg(){return It().now()}It().transport;function Ct(){return It().transport}It().destination;It().destination;function hl(){return It().destination}It().listener;It().draw;function ul(){return It().draw}It();var vs=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,Wg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

vec3 palette(float t) {
  t = fract(t);
  
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }

  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);

  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 c = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  vec2 z = vec2(0.0);
  int iterations = 0;
  float minDist = 1000.0;

  for (int i = 0; i < 300; i++) {
    if (i >= u_maxIterations) break;
    float x = z.x * z.x - z.y * z.y + c.x;
    float y = 2.0 * z.x * z.y + c.y;
    z = vec2(x, y);
    float d = abs(length(z) - 1.0);
    minDist = min(minDist, d);
    if (dot(z, z) > 4.0) break;
    iterations++;
  }

  float timeShift = sin(u_time * 0.1) * 0.05;

  if (iterations >= u_maxIterations) {
    vec3 interior = vec3(
      u_interiorColor.r + abs(z.x) * 0.01,
      u_interiorColor.g + abs(z.y) * 0.01,
      u_interiorColor.b + length(z) * 0.02
    );
    float pulse = 0.5 + 0.5 * sin(u_time * 0.15 + length(z) * 2.0);
    interior += vec3(0.005, 0.003, 0.015) * pulse;
    
    interior += u_interiorColor * u_audioEnergy * 0.4 * (0.5 + 0.5 * sin(u_time * 2.0 + length(z) * 3.0));
    gl_FragColor = vec4(clamp(interior, vec3(0.0), vec3(1.0)), 1.0);
  } else {
    
    float len = max(length(z), 1.001);
    float smoothIter = float(iterations) + 1.0 - log(log(len)) / log(2.0);
    float t = u_colorShift + smoothIter * u_colorCycles * 0.01 + timeShift;
    vec3 color = palette(t);

    float trap = exp(-minDist * 4.0);
    vec3 trapColor = palette(t + 0.3 + timeShift);
    color = mix(color, trapColor, trap * 0.35);

    float maxF = float(u_maxIterations);
    float edgeFactor = smoothstep(0.6, 0.95, clamp(smoothIter / maxF, 0.0, 1.0));
    float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + smoothIter * 0.5);
    
    float bassGlow = 1.0 + u_audioBass * 1.5;
    color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

    
    color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

    gl_FragColor = vec4(color, 1.0);
  }
}`,Hg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

vec3 palette(float t) {
  t = fract(t);
  
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }

  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);

  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 z = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  int iterations = 0;
  float minDist = 1000.0;

  for (int i = 0; i < 300; i++) {
    if (i >= u_maxIterations) break;
    float x = z.x * z.x - z.y * z.y + u_juliaC.x;
    float y = 2.0 * z.x * z.y + u_juliaC.y;
    z = vec2(x, y);
    float d = abs(length(z) - 1.0);
    minDist = min(minDist, d);
    if (dot(z, z) > 4.0) break;
    iterations++;
  }

  float timeShift = sin(u_time * 0.1) * 0.05;

  if (iterations >= u_maxIterations) {
    vec3 interior = vec3(
      u_interiorColor.r + abs(z.x) * 0.01,
      u_interiorColor.g + abs(z.y) * 0.01,
      u_interiorColor.b + length(z) * 0.02
    );
    float pulse = 0.5 + 0.5 * sin(u_time * 0.15 + length(z) * 2.0);
    interior += vec3(0.005, 0.003, 0.015) * pulse;
    
    interior += u_interiorColor * u_audioEnergy * 0.4 * (0.5 + 0.5 * sin(u_time * 2.0 + length(z) * 3.0));
    gl_FragColor = vec4(clamp(interior, vec3(0.0), vec3(1.0)), 1.0);
  } else {
    
    float len = max(length(z), 1.001);
    float smoothIter = float(iterations) + 1.0 - log(log(len)) / log(2.0);
    float t = u_colorShift + smoothIter * u_colorCycles * 0.01 + timeShift;
    vec3 color = palette(t);

    float trap = exp(-minDist * 4.0);
    vec3 trapColor = palette(t + 0.3 + timeShift);
    color = mix(color, trapColor, trap * 0.35);

    float maxF = float(u_maxIterations);
    float edgeFactor = smoothstep(0.6, 0.95, clamp(smoothIter / maxF, 0.0, 1.0));
    float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + smoothIter * 0.5);
    
    float bassGlow = 1.0 + u_audioBass * 1.5;
    color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

    
    color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

    gl_FragColor = vec4(color, 1.0);
  }
}`,Xg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

float fbmOctaves(vec2 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  int octaves = 2;
  for (int i = 3; i <= 6; i++) {
    if (u_maxIterations >= i * 50) octaves = i;
  }

  
  float warpStrength = length(u_juliaC) * 2.0 + 0.5;

  
  warpStrength += u_audioBass * 1.5;

  float t1 = u_time * 0.08;

  
  vec2 q = vec2(
    fbmOctaves(p + vec2(0.0, 0.0) + t1, octaves),
    fbmOctaves(p + vec2(5.2, 1.3) + t1, octaves)
  );

  
  vec2 r = vec2(
    fbmOctaves(p + warpStrength * q + vec2(1.7, 9.2) + t1 * 0.7, octaves),
    fbmOctaves(p + warpStrength * q + vec2(8.3, 2.8) + t1 * 0.7, octaves)
  );

  
  float n = fbmOctaves(p + warpStrength * r, octaves);

  
  float t = u_colorShift + n * u_colorCycles;
  vec3 color = palette(t);

  
  float eps = max(0.01 / u_zoom, 1e-5);
  float nx = fbmOctaves(p + warpStrength * r + vec2(eps, 0.0), octaves);
  float ny = fbmOctaves(p + warpStrength * r + vec2(0.0, eps), octaves);
  float ridge = clamp(length(vec2(nx - n, ny - n)) / eps, 0.0, 4.0);

  
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.2);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  float ridgeGlow = smoothstep(0.5, 2.0, ridge);
  color += u_glowColor * ridgeGlow * 0.6 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.2, 0.6, length(r - q));
  color = mix(color, u_interiorColor, interiorBlend * 0.3);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Zg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  vec2 scaledP = p * 4.0;
  vec2 cellI = floor(scaledP);
  vec2 cellF = fract(scaledP);

  float d1 = 100.0; 
  float d2 = 100.0; 
  float cellHash = 0.0; 

  
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 offset = hash22(cellI + neighbor);

      
      offset = 0.5 + 0.5 * sin(u_time * 0.3 + offset * 6.2831853 + u_juliaC.x * 2.0);

      vec2 diff = neighbor + offset - cellF;
      float dist = length(diff);

      if (dist < d1) {
        d2 = d1;
        d1 = dist;
        cellHash = hash21(cellI + neighbor);
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }

  
  float edge = d2 - d1;

  
  float t = u_colorShift + cellHash * u_colorCycles;
  vec3 cellColor = palette(t);

  
  float interiorFade = smoothstep(0.0, 0.5, d1);
  cellColor = mix(cellColor, u_interiorColor, interiorFade * 0.4);

  
  float edgeGlow = smoothstep(0.15, 0.0, edge);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.25 + cellHash * 6.28);
  cellColor += u_glowColor * edgeGlow * bassGlow * glowPulse * 0.8;

  
  cellColor = clamp(cellColor * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(cellColor, 1.0);
}`,Yg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

float scalarField(vec2 p) {
  float turbulence = u_audioBass * 0.5;
  vec2 warp = vec2(
    fbm(p + vec2(u_time * 0.05, 0.0)),
    fbm(p + vec2(0.0, u_time * 0.05))
  ) * turbulence;
  return fbm(p + warp + u_time * 0.03);
}

vec2 curlNoise(vec2 p) {
  float eps = 0.01;
  float n  = scalarField(p);
  float nx = scalarField(p + vec2(eps, 0.0));
  float ny = scalarField(p + vec2(0.0, eps));

  
  float dFdx = (nx - n) / eps;
  float dFdy = (ny - n) / eps;

  
  return vec2(-dFdy, dFdx) + u_juliaC * 0.3;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  int maxSteps = 40;
  
  
  int iterDiv5 = u_maxIterations / 5;
  if (iterDiv5 < 1) iterDiv5 = 1;

  
  vec2 pos = p;
  float stepSize = 0.02 / u_zoom;
  float accumulatedVelocity = 0.0;
  float accumulatedField = 0.0;

  for (int i = 0; i < 40; i++) {
    if (i >= iterDiv5) break;

    vec2 vel = curlNoise(pos);
    float speed = length(vel);
    accumulatedVelocity += speed;

    
    accumulatedField += scalarField(pos);

    
    pos += normalize(vel + vec2(0.001)) * stepSize;
  }

  
  float steps = min(float(iterDiv5), 40.0);
  steps = max(steps, 1.0);
  float avgVelocity = accumulatedVelocity / steps;
  float avgField = accumulatedField / steps;

  
  float t = u_colorShift + avgField * u_colorCycles * 2.0;
  vec3 color = palette(t);

  
  float intensity = smoothstep(0.0, 2.0, avgVelocity);
  color *= 0.5 + intensity * 0.8;

  
  float convergence = abs(avgVelocity - scalarField(p) * 2.0);
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.2);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * smoothstep(0.5, 1.5, convergence) * 0.5 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.5, 0.0, avgVelocity);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Kg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  
  
  float radius = length(p);
  float angle = atan(p.y, p.x);

  
  float segments = 3.0 + float(u_maxIterations) / 25.0;
  segments = floor(clamp(segments, 3.0, 16.0));

  
  float segmentAngle = 6.2831853 / segments;
  angle = mod(angle, segmentAngle);
  
  if (angle > segmentAngle * 0.5) {
    angle = segmentAngle - angle;
  }

  
  vec2 folded = vec2(cos(angle), sin(angle)) * radius;

  
  
  vec2 texBase = folded * u_zoom + u_center;

  
  float warpAmount = length(u_juliaC) * 1.5 + 0.3;
  vec2 warpOffset = vec2(
    fbm(texBase * 3.0 + u_time * 0.05),
    fbm(texBase * 3.0 + vec2(5.2, 1.3) + u_time * 0.05)
  ) * warpAmount;

  vec2 texCoord = texBase + warpOffset;

  
  float n1 = fbm(texCoord * 2.0);
  float n2 = fbm(texCoord * 4.0 + u_time * 0.02);
  float n3 = fbm(texCoord * 8.0 + u_time * 0.01);
  float pattern = n1 * 0.45 + n2 * 0.35 + n3 * 0.2;

  
  float t = u_colorShift + pattern * u_colorCycles * 2.0;
  t += angle / segmentAngle * 0.15; 
  vec3 color = palette(t);

  
  float detail = fbm(texBase * 8.0 + vec2(u_time * 0.01));
  vec3 detailColor = palette(t + 0.3);
  color = mix(color, detailColor, detail * 0.3);

  
  float edgeDist = min(angle, segmentAngle - angle) / segmentAngle;
  float edgeGlow = exp(-edgeDist * 18.0) * 0.35;
  color += u_glowColor * edgeGlow;

  
  
  float centerGlow = exp(-radius * 4.0);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.15 * sin(u_time * 0.3);
  color += u_glowColor * centerGlow * bassGlow * glowPulse * 0.7;

  
  float outerShade = smoothstep(0.1, 0.9, radius);
  color = mix(color, color * 0.7 + u_interiorColor * 0.3, outerShade * 0.3);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Qg=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform sampler2D u_state;

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

void main() {
  vec2 uv = v_uv;

  
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  
  float concentration = clamp(B - A * 0.5, 0.0, 1.0);
  float t = u_colorShift + concentration * u_colorCycles * 2.0;
  vec3 color = palette(t);

  
  vec2 texel = 1.0 / u_resolution;
  float bRight = texture2D(u_state, uv + vec2(texel.x, 0.0)).g;
  float bUp    = texture2D(u_state, uv + vec2(0.0, texel.y)).g;
  float gradient = length(vec2(bRight - B, bUp - B)) / texel.x;

  
  float edgeFactor = smoothstep(0.5, 3.0, gradient);
  float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + B * 5.0);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.3, 0.0, B);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Jg=`precision highp float;

uniform sampler2D u_state;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_juliaC;  
uniform float u_audioBass;
uniform float u_audioEnergy;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 texel = 1.0 / u_resolution;

  
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  
  
  float lapA = 0.0;
  float lapB = 0.0;

  
  vec4 sT = texture2D(u_state, uv + vec2( 0.0,  1.0) * texel);
  vec4 sB = texture2D(u_state, uv + vec2( 0.0, -1.0) * texel);
  vec4 sL = texture2D(u_state, uv + vec2(-1.0,  0.0) * texel);
  vec4 sR = texture2D(u_state, uv + vec2( 1.0,  0.0) * texel);

  lapA += (sT.r + sB.r + sL.r + sR.r) * 0.2;
  lapB += (sT.g + sB.g + sL.g + sR.g) * 0.2;

  
  vec4 sTL = texture2D(u_state, uv + vec2(-1.0,  1.0) * texel);
  vec4 sTR = texture2D(u_state, uv + vec2( 1.0,  1.0) * texel);
  vec4 sBL = texture2D(u_state, uv + vec2(-1.0, -1.0) * texel);
  vec4 sBR = texture2D(u_state, uv + vec2( 1.0, -1.0) * texel);

  lapA += (sTL.r + sTR.r + sBL.r + sBR.r) * 0.05;
  lapB += (sTL.g + sTR.g + sBL.g + sBR.g) * 0.05;

  
  lapA -= A;
  lapB -= B;

  
  float Da = 1.0;
  float Db = 0.5;

  
  
  float f = 0.02 + u_juliaC.x * 0.04; 
  float k = 0.04 + u_juliaC.y * 0.02; 

  
  f += u_audioEnergy * 0.005;

  
  float ABB = A * B * B;
  float dA = Da * lapA - ABB + f * (1.0 - A);
  float dB = Db * lapB + ABB - (f + k) * B;

  
  float dt = 0.8;
  float newA = A + dA * dt;
  float newB = B + dB * dt;

  
  float injectStrength = max(0.0, u_audioBass - 0.3) / 0.7;
  if (injectStrength > 0.0) {
    
    float t = u_time * 0.5;
    vec2 injectPos1 = vec2(0.5 + 0.3 * sin(t), 0.5 + 0.3 * cos(t * 1.3));
    vec2 injectPos2 = vec2(0.5 + 0.25 * cos(t * 0.7), 0.5 + 0.25 * sin(t * 1.1));
    vec2 injectPos3 = vec2(0.5 + 0.2 * sin(t * 1.5 + 2.0), 0.5 + 0.2 * cos(t * 0.9 + 1.0));

    float injectRadius = 0.02;
    float inject1 = smoothstep(injectRadius, 0.0, length(uv - injectPos1));
    float inject2 = smoothstep(injectRadius, 0.0, length(uv - injectPos2));
    float inject3 = smoothstep(injectRadius, 0.0, length(uv - injectPos3));

    float inject = max(max(inject1, inject2), inject3);
    newB = max(newB, inject * injectStrength);
  }

  
  newA = clamp(newA, 0.0, 1.0);
  newB = clamp(newB, 0.0, 1.0);

  gl_FragColor = vec4(newA, newB, 0.0, 1.0);
}`,t1=`precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_scene;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_bloomIntensity;
uniform float u_vignetteStrength;
uniform float u_chromaticAmount;
uniform float u_audioBass;
uniform float u_audioEnergy;

uniform vec3 u_flashColor;
uniform float u_flashIntensity;
uniform vec2 u_rippleCenter;
uniform float u_rippleAmount;

uniform int u_symmetryMode;    
uniform float u_symmetryAmount; 

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = v_uv;

  
  if (u_symmetryMode > 0 && u_symmetryAmount > 0.001) {
    vec2 sym_uv = uv;
    if (u_symmetryMode == 1) {
      
      sym_uv.x = mix(uv.x, 1.0 - uv.x, step(0.5, uv.x));
    } else if (u_symmetryMode == 2) {
      
      sym_uv.y = mix(uv.y, 1.0 - uv.y, step(0.5, uv.y));
    } else if (u_symmetryMode >= 3) {
      
      float segments = float(u_symmetryMode == 3 ? 4 : (u_symmetryMode == 4 ? 6 : 8));
      float angle = atan(uv.y - 0.5, uv.x - 0.5);
      float segAngle = 6.28318 / segments;
      angle = mod(angle + 3.14159, segAngle);
      if (angle > segAngle * 0.5) angle = segAngle - angle;
      float r = length(uv - 0.5);
      sym_uv = vec2(0.5) + r * vec2(cos(angle), sin(angle));
    }
    uv = mix(uv, sym_uv, u_symmetryAmount);
  }

  
  
  if (u_rippleAmount > 0.001) {
    vec2 rippleDir = uv - u_rippleCenter;
    float rippleDist = length(rippleDir);
    float wave = sin(rippleDist * 30.0 - u_time * 8.0) * u_rippleAmount * 0.02;
    wave *= exp(-rippleDist * 3.0); 
    uv += normalize(rippleDir + 0.001) * wave;
  }

  vec2 texel = 1.0 / u_resolution;

  
  
  float chromatic = u_chromaticAmount * (1.0 + u_audioBass * 0.5);
  vec2 dir = uv - 0.5;
  float dist = length(dir);
  
  vec2 offset = dir * min(dist * chromatic, 0.003);

  float r = texture2D(u_scene, uv + offset).r;
  float g = texture2D(u_scene, uv).g;
  float b = texture2D(u_scene, uv - offset).b;
  vec3 color = vec3(r, g, b);

  
  float bloom = u_bloomIntensity * (1.0 + u_audioEnergy * 0.3);
  if (bloom > 0.01) {
    vec3 blurred = vec3(0.0);
    float total = 0.0;
    
    float step = 3.0;
    for (float x = -1.0; x <= 1.0; x += 1.0) {
      for (float y = -1.0; y <= 1.0; y += 1.0) {
        vec2 sampleUV = uv + vec2(x, y) * texel * step;
        vec3 s = texture2D(u_scene, sampleUV).rgb;
        
        float lum = dot(s, vec3(0.299, 0.587, 0.114));
        float brightPass = smoothstep(0.35, 0.85, lum);
        float w = 1.0 - 0.3 * (abs(x) + abs(y)); 
        blurred += s * brightPass * w;
        total += w;
      }
    }
    blurred /= total;
    color += blurred * bloom;
  }

  
  float vignette = u_vignetteStrength;
  float vig = 1.0 - dist * dist * vignette * 2.0;
  vig = clamp(vig, 0.0, 1.0);
  color *= vig;

  
  float grain = hash(uv * u_resolution + mod(u_time, 10.0) * 3.0) * 0.04 - 0.02;
  color += grain;

  
  
  if (u_flashIntensity > 0.001) {
    color = mix(color, u_flashColor, u_flashIntensity);
  }

  color = clamp(color, 0.0, 1.0);

  gl_FragColor = vec4(color, 1.0);
}`,e1=`precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_texture;
uniform vec2 u_texelSize;
uniform float u_offset; 

void main() {
  vec2 uv = v_uv;
  float off = u_offset;

  
  vec3 color = vec3(0.0);
  color += texture2D(u_texture, uv + vec2(-off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2(-off,  off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off,  off) * u_texelSize).rgb;
  color *= 0.25;

  gl_FragColor = vec4(color, 1.0);
}`,n1=`precision highp float;

uniform sampler2D u_layer0;
uniform sampler2D u_layer1;
uniform vec2 u_resolution;
uniform float u_opacity1;     
uniform int u_blendMode;      

varying vec2 v_uv;

vec3 blendAdditive(vec3 base, vec3 blend) {
  return min(base + blend, 1.0);
}

vec3 blendMultiply(vec3 base, vec3 blend) {
  return base * blend;
}

vec3 blendScreen(vec3 base, vec3 blend) {
  return 1.0 - (1.0 - base) * (1.0 - blend);
}

float overlayComponent(float base, float blend) {
  return base < 0.5
    ? 2.0 * base * blend
    : 1.0 - 2.0 * (1.0 - base) * (1.0 - blend);
}

vec3 blendOverlay(vec3 base, vec3 blend) {
  return vec3(
    overlayComponent(base.r, blend.r),
    overlayComponent(base.g, blend.g),
    overlayComponent(base.b, blend.b)
  );
}

vec3 blendSoftLight(vec3 base, vec3 blend) {
  return mix(
    sqrt(base) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend),
    2.0 * base * blend + base * base * (1.0 - 2.0 * blend),
    step(0.5, blend)
  );
}

void main() {
  vec2 uv = v_uv;
  vec4 color0 = texture2D(u_layer0, uv);
  vec4 color1 = texture2D(u_layer1, uv);

  vec3 blended;
  if (u_blendMode == 0) {
    blended = blendAdditive(color0.rgb, color1.rgb);
  } else if (u_blendMode == 1) {
    blended = blendMultiply(color0.rgb, color1.rgb);
  } else if (u_blendMode == 2) {
    blended = blendScreen(color0.rgb, color1.rgb);
  } else if (u_blendMode == 3) {
    blended = blendOverlay(color0.rgb, color1.rgb);
  } else {
    blended = blendSoftLight(color0.rgb, color1.rgb);
  }

  
  vec3 result = mix(color0.rgb, blended, u_opacity1);
  gl_FragColor = vec4(result, 1.0);
}`;const s1=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class i1{constructor(t){y(this,"gl");y(this,"canvas");y(this,"programs",new Map);y(this,"activeMode","julia");y(this,"animationId",null);y(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:s1.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"rdFBOs",[]);y(this,"rdTextures",[]);y(this,"rdPingPong",0);y(this,"rdSimProgram",null);y(this,"rdInitialized",!1);y(this,"postFBO",null);y(this,"postTexture",null);y(this,"postProgram",null);y(this,"postInitialized",!1);y(this,"bloomFBOs",[]);y(this,"bloomTextures",[]);y(this,"bloomProgram",null);y(this,"bloomInitialized",!1);y(this,"feedbackFBO",null);y(this,"feedbackTexture",null);y(this,"feedbackInitialized",!1);y(this,"layerFBOs",[]);y(this,"layerTextures",[]);y(this,"compositeProgram",null);y(this,"layerInitialized",!1);y(this,"vertexBuffer",null);y(this,"beforePostProcessCb",null);y(this,"resizeListener",()=>this.resize());this.canvas=t;const e=t.getContext("webgl",{preserveDrawingBuffer:!0});if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener)}getFragmentSource(t){switch(t){case"mandelbrot":return Wg;case"julia":return Hg;case"domain-warp":return Xg;case"voronoi":return Zg;case"flow-field":return Yg;case"kaleidoscope":return Kg;case"reaction-diffusion":return Qg}}getProgram(t){const e=this.programs.get(t);if(e)return e;const n=this.getFragmentSource(t),i=this.createProgram(vs,n);return this.programs.set(t,i),i}createShader(t,e){const n=this.gl,i=n.createShader(t);if(n.shaderSource(i,e),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS)){const o=n.getShaderInfoLog(i);throw n.deleteShader(i),new Error(`Shader compile error: ${o}`)}return i}createProgram(t,e){const n=this.gl,i=this.createShader(n.VERTEX_SHADER,t),o=this.createShader(n.FRAGMENT_SHADER,e),r=n.createProgram();if(n.attachShader(r,i),n.attachShader(r,o),n.linkProgram(r),n.deleteShader(i),n.deleteShader(o),!n.getProgramParameter(r,n.LINK_STATUS)){const l=n.getProgramInfoLog(r);throw n.deleteProgram(r),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=n.getUniformLocation(r,l);return{program:r,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,n=this.canvas.clientHeight*t;e===0||n===0||(this.canvas.width=e,this.canvas.height=n,this.gl.viewport(0,0,e,n),this.rdInitialized&&(this.cleanupReactionDiffusion(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessing(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloom(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositing(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode=t,t!=="reaction-diffusion"&&this.rdInitialized&&this.cleanupReactionDiffusion())}getMode(){return this.activeMode}getGL(){return this.gl}getCanvas(){return this.canvas}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let i=0;i<2;i++){const o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Uint8Array(e*n*4);for(let l=0;l<e*n;l++)r[l*4+0]=255,r[l*4+1]=0,r[l*4+2]=0,r[l*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,r);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o,0);const c=t.checkFramebufferStatus(t.FRAMEBUFFER);c!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] RD framebuffer ${i} incomplete: ${c}`),this.rdTextures.push(o),this.rdFBOs.push(a)}this.rdSimProgram=this.createProgram(vs,Jg),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const o=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,o),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0);const r=t.checkFramebufferStatus(t.FRAMEBUFFER);r!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Post-process framebuffer incomplete: ${r}`),this.postTexture=i,this.postFBO=o;const a=this.createShader(t.VERTEX_SHADER,vs),c=this.createShader(t.FRAGMENT_SHADER,t1),l=t.createProgram();if(t.attachShader(l,a),t.attachShader(l,c),t.linkProgram(l),t.deleteShader(a),t.deleteShader(c),!t.getProgramParameter(l,t.LINK_STATUS)){const p=t.getProgramInfoLog(l);throw t.deleteProgram(l),new Error(`Post-process program link error: ${p}`)}const h={},u=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount","u_symmetryMode","u_symmetryAmount"];for(const p of u)h[p]=t.getUniformLocation(l,p);this.postProgram={program:l,uniforms:h},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postProgram=null,this.postInitialized=!1}renderPostProcess(){var i,o,r,a,c;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.postProgram.uniforms;t.uniform1i(n.u_scene,0),t.uniform1i(n.u_bloom,1),t.uniform1i(n.u_feedback,2),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_time,this.params.time),t.uniform1f(n.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(n.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(n.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(n.u_audioBass,this.params.audioBass??0),t.uniform1f(n.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(n.u_trailAmount,this.params.trailAmount??0),t.uniform1f(n.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(n.u_flashColor,((i=this.params.flashColor)==null?void 0:i[0])??1,((o=this.params.flashColor)==null?void 0:o[1])??1,((r=this.params.flashColor)==null?void 0:r[2])??1),t.uniform1f(n.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(n.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(n.u_rippleAmount,this.params.rippleAmount??0),t.uniform1i(n.u_symmetryMode,this.params.symmetryMode??0),t.uniform1f(n.u_symmetryAmount,this.params.symmetryAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount),t.symmetryMode!==void 0&&(this.params.symmetryMode=t.symmetryMode),t.symmetryAmount!==void 0&&(this.params.symmetryAmount=t.symmetryAmount)}initBloom(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(e/l)),u=Math.max(1,Math.floor(n/l)),p=t.createTexture();t.bindTexture(t.TEXTURE_2D,p),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,h,u,0,t.RGBA,t.UNSIGNED_BYTE,null);const d=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,d),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,p,0);const m=t.checkFramebufferStatus(t.FRAMEBUFFER);m!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Bloom framebuffer ${c} incomplete: ${m}`),this.bloomTextures.push(p),this.bloomFBOs.push(d)}const i=this.createShader(t.VERTEX_SHADER,vs),o=this.createShader(t.FRAGMENT_SHADER,e1),r=t.createProgram();if(t.attachShader(r,i),t.attachShader(r,o),t.linkProgram(r),t.deleteShader(i),t.deleteShader(o),!t.getProgramParameter(r,t.LINK_STATUS)){const c=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(r,c);this.bloomProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null),this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0);const i=this.canvas.width,o=this.canvas.height,r=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(i/l)),u=Math.max(1,Math.floor(o/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,h,u),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(n.u_texelSize,1/h,1/u),t.uniform1f(n.u_offset,r[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.disableVertexAttribArray(e),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const o=new Uint8Array(e*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,o);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0);const a=t.checkFramebufferStatus(t.FRAMEBUFFER);a!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Feedback framebuffer incomplete: ${a}`),this.feedbackTexture=i,this.feedbackFBO=r,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0),t.uniform2f(n.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(n.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let l=0;l<2;l++){const h=t.createTexture();t.bindTexture(t.TEXTURE_2D,h),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const u=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,h,0);const p=t.checkFramebufferStatus(t.FRAMEBUFFER);p!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Layer framebuffer ${l} incomplete: ${p}`),this.layerTextures.push(h),this.layerFBOs.push(u)}const i=this.createShader(t.VERTEX_SHADER,vs),o=this.createShader(t.FRAGMENT_SHADER,n1),r=t.createProgram();if(t.attachShader(r,i),t.attachShader(r,o),t.linkProgram(r),t.deleteShader(i),t.deleteShader(o),!t.getProgramParameter(r,t.LINK_STATUS)){const l=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(r,l);this.compositeProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null),this.layerInitialized=!1}renderModeToFBO(t,e){const n=this.gl;if(n.bindFramebuffer(n.FRAMEBUFFER,e),n.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const i=this.getProgram(t);n.useProgram(i.program),n.bindBuffer(n.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(i);const o=i.uniforms.u_state;o&&n.uniform1i(o,0),n.drawArrays(n.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const n=this.rdSimProgram;e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);for(let r=0;r<4;r++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=n.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const i=this.getProgram("reaction-diffusion");e.useProgram(i.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(i),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const o=i.uniforms.u_state;o&&e.uniform1i(o,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var i,o;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const n=this.compositeProgram.uniforms;t.uniform1i(n.u_layer0,0),t.uniform1i(n.u_layer1,1),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_opacity1,((i=this.params.layerSetup)==null?void 0:i.layer1Opacity)??.5),t.uniform1i(n.u_blendMode,((o=this.params.layerSetup)==null?void 0:o.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,n=t.uniforms,i=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0),e.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(n.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(n.u_zoom,this.params.zoom),e.uniform1i(n.u_maxIterations,this.params.maxIterations),e.uniform1f(n.u_colorShift,this.params.colorShift),e.uniform1f(n.u_colorCycles,this.params.colorCycles),e.uniform1f(n.u_time,this.params.time),n.u_juliaC!==null&&e.uniform2f(n.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const o=this.params.palette;if(o)for(let c=0;c<6;c++){const l=n[`u_palette[${c}]`];l&&e.uniform3f(l,o[c][0],o[c][1],o[c][2])}if(this.params.interiorColor){const c=n.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=n.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const r=n.u_audioBass;r&&e.uniform1f(r,this.params.audioBass??0);const a=n.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:n}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(n,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const n=e.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),this.setCommonUniforms(e);for(let o=0;o<4;o++){const r=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[r]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");t.useProgram(n.program),this.setCommonUniforms(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=n.uniforms.u_state;i&&t.uniform1i(i,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}captureFrame(){return new Promise((t,e)=>{this.canvas.toBlob(n=>{n?t(n):e(new Error("Canvas capture failed"))},"image/png")})}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing(),window.removeEventListener("resize",this.resizeListener)}}const Eo=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],dl={Db:"C#",Eb:"D#",Gb:"F#",Ab:"G#",Bb:"A#"},qe=0,$e=127,pt={KICK:36,SNARE:38,SIDE_STICK:37,CLAP:39,CLOSED_HIHAT:42,OPEN_HIHAT:46,CRASH_1:49,RIDE:51,LOW_TOM:45,MID_TOM:47,HIGH_TOM:50,FLOOR_TOM:41,COWBELL:56};function o1(s){const t=s.charAt(0).toUpperCase()+s.slice(1);if(dl[t])return dl[t];if(Eo.includes(t))return t;throw new Error(`Invalid note name: ${s}`)}function Kh(s){const t=o1(s),e=Eo.indexOf(t);if(e===-1)throw new Error(`Invalid note name: ${s}`);return e}function Ce(s,t){return Kh(s)+(t+1)*12}const yr={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],pentatonicMajor:[0,2,4,7,9],pentatonicMinor:[0,3,5,7,10],blues:[0,3,5,6,7,10]};function Ia(s,t,e){const n=yr[t]??yr.major,i=Ce(s,e);return n.map(o=>i+o)}const r1={major:[0,4,7],minor:[0,3,7],diminished:[0,3,6],augmented:[0,4,8],major7:[0,4,7,11],minor7:[0,3,7,10],dominant7:[0,4,7,10],sus2:[0,2,7],sus4:[0,5,7]};function rn(s,t,e){const n=Ce(s,e);return r1[t].map(o=>n+o)}const a1=["major","minor","minor","major","major","minor","diminished"],l1=["minor","diminished","major","minor","minor","major","major"],c1={I:0,II:1,III:2,IV:3,V:4,VI:5,VII:6,i:0,ii:1,iii:2,iv:3,v:4,vi:5,vii:6};function fs(s,t){const e=c1[s];if(e===void 0)throw new Error(`Invalid Roman numeral: ${s}`);const n=t.mode==="major"?"major":"minor",i=yr[n],o=(Kh(t.root)+i[e])%12,r=Eo[o],a=s===s.toUpperCase();let c;return a?c="major":c=(t.mode==="major"?a1[e]:l1[e])==="diminished"?"diminished":"minor",{root:r,quality:c}}function Aa(s,t){return typeof s=="string"?fs(s,t):s}function Qh(s,t){const e=Aa(t.chord,s),n=t.octave??4,i=rn(e.root,e.quality,n);let o;switch(t.voicingType){case"close":o=[...i];break;case"open":o=i.map((r,a)=>a%2===1?r+12:r);break;case"drop-2":{if(o=[...i],o.length>=2){const r=o.length-2;o[r]=o[r]-12}o.sort((r,a)=>r-a);break}case"drop-3":{if(o=[...i],o.length>=3){const r=o.length-3;o[r]=o[r]-12}o.sort((r,a)=>r-a);break}case"spread":{o=[i[0]-12];for(let r=1;r<i.length;r++){const a=Math.floor((r-1)/2)*12;o.push(i[r]+a)}o.sort((r,a)=>r-a);break}case"shell":{o=[i[0]],i.length>=2&&o.push(i[1]),i.length>=4&&o.push(i[3]);break}default:o=[...i]}return t.previousPitches&&t.previousPitches.length>0&&(o=h1(o,t.previousPitches)),o.map(r=>Math.max(qe,Math.min($e,r)))}function h1(s,t){if(t.length===0)return s;const e=[],n=new Set;for(const i of s){const o=i%12;let r=i,a=1/0;for(const h of t){if(n.has(h))continue;const u=Math.floor(h/12);for(let p=u-1;p<=u+1;p++){const d=p*12+o,m=Math.abs(d-h);m<a&&(a=m,r=d)}}let c=t[0],l=1/0;for(const h of t){if(n.has(h))continue;const u=Math.abs(r-h);u<l&&(l=u,c=h)}n.add(c),e.push(r)}return e.sort((i,o)=>i-o)}function u1(s,t,e){const i={jazz:{instruments:["piano","bass","drums","brass"],tempo:120,key:{root:"Bb",mode:"major"},theme:"warm-jazz",visualizationMode:"domain-warp",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.3,energy:.5},{type:"chorus",startFraction:.3,endFraction:.5,energy:.7},{type:"solo",startFraction:.5,endFraction:.7,energy:.8},{type:"chorus",startFraction:.7,endFraction:.9,energy:.7},{type:"outro",startFraction:.9,endFraction:1,energy:.3}]},electronic:{instruments:["synth","pad","drums","bass","lead","subbass"],tempo:128,key:{root:"A",mode:"minor"},theme:"neon-electric",visualizationMode:"reaction-diffusion",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.2},{type:"buildup",startFraction:.1,endFraction:.25,energy:.6},{type:"drop",startFraction:.25,endFraction:.45,energy:.95},{type:"breakdown",startFraction:.45,endFraction:.55,energy:.3},{type:"buildup",startFraction:.55,endFraction:.7,energy:.7},{type:"drop",startFraction:.7,endFraction:.9,energy:1},{type:"outro",startFraction:.9,endFraction:1,energy:.2}]},ambient:{instruments:["pad","bells","strings","harp","flute"],tempo:72,key:{root:"D",mode:"major"},theme:"earth-ambient",visualizationMode:"flow-field",sections:[{type:"intro",startFraction:0,endFraction:.15,energy:.15},{type:"verse",startFraction:.15,endFraction:.4,energy:.35},{type:"chorus",startFraction:.4,endFraction:.6,energy:.5},{type:"bridge",startFraction:.6,endFraction:.8,energy:.4},{type:"outro",startFraction:.8,endFraction:1,energy:.15}]},rock:{instruments:["guitar","bass","drums","organ"],tempo:140,key:{root:"E",mode:"minor"},theme:"fire-forge",visualizationMode:"kaleidoscope",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.5},{type:"verse",startFraction:.1,endFraction:.3,energy:.6},{type:"chorus",startFraction:.3,endFraction:.45,energy:.85},{type:"verse",startFraction:.45,endFraction:.6,energy:.6},{type:"chorus",startFraction:.6,endFraction:.75,energy:.9},{type:"solo",startFraction:.75,endFraction:.85,energy:.95},{type:"chorus",startFraction:.85,endFraction:.95,energy:.9},{type:"outro",startFraction:.95,endFraction:1,energy:.4}]},classical:{instruments:["piano","strings","woodwind","harp","cello","flute"],tempo:100,key:{root:"C",mode:"major"},theme:"cosmic",visualizationMode:"julia",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.3,energy:.5},{type:"bridge",startFraction:.3,endFraction:.45,energy:.65},{type:"chorus",startFraction:.45,endFraction:.65,energy:.8},{type:"verse",startFraction:.65,endFraction:.8,energy:.5},{type:"chorus",startFraction:.8,endFraction:.93,energy:.85},{type:"outro",startFraction:.93,endFraction:1,energy:.25}]},"hip-hop":{instruments:["synth","bass","drums","pad"],tempo:90,key:{root:"G",mode:"minor"},theme:"hip-hop-gold",visualizationMode:"voronoi",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.35,energy:.6},{type:"chorus",startFraction:.35,endFraction:.5,energy:.8},{type:"verse",startFraction:.5,endFraction:.7,energy:.6},{type:"chorus",startFraction:.7,endFraction:.85,energy:.85},{type:"bridge",startFraction:.85,endFraction:.93,energy:.5},{type:"outro",startFraction:.93,endFraction:1,energy:.25}]},world:{instruments:["sitar","kalimba","drums","pad"],tempo:105,key:{root:"D",mode:"minor"},theme:"world-spice",visualizationMode:"domain-warp",sections:[{type:"intro",startFraction:0,endFraction:.12,energy:.2},{type:"verse",startFraction:.12,endFraction:.35,energy:.5},{type:"chorus",startFraction:.35,endFraction:.55,energy:.7},{type:"bridge",startFraction:.55,endFraction:.7,energy:.55},{type:"chorus",startFraction:.7,endFraction:.88,energy:.75},{type:"outro",startFraction:.88,endFraction:1,energy:.2}]}}[s.toLowerCase()]??{instruments:["piano","strings","bass","drums"],tempo:120,key:{root:"C",mode:"major"},theme:"cosmic",visualizationMode:"julia",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.35,energy:.5},{type:"chorus",startFraction:.35,endFraction:.55,energy:.8},{type:"verse",startFraction:.55,endFraction:.7,energy:.5},{type:"chorus",startFraction:.7,endFraction:.9,energy:.85},{type:"outro",startFraction:.9,endFraction:1,energy:.25}]};let o=i.tempo;const r=e.toLowerCase();r.includes("energetic")||r.includes("fast")||r.includes("upbeat")?o=Math.min(300,Math.round(o*1.15)):(r.includes("slow")||r.includes("calm")||r.includes("relaxed"))&&(o=Math.max(40,Math.round(o*.85)));const a=i.sections.map(l=>({type:l.type,startBeat:Math.round(l.startFraction*t)+1,endBeat:Math.round(l.endFraction*t)+1,energy:l.energy})),c=`${s} composition in ${e} mood, ${t} beats at ~${o} BPM`;return{instruments:i.instruments,sections:a,tempo:o,key:i.key,theme:i.theme,visualizationMode:i.visualizationMode,description:c}}function Jh(s,t,e){const n=e.octave??4,i=e.density??.5,o=[];switch(e.type){case"pad-sustain":d1(o,s,t,e.startBeat,e.beats,n,i);break;case"drone":p1(o,s,e.startBeat,e.beats,n,i);break;case"shimmer":f1(o,s,t,e.startBeat,e.beats,n,i);break;case"evolving-chord":m1(o,s,t,e.startBeat,e.beats,n,i);break;case"granular":g1(o,s,e.startBeat,e.beats,n,i);break}return o}function d1(s,t,e,n,i,o,r){const a=n+i,c=Math.round(40+r*30);for(const l of e){const h=Math.max(n,l.startBeat),u=Math.min(a,l.startBeat+l.duration);if(h>=u)continue;const p=Aa(l.chord,t),d=rn(p.root,p.quality,o),m=u-h;for(const b of d)s.push({pitch:Math.max(qe,Math.min($e,b)),startBeat:h,duration:m,velocity:c})}if(s.length===0){const l=Ce(t.root,o),h=l+7;s.push({pitch:l,startBeat:n,duration:i,velocity:45},{pitch:h,startBeat:n,duration:i,velocity:40})}}function p1(s,t,e,n,i,o){const r=Ce(t.root,i-1),a=Math.round(25+o*20);if(s.push({pitch:Math.max(qe,Math.min($e,r)),startBeat:e,duration:n,velocity:a}),o>.3&&s.push({pitch:Math.max(qe,Math.min($e,r+7)),startBeat:e,duration:n,velocity:Math.round(a*.7)}),o>.5)for(let l=e+4;l<e+n;l+=4){const h=(l-e)/n,u=Math.sin(h*Math.PI*2)*10;s.push({pitch:Math.max(qe,Math.min($e,r+12)),startBeat:l,duration:4,velocity:Math.max(1,Math.min(127,Math.round(a*.6+u)))})}}function f1(s,t,e,n,i,o,r){const a=o+1,c=n+i,l=t.mode==="major"?"major":"minor",h=Ia(t.root,l,a),u=[...h,...h.map(_=>_+12)],p=.25,d=2,m=d-(d-p)*r;let b=Math.round(n*100+o*7+r*31);const g=()=>(b=(b*16807+0)%2147483647,b/2147483647);let f=n;for(;f<c;){const _=Math.floor(g()*u.length),k=u[_],v=.25+g()*.5,w=Math.round(35+g()*40*r);s.push({pitch:Math.max(qe,Math.min($e,k)),startBeat:f,duration:Math.min(v,c-f),velocity:Math.max(1,Math.min(127,w))}),f+=m*(.5+g())}}function m1(s,t,e,n,i,o,r){const a=n+i,c=Math.round(50+r*25),l=4-r*2;let h=[];for(let u=n;u<a;u+=l){const p=Math.min(l,a-u),d=e.find(b=>u>=b.startBeat&&u<b.startBeat+b.duration);let m;if(d){const b=h.length>0?"close":"open";m=Qh(t,{voicingType:b,chord:d.chord,octave:o,previousPitches:h.length>0?h:void 0})}else m=rn(t.root,t.mode==="major"?"major":"minor",o);for(let b=0;b<m.length;b++){const g=(b*3+Math.round(u))%7-3;s.push({pitch:Math.max(qe,Math.min($e,m[b])),startBeat:u,duration:p,velocity:Math.max(1,Math.min(127,c+g))})}h=m}}function g1(s,t,e,n,i,o){const r=e+n,a=t.mode==="major"?"major":"minor",c=[];for(let b=i-1;b<=i+2;b++)c.push(...Ia(t.root,a,b));const l=4+o*12,h=Math.round(l*n),u=.0625,p=.25;let d=Math.round(e*73+i*11+o*53);const m=()=>(d=(d*16807+0)%2147483647,d/2147483647);for(let b=0;b<h;b++){const g=e+m()*n;if(g>=r)continue;const f=Math.floor(m()*c.length),_=c[f],k=u+m()*(p-u),v=Math.round(20+m()*50*o);s.push({pitch:Math.max(qe,Math.min($e,_)),startBeat:Math.round(g*16)/16,duration:Math.min(k,r-g),velocity:Math.max(1,Math.min(127,v))})}s.sort((b,g)=>b.startBeat-g.startBeat)}function To(s){let t=Math.abs(Math.floor(s))||1;return()=>(t=(t*16807+0)%2147483647,(t-1)/2147483646)}function tu(s,t,e,n){const i=[];for(let o=0;o<n;o++){const r=Ia(s,t,e+o);i.push(...r)}return i}function y1(s){switch(s){case"sparse":return[2,1,1.5,4];case"moderate":return[.5,1,.5,1,.25];case"dense":return[.25,.5,.25,.5,.125];case"very-dense":return[.125,.25,.125,.25,.0625]}}function b1(s,t,e){switch(s){case"arch":return Math.sin(t*Math.PI);case"ascending":return t;case"descending":return 1-t;case"wave":return .5+.5*Math.sin(t*Math.PI*2);case"plateau":return t<.25?t*4:t>.75?(1-t)*4:1;case"valley":return t<.25?1-t*4:t>.75?(t-.75)*4:0;case"random":return e()}}function pl(s){const t=(s-1)%4;return t<.01||Math.abs(t-2)<.01}function eu(s,t,e){const{contour:n,startBeat:i,beats:o,rhythmDensity:r="moderate",octave:a=4,scaleMode:c=s.mode==="major"?"major":"minor",phraseLength:l=4,restProbability:h=.1}=t,u=tu(s.root,c,a,2),p=y1(r),d=To(Math.floor(i*1e3+o*7)),m=[];let b=i;const g=i+o;let f=Math.floor(u.length/2);for(;b<g;){const _=p[Math.floor(d()*p.length)],k=Math.min(_,g-b);if(k<=0)break;const v=(b-i)%l;if(d()<h&&v>.5){b+=k;continue}const w=(b-i)/Math.max(o-1,1),T=b1(n,w,d);let x=Math.floor(T*(u.length-1));if(pl(b)&&e&&e.length>0){const I=e.find(A=>b>=A.startBeat);if(I&&I.pitches.length>0){const A=u[x];let P=I.pitches[0],R=127;for(const N of I.pitches)for(let V=-1;V<=1;V++){const z=N+V*12;if(z>=0&&z<=127){const U=Math.abs(z-A);U<R&&(R=U,P=z)}}const D=u.findIndex(N=>N===P);D>=0&&(x=D)}}const C=3;Math.abs(x-f)>C&&(x=f+Math.sign(x-f)*C),x=Math.max(0,Math.min(u.length-1,x));const E=u[x],S=pl(b)?90:70,M=Math.max(40,Math.min(127,S+Math.floor(d()*16-8)));m.push({pitch:E,startBeat:b,duration:k,velocity:M}),f=x,b+=k}return m}function nu(s,t,e){const{style:n,startBeat:i,beats:o,octave:r=2}=e,a=i+o,c=[],l=To(Math.floor(i*997+o*13));function h(u){let p;for(const d of t)if(d.startBeat<=u&&d.startBeat+d.duration>u){p=d;break}return p?Aa(p.chord,s):{root:s.root,quality:s.mode==="major"?"major":"minor"}}switch(n){case"walking":{const u=s.mode==="major"?"major":"minor",p=tu(s.root,u,r,2);let d=i,m=Ce(s.root,r);for(;d<a;){const b=h(d),g=Ce(b.root,r),f=rn(b.root,b.quality,r),_=t.some(v=>Math.abs(v.startBeat-d)<.01);let k;if(_)k=g;else if(a-d<=1){const w=h(d+1),T=Ce(w.root,r);k=T>m?T-1:T+1}else{const w=[...new Set([...f,...p])].filter(T=>Math.abs(T-m)<=5&&T!==m);w.length>0?k=w[Math.floor(l()*w.length)]:k=g}k=Math.max(qe,Math.min($e,k)),c.push({pitch:k,startBeat:d,duration:1,velocity:_?90:75+Math.floor(l()*10)}),m=k,d+=1}break}case"root-fifth":{let u=i;for(;u<a;){const p=h(u),d=Ce(p.root,r),m=rn(p.root,p.quality,r),b=m.length>=3?m[2]:d+7,g=(u-1)%4;g<.01?c.push({pitch:d,startBeat:u,duration:2,velocity:90}):Math.abs(g-2)<.01&&c.push({pitch:b,startBeat:u,duration:2,velocity:80}),u+=1}break}case"arpeggio":{let u=i;for(;u<a;){const p=h(u),d=rn(p.root,p.quality,r),m=Math.floor((u-i)*2%d.length),b=d[m];c.push({pitch:b,startBeat:u,duration:.5,velocity:75+Math.floor(l()*15)}),u+=.5}break}case"pedal":{let u=i;for(;u<a;){const p=h(u),d=Ce(p.root,r),m=Math.min(4,a-u);c.push({pitch:d,startBeat:u,duration:m,velocity:80}),u+=m}break}case"octave":{let u=i,p=!0;for(;u<a;){const d=h(u),m=Ce(d.root,p?r:r+1);c.push({pitch:m,startBeat:u,duration:1,velocity:p?90:75}),p=!p,u+=1}break}}return c}function fl(s,t,e){const n=[],i=pt.KICK,o=pt.SNARE,r=pt.CLOSED_HIHAT,a=pt.OPEN_HIHAT,c=pt.RIDE,l=pt.CLAP,h=pt.SIDE_STICK;switch(s){case"rock":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:i,beatOffset:2,velocity:95}),n.push({drum:o,beatOffset:1,velocity:100}),n.push({drum:o,beatOffset:3,velocity:100});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:70+(u%2===0?10:0)});t>.6&&n.push({drum:i,beatOffset:2.5,velocity:80});break}case"jazz":{n.push({drum:c,beatOffset:0,velocity:80}),n.push({drum:c,beatOffset:1,velocity:70}),n.push({drum:c,beatOffset:2,velocity:80}),n.push({drum:c,beatOffset:3,velocity:70}),n.push({drum:c,beatOffset:.67,velocity:55}),n.push({drum:c,beatOffset:2.67,velocity:55}),n.push({drum:i,beatOffset:0,velocity:65}),e()>.3&&n.push({drum:h,beatOffset:2,velocity:55}),t>.5&&(n.push({drum:i,beatOffset:2.5,velocity:55}),n.push({drum:h,beatOffset:3.5,velocity:50}));break}case"funk":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:i,beatOffset:1.5,velocity:90}),n.push({drum:i,beatOffset:2.75,velocity:85}),n.push({drum:o,beatOffset:1,velocity:100}),n.push({drum:o,beatOffset:3,velocity:100}),n.push({drum:o,beatOffset:.75,velocity:35}),n.push({drum:o,beatOffset:1.75,velocity:35}),n.push({drum:o,beatOffset:2.5,velocity:40});for(let u=0;u<16;u++){const p=u%4===0?80:u%2===0?65:50;n.push({drum:r,beatOffset:u*.25,velocity:p})}t>.5&&n.push({drum:a,beatOffset:1.75,velocity:70});break}case"latin":{n.push({drum:h,beatOffset:0,velocity:90}),n.push({drum:h,beatOffset:1.5,velocity:85}),n.push({drum:h,beatOffset:2.25,velocity:80}),n.push({drum:pt.COWBELL,beatOffset:.5,velocity:70}),n.push({drum:pt.COWBELL,beatOffset:1,velocity:70}),n.push({drum:pt.COWBELL,beatOffset:2.5,velocity:70}),n.push({drum:pt.COWBELL,beatOffset:3,velocity:70}),n.push({drum:i,beatOffset:0,velocity:85}),n.push({drum:i,beatOffset:2,velocity:80});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:55+Math.floor(e()*15)});break}case"electronic":{for(let u=0;u<4;u++)n.push({drum:i,beatOffset:u,velocity:110});n.push({drum:l,beatOffset:1,velocity:95}),n.push({drum:l,beatOffset:3,velocity:95});for(let u=0;u<4;u++)n.push({drum:r,beatOffset:u+.5,velocity:80});if(n.push({drum:a,beatOffset:1.5,velocity:75}),n.push({drum:a,beatOffset:3.5,velocity:75}),t>.7)for(let u=0;u<16;u++)u%2!==0&&n.push({drum:r,beatOffset:u*.25,velocity:40});break}case"hip-hop":{n.push({drum:i,beatOffset:0,velocity:110}),n.push({drum:i,beatOffset:1.75,velocity:95}),n.push({drum:o,beatOffset:2,velocity:105});for(let u=0;u<8;u++){const p=u===0||u===4?85:55+Math.floor(e()*20);n.push({drum:r,beatOffset:u*.5,velocity:p})}t>.4&&n.push({drum:a,beatOffset:2.5,velocity:70}),t>.6&&n.push({drum:i,beatOffset:3.25,velocity:80});break}case"reggae":{n.push({drum:i,beatOffset:2,velocity:95}),n.push({drum:h,beatOffset:1,velocity:80}),n.push({drum:h,beatOffset:3,velocity:80}),n.push({drum:r,beatOffset:.5,velocity:75}),n.push({drum:r,beatOffset:1.5,velocity:75}),n.push({drum:r,beatOffset:2.5,velocity:75}),n.push({drum:r,beatOffset:3.5,velocity:75}),t>.5&&n.push({drum:i,beatOffset:0,velocity:70});break}case"bossa-nova":{n.push({drum:i,beatOffset:0,velocity:75}),n.push({drum:i,beatOffset:1.5,velocity:70}),n.push({drum:i,beatOffset:2,velocity:75}),n.push({drum:h,beatOffset:1,velocity:65}),n.push({drum:h,beatOffset:3,velocity:65});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:45+Math.floor(e()*10)});break}case"halftime":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:o,beatOffset:2,velocity:100});for(let u=0;u<4;u++)n.push({drum:r,beatOffset:u,velocity:70});t>.5&&(n.push({drum:i,beatOffset:3,velocity:75}),n.push({drum:a,beatOffset:2.5,velocity:65}));break}}return n}function su(s){const{genre:t,startBeat:e,beats:n,energy:i=.5,swing:o=0,fillFrequency:r=0}=s,a=e+n,c=[],l=To(Math.floor(e*499+n*17)),h=4;let u=e,p=0;for(;u<a;){const d=a-u,m=Math.min(h,d);if(r>0&&p>0&&(p%4===3||p%8===7)&&l()<r&&m>=2){const g=u+m-2,f=fl(t,i,l);for(const k of f){const v=u+k.beatOffset;if(v>=u&&v<g&&v<a){let w=v;if(o>0){const T=k.beatOffset%1;Math.abs(T-.5)<.01&&(w+=o/100*.16)}c.push({pitch:k.drum,startBeat:w,duration:.125,velocity:Math.max(1,Math.min(127,k.velocity))})}}const _=v1({type:"snare-roll",startBeat:g,beats:2,intensity:i});c.push(..._)}else{const g=fl(t,i,l);for(const f of g){const _=u+f.beatOffset;if(_>=u&&_<u+m&&_<a){let k=_;if(o>0){const v=f.beatOffset%1;Math.abs(v-.5)<.01&&(k+=o/100*.16)}c.push({pitch:f.drum,startBeat:k,duration:.125,velocity:Math.max(1,Math.min(127,f.velocity))})}}}u+=h,p++}return c}function v1(s){const{type:t,startBeat:e,beats:n,intensity:i=.7}=s,o=e+n,r=[],a=To(Math.floor(e*773));switch(t){case"crash":{r.push({pitch:pt.CRASH_1,startBeat:e,duration:n,velocity:Math.round(90+i*37)}),r.push({pitch:pt.KICK,startBeat:e,duration:.25,velocity:Math.round(95+i*32)});break}case"snare-roll":{const c=i>.7?.0625:i>.4?.125:.25;let l=e;for(;l<o;){const h=(l-e)/n,u=c*(1-h*.5),p=Math.round(60+h*i*60);r.push({pitch:pt.SNARE,startBeat:l,duration:Math.min(u,o-l),velocity:Math.min(127,p)}),l+=Math.max(u,.0625)}break}case"tom-cascade":{const c=[pt.HIGH_TOM,pt.MID_TOM,pt.LOW_TOM,pt.FLOOR_TOM],l=n/(c.length*(1+i));let h=e,u=0;for(;h<o;){const p=c[u%c.length],d=Math.round(80+i*40+a()*10);r.push({pitch:p,startBeat:h,duration:Math.min(l,o-h),velocity:Math.min(127,d)}),h+=l,u++}break}case"buildup":{let c=e,l=.5;for(;c<o;){const h=(c-e)/n;h>.75?l=.0625:h>.5?l=.125:h>.25&&(l=.25);const u=Math.round(50+h*i*70),p=Math.floor((c-e)/l)%2===0?pt.SNARE:pt.KICK;r.push({pitch:p,startBeat:c,duration:Math.min(l,o-c),velocity:Math.min(127,u)}),c+=l}break}case"breakdown":{let c=e;r.push({pitch:pt.CRASH_1,startBeat:c,duration:.25,velocity:Math.round(100*i)}),r.push({pitch:pt.KICK,startBeat:c,duration:.25,velocity:Math.round(100*i)}),c+=1;let l=1;for(;c<o;){const h=(c-e)/n,u=Math.round((1-h)*i*80);if(u<20)break;a()<1-h&&r.push({pitch:a()>.5?pt.SNARE:pt.KICK,startBeat:c,duration:.25,velocity:u}),l*=1.3,c+=l}break}}return r}const _1={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},x1={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const s=[],t=[];for(let e=0;e<8;e++){const n=e*45*Math.PI/180,i=(e*45-20)*Math.PI/180,o=(e*45+20)*Math.PI/180,r=100+88*Math.cos(n),a=100+88*Math.sin(n),c=100+55*Math.cos(i),l=100+55*Math.sin(i),h=100+55*Math.cos(o),u=100+55*Math.sin(o);s.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const n=(e*45+22.5)*Math.PI/180,i=(e*45+22.5-15)*Math.PI/180,o=(e*45+22.5+15)*Math.PI/180,r=100+53*Math.cos(n),a=100+53*Math.sin(n),c=100+20*Math.cos(i),l=100+20*Math.sin(i),h=100+20*Math.cos(o),u=100+20*Math.sin(o);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}return[...s,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},w1={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="92"/>
  <circle cx="100" cy="100" r="85"/>
  <polygon points="100,18 178,150 22,150"/>
  <polygon points="100,182 22,50 178,50"/>
  <polygon points="100,30 168,142 32,142"/>
  <polygon points="100,170 32,58 168,58"/>
  <polygon points="100,42 158,134 42,134"/>
  <polygon points="100,158 42,66 158,66"/>
  <polygon points="100,54 148,126 52,126"/>
  <polygon points="100,146 52,74 148,74"/>
  <polygon points="100,66 138,118 62,118"/>
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`},k1={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const o=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;o.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;o.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const r=o.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<o.length;c++)for(let l=c+1;l<o.length;l++)a.push(`<line x1="${o[c][0].toFixed(1)}" y1="${o[c][1].toFixed(1)}" x2="${o[l][0].toFixed(1)}" y2="${o[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${r}
</svg>`})()},C1={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="30"/>'];for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+30*Math.cos(o)).toFixed(1)}" cy="${(100+30*Math.sin(o)).toFixed(1)}" r="30"/>`)}for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+60*Math.cos(o)).toFixed(1)}" cy="${(100+60*Math.sin(o)).toFixed(1)}" r="30"/>`);const r=(i*60+30)*Math.PI/180,a=30*Math.sqrt(3);n.push(`<circle cx="${(100+a*Math.cos(r)).toFixed(1)}" cy="${(100+a*Math.sin(r)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${n.join(`
  `)}
</svg>`})()},E1={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="35"/>'];for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+35*Math.cos(o)).toFixed(1)}" cy="${(100+35*Math.sin(o)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${n.join(`
  `)}
</svg>`})()},T1={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},S1={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const s=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,h=60+25*Math.cos(3*l),u=100+h*Math.cos(2*l),p=100+h*Math.sin(2*l);s.push(`${u.toFixed(1)},${p.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${s.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},M1={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <line x1="100" y1="100" x2="100" y2="40"/>
  <line x1="100" y1="70" x2="70" y2="30"/>
  <line x1="100" y1="70" x2="130" y2="30"/>
  <line x1="100" y1="55" x2="60" y2="20"/>
  <line x1="100" y1="55" x2="140" y2="20"/>
  <line x1="70" y1="30" x2="50" y2="15"/>
  <line x1="70" y1="30" x2="75" y2="12"/>
  <line x1="130" y1="30" x2="150" y2="15"/>
  <line x1="130" y1="30" x2="125" y2="12"/>
  <line x1="100" y1="100" x2="100" y2="160"/>
  <line x1="100" y1="130" x2="70" y2="170"/>
  <line x1="100" y1="130" x2="130" y2="170"/>
  <line x1="100" y1="145" x2="60" y2="180"/>
  <line x1="100" y1="145" x2="140" y2="180"/>
  <line x1="70" y1="170" x2="50" y2="185"/>
  <line x1="70" y1="170" x2="75" y2="188"/>
  <line x1="130" y1="170" x2="150" y2="185"/>
  <line x1="130" y1="170" x2="125" y2="188"/>
  <circle cx="100" cy="100" r="85" stroke-width="0.8" stroke-dasharray="4,4"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},I1={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],n=(1+Math.sqrt(5))/2,i=300;for(let o=0;o<=i;o++){const r=o/i*4*Math.PI,a=3*Math.pow(n,r/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(r),l=105+a*Math.sin(r);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},A1={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let n=0;n<6;n++){const i=(n*60-90)*Math.PI/180,o=100+80*Math.cos(i),r=100+80*Math.sin(i);e.push(`<line x1="100" y1="100" x2="${o.toFixed(1)}" y2="${r.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(i),l=100+80*a*Math.sin(i),h=22*(1-a+.2);for(const u of[-1,1]){const p=i+u*(Math.PI/3),d=c+h*Math.cos(p),m=l+h*Math.sin(p);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${d.toFixed(1)}" y2="${m.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},N1={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const s=[];for(let t=-3;t<=3;t++){const e=[],n=100+t*18;for(let i=10;i<=190;i+=2){const o=n+8*Math.sin((i-10)*Math.PI/30);e.push(`${i},${o.toFixed(1)}`)}s.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},P1={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},R1={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const s=[];for(let t=1;t<=10;t++){const e=t*9;s.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${s.join(`
  `)}
</svg>`})()},B1={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const s=[];for(let t=0;t<4;t++){const e=[],n=t*Math.PI/2;for(let i=0;i<=100;i++){const o=i/100*3*Math.PI,r=5+25*(o/Math.PI);if(r>88)break;const a=100+r*Math.cos(o+n),c=100+r*Math.sin(o+n);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}s.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},D1={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const s=[],n=20*Math.sqrt(3);for(let i=-3;i<=3;i++)for(let o=-3;o<=3;o++){const r=100+o*30,a=100+i*n+(o%2!==0?n/2:0);if(Math.hypot(r-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const h=(l*60+30)*Math.PI/180;c.push(`${(r+20*Math.cos(h)).toFixed(1)},${(a+20*Math.sin(h)).toFixed(1)}`)}s.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},F1={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const s=[];for(let n=10;n<=190;n+=8)s.push(`<line x1="${n}" y1="10" x2="${n}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let n=-15;n<=15;n++){const i=n*8,o=100+i*t- -90*e,r=100+i*e+-90*t,a=100+i*t-90*e,c=100+i*e+90*t;s.push(`<line x1="${o.toFixed(1)}" y1="${r.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},O1={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  <path d="M45,55 L80,30 L120,35 L145,60 L140,95 L155,130 L135,160 L100,170 L65,155 L40,125 L50,90 Z"/>
  <path d="M80,30 L100,65 L120,35"/>
  <path d="M100,65 L140,95 L145,60 L120,35"/>
  <path d="M100,65 L80,30 L45,55 L50,90"/>
  <path d="M100,65 L50,90 L40,125 L65,155 L100,130"/>
  <path d="M100,65 L100,130 L140,95"/>
  <path d="M100,130 L135,160 L155,130 L140,95"/>
  <path d="M100,130 L65,155 L100,170 L135,160"/>
  <circle cx="65" cy="48" r="2" fill="currentColor"/>
  <circle cx="120" cy="45" r="2" fill="currentColor"/>
  <circle cx="145" cy="85" r="2" fill="currentColor"/>
  <circle cx="70" cy="100" r="2" fill="currentColor"/>
  <circle cx="115" cy="98" r="2" fill="currentColor"/>
  <circle cx="85" cy="150" r="2" fill="currentColor"/>
  <circle cx="130" cy="145" r="2" fill="currentColor"/>
  <circle cx="100" cy="100" r="2" fill="currentColor"/>
</svg>`},L1={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const s=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,n=t%3===0?85:t%3===1?65:50,i=100+n*Math.cos(e),o=100+n*Math.sin(e);s.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${o.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},z1={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},V1={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const s=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let n=0;n<6;n++)s.push(`<ellipse cx="100" cy="100" rx="${e[n][0]}" ry="${e[n][1]}" transform="rotate(${t[n]} 100 100)" opacity="${1-n*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},U1={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <line x1="40" y1="50" x2="80" y2="35"/>
  <line x1="80" y1="35" x2="110" y2="55"/>
  <line x1="110" y1="55" x2="150" y2="40"/>
  <line x1="150" y1="40" x2="170" y2="65"/>
  <line x1="110" y1="55" x2="100" y2="90"/>
  <line x1="100" y1="90" x2="65" y2="100"/>
  <line x1="65" y1="100" x2="50" y2="135"/>
  <line x1="100" y1="90" x2="130" y2="110"/>
  <line x1="130" y1="110" x2="160" y2="130"/>
  <line x1="130" y1="110" x2="120" y2="150"/>
  <line x1="120" y1="150" x2="80" y2="165"/>
  <line x1="80" y1="165" x2="50" y2="135"/>
  <circle cx="40" cy="50" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="35" r="2.5" fill="currentColor"/>
  <circle cx="110" cy="55" r="4" fill="currentColor"/>
  <circle cx="150" cy="40" r="2.5" fill="currentColor"/>
  <circle cx="170" cy="65" r="3" fill="currentColor"/>
  <circle cx="100" cy="90" r="3.5" fill="currentColor"/>
  <circle cx="65" cy="100" r="2.5" fill="currentColor"/>
  <circle cx="50" cy="135" r="3" fill="currentColor"/>
  <circle cx="130" cy="110" r="3" fill="currentColor"/>
  <circle cx="160" cy="130" r="2.5" fill="currentColor"/>
  <circle cx="120" cy="150" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="165" r="2.5" fill="currentColor"/>
</svg>`},q1={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const s=[];for(let e=0;e<64;e++){const n=e/64*2*Math.PI-Math.PI/2,i=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),o=45-i/2,r=45+i/2,a=100+o*Math.cos(n),c=100+o*Math.sin(n),l=100+r*Math.cos(n),h=100+r*Math.sin(n);s.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},$1={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const s=[];for(let t=1;t<=12;t++){const e=15+t*6;s.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},j1={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const s=[];for(let e=0;e<12;e++){const n=e/12*2*Math.PI-Math.PI/2,i=1/12*Math.PI*.6,o=40,r=82,a=100+o*Math.cos(n-i),c=100+o*Math.sin(n-i),l=100+o*Math.cos(n+i),h=100+o*Math.sin(n+i),u=100+r*Math.cos(n),p=100+r*Math.sin(n),d=(o+r)/2,m=100+d*Math.cos(n-i*.5),b=100+d*Math.sin(n-i*.5),g=100+d*Math.cos(n+i*.5),f=100+d*Math.sin(n+i*.5);s.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${m.toFixed(1)},${b.toFixed(1)} ${u.toFixed(1)},${p.toFixed(1)} Q${g.toFixed(1)},${f.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},G1={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const s=[];for(let n=0;n<48;n++){const i=n/48*2*Math.PI-Math.PI/2,o=15+40*Math.abs(Math.sin(n*.7)*Math.cos(n*.3)+.3*Math.sin(n*1.5)),r=30+Math.min(o,55),a=100+30*Math.cos(i),c=100+30*Math.sin(i),l=100+r*Math.cos(i),h=100+r*Math.sin(i);s.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},W1={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="88" stroke-width="0.6" opacity="0.3"/>
  <line x1="30" y1="50" x2="80" y2="50"/>
  <line x1="80" y1="50" x2="80" y2="30"/>
  <line x1="80" y1="50" x2="130" y2="50"/>
  <line x1="130" y1="50" x2="130" y2="80"/>
  <line x1="130" y1="80" x2="170" y2="80"/>
  <line x1="50" y1="80" x2="50" y2="120"/>
  <line x1="50" y1="120" x2="90" y2="120"/>
  <line x1="90" y1="120" x2="90" y2="100"/>
  <line x1="90" y1="100" x2="130" y2="100"/>
  <line x1="130" y1="100" x2="130" y2="140"/>
  <line x1="130" y1="140" x2="160" y2="140"/>
  <line x1="40" y1="150" x2="80" y2="150"/>
  <line x1="80" y1="150" x2="80" y2="170"/>
  <line x1="100" y1="140" x2="100" y2="170"/>
  <line x1="60" y1="80" x2="90" y2="80"/>
  <circle cx="80" cy="50" r="3" fill="currentColor"/>
  <circle cx="130" cy="80" r="3" fill="currentColor"/>
  <circle cx="50" cy="120" r="3" fill="currentColor"/>
  <circle cx="90" cy="100" r="3" fill="currentColor"/>
  <circle cx="130" cy="140" r="3" fill="currentColor"/>
  <circle cx="80" cy="150" r="3" fill="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
  <rect x="94" y="94" width="12" height="12" stroke-width="1.5"/>
</svg>`},H1={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const s=[],t=[];for(let i=20;i<=180;i+=2){const o=80+25*Math.sin((i-20)*Math.PI/40);t.push(`${i},${o.toFixed(1)}`)}s.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let i=20;i<=180;i++){const o=(i-20)/40*Math.PI,r=100+20*(Math.sin(o)>=0?1:-1);e.push(`${i},${r}`)}s.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const n=[];for(let i=20;i<=180;i++){const r=120+20*(2*((i-20)%40/40)-1);n.push(`${i},${r.toFixed(1)}`)}return s.push(`<polyline points="${n.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${s.join(`
  `)}
</svg>`})()},X1={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const s=[];for(let t=1;t<=8;t++)s.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${s.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Z1={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const s=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let n=0;n<16;n++){const i=25+n*10,o=e[n],r=160-o;s.push(`<rect x="${i}" y="${r}" width="6" height="${o}" rx="1" opacity="${.5+o/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${s.join(`
  `)}
</svg>`})()},Y1={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},K1={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},Q1={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <ellipse cx="100" cy="95" rx="55" ry="75"/>
  <ellipse cx="100" cy="95" rx="48" ry="68" stroke-dasharray="4,3" opacity="0.5"/>
  <ellipse cx="78" cy="78" rx="14" ry="10"/>
  <ellipse cx="122" cy="78" rx="14" ry="10"/>
  <circle cx="78" cy="78" r="5" fill="currentColor"/>
  <circle cx="122" cy="78" r="5" fill="currentColor"/>
  <line x1="100" y1="88" x2="100" y2="112" stroke-width="2"/>
  <ellipse cx="100" cy="118" rx="8" ry="4" stroke-width="1.5"/>
  <line x1="68" y1="60" x2="55" y2="42"/>
  <line x1="132" y1="60" x2="145" y2="42"/>
  <path d="M75,140 Q100,160 125,140" stroke-width="1"/>
  <line x1="100" y1="20" x2="100" y2="35" stroke-width="2"/>
  <line x1="90" y1="22" x2="90" y2="32"/>
  <line x1="110" y1="22" x2="110" y2="32"/>
</svg>`},J1={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const s=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,n=80,i=18,o=e-i*Math.PI/180/2,r=e+i*Math.PI/180/2,a=100+25*Math.cos(o),c=100+25*Math.sin(o),l=100+25*Math.cos(r),h=100+25*Math.sin(r),u=100+n*Math.cos(e),p=100+n*Math.sin(e),d=100+55*Math.cos(e-.15),m=100+55*Math.sin(e-.15),b=100+55*Math.cos(e+.15),g=100+55*Math.sin(e+.15);s.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${d.toFixed(1)},${m.toFixed(1)} ${u.toFixed(1)},${p.toFixed(1)} Q${b.toFixed(1)},${g.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},ty={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ey={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},ny={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const s=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const n=55+e*22.5,i=55+t*22.5,o=t===2&&e===2?5:3.5;s.push(`<circle cx="${n}" cy="${i}" r="${o}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
</svg>`})()},sy=[_1,x1,w1,k1,C1,E1,T1,S1,M1,I1,A1,N1,P1,R1,B1,D1,F1,O1,L1,z1,V1,U1,q1,$1,j1,G1,W1,H1,X1,Z1,Y1,K1,Q1,J1,ty,ey,ny];new Map(sy.map(s=>[s.id,s]));const br=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad","cello"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass","subbass","wobble"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind","flute"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings","subbass"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth","wobble"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad","flute","cello"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano","cello","subbass"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells","cello","choir"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano","flute"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead","subbass"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass","choir"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings","flute"],suggestedModes:["minor"],tempoRange:[40,80]}],Pn=new Map(br.map(s=>[s.id,s]));function iy(s,t,e){let n=br[0],i=-1;for(const o of br){let r=0;const a=s.filter(u=>o.suggestedInstruments.includes(u)),c=[4,3,2,1];for(let u=0;u<Math.min(a.length,c.length);u++)r+=c[u];s.includes(o.suggestedInstruments[0])&&(r+=2),o.suggestedModes.includes(t)&&(r+=3);const[l,h]=o.tempoRange;if(e>=l&&e<=h){const u=(l+h)/2,p=(h-l)/2,d=Math.abs(e-u);r+=2+(1-d/p)}else{const u=e<l?l-e:e-h;u<30&&(r+=Math.max(0,1-u/30))}r>i&&(i=r,n=o)}return n}function Bo(s,t,e,n){switch(n){case"step":return s;case"linear":return s+(t-s)*e;case"exponential":{const i=Math.max(.001,s),o=Math.max(.001,t);return i*Math.pow(o/i,e)}case"smooth":{const i=e*e*(3-2*e);return s+(t-s)*i}default:return s+(t-s)*e}}function oy(s,t){const{keyframes:e}=s;if(e.length===0)return null;let n=t;if(e.length>=2&&s.loopMode&&s.loopMode!=="none"){const h=e[0].beat,u=e[e.length-1].beat,p=u-h;if(p>0&&t>u){const d=t-h;if(s.loopMode==="loop")n=h+d%p;else if(s.loopMode==="pingpong"){const m=d/p,b=Math.floor(m)%2===1,g=d%p;n=b?u-g:h+g}}}if(n<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(n>=e[e.length-1].beat){const h=e[e.length-1];return{center:[...h.center],zoom:h.zoom}}let i=0,o=e.length-1;for(;i<o-1;){const h=i+o>>1;e[h].beat<=n?i=h:o=h}const r=e[i],a=e[o],c=a.beat-r.beat;if(c<=0)return{center:[...r.center],zoom:r.zoom};const l=(n-r.beat)/c;return{center:[Bo(r.center[0],a.center[0],l,a.curve),Bo(r.center[1],a.center[1],l,a.curve)],zoom:Bo(r.zoom,a.zoom,l,a.curve)}}function ry(s){let t=s|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}const ay=[["piano","organ","bells","marimba","kalimba","harp"],["strings","pad","choir","cello"],["pluck","guitar","sitar","harp"],["lead","synth","flute","woodwind"],["bass","subbass"],["brass","woodwind","flute"],["synth","wobble","pad","lead"]],ly=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],cy=["normal","staccato","legato","accent","tenuto","ghost"];function hy(s){if(s==="drums")return["drums"];const t=new Set;for(const e of ay)if(e.includes(s))for(const n of e)n!==s&&t.add(n);return t.size===0?ly.filter(e=>e!=="drums"&&e!==s):Array.from(t)}function ml(s,t){return s[Math.floor(t()*s.length)]}function Is(s,t,e){return Math.max(t,Math.min(e,s))}function uy(s){return JSON.parse(JSON.stringify(s))}function dy(s,t){const e=t==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],n=new Map;for(let i=0;i<e.length;i++)n.set((s+e[i])%12,i);return n}function py(s,t,e){const n=e==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],i=n.length,o=(s%i+i)%i,r=Math.floor(s/i)-(s<0&&s%i!==0?1:0);return t+n[o]+r*12}function vr(s){const e={Db:"C#",Eb:"D#",Gb:"F#",Ab:"G#",Bb:"A#"}[s]??s,n=Eo.indexOf(e);return n>=0?n:0}function fy(s){return["C","Db","D","Eb","E","F","F#","G","Ab","A","Bb","B"][(s%12+12)%12]}function my(s,t){const e=Math.floor(Math.random()*2147483647),n=ry(e),i=uy(s),o=Math.round(n()*40-20),r=i.metadata.tempo;i.metadata.tempo=Is(r+o,40,240);const a=vr(i.metadata.key.root),c=n()<.5?1:-1,l=3+Math.floor(n()*5),h=((a+c*l)%12+12)%12;i.metadata.key.root,i.metadata.key.root=fy(h);const u=((h-a)%12+12)%12,p=[];for(const f of i.tracks)if(n()<.3){const _=hy(f.instrument);if(_.length>0&&f.instrument!=="drums"){const k=f.instrument,v=ml(_,n);f.instrument=v,p.push({trackName:f.name,from:k,to:v})}}const d=i.metadata.key.mode,m=dy(a,d),b=.8+n()*.4;for(const f of i.tracks){const _=f.instrument==="drums";for(const k of f.notes){if(_||(k.pitch=Is(k.pitch+u,0,127)),!_&&n()<.2){const v=k.pitch%12,w=Math.floor(k.pitch/12),T=m.get(((v-u)%12+12)%12);if(T!==void 0){const x=n()<.5?1:-1,C=n()<.5?1:2,E=T+x*C,S=py(E,h,d),M=w*12+(S%12+12)%12;k.pitch=Is(M,0,127)}}if(n()<.1){const v=n()<.5?.5:2;k.duration=Math.max(.0625,k.duration*v)}k.velocity=Is(Math.round(k.velocity*b),1,127),n()<.15&&(k.articulation=ml(cy,n))}}const g=s.metadata.title||"Untitled";return i.metadata.title=`Remix of ${g}`,i.history.push({timestamp:Date.now(),action:"remix",details:`Remixed from "${g}" (seed: ${e})`}),i}function gy(s,t){const e=[];if(s.metadata.tempo!==t.metadata.tempo){const l=t.metadata.tempo-s.metadata.tempo,h=l>0?"+":"";e.push(`Tempo: ${s.metadata.tempo} -> ${t.metadata.tempo} BPM (${h}${l})`)}s.metadata.key.root!==t.metadata.key.root&&e.push(`Key: ${s.metadata.key.root} ${s.metadata.key.mode} -> ${t.metadata.key.root} ${t.metadata.key.mode}`);const n=s.tracks.flatMap(l=>l.notes.map(h=>h.velocity)),i=t.tracks.flatMap(l=>l.notes.map(h=>h.velocity));if(n.length>0&&i.length>0){const l=n.reduce((u,p)=>u+p,0)/n.length,h=i.reduce((u,p)=>u+p,0)/i.length;if(Math.abs(l-h)>1){const u=Math.round((h/l-1)*100),p=u>=0?"+":"";e.push(`Velocity: ${p}${u}% overall (avg ${Math.round(l)} -> ${Math.round(h)})`)}}for(let l=0;l<s.tracks.length&&l<t.tracks.length;l++){const h=s.tracks[l],u=t.tracks[l];h.instrument!==u.instrument&&e.push(`Track "${u.name}": ${h.instrument} -> ${u.instrument}`)}let o=0,r=0,a=0,c=0;for(let l=0;l<s.tracks.length&&l<t.tracks.length;l++){const h=s.tracks[l].notes,u=t.tracks[l].notes,p=Math.min(h.length,u.length);c+=p;for(let d=0;d<p;d++){const m=vr(s.metadata.key.root),g=((vr(t.metadata.key.root)-m)%12+12)%12,f=Is(h[d].pitch+g,0,127);u[d].pitch!==f&&o++,Math.abs(h[d].duration-u[d].duration)>.001&&r++,h[d].articulation!==u[d].articulation&&a++}}if(o>0){const l=c>0?Math.round(o/c*100):0;e.push(`Pitch variations: ${o} notes shifted (~${l}%)`)}if(r>0){const l=c>0?Math.round(r/c*100):0;e.push(`Duration changes: ${r} notes stretched/compressed (~${l}%)`)}if(a>0){const l=c>0?Math.round(a/c*100):0;e.push(`Articulation changes: ${a} notes re-articulated (~${l}%)`)}return e.length===0&&e.push("No significant changes detected"),e}const yy={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},by={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class vy{constructor(){y(this,"activeTransitions",[])}trigger(t,e){const n=e??by[t];let i=0,o=[0,0,0],r=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":r=1.5;break;case"pull-back":r=.3;break;case"flash-white":o=[1,1,1],i=1;break;case"flash-black":o=[0,0,0],i=1;break;case"bloom-burst":o=[1,1,1],i=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:n,initialFlash:i,flashColor:o,initialZoom:r,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...yy};let e=[0,0,0],n=0,i=[.5,.5],o=0,r=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const h=this.activeTransitions[l];h.elapsed+=t;const u=Math.min(h.elapsed/h.duration,1);if(u>=1){c.push(l);continue}switch(h.type){case"crossfade":a=h.initialLerp*(1-u),a>.02||(a=null);break;case"hard-cut":a=h.initialLerp;break;case"zoom-punch":{const p=Math.exp(-u*6);r*=1+(h.initialZoom-1)*p;break}case"pull-back":{const p=u*u*(3-2*u);r*=h.initialZoom+(1-h.initialZoom)*p;break}case"flash-white":case"flash-black":{const p=Math.exp(-u*4),d=h.initialFlash*p;d>n&&(n=d,e=[...h.flashColor]);break}case"bloom-burst":{const p=Math.exp(-u*3.5),d=h.initialFlash*p;d>n&&(n=d,e=[...h.flashColor]);break}case"ripple":{const p=Math.exp(-u*3);o=Math.max(o,h.initialRipple*p),i=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:n,rippleCenter:i,rippleAmount:o,zoomMultiplier:r,lerpOverride:a}}}const _y={clean:{bloomIntensity:.05,vignetteStrength:.3,chromaticAmount:0,trailAmount:0,anamorphicStreak:0},cinematic:{bloomIntensity:.25,vignetteStrength:.55,chromaticAmount:.003,trailAmount:.2,anamorphicStreak:.15},dreamy:{bloomIntensity:.45,vignetteStrength:.35,chromaticAmount:.001,trailAmount:.6,anamorphicStreak:0},intense:{bloomIntensity:.55,vignetteStrength:.2,chromaticAmount:.006,trailAmount:0,anamorphicStreak:.35},reactive:null},xy={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},gl=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function Bt(s,t,e){return s+(t-s)*e}class wy{constructor(){y(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:gl.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:gl.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"beatPosition",0);y(this,"lerpFactor",.02);y(this,"agentInfluence",null);y(this,"manualTheme",null);y(this,"currentThemeId","cosmic");y(this,"visualizationMode","julia");y(this,"sections",[]);y(this,"currentSection",null);y(this,"sectionModeCallback",null);y(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});y(this,"transitionEngine",new vy);y(this,"energyCurve",[]);y(this,"cameraPath",null);y(this,"currentTension",0);y(this,"audioAnalysis",null);y(this,"beatKick",0);y(this,"audioZoomPulse",1);y(this,"audioColorSpeed",0);y(this,"audioJuliaSpeed",1);y(this,"symmetryMode",0);y(this,"symmetryAmount",0);y(this,"audioReactivityScale",1);y(this,"postOverrides",{})}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=Pn.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(n=>[...n.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return{...this.postParams,symmetryMode:this.symmetryMode,symmetryAmount:this.symmetryAmount}}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}adjustZoom(t){this.targetParams.zoom*=1+t,this.targetParams.zoom=Math.max(.01,Math.min(10,this.targetParams.zoom))}setAudioReactivityScale(t){this.audioReactivityScale=Math.max(0,Math.min(1,t))}getAudioReactivityScale(){return this.audioReactivityScale}setMoodPreset(t){this.postOverrides=_y[t]??{}}setPostProcessOverride(t,e){e===null?delete this.postOverrides[t]:this.postOverrides[t]=e}clearPostProcessOverrides(){this.postOverrides={}}setCustomPalette(t){this.targetParams.palette=t.map(e=>[...e.color])}setSymmetryMode(t,e){this.symmetryMode=t,this.symmetryAmount=e}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let n=0,i=e.length-1;for(;n<i-1;){const l=n+i>>1;e[l].beat<=t?n=l:i=l}const o=e[n],r=e[i],a=r.beat-o.beat;if(a<=0)return o.energy;const c=(t-o.beat)/a;switch(r.curve){case"step":return o.energy;case"linear":return o.energy+(r.energy-o.energy)*c;case"exponential":{const l=Math.max(.001,o.energy),h=Math.max(.001,r.energy);return l*Math.pow(h/l,c)}case"smooth":{const l=c*c*(3-2*c);return o.energy+(r.energy-o.energy)*l}default:return o.energy+(r.energy-o.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((f,_)=>f+_.pitch,0)/e.length-64)/64*1.5,c=e.map(f=>f.pitch),h=-.5+(Math.max(...c)-Math.min(...c))/127*.5,p=.5+new Set(e.map(f=>f.pitch%12)).size*.15,d=e.reduce((f,_)=>f+_.velocity,0)/e.length,m=Math.round(80+d/127*220),g=.45/(1+e.length*.01);this.targetParams.center=[h,a],this.targetParams.zoom=g,this.targetParams.maxIterations=m,this.targetParams.colorCycles=p}const n=t.metadata.key.root,i=xy[n]??0,o=t.metadata.key.mode;if(this.targetParams.colorShift=i+(o==="minor"?.1:0),!this.manualTheme){const r=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=iy(r,o,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(n=>t>=n.startBeat&&t<n.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t;const e=this.audioReactivityScale;this.audioZoomPulse=1+t.bass*.15*e,this.audioJuliaSpeed=1+t.mid*2*e,this.audioColorSpeed=t.high*.02*e,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength*e))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,h,u,p;const e=this.transitionEngine.tick(t),n=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[Bt(this.currentParams.center[0],this.targetParams.center[0],n),Bt(this.currentParams.center[1],this.targetParams.center[1],n)],this.currentParams.zoom=Bt(this.currentParams.zoom,this.targetParams.zoom,n),this.cameraPath){const d=oy(this.cameraPath,this.beatPosition);if(d&&(this.currentParams.center=d.center,this.currentParams.zoom=d.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const m=this.cameraPath.audioModulation;if(m.bassSway>0){const b=this.audioAnalysis.bass*m.bassSway*.1;this.currentParams.center[0]+=b*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=b*Math.cos(this.beatPosition*.1)}if(m.centroidDrift>0){const b=(this.audioAnalysis.spectralCentroid-.5)*m.centroidDrift*.05;this.currentParams.center[0]+=b,this.currentParams.center[1]+=b*.7}m.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,m.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const i=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(Bt(this.currentParams.maxIterations,this.targetParams.maxIterations,n)+i)),this.currentParams.colorShift=Bt(this.currentParams.colorShift,this.targetParams.colorShift,n),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=Bt(this.currentParams.colorCycles,this.targetParams.colorCycles,n),this.currentParams.palette&&this.targetParams.palette)for(let d=0;d<6;d++)for(let m=0;m<3;m++)this.currentParams.palette[d][m]=Bt(this.currentParams.palette[d][m],this.targetParams.palette[d][m],n);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let d=0;d<3;d++)this.currentParams.interiorColor[d]=Bt(this.currentParams.interiorColor[d],this.targetParams.interiorColor[d],n);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let d=0;d<3;d++)this.currentParams.glowColor[d]=Bt(this.currentParams.glowColor[d],this.targetParams.glowColor[d],n);const o=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*o),.7885*Math.cos(this.beatPosition*o*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*o),.3+.2*Math.cos(this.beatPosition*o)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*o*.3),.5*Math.cos(this.beatPosition*o*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*o*.5),Math.cos(this.beatPosition*o*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*o*.2),.06+.005*Math.cos(this.beatPosition*o*.15)];break}if(this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const d=this.getEnergyFromCurve(this.beatPosition),m=this.getEnergyFromCurve(this.beatPosition-2);if(d>=0&&m>=0){const b=d-m;this.currentTension=d*.5+Math.max(0,b)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const r=1+this.currentTension*.3;this.currentParams.juliaC[0]*=r,this.currentParams.juliaC[1]*=r,this.currentParams.audioBass=(((h=this.audioAnalysis)==null?void 0:h.bass)??0)*this.audioReactivityScale,this.currentParams.audioEnergy=(((u=this.audioAnalysis)==null?void 0:u.rms)??0)*this.audioReactivityScale;const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((p=this.currentSection)==null?void 0:p.energyLevel)??.15;if(this.postParams.bloomIntensity=Bt(.15,.6,c),this.postParams.vignetteStrength=Bt(.5,.3,c),this.postParams.chromaticAmount=Bt(0,.006,c),this.postParams.vignetteStrength+=this.currentTension*.1,this.postParams.chromaticAmount+=this.currentTension*.002,this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?Bt(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?Bt(0,.4,(c-.5)*2):0,this.postOverrides.bloomIntensity!==void 0&&(this.postParams.bloomIntensity=this.postOverrides.bloomIntensity),this.postOverrides.vignetteStrength!==void 0&&(this.postParams.vignetteStrength=this.postOverrides.vignetteStrength),this.postOverrides.chromaticAmount!==void 0&&(this.postParams.chromaticAmount=this.postOverrides.chromaticAmount),this.postOverrides.trailAmount!==void 0&&(this.postParams.trailAmount=this.postOverrides.trailAmount),this.postOverrides.anamorphicStreak!==void 0&&(this.postParams.anamorphicStreak=this.postOverrides.anamorphicStreak),this.currentSection){const d=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(d*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*Bt(1,1.3,d)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*Bt(1,1.2,d)))}return this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const n of t.tracks)n.muted||e.push(...n.notes);return e}}const yl=50;class ky{constructor(t="ws://localhost:9900"){y(this,"ws",null);y(this,"composition",null);y(this,"reconnectTimer",null);y(this,"messageQueue",[]);y(this,"stateListeners",[]);y(this,"playbackListeners",[]);y(this,"connectionListeners",[]);y(this,"compositionListListeners",[]);y(this,"agentVisualsListeners",[]);y(this,"themeListeners",[]);y(this,"visualizationModeListeners",[]);y(this,"blueprintListeners",[]);y(this,"cameraPathListeners",[]);y(this,"layerSetupListeners",[]);y(this,"transitionTriggerListeners",[]);y(this,"url");this.url=t,this.connect()}connect(){try{console.log("[state] Connecting to",this.url),this.ws=new WebSocket(this.url),this.ws.onopen=()=>{if(console.log("[state] WebSocket connected"),this.notifyConnection(!0),this.messageQueue.length>0){const t=this.messageQueue.splice(0);console.log(`[state] Flushing ${t.length} queued messages`);for(const e of t)this.ws.send(JSON.stringify(e))}this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);console.log("[state] Received:",e.type),this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=t=>{console.log("[state] WebSocket closed, code:",t.code,"reason:",t.reason),this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=t=>{var e;console.error("[state] WebSocket error:",t),(e=this.ws)==null||e.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}removeStateListener(t){const e=this.stateListeners.indexOf(t);e>=0&&this.stateListeners.splice(e,1)}onPlaybackCommand(t){this.playbackListeners.push(t)}onConnectionChange(t){this.connectionListeners.push(t)}onCompositionList(t){this.compositionListListeners.push(t)}onAgentVisualsUpdate(t){this.agentVisualsListeners.push(t)}onThemeUpdate(t){this.themeListeners.push(t)}onVisualizationModeUpdate(t){this.visualizationModeListeners.push(t)}onBlueprintUpdate(t){this.blueprintListeners.push(t)}onCameraPathUpdate(t){this.cameraPathListeners.push(t)}onLayerSetupUpdate(t){this.layerSetupListeners.push(t)}onTransitionTrigger(t){this.transitionTriggerListeners.push(t)}send(t){var e;return((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN?(this.ws.send(JSON.stringify(t)),!0):(this.messageQueue.length<yl?(this.messageQueue.push(t),console.log(`[state] Queued message (${this.messageQueue.length}/${yl}):`,t.type)):console.warn("[state] Message queue full, dropping:",t.type),!1)}getQueuedCount(){return this.messageQueue.length}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}function bl(s,t){const e=new Map,n=new zt(he,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",n);const i=new zt(Rs,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",i);const o=new pe({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",o);const r=new zt(he,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",r);const a={noise:new fa({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new pi({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new pa({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new zt(da,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new zt(he,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const h=new Qn({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",h);const u=new zt(Rs,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",u);const p=new pe({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});p.set({portamento:.05}),e.set("lead",p);const d=new zt(he,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",d);const m=new zt(he,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",m);const b=new zt(he,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",b);const g=new Qn({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",g);const f=new Qn({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",f);const _=new zt(he,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",_);const k=new zt(he,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});e.set("kalimba",k);const v=new pe({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});e.set("cello",v);const w=new zt(he,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});e.set("flute",w);const T=new zt(Rs,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});e.set("choir",T);const x=new pe({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});e.set("subbass",x);const C=new pe({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});if(e.set("wobble",C),s&&t)for(const[E,S]of e){const M=t.get(E);M&&s.connectInstrument(S,E,M)}else for(const[,E]of e)at(E)?(E.noise.toDestination(),E.membrane.toDestination(),E.metal.toDestination()):E.toDestination();return e}function at(s){return typeof s=="object"&&"noise"in s&&"membrane"in s&&"metal"in s}function _r(s){return s instanceof Qn}const Cy={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2,cello:-.25,flute:.3,choir:0,subbass:0,wobble:.05};class vl{constructor(){y(this,"masterChannel");y(this,"masterCompressor");y(this,"masterReverb");y(this,"masterLimiter");y(this,"masterConvolver",null);y(this,"currentReverbPreset","algorithmic");y(this,"trackChannels",new Map);y(this,"perTrackEffects",new Map);y(this,"trackEffectNodes",new Map);y(this,"sidechainGains",new Map);y(this,"sidechainTargets",new Map);this.masterLimiter=new Sa(-1),this.masterReverb=new Dt({decay:3,wet:.3}),this.masterCompressor=new ke({threshold:-18,ratio:3}),this.masterChannel=new nn({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,n){const i=new nn({volume:0});i.pan.value=Cy[e]??0,this.trackChannels.set(n,i);const o=[],r=new ie({frequency:2e4,type:"lowpass",rolloff:-12});o.push(r);const a={automationFilter:r};switch(e){case"piano":{const l=new ue({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(o.push(l),a.chorus=l,at(t))break;t.connect(l),l.connect(r);break}case"strings":{if(at(t))break;const l=new ue({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),h=new Dt({decay:4,wet:.5});o.push(l,h),a.chorus=l,a.reverb=h,t.connect(l),l.connect(h),h.connect(r);break}case"bass":{const l=new ke({threshold:-12,ratio:4,attack:.003,release:.1}),h=new ie({frequency:300,type:"lowpass",rolloff:-12});if(o.push(l,h),at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"synth":{const l=new Ki({delayTime:"8n",feedback:.3,wet:.2});if(o.push(l),a.delay=l,at(t))break;t.connect(l),l.connect(r);break}case"drums":{const l=new ie({frequency:60,type:"highpass"}),h=new ke({threshold:-15,ratio:3,attack:.001,release:.05});o.push(l,h),at(t)&&(t.noise.connect(l),t.membrane.connect(l),t.metal.connect(l),l.connect(h),h.connect(r));break}case"organ":{const l=new ue({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),h=new wa({frequency:5,depth:.6}).start();if(o.push(l,h),a.chorus=l,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"bells":{const l=new Dt({decay:5,wet:.6});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"pluck":{const l=new ue({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),h=new ke({threshold:-15,ratio:3});if(o.push(l,h),a.chorus=l,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"pad":{const l=new Qi({frequency:.5,octaves:3,baseFrequency:350}),h=new Dt({decay:6,wet:.7});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"lead":{const l=new Yi({distortion:.2,wet:.3}),h=new Bs({frequency:5,depth:.1}),u=new Ki({delayTime:"8n",feedback:.25,wet:.2});if(o.push(l,h,u),a.distortion=l,a.delay=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"brass":{const l=new ke({threshold:-15,ratio:3}),h=new Dt({decay:1.5,wet:.3});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"woodwind":{const l=new ie({frequency:1800,type:"bandpass",Q:1.5}),h=new Dt({decay:2.5,wet:.4}),u=new ue({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(o.push(l,h,u),a.reverb=h,a.chorus=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"marimba":{const l=new Dt({decay:2,wet:.4});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"harp":{const l=new Dt({decay:4,wet:.5}),h=new ue({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(o.push(l,h),a.reverb=l,a.chorus=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"guitar":{const l=new ue({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),h=new Dt({decay:1.5,wet:.25});if(o.push(l,h),a.chorus=l,a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"sitar":{const l=new Bs({frequency:5.5,depth:.15}),h=new Dt({decay:4,wet:.5});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"kalimba":{const l=new Dt({decay:3,wet:.45});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"cello":{const l=new Bs({frequency:4,depth:.1}),h=new ue({frequency:.6,delayTime:3.5,depth:.4,wet:.15}).start(),u=new Dt({decay:3,wet:.4});if(o.push(l,h,u),a.chorus=h,a.reverb=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"flute":{const l=new ie({frequency:2500,type:"bandpass",Q:1.2}),h=new Dt({decay:3,wet:.45}),u=new ue({frequency:1.2,delayTime:3,depth:.2,wet:.1}).start();if(o.push(l,h,u),a.reverb=h,a.chorus=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"choir":{const l=new Qi({frequency:.3,octaves:2,baseFrequency:400}),h=new Dt({decay:5,wet:.65});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"subbass":{const l=new ke({threshold:-10,ratio:5,attack:.003,release:.1}),h=new ie({frequency:200,type:"lowpass",rolloff:-24});if(o.push(l,h),at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"wobble":{const l=new _a({frequency:4,baseFrequency:100,octaves:4,depth:.8}).start(),h=new Yi({distortion:.3,wet:.4}),u=new ke({threshold:-12,ratio:4,attack:.003,release:.1});if(o.push(l,h,u),a.distortion=h,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}default:{at(t)?(t.noise.connect(r),t.membrane.connect(r),t.metal.connect(r)):t.connect(r);break}}const c=new Z(1);return r.connect(c),c.connect(i),this.sidechainGains.set(n,c),o.push(c),this.perTrackEffects.set(n,o),this.trackEffectNodes.set(n,a),i.connect(this.masterChannel),i}setTrackVolume(t,e){const n=this.trackChannels.get(t);n&&(n.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const n=this.trackChannels.get(t);n&&(n.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,n){const i=this.trackChannels.get(t),o=this.trackEffectNodes.get(t);switch(e){case"volume":i&&i.volume.rampTo(n<=.001?-60:20*Math.log10(Math.max(.001,n)),.05);break;case"pan":i&&i.pan.rampTo(Math.max(-1,Math.min(1,n)),.05);break;case"filterCutoff":o!=null&&o.automationFilter&&o.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,n)),.05);break;case"filterResonance":o!=null&&o.automationFilter&&o.automationFilter.Q.rampTo(Math.max(0,Math.min(20,n)),.05);break;case"reverbWet":o!=null&&o.reverb&&o.reverb.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayWet":o!=null&&o.delay&&o.delay.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayFeedback":o!=null&&o.delay&&o.delay.feedback.rampTo(Math.max(0,Math.min(.95,n)),.05);break;case"distortion":o!=null&&o.distortion&&(o.distortion.distortion=Math.max(0,Math.min(1,n)));break;case"chorusWet":o!=null&&o.chorus&&o.chorus.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"tempo":Ct().bpm.value=Math.max(20,Math.min(300,n));break}}setupSidechain(t,e){this.sidechainTargets.has(t)||this.sidechainTargets.set(t,new Set),this.sidechainTargets.get(t).add(e)}clearSidechain(t){for(const[,e]of this.sidechainTargets)e.delete(t)}triggerSidechainDuck(t,e){const n=this.sidechainTargets.get(t);if(!n||n.size===0)return;const i=e??Gg();for(const o of n){const r=this.sidechainGains.get(o);r&&(r.gain.cancelScheduledValues(i),r.gain.setValueAtTime(r.gain.value,i),r.gain.linearRampToValueAtTime(.25,i+.01),r.gain.linearRampToValueAtTime(1,i+.21))}}setReverbPreset(t){if(t===this.currentReverbPreset)return;if(t==="algorithmic"){this.masterConvolver&&(this.masterCompressor.disconnect(this.masterConvolver),this.masterConvolver.disconnect(this.masterLimiter),this.masterConvolver.dispose(),this.masterConvolver=null),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.currentReverbPreset="algorithmic";return}const e=this.generateIR(t);this.currentReverbPreset==="algorithmic"?(this.masterCompressor.disconnect(this.masterReverb),this.masterReverb.disconnect(this.masterLimiter)):this.masterConvolver&&(this.masterCompressor.disconnect(this.masterConvolver),this.masterConvolver.disconnect(this.masterLimiter),this.masterConvolver.dispose()),this.masterConvolver=new Ma(e),this.masterConvolver.wet.value=.3,this.masterCompressor.connect(this.masterConvolver),this.masterConvolver.connect(this.masterLimiter),this.currentReverbPreset=t}getReverbPreset(){return this.currentReverbPreset}generateIR(t){const e=It().rawContext,n=e.sampleRate;let i,o,r;switch(t){case"hall":i=3,o=2,r=8e3;break;case"cathedral":i=5,o=1.2,r=4e3;break;case"plate":i=1.5,o=4,r=16e3;break;case"room":i=.8,o=5,r=1e4;break;default:i=2,o=2.5,r=8e3;break}const a=Math.ceil(n*i),c=e.createBuffer(2,a,n),l=1/(2*Math.PI*r),h=1/n,u=h/(l+h);for(let p=0;p<2;p++){const d=c.getChannelData(p);let m=0;for(let b=0;b<a;b++){const g=b/n,f=Math.random()*2-1,_=u*f+(1-u)*m;m=_,d[b]=_*Math.exp(-o*g)}}return c}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.sidechainGains.clear(),this.sidechainTargets.clear(),this.masterConvolver&&(this.masterConvolver.dispose(),this.masterConvolver=null),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class _l{constructor(t){y(this,"lanes",[]);y(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const n=this.evaluateLane(e,t);n!==void 0&&this.effects.setTrackParam(e.trackId,e.param,n)}}evaluateLane(t,e){const{points:n}=t;if(n.length===0||e<n[0].beat)return;if(e>=n[n.length-1].beat)return n[n.length-1].value;let i=0,o=n.length-1;for(;i<o-1;){const h=i+o>>1;n[h].beat<=e?i=h:o=h}const r=n[i],a=n[o],c=a.beat-r.beat;if(c<=0)return r.value;const l=(e-r.beat)/c;return this.interpolate(r.value,a.value,l,a.curve)}interpolate(t,e,n,i){switch(i){case"step":return t;case"linear":return t+(e-t)*n;case"exponential":{const o=Math.max(.001,t),r=Math.max(.001,e);return o*Math.pow(r/o,n)}case"smooth":{const o=n*n*(3-2*n);return t+(e-t)*o}default:return t+(e-t)*n}}}class Ey{constructor(){y(this,"trackNotes",new Map);y(this,"trackPhrases",new Map)}setTrackNotes(t,e){const n=[...e].sort((i,o)=>i.startBeat-o.startBeat);this.trackNotes.set(t,n),this.trackPhrases.set(t,this.detectPhrases(n))}processNote(t,e,n){const i=t.startBeat-1;let o=t.velocity,r=t.duration,a=i;((n==null?void 0:n.phraseShaping)??!0)&&(o=this.applyPhraseShaping(t,o));const l=t.articulation??"normal",h=this.applyArticulation(l,o,r);o=h.velocity,r=h.duration;const u=(n==null?void 0:n.grooveTemplate)??"straight";a=this.applyGrooveTemplate(u,a,t,e),o=Math.max(1,Math.min(127,Math.round(o))),r=Math.max(.01,r),a=Math.max(0,a);let p;return((n==null?void 0:n.dynamicSynthesis)??!0)&&(p=this.computeSynthParams(o,e)),{time:a,velocity:o,duration:r,synthParams:p}}detectPhrases(t){if(t.length===0)return[];const e=[];let n=0;for(let i=1;i<t.length;i++){const o=t[i-1].startBeat+t[i-1].duration;t[i].startBeat-o>1&&(e.push({startIdx:n,endIdx:i,noteCount:i-n}),n=i)}return e.push({startIdx:n,endIdx:t.length,noteCount:t.length-n}),e}applyPhraseShaping(t,e){const n=this.trackPhrases.get(t.trackId),i=this.trackNotes.get(t.trackId);if(!n||!i||n.length===0)return e;const o=i.findIndex(u=>u.startBeat===t.startBeat&&u.pitch===t.pitch);if(o===-1)return e;const r=n.find(u=>o>=u.startIdx&&o<u.endIdx);if(!r||r.noteCount<=1)return e;const a=(o-r.startIdx)/(r.noteCount-1),c=.6;let l;if(a<=c){const u=a/c;l=u*u}else{const u=(a-c)/(1-c);l=1-u*u*.6}const h=(l-.5)*.3;return e*(1+h)}applyArticulation(t,e,n){switch(t){case"staccato":return{velocity:e*1.1,duration:n*.3};case"legato":return{velocity:e*.95,duration:n*1.05};case"accent":return{velocity:e*1.2,duration:n};case"tenuto":return{velocity:e,duration:n*1.1};case"ghost":return{velocity:e*.3,duration:n};case"normal":default:return{velocity:e,duration:n}}}applyGrooveTemplate(t,e,n,i){switch(t){case"straight":return this.applyStraight(e,i);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,n);case"push":return this.applyPush(e,i);case"drag":return this.applyDrag(e,i);default:return this.applyStraight(e,i)}}applyStraight(t,e){const i={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006,cello:.012,flute:.008,choir:.015,subbass:.004,wobble:.004}[e]??.008,o=(Math.random()*2-1)*i;return t+o}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const i=(Math.random()*2-1)*.006;return t+i}applyFunk(t){const e=t%4,n=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const i=n*4%1;if(i>.1&&i<.9){const r=Math.random()*.02-.005;return t+r}const o=(Math.random()*2-1)*.005;return t+o}applyRubato(t,e){const n=this.trackPhrases.get(e.trackId),i=this.trackNotes.get(e.trackId);if(!n||!i)return t+(Math.random()*2-1)*.01;const o=i.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(o===-1)return t;const r=n.find(l=>o>=l.startIdx&&o<l.endIdx);if(!r||r.noteCount<=1)return t;const a=(o-r.startIdx)/(r.noteCount-1),c=Math.sin(a*Math.PI*2)*.025;return t+c}applyPush(t,e){const i=(Math.random()*2-1)*.004;return t+-.016+i}applyDrag(t,e){const i=(Math.random()*2-1)*.004;return t+.016+i}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba","flute"].includes(e))return;let i;return t<40?i=3:t<=80?i=5+(t-40)/40*3:t<=100?i=8+(t-80)/20*2:i=10+(t-100)/27*4,{modulationIndex:i}}}const Ty=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Do(s){const t=Math.floor(s/12)-1;return`${Ty[s%12]}${t}`}function Fo(s){const e=String(s).split(":");if(e.length<3)return 0;const n=parseFloat(e[0])||0,i=parseFloat(e[1])||0,o=parseFloat(e[2])||0;return n*4+i+o/4}class Sy{constructor(){y(this,"instruments");y(this,"effects");y(this,"automationEngine");y(this,"expressionEngine");y(this,"beatCallbacks",[]);y(this,"noteCallbacks",[]);y(this,"scheduledEvents",[]);y(this,"beatEvent",null);y(this,"automationEvent",null);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"pendingSeekOffset",null);y(this,"lastScheduledTime",-1);y(this,"scheduleOffset",0);this.effects=new vl,this.automationEngine=new _l(this.effects),this.expressionEngine=new Ey,this.instruments=bl()}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;Ct().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new vl,this.automationEngine=new _l(this.effects);const n=new Map;for(const i of t.tracks)n.has(i.instrument)||n.set(i.instrument,i.id);this.instruments=bl(this.effects,n);for(const i of t.tracks)this.effects.setTrackVolume(i.id,i.volume??.8),this.effects.muteTrack(i.id,i.muted??!1);for(const i of t.tracks)i.sidechainSource&&this.effects.setupSidechain(i.sidechainSource,i.id);for(const i of t.tracks){if(i.muted)continue;const o=this.instruments.get(i.instrument);if(!o)continue;this.expressionEngine.setTrackNotes(i.id,i.notes);const r=[...i.notes].sort((a,c)=>a.startBeat-c.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const a of r)this.scheduleNote(a,o,i.instrument,i.volume??.8,i.expression)}this.beatEvent=Ct().scheduleRepeat(i=>{const o=Ct().position,r=Fo(o);ul().schedule(()=>{this.beatCallbacks.forEach(a=>a(r+1))},i)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=Ct().scheduleRepeat(()=>{const i=Ct().position,o=Fo(i);this.automationEngine.applyAtBeat(o+1)},"16n")}scheduleNote(t,e,n,i,o){const r=this.expressionEngine.processNote(t,n,o),a=r.time,c=r.velocity,l=`0:${r.duration}:0`;n==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const u=`0:${a+(n==="drums"?this.scheduleOffset:0)}:0`,p=Ct().schedule(d=>{var m;n==="drums"&&this.effects.triggerSidechainDuck(t.trackId,d),ul().schedule(()=>{this.noteCallbacks.forEach(b=>b(t))},d);try{if(n==="drums"&&at(e)){const b=c/127*i;if(t.pitch<=40)e.membrane.triggerAttackRelease(Do(t.pitch),l,d,b);else if(t.pitch<=53){const g=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(g,d,b)}else{const g=Gh(t.pitch,"midi").toFrequency(),_=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(g,_,d,b)}}else if(_r(e))e.triggerAttack(Do(t.pitch),d);else if(!at(e)){if(((m=r.synthParams)==null?void 0:m.modulationIndex)!==void 0)try{e.set({modulationIndex:r.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(Do(t.pitch),l,d,c/127*i)}}catch{}},u);this.scheduledEvents.push(p)}clearScheduled(){for(const t of this.scheduledEvents)Ct().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(Ct().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(Ct().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{at(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),n=Math.floor(e/4),i=e-n*4,o=`${n}:${i}:0`;Ct().position=o,this.pendingSeekOffset=o}getCurrentBeat(){const t=Ct().position;return Fo(t)+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}this.pendingSeekOffset!==null?(Ct().start(void 0,this.pendingSeekOffset),this.pendingSeekOffset=null):Ct().start()}pause(){Ct().pause()}stop(){Ct().stop(),Ct().position=0,this.pendingSeekOffset=null}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const n=Ct();if(t===null||e===null){n.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const i=Math.max(0,t-1),o=Math.max(0,e-1),r=Math.floor(i/4),a=i-r*4,c=Math.floor(o/4),l=o-c*4;n.loopStart=`${r}:${a}:0`,n.loopEnd=`${c}:${l}:0`,n.loop=!0}setSoloTracks(t,e,n){for(const i of e){const o=n.has(i)||t.size>0&&!t.has(i);this.effects.muteTrack(i,o)}}setSidechainSource(t,e){e?this.effects.setupSidechain(e,t):this.effects.clearSidechain(t)}setReverbPreset(t){this.effects.setReverbPreset(t)}getReverbPreset(){return this.effects.getReverbPreset()}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const My=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],Oo=1024,jn=8,Iy=15;class Ay{constructor(){y(this,"fft");y(this,"waveform");y(this,"prevSpectrum");y(this,"fluxHistory",[]);y(this,"fluxThreshold",0);y(this,"prevBandEnergy",new Array(jn).fill(0));y(this,"bandFluxHistory",Array.from({length:jn},()=>[]));y(this,"smoothedRms",0);this.fft=new Ca(Oo),this.waveform=new Ea(256),hl().connect(this.fft),hl().connect(this.waveform),this.prevSpectrum=new Float32Array(Oo)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),i=It().sampleRate/Oo,o=new Float32Array(t.length);for(let B=0;B<t.length;B++){const Y=Math.pow(10,t[B]/20);o[B]=Y*Y}let r=0,a=0,c=0,l=0,h=0;for(let B=0;B<t.length;B++){const Y=B*i,st=o[B];Y<250?r+=st:Y<2e3?a+=st:c+=st,l+=st,h+=Y*st}const u=Math.min(1,Math.sqrt(Math.max(0,r))*4),p=Math.min(1,Math.sqrt(Math.max(0,a))*3),d=Math.min(1,Math.sqrt(Math.max(0,c))*5),m=new Array(jn).fill(0),b=[6,5,4,3.5,3,4,5,6];for(let B=0;B<jn;B++){const[Y,st]=My[B];let H=0;for(let it=0;it<t.length;it++){const xt=it*i;xt>=Y&&xt<st&&(H+=o[it])}m[B]=Math.min(1,Math.sqrt(Math.max(0,H))*b[B])}const g=new Array(jn).fill(!1);for(let B=0;B<jn;B++){const Y=Math.max(0,m[B]-this.prevBandEnergy[B]);this.bandFluxHistory[B].push(Y),this.bandFluxHistory[B].length>Iy&&this.bandFluxHistory[B].shift();const H=(this.bandFluxHistory[B].length>0?this.bandFluxHistory[B].reduce((it,xt)=>it+xt,0)/this.bandFluxHistory[B].length:0)*1.5+.02;g[B]=Y>H,this.prevBandEnergy[B]=m[B]}let f=0,_=0;for(let B=0;B<e.length;B++){const Y=e[B];f+=Y*Y,_=Math.max(_,Math.abs(Y))}const k=Math.min(1,Math.sqrt(f/e.length)*3),v=Math.min(1,_);k>this.smoothedRms?this.smoothedRms=this.smoothedRms+(k-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(k-this.smoothedRms)*.02;const w=this.smoothedRms,T=l>1e-4?h/l:1e3,x=Math.min(1,Math.max(0,(T-100)/8e3));let C=0,E=0,S=0;for(let B=0;B<t.length;B++){const Y=Math.max(o[B],1e-12);C+=Math.log(Y),E+=Y,S++}let M=0;if(S>0&&E>1e-12){const B=Math.exp(C/S),Y=E/S;M=Math.min(1,B/Y)}let I=0;const A=l*.85;let P=t.length-1;for(let B=0;B<t.length;B++)if(I+=o[B],I>=A){P=B;break}const R=t.length>1?Math.min(1,P/(t.length-1)):0;let D=0;for(let B=0;B<t.length;B++){const Y=t[B]-this.prevSpectrum[B];Y>0&&(D+=Y)}this.prevSpectrum.set(t),this.fluxHistory.push(D),this.fluxHistory.length>30&&this.fluxHistory.shift();const N=this.fluxHistory.reduce((B,Y)=>B+Y,0)/this.fluxHistory.length;this.fluxThreshold=N*1.5+10;const V=D>this.fluxThreshold&&D>20,z=V?Math.min(1,(D-this.fluxThreshold)/(this.fluxThreshold+1)):0,$=Math.min(1,D/500);return{bass:u,mid:p,high:d,rms:w,peak:v,isBeat:V,beatStrength:z,spectralCentroid:x,bands:m,bandOnsets:g,spectralFlatness:M,spectralRolloff:R,spectralFlux:$}}dispose(){this.fft.dispose(),this.waveform.dispose()}}class Ny{constructor(){y(this,"container");y(this,"avatarElements",new Map);y(this,"visuals",{avatars:[],fractalInfluences:[]});y(this,"composition",null);y(this,"currentBeat",0);y(this,"lastBeatInt",-1);y(this,"trackIntensities",new Map);y(this,"audioRms",0);y(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
      .agent-avatar {
        position: absolute;
        transform-origin: center;
        transition: opacity 0.3s ease;
        opacity: 0;
      }
      .agent-avatar.active {
        opacity: 1;
      }
      .agent-avatar .avatar-svg {
        width: 200px;
        height: 200px;
      }
      .agent-avatar .avatar-svg svg {
        width: 100%;
        height: 100%;
      }
      .agent-avatar .avatar-glow {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      @keyframes breathe {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.08); }
      }
      @keyframes orbit {
        0% { transform: translate(-50%, -50%) rotate(0deg) translateX(10px) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg) translateX(10px) rotate(-360deg); }
      }
      @keyframes float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0); }
        50% { transform: translate(-50%, -50%) translateY(-12px); }
      }
      @keyframes spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes pulse {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        15% { transform: translate(-50%, -50%) scale(1.15); }
        30% { transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes ripple-ring {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
        100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
      }
      .agent-avatar .ripple-effect {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        border: 2px solid currentColor;
        pointer-events: none;
        animation: ripple-ring 0.8s ease-out forwards;
      }
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,n]of this.avatarElements)t.has(e)||(n.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let n=this.avatarElements.get(e.trackId);n||(n=document.createElement("div"),n.className="agent-avatar",n.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(n),this.avatarElements.set(e.trackId,n),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(n,e)}}updateAvatarElement(t,e){var c;const n=e.position.x*100,i=e.position.y*100;t.style.left=`${n}%`,t.style.top=`${i}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const o=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=o;const r=t.querySelector(".avatar-svg");r&&(r.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${o.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(r=>r.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const n=this.currentBeat;let i=0,o=0;for(const r of e.notes)n>=r.startBeat&&n<r.startBeat+r.duration&&(i+=r.velocity,o++);return o===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:i/o,noteCount:o}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const n=e.querySelector(".avatar-glow");n&&(n.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),n=e>this.lastBeatInt;this.lastBeatInt=e;for(const i of this.visuals.avatars){const o=this.getTrackActivity(i.trackId),r=this.trackIntensities.get(i.trackId)??0;let a=0;o.active&&(a=o.avgVelocity/127*Math.min(1,.5+o.noteCount*.15));const c=r+(a-r)*.08;this.trackIntensities.set(i.trackId,c);const l=this.avatarElements.get(i.trackId);if(l){const u=c*(1+this.audioRms*.5),p=u>.05;l.classList.toggle("active",p);const d=l.querySelector(".avatar-glow");d&&(d.style.opacity=String(Math.min(1,u*.6+this.audioBeatFlash*.3)));const m=`hsl(${i.hueShift}, 80%, 60%)`,b=Math.round((u+this.audioBeatFlash*.5)*20);if(l.style.filter=u>.05?`drop-shadow(0 0 ${b}px ${m})`:"none",n&&i.animation==="ripple"&&c>.05){const g=document.createElement("div");g.className="ripple-effect",l.appendChild(g),g.addEventListener("animationend",()=>g.remove())}}const h=this.visuals.fractalInfluences.find(u=>u.trackId===i.trackId);if(h&&c>.01){const u=c*h.intensity;t.juliaCDelta[0]+=h.juliaCOffset[0]*u,t.juliaCDelta[1]+=h.juliaCOffset[1]*u,t.colorShiftDelta+=h.colorShiftOffset*u,t.zoomMultiplier*=1+(h.zoomFactor-1)*u}}return this.audioBeatFlash*=.85,t}}const _s={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},Py={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function Ry(s){for(const t of s)if(_s[t])return _s[t];for(const t of s){const e=Py[t];if(e&&_s[e])return _s[e]}return _s.cosmic}class By{constructor(){y(this,"elements",[]);y(this,"composition",null);y(this,"currentBeat",0);y(this,"globalIntensity",0);y(this,"omIntensity",0);y(this,"brahmasmiGlow",0);y(this,"themeGlowColor",null);y(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=Pn.get(t);if(!e)return;const n=Ry(e.suggestedGenres);for(let r=0;r<this.elements.length&&r<n.texts.length;r++)this.elements[r].textContent=n.texts[r],this.elements[r].style.fontFamily=n.fontFamily||"";let i=[1,1,1],o=0;for(const r of e.palette){const a=r.color[0]*.299+r.color[1]*.587+r.color[2]*.114;a>o&&(o=a,i=r.color)}this.themePrimaryColor=i,this.themeGlowColor=[...e.glowColor];for(const r of this.elements){const a=Math.round(i[0]*255),c=Math.round(i[1]*255),l=Math.round(i[2]*255);r.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,n=this.currentBeat,i=this.composition.metadata.timeSignature.numerator;let o=0,r=0,a=0,c=!0;for(const b of e){if(b.muted)continue;a++;let g=0,f=0;for(const _ of b.notes)n>=_.startBeat&&n<_.startBeat+_.duration&&(g+=_.velocity,f++);f>0?(r++,o+=g/f):c=!1}const l=r>0?o/r:0,h=r>0?l/127:0;this.globalIntensity+=(h-this.globalIntensity)*.08;const u=l/127;this.omIntensity+=(u-this.omIntensity)*.08;const p=this.elements[0];if(p){const b=.15+this.omIntensity*.85,g=n%i,_=(g<.2||i>=4&&Math.abs(g-2)<.2)&&this.omIntensity>.1?1.05:1;p.style.filter=`brightness(${b.toFixed(2)})`,p.style.setProperty("--beat-scale",String(_)),this.applyColorShadow(p,t,this.omIntensity*.8)}const d=a>1&&c?1:0;this.brahmasmiGlow+=(d-this.brahmasmiGlow)*.08;const m=this.elements[4];if(m){const b=this.brahmasmiGlow;if(b>.05){let g=255,f=215,_=0;this.themePrimaryColor&&(g=Math.round(this.themePrimaryColor[0]*255),f=Math.round(this.themePrimaryColor[1]*255),_=Math.round(this.themePrimaryColor[2]*255));const k=`0 0 30px rgba(${g}, ${f}, ${_}, ${(b*.6).toFixed(2)}), 0 0 60px rgba(${g}, ${f}, ${_}, ${(b*.3).toFixed(2)})`;m.style.textShadow=k}this.applyColorShadow(m,t,b*.5)}for(let b=1;b<this.elements.length;b++){if(b===4)continue;const g=this.elements[b];if(!g)continue;const f=.6+this.globalIntensity*.4;g.style.filter=`brightness(${f.toFixed(2)})`,this.applyColorShadow(g,t,this.globalIntensity*.3)}}applyColorShadow(t,e,n){if(n<.01)return;const o=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(n*.5).toFixed(2)})`;let r,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),h=Math.round(this.themeGlowColor[2]*255);r=`rgba(${c}, ${l}, ${h}, 0.7)`,a=`rgba(${c}, ${l}, ${h}, ${(n*.25).toFixed(2)})`}else r="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(n*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${o}, 0 0 50px ${r}, 0 0 80px ${a}`}}const Dy={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁",cello:"🎻",flute:"🎵",choir:"🎤",subbass:"🔊",wobble:"🌊"};class Fy{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"trackList");y(this,"isOpen",!1);y(this,"muteCallbacks",[]);y(this,"volumeCallbacks",[]);y(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.setAttribute("aria-label","Toggle mixer panel"),this.toggleBtn.setAttribute("aria-expanded","false"),this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel",this.panel.setAttribute("role","dialog"),this.panel.setAttribute("aria-label","Track mixer"),this.panel.setAttribute("aria-hidden","true");const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
      #mixer-toggle {
        position: fixed;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-right: none;
        border-radius: 8px 0 0 8px;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #mixer-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
      }
      #mixer-panel {
        position: fixed;
        right: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-left: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #mixer-panel.open {
        transform: translateX(0);
      }
      .mixer-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      }
      .mixer-tracks {
        flex: 1;
        overflow-y: auto;
        padding: 8px 0;
      }
      .mixer-track {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        transition: background 0.2s;
      }
      .mixer-track:hover {
        background: rgba(255, 255, 255, 0.02);
      }
      .mixer-track-icon {
        font-size: 18px;
        width: 26px;
        text-align: center;
        flex-shrink: 0;
      }
      .mixer-track-info {
        flex: 1;
        min-width: 0;
      }
      .mixer-track-name {
        font-size: 0.85rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-track-instrument {
        font-size: 0.7rem;
        color: rgba(255, 255, 255, 0.35);
        text-transform: capitalize;
      }
      .mixer-track-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .mixer-mute-btn {
        width: 26px;
        height: 22px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 4px;
        background: transparent;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.65rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        padding: 0;
        line-height: 22px;
        text-align: center;
      }
      .mixer-mute-btn:hover {
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-mute-btn.muted {
        background: rgba(220, 50, 50, 0.3);
        border-color: rgba(220, 50, 50, 0.5);
        color: rgba(255, 100, 100, 0.9);
      }
      .mixer-volume {
        width: 60px;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .mixer-volume::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .mixer-volume::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .mixer-volume::-moz-range-thumb {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen),this.toggleBtn.setAttribute("aria-expanded",String(this.isOpen)),this.panel.setAttribute("aria-hidden",String(!this.isOpen))}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const n=document.createElement("div");n.className="mixer-track",n.dataset.trackId=e.id;const i=document.createElement("div");i.className="mixer-track-icon",i.textContent=Dy[e.instrument]??"🎵",n.appendChild(i);const o=document.createElement("div");o.className="mixer-track-info";const r=document.createElement("div");r.className="mixer-track-name",r.textContent=e.name,o.appendChild(r);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,o.appendChild(a),n.appendChild(o);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.setAttribute("aria-label",`${e.muted?"Unmute":"Mute"} ${e.name}`),l.addEventListener("click",()=>{const u=!e.muted;this.muteCallbacks.forEach(p=>p(e.id,u))}),c.appendChild(l);const h=document.createElement("input");h.type="range",h.className="mixer-volume",h.min="0",h.max="1",h.step="0.01",h.value=String(e.volume),h.title=`Volume: ${Math.round(e.volume*100)}%`,h.setAttribute("aria-label",`Volume for ${e.name}`),h.addEventListener("input",()=>{const u=parseFloat(h.value);h.title=`Volume: ${Math.round(u*100)}%`,this.volumeCallbacks.forEach(p=>p(e.id,u))}),c.appendChild(h),n.appendChild(c),this.trackList.appendChild(n)}}onMuteChange(t){this.muteCallbacks.push(t)}onVolumeChange(t){this.volumeCallbacks.push(t)}}var Oy=`precision highp float;

uniform sampler2D u_particles;
uniform vec2 u_resolution;
uniform float u_dt;
uniform float u_time;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform vec2 u_gravity;
uniform float u_damping;
uniform float u_turbulence;

uniform vec4 u_bands;     
uniform vec4 u_bandsHigh; 

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 curlNoise(vec2 p) {
  float eps = 0.01;
  float n1 = hash(p + vec2(eps, 0.0));
  float n2 = hash(p - vec2(eps, 0.0));
  float n3 = hash(p + vec2(0.0, eps));
  float n4 = hash(p - vec2(0.0, eps));
  return vec2(n3 - n4, -(n1 - n2)) / (2.0 * eps);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;

  
  if (uv.y < 0.5) {
    
    vec4 data = texture2D(u_particles, uv);
    vec2 pos = data.rg;
    vec2 vel = data.ba;

    
    vec2 metaUV = vec2(uv.x, uv.y + 0.5);
    vec4 meta = texture2D(u_particles, metaUV);
    float life = meta.r;

    if (life <= 0.0) {
      gl_FragColor = data; 
      return;
    }

    
    vel += u_gravity * u_dt;
    vel *= u_damping;

    
    vec2 curl = curlNoise(pos * 3.0 + u_time * 0.1);
    vel += curl * u_turbulence * u_dt;

    
    vec2 toCenter = vec2(0.5) - pos;
    float distToCenter = length(toCenter);
    vec2 dirToCenter = distToCenter > 0.001 ? toCenter / distToCenter : vec2(0.0);

    
    vel += dirToCenter * u_bands.x * 0.8 * u_dt;

    
    vel += toCenter * u_bands.y * 0.5 * u_dt;

    
    vec2 orbital = vec2(-dirToCenter.y, dirToCenter.x);
    vel += orbital * u_bands.z * 0.4 * u_dt;

    
    vec2 curl2 = curlNoise(pos * 5.0 + u_time * 0.2);
    vel += curl2 * u_bands.w * 0.3 * u_dt;

    
    vec2 curl3 = curlNoise(pos * 8.0 + u_time * 0.5);
    vel += curl3 * u_bandsHigh.x * 0.4 * u_dt;

    
    vel -= dirToCenter * u_bandsHigh.y * 0.6 * u_dt;

    
    float sparkle = hash(pos + u_time) * 2.0 - 1.0;
    float sparkle2 = hash(pos.yx + u_time * 1.3) * 2.0 - 1.0;
    vel += vec2(sparkle, sparkle2) * u_bandsHigh.z * 0.3 * u_dt;

    
    vel += vec2(0.0, 1.0) * u_bandsHigh.w * 0.5 * u_dt;

    
    pos += vel * u_dt;

    
    pos = fract(pos);

    gl_FragColor = vec4(pos, vel);
  } else {
    
    vec4 meta = texture2D(u_particles, uv);
    float life = meta.r - u_dt / max(meta.g, 0.1);
    gl_FragColor = vec4(max(life, 0.0), meta.g, meta.b, meta.a);
  }
}`,Ly=`attribute float a_index;

uniform sampler2D u_particles;
uniform vec2 u_texSize;
uniform float u_pointScale;

varying float v_life;
varying float v_instrument;
varying float v_size;

void main() {
  
  float col = mod(a_index, u_texSize.x);
  float row = floor(a_index / u_texSize.x);
  vec2 posUV = vec2((col + 0.5) / u_texSize.x, (row + 0.5) / (u_texSize.y * 2.0));
  vec2 metaUV = vec2(posUV.x, posUV.y + 0.5);

  vec4 posData = texture2D(u_particles, posUV);
  vec4 metaData = texture2D(u_particles, metaUV);

  vec2 pos = posData.rg;
  float life = metaData.r;
  float initialLife = metaData.g;
  float instrument = metaData.b;
  float size = metaData.a;

  v_life = life / max(initialLife, 0.01);
  v_instrument = instrument;
  v_size = size;

  
  vec2 clipPos = pos * 2.0 - 1.0;

  gl_Position = vec4(clipPos, 0.0, 1.0);
  gl_PointSize = size * u_pointScale * v_life; 

  
  if (life <= 0.0) {
    gl_Position = vec4(-2.0, -2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
  }
}`,zy=`precision highp float;

varying float v_life;
varying float v_instrument;
varying float v_size;

uniform vec3 u_baseColor;
uniform float u_time;

void main() {
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);

  
  float alpha = smoothstep(0.5, 0.2, dist);
  alpha *= v_life; 

  
  float glow = exp(-dist * 4.0) * 0.5;
  alpha += glow * v_life;

  if (alpha < 0.01) discard;

  
  vec3 color = u_baseColor;
  color += 0.2 * sin(v_instrument * 2.399 + u_time);
  color *= 0.7 + 0.3 * v_life; 

  gl_FragColor = vec4(color * alpha, alpha);
}`;const Vy=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,_n=128,xn=128,Ei=_n*xn;class Uy{constructor(t){y(this,"gl");y(this,"initialized",!1);y(this,"enabled",!0);y(this,"intensityScale",1);y(this,"fbos",[]);y(this,"textures",[]);y(this,"pingPong",0);y(this,"simProg",null);y(this,"renderProg",null);y(this,"quadBuffer",null);y(this,"indexBuffer",null);y(this,"spawnQueue",[]);y(this,"nextFreeSlot",0);y(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const n=_n,i=xn*2;for(let r=0;r<2;r++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const h=new Float32Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.FLOAT,h)}else{const h=new Uint8Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,h)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const h=new Uint8Array(n*i*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const r=this.textures[1];if(t.bindTexture(t.TEXTURE_2D,r),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(Vy,Oy,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(Ly,zy,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const o=new Float32Array(Ei);for(let r=0;r<Ei;r++)o[r]=r;t.bufferData(t.ARRAY_BUFFER,o,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}setEnabled(t){this.enabled=t}setIntensity(t){this.intensityScale=Math.max(0,Math.min(2,t))}isEnabled(){return this.enabled}getIntensity(){return this.intensityScale}createShader(t,e){const n=this.gl,i=n.createShader(t);if(n.shaderSource(i,e),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS)){const o=n.getShaderInfoLog(i);throw n.deleteShader(i),new Error(`[ParticleSystem] Shader compile error: ${o}`)}return i}compileProgram(t,e,n){const i=this.gl,o=this.createShader(i.VERTEX_SHADER,t),r=this.createShader(i.FRAGMENT_SHADER,e),a=i.createProgram();if(i.attachShader(a,o),i.attachShader(a,r),i.linkProgram(a),i.deleteShader(o),i.deleteShader(r),!i.getProgramParameter(a,i.LINK_STATUS)){const l=i.getProgramInfoLog(a);throw i.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of n)c[l]=i.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){if(this.enabled)if(this.intensityScale<1&&t.length>1){const e=Math.max(1,Math.round(t.length*this.intensityScale));this.spawnQueue.push(...t.slice(0,e))}else if(this.intensityScale>1){this.spawnQueue.push(...t);const e=Math.round(t.length*(this.intensityScale-1));for(let n=0;n<e&&n<t.length;n++)this.spawnQueue.push(t[n])}else this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,n=this.textures[e];t.bindTexture(t.TEXTURE_2D,n);for(const i of this.spawnQueue){const o=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%Ei;const r=o%_n,a=Math.floor(o/_n);if(this.hasFloatTexture){const c=new Float32Array([i.x,i.y,i.vx,i.vy]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([i.life,i.life,i.instrumentIndex/17,i.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+xn,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(i.x*255),Math.round(i.y*255),Math.round((i.vx+1)*.5*255),Math.round((i.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,i.life/5)*255),Math.round(Math.min(1,i.life/5)*255),Math.round(i.instrumentIndex/17*255),Math.round(Math.min(1,i.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+xn,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,n,i,o,r){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,h=a.getParameter(a.FRAMEBUFFER_BINDING),u=a.getParameter(a.VIEWPORT);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,_n,xn*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const p=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(p),a.vertexAttribPointer(p,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,_n,xn*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,n),a.uniform1f(d.u_audioEnergy,i),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,o*.3),r&&r.length>=8?(a.uniform4f(d.u_bands,r[0],r[1],r[2],r[3]),a.uniform4f(d.u_bandsHigh,r[4],r[5],r[6],r[7])):(a.uniform4f(d.u_bands,n,n*.8,o*.5,o),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),a.disableVertexAttribArray(p),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,h),a.viewport(u[0],u[1],u[2],u[3])}render(t,e,n,i,o){if(!this.initialized||!this.renderProg||!this.enabled)return;const r=this.gl,a=r.getParameter(r.BLEND),c=r.getParameter(r.BLEND_SRC_RGB),l=r.getParameter(r.BLEND_DST_RGB);r.bindFramebuffer(r.FRAMEBUFFER,t),r.viewport(0,0,e,n),r.useProgram(this.renderProg.program),r.bindBuffer(r.ARRAY_BUFFER,this.indexBuffer);const h=r.getAttribLocation(this.renderProg.program,"a_index");r.enableVertexAttribArray(h),r.vertexAttribPointer(h,1,r.FLOAT,!1,0,0),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.textures[this.pingPong]);const u=this.renderProg.uniforms;r.uniform1i(u.u_particles,0),r.uniform2f(u.u_texSize,_n,xn),r.uniform1f(u.u_pointScale,Math.min(e,n)/400),r.uniform3f(u.u_baseColor,o[0],o[1],o[2]),r.uniform1f(u.u_time,i),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE),r.drawArrays(r.POINTS,0,Ei),a?(r.enable(r.BLEND),r.blendFunc(c,l)):r.disable(r.BLEND),r.disableVertexAttribArray(h)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const qy={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4},cello:{spawnCount:10,life:3.5,size:[3,7],speed:.08,gravity:.01,damping:.993,color:[.6,.35,.2],colorVariance:.12,shape:"circle",trail:.5},flute:{spawnCount:10,life:2.5,size:[2,5],speed:.1,gravity:-.008,damping:.99,color:[.7,.85,1],colorVariance:.12,shape:"star",trail:.4},choir:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.95,.7,.6],colorVariance:.15,shape:"circle",trail:.8},subbass:{spawnCount:6,life:1,size:[6,12],speed:.15,gravity:.12,damping:.955,color:[.15,.1,.6],colorVariance:.1,shape:"circle",trail:.1},wobble:{spawnCount:20,life:1.5,size:[2,7],speed:.25,gravity:.03,damping:.97,color:[.3,1,.4],colorVariance:.25,shape:"spark",trail:.3}},$y=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"];class jy{constructor(){y(this,"pendingSpawns",[]);y(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const n=qy[e],i=$y.indexOf(e),o=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,h=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:o+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:i,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class Gy{constructor(t){y(this,"container");y(this,"titleEl");y(this,"fillEl");y(this,"glowEl");y(this,"currentTimeEl");y(this,"totalTimeEl");y(this,"progressWrapper");y(this,"trackEl");y(this,"totalBeats",0);y(this,"totalSeconds",0);y(this,"tempo",120);y(this,"seekCallbacks",[]);y(this,"dragging",!1);y(this,"activePointerId",null);y(this,"onPointerDown",t=>{t.button===0&&(this.dragging=!0,this.activePointerId=t.pointerId,this.progressWrapper.setPointerCapture(t.pointerId),this.seekFromClientX(t.clientX))});y(this,"onPointerMove",t=>{!this.dragging||this.activePointerId!==t.pointerId||this.seekFromClientX(t.clientX)});y(this,"onPointerEnd",t=>{this.activePointerId===t.pointerId&&(this.dragging=!1,this.activePointerId=null,this.progressWrapper.hasPointerCapture(t.pointerId)&&this.progressWrapper.releasePointerCapture(t.pointerId))});this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
      #now-playing {
        position: fixed;
        bottom: 76px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        opacity: 0;
        transition: opacity 0.6s ease;
        pointer-events: none;
      }

      #now-playing.visible {
        opacity: 1;
        pointer-events: auto;
      }

      .np-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 13px;
        font-weight: 400;
        color: rgba(196, 164, 65, 0.75);
        letter-spacing: 0.2em;
        text-transform: uppercase;
        max-width: 400px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
        text-shadow: 0 0 12px rgba(196, 164, 65, 0.2);
      }

      .np-progress-wrapper {
        width: 320px;
        cursor: pointer;
        padding: 4px 0;
        touch-action: none;
      }

      .np-track {
        position: relative;
        width: 100%;
        height: 2px;
        background: rgba(196, 164, 65, 0.12);
        border-radius: 1px;
      }

      .np-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, rgba(196, 164, 65, 0.4), rgba(196, 164, 65, 0.8));
        border-radius: 1px;
        transition: width 0.05s linear;
      }

      .np-glow {
        position: absolute;
        top: 50%;
        left: 0%;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.9);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.5);
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      #now-playing.playing .np-glow,
      .np-progress-wrapper:hover .np-glow {
        opacity: 1;
      }

      .np-progress-wrapper:hover .np-track {
        height: 3px;
      }

      .np-times {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        color: rgba(196, 164, 65, 0.4);
        letter-spacing: 0.05em;
      }
    `,document.head.appendChild(t)}setupSeekInteraction(){this.progressWrapper.addEventListener("pointerdown",this.onPointerDown),this.progressWrapper.addEventListener("pointermove",this.onPointerMove),this.progressWrapper.addEventListener("pointerup",this.onPointerEnd),this.progressWrapper.addEventListener("pointercancel",this.onPointerEnd)}seekFromClientX(t){if(this.totalBeats<=0)return;const e=this.trackEl.getBoundingClientRect(),i=Math.max(0,Math.min(1,(t-e.left)/e.width))*this.totalBeats+1;this.seekCallbacks.forEach(o=>o(i)),this.updateProgress(i)}formatTime(t){const e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),i=e%60;return`${n}:${i.toString().padStart(2,"0")}`}setComposition(t){var i;const e=((i=t.metadata)==null?void 0:i.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let n=0;for(const o of t.tracks)for(const r of o.notes){const a=r.startBeat+r.duration;a>n&&(n=a)}if(t.sections)for(const o of t.sections)o.endBeat>n&&(n=o.endBeat);this.totalBeats=n,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const n=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${n}%`,this.glowEl.style.left=`${n}%`;const i=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(i)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallbacks.push(t)}destroy(){this.progressWrapper.removeEventListener("pointerdown",this.onPointerDown),this.progressWrapper.removeEventListener("pointermove",this.onPointerMove),this.progressWrapper.removeEventListener("pointerup",this.onPointerEnd),this.progressWrapper.removeEventListener("pointercancel",this.onPointerEnd),this.seekCallbacks=[],this.dragging=!1,this.activePointerId=null}}function Wy(s,t,e){const n=i=>Math.round(i*255).toString(16).padStart(2,"0");return`#${n(s)}${n(t)}${n(e)}`}function Hy(s){const t=parseInt(s.slice(1,3),16)/255,e=parseInt(s.slice(3,5),16)/255,n=parseInt(s.slice(5,7),16)/255;return[t,e,n]}function Xy(s){return`rgb(${Math.round(s[0]*255)}, ${Math.round(s[1]*255)}, ${Math.round(s[2]*255)})`}const Zy=[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.8,color:[1,1,1]},{position:1,color:[.035,.045,.16]}];class xl{constructor(t){y(this,"container");y(this,"gradientBar");y(this,"stops");y(this,"callbacks",[]);y(this,"enabled",!1);y(this,"toggleBtn");y(this,"handleRow");this.stops=Zy.map(e=>({position:e.position,color:[...e.color]})),this.container=document.createElement("div"),this.container.className="palette-editor",this.toggleBtn=document.createElement("button"),this.toggleBtn.className="visual-pill",this.toggleBtn.textContent="Custom Palette",this.toggleBtn.addEventListener("click",()=>{this.enabled=!this.enabled,this.toggleBtn.classList.toggle("visual-pill--active",this.enabled),this.gradientBar.style.display=this.enabled?"block":"none",this.handleRow.style.display=this.enabled?"flex":"none",this.enabled&&this.callbacks.forEach(e=>e(this.stops))}),this.container.appendChild(this.toggleBtn),this.gradientBar=document.createElement("div"),this.gradientBar.className="palette-gradient-bar",this.gradientBar.style.display="none",this.container.appendChild(this.gradientBar),this.handleRow=document.createElement("div"),this.handleRow.className="palette-handle-row",this.handleRow.style.display="none",this.container.appendChild(this.handleRow),this.buildHandles(),this.updateGradient(),t.appendChild(this.container)}buildHandles(){this.handleRow.innerHTML="";for(let t=0;t<this.stops.length;t++){const e=this.stops[t],n=document.createElement("input");n.type="color",n.className="palette-color-picker",n.value=Wy(e.color[0],e.color[1],e.color[2]),n.title=`Stop ${t+1} (${Math.round(e.position*100)}%)`,n.addEventListener("input",()=>{this.stops[t].color=Hy(n.value),this.updateGradient(),this.enabled&&this.callbacks.forEach(i=>i(this.stops))}),this.handleRow.appendChild(n)}}updateGradient(){const t=this.stops.map(e=>`${Xy(e.color)} ${Math.round(e.position*100)}%`);this.gradientBar.style.background=`linear-gradient(to right, ${t.join(", ")})`}setFromTheme(t){this.enabled||(this.stops=t.map(e=>({position:e.position,color:[...e.color]})),this.buildHandles(),this.updateGradient())}onChange(t){this.callbacks.push(t)}isEnabled(){return this.enabled}getStops(){return this.stops}static injectStyles(){const t=document.createElement("style");t.textContent=`
      .palette-editor {
        margin-top: 4px;
      }

      .palette-gradient-bar {
        height: 16px;
        border-radius: 4px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        margin: 8px 0 6px;
      }

      .palette-handle-row {
        display: flex;
        justify-content: space-between;
        gap: 2px;
      }

      .palette-color-picker {
        width: 28px;
        height: 28px;
        padding: 0;
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 50%;
        cursor: pointer;
        background: transparent;
        -webkit-appearance: none;
        appearance: none;
      }
      .palette-color-picker::-webkit-color-swatch-wrapper {
        padding: 2px;
      }
      .palette-color-picker::-webkit-color-swatch {
        border: none;
        border-radius: 50%;
      }
    `,document.head.appendChild(t)}}const Yy=[{id:"club-night",label:"Club Night",emoji:"🎶",theme:"neon-electric",mode:"flow-field",mood:"intense",reactivity:1,particleIntensity:1.5},{id:"deep-space",label:"Deep Space",emoji:"🌌",theme:"cosmic",mode:"julia",mood:"cinematic",reactivity:.7,particleIntensity:.8},{id:"campfire",label:"Campfire",emoji:"🔥",theme:"fire-forge",mode:"domain-warp",mood:"dreamy",reactivity:.5,particleIntensity:1},{id:"rainy-day",label:"Rainy Day",emoji:"🌧️",theme:"ocean-deep",mode:"reaction-diffusion",mood:"dreamy",reactivity:.4,particleIntensity:.6},{id:"sunrise",label:"Sunrise",emoji:"🌅",theme:"sunrise",mode:"kaleidoscope",mood:"clean",reactivity:.6,particleIntensity:1},{id:"fever-dream",label:"Fever Dream",emoji:"🌀",theme:"vapor-wave",mode:"voronoi",mood:"intense",reactivity:1,particleIntensity:1.8},{id:"sacred",label:"Sacred",emoji:"🕉️",theme:"aurora",mode:"kaleidoscope",mood:"cinematic",reactivity:.5,particleIntensity:.7},{id:"neon-city",label:"Neon City",emoji:"🌇",theme:"hip-hop-gold",mode:"flow-field",mood:"reactive",reactivity:.9,particleIntensity:1.3},{id:"enchanted",label:"Enchanted",emoji:"✨",theme:"forest-night",mode:"reaction-diffusion",mood:"dreamy",reactivity:.6,particleIntensity:1},{id:"zen",label:"Zen",emoji:"🧘",theme:"earth-ambient",mode:"domain-warp",mood:"clean",reactivity:.3,particleIntensity:.4}],Ky=[{id:"julia",label:"Julia"},{id:"mandelbrot",label:"Mandel"},{id:"domain-warp",label:"Warp"},{id:"voronoi",label:"Voronoi"},{id:"flow-field",label:"Flow"},{id:"kaleidoscope",label:"Kaleid"},{id:"reaction-diffusion",label:"RD"}],Qy=[{id:"clean",label:"Clean"},{id:"cinematic",label:"Cinematic"},{id:"dreamy",label:"Dreamy"},{id:"intense",label:"Intense"},{id:"reactive",label:"Reactive"}];function Jy(s){return`rgb(${Math.round(s[0]*255)}, ${Math.round(s[1]*255)}, ${Math.round(s[2]*255)})`}function tb(s){return`conic-gradient(${s.map(e=>`${Jy(e.color)} ${Math.round(e.position*360)}deg`).join(", ")})`}class eb{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"isOpen",!1);y(this,"themeCallbacks",[]);y(this,"modeCallbacks",[]);y(this,"moodCallbacks",[]);y(this,"reactivityCallbacks",[]);y(this,"vibeCallbacks",[]);y(this,"paletteCallbacks",[]);y(this,"symmetryCallbacks",[]);y(this,"paletteEditor");y(this,"activeThemeId","auto");y(this,"activeModeId","julia");y(this,"activeMoodId","reactive");y(this,"activeVibeId",null);y(this,"themeSwatches",new Map);y(this,"modeBtns",new Map);y(this,"moodBtns",new Map);y(this,"vibeBtns",new Map);y(this,"reactivitySlider");y(this,"reactivityReadout");this.injectStyles(),xl.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="visual-toggle",this.toggleBtn.innerHTML="&#9671;",this.toggleBtn.title="Toggle Visual Controls",this.toggleBtn.setAttribute("aria-label","Toggle visual controls panel"),this.toggleBtn.setAttribute("aria-expanded","false"),this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="visual-panel",this.panel.setAttribute("role","dialog"),this.panel.setAttribute("aria-label","Visual controls"),this.panel.setAttribute("aria-hidden","true");const t=document.createElement("div");t.className="visual-header",t.textContent="Visuals",this.panel.appendChild(t);const e=document.createElement("div");e.className="visual-content",e.appendChild(this.buildVibeSection()),e.appendChild(this.buildThemeSection()),e.appendChild(this.buildPaletteSection()),e.appendChild(this.buildModeSection()),e.appendChild(this.buildMoodSection()),e.appendChild(this.buildSymmetrySection()),e.appendChild(this.buildReactivitySection()),this.panel.appendChild(e),document.body.appendChild(this.panel)}buildSectionTitle(t){const e=document.createElement("div");return e.className="visual-section-title",e.textContent=t,e}buildVibeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Vibes"));const e=document.createElement("div");e.className="visual-vibe-grid";for(const n of Yy){const i=document.createElement("button");i.className="visual-vibe-tile",i.title=n.label;const o=document.createElement("span");o.className="visual-vibe-emoji",o.textContent=n.emoji,i.appendChild(o);const r=document.createElement("span");r.className="visual-vibe-label",r.textContent=n.label,i.appendChild(r),i.addEventListener("click",()=>{this.setActiveVibe(n.id),this.setActiveTheme(n.theme),this.setActiveMode(n.mode),this.setActiveMood(n.mood),this.reactivitySlider.value=String(Math.round(n.reactivity*100)),this.reactivityReadout.textContent=`${Math.round(n.reactivity*100)}%`,this.vibeCallbacks.forEach(a=>a(n))}),e.appendChild(i),this.vibeBtns.set(n.id,i)}return t.appendChild(e),t}setActiveVibe(t){if(this.activeVibeId){const e=this.vibeBtns.get(this.activeVibeId);e&&e.classList.remove("visual-vibe-tile--active")}if(this.activeVibeId=t,t){const e=this.vibeBtns.get(t);e&&e.classList.add("visual-vibe-tile--active")}}buildThemeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Theme"));const e=document.createElement("div");e.className="visual-theme-grid";const n=document.createElement("button");n.className="visual-theme-swatch visual-theme-swatch--active",n.title="Auto",n.style.background="conic-gradient(from 0deg, #c4a441, #3a7bd5, #b44aca, #c4a441)";const i=document.createElement("span");i.className="visual-theme-auto-label",i.textContent="A",n.appendChild(i),n.addEventListener("click",()=>{this.setActiveVibe(null),this.setActiveTheme("auto"),this.themeCallbacks.forEach(o=>o("auto"))}),e.appendChild(n),this.themeSwatches.set("auto",n);for(const[o,r]of Pn){const a=document.createElement("button");a.className="visual-theme-swatch",a.title=r.name,a.style.background=tb(r.palette),a.addEventListener("click",()=>{this.setActiveVibe(null),this.setActiveTheme(o),this.themeCallbacks.forEach(c=>c(o))}),e.appendChild(a),this.themeSwatches.set(o,a)}return t.appendChild(e),t}buildPaletteSection(){const t=document.createElement("div");return t.className="visual-section",t.appendChild(this.buildSectionTitle("Palette")),this.paletteEditor=new xl(t),this.paletteEditor.onChange(e=>{this.paletteCallbacks.forEach(n=>n(e))}),t}buildModeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mode"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of Ky){const i=document.createElement("button");i.className="visual-pill"+(n.id===this.activeModeId?" visual-pill--active":""),i.textContent=n.label,i.addEventListener("click",()=>{this.setActiveVibe(null),this.setActiveMode(n.id),this.modeCallbacks.forEach(o=>o(n.id))}),e.appendChild(i),this.modeBtns.set(n.id,i)}return t.appendChild(e),t}buildMoodSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mood"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of Qy){const i=document.createElement("button");i.className="visual-pill visual-pill--mood"+(n.id===this.activeMoodId?" visual-pill--mood-active":""),i.textContent=n.label,i.addEventListener("click",()=>{this.setActiveVibe(null),this.setActiveMood(n.id),this.moodCallbacks.forEach(o=>o(n.id))}),e.appendChild(i),this.moodBtns.set(n.id,i)}return t.appendChild(e),t}buildSymmetrySection(){const t=[{id:0,label:"Off"},{id:1,label:"H-Mirror"},{id:2,label:"V-Mirror"},{id:3,label:"Radial 4"},{id:4,label:"Radial 6"},{id:5,label:"Radial 8"}],e=document.createElement("div");e.className="visual-section",e.appendChild(this.buildSectionTitle("Symmetry"));const n=document.createElement("div");n.className="visual-pill-row";let i=0,o=1;const r=new Map;for(const h of t){const u=document.createElement("button");u.className="visual-pill"+(h.id===0?" visual-pill--active":""),u.textContent=h.label,u.addEventListener("click",()=>{const p=r.get(i);p&&p.classList.remove("visual-pill--active"),i=h.id,u.classList.add("visual-pill--active"),this.symmetryCallbacks.forEach(d=>d(i,o))}),n.appendChild(u),r.set(h.id,u)}e.appendChild(n);const a=document.createElement("div");a.className="visual-slider-row",a.style.marginTop="6px";const c=document.createElement("input");c.type="range",c.className="visual-slider",c.min="0",c.max="100",c.step="1",c.value="100";const l=document.createElement("span");return l.className="visual-slider-readout",l.textContent="100%",c.addEventListener("input",()=>{o=parseInt(c.value,10)/100,l.textContent=`${Math.round(o*100)}%`,this.symmetryCallbacks.forEach(h=>h(i,o))}),a.appendChild(c),a.appendChild(l),e.appendChild(a),e}buildReactivitySection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Audio Reactivity"));const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("input");n.type="range",n.className="visual-slider",n.min="0",n.max="100",n.step="1",n.value="100",this.reactivitySlider=n;const i=document.createElement("span");return i.className="visual-slider-readout",i.textContent="100%",this.reactivityReadout=i,n.addEventListener("input",()=>{const o=parseInt(n.value,10);i.textContent=`${o}%`,this.reactivityCallbacks.forEach(r=>r(o/100))}),e.appendChild(n),e.appendChild(i),t.appendChild(e),t}setActiveTheme(t){const e=this.themeSwatches.get(this.activeThemeId);e&&e.classList.remove("visual-theme-swatch--active"),this.activeThemeId=t;const n=this.themeSwatches.get(t);n&&n.classList.add("visual-theme-swatch--active")}setActiveMode(t){const e=this.modeBtns.get(this.activeModeId);e&&e.classList.remove("visual-pill--active"),this.activeModeId=t;const n=this.modeBtns.get(t);n&&n.classList.add("visual-pill--active")}setActiveMood(t){const e=this.moodBtns.get(this.activeMoodId);e&&e.classList.remove("visual-pill--mood-active"),this.activeMoodId=t;const n=this.moodBtns.get(t);n&&n.classList.add("visual-pill--mood-active")}onThemeChange(t){this.themeCallbacks.push(t)}onModeChange(t){this.modeCallbacks.push(t)}onMoodPresetChange(t){this.moodCallbacks.push(t)}onReactivityChange(t){this.reactivityCallbacks.push(t)}onVibeChange(t){this.vibeCallbacks.push(t)}onPaletteChange(t){this.paletteCallbacks.push(t)}onSymmetryChange(t){this.symmetryCallbacks.push(t)}updateTheme(t){this.setActiveTheme(t)}updateMode(t){this.setActiveMode(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen),this.toggleBtn.setAttribute("aria-expanded",String(this.isOpen)),this.panel.setAttribute("aria-hidden",String(!this.isOpen))}injectStyles(){const t=document.createElement("style");t.textContent=`
      #visual-toggle {
        position: fixed;
        left: 0;
        top: 45%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-left: none;
        border-radius: 0 8px 8px 0;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #visual-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
      }

      #visual-panel {
        position: fixed;
        left: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-right: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: 4px 0 40px rgba(26, 58, 138, 0.15), inset -1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #visual-panel.open {
        transform: translateX(0);
      }

      .visual-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .visual-content {
        flex: 1;
        overflow-y: auto;
        padding: 4px 0 16px;
      }

      .visual-section {
        padding: 12px 16px 8px;
      }

      .visual-section-title {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.55);
        margin-bottom: 8px;
      }

      /* ── Vibe Tiles ─────────────────────────────── */

      .visual-vibe-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 5px;
      }

      .visual-vibe-tile {
        position: relative;
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1px solid rgba(196, 164, 65, 0.08);
        background: linear-gradient(135deg, rgba(10, 14, 31, 0.5) 0%, rgba(16, 20, 42, 0.3) 100%);
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        text-align: left;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        overflow: hidden;
      }
      /* Subtle top edge shimmer line */
      .visual-vibe-tile::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(196, 164, 65, 0.15), transparent);
        transition: opacity 0.3s;
        opacity: 0;
      }
      .visual-vibe-tile:hover::before {
        opacity: 1;
      }
      .visual-vibe-tile:hover {
        border-color: rgba(196, 164, 65, 0.25);
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.06) 0%, rgba(10, 14, 31, 0.5) 100%);
        color: rgba(255, 255, 255, 0.85);
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
        transform: translateY(-1px);
      }
      .visual-vibe-tile--active {
        border-color: rgba(196, 164, 65, 0.45);
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.1) 0%, rgba(26, 58, 138, 0.08) 100%);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 16px rgba(196, 164, 65, 0.12), 0 2px 8px rgba(0, 0, 0, 0.3);
      }
      .visual-vibe-tile--active::before {
        opacity: 1;
        background: linear-gradient(90deg, transparent, rgba(196, 164, 65, 0.4), transparent);
      }
      .visual-vibe-tile:active {
        transform: scale(0.97);
        transition-duration: 0.1s;
      }
      .visual-vibe-emoji {
        font-size: 15px;
        line-height: 1;
        flex-shrink: 0;
        filter: grayscale(0.3);
        transition: filter 0.3s;
      }
      .visual-vibe-tile:hover .visual-vibe-emoji,
      .visual-vibe-tile--active .visual-vibe-emoji {
        filter: grayscale(0);
      }
      .visual-vibe-label {
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ── Theme Swatches ─────────────────────────── */

      .visual-theme-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .visual-theme-swatch {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        position: relative;
        transition: border-color 0.2s, transform 0.15s;
        flex-shrink: 0;
      }
      .visual-theme-swatch:hover {
        transform: scale(1.15);
        border-color: rgba(196, 164, 65, 0.4);
      }
      .visual-theme-swatch--active {
        border-color: rgba(196, 164, 65, 0.8);
      }
      .visual-theme-auto-label {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
        pointer-events: none;
      }

      /* ── Pill Buttons (Modes & Moods) ───────────── */

      .visual-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }

      .visual-pill {
        padding: 4px 9px;
        border-radius: 12px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        background: transparent;
        color: rgba(255, 255, 255, 0.55);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.72rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .visual-pill:hover {
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .visual-pill--active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
      }

      /* Mood-specific glow for active state */
      .visual-pill--mood-active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.25);
      }

      /* ── Reactivity Slider ──────────────────────── */

      .visual-slider-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .visual-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .visual-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .visual-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .visual-slider::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }
      .visual-slider::-moz-range-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        border: none;
      }

      .visual-slider-readout {
        font-size: 0.75rem;
        color: rgba(196, 164, 65, 0.7);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `,document.head.appendChild(t)}}function Ke(s,t,e){return s+(t-s)*e}class nb{constructor(){y(this,"slider");y(this,"container");y(this,"label");y(this,"value",.5);y(this,"callbacks",null);this.injectStyles(),this.container=document.createElement("div"),this.container.id="mood-conductor";const t=document.createElement("div");t.className="mood-conductor-label mood-conductor-top",t.textContent="Energy",this.container.appendChild(t),this.slider=document.createElement("input"),this.slider.type="range",this.slider.className="mood-conductor-slider",this.slider.min="0",this.slider.max="100",this.slider.step="1",this.slider.value="50",this.slider.orient="vertical",this.container.appendChild(this.slider);const e=document.createElement("div");e.className="mood-conductor-label mood-conductor-bottom",e.textContent="Calm",this.container.appendChild(e),this.label=document.createElement("div"),this.label.className="mood-conductor-readout",this.label.textContent="50%",this.container.appendChild(this.label),this.slider.addEventListener("input",()=>{this.value=parseInt(this.slider.value,10)/100,this.label.textContent=`${Math.round(this.value*100)}%`,this.apply()}),document.body.appendChild(this.container)}setCallbacks(t){this.callbacks=t}apply(){if(!this.callbacks)return;const t=this.value,e=Ke(60,160,t);this.callbacks.onTempoChange(e),this.callbacks.onParticleIntensity(Ke(.3,1.8,t)),this.callbacks.onReactivity(Ke(.2,1,t)),this.callbacks.onPostOverrides({bloomIntensity:Ke(.05,.5,t),vignetteStrength:Ke(.5,.2,t),chromaticAmount:Ke(0,.005,t),trailAmount:t<.3?Ke(.5,0,t/.3):0,anamorphicStreak:t>.6?Ke(0,.3,(t-.6)/.4):0})}injectStyles(){const t=document.createElement("style");t.textContent=`
      #mood-conductor {
        position: fixed;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 12px 6px;
        background: rgba(5, 8, 16, 0.5);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(196, 164, 65, 0.1);
        border-radius: 20px;
      }

      .mood-conductor-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.6rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.45);
        writing-mode: horizontal-tb;
      }

      .mood-conductor-readout {
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.65rem;
        color: rgba(196, 164, 65, 0.6);
        font-variant-numeric: tabular-nums;
      }

      .mood-conductor-slider {
        writing-mode: vertical-lr;
        direction: rtl;
        -webkit-appearance: slider-vertical;
        appearance: slider-vertical;
        width: 4px;
        height: 140px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .mood-conductor-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.3);
      }
      .mood-conductor-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .mood-conductor-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }

      .obs-mode #mood-conductor { display: none !important; }
    `,document.head.appendChild(t)}}class Na{constructor(){y(this,"current","viewer");y(this,"listeners",[]);y(this,"queryParams");this.queryParams=Na.parseQueryParams(),this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}static parseQueryParams(){const t=new URLSearchParams(window.location.search);return{obs:t.has("obs")||t.has("stream")||t.has("clean"),bg:t.get("bg"),composition:t.get("c")}}parseHash(){const t=window.location.hash;return t==="#/editor"?"editor":t==="#/playground"?"playground":t==="#/gallery"?"gallery":"viewer"}getRoute(){return this.current}getQueryParams(){return this.queryParams}isOBSMode(){return this.queryParams.obs}navigate(t){t==="editor"?window.location.hash="#/editor":t==="playground"?window.location.hash="#/playground":t==="gallery"?window.location.hash="#/gallery":window.location.hash="#/"}onChange(t){this.listeners.push(t)}}const Lo={ambient:["drift","glow","haze","vapor","echo","shimmer","dissolve","breath","space","void","mist","aether","silk","aurora","nebula","tide"],jazz:["groove","swing","blue","soul","smooth","cool","riff","vibe","sway","brass","mellow","midnight","smoke","velvet","rhythm","pulse"],electronic:["pulse","grid","wave","sync","beam","flux","neon","code","signal","surge","arc","spark","glitch","byte","volt","phase"],classical:["grace","bloom","rise","fall","arch","throne","crown","light","shadow","dawn","dusk","silk","marble","golden","crystal","eternal"],"hip-hop":["flow","beat","fire","gold","crown","rise","grind","shine","hustle","dream","power","street","anthem","legend","throne","glory"],rock:["roar","thunder","flame","steel","storm","fury","crash","wild","rebel","rage","blaze","howl","shadow","edge","ignite","surge"],world:["earth","sky","river","root","seed","wind","stone","fire","ocean","moon","sun","rain","desert","forest","spirit","dream"],default:["sound","light","wave","flow","dream","echo","pulse","glow","drift","spark","rise","fall","bloom","fade","breathe","dance"]};function wl(s){const t=s.toLowerCase();for(const e of Object.keys(Lo))if(t.includes(e))return Lo[e];return Lo.default}const kl=30;class sb{constructor(){y(this,"container");y(this,"words",[]);y(this,"activeCount",0);y(this,"enabled",!1);y(this,"mode","rain");y(this,"paletteColors",["rgba(196, 164, 65, 0.8)","rgba(65, 105, 225, 0.7)","rgba(200, 200, 200, 0.6)"]);this.injectStyles(),this.container=document.createElement("div"),this.container.id="word-rain-overlay",document.body.appendChild(this.container),this.words=wl("default")}setEnabled(t){this.enabled=t,this.container.style.display=t?"block":"none"}setMode(t){this.mode=t}setGenre(t){this.words=wl(t)}setCustomWords(t){t.length>0&&(this.words=t)}setPaletteColors(t){this.paletteColors=t.map(e=>`rgba(${Math.round(e[0]*255)}, ${Math.round(e[1]*255)}, ${Math.round(e[2]*255)}, 0.7)`)}onBeat(t){if(!this.enabled||this.activeCount>=kl)return;const e=Math.min(3,1+Math.floor(t*2));for(let n=0;n<e;n++)this.spawnWord()}spawnWord(){if(this.activeCount>=kl)return;const t=this.words[Math.floor(Math.random()*this.words.length)],e=document.createElement("span");e.className=`word-rain-word word-rain-${this.mode}`,e.textContent=t.toUpperCase();const n=this.paletteColors[Math.floor(Math.random()*this.paletteColors.length)];switch(e.style.color=n,e.style.fontSize=`${.7+Math.random()*1.2}rem`,e.style.fontWeight=Math.random()>.5?"700":"300",e.style.opacity=`${.3+Math.random()*.5}`,this.mode){case"rain":e.style.left=`${5+Math.random()*90}%`,e.style.top="-5%";break;case"float":e.style.left=`${5+Math.random()*90}%`,e.style.bottom="-5%";break;case"burst":e.style.left="50%",e.style.top="50%",e.style.transform="translate(-50%, -50%)",e.style.setProperty("--dx",`${(Math.random()-.5)*100}vw`),e.style.setProperty("--dy",`${(Math.random()-.5)*100}vh`);break;case"wave":e.style.left="-10%",e.style.top=`${20+Math.random()*60}%`;break}const i=2+Math.random()*3;e.style.animationDuration=`${i}s`,this.container.appendChild(e),this.activeCount++;let o=!1;e.addEventListener("animationend",()=>{o||(o=!0,e.remove(),this.activeCount--)}),setTimeout(()=>{o||(o=!0,e.parentNode&&e.remove(),this.activeCount--)},(i+.5)*1e3)}injectStyles(){if(document.getElementById("word-rain-styles"))return;const t=document.createElement("style");t.id="word-rain-styles",t.textContent=`
      #word-rain-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 4;
        overflow: hidden;
        display: none;
      }

      .word-rain-word {
        position: absolute;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        white-space: nowrap;
        pointer-events: none;
        text-shadow: 0 0 12px currentColor;
      }

      /* Rain: fall from top */
      .word-rain-rain {
        animation: wordRainFall linear forwards;
      }
      @keyframes wordRainFall {
        0% { transform: translateY(0); opacity: 0.6; }
        20% { opacity: 0.8; }
        80% { opacity: 0.4; }
        100% { transform: translateY(110vh); opacity: 0; }
      }

      /* Float: rise from bottom */
      .word-rain-float {
        animation: wordRainFloat ease-out forwards;
      }
      @keyframes wordRainFloat {
        0% { transform: translateY(0); opacity: 0.5; }
        30% { opacity: 0.7; }
        100% { transform: translateY(-120vh); opacity: 0; }
      }

      /* Burst: center outward */
      .word-rain-burst {
        animation: wordRainBurst ease-out forwards;
      }
      @keyframes wordRainBurst {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
        100% {
          transform: translate(
            calc(-50% + var(--dx, 0px)),
            calc(-50% + var(--dy, 0px))
          ) scale(1.5);
          opacity: 0;
        }
      }

      /* Wave: left to right sine */
      .word-rain-wave {
        animation: wordRainWave linear forwards;
      }
      @keyframes wordRainWave {
        0% { transform: translateX(0) translateY(0); opacity: 0.6; }
        25% { transform: translateX(30vw) translateY(-3vh); opacity: 0.8; }
        50% { transform: translateX(60vw) translateY(3vh); opacity: 0.7; }
        75% { transform: translateX(90vw) translateY(-2vh); opacity: 0.4; }
        100% { transform: translateX(120vw) translateY(0); opacity: 0; }
      }

      .obs-mode #word-rain-overlay { display: none !important; }
    `,document.head.appendChild(t)}}const iu=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function ib(s){const t=Math.floor(s/12)-1;return`${iu[s%12]}${t}`}function ob(s){const t=Math.floor(s/12)-1;return`${iu[s%12]}${t}`}class rb{constructor(){y(this,"active",!1);y(this,"canvas",null);y(this,"synth",null);y(this,"instrumentType","synth");y(this,"scalePitches",[]);y(this,"noteCallbacks",[]);y(this,"toggleBtn");y(this,"labelEl");y(this,"isPointerDown",!1);y(this,"lastPitch",-1);y(this,"lastTriggerTime",0);y(this,"trackId","__theremin__");y(this,"handlePointerDown");y(this,"handlePointerMove");y(this,"handlePointerUp");y(this,"handlePointerLeave");this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="theremin-toggle",this.toggleBtn.title="Fractal Touch Theremin",this.toggleBtn.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2v4"/>
      <path d="M12 18v4"/>
      <circle cx="12" cy="12" r="4"/>
      <path d="M4.93 4.93l2.83 2.83"/>
      <path d="M16.24 16.24l2.83 2.83"/>
      <path d="M2 12h4"/>
      <path d="M18 12h4"/>
      <path d="M4.93 19.07l2.83-2.83"/>
      <path d="M16.24 7.76l2.83-2.83"/>
    </svg>`,this.toggleBtn.addEventListener("click",()=>this.toggle()),this.labelEl=document.createElement("div"),this.labelEl.id="theremin-label",this.labelEl.style.display="none",document.body.appendChild(this.labelEl),this.handlePointerDown=this.onPointerDown.bind(this),this.handlePointerMove=this.onPointerMove.bind(this),this.handlePointerUp=this.onPointerUp.bind(this),this.handlePointerLeave=this.onPointerUp.bind(this)}getToggleButton(){return this.toggleBtn}setCanvas(t){this.canvas&&this.active&&this.detachCanvasListeners(this.canvas),this.canvas=t,this.active&&this.attachCanvasListeners(t)}setInstrument(t,e){this.synth=t,this.instrumentType=e}setScale(t){this.scalePitches=t}onNoteEmit(t){this.noteCallbacks.push(t)}isActive(){return this.active}toggle(){this.active=!this.active,this.toggleBtn.classList.toggle("theremin-active",this.active),this.canvas&&(this.active?(this.attachCanvasListeners(this.canvas),this.canvas.style.cursor="crosshair"):(this.detachCanvasListeners(this.canvas),this.canvas.style.cursor="",this.labelEl.style.display="none",this.isPointerDown=!1))}attachCanvasListeners(t){t.addEventListener("pointerdown",this.handlePointerDown),t.addEventListener("pointermove",this.handlePointerMove),t.addEventListener("pointerup",this.handlePointerUp),t.addEventListener("pointerleave",this.handlePointerLeave)}detachCanvasListeners(t){t.removeEventListener("pointerdown",this.handlePointerDown),t.removeEventListener("pointermove",this.handlePointerMove),t.removeEventListener("pointerup",this.handlePointerUp),t.removeEventListener("pointerleave",this.handlePointerLeave)}onPointerDown(t){this.active&&(t.preventDefault(),this.isPointerDown=!0,this.lastPitch=-1,this.triggerFromEvent(t))}onPointerMove(t){!this.active||!this.isPointerDown||(t.preventDefault(),this.triggerFromEvent(t))}onPointerUp(t){if(this.active&&(t.preventDefault(),this.isPointerDown=!1,this.lastPitch=-1,this.labelEl.style.display="none",this.synth&&!at(this.synth)&&!_r(this.synth)))try{this.synth.releaseAll()}catch{}}triggerFromEvent(t){if(!this.canvas||this.scalePitches.length===0)return;const e=this.canvas.getBoundingClientRect(),n=Math.max(0,Math.min(1,(t.clientX-e.left)/e.width)),i=Math.max(0,Math.min(1,(t.clientY-e.top)/e.height)),o=this.pitchFromNormX(n),r=Math.round(30+(1-i)*97),a=performance.now();if(o===this.lastPitch&&a-this.lastTriggerTime<60){this.updateLabel(t.clientX,t.clientY,o);return}this.lastPitch=o,this.lastTriggerTime=a,this.triggerSynthNote(o,r);const c={pitch:o,startBeat:1,duration:.25,velocity:r,trackId:this.trackId};this.noteCallbacks.forEach(l=>l(c)),this.updateLabel(t.clientX,t.clientY,o)}pitchFromNormX(t){if(this.scalePitches.length===0)return 60;const e=this.scalePitches,n=e[0],i=e.map(h=>h-n),o=[],r=2,a=7;for(let h=r;h<=a;h++){const u=h*12+n%12;for(const p of i){const d=u+p;d>=24&&d<=108&&o.push(d)}}const c=[...new Set(o)].sort((h,u)=>h-u);if(c.length===0)return 60;const l=Math.round(t*(c.length-1));return c[Math.max(0,Math.min(c.length-1,l))]}triggerSynthNote(t,e){if(!this.synth)return;const n=ib(t),i=e/127;try{if(at(this.synth))if(t<=40)this.synth.membrane.triggerAttackRelease(n,"16n",void 0,i);else if(t<=53)this.synth.noise.triggerAttackRelease("16n",void 0,i);else{const o=Gh(t,"midi").toFrequency();this.synth.metal.triggerAttackRelease(o,"16n",void 0,i)}else _r(this.synth)?this.synth.triggerAttack(n):this.synth.triggerAttackRelease(n,"8n",void 0,i)}catch{}}updateLabel(t,e,n){const i=ob(n);this.labelEl.textContent=i,this.labelEl.style.display="block",this.labelEl.style.left=`${t+16}px`,this.labelEl.style.top=`${e-28}px`}injectStyles(){if(document.getElementById("theremin-styles"))return;const t=document.createElement("style");t.id="theremin-styles",t.textContent=`
      #theremin-toggle {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 11px;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #theremin-toggle svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
      }

      #theremin-toggle:hover svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #theremin-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #theremin-toggle:active {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #theremin-toggle.theremin-active {
        background: rgba(196, 164, 65, 0.12);
        border-color: rgba(196, 164, 65, 0.5);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 16px rgba(196, 164, 65, 0.25),
                    inset 0 0 8px rgba(196, 164, 65, 0.08);
      }

      #theremin-toggle.theremin-active svg {
        opacity: 1;
        filter: drop-shadow(0 0 4px rgba(196, 164, 65, 0.5));
      }

      @keyframes thereminPulse {
        0%, 100% { box-shadow: 0 0 16px rgba(196, 164, 65, 0.25), inset 0 0 8px rgba(196, 164, 65, 0.08); }
        50% { box-shadow: 0 0 24px rgba(196, 164, 65, 0.4), inset 0 0 12px rgba(196, 164, 65, 0.12); }
      }

      #theremin-toggle.theremin-active {
        animation: thereminPulse 2s ease-in-out infinite;
      }

      #theremin-label {
        position: fixed;
        z-index: 200;
        pointer-events: none;
        padding: 3px 8px;
        border-radius: 6px;
        background: rgba(5, 8, 16, 0.85);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(196, 164, 65, 0.25);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        white-space: nowrap;
        text-shadow: 0 0 6px rgba(196, 164, 65, 0.3);
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4),
                    0 0 8px rgba(196, 164, 65, 0.1);
        transition: opacity 0.15s;
      }

      .obs-mode #theremin-toggle { display: none !important; }
      .obs-mode #theremin-label { display: none !important; }
    `,document.head.appendChild(t)}}class ab{constructor(){y(this,"overlay",null);y(this,"styleEl",null);y(this,"resolve",null);y(this,"onKeyHandler",null);this.injectStyles()}show(t,e,n){return this.destroy(),new Promise(i=>{this.resolve=i,this.overlay=document.createElement("div"),this.overlay.className="remix-modal-overlay",this.overlay.addEventListener("click",C=>{C.target===this.overlay&&this.close("cancel")});const o=document.createElement("div");o.className="remix-modal";const r=document.createElement("div");r.className="remix-modal-header";const a=document.createElement("h2");a.className="remix-modal-title",a.textContent="Remix Preview",r.appendChild(a);const c=document.createElement("div");c.className="remix-modal-subtitle";const l=t.metadata.title||"Untitled",h=e.metadata.title||"Untitled Remix";c.textContent=`${l}  →  ${h}`,r.appendChild(c),o.appendChild(r);const u=document.createElement("div");u.className="remix-modal-body";const p=document.createElement("div");p.className="remix-modal-summary-label",p.textContent="Changes",u.appendChild(p);const d=document.createElement("ul");d.className="remix-modal-change-list";for(const C of n){const E=document.createElement("li");E.className="remix-modal-change-item";const S=document.createElement("span");S.className="remix-modal-change-icon",S.textContent=this.getChangeIcon(C),E.appendChild(S);const M=document.createElement("span");M.className="remix-modal-change-text",M.textContent=C,E.appendChild(M),d.appendChild(E)}u.appendChild(d);const m=document.createElement("div");m.className="remix-modal-meta";const b=document.createElement("span");b.className="remix-modal-meta-item",b.textContent=`${e.metadata.tempo} BPM`,m.appendChild(b);const g=document.createElement("span");g.className="remix-modal-meta-item",g.textContent=`${e.metadata.key.root} ${e.metadata.key.mode}`,m.appendChild(g);const f=document.createElement("span");f.className="remix-modal-meta-item",f.textContent=`${e.tracks.length} tracks`,m.appendChild(f);const _=e.tracks.reduce((C,E)=>C+E.notes.length,0),k=document.createElement("span");k.className="remix-modal-meta-item",k.textContent=`${_} notes`,m.appendChild(k),u.appendChild(m),o.appendChild(u);const v=document.createElement("div");v.className="remix-modal-footer";const w=document.createElement("button");w.className="remix-modal-btn remix-modal-btn--cancel",w.textContent="Cancel",w.addEventListener("click",()=>this.close("cancel"));const T=document.createElement("button");T.className="remix-modal-btn remix-modal-btn--retry",T.textContent="Try Again",T.addEventListener("click",()=>this.close("retry"));const x=document.createElement("button");x.className="remix-modal-btn remix-modal-btn--accept",x.textContent="Accept",x.addEventListener("click",()=>this.close("accept")),v.appendChild(w),v.appendChild(T),v.appendChild(x),o.appendChild(v),this.overlay.appendChild(o),document.body.appendChild(this.overlay),requestAnimationFrame(()=>{this.overlay&&this.overlay.classList.add("remix-modal-overlay--visible")}),this.onKeyHandler=C=>{C.key==="Escape"&&this.close("cancel")},document.addEventListener("keydown",this.onKeyHandler)})}close(t){if(this.resolve){const e=this.resolve;if(this.resolve=null,this.overlay){let n=!1;this.overlay.classList.remove("remix-modal-overlay--visible"),this.overlay.addEventListener("transitionend",()=>{n||(n=!0,this.destroy(),e(t))},{once:!0}),setTimeout(()=>{n||(n=!0,this.destroy(),e(t))},400)}else this.destroy(),e(t)}}destroy(){this.onKeyHandler&&(document.removeEventListener("keydown",this.onKeyHandler),this.onKeyHandler=null),this.overlay&&this.overlay.parentNode&&this.overlay.parentNode.removeChild(this.overlay),this.overlay=null,this.resolve=null}getChangeIcon(t){const e=t.toLowerCase();return e.startsWith("tempo")?"♪":e.startsWith("key")?"♭":e.startsWith("track")?"↔":e.includes("velocity")?"▲":e.includes("pitch")?"↕":e.includes("duration")?"⏩":e.includes("articulation")?"✧":"•"}injectStyles(){document.getElementById("remix-modal-styles")||(this.styleEl=document.createElement("style"),this.styleEl.id="remix-modal-styles",this.styleEl.textContent=`
      /* ── Overlay ─────────────────────────────────────────── */

      .remix-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0);
        backdrop-filter: blur(0px);
        -webkit-backdrop-filter: blur(0px);
        transition: background 0.3s ease, backdrop-filter 0.3s ease, -webkit-backdrop-filter 0.3s ease;
      }

      .remix-modal-overlay--visible {
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      /* ── Modal Container ─────────────────────────────────── */

      .remix-modal {
        position: relative;
        width: 420px;
        max-width: calc(100vw - 40px);
        max-height: calc(100vh - 80px);
        display: flex;
        flex-direction: column;
        background: rgba(5, 8, 16, 0.85);
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 16px;
        box-shadow:
          0 24px 80px rgba(0, 0, 0, 0.6),
          0 0 1px rgba(196, 164, 65, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        overflow: hidden;
        transform: scale(0.92) translateY(20px);
        opacity: 0;
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
      }

      .remix-modal-overlay--visible .remix-modal {
        transform: scale(1) translateY(0);
        opacity: 1;
      }

      /* Decorative top edge line */
      .remix-modal::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(196, 164, 65, 0.4), transparent);
        pointer-events: none;
      }

      /* ── Header ──────────────────────────────────────────── */

      .remix-modal-header {
        padding: 24px 28px 16px;
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .remix-modal-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.85);
      }

      .remix-modal-subtitle {
        margin-top: 6px;
        font-size: 0.82rem;
        color: rgba(255, 255, 255, 0.45);
        letter-spacing: 0.03em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ── Body / Summary ──────────────────────────────────── */

      .remix-modal-body {
        flex: 1;
        overflow-y: auto;
        padding: 20px 28px;
      }

      .remix-modal-summary-label {
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.5);
        margin-bottom: 12px;
      }

      .remix-modal-change-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .remix-modal-change-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        background: rgba(196, 164, 65, 0.03);
        border: 1px solid rgba(196, 164, 65, 0.06);
        transition: background 0.2s;
      }

      .remix-modal-change-item:hover {
        background: rgba(196, 164, 65, 0.07);
      }

      .remix-modal-change-icon {
        flex-shrink: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
        color: rgba(196, 164, 65, 0.7);
        background: rgba(196, 164, 65, 0.08);
        border-radius: 50%;
      }

      .remix-modal-change-text {
        font-size: 0.82rem;
        line-height: 1.4;
        color: rgba(255, 255, 255, 0.72);
      }

      /* ── Metadata bar ────────────────────────────────────── */

      .remix-modal-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid rgba(196, 164, 65, 0.06);
      }

      .remix-modal-meta-item {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.06em;
        padding: 3px 10px;
        border-radius: 10px;
        background: rgba(196, 164, 65, 0.06);
        border: 1px solid rgba(196, 164, 65, 0.1);
        color: rgba(196, 164, 65, 0.65);
        white-space: nowrap;
      }

      /* ── Footer / Buttons ────────────────────────────────── */

      .remix-modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 16px 28px 20px;
        border-top: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .remix-modal-btn {
        padding: 8px 20px;
        border-radius: 8px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        background: transparent;
        color: rgba(255, 255, 255, 0.6);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
      }

      .remix-modal-btn:hover {
        color: rgba(255, 255, 255, 0.9);
      }

      .remix-modal-btn:active {
        transform: scale(0.97);
        transition-duration: 0.08s;
      }

      /* Cancel */
      .remix-modal-btn--cancel {
        border-color: rgba(255, 255, 255, 0.1);
      }
      .remix-modal-btn--cancel:hover {
        border-color: rgba(255, 255, 255, 0.25);
        background: rgba(255, 255, 255, 0.04);
      }

      /* Try Again */
      .remix-modal-btn--retry {
        border-color: rgba(196, 164, 65, 0.25);
        color: rgba(196, 164, 65, 0.7);
      }
      .remix-modal-btn--retry:hover {
        border-color: rgba(196, 164, 65, 0.5);
        background: rgba(196, 164, 65, 0.08);
        color: rgba(196, 164, 65, 0.95);
      }

      /* Accept */
      .remix-modal-btn--accept {
        border-color: rgba(196, 164, 65, 0.4);
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.12) 0%, rgba(196, 164, 65, 0.06) 100%);
        color: rgba(196, 164, 65, 0.9);
        box-shadow: 0 0 12px rgba(196, 164, 65, 0.08);
      }
      .remix-modal-btn--accept:hover {
        border-color: rgba(196, 164, 65, 0.6);
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.2) 0%, rgba(196, 164, 65, 0.1) 100%);
        color: rgba(196, 164, 65, 1);
        box-shadow: 0 0 20px rgba(196, 164, 65, 0.15);
      }
      /* Subtle shine on accept button */
      .remix-modal-btn--accept::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(196, 164, 65, 0.3), transparent);
        pointer-events: none;
      }

      /* ── Scrollbar styling ───────────────────────────────── */

      .remix-modal-body::-webkit-scrollbar {
        width: 4px;
      }
      .remix-modal-body::-webkit-scrollbar-track {
        background: transparent;
      }
      .remix-modal-body::-webkit-scrollbar-thumb {
        background: rgba(196, 164, 65, 0.15);
        border-radius: 2px;
      }
      .remix-modal-body::-webkit-scrollbar-thumb:hover {
        background: rgba(196, 164, 65, 0.3);
      }
    `,document.head.appendChild(this.styleEl))}}class lb{constructor(){y(this,"canvas",null);y(this,"stream",null);y(this,"recorder",null);y(this,"chunks",[]);y(this,"capturing",!1);y(this,"bufferDuration",15e3);y(this,"recordStartTime",0);y(this,"toggleBtn",null);y(this,"saveBtn",null);y(this,"saveLabelEl",null);y(this,"saveLabelTimer",null);y(this,"onSaveCallback",null);this.injectStyles()}setCanvas(t){const e=this.capturing;e&&this.stopCapture(),this.canvas=t,e&&this.startCapture()}startCapture(){if(this.capturing||!this.canvas)return;this.capturing=!0,this.stream=this.canvas.captureStream(30);const t=this.getSupportedMimeType();this.recorder=new MediaRecorder(this.stream,{mimeType:t,videoBitsPerSecond:5e6}),this.chunks=[],this.recordStartTime=Date.now(),this.recorder.ondataavailable=e=>{if(e.data.size>0){this.chunks.push({data:e.data,timestamp:Date.now()});const n=Date.now()-this.bufferDuration;for(;this.chunks.length>1&&this.chunks[0].timestamp<n;)this.chunks.shift()}this.updateButtonStates()},this.recorder.start(1e3),this.updateButtonStates()}stopCapture(){this.capturing&&(this.capturing=!1,this.recorder&&this.recorder.state!=="inactive"&&this.recorder.stop(),this.stream&&this.stream.getTracks().forEach(t=>t.stop()),this.recorder=null,this.stream=null,this.updateButtonStates())}isCapturing(){return this.capturing}getBufferDuration(){if(this.chunks.length===0)return 0;const t=this.chunks[0].timestamp,e=this.chunks[this.chunks.length-1].timestamp;return Math.min(this.bufferDuration/1e3,(e-t+1e3)/1e3)}async saveMoment(){if(this.chunks.length===0||(this.recorder&&this.recorder.state==="recording"&&(this.recorder.requestData(),await new Promise(n=>setTimeout(n,150))),this.chunks.length===0))return null;const t=this.getSupportedMimeType();return new Blob(this.chunks.map(n=>n.data),{type:t})}onSave(t){this.onSaveCallback=t}getToggleButton(){if(this.toggleBtn)return this.toggleBtn;const t=document.createElement("button");t.id="moment-capture-toggle",t.title="Start recording buffer (Moment Capture)";const e=document.createElement("span");e.className="moment-rec-dot";const n=document.createElement("span");return n.className="moment-rec-label",n.textContent="REC",t.appendChild(e),t.appendChild(n),t.addEventListener("click",()=>{this.capturing?this.stopCapture():this.startCapture(),this.updateButtonStates()}),this.toggleBtn=t,t}getSaveButton(){if(this.saveBtn)return this.saveBtn;const t=document.createElement("button");t.id="moment-save-btn",t.disabled=!0,t.title="Save the last 15 seconds as a video clip",t.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>`;const e=document.createElement("span");return e.className="moment-save-label",e.textContent="Save 0s",t.appendChild(e),this.saveLabelEl=e,t.addEventListener("click",async()=>{if(this.chunks.length===0)return;t.classList.add("moment-saving");const n=await this.saveMoment();if(!n){t.classList.remove("moment-saving");return}this.onSaveCallback&&this.onSaveCallback(n),this.downloadBlob(n),t.classList.remove("moment-saving")}),this.saveBtn=t,this.startLabelUpdater(),t}destroy(){this.stopCapture(),this.saveLabelTimer!==null&&(clearInterval(this.saveLabelTimer),this.saveLabelTimer=null)}downloadBlob(t){const e=URL.createObjectURL(t),n=document.createElement("a");n.href=e;const i=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19),o=this.getFileExtension();n.download=`fractal-moment-${i}.${o}`,document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(e)}getFileExtension(){return this.getSupportedMimeType().includes("mp4")?"mp4":"webm"}getSupportedMimeType(){const t=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm","video/mp4"];for(const e of t)if(typeof MediaRecorder<"u"&&MediaRecorder.isTypeSupported(e))return e;return"video/webm"}updateButtonStates(){this.toggleBtn&&(this.toggleBtn.classList.toggle("moment-capture-active",this.capturing),this.toggleBtn.title=this.capturing?"Stop recording buffer":"Start recording buffer (Moment Capture)"),this.saveBtn&&(this.saveBtn.disabled=!this.capturing||this.chunks.length===0),this.updateSaveLabel()}updateSaveLabel(){if(!this.saveLabelEl)return;if(!this.capturing||this.chunks.length===0){this.saveLabelEl.textContent="Save 0s";return}const t=Math.round(this.getBufferDuration());this.saveLabelEl.textContent=`Save ${t}s`}startLabelUpdater(){this.saveLabelTimer===null&&(this.saveLabelTimer=window.setInterval(()=>{this.updateSaveLabel()},1e3))}injectStyles(){if(document.getElementById("moment-capture-styles"))return;const t=document.createElement("style");t.id="moment-capture-styles",t.textContent=`
      /* ── Toggle Button ─────────────────────────────── */

      #moment-capture-toggle {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 10px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #moment-capture-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-capture-toggle:active {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      /* ── Recording Dot ─────────────────────────────── */

      .moment-rec-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.4);
        transition: background 0.3s, box-shadow 0.3s;
        flex-shrink: 0;
      }

      .moment-rec-label {
        transition: color 0.3s;
      }

      /* ── Active (Recording) State ──────────────────── */

      #moment-capture-toggle.moment-capture-active {
        background: rgba(200, 60, 60, 0.1);
        border-color: rgba(200, 60, 60, 0.4);
        color: rgba(200, 60, 60, 0.9);
      }

      #moment-capture-toggle.moment-capture-active:hover {
        background: rgba(200, 60, 60, 0.15);
        border-color: rgba(200, 60, 60, 0.55);
        color: rgba(200, 60, 60, 1);
        box-shadow: 0 0 20px rgba(200, 60, 60, 0.25),
                    0 0 40px rgba(200, 60, 60, 0.1);
        text-shadow: 0 0 8px rgba(200, 60, 60, 0.3);
      }

      #moment-capture-toggle.moment-capture-active .moment-rec-dot {
        background: rgba(200, 60, 60, 0.9);
        box-shadow: 0 0 6px rgba(200, 60, 60, 0.5);
        animation: momentPulse 1s ease-in-out infinite;
      }

      @keyframes momentPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }

      /* ── Save Button ───────────────────────────────── */

      #moment-save-btn {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #moment-save-btn svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
        flex-shrink: 0;
      }

      #moment-save-btn:hover:not(:disabled) {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-save-btn:hover:not(:disabled) svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #moment-save-btn:active:not(:disabled) {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-save-btn:disabled {
        opacity: 0.3;
        cursor: default;
      }

      .moment-save-label {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      /* Saving animation */
      @keyframes momentSaveFlash {
        0% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
        15% { box-shadow: 0 0 24px 4px rgba(196, 164, 65, 0.5), inset 0 0 12px rgba(196, 164, 65, 0.3); }
        100% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
      }

      #moment-save-btn.moment-saving {
        animation: momentSaveFlash 0.6s ease-out;
        pointer-events: none;
      }

      /* ── OBS Mode: hide controls ───────────────────── */

      .obs-mode #moment-capture-toggle { display: none !important; }
      .obs-mode #moment-save-btn { display: none !important; }
    `,document.head.appendChild(t)}}const cb=60;class hb{constructor(){y(this,"el");y(this,"visible",!1);y(this,"frameTimes",[]);y(this,"frameStart",0);y(this,"fpsEl");y(this,"msEl");y(this,"particleEl");y(this,"particleCount",0);y(this,"stylesInjected",!1);this.el=document.createElement("div"),this.el.className="perf-monitor",this.el.style.display="none",this.fpsEl=document.createElement("span"),this.msEl=document.createElement("span"),this.particleEl=document.createElement("span"),this.el.appendChild(this.fpsEl),this.el.appendChild(this.msEl),this.el.appendChild(this.particleEl)}injectStyles(){if(this.stylesInjected)return;this.stylesInjected=!0;const t=document.createElement("style");t.textContent=`
      .perf-monitor {
        position: fixed;
        top: 8px;
        left: 8px;
        z-index: 200;
        background: rgba(0, 0, 0, 0.7);
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 6px;
        padding: 6px 10px;
        font-family: monospace;
        font-size: 11px;
        color: rgba(196, 164, 65, 0.8);
        pointer-events: none;
        display: flex;
        gap: 12px;
      }
    `,document.head.appendChild(t),document.body.appendChild(this.el)}toggle(){this.injectStyles(),this.visible=!this.visible,this.el.style.display=this.visible?"flex":"none"}beginFrame(){this.frameStart=performance.now()}endFrame(){if(!this.visible)return;const t=performance.now()-this.frameStart;this.frameTimes.push(t),this.frameTimes.length>cb&&this.frameTimes.shift();const e=this.frameTimes.reduce((i,o)=>i+o,0)/this.frameTimes.length,n=e>0?Math.round(1e3/e):0;this.fpsEl.textContent=`${n} FPS`,this.msEl.textContent=`${e.toFixed(1)} ms`,this.particleEl.textContent=`${this.particleCount} P`}setParticleCount(t){this.particleCount=t}isVisible(){return this.visible}}const ub="modulepreload",db=function(s){return"/"+s},Cl={},Yn=function(t,e,n){let i=Promise.resolve();if(e&&e.length>0){let r=function(l){return Promise.all(l.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const a=document.querySelector("meta[property=csp-nonce]"),c=(a==null?void 0:a.nonce)||(a==null?void 0:a.getAttribute("nonce"));i=r(e.map(l=>{if(l=db(l),l in Cl)return;Cl[l]=!0;const h=l.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${l}"]${u}`))return;const p=document.createElement("link");if(p.rel=h?"stylesheet":ub,h||(p.as="script"),p.crossOrigin="",p.href=l,c&&p.setAttribute("nonce",c),document.head.appendChild(p),h)return new Promise((d,m)=>{p.addEventListener("load",d),p.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${l}`)))})}))}function o(r){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=r,window.dispatchEvent(a),!a.defaultPrevented)throw r}return i.then(r=>{for(const a of r||[])a.status==="rejected"&&o(a.reason);return t().catch(o)})},El={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D"};function pb(s,t){s.innerHTML="",s.setAttribute("role","toolbar"),s.setAttribute("aria-label","Playback and composition controls");const e=document.createElement("style");e.textContent=`
    :root {
      --akasha-gold: rgba(196, 164, 65, 1);
      --akasha-gold-dim: rgba(196, 164, 65, 0.5);
      --akasha-gold-glow: rgba(196, 164, 65, 0.3);
      --akasha-blue: rgba(26, 58, 138, 1);
      --akasha-blue-glow: rgba(65, 105, 225, 0.4);
      --akasha-void: rgba(5, 8, 16, 0.7);
      --akasha-glass: rgba(10, 14, 31, 0.5);
    }

    @keyframes statusPulse {
      0%, 100% { box-shadow: 0 0 6px var(--akasha-gold-glow); }
      50% { box-shadow: 0 0 12px var(--akasha-gold-glow); }
    }

    #controls button {
      background: var(--akasha-glass);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: var(--akasha-gold-dim);
      border-radius: 24px;
      padding: 8px 20px;
      font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      backdrop-filter: blur(12px);
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    #controls button:hover:not(:disabled) {
      background: rgba(196, 164, 65, 0.08);
      border-color: rgba(196, 164, 65, 0.35);
      color: var(--akasha-gold);
      box-shadow: 0 0 20px var(--akasha-gold-glow), 0 0 40px rgba(65, 105, 225, 0.15);
      text-shadow: 0 0 8px var(--akasha-gold-glow);
    }

    #controls button:active:not(:disabled) {
      transform: scale(0.97);
      box-shadow: 0 0 10px var(--akasha-gold-glow);
    }

    #controls button:disabled {
      opacity: 0.35;
      border-color: rgba(196, 164, 65, 0.08);
      cursor: default;
    }

    .screenshot-btn {
      padding: 8px 10px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }
    .screenshot-btn svg {
      opacity: 0.7;
      transition: opacity 0.3s, transform 0.3s;
    }
    .screenshot-btn:hover svg {
      opacity: 1;
      transform: scale(1.1);
    }

    @keyframes screenshotFlash {
      0% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
      15% { box-shadow: 0 0 24px 4px rgba(196, 164, 65, 0.5), inset 0 0 12px rgba(196, 164, 65, 0.3); }
      100% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
    }
    .screenshot-btn.screenshot-flash {
      animation: screenshotFlash 0.6s ease-out;
    }

    .share-btn {
      padding: 8px 10px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }
    .share-btn svg {
      opacity: 0.7;
      transition: opacity 0.3s, transform 0.3s;
    }
    .share-btn:hover svg {
      opacity: 1;
      transform: scale(1.1);
    }

    .share-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .share-modal {
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.25);
      border-radius: 16px;
      padding: 24px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 0 60px rgba(26, 58, 138, 0.2);
    }

    .share-modal h3 {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.8);
      margin-bottom: 16px;
    }

    .share-url-box {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
    }

    .share-url-box input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 8px 12px;
      color: rgba(196, 164, 65, 0.9);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      outline: none;
    }

    .share-url-box button {
      flex-shrink: 0;
    }

    .share-modal textarea {
      width: 100%;
      height: 120px;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 8px 12px;
      color: rgba(196, 164, 65, 0.9);
      font-family: monospace;
      font-size: 11px;
      resize: vertical;
      outline: none;
      margin-bottom: 12px;
    }

    .share-modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .controls-separator {
      width: 1px;
      height: 20px;
      background: rgba(196, 164, 65, 0.15);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
      display: inline-block;
      margin-right: 6px;
      transition: background 0.3s;
    }

    .status-dot.connected {
      background: var(--akasha-gold);
      animation: statusPulse 2s ease-in-out infinite;
    }

    .status-label {
      color: var(--akasha-gold-dim);
      font-size: 11px;
      font-family: 'Cormorant Garamond', serif;
      letter-spacing: 0.1em;
      margin-left: auto;
      display: flex;
      align-items: center;
    }

    .library-wrapper {
      position: relative;
    }

    .library-dropdown {
      position: absolute;
      bottom: calc(100% + 12px);
      left: 50%;
      transform: translateX(-50%);
      width: 340px;
      max-height: 420px;
      background: var(--akasha-void);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 12px;
      backdrop-filter: blur(20px);
      box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.5), 0 0 20px var(--akasha-gold-glow);
      display: flex;
      flex-direction: column;
      z-index: 100;
      overflow: hidden;
    }

    .library-save-section {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
    }

    .library-save-section input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 6px 10px;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .library-save-section input::placeholder {
      color: var(--akasha-gold-dim);
      opacity: 0.5;
    }

    .library-save-section input:focus {
      border-color: rgba(196, 164, 65, 0.4);
    }

    .library-save-section button {
      padding: 6px 14px !important;
      font-size: 10px !important;
      border-radius: 8px !important;
    }

    .library-list {
      overflow-y: auto;
      flex: 1;
      padding: 4px 0;
    }

    .library-list::-webkit-scrollbar {
      width: 4px;
    }

    .library-list::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    .library-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      transition: background 0.2s;
    }

    .library-item:hover {
      background: rgba(196, 164, 65, 0.04);
    }

    .library-item-info {
      flex: 1;
      min-width: 0;
    }

    .library-item-name {
      font-weight: 700;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .library-item-meta {
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      opacity: 0.7;
    }

    .library-item-actions {
      display: flex;
      gap: 4px;
      flex-shrink: 0;
    }

    .library-item-actions button {
      padding: 4px 10px !important;
      font-size: 9px !important;
      border-radius: 6px !important;
    }

    .library-item-actions button.confirm-delete {
      border-color: rgba(200, 60, 60, 0.5) !important;
      color: rgba(200, 60, 60, 0.9) !important;
    }

    .library-item-actions button.confirm-delete:hover {
      background: rgba(200, 60, 60, 0.12) !important;
      box-shadow: 0 0 12px rgba(200, 60, 60, 0.2) !important;
    }

    .library-empty {
      text-align: center;
      padding: 20px;
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      opacity: 0.5;
    }
  `,document.head.appendChild(e);const n=document.createElement("button");n.textContent="Start Audio",n.setAttribute("aria-label","Start audio engine"),n.addEventListener("click",async()=>{await Eg(),n.textContent="Audio Ready",n.disabled=!0}),s.appendChild(n);const i=document.createElement("button");i.textContent="Play",i.setAttribute("aria-label","Play or pause composition"),i.addEventListener("click",()=>{t.onPlayPause(),i.textContent=t.isPlaying()?"Pause":"Play"}),s.appendChild(i);const o=document.createElement("button");o.textContent="Stop",o.setAttribute("aria-label","Stop playback"),o.addEventListener("click",()=>{t.onStop(),i.textContent="Play"}),s.appendChild(o);const r=document.createElement("span");r.className="controls-separator",s.appendChild(r);const a=document.createElement("button");a.textContent="Julia",a.setAttribute("aria-label","Cycle visualization mode");const c=()=>{const N=t.getCurrentMode();a.textContent=El[N]??N,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};c(),a.addEventListener("click",()=>{t.onCycleMode(),c()}),s.appendChild(a);const l=document.createElement("button");l.className="screenshot-btn",l.title="Capture fractal image",l.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="2" x2="15" y2="9.5"/>
    <line x1="21" y1="8" x2="14" y2="10"/>
    <line x1="19" y1="17" x2="13.5" y2="12"/>
    <line x1="12" y1="22" x2="9" y2="14.5"/>
    <line x1="3" y1="16" x2="10" y2="14"/>
    <line x1="5" y1="7" x2="10.5" y2="12"/>
  </svg>`,l.addEventListener("click",()=>{var N;l.classList.add("screenshot-flash"),setTimeout(()=>l.classList.remove("screenshot-flash"),600),(N=t.onScreenshot)==null||N.call(t)}),s.appendChild(l);const h=document.createElement("button");h.className="screenshot-btn controls-hide-mobile",h.title="Generate album art",h.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="2"/>
    <circle cx="9" cy="9" r="2"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>`,h.addEventListener("click",()=>{var N;h.classList.add("screenshot-flash"),setTimeout(()=>h.classList.remove("screenshot-flash"),600),(N=t.onAlbumArt)==null||N.call(t)}),s.appendChild(h);const u=document.createElement("button");u.className="screenshot-btn controls-hide-mobile",u.title="Export video",u.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <line x1="2" y1="8" x2="22" y2="8"/>
    <line x1="6" y1="4" x2="6" y2="8"/>
    <line x1="10" y1="4" x2="10" y2="8"/>
    <line x1="14" y1="4" x2="14" y2="8"/>
    <line x1="18" y1="4" x2="18" y2="8"/>
    <polygon points="10,12 10,18 16,15" fill="currentColor" stroke="none"/>
  </svg>`,u.addEventListener("click",()=>{var N;(N=t.onVideoExport)==null||N.call(t)}),s.appendChild(u);const p=document.createElement("button");p.className="share-btn",p.title="Share composition link",p.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>`,p.addEventListener("click",()=>{var N;(N=t.onShare)==null||N.call(t)}),s.appendChild(p);const d=document.createElement("button");d.className="screenshot-btn controls-hide-mobile",d.title="Remix composition",d.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="8" cy="16" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none"/>
  </svg>`,d.addEventListener("click",()=>{var N;(N=t.onRemix)==null||N.call(t)}),s.appendChild(d);const m=document.createElement("span");m.className="controls-separator",s.appendChild(m);const b=document.createElement("span");b.className="library-wrapper";const g=document.createElement("button");g.textContent="Library";const f=document.createElement("div");f.className="library-dropdown",f.style.display="none";const _=document.createElement("div");_.className="library-save-section";const k=document.createElement("input");k.type="text",k.placeholder="Composition name...";const v=document.createElement("button");v.textContent="Save",v.addEventListener("click",()=>{const N=k.value.trim();N&&(t.onSave(N),k.value="")}),k.addEventListener("keydown",N=>{N.key==="Enter"&&v.click()}),_.appendChild(k),_.appendChild(v),f.appendChild(_);const w=document.createElement("div");w.className="library-list",f.appendChild(w);let T=[];function x(){if(w.innerHTML="",T.length===0){const N=document.createElement("div");N.className="library-empty",N.textContent="No saved compositions",w.appendChild(N);return}for(const N of T){const V=document.createElement("div");V.className="library-item";const z=document.createElement("div");z.className="library-item-info";const U=document.createElement("div");U.className="library-item-name",U.textContent=N.name;const $=document.createElement("div");$.className="library-item-meta",$.textContent=`${N.key.root} ${N.key.mode} · ${N.tempo} bpm · ${N.trackCount} tracks`,z.appendChild(U),z.appendChild($);const B=document.createElement("div");B.className="library-item-actions";const Y=document.createElement("button");Y.textContent="Load",Y.addEventListener("click",()=>{t.onLoad(N.name),f.style.display="none"});const st=document.createElement("button");st.textContent="Delete";let H=null;st.addEventListener("click",()=>{st.classList.contains("confirm-delete")?(t.onDelete(N.name),H&&clearTimeout(H)):(st.textContent="Sure?",st.classList.add("confirm-delete"),H=setTimeout(()=>{st.textContent="Delete",st.classList.remove("confirm-delete"),H=null},3e3))}),B.appendChild(Y),B.appendChild(st),V.appendChild(z),V.appendChild(B),w.appendChild(V)}}x(),g.addEventListener("click",()=>{f.style.display!=="none"?f.style.display="none":(t.onListCompositions(),f.style.display="flex")}),document.addEventListener("mousedown",N=>{f.style.display!=="none"&&!b.contains(N.target)&&(f.style.display="none")}),b.appendChild(g),b.appendChild(f),s.appendChild(b);const C=document.createElement("span");C.className="controls-separator",s.appendChild(C);const E=document.createElement("button");E.textContent="Playground",E.addEventListener("click",()=>{var N;(N=t.onPlaygroundOpen)==null||N.call(t)}),s.appendChild(E);const S=document.createElement("button");S.textContent="Editor",S.addEventListener("click",()=>{var N;(N=t.onEditorOpen)==null||N.call(t)}),s.appendChild(S);const M=document.createElement("button");M.textContent="Gallery",M.addEventListener("click",()=>{var N;(N=t.onGalleryOpen)==null||N.call(t)}),s.appendChild(M);const I=document.createElement("button");I.className="screenshot-btn",I.title="Publish to gallery",I.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>`,I.addEventListener("click",()=>{var N;(N=t.onPublish)==null||N.call(t)}),s.appendChild(I);const A=document.createElement("button");A.textContent="Jam",A.title="Start or join a jam session",A.addEventListener("click",()=>{var N;(N=t.onJamSession)==null||N.call(t)}),s.appendChild(A);const P=document.createElement("span");P.className="status-label";const R=document.createElement("span");R.className="status-dot",R.id="ws-status-dot",P.appendChild(R);const D=document.createElement("span");return D.textContent="Disconnected",D.id="ws-status-label",P.appendChild(D),s.appendChild(P),{setConnected(N){R.className=N?"status-dot connected":"status-dot",D.textContent=N?"Connected":"Disconnected"},updatePlayButton(N){i.textContent=N?"Pause":"Play"},updateCompositionList(N){T=N,x()},updateMode(N){a.textContent=El[N]??N,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}const fb=3,mb=4e3;class gb{constructor(){y(this,"container");y(this,"toasts",[]);y(this,"stylesInjected",!1);this.container=document.createElement("div"),this.container.className="toast-container"}ensureStyles(){if(this.stylesInjected)return;this.stylesInjected=!0;const t=document.createElement("style");t.textContent=`
      .toast-container {
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 300;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
        max-width: 360px;
      }

      .toast {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(5, 8, 16, 0.92);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(196, 164, 65, 0.15);
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.85);
        animation: toastSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transition: opacity 0.3s, transform 0.3s;
        max-width: 360px;
        word-break: break-word;
      }

      .toast.toast-exit {
        opacity: 0;
        transform: translateX(20px);
      }

      .toast-icon {
        font-size: 15px;
        flex-shrink: 0;
        line-height: 1.2;
      }

      .toast-body {
        flex: 1;
        min-width: 0;
      }

      .toast-dismiss {
        flex-shrink: 0;
        background: none;
        border: none;
        color: rgba(255, 255, 255, 0.4);
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
        padding: 0;
        margin-left: 4px;
        transition: color 0.2s;
      }
      .toast-dismiss:hover {
        color: rgba(255, 255, 255, 0.8);
      }

      /* Type-specific borders */
      .toast--success { border-color: rgba(196, 164, 65, 0.4); }
      .toast--error   { border-color: rgba(220, 50, 50, 0.5); }
      .toast--info    { border-color: rgba(65, 105, 225, 0.4); }
      .toast--warning { border-color: rgba(220, 170, 40, 0.5); }

      @keyframes toastSlideIn {
        from {
          opacity: 0;
          transform: translateX(40px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `,document.head.appendChild(t),document.body.appendChild(this.container)}show(t,e="info"){this.ensureStyles();const n={success:"✓",error:"✗",info:"ℹ",warning:"⚠"},i=document.createElement("div");i.className=`toast toast--${e}`;const o=document.createElement("span");o.className="toast-icon",o.textContent=n[e],i.appendChild(o);const r=document.createElement("span");r.className="toast-body",r.textContent=t,i.appendChild(r);const a=document.createElement("button");a.className="toast-dismiss",a.textContent="×",a.addEventListener("click",()=>this.remove(c)),i.appendChild(a);const c={el:i,timer:null};for(e!=="error"&&(c.timer=setTimeout(()=>this.remove(c),mb)),this.toasts.push(c),this.container.appendChild(i);this.toasts.length>fb;)this.remove(this.toasts[0])}remove(t){const e=this.toasts.indexOf(t);e<0||(t.timer&&clearTimeout(t.timer),t.el.classList.add("toast-exit"),setTimeout(()=>{t.el.remove()},300),this.toasts.splice(e,1))}}const tn=new gb;class yb{constructor(t,e){y(this,"el");y(this,"callbacks");y(this,"touchStartTime",0);y(this,"touchStartX",0);y(this,"touchStartY",0);y(this,"initialPinchDist",0);y(this,"lastPinchDist",0);y(this,"isSwiping",!1);y(this,"isPinching",!1);this.el=t,this.callbacks=e,this.onTouchStart=this.onTouchStart.bind(this),this.onTouchMove=this.onTouchMove.bind(this),this.onTouchEnd=this.onTouchEnd.bind(this),t.addEventListener("touchstart",this.onTouchStart,{passive:!1}),t.addEventListener("touchmove",this.onTouchMove,{passive:!1}),t.addEventListener("touchend",this.onTouchEnd,{passive:!0})}onTouchStart(t){t.touches.length===2?(t.preventDefault(),this.isPinching=!0,this.isSwiping=!1,this.initialPinchDist=this.getTouchDistance(t.touches),this.lastPinchDist=this.initialPinchDist):t.touches.length===1&&(this.isSwiping=!1,this.isPinching=!1,this.touchStartTime=Date.now(),this.touchStartX=t.touches[0].clientX,this.touchStartY=t.touches[0].clientY)}onTouchMove(t){if(this.isPinching&&t.touches.length===2){t.preventDefault();const e=this.getTouchDistance(t.touches),n=(e-this.lastPinchDist)/this.initialPinchDist;this.lastPinchDist=e,this.callbacks.onPinchZoom(n)}else if(t.touches.length===1&&!this.isPinching){const e=t.touches[0].clientX-this.touchStartX,n=t.touches[0].clientY-this.touchStartY;Math.abs(e)>30&&Math.abs(e)>Math.abs(n)*1.5&&(this.isSwiping=!0)}}onTouchEnd(t){if(this.isPinching){t.touches.length<2&&(this.isPinching=!1);return}if(t.touches.length>0)return;const e=Date.now()-this.touchStartTime;if(this.isSwiping){const i=t.changedTouches[0].clientX-this.touchStartX;i>60?this.callbacks.onSwipeRight():i<-60&&this.callbacks.onSwipeLeft(),this.isSwiping=!1;return}if(e<300){const n=t.changedTouches[0].clientX,i=t.changedTouches[0].clientY;Math.hypot(n-this.touchStartX,i-this.touchStartY)<15&&this.callbacks.onTap()}}getTouchDistance(t){const e=t[0].clientX-t[1].clientX,n=t[0].clientY-t[1].clientY;return Math.hypot(e,n)}destroy(){this.el.removeEventListener("touchstart",this.onTouchStart),this.el.removeEventListener("touchmove",this.onTouchMove),this.el.removeEventListener("touchend",this.onTouchEnd)}}let Qt=null,Tl=!1;function bb(){if(Tl)return;Tl=!0;const s=document.createElement("style");s.textContent=`
    .kbd-help-overlay {
      position: fixed;
      inset: 0;
      z-index: 400;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kbd-help-modal {
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.25);
      border-radius: 16px;
      padding: 28px 32px;
      max-width: 480px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 0 60px rgba(26, 58, 138, 0.2);
      font-family: 'Cormorant Garamond', serif;
      color: rgba(255, 255, 255, 0.8);
    }

    .kbd-help-modal h2 {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.8);
      margin-bottom: 20px;
    }

    .kbd-help-section {
      margin-bottom: 16px;
    }

    .kbd-help-section h3 {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.55);
      margin-bottom: 8px;
    }

    .kbd-help-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
    }

    .kbd-help-action {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
    }

    .kbd-key {
      display: inline-block;
      padding: 2px 8px;
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 4px;
      background: rgba(196, 164, 65, 0.06);
      color: rgba(196, 164, 65, 0.8);
      font-family: monospace;
      font-size: 11px;
      min-width: 24px;
      text-align: center;
    }

    .kbd-help-close {
      display: block;
      margin: 16px auto 0;
      padding: 6px 20px;
      border-radius: 16px;
      border: 1px solid rgba(196, 164, 65, 0.2);
      background: transparent;
      color: rgba(196, 164, 65, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .kbd-help-close:hover {
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
    }
  `,document.head.appendChild(s)}const vb=[{title:"Viewer",items:[["Space","Play / Pause"],["M","Cycle visualization mode"],["Shift+O","Toggle OBS mode"],["Shift+P","Toggle FPS monitor"],["?","Show keyboard shortcuts"],["Esc","Close open panel"]]}];function _b(){if(Qt){Ji();return}xb()}function xb(){if(Qt)return;bb(),Qt=document.createElement("div"),Qt.className="kbd-help-overlay",Qt.setAttribute("role","dialog"),Qt.setAttribute("aria-label","Keyboard shortcuts");const s=document.createElement("div");s.className="kbd-help-modal";const t=document.createElement("h2");t.textContent="Keyboard Shortcuts",s.appendChild(t);for(const n of vb){const i=document.createElement("div");i.className="kbd-help-section";const o=document.createElement("h3");o.textContent=n.title,i.appendChild(o);for(const[r,a]of n.items){const c=document.createElement("div");c.className="kbd-help-row";const l=document.createElement("span");l.className="kbd-help-action",l.textContent=a,c.appendChild(l);const h=document.createElement("span");h.className="kbd-key",h.textContent=r,c.appendChild(h),i.appendChild(c)}s.appendChild(i)}const e=document.createElement("button");e.className="kbd-help-close",e.textContent="Close (Esc)",e.addEventListener("click",Ji),s.appendChild(e),Qt.appendChild(s),Qt.addEventListener("click",n=>{n.target===Qt&&Ji()}),document.body.appendChild(Qt),e.focus()}function Ji(){Qt&&(Qt.remove(),Qt=null)}/*! pako 2.1.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */const wb=4,Sl=0,Ml=1,kb=2;function ms(s){let t=s.length;for(;--t>=0;)s[t]=0}const Cb=0,ou=1,Eb=2,Tb=3,Sb=258,Pa=29,gi=256,js=gi+1+Pa,Jn=30,Ra=19,ru=2*js+1,Cn=15,zo=16,Mb=7,Ba=256,au=16,lu=17,cu=18,xr=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Di=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),Ib=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),hu=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Ab=512,ze=new Array((js+2)*2);ms(ze);const Ds=new Array(Jn*2);ms(Ds);const Gs=new Array(Ab);ms(Gs);const Ws=new Array(Sb-Tb+1);ms(Ws);const Da=new Array(Pa);ms(Da);const to=new Array(Jn);ms(to);function Vo(s,t,e,n,i){this.static_tree=s,this.extra_bits=t,this.extra_base=e,this.elems=n,this.max_length=i,this.has_stree=s&&s.length}let uu,du,pu;function Uo(s,t){this.dyn_tree=s,this.max_code=0,this.stat_desc=t}const fu=s=>s<256?Gs[s]:Gs[256+(s>>>7)],Hs=(s,t)=>{s.pending_buf[s.pending++]=t&255,s.pending_buf[s.pending++]=t>>>8&255},Ht=(s,t,e)=>{s.bi_valid>zo-e?(s.bi_buf|=t<<s.bi_valid&65535,Hs(s,s.bi_buf),s.bi_buf=t>>zo-s.bi_valid,s.bi_valid+=e-zo):(s.bi_buf|=t<<s.bi_valid&65535,s.bi_valid+=e)},Ee=(s,t,e)=>{Ht(s,e[t*2],e[t*2+1])},mu=(s,t)=>{let e=0;do e|=s&1,s>>>=1,e<<=1;while(--t>0);return e>>>1},Nb=s=>{s.bi_valid===16?(Hs(s,s.bi_buf),s.bi_buf=0,s.bi_valid=0):s.bi_valid>=8&&(s.pending_buf[s.pending++]=s.bi_buf&255,s.bi_buf>>=8,s.bi_valid-=8)},Pb=(s,t)=>{const e=t.dyn_tree,n=t.max_code,i=t.stat_desc.static_tree,o=t.stat_desc.has_stree,r=t.stat_desc.extra_bits,a=t.stat_desc.extra_base,c=t.stat_desc.max_length;let l,h,u,p,d,m,b=0;for(p=0;p<=Cn;p++)s.bl_count[p]=0;for(e[s.heap[s.heap_max]*2+1]=0,l=s.heap_max+1;l<ru;l++)h=s.heap[l],p=e[e[h*2+1]*2+1]+1,p>c&&(p=c,b++),e[h*2+1]=p,!(h>n)&&(s.bl_count[p]++,d=0,h>=a&&(d=r[h-a]),m=e[h*2],s.opt_len+=m*(p+d),o&&(s.static_len+=m*(i[h*2+1]+d)));if(b!==0){do{for(p=c-1;s.bl_count[p]===0;)p--;s.bl_count[p]--,s.bl_count[p+1]+=2,s.bl_count[c]--,b-=2}while(b>0);for(p=c;p!==0;p--)for(h=s.bl_count[p];h!==0;)u=s.heap[--l],!(u>n)&&(e[u*2+1]!==p&&(s.opt_len+=(p-e[u*2+1])*e[u*2],e[u*2+1]=p),h--)}},gu=(s,t,e)=>{const n=new Array(Cn+1);let i=0,o,r;for(o=1;o<=Cn;o++)i=i+e[o-1]<<1,n[o]=i;for(r=0;r<=t;r++){let a=s[r*2+1];a!==0&&(s[r*2]=mu(n[a]++,a))}},Rb=()=>{let s,t,e,n,i;const o=new Array(Cn+1);for(e=0,n=0;n<Pa-1;n++)for(Da[n]=e,s=0;s<1<<xr[n];s++)Ws[e++]=n;for(Ws[e-1]=n,i=0,n=0;n<16;n++)for(to[n]=i,s=0;s<1<<Di[n];s++)Gs[i++]=n;for(i>>=7;n<Jn;n++)for(to[n]=i<<7,s=0;s<1<<Di[n]-7;s++)Gs[256+i++]=n;for(t=0;t<=Cn;t++)o[t]=0;for(s=0;s<=143;)ze[s*2+1]=8,s++,o[8]++;for(;s<=255;)ze[s*2+1]=9,s++,o[9]++;for(;s<=279;)ze[s*2+1]=7,s++,o[7]++;for(;s<=287;)ze[s*2+1]=8,s++,o[8]++;for(gu(ze,js+1,o),s=0;s<Jn;s++)Ds[s*2+1]=5,Ds[s*2]=mu(s,5);uu=new Vo(ze,xr,gi+1,js,Cn),du=new Vo(Ds,Di,0,Jn,Cn),pu=new Vo(new Array(0),Ib,0,Ra,Mb)},yu=s=>{let t;for(t=0;t<js;t++)s.dyn_ltree[t*2]=0;for(t=0;t<Jn;t++)s.dyn_dtree[t*2]=0;for(t=0;t<Ra;t++)s.bl_tree[t*2]=0;s.dyn_ltree[Ba*2]=1,s.opt_len=s.static_len=0,s.sym_next=s.matches=0},bu=s=>{s.bi_valid>8?Hs(s,s.bi_buf):s.bi_valid>0&&(s.pending_buf[s.pending++]=s.bi_buf),s.bi_buf=0,s.bi_valid=0},Il=(s,t,e,n)=>{const i=t*2,o=e*2;return s[i]<s[o]||s[i]===s[o]&&n[t]<=n[e]},qo=(s,t,e)=>{const n=s.heap[e];let i=e<<1;for(;i<=s.heap_len&&(i<s.heap_len&&Il(t,s.heap[i+1],s.heap[i],s.depth)&&i++,!Il(t,n,s.heap[i],s.depth));)s.heap[e]=s.heap[i],e=i,i<<=1;s.heap[e]=n},Al=(s,t,e)=>{let n,i,o=0,r,a;if(s.sym_next!==0)do n=s.pending_buf[s.sym_buf+o++]&255,n+=(s.pending_buf[s.sym_buf+o++]&255)<<8,i=s.pending_buf[s.sym_buf+o++],n===0?Ee(s,i,t):(r=Ws[i],Ee(s,r+gi+1,t),a=xr[r],a!==0&&(i-=Da[r],Ht(s,i,a)),n--,r=fu(n),Ee(s,r,e),a=Di[r],a!==0&&(n-=to[r],Ht(s,n,a)));while(o<s.sym_next);Ee(s,Ba,t)},wr=(s,t)=>{const e=t.dyn_tree,n=t.stat_desc.static_tree,i=t.stat_desc.has_stree,o=t.stat_desc.elems;let r,a,c=-1,l;for(s.heap_len=0,s.heap_max=ru,r=0;r<o;r++)e[r*2]!==0?(s.heap[++s.heap_len]=c=r,s.depth[r]=0):e[r*2+1]=0;for(;s.heap_len<2;)l=s.heap[++s.heap_len]=c<2?++c:0,e[l*2]=1,s.depth[l]=0,s.opt_len--,i&&(s.static_len-=n[l*2+1]);for(t.max_code=c,r=s.heap_len>>1;r>=1;r--)qo(s,e,r);l=o;do r=s.heap[1],s.heap[1]=s.heap[s.heap_len--],qo(s,e,1),a=s.heap[1],s.heap[--s.heap_max]=r,s.heap[--s.heap_max]=a,e[l*2]=e[r*2]+e[a*2],s.depth[l]=(s.depth[r]>=s.depth[a]?s.depth[r]:s.depth[a])+1,e[r*2+1]=e[a*2+1]=l,s.heap[1]=l++,qo(s,e,1);while(s.heap_len>=2);s.heap[--s.heap_max]=s.heap[1],Pb(s,t),gu(e,c,s.bl_count)},Nl=(s,t,e)=>{let n,i=-1,o,r=t[1],a=0,c=7,l=4;for(r===0&&(c=138,l=3),t[(e+1)*2+1]=65535,n=0;n<=e;n++)o=r,r=t[(n+1)*2+1],!(++a<c&&o===r)&&(a<l?s.bl_tree[o*2]+=a:o!==0?(o!==i&&s.bl_tree[o*2]++,s.bl_tree[au*2]++):a<=10?s.bl_tree[lu*2]++:s.bl_tree[cu*2]++,a=0,i=o,r===0?(c=138,l=3):o===r?(c=6,l=3):(c=7,l=4))},Pl=(s,t,e)=>{let n,i=-1,o,r=t[1],a=0,c=7,l=4;for(r===0&&(c=138,l=3),n=0;n<=e;n++)if(o=r,r=t[(n+1)*2+1],!(++a<c&&o===r)){if(a<l)do Ee(s,o,s.bl_tree);while(--a!==0);else o!==0?(o!==i&&(Ee(s,o,s.bl_tree),a--),Ee(s,au,s.bl_tree),Ht(s,a-3,2)):a<=10?(Ee(s,lu,s.bl_tree),Ht(s,a-3,3)):(Ee(s,cu,s.bl_tree),Ht(s,a-11,7));a=0,i=o,r===0?(c=138,l=3):o===r?(c=6,l=3):(c=7,l=4)}},Bb=s=>{let t;for(Nl(s,s.dyn_ltree,s.l_desc.max_code),Nl(s,s.dyn_dtree,s.d_desc.max_code),wr(s,s.bl_desc),t=Ra-1;t>=3&&s.bl_tree[hu[t]*2+1]===0;t--);return s.opt_len+=3*(t+1)+5+5+4,t},Db=(s,t,e,n)=>{let i;for(Ht(s,t-257,5),Ht(s,e-1,5),Ht(s,n-4,4),i=0;i<n;i++)Ht(s,s.bl_tree[hu[i]*2+1],3);Pl(s,s.dyn_ltree,t-1),Pl(s,s.dyn_dtree,e-1)},Fb=s=>{let t=4093624447,e;for(e=0;e<=31;e++,t>>>=1)if(t&1&&s.dyn_ltree[e*2]!==0)return Sl;if(s.dyn_ltree[18]!==0||s.dyn_ltree[20]!==0||s.dyn_ltree[26]!==0)return Ml;for(e=32;e<gi;e++)if(s.dyn_ltree[e*2]!==0)return Ml;return Sl};let Rl=!1;const Ob=s=>{Rl||(Rb(),Rl=!0),s.l_desc=new Uo(s.dyn_ltree,uu),s.d_desc=new Uo(s.dyn_dtree,du),s.bl_desc=new Uo(s.bl_tree,pu),s.bi_buf=0,s.bi_valid=0,yu(s)},vu=(s,t,e,n)=>{Ht(s,(Cb<<1)+(n?1:0),3),bu(s),Hs(s,e),Hs(s,~e),e&&s.pending_buf.set(s.window.subarray(t,t+e),s.pending),s.pending+=e},Lb=s=>{Ht(s,ou<<1,3),Ee(s,Ba,ze),Nb(s)},zb=(s,t,e,n)=>{let i,o,r=0;s.level>0?(s.strm.data_type===kb&&(s.strm.data_type=Fb(s)),wr(s,s.l_desc),wr(s,s.d_desc),r=Bb(s),i=s.opt_len+3+7>>>3,o=s.static_len+3+7>>>3,o<=i&&(i=o)):i=o=e+5,e+4<=i&&t!==-1?vu(s,t,e,n):s.strategy===wb||o===i?(Ht(s,(ou<<1)+(n?1:0),3),Al(s,ze,Ds)):(Ht(s,(Eb<<1)+(n?1:0),3),Db(s,s.l_desc.max_code+1,s.d_desc.max_code+1,r+1),Al(s,s.dyn_ltree,s.dyn_dtree)),yu(s),n&&bu(s)},Vb=(s,t,e)=>(s.pending_buf[s.sym_buf+s.sym_next++]=t,s.pending_buf[s.sym_buf+s.sym_next++]=t>>8,s.pending_buf[s.sym_buf+s.sym_next++]=e,t===0?s.dyn_ltree[e*2]++:(s.matches++,t--,s.dyn_ltree[(Ws[e]+gi+1)*2]++,s.dyn_dtree[fu(t)*2]++),s.sym_next===s.sym_end);var Ub=Ob,qb=vu,$b=zb,jb=Vb,Gb=Lb,Wb={_tr_init:Ub,_tr_stored_block:qb,_tr_flush_block:$b,_tr_tally:jb,_tr_align:Gb};const Hb=(s,t,e,n)=>{let i=s&65535|0,o=s>>>16&65535|0,r=0;for(;e!==0;){r=e>2e3?2e3:e,e-=r;do i=i+t[n++]|0,o=o+i|0;while(--r);i%=65521,o%=65521}return i|o<<16|0};var Xs=Hb;const Xb=()=>{let s,t=[];for(var e=0;e<256;e++){s=e;for(var n=0;n<8;n++)s=s&1?3988292384^s>>>1:s>>>1;t[e]=s}return t},Zb=new Uint32Array(Xb()),Yb=(s,t,e,n)=>{const i=Zb,o=n+e;s^=-1;for(let r=n;r<o;r++)s=s>>>8^i[(s^t[r])&255];return s^-1};var Mt=Yb,Rn={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},yi={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8};const{_tr_init:Kb,_tr_stored_block:kr,_tr_flush_block:Qb,_tr_tally:an,_tr_align:Jb}=Wb,{Z_NO_FLUSH:ln,Z_PARTIAL_FLUSH:tv,Z_FULL_FLUSH:ev,Z_FINISH:oe,Z_BLOCK:Bl,Z_OK:Nt,Z_STREAM_END:Dl,Z_STREAM_ERROR:Te,Z_DATA_ERROR:nv,Z_BUF_ERROR:$o,Z_DEFAULT_COMPRESSION:sv,Z_FILTERED:iv,Z_HUFFMAN_ONLY:Ti,Z_RLE:ov,Z_FIXED:rv,Z_DEFAULT_STRATEGY:av,Z_UNKNOWN:lv,Z_DEFLATED:So}=yi,cv=9,hv=15,uv=8,dv=29,pv=256,Cr=pv+1+dv,fv=30,mv=19,gv=2*Cr+1,yv=15,et=3,sn=258,Se=sn+et+1,bv=32,rs=42,Fa=57,Er=69,Tr=73,Sr=91,Mr=103,En=113,As=666,qt=1,gs=2,Bn=3,ys=4,vv=3,Tn=(s,t)=>(s.msg=Rn[t],t),Fl=s=>s*2-(s>4?9:0),en=s=>{let t=s.length;for(;--t>=0;)s[t]=0},_v=s=>{let t,e,n,i=s.w_size;t=s.hash_size,n=t;do e=s.head[--n],s.head[n]=e>=i?e-i:0;while(--t);t=i,n=t;do e=s.prev[--n],s.prev[n]=e>=i?e-i:0;while(--t)};let xv=(s,t,e)=>(t<<s.hash_shift^e)&s.hash_mask,cn=xv;const Kt=s=>{const t=s.state;let e=t.pending;e>s.avail_out&&(e=s.avail_out),e!==0&&(s.output.set(t.pending_buf.subarray(t.pending_out,t.pending_out+e),s.next_out),s.next_out+=e,t.pending_out+=e,s.total_out+=e,s.avail_out-=e,t.pending-=e,t.pending===0&&(t.pending_out=0))},te=(s,t)=>{Qb(s,s.block_start>=0?s.block_start:-1,s.strstart-s.block_start,t),s.block_start=s.strstart,Kt(s.strm)},rt=(s,t)=>{s.pending_buf[s.pending++]=t},xs=(s,t)=>{s.pending_buf[s.pending++]=t>>>8&255,s.pending_buf[s.pending++]=t&255},Ir=(s,t,e,n)=>{let i=s.avail_in;return i>n&&(i=n),i===0?0:(s.avail_in-=i,t.set(s.input.subarray(s.next_in,s.next_in+i),e),s.state.wrap===1?s.adler=Xs(s.adler,t,i,e):s.state.wrap===2&&(s.adler=Mt(s.adler,t,i,e)),s.next_in+=i,s.total_in+=i,i)},_u=(s,t)=>{let e=s.max_chain_length,n=s.strstart,i,o,r=s.prev_length,a=s.nice_match;const c=s.strstart>s.w_size-Se?s.strstart-(s.w_size-Se):0,l=s.window,h=s.w_mask,u=s.prev,p=s.strstart+sn;let d=l[n+r-1],m=l[n+r];s.prev_length>=s.good_match&&(e>>=2),a>s.lookahead&&(a=s.lookahead);do if(i=t,!(l[i+r]!==m||l[i+r-1]!==d||l[i]!==l[n]||l[++i]!==l[n+1])){n+=2,i++;do;while(l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&n<p);if(o=sn-(p-n),n=p-sn,o>r){if(s.match_start=t,r=o,o>=a)break;d=l[n+r-1],m=l[n+r]}}while((t=u[t&h])>c&&--e!==0);return r<=s.lookahead?r:s.lookahead},as=s=>{const t=s.w_size;let e,n,i;do{if(n=s.window_size-s.lookahead-s.strstart,s.strstart>=t+(t-Se)&&(s.window.set(s.window.subarray(t,t+t-n),0),s.match_start-=t,s.strstart-=t,s.block_start-=t,s.insert>s.strstart&&(s.insert=s.strstart),_v(s),n+=t),s.strm.avail_in===0)break;if(e=Ir(s.strm,s.window,s.strstart+s.lookahead,n),s.lookahead+=e,s.lookahead+s.insert>=et)for(i=s.strstart-s.insert,s.ins_h=s.window[i],s.ins_h=cn(s,s.ins_h,s.window[i+1]);s.insert&&(s.ins_h=cn(s,s.ins_h,s.window[i+et-1]),s.prev[i&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=i,i++,s.insert--,!(s.lookahead+s.insert<et)););}while(s.lookahead<Se&&s.strm.avail_in!==0)},xu=(s,t)=>{let e=s.pending_buf_size-5>s.w_size?s.w_size:s.pending_buf_size-5,n,i,o,r=0,a=s.strm.avail_in;do{if(n=65535,o=s.bi_valid+42>>3,s.strm.avail_out<o||(o=s.strm.avail_out-o,i=s.strstart-s.block_start,n>i+s.strm.avail_in&&(n=i+s.strm.avail_in),n>o&&(n=o),n<e&&(n===0&&t!==oe||t===ln||n!==i+s.strm.avail_in)))break;r=t===oe&&n===i+s.strm.avail_in?1:0,kr(s,0,0,r),s.pending_buf[s.pending-4]=n,s.pending_buf[s.pending-3]=n>>8,s.pending_buf[s.pending-2]=~n,s.pending_buf[s.pending-1]=~n>>8,Kt(s.strm),i&&(i>n&&(i=n),s.strm.output.set(s.window.subarray(s.block_start,s.block_start+i),s.strm.next_out),s.strm.next_out+=i,s.strm.avail_out-=i,s.strm.total_out+=i,s.block_start+=i,n-=i),n&&(Ir(s.strm,s.strm.output,s.strm.next_out,n),s.strm.next_out+=n,s.strm.avail_out-=n,s.strm.total_out+=n)}while(r===0);return a-=s.strm.avail_in,a&&(a>=s.w_size?(s.matches=2,s.window.set(s.strm.input.subarray(s.strm.next_in-s.w_size,s.strm.next_in),0),s.strstart=s.w_size,s.insert=s.strstart):(s.window_size-s.strstart<=a&&(s.strstart-=s.w_size,s.window.set(s.window.subarray(s.w_size,s.w_size+s.strstart),0),s.matches<2&&s.matches++,s.insert>s.strstart&&(s.insert=s.strstart)),s.window.set(s.strm.input.subarray(s.strm.next_in-a,s.strm.next_in),s.strstart),s.strstart+=a,s.insert+=a>s.w_size-s.insert?s.w_size-s.insert:a),s.block_start=s.strstart),s.high_water<s.strstart&&(s.high_water=s.strstart),r?ys:t!==ln&&t!==oe&&s.strm.avail_in===0&&s.strstart===s.block_start?gs:(o=s.window_size-s.strstart,s.strm.avail_in>o&&s.block_start>=s.w_size&&(s.block_start-=s.w_size,s.strstart-=s.w_size,s.window.set(s.window.subarray(s.w_size,s.w_size+s.strstart),0),s.matches<2&&s.matches++,o+=s.w_size,s.insert>s.strstart&&(s.insert=s.strstart)),o>s.strm.avail_in&&(o=s.strm.avail_in),o&&(Ir(s.strm,s.window,s.strstart,o),s.strstart+=o,s.insert+=o>s.w_size-s.insert?s.w_size-s.insert:o),s.high_water<s.strstart&&(s.high_water=s.strstart),o=s.bi_valid+42>>3,o=s.pending_buf_size-o>65535?65535:s.pending_buf_size-o,e=o>s.w_size?s.w_size:o,i=s.strstart-s.block_start,(i>=e||(i||t===oe)&&t!==ln&&s.strm.avail_in===0&&i<=o)&&(n=i>o?o:i,r=t===oe&&s.strm.avail_in===0&&n===i?1:0,kr(s,s.block_start,n,r),s.block_start+=n,Kt(s.strm)),r?Bn:qt)},jo=(s,t)=>{let e,n;for(;;){if(s.lookahead<Se){if(as(s),s.lookahead<Se&&t===ln)return qt;if(s.lookahead===0)break}if(e=0,s.lookahead>=et&&(s.ins_h=cn(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart),e!==0&&s.strstart-e<=s.w_size-Se&&(s.match_length=_u(s,e)),s.match_length>=et)if(n=an(s,s.strstart-s.match_start,s.match_length-et),s.lookahead-=s.match_length,s.match_length<=s.max_lazy_match&&s.lookahead>=et){s.match_length--;do s.strstart++,s.ins_h=cn(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart;while(--s.match_length!==0);s.strstart++}else s.strstart+=s.match_length,s.match_length=0,s.ins_h=s.window[s.strstart],s.ins_h=cn(s,s.ins_h,s.window[s.strstart+1]);else n=an(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++;if(n&&(te(s,!1),s.strm.avail_out===0))return qt}return s.insert=s.strstart<et-1?s.strstart:et-1,t===oe?(te(s,!0),s.strm.avail_out===0?Bn:ys):s.sym_next&&(te(s,!1),s.strm.avail_out===0)?qt:gs},Gn=(s,t)=>{let e,n,i;for(;;){if(s.lookahead<Se){if(as(s),s.lookahead<Se&&t===ln)return qt;if(s.lookahead===0)break}if(e=0,s.lookahead>=et&&(s.ins_h=cn(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart),s.prev_length=s.match_length,s.prev_match=s.match_start,s.match_length=et-1,e!==0&&s.prev_length<s.max_lazy_match&&s.strstart-e<=s.w_size-Se&&(s.match_length=_u(s,e),s.match_length<=5&&(s.strategy===iv||s.match_length===et&&s.strstart-s.match_start>4096)&&(s.match_length=et-1)),s.prev_length>=et&&s.match_length<=s.prev_length){i=s.strstart+s.lookahead-et,n=an(s,s.strstart-1-s.prev_match,s.prev_length-et),s.lookahead-=s.prev_length-1,s.prev_length-=2;do++s.strstart<=i&&(s.ins_h=cn(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart);while(--s.prev_length!==0);if(s.match_available=0,s.match_length=et-1,s.strstart++,n&&(te(s,!1),s.strm.avail_out===0))return qt}else if(s.match_available){if(n=an(s,0,s.window[s.strstart-1]),n&&te(s,!1),s.strstart++,s.lookahead--,s.strm.avail_out===0)return qt}else s.match_available=1,s.strstart++,s.lookahead--}return s.match_available&&(n=an(s,0,s.window[s.strstart-1]),s.match_available=0),s.insert=s.strstart<et-1?s.strstart:et-1,t===oe?(te(s,!0),s.strm.avail_out===0?Bn:ys):s.sym_next&&(te(s,!1),s.strm.avail_out===0)?qt:gs},wv=(s,t)=>{let e,n,i,o;const r=s.window;for(;;){if(s.lookahead<=sn){if(as(s),s.lookahead<=sn&&t===ln)return qt;if(s.lookahead===0)break}if(s.match_length=0,s.lookahead>=et&&s.strstart>0&&(i=s.strstart-1,n=r[i],n===r[++i]&&n===r[++i]&&n===r[++i])){o=s.strstart+sn;do;while(n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&i<o);s.match_length=sn-(o-i),s.match_length>s.lookahead&&(s.match_length=s.lookahead)}if(s.match_length>=et?(e=an(s,1,s.match_length-et),s.lookahead-=s.match_length,s.strstart+=s.match_length,s.match_length=0):(e=an(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++),e&&(te(s,!1),s.strm.avail_out===0))return qt}return s.insert=0,t===oe?(te(s,!0),s.strm.avail_out===0?Bn:ys):s.sym_next&&(te(s,!1),s.strm.avail_out===0)?qt:gs},kv=(s,t)=>{let e;for(;;){if(s.lookahead===0&&(as(s),s.lookahead===0)){if(t===ln)return qt;break}if(s.match_length=0,e=an(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++,e&&(te(s,!1),s.strm.avail_out===0))return qt}return s.insert=0,t===oe?(te(s,!0),s.strm.avail_out===0?Bn:ys):s.sym_next&&(te(s,!1),s.strm.avail_out===0)?qt:gs};function we(s,t,e,n,i){this.good_length=s,this.max_lazy=t,this.nice_length=e,this.max_chain=n,this.func=i}const Ns=[new we(0,0,0,0,xu),new we(4,4,8,4,jo),new we(4,5,16,8,jo),new we(4,6,32,32,jo),new we(4,4,16,16,Gn),new we(8,16,32,32,Gn),new we(8,16,128,128,Gn),new we(8,32,128,256,Gn),new we(32,128,258,1024,Gn),new we(32,258,258,4096,Gn)],Cv=s=>{s.window_size=2*s.w_size,en(s.head),s.max_lazy_match=Ns[s.level].max_lazy,s.good_match=Ns[s.level].good_length,s.nice_match=Ns[s.level].nice_length,s.max_chain_length=Ns[s.level].max_chain,s.strstart=0,s.block_start=0,s.lookahead=0,s.insert=0,s.match_length=s.prev_length=et-1,s.match_available=0,s.ins_h=0};function Ev(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=So,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(gv*2),this.dyn_dtree=new Uint16Array((2*fv+1)*2),this.bl_tree=new Uint16Array((2*mv+1)*2),en(this.dyn_ltree),en(this.dyn_dtree),en(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(yv+1),this.heap=new Uint16Array(2*Cr+1),en(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Cr+1),en(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}const bi=s=>{if(!s)return 1;const t=s.state;return!t||t.strm!==s||t.status!==rs&&t.status!==Fa&&t.status!==Er&&t.status!==Tr&&t.status!==Sr&&t.status!==Mr&&t.status!==En&&t.status!==As?1:0},wu=s=>{if(bi(s))return Tn(s,Te);s.total_in=s.total_out=0,s.data_type=lv;const t=s.state;return t.pending=0,t.pending_out=0,t.wrap<0&&(t.wrap=-t.wrap),t.status=t.wrap===2?Fa:t.wrap?rs:En,s.adler=t.wrap===2?0:1,t.last_flush=-2,Kb(t),Nt},ku=s=>{const t=wu(s);return t===Nt&&Cv(s.state),t},Tv=(s,t)=>bi(s)||s.state.wrap!==2?Te:(s.state.gzhead=t,Nt),Cu=(s,t,e,n,i,o)=>{if(!s)return Te;let r=1;if(t===sv&&(t=6),n<0?(r=0,n=-n):n>15&&(r=2,n-=16),i<1||i>cv||e!==So||n<8||n>15||t<0||t>9||o<0||o>rv||n===8&&r!==1)return Tn(s,Te);n===8&&(n=9);const a=new Ev;return s.state=a,a.strm=s,a.status=rs,a.wrap=r,a.gzhead=null,a.w_bits=n,a.w_size=1<<a.w_bits,a.w_mask=a.w_size-1,a.hash_bits=i+7,a.hash_size=1<<a.hash_bits,a.hash_mask=a.hash_size-1,a.hash_shift=~~((a.hash_bits+et-1)/et),a.window=new Uint8Array(a.w_size*2),a.head=new Uint16Array(a.hash_size),a.prev=new Uint16Array(a.w_size),a.lit_bufsize=1<<i+6,a.pending_buf_size=a.lit_bufsize*4,a.pending_buf=new Uint8Array(a.pending_buf_size),a.sym_buf=a.lit_bufsize,a.sym_end=(a.lit_bufsize-1)*3,a.level=t,a.strategy=o,a.method=e,ku(s)},Sv=(s,t)=>Cu(s,t,So,hv,uv,av),Mv=(s,t)=>{if(bi(s)||t>Bl||t<0)return s?Tn(s,Te):Te;const e=s.state;if(!s.output||s.avail_in!==0&&!s.input||e.status===As&&t!==oe)return Tn(s,s.avail_out===0?$o:Te);const n=e.last_flush;if(e.last_flush=t,e.pending!==0){if(Kt(s),s.avail_out===0)return e.last_flush=-1,Nt}else if(s.avail_in===0&&Fl(t)<=Fl(n)&&t!==oe)return Tn(s,$o);if(e.status===As&&s.avail_in!==0)return Tn(s,$o);if(e.status===rs&&e.wrap===0&&(e.status=En),e.status===rs){let i=So+(e.w_bits-8<<4)<<8,o=-1;if(e.strategy>=Ti||e.level<2?o=0:e.level<6?o=1:e.level===6?o=2:o=3,i|=o<<6,e.strstart!==0&&(i|=bv),i+=31-i%31,xs(e,i),e.strstart!==0&&(xs(e,s.adler>>>16),xs(e,s.adler&65535)),s.adler=1,e.status=En,Kt(s),e.pending!==0)return e.last_flush=-1,Nt}if(e.status===Fa){if(s.adler=0,rt(e,31),rt(e,139),rt(e,8),e.gzhead)rt(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(e.gzhead.extra?4:0)+(e.gzhead.name?8:0)+(e.gzhead.comment?16:0)),rt(e,e.gzhead.time&255),rt(e,e.gzhead.time>>8&255),rt(e,e.gzhead.time>>16&255),rt(e,e.gzhead.time>>24&255),rt(e,e.level===9?2:e.strategy>=Ti||e.level<2?4:0),rt(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length&&(rt(e,e.gzhead.extra.length&255),rt(e,e.gzhead.extra.length>>8&255)),e.gzhead.hcrc&&(s.adler=Mt(s.adler,e.pending_buf,e.pending,0)),e.gzindex=0,e.status=Er;else if(rt(e,0),rt(e,0),rt(e,0),rt(e,0),rt(e,0),rt(e,e.level===9?2:e.strategy>=Ti||e.level<2?4:0),rt(e,vv),e.status=En,Kt(s),e.pending!==0)return e.last_flush=-1,Nt}if(e.status===Er){if(e.gzhead.extra){let i=e.pending,o=(e.gzhead.extra.length&65535)-e.gzindex;for(;e.pending+o>e.pending_buf_size;){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex+=a,Kt(s),e.pending!==0)return e.last_flush=-1,Nt;i=0,o-=a}let r=new Uint8Array(e.gzhead.extra);e.pending_buf.set(r.subarray(e.gzindex,e.gzindex+o),e.pending),e.pending+=o,e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=Tr}if(e.status===Tr){if(e.gzhead.name){let i=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i)),Kt(s),e.pending!==0)return e.last_flush=-1,Nt;i=0}e.gzindex<e.gzhead.name.length?o=e.gzhead.name.charCodeAt(e.gzindex++)&255:o=0,rt(e,o)}while(o!==0);e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=Sr}if(e.status===Sr){if(e.gzhead.comment){let i=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i)),Kt(s),e.pending!==0)return e.last_flush=-1,Nt;i=0}e.gzindex<e.gzhead.comment.length?o=e.gzhead.comment.charCodeAt(e.gzindex++)&255:o=0,rt(e,o)}while(o!==0);e.gzhead.hcrc&&e.pending>i&&(s.adler=Mt(s.adler,e.pending_buf,e.pending-i,i))}e.status=Mr}if(e.status===Mr){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size&&(Kt(s),e.pending!==0))return e.last_flush=-1,Nt;rt(e,s.adler&255),rt(e,s.adler>>8&255),s.adler=0}if(e.status=En,Kt(s),e.pending!==0)return e.last_flush=-1,Nt}if(s.avail_in!==0||e.lookahead!==0||t!==ln&&e.status!==As){let i=e.level===0?xu(e,t):e.strategy===Ti?kv(e,t):e.strategy===ov?wv(e,t):Ns[e.level].func(e,t);if((i===Bn||i===ys)&&(e.status=As),i===qt||i===Bn)return s.avail_out===0&&(e.last_flush=-1),Nt;if(i===gs&&(t===tv?Jb(e):t!==Bl&&(kr(e,0,0,!1),t===ev&&(en(e.head),e.lookahead===0&&(e.strstart=0,e.block_start=0,e.insert=0))),Kt(s),s.avail_out===0))return e.last_flush=-1,Nt}return t!==oe?Nt:e.wrap<=0?Dl:(e.wrap===2?(rt(e,s.adler&255),rt(e,s.adler>>8&255),rt(e,s.adler>>16&255),rt(e,s.adler>>24&255),rt(e,s.total_in&255),rt(e,s.total_in>>8&255),rt(e,s.total_in>>16&255),rt(e,s.total_in>>24&255)):(xs(e,s.adler>>>16),xs(e,s.adler&65535)),Kt(s),e.wrap>0&&(e.wrap=-e.wrap),e.pending!==0?Nt:Dl)},Iv=s=>{if(bi(s))return Te;const t=s.state.status;return s.state=null,t===En?Tn(s,nv):Nt},Av=(s,t)=>{let e=t.length;if(bi(s))return Te;const n=s.state,i=n.wrap;if(i===2||i===1&&n.status!==rs||n.lookahead)return Te;if(i===1&&(s.adler=Xs(s.adler,t,e,0)),n.wrap=0,e>=n.w_size){i===0&&(en(n.head),n.strstart=0,n.block_start=0,n.insert=0);let c=new Uint8Array(n.w_size);c.set(t.subarray(e-n.w_size,e),0),t=c,e=n.w_size}const o=s.avail_in,r=s.next_in,a=s.input;for(s.avail_in=e,s.next_in=0,s.input=t,as(n);n.lookahead>=et;){let c=n.strstart,l=n.lookahead-(et-1);do n.ins_h=cn(n,n.ins_h,n.window[c+et-1]),n.prev[c&n.w_mask]=n.head[n.ins_h],n.head[n.ins_h]=c,c++;while(--l);n.strstart=c,n.lookahead=et-1,as(n)}return n.strstart+=n.lookahead,n.block_start=n.strstart,n.insert=n.lookahead,n.lookahead=0,n.match_length=n.prev_length=et-1,n.match_available=0,s.next_in=r,s.input=a,s.avail_in=o,n.wrap=i,Nt};var Nv=Sv,Pv=Cu,Rv=ku,Bv=wu,Dv=Tv,Fv=Mv,Ov=Iv,Lv=Av,zv="pako deflate (from Nodeca project)",Fs={deflateInit:Nv,deflateInit2:Pv,deflateReset:Rv,deflateResetKeep:Bv,deflateSetHeader:Dv,deflate:Fv,deflateEnd:Ov,deflateSetDictionary:Lv,deflateInfo:zv};const Vv=(s,t)=>Object.prototype.hasOwnProperty.call(s,t);var Uv=function(s){const t=Array.prototype.slice.call(arguments,1);for(;t.length;){const e=t.shift();if(e){if(typeof e!="object")throw new TypeError(e+"must be non-object");for(const n in e)Vv(e,n)&&(s[n]=e[n])}}return s},qv=s=>{let t=0;for(let n=0,i=s.length;n<i;n++)t+=s[n].length;const e=new Uint8Array(t);for(let n=0,i=0,o=s.length;n<o;n++){let r=s[n];e.set(r,i),i+=r.length}return e},Mo={assign:Uv,flattenChunks:qv};let Eu=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{Eu=!1}const Zs=new Uint8Array(256);for(let s=0;s<256;s++)Zs[s]=s>=252?6:s>=248?5:s>=240?4:s>=224?3:s>=192?2:1;Zs[254]=Zs[254]=1;var $v=s=>{if(typeof TextEncoder=="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(s);let t,e,n,i,o,r=s.length,a=0;for(i=0;i<r;i++)e=s.charCodeAt(i),(e&64512)===55296&&i+1<r&&(n=s.charCodeAt(i+1),(n&64512)===56320&&(e=65536+(e-55296<<10)+(n-56320),i++)),a+=e<128?1:e<2048?2:e<65536?3:4;for(t=new Uint8Array(a),o=0,i=0;o<a;i++)e=s.charCodeAt(i),(e&64512)===55296&&i+1<r&&(n=s.charCodeAt(i+1),(n&64512)===56320&&(e=65536+(e-55296<<10)+(n-56320),i++)),e<128?t[o++]=e:e<2048?(t[o++]=192|e>>>6,t[o++]=128|e&63):e<65536?(t[o++]=224|e>>>12,t[o++]=128|e>>>6&63,t[o++]=128|e&63):(t[o++]=240|e>>>18,t[o++]=128|e>>>12&63,t[o++]=128|e>>>6&63,t[o++]=128|e&63);return t};const jv=(s,t)=>{if(t<65534&&s.subarray&&Eu)return String.fromCharCode.apply(null,s.length===t?s:s.subarray(0,t));let e="";for(let n=0;n<t;n++)e+=String.fromCharCode(s[n]);return e};var Gv=(s,t)=>{const e=t||s.length;if(typeof TextDecoder=="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(s.subarray(0,t));let n,i;const o=new Array(e*2);for(i=0,n=0;n<e;){let r=s[n++];if(r<128){o[i++]=r;continue}let a=Zs[r];if(a>4){o[i++]=65533,n+=a-1;continue}for(r&=a===2?31:a===3?15:7;a>1&&n<e;)r=r<<6|s[n++]&63,a--;if(a>1){o[i++]=65533;continue}r<65536?o[i++]=r:(r-=65536,o[i++]=55296|r>>10&1023,o[i++]=56320|r&1023)}return jv(o,i)},Wv=(s,t)=>{t=t||s.length,t>s.length&&(t=s.length);let e=t-1;for(;e>=0&&(s[e]&192)===128;)e--;return e<0||e===0?t:e+Zs[s[e]]>t?e:t},Ys={string2buf:$v,buf2string:Gv,utf8border:Wv};function Hv(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var Tu=Hv;const Su=Object.prototype.toString,{Z_NO_FLUSH:Xv,Z_SYNC_FLUSH:Zv,Z_FULL_FLUSH:Yv,Z_FINISH:Kv,Z_OK:eo,Z_STREAM_END:Qv,Z_DEFAULT_COMPRESSION:Jv,Z_DEFAULT_STRATEGY:t_,Z_DEFLATED:e_}=yi;function vi(s){this.options=Mo.assign({level:Jv,method:e_,chunkSize:16384,windowBits:15,memLevel:8,strategy:t_},s||{});let t=this.options;t.raw&&t.windowBits>0?t.windowBits=-t.windowBits:t.gzip&&t.windowBits>0&&t.windowBits<16&&(t.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Tu,this.strm.avail_out=0;let e=Fs.deflateInit2(this.strm,t.level,t.method,t.windowBits,t.memLevel,t.strategy);if(e!==eo)throw new Error(Rn[e]);if(t.header&&Fs.deflateSetHeader(this.strm,t.header),t.dictionary){let n;if(typeof t.dictionary=="string"?n=Ys.string2buf(t.dictionary):Su.call(t.dictionary)==="[object ArrayBuffer]"?n=new Uint8Array(t.dictionary):n=t.dictionary,e=Fs.deflateSetDictionary(this.strm,n),e!==eo)throw new Error(Rn[e]);this._dict_set=!0}}vi.prototype.push=function(s,t){const e=this.strm,n=this.options.chunkSize;let i,o;if(this.ended)return!1;for(t===~~t?o=t:o=t===!0?Kv:Xv,typeof s=="string"?e.input=Ys.string2buf(s):Su.call(s)==="[object ArrayBuffer]"?e.input=new Uint8Array(s):e.input=s,e.next_in=0,e.avail_in=e.input.length;;){if(e.avail_out===0&&(e.output=new Uint8Array(n),e.next_out=0,e.avail_out=n),(o===Zv||o===Yv)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(i=Fs.deflate(e,o),i===Qv)return e.next_out>0&&this.onData(e.output.subarray(0,e.next_out)),i=Fs.deflateEnd(this.strm),this.onEnd(i),this.ended=!0,i===eo;if(e.avail_out===0){this.onData(e.output);continue}if(o>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};vi.prototype.onData=function(s){this.chunks.push(s)};vi.prototype.onEnd=function(s){s===eo&&(this.result=Mo.flattenChunks(this.chunks)),this.chunks=[],this.err=s,this.msg=this.strm.msg};function Oa(s,t){const e=new vi(t);if(e.push(s,!0),e.err)throw e.msg||Rn[e.err];return e.result}function n_(s,t){return t=t||{},t.raw=!0,Oa(s,t)}function s_(s,t){return t=t||{},t.gzip=!0,Oa(s,t)}var i_=vi,o_=Oa,r_=n_,a_=s_,l_={Deflate:i_,deflate:o_,deflateRaw:r_,gzip:a_};const Si=16209,c_=16191;var h_=function(t,e){let n,i,o,r,a,c,l,h,u,p,d,m,b,g,f,_,k,v,w,T,x,C,E,S;const M=t.state;n=t.next_in,E=t.input,i=n+(t.avail_in-5),o=t.next_out,S=t.output,r=o-(e-t.avail_out),a=o+(t.avail_out-257),c=M.dmax,l=M.wsize,h=M.whave,u=M.wnext,p=M.window,d=M.hold,m=M.bits,b=M.lencode,g=M.distcode,f=(1<<M.lenbits)-1,_=(1<<M.distbits)-1;t:do{m<15&&(d+=E[n++]<<m,m+=8,d+=E[n++]<<m,m+=8),k=b[d&f];e:for(;;){if(v=k>>>24,d>>>=v,m-=v,v=k>>>16&255,v===0)S[o++]=k&65535;else if(v&16){w=k&65535,v&=15,v&&(m<v&&(d+=E[n++]<<m,m+=8),w+=d&(1<<v)-1,d>>>=v,m-=v),m<15&&(d+=E[n++]<<m,m+=8,d+=E[n++]<<m,m+=8),k=g[d&_];n:for(;;){if(v=k>>>24,d>>>=v,m-=v,v=k>>>16&255,v&16){if(T=k&65535,v&=15,m<v&&(d+=E[n++]<<m,m+=8,m<v&&(d+=E[n++]<<m,m+=8)),T+=d&(1<<v)-1,T>c){t.msg="invalid distance too far back",M.mode=Si;break t}if(d>>>=v,m-=v,v=o-r,T>v){if(v=T-v,v>h&&M.sane){t.msg="invalid distance too far back",M.mode=Si;break t}if(x=0,C=p,u===0){if(x+=l-v,v<w){w-=v;do S[o++]=p[x++];while(--v);x=o-T,C=S}}else if(u<v){if(x+=l+u-v,v-=u,v<w){w-=v;do S[o++]=p[x++];while(--v);if(x=0,u<w){v=u,w-=v;do S[o++]=p[x++];while(--v);x=o-T,C=S}}}else if(x+=u-v,v<w){w-=v;do S[o++]=p[x++];while(--v);x=o-T,C=S}for(;w>2;)S[o++]=C[x++],S[o++]=C[x++],S[o++]=C[x++],w-=3;w&&(S[o++]=C[x++],w>1&&(S[o++]=C[x++]))}else{x=o-T;do S[o++]=S[x++],S[o++]=S[x++],S[o++]=S[x++],w-=3;while(w>2);w&&(S[o++]=S[x++],w>1&&(S[o++]=S[x++]))}}else if((v&64)===0){k=g[(k&65535)+(d&(1<<v)-1)];continue n}else{t.msg="invalid distance code",M.mode=Si;break t}break}}else if((v&64)===0){k=b[(k&65535)+(d&(1<<v)-1)];continue e}else if(v&32){M.mode=c_;break t}else{t.msg="invalid literal/length code",M.mode=Si;break t}break}}while(n<i&&o<a);w=m>>3,n-=w,m-=w<<3,d&=(1<<m)-1,t.next_in=n,t.next_out=o,t.avail_in=n<i?5+(i-n):5-(n-i),t.avail_out=o<a?257+(a-o):257-(o-a),M.hold=d,M.bits=m};const Wn=15,Ol=852,Ll=592,zl=0,Go=1,Vl=2,u_=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),d_=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78]),p_=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),f_=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),m_=(s,t,e,n,i,o,r,a)=>{const c=a.bits;let l=0,h=0,u=0,p=0,d=0,m=0,b=0,g=0,f=0,_=0,k,v,w,T,x,C=null,E;const S=new Uint16Array(Wn+1),M=new Uint16Array(Wn+1);let I=null,A,P,R;for(l=0;l<=Wn;l++)S[l]=0;for(h=0;h<n;h++)S[t[e+h]]++;for(d=c,p=Wn;p>=1&&S[p]===0;p--);if(d>p&&(d=p),p===0)return i[o++]=1<<24|64<<16|0,i[o++]=1<<24|64<<16|0,a.bits=1,0;for(u=1;u<p&&S[u]===0;u++);for(d<u&&(d=u),g=1,l=1;l<=Wn;l++)if(g<<=1,g-=S[l],g<0)return-1;if(g>0&&(s===zl||p!==1))return-1;for(M[1]=0,l=1;l<Wn;l++)M[l+1]=M[l]+S[l];for(h=0;h<n;h++)t[e+h]!==0&&(r[M[t[e+h]]++]=h);if(s===zl?(C=I=r,E=20):s===Go?(C=u_,I=d_,E=257):(C=p_,I=f_,E=0),_=0,h=0,l=u,x=o,m=d,b=0,w=-1,f=1<<d,T=f-1,s===Go&&f>Ol||s===Vl&&f>Ll)return 1;for(;;){A=l-b,r[h]+1<E?(P=0,R=r[h]):r[h]>=E?(P=I[r[h]-E],R=C[r[h]-E]):(P=96,R=0),k=1<<l-b,v=1<<m,u=v;do v-=k,i[x+(_>>b)+v]=A<<24|P<<16|R|0;while(v!==0);for(k=1<<l-1;_&k;)k>>=1;if(k!==0?(_&=k-1,_+=k):_=0,h++,--S[l]===0){if(l===p)break;l=t[e+r[h]]}if(l>d&&(_&T)!==w){for(b===0&&(b=d),x+=u,m=l-b,g=1<<m;m+b<p&&(g-=S[m+b],!(g<=0));)m++,g<<=1;if(f+=1<<m,s===Go&&f>Ol||s===Vl&&f>Ll)return 1;w=_&T,i[w]=d<<24|m<<16|x-o|0}}return _!==0&&(i[x+_]=l-b<<24|64<<16|0),a.bits=d,0};var Os=m_;const g_=0,Mu=1,Iu=2,{Z_FINISH:Ul,Z_BLOCK:y_,Z_TREES:Mi,Z_OK:Dn,Z_STREAM_END:b_,Z_NEED_DICT:v_,Z_STREAM_ERROR:ce,Z_DATA_ERROR:Au,Z_MEM_ERROR:Nu,Z_BUF_ERROR:__,Z_DEFLATED:ql}=yi,Io=16180,$l=16181,jl=16182,Gl=16183,Wl=16184,Hl=16185,Xl=16186,Zl=16187,Yl=16188,Kl=16189,no=16190,Fe=16191,Wo=16192,Ql=16193,Ho=16194,Jl=16195,tc=16196,ec=16197,nc=16198,Ii=16199,Ai=16200,sc=16201,ic=16202,oc=16203,rc=16204,ac=16205,Xo=16206,lc=16207,cc=16208,dt=16209,Pu=16210,Ru=16211,x_=852,w_=592,k_=15,C_=k_,hc=s=>(s>>>24&255)+(s>>>8&65280)+((s&65280)<<8)+((s&255)<<24);function E_(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}const Vn=s=>{if(!s)return 1;const t=s.state;return!t||t.strm!==s||t.mode<Io||t.mode>Ru?1:0},Bu=s=>{if(Vn(s))return ce;const t=s.state;return s.total_in=s.total_out=t.total=0,s.msg="",t.wrap&&(s.adler=t.wrap&1),t.mode=Io,t.last=0,t.havedict=0,t.flags=-1,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new Int32Array(x_),t.distcode=t.distdyn=new Int32Array(w_),t.sane=1,t.back=-1,Dn},Du=s=>{if(Vn(s))return ce;const t=s.state;return t.wsize=0,t.whave=0,t.wnext=0,Bu(s)},Fu=(s,t)=>{let e;if(Vn(s))return ce;const n=s.state;return t<0?(e=0,t=-t):(e=(t>>4)+5,t<48&&(t&=15)),t&&(t<8||t>15)?ce:(n.window!==null&&n.wbits!==t&&(n.window=null),n.wrap=e,n.wbits=t,Du(s))},Ou=(s,t)=>{if(!s)return ce;const e=new E_;s.state=e,e.strm=s,e.window=null,e.mode=Io;const n=Fu(s,t);return n!==Dn&&(s.state=null),n},T_=s=>Ou(s,C_);let uc=!0,Zo,Yo;const S_=s=>{if(uc){Zo=new Int32Array(512),Yo=new Int32Array(32);let t=0;for(;t<144;)s.lens[t++]=8;for(;t<256;)s.lens[t++]=9;for(;t<280;)s.lens[t++]=7;for(;t<288;)s.lens[t++]=8;for(Os(Mu,s.lens,0,288,Zo,0,s.work,{bits:9}),t=0;t<32;)s.lens[t++]=5;Os(Iu,s.lens,0,32,Yo,0,s.work,{bits:5}),uc=!1}s.lencode=Zo,s.lenbits=9,s.distcode=Yo,s.distbits=5},Lu=(s,t,e,n)=>{let i;const o=s.state;return o.window===null&&(o.wsize=1<<o.wbits,o.wnext=0,o.whave=0,o.window=new Uint8Array(o.wsize)),n>=o.wsize?(o.window.set(t.subarray(e-o.wsize,e),0),o.wnext=0,o.whave=o.wsize):(i=o.wsize-o.wnext,i>n&&(i=n),o.window.set(t.subarray(e-n,e-n+i),o.wnext),n-=i,n?(o.window.set(t.subarray(e-n,e),0),o.wnext=n,o.whave=o.wsize):(o.wnext+=i,o.wnext===o.wsize&&(o.wnext=0),o.whave<o.wsize&&(o.whave+=i))),0},M_=(s,t)=>{let e,n,i,o,r,a,c,l,h,u,p,d,m,b,g=0,f,_,k,v,w,T,x,C;const E=new Uint8Array(4);let S,M;const I=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Vn(s)||!s.output||!s.input&&s.avail_in!==0)return ce;e=s.state,e.mode===Fe&&(e.mode=Wo),r=s.next_out,i=s.output,c=s.avail_out,o=s.next_in,n=s.input,a=s.avail_in,l=e.hold,h=e.bits,u=a,p=c,C=Dn;t:for(;;)switch(e.mode){case Io:if(e.wrap===0){e.mode=Wo;break}for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&2&&l===35615){e.wbits===0&&(e.wbits=15),e.check=0,E[0]=l&255,E[1]=l>>>8&255,e.check=Mt(e.check,E,2,0),l=0,h=0,e.mode=$l;break}if(e.head&&(e.head.done=!1),!(e.wrap&1)||(((l&255)<<8)+(l>>8))%31){s.msg="incorrect header check",e.mode=dt;break}if((l&15)!==ql){s.msg="unknown compression method",e.mode=dt;break}if(l>>>=4,h-=4,x=(l&15)+8,e.wbits===0&&(e.wbits=x),x>15||x>e.wbits){s.msg="invalid window size",e.mode=dt;break}e.dmax=1<<e.wbits,e.flags=0,s.adler=e.check=1,e.mode=l&512?Kl:Fe,l=0,h=0;break;case $l:for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.flags=l,(e.flags&255)!==ql){s.msg="unknown compression method",e.mode=dt;break}if(e.flags&57344){s.msg="unknown header flags set",e.mode=dt;break}e.head&&(e.head.text=l>>8&1),e.flags&512&&e.wrap&4&&(E[0]=l&255,E[1]=l>>>8&255,e.check=Mt(e.check,E,2,0)),l=0,h=0,e.mode=jl;case jl:for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.head&&(e.head.time=l),e.flags&512&&e.wrap&4&&(E[0]=l&255,E[1]=l>>>8&255,E[2]=l>>>16&255,E[3]=l>>>24&255,e.check=Mt(e.check,E,4,0)),l=0,h=0,e.mode=Gl;case Gl:for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.head&&(e.head.xflags=l&255,e.head.os=l>>8),e.flags&512&&e.wrap&4&&(E[0]=l&255,E[1]=l>>>8&255,e.check=Mt(e.check,E,2,0)),l=0,h=0,e.mode=Wl;case Wl:if(e.flags&1024){for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.length=l,e.head&&(e.head.extra_len=l),e.flags&512&&e.wrap&4&&(E[0]=l&255,E[1]=l>>>8&255,e.check=Mt(e.check,E,2,0)),l=0,h=0}else e.head&&(e.head.extra=null);e.mode=Hl;case Hl:if(e.flags&1024&&(d=e.length,d>a&&(d=a),d&&(e.head&&(x=e.head.extra_len-e.length,e.head.extra||(e.head.extra=new Uint8Array(e.head.extra_len)),e.head.extra.set(n.subarray(o,o+d),x)),e.flags&512&&e.wrap&4&&(e.check=Mt(e.check,n,d,o)),a-=d,o+=d,e.length-=d),e.length))break t;e.length=0,e.mode=Xl;case Xl:if(e.flags&2048){if(a===0)break t;d=0;do x=n[o+d++],e.head&&x&&e.length<65536&&(e.head.name+=String.fromCharCode(x));while(x&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=Mt(e.check,n,d,o)),a-=d,o+=d,x)break t}else e.head&&(e.head.name=null);e.length=0,e.mode=Zl;case Zl:if(e.flags&4096){if(a===0)break t;d=0;do x=n[o+d++],e.head&&x&&e.length<65536&&(e.head.comment+=String.fromCharCode(x));while(x&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=Mt(e.check,n,d,o)),a-=d,o+=d,x)break t}else e.head&&(e.head.comment=null);e.mode=Yl;case Yl:if(e.flags&512){for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&4&&l!==(e.check&65535)){s.msg="header crc mismatch",e.mode=dt;break}l=0,h=0}e.head&&(e.head.hcrc=e.flags>>9&1,e.head.done=!0),s.adler=e.check=0,e.mode=Fe;break;case Kl:for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}s.adler=e.check=hc(l),l=0,h=0,e.mode=no;case no:if(e.havedict===0)return s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,v_;s.adler=e.check=1,e.mode=Fe;case Fe:if(t===y_||t===Mi)break t;case Wo:if(e.last){l>>>=h&7,h-=h&7,e.mode=Xo;break}for(;h<3;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}switch(e.last=l&1,l>>>=1,h-=1,l&3){case 0:e.mode=Ql;break;case 1:if(S_(e),e.mode=Ii,t===Mi){l>>>=2,h-=2;break t}break;case 2:e.mode=tc;break;case 3:s.msg="invalid block type",e.mode=dt}l>>>=2,h-=2;break;case Ql:for(l>>>=h&7,h-=h&7;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if((l&65535)!==(l>>>16^65535)){s.msg="invalid stored block lengths",e.mode=dt;break}if(e.length=l&65535,l=0,h=0,e.mode=Ho,t===Mi)break t;case Ho:e.mode=Jl;case Jl:if(d=e.length,d){if(d>a&&(d=a),d>c&&(d=c),d===0)break t;i.set(n.subarray(o,o+d),r),a-=d,o+=d,c-=d,r+=d,e.length-=d;break}e.mode=Fe;break;case tc:for(;h<14;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.nlen=(l&31)+257,l>>>=5,h-=5,e.ndist=(l&31)+1,l>>>=5,h-=5,e.ncode=(l&15)+4,l>>>=4,h-=4,e.nlen>286||e.ndist>30){s.msg="too many length or distance symbols",e.mode=dt;break}e.have=0,e.mode=ec;case ec:for(;e.have<e.ncode;){for(;h<3;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.lens[I[e.have++]]=l&7,l>>>=3,h-=3}for(;e.have<19;)e.lens[I[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,S={bits:e.lenbits},C=Os(g_,e.lens,0,19,e.lencode,0,e.work,S),e.lenbits=S.bits,C){s.msg="invalid code lengths set",e.mode=dt;break}e.have=0,e.mode=nc;case nc:for(;e.have<e.nlen+e.ndist;){for(;g=e.lencode[l&(1<<e.lenbits)-1],f=g>>>24,_=g>>>16&255,k=g&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(k<16)l>>>=f,h-=f,e.lens[e.have++]=k;else{if(k===16){for(M=f+2;h<M;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(l>>>=f,h-=f,e.have===0){s.msg="invalid bit length repeat",e.mode=dt;break}x=e.lens[e.have-1],d=3+(l&3),l>>>=2,h-=2}else if(k===17){for(M=f+3;h<M;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=f,h-=f,x=0,d=3+(l&7),l>>>=3,h-=3}else{for(M=f+7;h<M;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=f,h-=f,x=0,d=11+(l&127),l>>>=7,h-=7}if(e.have+d>e.nlen+e.ndist){s.msg="invalid bit length repeat",e.mode=dt;break}for(;d--;)e.lens[e.have++]=x}}if(e.mode===dt)break;if(e.lens[256]===0){s.msg="invalid code -- missing end-of-block",e.mode=dt;break}if(e.lenbits=9,S={bits:e.lenbits},C=Os(Mu,e.lens,0,e.nlen,e.lencode,0,e.work,S),e.lenbits=S.bits,C){s.msg="invalid literal/lengths set",e.mode=dt;break}if(e.distbits=6,e.distcode=e.distdyn,S={bits:e.distbits},C=Os(Iu,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,S),e.distbits=S.bits,C){s.msg="invalid distances set",e.mode=dt;break}if(e.mode=Ii,t===Mi)break t;case Ii:e.mode=Ai;case Ai:if(a>=6&&c>=258){s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,h_(s,p),r=s.next_out,i=s.output,c=s.avail_out,o=s.next_in,n=s.input,a=s.avail_in,l=e.hold,h=e.bits,e.mode===Fe&&(e.back=-1);break}for(e.back=0;g=e.lencode[l&(1<<e.lenbits)-1],f=g>>>24,_=g>>>16&255,k=g&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(_&&(_&240)===0){for(v=f,w=_,T=k;g=e.lencode[T+((l&(1<<v+w)-1)>>v)],f=g>>>24,_=g>>>16&255,k=g&65535,!(v+f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=v,h-=v,e.back+=v}if(l>>>=f,h-=f,e.back+=f,e.length=k,_===0){e.mode=ac;break}if(_&32){e.back=-1,e.mode=Fe;break}if(_&64){s.msg="invalid literal/length code",e.mode=dt;break}e.extra=_&15,e.mode=sc;case sc:if(e.extra){for(M=e.extra;h<M;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.length+=l&(1<<e.extra)-1,l>>>=e.extra,h-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=ic;case ic:for(;g=e.distcode[l&(1<<e.distbits)-1],f=g>>>24,_=g>>>16&255,k=g&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if((_&240)===0){for(v=f,w=_,T=k;g=e.distcode[T+((l&(1<<v+w)-1)>>v)],f=g>>>24,_=g>>>16&255,k=g&65535,!(v+f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=v,h-=v,e.back+=v}if(l>>>=f,h-=f,e.back+=f,_&64){s.msg="invalid distance code",e.mode=dt;break}e.offset=k,e.extra=_&15,e.mode=oc;case oc:if(e.extra){for(M=e.extra;h<M;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.offset+=l&(1<<e.extra)-1,l>>>=e.extra,h-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){s.msg="invalid distance too far back",e.mode=dt;break}e.mode=rc;case rc:if(c===0)break t;if(d=p-c,e.offset>d){if(d=e.offset-d,d>e.whave&&e.sane){s.msg="invalid distance too far back",e.mode=dt;break}d>e.wnext?(d-=e.wnext,m=e.wsize-d):m=e.wnext-d,d>e.length&&(d=e.length),b=e.window}else b=i,m=r-e.offset,d=e.length;d>c&&(d=c),c-=d,e.length-=d;do i[r++]=b[m++];while(--d);e.length===0&&(e.mode=Ai);break;case ac:if(c===0)break t;i[r++]=e.length,c--,e.mode=Ai;break;case Xo:if(e.wrap){for(;h<32;){if(a===0)break t;a--,l|=n[o++]<<h,h+=8}if(p-=c,s.total_out+=p,e.total+=p,e.wrap&4&&p&&(s.adler=e.check=e.flags?Mt(e.check,i,p,r-p):Xs(e.check,i,p,r-p)),p=c,e.wrap&4&&(e.flags?l:hc(l))!==e.check){s.msg="incorrect data check",e.mode=dt;break}l=0,h=0}e.mode=lc;case lc:if(e.wrap&&e.flags){for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&4&&l!==(e.total&4294967295)){s.msg="incorrect length check",e.mode=dt;break}l=0,h=0}e.mode=cc;case cc:C=b_;break t;case dt:C=Au;break t;case Pu:return Nu;case Ru:default:return ce}return s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,(e.wsize||p!==s.avail_out&&e.mode<dt&&(e.mode<Xo||t!==Ul))&&Lu(s,s.output,s.next_out,p-s.avail_out),u-=s.avail_in,p-=s.avail_out,s.total_in+=u,s.total_out+=p,e.total+=p,e.wrap&4&&p&&(s.adler=e.check=e.flags?Mt(e.check,i,p,s.next_out-p):Xs(e.check,i,p,s.next_out-p)),s.data_type=e.bits+(e.last?64:0)+(e.mode===Fe?128:0)+(e.mode===Ii||e.mode===Ho?256:0),(u===0&&p===0||t===Ul)&&C===Dn&&(C=__),C},I_=s=>{if(Vn(s))return ce;let t=s.state;return t.window&&(t.window=null),s.state=null,Dn},A_=(s,t)=>{if(Vn(s))return ce;const e=s.state;return(e.wrap&2)===0?ce:(e.head=t,t.done=!1,Dn)},N_=(s,t)=>{const e=t.length;let n,i,o;return Vn(s)||(n=s.state,n.wrap!==0&&n.mode!==no)?ce:n.mode===no&&(i=1,i=Xs(i,t,e,0),i!==n.check)?Au:(o=Lu(s,t,e,e),o?(n.mode=Pu,Nu):(n.havedict=1,Dn))};var P_=Du,R_=Fu,B_=Bu,D_=T_,F_=Ou,O_=M_,L_=I_,z_=A_,V_=N_,U_="pako inflate (from Nodeca project)",Ve={inflateReset:P_,inflateReset2:R_,inflateResetKeep:B_,inflateInit:D_,inflateInit2:F_,inflate:O_,inflateEnd:L_,inflateGetHeader:z_,inflateSetDictionary:V_,inflateInfo:U_};function q_(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var $_=q_;const zu=Object.prototype.toString,{Z_NO_FLUSH:j_,Z_FINISH:G_,Z_OK:Ks,Z_STREAM_END:Ko,Z_NEED_DICT:Qo,Z_STREAM_ERROR:W_,Z_DATA_ERROR:dc,Z_MEM_ERROR:H_}=yi;function _i(s){this.options=Mo.assign({chunkSize:1024*64,windowBits:15,to:""},s||{});const t=this.options;t.raw&&t.windowBits>=0&&t.windowBits<16&&(t.windowBits=-t.windowBits,t.windowBits===0&&(t.windowBits=-15)),t.windowBits>=0&&t.windowBits<16&&!(s&&s.windowBits)&&(t.windowBits+=32),t.windowBits>15&&t.windowBits<48&&(t.windowBits&15)===0&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Tu,this.strm.avail_out=0;let e=Ve.inflateInit2(this.strm,t.windowBits);if(e!==Ks)throw new Error(Rn[e]);if(this.header=new $_,Ve.inflateGetHeader(this.strm,this.header),t.dictionary&&(typeof t.dictionary=="string"?t.dictionary=Ys.string2buf(t.dictionary):zu.call(t.dictionary)==="[object ArrayBuffer]"&&(t.dictionary=new Uint8Array(t.dictionary)),t.raw&&(e=Ve.inflateSetDictionary(this.strm,t.dictionary),e!==Ks)))throw new Error(Rn[e])}_i.prototype.push=function(s,t){const e=this.strm,n=this.options.chunkSize,i=this.options.dictionary;let o,r,a;if(this.ended)return!1;for(t===~~t?r=t:r=t===!0?G_:j_,zu.call(s)==="[object ArrayBuffer]"?e.input=new Uint8Array(s):e.input=s,e.next_in=0,e.avail_in=e.input.length;;){for(e.avail_out===0&&(e.output=new Uint8Array(n),e.next_out=0,e.avail_out=n),o=Ve.inflate(e,r),o===Qo&&i&&(o=Ve.inflateSetDictionary(e,i),o===Ks?o=Ve.inflate(e,r):o===dc&&(o=Qo));e.avail_in>0&&o===Ko&&e.state.wrap>0&&s[e.next_in]!==0;)Ve.inflateReset(e),o=Ve.inflate(e,r);switch(o){case W_:case dc:case Qo:case H_:return this.onEnd(o),this.ended=!0,!1}if(a=e.avail_out,e.next_out&&(e.avail_out===0||o===Ko))if(this.options.to==="string"){let c=Ys.utf8border(e.output,e.next_out),l=e.next_out-c,h=Ys.buf2string(e.output,c);e.next_out=l,e.avail_out=n-l,l&&e.output.set(e.output.subarray(c,c+l),0),this.onData(h)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out));if(!(o===Ks&&a===0)){if(o===Ko)return o=Ve.inflateEnd(this.strm),this.onEnd(o),this.ended=!0,!0;if(e.avail_in===0)break}}return!0};_i.prototype.onData=function(s){this.chunks.push(s)};_i.prototype.onEnd=function(s){s===Ks&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=Mo.flattenChunks(this.chunks)),this.chunks=[],this.err=s,this.msg=this.strm.msg};function La(s,t){const e=new _i(t);if(e.push(s),e.err)throw e.msg||Rn[e.err];return e.result}function X_(s,t){return t=t||{},t.raw=!0,La(s,t)}var Z_=_i,Y_=La,K_=X_,Q_=La,J_={Inflate:Z_,inflate:Y_,inflateRaw:K_,ungzip:Q_};const{Deflate:tx,deflate:ex,deflateRaw:nx,gzip:sx}=l_,{Inflate:ix,inflate:ox,inflateRaw:rx,ungzip:ax}=J_;var lx=tx,cx=ex,hx=nx,ux=sx,dx=ix,px=ox,fx=rx,mx=ax,gx=yi,Vu={Deflate:lx,deflate:cx,deflateRaw:hx,gzip:ux,Inflate:dx,inflate:px,inflateRaw:fx,ungzip:mx,constants:gx};const yx=8e3;function bx(s){let t="";for(let e=0;e<s.length;e++)t+=String.fromCharCode(s[e]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function vx(s){let t=s.replace(/-/g,"+").replace(/_/g,"/");for(;t.length%4;)t+="=";const e=atob(t),n=new Uint8Array(e.length);for(let i=0;i<e.length;i++)n[i]=e.charCodeAt(i);return n}function Uu(s){var t,e;return{metadata:s.metadata,tracks:s.tracks.map(n=>({...n,notes:n.notes.map(i=>({pitch:i.pitch,startBeat:i.startBeat,duration:i.duration,velocity:i.velocity,trackId:i.trackId,...i.articulation&&i.articulation!=="normal"?{articulation:i.articulation}:{}}))})),...(t=s.sections)!=null&&t.length?{sections:s.sections}:{},...s.visualizationMode?{visualizationMode:s.visualizationMode}:{},...s.blueprint?{blueprint:s.blueprint}:{},...s.cameraPath?{cameraPath:s.cameraPath}:{},...(e=s.automation)!=null&&e.length?{automation:s.automation}:{},history:[]}}function _x(s){const t=Uu(s),e=JSON.stringify(t),n=Vu.deflateRaw(e);return bx(n)}function xx(s){const t=vx(s),e=Vu.inflateRaw(t,{to:"string"});return JSON.parse(e)}function wx(s){const t=_x(s),e=`${window.location.origin}${window.location.pathname}`,n=window.location.hash||"#/",i=`${e}?c=${t}${n}`;return i.length>yx?{url:"",fallbackJson:JSON.stringify(Uu(s),null,2)}:{url:i,fallbackJson:null}}async function kx(s,t,e={}){var k,v,w,T,x,C;const n=e.size??2048,i=s.getCanvas(),o=i.width,r=i.height,a=i.style.width,c=i.style.height;i.width=n,i.height=n,i.style.width=`${n}px`,i.style.height=`${n}px`,s.resize(),s.render();const l=await s.captureFrame();i.width=o,i.height=r,i.style.width=a,i.style.height=c,s.resize();const h=await createImageBitmap(l),u=document.createElement("canvas");u.width=n,u.height=n;const p=u.getContext("2d");p.drawImage(h,0,0,n,n);const d=p.createRadialGradient(n/2,n/2,n*.25,n/2,n/2,n*.72);d.addColorStop(0,"rgba(0,0,0,0)"),d.addColorStop(1,"rgba(0,0,0,0.55)"),p.fillStyle=d,p.fillRect(0,0,n,n);const m=((k=t.metadata)==null?void 0:k.title)||"Untitled",b=`${((w=(v=t.metadata)==null?void 0:v.key)==null?void 0:w.root)??"C"} ${((x=(T=t.metadata)==null?void 0:T.key)==null?void 0:x.mode)??"major"}`,g=`${((C=t.metadata)==null?void 0:C.tempo)??120} BPM`,f=Math.round(n*.04),_=Math.round(n*.022);return p.save(),p.textAlign="center",p.textBaseline="bottom",p.shadowColor="rgba(0,0,0,0.8)",p.shadowBlur=12,p.shadowOffsetY=2,p.font=`500 ${f}px 'Cinzel Decorative', 'Cormorant Garamond', serif`,p.fillStyle="rgba(196, 164, 65, 0.85)",p.fillText(m.toUpperCase(),n/2,n-n*.08),p.font=`400 ${_}px 'Cormorant Garamond', serif`,p.fillStyle="rgba(255, 255, 255, 0.5)",p.fillText(`${b}  ·  ${g}`,n/2,n-n*.04),p.restore(),new Promise((E,S)=>{u.toBlob(M=>{M?E(M):S(new Error("Soundprint capture failed"))},"image/png")})}const Jo={},Ao=(Jo==null?void 0:Jo.VITE_API_BASE)??"http://localhost:3001/api";async function k2(s){const t=new URLSearchParams;t.set("limit",String(s.limit)),s!=null&&s.offset&&t.set("offset",String(s.offset)),s!=null&&s.search&&t.set("search",s.search);const e=await fetch(`${Ao}/compositions?${t}`);if(!e.ok)throw new Error(`Gallery fetch failed: ${e.status}`);return e.json()}async function C2(s){const t=await fetch(`${Ao}/compositions/${s}`);if(!t.ok)throw new Error(`Composition fetch failed: ${t.status}`);return t.json()}async function Cx(s,t,e){const n=await fetch(`${Ao}/compositions`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({composition:s,title:t,author:e})});if(!n.ok)throw new Error(`Publish failed: ${n.status}`);return n.json()}async function E2(s){const t=await fetch(`${Ao}/compositions/${s}/fork`,{method:"POST"});if(!t.ok)throw new Error(`Fork failed: ${t.status}`);return t.json()}const Yt=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"];function Ex(s){if(document.body.classList.add("obs-mode"),s==="green"){document.body.style.background="#00ff00";const t=document.getElementById("fractal-canvas");t&&(t.style.background="#00ff00")}else s==="black"&&(document.body.style.background="#000000")}let Fi=!1;function Tx(){Fi=!Fi,document.body.classList.toggle("obs-mode",Fi)}function Sx(s){const{canvas:t,state:e,renderer:n,mapper:i,player:o,visualPanel:r,nowPlaying:a,remixModal:c,agentLayer:l,sanskritLayer:h,mixerPanel:u,noteEmitter:p,particleSystem:d,theremin:m,momentCapture:b,perfMonitor:g,router:f,playback:_}=s;f.isOBSMode()&&(Fi=!0,Ex(f.getQueryParams().bg)),document.addEventListener("keydown",x=>{var E,S;const C=(E=x.target)==null?void 0:E.tagName;if(!(C==="INPUT"||C==="TEXTAREA"||C==="SELECT")){if(x.shiftKey&&x.key==="O"&&!x.ctrlKey&&!x.metaKey&&!x.altKey){Tx();return}if(x.shiftKey&&x.key==="P"&&!x.ctrlKey&&!x.metaKey&&!x.altKey){g.toggle();return}if(x.key===" "&&!x.shiftKey&&!x.ctrlKey&&!x.metaKey){x.preventDefault(),_.playing?(o.pause(),_.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),_.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),s.controls.updatePlayButton(_.playing),(S=s.editorPage)==null||S.updatePlayState(_.playing);return}if((x.key==="m"||x.key==="M")&&!x.shiftKey&&!x.ctrlKey&&!x.metaKey){const M=n.getMode(),I=Yt.indexOf(M),A=Yt[(I+1)%Yt.length];n.setMode(A),i.setVisualizationMode(A),s.controls.updateMode(A),r.updateMode(A),_.playing||s.renderIdleFrame();return}if(x.key==="?"){_b();return}if(x.key==="Escape"){Ji();return}}});const k=document.getElementById("controls"),v=pb(k,{onPlayPause(){var x;_.playing?(o.pause(),_.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),_.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),(x=s.editorPage)==null||x.updatePlayState(_.playing)},onStop(){var x;o.stop(),_.playing=!1,s.stopRenderLoop(),a.setPlaying(!1),a.updateProgress(1),(x=s.editorPage)==null||x.updatePlayState(!1),s.resetVisuals(),s.renderIdleFrame()},onCycleMode(){const x=n.getMode(),C=Yt.indexOf(x),E=Yt[(C+1)%Yt.length];n.setMode(E),i.setVisualizationMode(E),r.updateMode(E),_.playing||s.renderIdleFrame()},getCurrentMode(){return n.getMode()},isPlaying(){return _.playing},onSave(x){e.send({type:"save_composition",name:x})},onLoad(x){e.send({type:"load_composition",name:x})},onDelete(x){e.send({type:"delete_composition",name:x})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){f.navigate("editor")},onPlaygroundOpen(){f.navigate("playground")},onGalleryOpen(){f.navigate("gallery")},async onPublish(){var E;const x=e.getComposition();if(!x)return;const C=prompt("Your name (optional):")||void 0;try{const S=await Cx(x,(E=x.metadata)==null?void 0:E.title,C);tn.show(`Published! ID: ${S.id}`,"success")}catch(S){console.error("[controls] Publish failed:",S),tn.show("Failed to publish. Is the API server running?","error")}},async onJamSession(){try{const{JamSession:x}=await Yn(async()=>{const{JamSession:A}=await import("./jam-session-DpTO8gCh.js");return{JamSession:A}},[]),{JamUI:C}=await Yn(async()=>{const{JamUI:A}=await import("./jam-ui-B4T-Z63V.js");return{JamUI:A}},[]),E=new x;E.connect("http://localhost:3001");const S=document.createElement("div");document.body.appendChild(S);const M=new C(S,E),I=await M.showJoinModal();if(!I){S.remove(),E.disconnect();return}if(I.action==="create"){const A=e.getComposition();A&&E.createSession(I.name,A)}else I.sessionId&&E.joinSession(I.sessionId,I.name);M.buildPanel(),M.show(),E.onTrackEdit(()=>{s.renderIdleFrame()}),E.onTransport(A=>{A==="play"?(o.play(),_.playing=!0,s.startRenderLoop(),v.updatePlayButton(!0)):A==="pause"?(o.pause(),_.playing=!1,s.stopRenderLoop(),v.updatePlayButton(!1)):A==="stop"&&(o.stop(),_.playing=!1,s.stopRenderLoop(),v.updatePlayButton(!1),s.resetVisuals(),s.renderIdleFrame())})}catch(x){console.error("[controls] Jam session failed:",x),tn.show("Failed to start jam session. Is the API server running?","error")}},onShare(){const x=e.getComposition();if(!x)return;const C=wx(x),E=document.createElement("div");E.className="share-modal-overlay";const S=document.createElement("div");if(S.className="share-modal",C.url){S.innerHTML="<h3>Share Composition</h3>";const A=document.createElement("div");A.className="share-url-box";const P=document.createElement("input");P.type="text",P.readOnly=!0,P.value=C.url;const R=document.createElement("button");R.textContent="Copy",R.addEventListener("click",()=>{navigator.clipboard.writeText(C.url).then(()=>{R.textContent="Copied!",setTimeout(()=>{R.textContent="Copy"},2e3)})}),A.appendChild(P),A.appendChild(R),S.appendChild(A)}else{S.innerHTML=`<h3>Share Composition</h3>
          <p style="color: rgba(196,164,65,0.6); font-size: 12px; margin-bottom: 12px;">
            Composition too large for URL. Copy JSON below:
          </p>`;const A=document.createElement("textarea");A.value=C.fallbackJson||"",A.readOnly=!0,S.appendChild(A);const P=document.createElement("button");P.textContent="Copy JSON",P.addEventListener("click",()=>{navigator.clipboard.writeText(A.value).then(()=>{P.textContent="Copied!",setTimeout(()=>{P.textContent="Copy JSON"},2e3)})}),S.appendChild(P)}const M=document.createElement("div");M.className="share-modal-footer";const I=document.createElement("button");I.textContent="Close",I.addEventListener("click",()=>E.remove()),M.appendChild(I),S.appendChild(M),E.appendChild(S),E.addEventListener("click",A=>{A.target===E&&E.remove()}),document.body.appendChild(E)},async onVideoExport(){var C;const x=e.getComposition();if(x)try{const{ExportModal:E}=await Yn(async()=>{const{ExportModal:R}=await import("./export-modal-DJj7fFNx.js");return{ExportModal:R}},[]),{VideoExporter:S}=await Yn(async()=>{const{VideoExporter:R}=await import("./video-exporter-CjuinfD_.js");return{VideoExporter:R}},[]),M=new E,I=await M.show();if(!I)return;const A=new S(n,i),P=M.showProgress(()=>A.cancel());try{const R=await A.export(x,I,(U,$)=>{P.update(U,$)});P.close();const D=URL.createObjectURL(R),N=document.createElement("a");N.href=D;const V=((C=x.metadata)==null?void 0:C.title)||"fractal-video",z=I.format==="webm"?"webm":"mp4";N.download=`${V}.${z}`,document.body.appendChild(N),N.click(),document.body.removeChild(N),URL.revokeObjectURL(D),s.renderIdleFrame()}catch(R){P.close(),R.message!=="Export cancelled"&&console.error("[controls] Video export failed:",R),s.renderIdleFrame()}}catch(E){console.error("[controls] Failed to load video export modules:",E)}},onRemix(){const x=e.getComposition();if(!x)return;const C=async()=>{const E=my(x),S=gy(x,E),M=await c.show(x,E,S);if(M==="accept"){i.updateFromComposition(E),E.sections&&i.updateSections(E.sections);try{o.scheduleComposition(E)}catch{}l.updateComposition(E),h.updateComposition(E),u.updateComposition(E),p.updateTracks(E.tracks),a.setComposition(E),h.setTheme(i.getCurrentThemeId()),s.renderIdleFrame()}else M==="retry"&&C()};C()},async onScreenshot(){var x;s.renderIdleFrame();try{const C=await n.captureFrame(),E=URL.createObjectURL(C),S=document.createElement("a");S.href=E;const M=e.getComposition(),I=((x=M==null?void 0:M.metadata)==null?void 0:x.title)||"fractal",A=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);S.download=`${I}-${A}.png`,document.body.appendChild(S),S.click(),document.body.removeChild(S),URL.revokeObjectURL(E),tn.show("Screenshot saved","success")}catch(C){console.error("[controls] Screenshot failed:",C),tn.show("Screenshot failed","error")}},async onAlbumArt(){var C;const x=e.getComposition();if(x){s.renderIdleFrame();try{const E=await kx(n,x,{size:2048}),S=URL.createObjectURL(E),M=document.createElement("a");M.href=S;const I=((C=x.metadata)==null?void 0:C.title)||"soundprint",A=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);M.download=`${I}-album-art-${A}.png`,document.body.appendChild(M),M.click(),document.body.removeChild(M),URL.revokeObjectURL(S),s.renderIdleFrame()}catch(E){console.error("[controls] Album art generation failed:",E),s.renderIdleFrame()}}}});s.controls=v;const w=document.getElementById("controls"),T=w.querySelectorAll(".controls-separator")[2];T?(w.insertBefore(b.getSaveButton(),T),w.insertBefore(b.getToggleButton(),b.getSaveButton()),w.insertBefore(m.getToggleButton(),b.getToggleButton())):(w.appendChild(m.getToggleButton()),w.appendChild(b.getToggleButton()),w.appendChild(b.getSaveButton())),new yb(t,{onPinchZoom(x){i.adjustZoom(x),_.playing||s.renderIdleFrame()},onSwipeLeft(){const x=n.getMode(),C=Yt.indexOf(x),E=Yt[(C+1)%Yt.length];n.setMode(E),i.setVisualizationMode(E),v.updateMode(E),r.updateMode(E),_.playing||s.renderIdleFrame()},onSwipeRight(){const x=n.getMode(),C=Yt.indexOf(x),E=Yt[(C-1+Yt.length)%Yt.length];n.setMode(E),i.setVisualizationMode(E),v.updateMode(E),r.updateMode(E),_.playing||s.renderIdleFrame()},onTap(){var x;_.playing?(o.pause(),_.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),_.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),v.updatePlayButton(_.playing),(x=s.editorPage)==null||x.updatePlayState(_.playing)}})}const Mx="midi-fractal",Ix=1,Qe="drafts",tr="current-draft",Ax=2e3,Nx=3e4;class Px{constructor(){y(this,"db",null);y(this,"debounceTimer",null);y(this,"lastSaveTime",0);y(this,"pending",null)}async open(){return new Promise((t,e)=>{const n=indexedDB.open(Mx,Ix);n.onupgradeneeded=()=>{const i=n.result;i.objectStoreNames.contains(Qe)||i.createObjectStore(Qe,{keyPath:"key"})},n.onsuccess=()=>{this.db=n.result,t()},n.onerror=()=>e(n.error)})}scheduleSave(t){if(this.pending=t,Date.now()-this.lastSaveTime>=Nx){this.flush();return}this.debounceTimer&&clearTimeout(this.debounceTimer),this.debounceTimer=setTimeout(()=>this.flush(),Ax)}async flush(){if(this.debounceTimer&&(clearTimeout(this.debounceTimer),this.debounceTimer=null),!this.pending||!this.db)return;const t=this.pending;this.pending=null,this.lastSaveTime=Date.now();try{await this.put({key:tr,composition:t,timestamp:Date.now()})}catch(e){console.warn("[draft-storage] Save failed:",e)}}async getDraft(){return this.db?new Promise((t,e)=>{const o=this.db.transaction(Qe,"readonly").objectStore(Qe).get(tr);o.onsuccess=()=>t(o.result??null),o.onerror=()=>e(o.error)}):null}async clearDraft(){if(this.db)return new Promise((t,e)=>{const o=this.db.transaction(Qe,"readwrite").objectStore(Qe).delete(tr);o.onsuccess=()=>t(),o.onerror=()=>e(o.error)})}put(t){return new Promise((e,n)=>{const r=this.db.transaction(Qe,"readwrite").objectStore(Qe).put(t);r.onsuccess=()=>e(),r.onerror=()=>n(r.error)})}}function Rx(s){const{state:t,renderer:e,mapper:n,agentLayer:i,sanskritLayer:o,mixerPanel:r,noteEmitter:a,nowPlaying:c,visualPanel:l,wordRain:h,particleSystem:u,controls:p,playback:d}=s;t.onStateUpdate(g=>{var f,_;n.updateFromComposition(g),g.sections&&n.updateSections(g.sections),g.cameraPath&&n.setCameraPath(g.cameraPath),g.layerSetup&&e.updateLayerSetup({layer0Mode:g.layerSetup.layers[0].mode,layer1Mode:g.layerSetup.layers[1].mode,layer1Opacity:g.layerSetup.layers[1].opacity,blendMode:g.layerSetup.layers[1].blendMode});try{if(s.player.scheduleComposition(g),d.currentSoloIds.size>0){const k=g.tracks.map(w=>w.id),v=new Set(g.tracks.filter(w=>w.muted).map(w=>w.id));s.player.setSoloTracks(d.currentSoloIds,k,v)}}catch(k){console.warn("[visual-wiring] scheduleComposition error:",k)}i.updateComposition(g),o.updateComposition(g),r.updateComposition(g),a.updateTracks(g.tracks),c.setComposition(g),o.setTheme(n.getCurrentThemeId()),(f=g.blueprint)!=null&&f.genre&&h.setGenre(g.blueprint.genre),(_=s.playgroundPage)==null||_.updateComposition(g),d.playing||s.renderIdleFrame()});const m=new Px;m.open().then(async()=>{try{const g=await m.getDraft();g&&Date.now()-g.timestamp<1440*60*1e3&&tn.show("Unsaved draft found. Click here to restore.","info")}catch{}}).catch(()=>{console.warn("[visual-wiring] IndexedDB unavailable — auto-save disabled")}),t.onStateUpdate(g=>{m.scheduleSave(g)}),t.onAgentVisualsUpdate(g=>{i.updateVisuals(g)}),t.onThemeUpdate(g=>{var _;n.setTheme(g),o.setTheme(g),l.updateTheme(g),(_=s.editorPage)==null||_.updateTheme(g);const f=Pn.get(g);f&&h.setPaletteColors(f.palette.map(k=>k.color)),d.playing||s.renderIdleFrame()}),t.onVisualizationModeUpdate(g=>{var f;e.setMode(g),n.setVisualizationMode(g),p.updateMode(g),l.updateMode(g),(f=s.editorPage)==null||f.updateMode(g),d.playing||s.renderIdleFrame()}),t.onBlueprintUpdate(g=>{n.updateEnergyCurve(g.energyCurve)}),t.onCameraPathUpdate(g=>{n.setCameraPath(g),d.playing||s.renderIdleFrame()}),t.onLayerSetupUpdate(g=>{g?e.updateLayerSetup({layer0Mode:g.layers[0].mode,layer1Mode:g.layers[1].mode,layer1Opacity:g.layers[1].opacity,blendMode:g.layers[1].blendMode}):e.updateLayerSetup(null),d.playing||s.renderIdleFrame()}),t.onTransitionTrigger((g,f)=>{n.triggerTransition(g,f),d.playing||s.renderIdleFrame()}),n.onSectionModeChange(g=>{var f;e.setMode(g),p.updateMode(g),l.updateMode(g),(f=s.editorPage)==null||f.updateMode(g),d.playing||s.renderIdleFrame()}),l.onThemeChange(g=>{n.setTheme(g),o.setTheme(g),t.send({type:"set_theme",themeId:g}),d.playing||s.renderIdleFrame()}),l.onModeChange(g=>{e.setMode(g),n.setVisualizationMode(g),p.updateMode(g),t.send({type:"set_visualization_mode",mode:g}),d.playing||s.renderIdleFrame()}),l.onMoodPresetChange(g=>{n.setMoodPreset(g),d.playing||s.renderIdleFrame()}),l.onReactivityChange(g=>{n.setAudioReactivityScale(g)}),l.onSymmetryChange((g,f)=>{n.setSymmetryMode(g,f),d.playing||s.renderIdleFrame()}),l.onPaletteChange(g=>{n.setCustomPalette(g),d.playing||s.renderIdleFrame()}),l.onVibeChange(g=>{n.setTheme(g.theme),o.setTheme(g.theme),t.send({type:"set_theme",themeId:g.theme}),e.setMode(g.mode),n.setVisualizationMode(g.mode),p.updateMode(g.mode),t.send({type:"set_visualization_mode",mode:g.mode}),n.setMoodPreset(g.mood),n.setAudioReactivityScale(g.reactivity),u.setIntensity(g.particleIntensity),d.playing||s.renderIdleFrame()}),r.onMuteChange((g,f)=>{t.send({type:"mute_track",trackId:g,muted:f})}),r.onVolumeChange((g,f)=>{t.send({type:"set_track_volume",trackId:g,volume:f})});let b=!1;t.onConnectionChange(g=>{if(p.setConnected(g),g&&!b){const f=t.getQueuedCount();f>0&&tn.show(`Reconnected — synced ${f} queued changes`,"success")}else!g&&b&&tn.show("Disconnected — changes will sync when reconnected","warning");b=g}),t.onCompositionList(g=>p.updateCompositionList(g))}function Bx(s){const{state:t,player:e,mapper:n,agentLayer:i,sanskritLayer:o,wordRain:r,noteEmitter:a,nowPlaying:c,theremin:l,controls:h,playback:u}=s;t.onPlaybackCommand(p=>{var d,m,b,g,f,_;switch(p){case"play":e.play(),u.playing=!0,s.startRenderLoop(),h.updatePlayButton(!0),c.setPlaying(!0),(d=s.editorPage)==null||d.updatePlayState(!0),(m=s.playgroundPage)==null||m.updatePlayState(!0);break;case"pause":e.pause(),u.playing=!1,s.stopRenderLoop(),h.updatePlayButton(!1),c.setPlaying(!1),(b=s.editorPage)==null||b.updatePlayState(!1),(g=s.playgroundPage)==null||g.updatePlayState(!1);break;case"stop":e.stop(),u.playing=!1,s.stopRenderLoop(),h.updatePlayButton(!1),c.setPlaying(!1),c.updateProgress(1),(f=s.editorPage)==null||f.updatePlayState(!1),(_=s.playgroundPage)==null||_.updatePlayState(!1),s.resetVisuals(),s.renderIdleFrame();break}}),e.onBeat(p=>{var d;n.updateBeat(p),i.updateBeat(p),o.updateBeat(p),r.onBeat(u.currentAnalysis.beatStrength),(d=s.playgroundPage)==null||d.updatePlayhead(p)}),e.onNote(p=>{a.emitNote(p)}),l.onNoteEmit(p=>{a.emitNote(p)}),c.onSeek(p=>{var d;e.seekToBeat(p),n.updateBeat(p),i.updateBeat(p),o.updateBeat(p),(d=s.editorPage)==null||d.updatePlayhead(p),u.playing||s.renderIdleFrame()})}let pc=!1;function Dx(){if(pc)return;pc=!0;const s=document.createElement("style");s.textContent=`
    /* ===== Editor Page Layout ===== */
    #editor-page {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      background: #050810;
      font-family: 'Cormorant Garamond', serif;
      color: rgba(255, 255, 255, 0.85);
      overflow: hidden;
    }

    .editor-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
      background: rgba(5, 8, 16, 0.8);
      border-bottom: 1px solid rgba(196, 164, 65, 0.12);
      flex-shrink: 0;
      z-index: 10;
    }

    .editor-header-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      letter-spacing: 0.2em;
      color: rgba(196, 164, 65, 0.7);
      text-transform: uppercase;
      flex: 1;
    }

    .editor-body {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    .editor-left {
      flex: 0 0 50%;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      border-right: 1px solid rgba(196, 164, 65, 0.08);
    }

    .editor-right {
      flex: 0 0 50%;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #030508;
    }

    /* ===== Right Panel Tabs ===== */
    .editor-right-tabs {
      display: flex;
      gap: 0;
      flex-shrink: 0;
      background: rgba(5, 8, 16, 0.9);
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
    }

    .editor-right-tab {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 7px 16px;
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: rgba(196, 164, 65, 0.4);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .editor-right-tab:hover {
      color: rgba(196, 164, 65, 0.7);
      background: rgba(196, 164, 65, 0.03);
    }

    .editor-right-tab.active {
      color: rgba(196, 164, 65, 0.85);
      border-bottom-color: rgba(196, 164, 65, 0.5);
    }

    .editor-right-tab-icon {
      font-size: 13px;
    }

    .editor-right-content {
      flex: 1;
      position: relative;
      min-height: 0;
    }

    .editor-right-tab-pane {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .editor-right-tab-pane canvas {
      width: 100% !important;
      height: 100% !important;
    }

    /* Scrollbar for editor panels */
    .editor-left::-webkit-scrollbar {
      width: 4px;
    }
    .editor-left::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    /* ===== Editor Panel (shared card style) ===== */
    .editor-panel {
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 10px;
      padding: 14px 16px;
      backdrop-filter: blur(8px);
    }

    .editor-panel.collapsed {
      padding-bottom: 10px;
    }

    .editor-panel.collapsed .editor-panel-body {
      display: none;
    }

    .editor-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      cursor: pointer;
      user-select: none;
    }

    .editor-panel.collapsed .editor-panel-header {
      margin-bottom: 0;
    }

    .editor-panel-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.6);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .editor-panel-chevron {
      display: inline-block;
      font-size: 9px;
      transition: transform 0.2s;
      color: rgba(196, 164, 65, 0.35);
    }

    .editor-panel.collapsed .editor-panel-chevron {
      transform: rotate(-90deg);
    }

    .editor-panel-header:hover .editor-panel-title {
      color: rgba(196, 164, 65, 0.85);
    }

    .editor-panel-header:hover .editor-panel-chevron {
      color: rgba(196, 164, 65, 0.6);
    }

    .editor-panel-body {
      /* wrapper for collapsible content */
    }

    .editor-panel-header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-panel.collapsed .editor-panel-header-actions {
      display: none;
    }

    .editor-panel.collapsed {
      min-height: unset !important;
      flex: 0 0 auto !important;
    }

    /* ===== Editor Buttons ===== */
    .editor-btn {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.6);
      border-radius: 6px;
      padding: 5px 12px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.3s;
    }

    .editor-btn:hover {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.9);
    }

    .editor-btn.primary {
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.8);
    }

    .editor-btn.primary:hover {
      background: rgba(196, 164, 65, 0.1);
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
      box-shadow: 0 0 12px rgba(196, 164, 65, 0.15);
    }

    .editor-btn.danger {
      border-color: rgba(200, 60, 60, 0.3);
      color: rgba(200, 60, 60, 0.7);
    }

    .editor-btn.danger:hover {
      background: rgba(200, 60, 60, 0.08);
      border-color: rgba(200, 60, 60, 0.5);
      color: rgba(200, 60, 60, 0.9);
    }

    .editor-btn.small {
      padding: 3px 8px;
      font-size: 11px;
    }

    /* ===== Editor Inputs ===== */
    .editor-input {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 5px 10px;
      color: rgba(196, 164, 65, 0.85);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .editor-input:focus {
      border-color: rgba(196, 164, 65, 0.35);
    }

    .editor-input::placeholder {
      color: rgba(196, 164, 65, 0.3);
    }

    .editor-select {
      background: rgba(10, 14, 31, 0.8);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 5px 8px;
      color: rgba(196, 164, 65, 0.85);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      cursor: pointer;
      transition: border-color 0.3s;
    }

    .editor-select:focus {
      border-color: rgba(196, 164, 65, 0.35);
    }

    .editor-select option {
      background: #0a0e1f;
      color: rgba(196, 164, 65, 0.85);
    }

    /* ===== Metadata Editor ===== */
    .metadata-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .metadata-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .metadata-field.full-width {
      grid-column: 1 / -1;
    }

    .metadata-label {
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.4);
    }

    .metadata-title-input {
      font-size: 18px;
      font-family: 'Cinzel Decorative', serif;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 6px;
      padding: 4px 8px;
      color: rgba(196, 164, 65, 0.85);
      outline: none;
      transition: border-color 0.3s;
    }

    .metadata-title-input:hover,
    .metadata-title-input:focus {
      border-color: rgba(196, 164, 65, 0.2);
    }

    /* ===== Track Editor ===== */
    .track-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .track-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      background: rgba(5, 8, 16, 0.4);
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.2s;
    }

    .track-item:hover {
      background: rgba(196, 164, 65, 0.03);
      border-color: rgba(196, 164, 65, 0.08);
    }

    .track-item.selected {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.2);
    }

    .track-color {
      width: 4px;
      height: 28px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .track-info {
      flex: 1;
      min-width: 0;
    }

    .track-name {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-meta {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.4);
    }

    .track-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .note-badge {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.5);
      background: rgba(196, 164, 65, 0.06);
      padding: 1px 6px;
      border-radius: 8px;
    }

    /* ===== Song Browser ===== */
    .browser-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .browser-card {
      background: rgba(5, 8, 16, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.08);
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .browser-card:hover {
      background: rgba(196, 164, 65, 0.04);
      border-color: rgba(196, 164, 65, 0.2);
    }

    .browser-card.new-card {
      border-style: dashed;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80px;
      color: rgba(196, 164, 65, 0.4);
      font-size: 13px;
    }

    .browser-card.new-card:hover {
      color: rgba(196, 164, 65, 0.7);
    }

    .browser-card-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      color: rgba(196, 164, 65, 0.8);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .browser-card-meta {
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      margin-bottom: 8px;
    }

    .browser-card-actions {
      display: flex;
      gap: 4px;
    }

    .browser-search {
      width: 100%;
      margin-bottom: 10px;
    }

    /* ===== Piano Roll ===== */
    .piano-roll-container {
      position: relative;
      min-height: 0;
      flex: 1;
    }

    .piano-roll-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 6px;
      cursor: crosshair;
    }

    .piano-roll-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      flex-shrink: 0;
    }

    .piano-roll-info {
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      margin-left: auto;
    }

    /* ===== Section Editor ===== */
    .section-timeline {
      display: flex;
      height: 32px;
      gap: 1px;
      border-radius: 4px;
      overflow: hidden;
      background: rgba(0, 0, 0, 0.3);
      margin-bottom: 8px;
    }

    .section-block {
      flex-grow: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      transition: filter 0.2s;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 0 4px;
    }

    .section-block:hover {
      filter: brightness(1.3);
    }

    .section-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .section-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 4px;
      background: rgba(5, 8, 16, 0.4);
      font-size: 12px;
    }

    .section-color-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .section-item-info {
      flex: 1;
      min-width: 0;
      color: rgba(255, 255, 255, 0.7);
    }

    .section-item-beats {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.4);
    }

    /* ===== Connection indicator in editor ===== */
    .editor-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.5);
    }

    .editor-status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
    }

    .editor-status-dot.connected {
      background: rgba(100, 200, 100, 0.8);
      box-shadow: 0 0 6px rgba(100, 200, 100, 0.4);
    }

    /* ===== Header Transport & Save Controls ===== */
    .editor-header-controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-transport-btn {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 6px;
      color: rgba(196, 164, 65, 0.6);
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
      padding: 0;
      line-height: 1;
    }

    .editor-transport-btn:hover {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.9);
    }

    .editor-transport-btn.playing {
      border-color: rgba(100, 200, 100, 0.3);
      color: rgba(100, 200, 100, 0.8);
    }

    .editor-transport-btn.playing:hover {
      background: rgba(100, 200, 100, 0.06);
      border-color: rgba(100, 200, 100, 0.5);
      color: rgba(100, 200, 100, 1);
    }

    /* ===== Section Override Badges ===== */
    .section-override-badge {
      font-size: 8px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 1px 4px;
      border-radius: 3px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .section-override-badge.mode {
      background: rgba(80, 140, 255, 0.15);
      color: rgba(120, 170, 255, 0.8);
      border: 1px solid rgba(80, 140, 255, 0.2);
    }

    .section-override-badge.theme {
      background: rgba(196, 164, 65, 0.1);
      color: rgba(196, 164, 65, 0.7);
      border: 1px solid rgba(196, 164, 65, 0.2);
    }

    .section-override-badge.transition {
      background: rgba(160, 100, 255, 0.12);
      color: rgba(180, 130, 255, 0.8);
      border: 1px solid rgba(160, 100, 255, 0.2);
    }

    /* ===== Section Energy Bar ===== */
    .section-energy-bar {
      width: 30px;
      height: 6px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 3px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .section-energy-fill {
      height: 100%;
      background: rgba(196, 164, 65, 0.5);
      border-radius: 3px;
      transition: width 0.3s;
    }

    /* ===== Chord Helper ===== */
    .chord-grid {
      display: flex;
      gap: 4px;
      margin-bottom: 10px;
      transition: opacity 0.2s;
    }

    .chord-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 8px 4px;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .chord-btn:hover {
      background: rgba(196, 164, 65, 0.1);
      border-color: rgba(196, 164, 65, 0.35);
    }

    .chord-btn:active {
      background: rgba(196, 164, 65, 0.18);
      transform: scale(0.96);
    }

    .chord-btn-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.85);
    }

    .chord-btn-numeral {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.5);
      letter-spacing: 0.05em;
    }

    .chord-controls {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      flex-wrap: wrap;
    }

    .chord-control-group {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .chord-disabled-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(5, 8, 16, 0.6);
      color: rgba(196, 164, 65, 0.4);
      font-size: 11px;
      letter-spacing: 0.08em;
      border-radius: 8px;
      pointer-events: none;
    }

    /* ===== Generation Toolbar ===== */
    .gen-toolbar {
      display: flex;
      align-items: center;
      padding: 6px 10px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      background: rgba(10, 14, 31, 0.4);
      flex-shrink: 0;
      overflow-x: auto;
      gap: 8px;
    }

    .gen-toolbar::-webkit-scrollbar {
      height: 3px;
    }
    .gen-toolbar::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.15);
      border-radius: 2px;
    }

    .gen-toolbar-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: nowrap;
      width: 100%;
    }

    .gen-toolbar-label {
      font-family: 'Cinzel Decorative', serif;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.5);
      flex-shrink: 0;
    }

    .gen-toolbar-sep {
      width: 1px;
      height: 20px;
      background: rgba(196, 164, 65, 0.1);
      flex-shrink: 0;
    }

    .gen-pill-group {
      display: flex;
      gap: 3px;
      flex-shrink: 0;
    }

    .gen-pill {
      padding: 3px 8px;
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 10px;
      color: rgba(196, 164, 65, 0.5);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .gen-pill:hover {
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.8);
    }

    .gen-pill.active {
      background: rgba(196, 164, 65, 0.12);
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.9);
    }

    .gen-pill.small {
      font-size: 10px;
      padding: 2px 6px;
    }

    .gen-pill.large {
      font-size: 13px;
      padding: 6px 14px;
      border-radius: 14px;
    }

    .gen-beat-input {
      width: 48px;
      text-align: center;
      font-size: 11px;
      padding: 3px 4px;
    }

    .gen-btn {
      flex-shrink: 0;
    }

    .gen-slider-group {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .gen-slider-label {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(196, 164, 65, 0.4);
      white-space: nowrap;
    }

    .gen-slider {
      width: 50px;
      height: 3px;
      -webkit-appearance: none;
      appearance: none;
      background: rgba(196, 164, 65, 0.15);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
    }

    .gen-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.6);
      cursor: pointer;
    }

    /* ===== Quick Start Modal ===== */
    .qs-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(4px);
    }

    .qs-modal {
      position: relative;
      background: rgba(10, 14, 31, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 16px;
      padding: 32px 36px;
      max-width: 520px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    }

    .qs-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 20px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.85);
      text-align: center;
      margin-bottom: 4px;
    }

    .qs-subtitle {
      font-size: 12px;
      color: rgba(196, 164, 65, 0.4);
      text-align: center;
      margin-bottom: 24px;
      letter-spacing: 0.06em;
    }

    .qs-section {
      margin-bottom: 18px;
    }

    .qs-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: rgba(196, 164, 65, 0.5);
      margin-bottom: 8px;
    }

    .qs-pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .qs-status {
      font-size: 11px;
      color: rgba(196, 164, 65, 0.5);
      text-align: center;
      min-height: 18px;
      margin-bottom: 8px;
      letter-spacing: 0.04em;
    }

    .qs-create-btn {
      display: block;
      width: 100%;
      padding: 10px 0;
      font-size: 14px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .qs-create-btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    .qs-close {
      position: absolute;
      top: 12px;
      right: 16px;
      background: none;
      border: none;
      color: rgba(196, 164, 65, 0.4);
      font-size: 20px;
      cursor: pointer;
      padding: 4px;
      line-height: 1;
    }

    .qs-close:hover {
      color: rgba(196, 164, 65, 0.8);
    }

    .browser-card.qs-card {
      border-color: rgba(196, 164, 65, 0.2);
      color: rgba(196, 164, 65, 0.6);
    }

    .browser-card.qs-card:hover {
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.9);
      background: rgba(196, 164, 65, 0.06);
    }

    .qs-card-icon {
      margin-right: 4px;
    }
  `,document.head.appendChild(s)}class Fx{constructor(t,e){y(this,"container");y(this,"callbacks");y(this,"list",[]);y(this,"searchTerm","");y(this,"gridEl");y(this,"searchInput");y(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',n.addEventListener("click",()=>this.toggle()),n.appendChild(i),this.panelEl.appendChild(n);const o=document.createElement("div");o.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),o.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",o.appendChild(this.gridEl),this.panelEl.appendChild(o),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");if(t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t),this.callbacks.onQuickStart){const n=document.createElement("div");n.className="browser-card new-card qs-card",n.innerHTML='<span class="qs-card-icon">✨</span> Surprise Me',n.addEventListener("click",()=>this.callbacks.onQuickStart()),this.gridEl.appendChild(n)}const e=this.list.filter(n=>n.name.toLowerCase().includes(this.searchTerm)||n.title.toLowerCase().includes(this.searchTerm));for(const n of e){const i=document.createElement("div");i.className="browser-card";const o=document.createElement("div");o.className="browser-card-title",o.textContent=n.title||n.name,i.appendChild(o);const r=document.createElement("div");r.className="browser-card-meta",r.textContent=`${n.key.root} ${n.key.mode} · ${n.tempo} bpm · ${n.trackCount} tracks`,i.appendChild(r);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",u=>{u.stopPropagation(),this.callbacks.onLoad(n.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let h=null;l.addEventListener("click",u=>{u.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(n.name),h&&clearTimeout(h)):(l.textContent="Sure?",h=setTimeout(()=>{l.textContent="Delete",h=null},3e3))}),a.appendChild(l),i.appendChild(a),this.gridEl.appendChild(i)}}}const Ox=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class Lx{constructor(t,e){y(this,"container");y(this,"send");y(this,"titleInput");y(this,"tempoInput");y(this,"rootSelect");y(this,"modeSelect");y(this,"tsNumInput");y(this,"tsDenInput");y(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const n=document.createElement("div");n.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),n.appendChild(this.titleInput);const i=document.createElement("div");i.className="metadata-grid";const o=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const p=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(p),this.send({type:"set_tempo",bpm:p})}),o.appendChild(this.tempoInput),i.appendChild(o);const r=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const p of Ox){const d=document.createElement("option");d.value=p,d.textContent=p,this.rootSelect.appendChild(d)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const p of["major","minor"]){const d=document.createElement("option");d.value=p,d.textContent=p,this.modeSelect.appendChild(d)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),r.appendChild(a),i.appendChild(r);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const h=document.createElement("span");h.textContent="/",h.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const u=()=>{const p=parseInt(this.tsNumInput.value)||4,d=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:p,denominator:d})};this.tsNumInput.addEventListener("change",u),this.tsDenInput.addEventListener("change",u),l.appendChild(this.tsNumInput),l.appendChild(h),l.appendChild(this.tsDenInput),c.appendChild(l),i.appendChild(c),n.appendChild(i),this.panelEl.appendChild(n),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const n=document.createElement("div");return n.className="metadata-label",n.textContent=t,e.appendChild(n),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const fc=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],Ar={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"};class zx{constructor(t,e){y(this,"container");y(this,"send");y(this,"listEl");y(this,"panelEl");y(this,"selectedTrackId",null);y(this,"trackSelectListeners",[]);y(this,"soloChangeListeners",[]);y(this,"sidechainChangeListeners",[]);y(this,"soloedTracks",new Set);y(this,"tracks",[]);y(this,"pendingSelectNew",!1);this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',n.addEventListener("click",()=>this.toggle());const o=document.createElement("div");o.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add Track",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),o.appendChild(r),n.appendChild(i),n.appendChild(o),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectListeners.push(t)}onSoloChange(t){this.soloChangeListeners.push(t)}onSidechainChange(t){this.sidechainChangeListeners.push(t)}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){const e=new Set(this.tracks.map(o=>o.id));if(this.tracks=t.tracks,this.pendingSelectNew){const o=t.tracks.find(r=>!e.has(r.id));o&&(this.pendingSelectNew=!1,this.selectedTrackId=o.id,this.trackSelectListeners.forEach(r=>r(o.id)))}const n=new Set(t.tracks.map(o=>o.id));let i=!1;for(const o of this.soloedTracks)n.has(o)||(this.soloedTracks.delete(o),i=!0);i&&this.soloChangeListeners.forEach(o=>o(this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),this.trackSelectListeners.forEach(f=>f(this.selectedTrackId))});const n=document.createElement("div");n.className="track-color",n.style.background=Ar[t.instrument]||"#666",e.appendChild(n);const i=document.createElement("div");i.className="track-info";const o=document.createElement("div");o.className="track-name",o.textContent=t.name;const r=document.createElement("div");r.className="track-meta",r.textContent=t.instrument,i.appendChild(o),i.appendChild(r),e.appendChild(i);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const f of fc){const _=document.createElement("option");_.value=f,_.textContent=f,f===t.instrument&&(_.selected=!0),l.appendChild(_)}l.addEventListener("click",f=>f.stopPropagation()),l.addEventListener("change",f=>{f.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const h=this.tracks.filter(f=>f.id!==t.id);if(h.length>0){const f=document.createElement("select");f.className="editor-select",f.style.fontSize="10px",f.style.padding="2px 4px",f.style.maxWidth="60px",f.title="Sidechain source (ducks this track)";const _=document.createElement("option");_.value="",_.textContent="SC:Off",f.appendChild(_);for(const k of h){const v=document.createElement("option");v.value=k.id,v.textContent=`SC:${k.name.substring(0,6)}`,t.sidechainSource===k.id&&(v.selected=!0),f.appendChild(v)}f.addEventListener("click",k=>k.stopPropagation()),f.addEventListener("change",k=>{k.stopPropagation();const v=f.value||null;this.sidechainChangeListeners.forEach(w=>w(t.id,v))}),c.appendChild(f)}const u=this.soloedTracks.has(t.id),p=document.createElement("button");p.className="editor-btn small",p.textContent="S",p.style.opacity=u?"1":"0.4",p.style.color=u?"rgba(218,165,32,0.95)":"",p.style.fontWeight=u?"700":"",p.title=u?"Unsolo":"Solo",p.addEventListener("click",f=>{f.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),this.soloChangeListeners.forEach(_=>_(this.soloedTracks)),this.render()}),c.appendChild(p);const d=document.createElement("button");d.className="editor-btn small",d.textContent=t.muted?"M✕":"M",d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",f=>{f.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const m=document.createElement("button");m.className="editor-btn small",m.textContent="Clear",m.addEventListener("click",f=>{f.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(m);const b=document.createElement("button");b.className="editor-btn small danger",b.textContent="Del";let g=null;b.addEventListener("click",f=>{f.stopPropagation(),b.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,this.trackSelectListeners.forEach(_=>_(null))),g&&clearTimeout(g)):(b.textContent="Sure?",g=setTimeout(()=>{b.textContent="Del",g=null},3e3))}),c.appendChild(b),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-track-form"))return;const t=document.createElement("div");t.className="track-item add-track-form",t.style.flexDirection="column",t.style.alignItems="stretch",t.style.gap="8px",t.style.padding="10px",t.style.borderColor="rgba(196,164,65,0.2)";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Track name",n.style.flex="1",e.appendChild(n);const i=document.createElement("select");i.className="editor-select";for(const c of fc){const l=document.createElement("option");l.value=c,l.textContent=c,i.appendChild(l)}e.appendChild(i),t.appendChild(e);const o=document.createElement("div");o.style.display="flex",o.style.gap="6px",o.style.justifyContent="flex-end";const r=document.createElement("button");r.className="editor-btn small",r.textContent="Cancel",r.addEventListener("click",()=>t.remove()),o.appendChild(r);const a=document.createElement("button");a.className="editor-btn small primary",a.textContent="Create",a.addEventListener("click",()=>{const c=n.value.trim()||`Track ${this.tracks.length+1}`;if(this.send({type:"create_track",name:c,instrument:i.value}))this.pendingSelectNew=!0,t.remove();else{let h=t.querySelector(".add-track-error");h||(h=document.createElement("div"),h.className="add-track-error",h.style.cssText="color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;",t.appendChild(h)),h.textContent="Not connected to server. Check that the MCP server is running."}}),o.appendChild(a),n.addEventListener("keydown",c=>{c.key==="Enter"&&a.click(),c.key==="Escape"&&t.remove()}),t.appendChild(o),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const se=24,St=96,mc=St-se,Vx=10,Ux=40,X=36,G=20,Ni=60,qu=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],qx=100,gc=new Set([1,3,6,8,10]),yc={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]},ws={intro:[100,160,255],verse:[100,200,120],chorus:[255,175,50],bridge:[175,100,255],outro:[100,140,200],drop:[255,70,70],breakdown:[70,90,220],buildup:[255,200,70],solo:[255,100,180]};function er(s){const t=qu[s%12],e=Math.floor(s/12)-1;return`${t}${e}`}function bc(s){const t=s.replace("#","");return[parseInt(t.substring(0,2),16),parseInt(t.substring(2,4),16),parseInt(t.substring(4,6),16)]}const Ls=class Ls{constructor(t,e){y(this,"container");y(this,"send");y(this,"canvas");y(this,"ctx");y(this,"track",null);y(this,"trackId",null);y(this,"scrollX",0);y(this,"scrollY",0);y(this,"zoomX",1);y(this,"zoomY",1);y(this,"selectedNotes",new Set);y(this,"playheadBeat",1);y(this,"totalBeats",64);y(this,"isPlaying",!1);y(this,"autoFollow",!0);y(this,"lastPlayheadX",0);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"isSettingLoop",!1);y(this,"loopDragStartBeat",0);y(this,"loopChangeCallbacks",[]);y(this,"drag",null);y(this,"hoverNoteIndex",-1);y(this,"mode","draw");y(this,"marqueeRect",null);y(this,"undoStack",[]);y(this,"redoStack",[]);y(this,"preDragSnapshots",[]);y(this,"clipboard",null);y(this,"showVelocityLane",!0);y(this,"velocityDrag",null);y(this,"velocityDrawMode","off");y(this,"velocityCurveStart",null);y(this,"velocityCurveEnd",null);y(this,"velocityCurvePreDrag",[]);y(this,"showGhostNotes",!0);y(this,"composition",null);y(this,"sections",[]);y(this,"showSections",!0);y(this,"snapToScale",!1);y(this,"scalePitchClasses",new Set);y(this,"defaultVelocity",80);y(this,"defaultDuration",1);y(this,"defaultArticulation","normal");y(this,"contextMenuEl",null);y(this,"stepInputMode",!1);y(this,"stepCursor",1);y(this,"stepBaseOctave",4);y(this,"stepInputKeys",new Set);y(this,"stepInputTimer",null);y(this,"modeStepBtn");y(this,"showMinimap",!1);y(this,"minimapCanvas");y(this,"minimapCtx");y(this,"minimapH",50);y(this,"minimapDrag",!1);y(this,"modeMinimapBtn");y(this,"infoEl");y(this,"hintEl");y(this,"toolbarEl");y(this,"modeDrawBtn");y(this,"modeSelectBtn");y(this,"modeSectionsBtn");y(this,"modeGhostBtn");y(this,"modeScaleBtn");y(this,"modeVelBtn");y(this,"tooltipEl");y(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const n=document.createElement("div");n.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),n.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),n.appendChild(this.modeSelectBtn),this.modeStepBtn=document.createElement("button"),this.modeStepBtn.className="editor-btn small",this.modeStepBtn.textContent="⌨",this.modeStepBtn.title="Step input: enter notes via keyboard",this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeStepBtn.addEventListener("click",()=>this.toggleStepInput()),n.appendChild(this.modeStepBtn),this.modeMinimapBtn=document.createElement("button"),this.modeMinimapBtn.className="editor-btn small",this.modeMinimapBtn.textContent="M",this.modeMinimapBtn.title="Toggle mini-map overview",this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;",this.modeMinimapBtn.addEventListener("click",()=>this.toggleMinimap()),n.appendChild(this.modeMinimapBtn),this.toolbarEl.appendChild(n),this.modeSectionsBtn=document.createElement("button"),this.modeSectionsBtn.className="editor-btn small",this.modeSectionsBtn.textContent="§",this.modeSectionsBtn.title="Toggle section overlay",this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSectionsBtn.addEventListener("click",()=>this.toggleSections()),this.toolbarEl.appendChild(this.modeSectionsBtn),this.modeGhostBtn=document.createElement("button"),this.modeGhostBtn.className="editor-btn small",this.modeGhostBtn.textContent="G",this.modeGhostBtn.title="Show/hide ghost notes from other tracks",this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeGhostBtn.addEventListener("click",()=>this.toggleGhostNotes()),this.toolbarEl.appendChild(this.modeGhostBtn),this.modeScaleBtn=document.createElement("button"),this.modeScaleBtn.className="editor-btn small",this.modeScaleBtn.textContent="S",this.modeScaleBtn.title="Snap to scale: constrain notes to scale tones",this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.modeScaleBtn.addEventListener("click",()=>this.toggleSnapToScale()),this.toolbarEl.appendChild(this.modeScaleBtn),this.modeVelBtn=document.createElement("button"),this.modeVelBtn.className="editor-btn small",this.modeVelBtn.textContent="V",this.modeVelBtn.title="Toggle velocity lane",this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeVelBtn.addEventListener("click",()=>this.toggleVelocityLane()),this.toolbarEl.appendChild(this.modeVelBtn);const i=document.createElement("button");i.className="editor-btn small",i.textContent="~",i.title="Velocity curve draw: off → linear → arc → off",i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",i.addEventListener("click",()=>{const f=["off","linear","arc"],_=f.indexOf(this.velocityDrawMode);this.velocityDrawMode=f[(_+1)%f.length],this.velocityDrawMode==="off"?(i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",i.title="Velocity curve draw: off → linear → arc → off"):(i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15); font-weight: bold;",i.title=`Velocity curve: ${this.velocityDrawMode} (click to cycle)`),i.textContent=this.velocityDrawMode==="arc"?"⌒":"~"}),this.toolbarEl.appendChild(i);const o=document.createElement("select");o.className="editor-select",o.style.fontSize="10px",o.title="Advanced selection tools";const r=[["Select...",""],["Same Pitch","pitch"],["Same Octave","octave"],["Loop Region","loop"],["High Velocity (>80)","vel-high"],["Low Velocity (<50)","vel-low"],["Similar Notes","similar"]];for(const[f,_]of r){const k=document.createElement("option");k.value=_,k.textContent=f,o.appendChild(k)}o.addEventListener("change",()=>{var _,k;const f=o.value;if(f==="pitch"&&this.track&&this.selectedNotes.size>0){const v=this.selectedNotes.values().next().value;v!==void 0&&this.selectByPitch((_=this.track.notes[v])==null?void 0:_.pitch)}else if(f==="octave"&&this.track&&this.selectedNotes.size>0){const v=this.selectedNotes.values().next().value;v!==void 0&&this.selectByOctave(Math.floor(((k=this.track.notes[v])==null?void 0:k.pitch)/12))}else f==="loop"?this.selectInLoopRegion():f==="vel-high"?this.selectByVelocityRange(80,127):f==="vel-low"?this.selectByVelocityRange(1,50):f==="similar"&&this.selectSimilar();o.value=""}),this.toolbarEl.appendChild(o);const a=document.createElement("span");a.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",a.textContent="Art:",this.toolbarEl.appendChild(a);const c=document.createElement("select");c.className="editor-select",c.style.fontSize="10px",c.title="Default articulation for new notes (right-click note to change)";const l=[["Normal","normal"],["Staccato","staccato"],["Legato","legato"],["Accent","accent"],["Tenuto","tenuto"],["Ghost","ghost"]];for(const[f,_]of l){const k=document.createElement("option");k.value=_,k.textContent=f,c.appendChild(k)}c.addEventListener("change",()=>{if(this.defaultArticulation=c.value,this.track&&this.selectedNotes.size>0){const f=[];for(const k of this.selectedNotes)k<this.track.notes.length&&f.push(this.snapshotNote(this.track.notes[k]));for(const k of this.selectedNotes){const v=this.track.notes[k];v&&(v.articulation=this.defaultArticulation==="normal"?void 0:this.defaultArticulation)}const _=[];for(const k of this.selectedNotes)k<this.track.notes.length&&_.push(this.snapshotNote(this.track.notes[k]));this.pushUndo({type:"articulation",before:f,after:_}),this.commitNotes(),this.draw()}}),this.toolbarEl.appendChild(c);const h=document.createElement("span");h.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",h.textContent="Velocity:",this.toolbarEl.appendChild(h);const u=document.createElement("input");u.className="editor-input",u.type="number",u.min="1",u.max="127",u.value=String(this.defaultVelocity),u.style.width="50px",u.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(u.value)||80))}),this.toolbarEl.appendChild(u);const p=document.createElement("span");p.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",p.textContent="Duration:",this.toolbarEl.appendChild(p);const d=document.createElement("select");d.className="editor-select",d.style.fontSize="10px";const m=[["1/16",.0625],["1/8T",1/12],["1/8",.125],["1/4T",1/6],["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]];for(const[f,_]of m){const k=document.createElement("option");k.value=String(_),k.textContent=f+" beat",_===1&&(k.selected=!0),d.appendChild(k)}d.addEventListener("change",()=>{this.defaultDuration=parseFloat(d.value),this.draw()}),this.toolbarEl.appendChild(d),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · Alt+scroll: V-zoom",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.minimapCanvas=document.createElement("canvas"),this.minimapCanvas.style.cssText=`display: none; width: 100%; height: ${this.minimapH}px; flex-shrink: 0; cursor: pointer; border-bottom: 1px solid rgba(196,164,65,0.08);`,this.minimapCanvas.addEventListener("mousedown",f=>this.onMinimapMouseDown(f)),this.minimapCanvas.addEventListener("mousemove",f=>this.onMinimapMouseMove(f)),this.minimapCanvas.addEventListener("mouseup",()=>{this.minimapDrag=!1}),this.minimapCanvas.addEventListener("mouseleave",()=>{this.minimapDrag=!1}),this.container.appendChild(this.minimapCanvas),this.minimapCtx=this.minimapCanvas.getContext("2d"),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const b=document.createElement("div");b.className="piano-roll-container",b.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",b.appendChild(this.canvas),b.appendChild(this.emptyStateEl),this.tooltipEl=document.createElement("div"),this.tooltipEl.style.cssText='position: absolute; pointer-events: none; z-index: 10; display: none; background: rgba(10, 14, 28, 0.9); color: rgba(196, 164, 65, 0.8); padding: 2px 6px; border-radius: 3px; font: 9px "Cormorant Garamond", serif; white-space: nowrap;',b.appendChild(this.tooltipEl),this.container.appendChild(b),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",f=>this.onMouseDown(f)),this.canvas.addEventListener("mousemove",f=>this.onMouseMove(f)),this.canvas.addEventListener("mouseup",f=>this.onMouseUp(f)),this.canvas.addEventListener("wheel",f=>this.onWheel(f),{passive:!1}),this.canvas.addEventListener("dblclick",f=>this.onDoubleClick(f)),this.canvas.addEventListener("mouseleave",()=>{this.tooltipEl.style.display="none"}),this.canvas.addEventListener("contextmenu",f=>this.onContextMenu(f)),document.addEventListener("mouseup",f=>{this.isSettingLoop&&this.onMouseUp(f)}),document.addEventListener("keydown",f=>{if(this.container.offsetParent===null||document.activeElement!==this.canvas&&document.activeElement!==document.body||this.stepInputMode&&this.handleStepInput(f))return;const _=f.metaKey||f.ctrlKey;if((f.key==="Delete"||f.key==="Backspace")&&this.selectedNotes.size>0&&this.track){f.preventDefault(),this.deleteSelectedNotes();return}if(f.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)){this.clearLoop();return}if(_&&f.key==="z"&&!f.shiftKey){f.preventDefault(),this.undo();return}if(_&&f.key==="z"&&f.shiftKey||_&&f.key==="y"){f.preventDefault(),this.redo();return}if(_&&f.key==="a"){f.preventDefault(),this.selectAll();return}if(_&&f.key==="c"){f.preventDefault(),this.copySelectedNotes();return}if(_&&f.key==="v"){f.preventDefault(),this.pasteNotes();return}if(_&&f.key==="d"){f.preventDefault(),this.duplicateSelectedNotes();return}if(_&&f.key==="q"){f.preventDefault(),this.quantizeSelected();return}if(_&&f.key==="b"){f.preventDefault(),this.splitSelectedAtPlayhead();return}if(_&&f.key==="j"){f.preventDefault(),this.joinSelectedNotes();return}if(f.key==="ArrowUp"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?12:1);return}if(f.key==="ArrowDown"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?-12:-1);return}}),new ResizeObserver(()=>{this.resizeCanvas(),this.showMinimap&&this.resizeMinimap()}).observe(b),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · marquee: drag-select · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="default")}setSections(t){this.sections=t,this.modeSectionsBtn.style.display=t.length>0?"":"none",this.draw()}setComposition(t){this.composition=t,this.updateScalePitchClasses(),this.draw()}toggleSections(){this.showSections=!this.showSections,this.showSections?this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleGhostNotes(){this.showGhostNotes=!this.showGhostNotes,this.showGhostNotes?this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleSnapToScale(){this.snapToScale=!this.snapToScale,this.snapToScale?this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleVelocityLane(){this.showVelocityLane=!this.showVelocityLane,this.showVelocityLane?this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;",this.draw()}updateScalePitchClasses(){var i,o;if(this.scalePitchClasses.clear(),!((o=(i=this.composition)==null?void 0:i.metadata)!=null&&o.key))return;const t=this.composition.metadata.key,e=yc[t.mode]??yc.major,n=qu.indexOf(t.root);if(!(n<0))for(const r of e)this.scalePitchClasses.add((n+r)%12)}snapPitch(t){if(!this.snapToScale||this.scalePitchClasses.size===0||this.scalePitchClasses.has((t%12+12)%12))return t;for(let e=1;e<=6;e++){const n=t+e;if(n<=St&&this.scalePitchClasses.has(n%12))return n;const i=t-e;if(i>=se&&this.scalePitchClasses.has((i%12+12)%12))return i}return t}nextScalePitch(t,e){for(let n=1;n<=12;n++){const i=t+n*e;if(i<se||i>St)return t;if(this.scalePitchClasses.has((i%12+12)%12))return i}return t}quantizeSelected(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=[];for(const i of this.selectedNotes)i<this.track.notes.length&&t.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const o=this.track.notes[i];o&&(o.startBeat=this.snapBeat(o.startBeat))}const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));t.some((i,o)=>o<e.length&&Math.abs(i.startBeat-e[o].startBeat)>.001)&&this.pushUndo({type:"move",before:t,after:e}),this.commitNotes(),this.draw()}transposeSelected(t){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const e=[];for(const o of this.selectedNotes)o<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[o]));for(const o of this.selectedNotes){const r=this.track.notes[o];r&&(this.snapToScale&&this.scalePitchClasses.size>0&&Math.abs(t)===1?r.pitch=this.nextScalePitch(r.pitch,t>0?1:-1):r.pitch=Math.max(se,Math.min(St,r.pitch+t)))}const n=[];for(const o of this.selectedNotes)o<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[o]));e.some((o,r)=>r<n.length&&o.pitch!==n[r].pitch)&&this.pushUndo({type:"move",before:e,after:n}),this.commitNotes(),this.draw()}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),this.undoStack=[],this.redoStack=[],t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(n=>n.startBeat+n.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=St-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}getPlayheadBeat(){return this.playheadBeat}getContainer(){return this.container}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallbacks.push(t)}emitLoopChange(){for(const t of this.loopChangeCallbacks)t(this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=X+this.gridW*.75,n=X+this.gridW*.1;if(t>e||t<n){const i=X+this.gridW*.25;this.scrollX=this.playheadBeat-1-(i-X)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.canvas.width=e.width*n,this.canvas.height=e.height*n,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(n,0,0,n,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get keyHeight(){return Vx*this.zoomY}get beatWidth(){return Ux*this.zoomX}get gridW(){return this.canvasW-X}get velocityLaneHeight(){return this.showVelocityLane?Ni:0}get gridBottom(){return this.canvasH-this.velocityLaneHeight}get gridH(){return this.canvasH-G-this.velocityLaneHeight}get visiblePitchRows(){return Math.floor(this.gridH/this.keyHeight)}pitchToY(t){return G+(St-t-this.scrollY)*this.keyHeight}yToPitch(t){return Math.floor(St-(t-G)/this.keyHeight-this.scrollY)}beatToX(t){return X+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-X)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration,n=Math.round((t-1)/e)*e+1;return Math.round(n*1e4)/1e4}fitViewToNotes(t){if(t.length===0)return;let e=127,n=0;for(const h of t)h.pitch<e&&(e=h.pitch),h.pitch>n&&(n=h.pitch);e=Math.max(se,e-4),n=Math.min(St,n+4);const i=(e+n)/2,o=this.visiblePitchRows||30;this.scrollY=St-i-o/2;const r=Math.min(...t.map(h=>h.startBeat)),a=Math.max(...t.map(h=>h.startBeat+h.duration)),c=(r+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,n=Math.max(0,mc-t+1);this.scrollY=Math.max(e,Math.min(n,this.scrollY));const i=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-i,this.scrollX))}snapshotNote(t){return{pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}}pushUndo(t){this.undoStack.push(t),this.undoStack.length>qx&&this.undoStack.shift(),this.redoStack=[]}findNoteIndex(t){if(!this.track)return-1;const e=.001;return this.track.notes.findIndex(n=>n.pitch===t.pitch&&Math.abs(n.startBeat-t.startBeat)<e&&Math.abs(n.duration-t.duration)<e&&Math.abs(n.velocity-t.velocity)<e&&(n.articulation??"normal")===(t.articulation??"normal"))}applyUndoAction(t,e){if(!this.track)return;const n=r=>{for(const a of r)this.track.notes.push({...a,trackId:this.trackId})},i=r=>{const a=r.map(c=>this.findNoteIndex(c)).filter(c=>c>=0).sort((c,l)=>l-c);for(const c of a)this.track.notes.splice(c,1)},o=(r,a)=>{for(let c=0;c<r.length;c++){const l=this.findNoteIndex(r[c]);if(l>=0){const h=this.track.notes[l];h.pitch=a[c].pitch,h.startBeat=a[c].startBeat,h.duration=a[c].duration,h.velocity=a[c].velocity,h.articulation=a[c].articulation}}};switch(t.type){case"add":case"paste":e?i(t.added):n(t.added);break;case"delete":e?n(t.deleted):i(t.deleted);break;case"move":case"resize":case"velocity":case"articulation":e?o(t.after,t.before):o(t.before,t.after);break;case"compound":e?(i(t.added),n(t.deleted)):(i(t.deleted),n(t.added));break}}undo(){if(this.undoStack.length===0||!this.track)return;const t=this.undoStack.pop();this.applyUndoAction(t,!0),this.redoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}redo(){if(this.redoStack.length===0||!this.track)return;const t=this.redoStack.pop();this.applyUndoAction(t,!1),this.undoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}selectAll(){if(this.track){this.selectedNotes.clear();for(let t=0;t<this.track.notes.length;t++)this.selectedNotes.add(t);this.draw()}}selectByPredicate(t){if(this.track){this.selectedNotes.clear();for(let e=0;e<this.track.notes.length;e++)t(this.track.notes[e],e)&&this.selectedNotes.add(e);this.draw()}}selectByPitch(t){this.selectByPredicate(e=>e.pitch===t)}selectByOctave(t){this.selectByPredicate(e=>Math.floor(e.pitch/12)===t)}selectByVelocityRange(t,e){this.selectByPredicate(n=>n.velocity>=t&&n.velocity<=e)}selectByBeatRange(t,e){this.selectByPredicate(n=>n.startBeat+n.duration>t&&n.startBeat<e)}selectInLoopRegion(){this.loopStartBeat!==null&&this.loopEndBeat!==null&&this.selectByBeatRange(this.loopStartBeat,this.loopEndBeat)}selectSimilar(){if(!this.track||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).map(o=>this.track.notes[o]).filter(Boolean);if(t.length===0)return;const e=new Set(t.map(o=>o.pitch)),n=t.map(o=>o.duration),i=n.reduce((o,r)=>o+r,0)/n.length;this.selectByPredicate(o=>e.has(o.pitch)&&Math.abs(o.duration-i)<=i*.25)}toggleStepInput(){this.stepInputMode=!this.stepInputMode,this.stepInputMode?(this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(100,200,200,0.9); background: rgba(100,200,200,0.15);",this.stepCursor=this.playheadBeat,this.stepInputKeys.clear()):this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.draw()}handleStepInput(t){return!this.stepInputMode||!this.track||!this.trackId||t.metaKey||t.ctrlKey?!1:t.key==="z"||t.key==="Z"?(t.preventDefault(),this.stepBaseOctave=Math.max(1,this.stepBaseOctave-1),!0):t.key==="x"||t.key==="X"?(t.preventDefault(),this.stepBaseOctave=Math.min(7,this.stepBaseOctave+1),!0):t.key===" "?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Backspace"?(t.preventDefault(),this.undo(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowLeft"?(t.preventDefault(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowRight"?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Escape"?(t.preventDefault(),this.toggleStepInput(),!0):Ls.STEP_KEY_MAP[t.key.toLowerCase()]!==void 0?(t.preventDefault(),this.stepInputKeys.add(t.key.toLowerCase()),this.stepInputTimer&&clearTimeout(this.stepInputTimer),this.stepInputTimer=setTimeout(()=>this.commitStepChord(),80),!0):!1}commitStepChord(){if(!this.track||!this.trackId||this.stepInputKeys.size===0)return;this.stepInputTimer=null;const t=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,e=[];for(const n of this.stepInputKeys){const i=Ls.STEP_KEY_MAP[n];if(i===void 0)continue;const o=this.stepBaseOctave*12+12+i;if(o<se||o>St)continue;const a={pitch:this.snapPitch(o),startBeat:this.stepCursor,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:t,trackId:this.trackId};this.track.notes.push(a),e.push(this.snapshotNote(a))}e.length>0&&(this.pushUndo({type:"add",added:e}),this.stepCursor+=this.defaultDuration,this.commitNotes()),this.stepInputKeys.clear(),this.draw()}toggleMinimap(){this.showMinimap=!this.showMinimap,this.minimapCanvas.style.display=this.showMinimap?"block":"none",this.showMinimap?(this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.resizeMinimap()):this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;"}resizeMinimap(){const t=this.minimapCanvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.minimapCanvas.width=e.width*n,this.minimapCanvas.height=this.minimapH*n,this.minimapCanvas.style.width=e.width+"px",this.minimapCanvas.style.height=this.minimapH+"px",this.minimapCtx.setTransform(n,0,0,n,0,0),this.drawMinimap()}drawMinimap(){if(!this.showMinimap)return;const t=this.minimapCtx,e=this.minimapCanvas.width/(window.devicePixelRatio||1),n=this.minimapH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,e,n);const i=this.totalBeats,o=e/i,r=n/mc;if(this.showSections&&this.sections.length>0)for(const u of this.sections){const[p,d,m]=ws[u.type]??[150,150,150],b=(u.startBeat-1)*o,g=(u.endBeat-1)*o;t.fillStyle=`rgba(${p},${d},${m},0.12)`,t.fillRect(b,0,g-b,n)}if(this.showGhostNotes&&this.composition)for(const u of this.composition.tracks){if(u.id===this.trackId||u.muted)continue;const p=Ar[u.instrument]||"#666666",[d,m,b]=bc(p);t.fillStyle=`rgba(${d},${m},${b},0.2)`;for(const g of u.notes){const f=(g.startBeat-1)*o,_=(St-g.pitch)*r,k=Math.max(1,g.duration*o);t.fillRect(f,_,k,Math.max(1,r))}}if(this.track)for(let u=0;u<this.track.notes.length;u++){const p=this.track.notes[u],d=(p.startBeat-1)*o,m=(St-p.pitch)*r,b=Math.max(1,p.duration*o),g=this.selectedNotes.has(u);t.fillStyle=g?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.7)",t.fillRect(d,m,b,Math.max(1,r))}const a=this.scrollX*o,l=this.gridW/this.beatWidth*o;t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.strokeRect(a,0,l,n),t.fillStyle="rgba(196, 164, 65, 0.04)",t.fillRect(a,0,l,n);const h=(this.playheadBeat-1)*o;t.strokeStyle="rgba(196, 164, 65, 0.7)",t.lineWidth=1,t.beginPath(),t.moveTo(h,0),t.lineTo(h,n),t.stroke()}onMinimapMouseDown(t){this.minimapDrag=!0,this.minimapJumpTo(t)}onMinimapMouseMove(t){this.minimapDrag&&this.minimapJumpTo(t)}minimapJumpTo(t){const e=this.minimapCanvas.getBoundingClientRect(),n=t.clientX-e.left,i=e.width,o=this.gridW/this.beatWidth,r=n/i*this.totalBeats;this.scrollX=r-o/2,this.clampScroll(),this.draw()}drawStepCursor(){if(!this.stepInputMode)return;const t=this.ctx,e=this.beatToX(this.stepCursor),n=this.beatToX(this.stepCursor+this.defaultDuration);n<X||e>this.canvasW||(t.fillStyle="rgba(100, 200, 200, 0.08)",t.fillRect(e,G,n-e,this.gridBottom-G),t.strokeStyle="rgba(100, 200, 200, 0.5)",t.lineWidth=1.5,t.beginPath(),t.moveTo(e,G),t.lineTo(e,this.gridBottom),t.stroke(),t.fillStyle="rgba(100, 200, 200, 0.6)",t.font='9px "Cormorant Garamond", serif',t.fillText(`Oct ${this.stepBaseOctave}`,e+3,G+12))}copySelectedNotes(){if(!this.track||this.selectedNotes.size===0)return;const t=[];let e=1/0;for(const n of this.selectedNotes){const i=this.track.notes[n];i&&(t.push(this.snapshotNote(i)),i.startBeat<e&&(e=i.startBeat))}this.clipboard={notes:t,baseStartBeat:e}}pasteNotes(){if(!this.clipboard||!this.track||!this.trackId)return;const t=this.playheadBeat-this.clipboard.baseStartBeat,e=[];for(const i of this.clipboard.notes){const o={...i,startBeat:Math.round((i.startBeat+t)*1e4)/1e4};e.push(o),this.track.notes.push({...o,trackId:this.trackId})}this.pushUndo({type:"paste",added:e}),this.selectedNotes.clear();const n=this.track.notes.length;for(let i=n-e.length;i<n;i++)this.selectedNotes.add(i);this.commitNotes(),this.draw()}duplicateSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;let t=1/0,e=-1/0;const n=[];for(const a of this.selectedNotes){const c=this.track.notes[a];if(c){n.push(this.snapshotNote(c)),c.startBeat<t&&(t=c.startBeat);const l=c.startBeat+c.duration;l>e&&(e=l)}}const i=e-t,o=[];for(const a of n){const c={...a,startBeat:Math.round((a.startBeat+i)*1e4)/1e4};o.push(c),this.track.notes.push({...c,trackId:this.trackId})}this.pushUndo({type:"paste",added:o}),this.selectedNotes.clear();const r=this.track.notes.length;for(let a=r-o.length;a<r;a++)this.selectedNotes.add(a);this.commitNotes(),this.draw()}draw(){const t=this.ctx,e=this.canvasW,n=this.canvasH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,n),this.drawSectionBands(),this.drawRuler(),this.drawRulerSectionStrips(),this.drawGrid(),this.drawSectionBoundaries(),this.drawLoopOverlay(),this.track&&(this.drawGhostNotes(),this.drawNotes()),this.drawMarquee(),this.drawStepCursor(),this.drawVelocityLane(),this.drawSectionLabels(),this.drawPlayhead(),this.drawPianoKeys(),this.drawMinimap()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(X,0,e-X,G);const n=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let o=n;o<=Math.min(i,this.totalBeats);o++){const r=this.beatToX(o);if(r<X||r>e)continue;const a=(o-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(r,a?G*.3:G*.6),t.lineTo(r,G),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(o),r+3,11))}if(this.defaultDuration<1){const o=Math.round(1/this.defaultDuration);if(this.beatWidth/o>=6){const a=o===3||o===6||o===12;for(let c=n;c<=Math.min(i,this.totalBeats);c++)for(let l=1;l<o;l++){const h=this.beatToX(c+l/o);h<X||h>e||(t.strokeStyle=a?"rgba(160, 120, 200, 0.15)":"rgba(196, 164, 65, 0.08)",t.lineWidth=.5,t.beginPath(),t.moveTo(h,G*.75),t.lineTo(h,G),t.stroke())}}}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,G),t.lineTo(e,G),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(X,this.beatToX(this.loopStartBeat)),n=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(n<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,G,n-e,this.gridBottom-G),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,n-e,G),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const i of[e,n])i>X&&i<this.canvasW&&(t.beginPath(),t.moveTo(i,0),t.lineTo(i,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const i of[e,n])i>X&&i<this.canvasW&&(t.beginPath(),t.moveTo(i-3,G),t.lineTo(i+3,G),t.lineTo(i,G-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,n=this.gridBottom;for(let r=se;r<=St;r++){const a=this.pitchToY(r);if(a<G||a>n)continue;const c=gc.has(r%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(X,a,e-X,this.keyHeight),this.snapToScale&&this.scalePitchClasses.size>0&&!this.scalePitchClasses.has((r%12+12)%12)&&(t.fillStyle="rgba(5, 8, 16, 0.3)",t.fillRect(X,a,e-X,this.keyHeight)),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,a),t.lineTo(e,a),t.stroke(),r%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,a+this.keyHeight),t.lineTo(e,a+this.keyHeight),t.stroke())}const i=Math.max(1,Math.floor(this.scrollX)),o=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let r=i;r<=Math.min(o,this.totalBeats);r++){const a=this.beatToX(r);if(a<X||a>e)continue;const c=(r-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,G),t.lineTo(a,n),t.stroke()}if(this.defaultDuration<1){const r=Math.round(1/this.defaultDuration);if(this.beatWidth/r>=6){const c=r===3||r===6||r===12;for(let l=i;l<=Math.min(o,this.totalBeats);l++)for(let h=1;h<r;h++){const u=this.beatToX(l+h/r);u<X||u>e||(t.strokeStyle=c?"rgba(160, 120, 200, 0.08)":"rgba(196, 164, 65, 0.03)",t.lineWidth=.5,t.beginPath(),t.moveTo(u,G),t.lineTo(u,n),t.stroke())}}}}drawPianoKeys(){const t=this.ctx,e=this.gridBottom;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,G,X,e-G),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,X,G),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,G),t.lineTo(X,e),t.stroke();for(let n=se;n<=St;n++){const i=this.pitchToY(n);if(i<-this.keyHeight||i>e)continue;gc.has(n%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,i,X*.65,this.keyHeight)),n%12===0&&this.keyHeight>=8&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font=`${Math.min(9,this.keyHeight-1)}px "Cormorant Garamond", serif`,t.fillText(er(n),2,i+this.keyHeight-1)),this.snapToScale&&this.scalePitchClasses.size>0&&this.scalePitchClasses.has((n%12+12)%12)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.beginPath(),t.arc(X-5,i+this.keyHeight/2,1.5,0,Math.PI*2),t.fill())}}drawGhostNotes(){if(!this.showGhostNotes||!this.composition||!this.trackId)return;const t=this.ctx,e=this.gridBottom;for(const n of this.composition.tracks){if(n.id===this.trackId||n.muted)continue;const i=Ar[n.instrument]||"#666666",[o,r,a]=bc(i);for(const c of n.notes){const l=this.beatToX(c.startBeat),h=this.pitchToY(c.pitch),u=c.duration*this.beatWidth;if(l+u<X||l>this.canvasW||h+this.keyHeight<G||h>e)continue;t.fillStyle=`rgba(${o},${r},${a},0.15)`,this.roundRect(t,l,h+1,u-1,this.keyHeight-2,2),t.fill()}}}drawNotes(){if(!this.track)return;const t=this.ctx,e=this.gridBottom;for(let n=0;n<this.track.notes.length;n++){const i=this.track.notes[n],o=this.beatToX(i.startBeat),r=this.pitchToY(i.pitch),a=i.duration*this.beatWidth;if(o+a<X||o>this.canvasW||r+this.keyHeight<0||r>e)continue;const c=this.selectedNotes.has(n),l=n===this.hoverNoteIndex,h=.3+i.velocity/127*.5;t.fillStyle=c?`rgba(196, 164, 65, ${h+.2})`:`rgba(65, 130, 225, ${h})`;const u=2;this.roundRect(t,o,r+1,a-1,this.keyHeight-2,u),t.fill(),t.strokeStyle=c?"rgba(196, 164, 65, 0.8)":l?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=c?1.5:.5,this.roundRect(t,o,r+1,a-1,this.keyHeight-2,u),t.stroke(),(l||c)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(o+a-4,r+2,3,this.keyHeight-4));const p=i.articulation;if(p&&p!=="normal"){const d={staccato:"rgba(255,165,0,0.8)",legato:"rgba(80,200,80,0.8)",accent:"rgba(255,70,70,0.8)",tenuto:"rgba(80,140,255,0.8)",ghost:"rgba(150,150,150,0.6)"},m={staccato:"S",legato:"L",accent:"A",tenuto:"T",ghost:"G"};t.fillStyle=d[p]||"rgba(150,150,150,0.6)",t.fillRect(o,r+1,2,this.keyHeight-2),a>12&&this.keyHeight>=8&&(t.font=`${Math.min(8,this.keyHeight-3)}px "Cormorant Garamond", serif`,t.fillText(m[p]||"",o+4,r+this.keyHeight-2))}}}drawMarquee(){if(!this.marqueeRect)return;const t=this.ctx,{x1:e,y1:n,x2:i,y2:o}=this.marqueeRect,r=Math.min(e,i),a=Math.min(n,o),c=Math.abs(i-e),l=Math.abs(o-n);t.fillStyle="rgba(196, 164, 65, 0.08)",t.fillRect(r,a,c,l),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.setLineDash([4,3]),t.strokeRect(r,a,c,l),t.setLineDash([])}drawVelocityLane(){if(!this.showVelocityLane||!this.track)return;const t=this.ctx,e=this.canvasW,n=this.gridBottom,i=Ni,o=n;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,o,e,i),t.strokeStyle="rgba(196, 164, 65, 0.2)",t.lineWidth=1,t.beginPath(),t.moveTo(0,o),t.lineTo(e,o),t.stroke(),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,o,X,i),t.fillStyle="rgba(196, 164, 65, 0.3)",t.font='8px "Cormorant Garamond", serif',t.fillText("VEL",4,o+i/2+3),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,o),t.lineTo(X,o+i),t.stroke();for(const a of[.25,.5,.75]){const c=o+i*(1-a);t.strokeStyle=a===.5?"rgba(196, 164, 65, 0.12)":"rgba(196, 164, 65, 0.05)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,c),t.lineTo(e,c),t.stroke()}const r=i-4;for(let a=0;a<this.track.notes.length;a++){const c=this.track.notes[a],l=this.beatToX(c.startBeat);if(l<X-2||l>e+2)continue;const h=c.velocity/127*r,u=Math.max(3,Math.min(8,c.duration*this.beatWidth*.6)),p=l+1,d=o+i-2-h,m=this.selectedNotes.has(a);t.fillStyle=m?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.6)",t.fillRect(p,d,u,h),t.fillStyle=m?"rgba(196, 164, 65, 1)":"rgba(100, 160, 255, 0.8)",t.fillRect(p-1,d-1,u+2,2)}if(this.velocityCurveStart&&this.velocityCurveEnd){const a=this.velocityCurveStart,c=this.velocityCurveEnd,l=this.beatToX(a.beat),h=this.beatToX(c.beat),u=p=>o+i-2-p/127*r;if(t.strokeStyle="rgba(196, 164, 65, 0.6)",t.lineWidth=2,t.beginPath(),this.velocityDrawMode==="arc"){const d=a.velocity,m=c.velocity,b=Math.max(d,m)+Math.abs(m-d)*.3;for(let g=0;g<=40;g++){const f=g/40,_=l+(h-l)*f,k=d*(1-f)*(1-f)+2*b*f*(1-f)+m*f*f,v=u(Math.max(1,Math.min(127,k)));g===0?t.moveTo(_,v):t.lineTo(_,v)}}else t.moveTo(l,u(a.velocity)),t.lineTo(h,u(c.velocity));t.stroke()}}drawSectionBands(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom;for(const n of this.sections){const[i,o,r]=ws[n.type]??[150,150,150],a=Math.max(X,this.beatToX(n.startBeat)),c=Math.min(this.canvasW,this.beatToX(n.endBeat));if(c<=a)continue;t.fillStyle=`rgba(${i},${o},${r},0.045)`,t.fillRect(a,G,c-a,e-G);const l=t.createLinearGradient(0,G,0,G+20);l.addColorStop(0,`rgba(${i},${o},${r},0.06)`),l.addColorStop(1,`rgba(${i},${o},${r},0)`),t.fillStyle=l,t.fillRect(a,G,c-a,20)}}drawRulerSectionStrips(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;for(const e of this.sections){const[n,i,o]=ws[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),a=Math.min(this.canvasW,this.beatToX(e.endBeat));a<=r||(t.fillStyle=`rgba(${n},${i},${o},0.35)`,t.fillRect(r,G-2,a-r,2))}}drawSectionBoundaries(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom,n=new Map;for(const i of this.sections){const[o,r,a]=ws[i.type]??[150,150,150];n.has(i.startBeat)||n.set(i.startBeat,[o,r,a]),n.has(i.endBeat)||n.set(i.endBeat,[o,r,a])}for(const[i,[o,r,a]]of n){const c=this.beatToX(i);c<=X||c>=this.canvasW||(t.strokeStyle=`rgba(${o},${r},${a},0.3)`,t.lineWidth=1,t.beginPath(),t.moveTo(c,G),t.lineTo(c,e),t.stroke(),t.fillStyle=`rgba(${o},${r},${a},0.4)`,t.beginPath(),t.moveTo(c-3,G),t.lineTo(c+3,G),t.lineTo(c,G-5),t.closePath(),t.fill())}}drawSectionLabels(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;t.font='8px "Cormorant Garamond", serif';for(const e of this.sections){const[n,i,o]=ws[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),c=Math.min(this.canvasW,this.beatToX(e.endBeat))-r;if(c<24)continue;const l=(e.name||e.type).toUpperCase(),h=t.measureText(l).width,u=Math.min(h+10,c-4),p=14,d=r+3,m=G+3;t.fillStyle="rgba(5,8,16,0.7)",this.roundRect(t,d,m,u,p,3),t.fill(),t.strokeStyle=`rgba(${n},${i},${o},0.4)`,t.lineWidth=.5,this.roundRect(t,d,m,u,p,3),t.stroke(),t.save(),t.beginPath(),t.rect(d+1,m,u-2,p),t.clip(),t.fillStyle=`rgba(${n},${i},${o},0.8)`,t.fillText(l,d+5,m+10),t.restore()}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<X||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const n=e.createLinearGradient(t-12,0,t,0);n.addColorStop(0,"rgba(196, 164, 65, 0)"),n.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=n,e.fillRect(t-12,G,12,this.gridBottom-G)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,G),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,G),e.stroke()}roundRect(t,e,n,i,o,r){t.beginPath(),t.moveTo(e+r,n),t.lineTo(e+i-r,n),t.quadraticCurveTo(e+i,n,e+i,n+r),t.lineTo(e+i,n+o-r),t.quadraticCurveTo(e+i,n+o,e+i-r,n+o),t.lineTo(e+r,n+o),t.quadraticCurveTo(e,n+o,e,n+o-r),t.lineTo(e,n+r),t.quadraticCurveTo(e,n,e+r,n),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let n=this.track.notes.length-1;n>=0;n--){const i=this.track.notes[n],o=this.beatToX(i.startBeat),r=this.pitchToY(i.pitch),a=i.duration*this.beatWidth;if(t>=o&&t<=o+a&&e>=r&&e<=r+this.keyHeight)return t>=o+a-6?{index:n,edge:"end"}:{index:n,edge:"body"}}return null}hitTestVelocityBar(t,e){if(!this.track||!this.showVelocityLane)return-1;const n=this.gridBottom,i=Ni;if(e<n||e>n+i)return-1;const o=i-4;for(let r=this.track.notes.length-1;r>=0;r--){const a=this.track.notes[r],c=this.beatToX(a.startBeat),l=Math.max(3,Math.min(8,a.duration*this.beatWidth*.6)),h=c+1,u=a.velocity/127*o,p=n+i-2-u;if(t>=h-2&&t<=h+l+2&&e>=p-4&&e<=p+6)return r}return-1}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if(n<X)return;if(i<G){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(n),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}if(i>=this.gridBottom&&this.showVelocityLane){if(this.velocityDrawMode!=="off"){const a=this.xToBeat(n),c=this.yToVelocity(i);this.velocityCurveStart={beat:a,velocity:c},this.velocityCurveEnd={beat:a,velocity:c},this.velocityCurvePreDrag=this.track.notes.map(l=>this.snapshotNote(l)),this.draw();return}const r=this.hitTestVelocityBar(n,i);if(r>=0){const a=new Map;if(a.set(r,this.track.notes[r].velocity),this.selectedNotes.has(r))for(const c of this.selectedNotes)c<this.track.notes.length&&a.set(c,this.track.notes[c].velocity);else this.selectedNotes.clear(),this.selectedNotes.add(r);this.preDragSnapshots=[];for(const c of a.keys())this.preDragSnapshots.push(this.snapshotNote(this.track.notes[c]));this.velocityDrag={noteIndex:r,startY:i,origVelocity:this.track.notes[r].velocity,origVelocities:a},this.draw()}return}const o=this.hitTestNote(n,i);if(o){const r=this.track.notes[o.index];t.shiftKey?this.selectedNotes.has(o.index)?this.selectedNotes.delete(o.index):this.selectedNotes.add(o.index):this.selectedNotes.has(o.index)||(this.selectedNotes.clear(),this.selectedNotes.add(o.index)),this.preDragSnapshots=[];for(const a of this.selectedNotes)a<this.track.notes.length&&this.preDragSnapshots.push(this.snapshotNote(this.track.notes[a]));o.edge==="end"?this.drag={type:"resize-end",noteIndex:o.index,startX:n,startY:i,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration}:this.drag={type:"move",noteIndex:o.index,startX:n,startY:i,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration},this.draw()}else if(this.mode==="select")t.shiftKey||this.selectedNotes.clear(),this.marqueeRect={x1:n,y1:i,x2:n,y2:i},this.drag={type:"select-box",noteIndex:-1,startX:n,startY:i,origBeat:0,origPitch:0,origDuration:0},this.draw();else{if(t.shiftKey||this.selectedNotes.clear(),this.trackId){const r=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(i));if(a>=se&&a<=St&&r>=1){const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}this.draw()}}onMouseMove(t){if(!this.track){this.tooltipEl.style.display="none";return}const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if((this.isSettingLoop||this.velocityDrag||this.drag||this.velocityCurveStart)&&(this.tooltipEl.style.display="none"),this.isSettingLoop){const o=this.xToBeat(n);o<this.loopDragStartBeat?(this.loopStartBeat=o,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=o),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd!==null){const o=this.xToBeat(n),r=this.yToVelocity(i);this.velocityCurveEnd={beat:o,velocity:r},this.draw();return}if(this.velocityDrag&&this.track){const o=this.velocityDrag.startY-i,r=Math.round(o*1.5);for(const[a,c]of this.velocityDrag.origVelocities)a<this.track.notes.length&&(this.track.notes[a].velocity=Math.max(1,Math.min(127,c+r)));this.draw();return}if(this.drag){if(this.drag.type==="select-box"){this.marqueeRect&&(this.marqueeRect.x2=n,this.marqueeRect.y2=i),this.draw();return}const o=n-this.drag.startX,r=i-this.drag.startY;if(this.drag.type==="move"){const a=o/this.beatWidth,c=-Math.round(r/this.keyHeight),l=this.snapBeat(this.drag.origBeat+a),h=Math.max(1,l)-this.drag.origBeat;let u=0;for(const p of this.selectedNotes){const d=this.track.notes[p];d&&u<this.preDragSnapshots.length&&(d.startBeat=Math.max(1,this.preDragSnapshots[u].startBeat+h),d.pitch=this.snapPitch(Math.max(se,Math.min(St,this.preDragSnapshots[u].pitch+c)))),u++}}else if(this.drag.type==="resize-end"){const a=o/this.beatWidth,l=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1)-this.drag.origDuration;let h=0;for(const u of this.selectedNotes){const p=this.track.notes[u];p&&h<this.preDragSnapshots.length&&(p.duration=Math.max(.25,this.preDragSnapshots[h].duration+l)),h++}}this.draw()}else{if(i<G&&n>=X){this.canvas.style.cursor="col-resize",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}if(i>=this.gridBottom&&this.showVelocityLane){const a=this.hitTestVelocityBar(n,i);this.canvas.style.cursor=a>=0?"ns-resize":"default",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const o=this.hitTestNote(n,i),r=o?o.index:-1;if(r!==this.hoverNoteIndex&&(this.hoverNoteIndex=r,(o==null?void 0:o.edge)==="end"?this.canvas.style.cursor="ew-resize":o?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw()),o&&this.track){const a=this.track.notes[o.index];this.tooltipEl.textContent=`${er(a.pitch)}  beat ${parseFloat(a.startBeat.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(i-20,0)}px`}else if(i>G&&i<this.gridBottom&&n>=X){const a=this.yToPitch(i),c=this.snapBeat(this.xToBeat(n));a>=se&&a<=St?(this.tooltipEl.textContent=`${er(a)}  beat ${parseFloat(c.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(i-20,0)}px`):this.tooltipEl.style.display="none"}else this.tooltipEl.style.display="none"}}onMouseUp(t){var e;if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd&&this.track&&this.trackId){const n=Math.min(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),i=Math.max(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),o=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveStart.velocity:this.velocityCurveEnd.velocity,r=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveEnd.velocity:this.velocityCurveStart.velocity,a=this.velocityCurvePreDrag;for(const h of this.track.notes)if(h.startBeat>=n&&h.startBeat<=i&&i>n){const u=(h.startBeat-n)/(i-n);let p;if(this.velocityDrawMode==="arc"){const d=Math.max(o,r)+Math.abs(r-o)*.3;p=o*(1-u)*(1-u)+2*d*u*(1-u)+r*u*u}else p=o+(r-o)*u;h.velocity=Math.max(1,Math.min(127,Math.round(p)))}const c=this.track.notes.map(h=>this.snapshotNote(h));a.some((h,u)=>u<c.length&&h.velocity!==c[u].velocity)&&this.pushUndo({type:"velocity",before:a,after:c}),this.velocityCurveStart=null,this.velocityCurveEnd=null,this.velocityCurvePreDrag=[],this.commitNotes(),this.draw();return}if(this.velocityDrag&&this.track&&this.trackId){const n=[];for(const i of this.velocityDrag.origVelocities.keys())i<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[i]));this.preDragSnapshots.length>0&&n.length>0&&this.preDragSnapshots.some((o,r)=>r<n.length&&o.velocity!==n[r].velocity)&&this.pushUndo({type:"velocity",before:this.preDragSnapshots,after:n}),this.velocityDrag=null,this.preDragSnapshots=[],this.commitNotes(),this.draw();return}if(((e=this.drag)==null?void 0:e.type)==="select-box"&&this.marqueeRect&&this.track){const{x1:n,y1:i,x2:o,y2:r}=this.marqueeRect,a=Math.min(n,o),c=Math.min(i,r),l=Math.abs(o-n),h=Math.abs(r-i);if(l>3||h>3)for(let u=0;u<this.track.notes.length;u++){const p=this.track.notes[u],d=this.beatToX(p.startBeat),m=this.pitchToY(p.pitch),b=p.duration*this.beatWidth,g=this.keyHeight;d+b>a&&d<a+l&&m+g>c&&m<c+h&&this.selectedNotes.add(u)}this.marqueeRect=null,this.drag=null,this.draw();return}if(this.drag&&this.track&&this.trackId){if(this.preDragSnapshots.length>0&&(this.drag.type==="move"||this.drag.type==="resize-end")){const n=[];for(const r of this.selectedNotes)r<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[r]));const i=this.drag.type==="move"?"move":"resize";this.preDragSnapshots.some((r,a)=>{if(a>=n.length)return!1;const c=n[a];return r.pitch!==c.pitch||Math.abs(r.startBeat-c.startBeat)>.001||Math.abs(r.duration-c.duration)>.001})&&this.pushUndo({type:i,before:this.preDragSnapshots,after:n})}this.preDragSnapshots=[],this.commitNotes(),this.drag=null}}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if(n<X)return;if(i<G){this.clearLoop();return}if(i>=this.gridBottom&&this.showVelocityLane)return;const o=this.hitTestNote(n,i);if(o)this.selectedNotes.clear(),this.selectedNotes.add(o.index),this.deleteSelectedNotes();else if(this.mode==="select"){const r=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(i));if(a<se||a>St||r<1)return;const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.altKey){const e=t.deltaY>0?.9:1.1;this.zoomY=Math.max(.5,Math.min(3,this.zoomY*e))}else if(t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/this.keyHeight,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((n,i)=>i-n),e=[];for(const n of t)n>=0&&n<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[n]));for(const n of t)n>=0&&n<this.track.notes.length&&this.track.notes.splice(n,1);this.pushUndo({type:"delete",deleted:e}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}onContextMenu(t){if(t.preventDefault(),!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top,o=this.hitTestNote(n,i);if(!o){this.closeContextMenu();return}this.selectedNotes.has(o.index)||(this.selectedNotes.clear(),this.selectedNotes.add(o.index),this.draw()),this.closeContextMenu();const r=document.createElement("div");r.style.cssText=`
      position: fixed; z-index: 1000;
      left: ${t.clientX}px; top: ${t.clientY}px;
      background: rgba(10, 14, 28, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 6px; padding: 4px 0;
      backdrop-filter: blur(12px);
      font: 11px "Cormorant Garamond", serif;
      min-width: 120px;
    `;const a=[["Normal","normal",""],["Staccato","staccato","S"],["Legato","legato","L"],["Accent","accent","A"],["Tenuto","tenuto","T"],["Ghost","ghost","G"]];for(const[h,u,p]of a){const d=document.createElement("div");d.style.cssText=`
        padding: 4px 12px; cursor: pointer; display: flex;
        justify-content: space-between; align-items: center;
        color: rgba(196, 164, 65, 0.7);
      `,d.innerHTML=`<span>${h}</span>${p?`<span style="color: rgba(196,164,65,0.35); font-size: 10px; margin-left: 16px;">${p}</span>`:""}`,d.addEventListener("mouseenter",()=>{d.style.background="rgba(196, 164, 65, 0.08)"}),d.addEventListener("mouseleave",()=>{d.style.background="transparent"}),d.addEventListener("click",()=>{this.setArticulationOnSelected(u),this.closeContextMenu()}),r.appendChild(d)}document.body.appendChild(r),this.contextMenuEl=r;const c=h=>{r.contains(h.target)||(this.closeContextMenu(),document.removeEventListener("mousedown",c))},l=h=>{h.key==="Escape"&&(this.closeContextMenu(),document.removeEventListener("keydown",l))};setTimeout(()=>{document.addEventListener("mousedown",c),document.addEventListener("keydown",l)},0)}closeContextMenu(){this.contextMenuEl&&(this.contextMenuEl.remove(),this.contextMenuEl=null)}yToVelocity(t){const e=this.gridBottom,n=Ni,i=1-(t-e-2)/(n-4);return Math.max(1,Math.min(127,Math.round(i*127)))}splitSelectedAtPlayhead(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=this.playheadBeat,e=[],n=[],i=.0625,o=Array.from(this.selectedNotes).sort((r,a)=>a-r);for(const r of o){const a=this.track.notes[r];if(!a)continue;const c=a.startBeat+a.duration;if(t<=a.startBeat+i||t>=c-i)continue;e.push(this.snapshotNote(a));const l=t-a.startBeat,h=c-t,u={pitch:a.pitch,startBeat:a.startBeat,duration:l,velocity:a.velocity,articulation:a.articulation},p={pitch:a.pitch,startBeat:t,duration:h,velocity:a.velocity,articulation:a.articulation};n.push(u,p),this.track.notes.splice(r,1),this.track.notes.push({...u,trackId:this.trackId},{...p,trackId:this.trackId})}e.length>0&&(this.pushUndo({type:"compound",deleted:e,added:n}),this.selectedNotes.clear(),this.commitNotes(),this.draw())}joinSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size<2)return;const t=.01,e=new Map;for(const o of this.selectedNotes){const r=this.track.notes[o];if(!r)continue;let a=e.get(r.pitch);a||(a=[],e.set(r.pitch,a)),a.push(o)}const n=[],i=[];for(const[,o]of e){if(o.length<2)continue;o.sort((a,c)=>this.track.notes[a].startBeat-this.track.notes[c].startBeat);const r=[[o[0]]];for(let a=1;a<o.length;a++){const c=this.track.notes[o[a-1]],l=this.track.notes[o[a]];Math.abs(c.startBeat+c.duration-l.startBeat)<=t?r[r.length-1].push(o[a]):r.push([o[a]])}for(const a of r){if(a.length<2)continue;for(const u of a)n.push(this.snapshotNote(this.track.notes[u]));const c=this.track.notes[a[0]],l=this.track.notes[a[a.length-1]],h={pitch:c.pitch,startBeat:c.startBeat,duration:l.startBeat+l.duration-c.startBeat,velocity:c.velocity,articulation:c.articulation};i.push(h)}}if(n.length>0){const o=n.map(r=>this.findNoteIndex(r)).filter(r=>r>=0).sort((r,a)=>a-r);for(const r of o)this.track.notes.splice(r,1);for(const r of i)this.track.notes.push({...r,trackId:this.trackId});this.pushUndo({type:"compound",deleted:n,added:i}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}}setArticulationOnSelected(t){if(!this.track||this.selectedNotes.size===0)return;const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const o=this.track.notes[i];o&&(o.articulation=t==="normal"?void 0:t)}const n=[];for(const i of this.selectedNotes)i<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[i]));this.pushUndo({type:"articulation",before:e,after:n}),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}};y(Ls,"STEP_KEY_MAP",{a:0,s:2,d:4,f:5,g:7,h:9,j:11,k:12,w:1,e:3,t:6,y:8,u:10});let Nr=Ls;const $x=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],jx=["crossfade","hard-cut","zoom-punch","pull-back","flash-white","flash-black","bloom-burst","ripple"],Gx=["cosmic","warm-jazz","neon-electric","earth-ambient","ocean-deep","fire-forge","aurora","midnight","sunrise","crystal","hip-hop-gold","world-spice","punk-raw","gospel-light","vapor-wave","forest-night"],vc={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class Wx{constructor(t,e){y(this,"container");y(this,"send");y(this,"sections",[]);y(this,"totalBeats",64);y(this,"timelineEl");y(this,"listEl");y(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',n.addEventListener("click",()=>this.toggle());const o=document.createElement("div");o.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),o.appendChild(r),n.appendChild(i),n.appendChild(o),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const n=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${n}%`,e.style.background=vc[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const n=document.createElement("div");n.className="section-color-dot",n.style.background=vc[t.type]||"rgba(128,128,128,0.5)",e.appendChild(n);const i=document.createElement("div");i.className="section-item-info",i.textContent=`${t.name} (${t.type})`,e.appendChild(i);const o=document.createElement("div");o.className="section-item-beats",o.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(o);const r=document.createElement("div");r.className="section-energy-bar";const a=document.createElement("div");if(a.className="section-energy-fill",a.style.width=`${Math.round(t.energyLevel*100)}%`,r.appendChild(a),r.title=`Energy: ${Math.round(t.energyLevel*100)}%`,e.appendChild(r),t.visualMode){const l=document.createElement("span");l.className="section-override-badge mode",l.textContent=t.visualMode.slice(0,4),l.title=`Mode: ${t.visualMode}`,e.appendChild(l)}if(t.visualTheme){const l=document.createElement("span");l.className="section-override-badge theme",l.textContent=t.visualTheme.slice(0,5),l.title=`Theme: ${t.visualTheme}`,e.appendChild(l)}if(t.transitionIn){const l=document.createElement("span");l.className="section-override-badge transition",l.textContent=t.transitionIn.slice(0,5),l.title=`Transition: ${t.transitionIn}`,e.appendChild(l)}const c=document.createElement("button");c.className="editor-btn small danger",c.textContent="Del",c.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Name",n.style.flex="1",e.appendChild(n);const i=document.createElement("select");i.className="editor-select";for(const C of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const E=document.createElement("option");E.value=C,E.textContent=C,i.appendChild(E)}e.appendChild(i),t.appendChild(e);const o=document.createElement("div");o.style.display="flex",o.style.gap="6px",o.style.alignItems="center";const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",r.textContent="Start:",o.appendChild(r);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",o.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",o.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",o.appendChild(l),t.appendChild(o);const h=document.createElement("div");h.style.display="flex",h.style.gap="6px",h.style.alignItems="center",h.style.flexWrap="wrap";const u=document.createElement("span");u.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",u.textContent="Energy:",h.appendChild(u);const p=document.createElement("input");p.type="range",p.min="0",p.max="100",p.value="50",p.style.cssText="width: 60px; height: 4px; -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.1); border-radius: 2px; outline: none; cursor: pointer;",h.appendChild(p);const d=document.createElement("span");d.style.cssText="font-size: 10px; color: rgba(196,164,65,0.5); min-width: 24px;",d.textContent="50%",p.addEventListener("input",()=>{d.textContent=p.value+"%"}),h.appendChild(d),t.appendChild(h);const m=document.createElement("div");m.style.display="flex",m.style.gap="4px",m.style.alignItems="center";const b=document.createElement("select");b.className="editor-select",b.style.fontSize="10px";const g=document.createElement("option");g.value="",g.textContent="Mode: auto",b.appendChild(g);for(const C of $x){const E=document.createElement("option");E.value=C,E.textContent=C,b.appendChild(E)}m.appendChild(b);const f=document.createElement("select");f.className="editor-select",f.style.fontSize="10px";const _=document.createElement("option");_.value="",_.textContent="Theme: auto",f.appendChild(_);for(const C of Gx){const E=document.createElement("option");E.value=C,E.textContent=C,f.appendChild(E)}m.appendChild(f);const k=document.createElement("select");k.className="editor-select",k.style.fontSize="10px";const v=document.createElement("option");v.value="",v.textContent="Transition: none",k.appendChild(v);for(const C of jx){const E=document.createElement("option");E.value=C,E.textContent=C,k.appendChild(E)}m.appendChild(k),t.appendChild(m);const w=document.createElement("div");w.style.display="flex",w.style.gap="6px",w.style.justifyContent="flex-end";const T=document.createElement("button");T.className="editor-btn small",T.textContent="Cancel",T.addEventListener("click",()=>t.remove()),w.appendChild(T);const x=document.createElement("button");x.className="editor-btn small primary",x.textContent="Add",x.addEventListener("click",()=>{const C=i.value,E=n.value.trim()||C.charAt(0).toUpperCase()+C.slice(1),S=parseInt(a.value)||1,M=parseInt(l.value)||S+16,I={name:E,type:C,startBeat:S,endBeat:M,energyLevel:parseInt(p.value)/100};if(b.value&&(I.visualMode=b.value),f.value&&(I.visualTheme=f.value),k.value&&(I.transitionIn=k.value),this.send({type:"add_section",section:I}))t.remove();else{let P=t.querySelector(".add-section-error");P||(P=document.createElement("div"),P.className="add-section-error",P.style.cssText="color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;",t.appendChild(P)),P.textContent="Not connected to server. Check that the MCP server is running."}}),w.appendChild(x),t.appendChild(w),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const Hx=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],_c=[{param:"bloomIntensity",label:"Bloom",min:0,max:1,step:.01,defaultValue:.15},{param:"trailAmount",label:"Motion Trails",min:0,max:1,step:.01,defaultValue:0},{param:"vignetteStrength",label:"Vignette",min:0,max:1,step:.01,defaultValue:.5},{param:"chromaticAmount",label:"Chromatic",min:0,max:.01,step:.001,defaultValue:0},{param:"anamorphicStreak",label:"Anam. Streak",min:0,max:.5,step:.01,defaultValue:0}];let xc=!1;function Xx(){if(xc)return;xc=!0;const s=document.createElement("style");s.textContent=`
.visual-slider {
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  flex: 1;
}
.visual-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(196, 164, 65, 0.7);
  cursor: pointer;
}
.visual-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(196, 164, 65, 0.7);
  border: none;
  cursor: pointer;
}
.visual-toggle-switch {
  width: 28px;
  height: 16px;
  border-radius: 8px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(196,164,65,0.15);
  cursor: pointer;
  position: relative;
  transition: background 0.2s, border-color 0.2s;
  flex-shrink: 0;
}
.visual-toggle-switch.on {
  background: rgba(196,164,65,0.3);
  border-color: rgba(196,164,65,0.5);
}
.visual-toggle-switch::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(196,164,65,0.5);
  top: 2px;
  left: 2px;
  transition: transform 0.2s;
}
.visual-toggle-switch.on::after {
  transform: translateX(12px);
  background: rgba(196,164,65,0.9);
}
.visual-subheading {
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(196,164,65,0.35);
  margin: 12px 0 6px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(196,164,65,0.06);
}
.visual-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.visual-slider-label {
  min-width: 70px;
  font-size: 11px;
  color: rgba(196,164,65,0.4);
  text-align: left;
}
.visual-slider-value {
  min-width: 35px;
  font-size: 11px;
  color: rgba(196,164,65,0.5);
  text-align: right;
}
.visual-theme-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.visual-theme-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(196,164,65,0.2);
  flex-shrink: 0;
}
`,document.head.appendChild(s)}function ks(s,t){return t>=1?String(Math.round(s)):t>=.1?s.toFixed(1):t>=.01?s.toFixed(2):s.toFixed(3)}function Zx(s){const t=Pn.get(s);return t?`conic-gradient(${t.palette.map(n=>{const i=Math.round(n.color[0]*255),o=Math.round(n.color[1]*255),r=Math.round(n.color[2]*255);return`rgb(${i},${o},${r})`}).join(", ")})`:"rgba(128,128,128,0.3)"}class Yx{constructor(t,e,n){y(this,"panelEl");y(this,"themeSelect");y(this,"themeSwatchEl");y(this,"modeSelect");y(this,"postSliders",new Map);y(this,"audioReactivityInput");y(this,"audioReactivityReadout");y(this,"particleToggle");y(this,"particleIntensityInput");y(this,"particleIntensityReadout");y(this,"deps");y(this,"send");this.send=e,this.deps=n,Xx(),this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel collapsed";const i=document.createElement("div");i.className="editor-panel-header";const o=document.createElement("div");o.className="editor-panel-title",o.innerHTML='<span class="editor-panel-chevron">▼</span> Visuals',i.addEventListener("click",()=>this.toggle()),i.appendChild(o),this.panelEl.appendChild(i);const r=document.createElement("div");r.className="editor-panel-body";const a=document.createElement("div");a.className="visual-theme-row";const c=document.createElement("span");c.className="visual-slider-label",c.textContent="Theme",a.appendChild(c),this.themeSelect=document.createElement("select"),this.themeSelect.className="editor-select",this.themeSelect.style.flex="1";const l=document.createElement("option");l.value="auto",l.textContent="Auto",this.themeSelect.appendChild(l);for(const[x,C]of Pn){const E=document.createElement("option");E.value=x,E.textContent=C.name,this.themeSelect.appendChild(E)}this.themeSelect.addEventListener("change",()=>{const x=this.themeSelect.value;this.send({type:"set_theme",themeId:x==="auto"?"auto":x}),this.updateSwatchFromSelect()}),a.appendChild(this.themeSelect),this.themeSwatchEl=document.createElement("div"),this.themeSwatchEl.className="visual-theme-swatch",this.updateSwatchFromSelect(),a.appendChild(this.themeSwatchEl),r.appendChild(a);const h=document.createElement("div");h.className="visual-theme-row";const u=document.createElement("span");u.className="visual-slider-label",u.textContent="Mode",h.appendChild(u),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select",this.modeSelect.style.flex="1";for(const x of Hx){const C=document.createElement("option");C.value=x,C.textContent=x,this.modeSelect.appendChild(C)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_visualization_mode",mode:this.modeSelect.value})}),h.appendChild(this.modeSelect),r.appendChild(h),r.appendChild(this.createSubheading("Post-Processing"));for(const x of _c){const{row:C,input:E,readout:S}=this.createSliderRow(x);E.addEventListener("input",()=>{const M=parseFloat(E.value);S.textContent=ks(M,x.step),n.mapper.setPostProcessOverride(x.param,M),n.onRenderIdle()}),this.postSliders.set(x.param,{input:E,readout:S}),r.appendChild(C)}const p=document.createElement("button");p.className="editor-btn small",p.textContent="Reset to Auto",p.style.marginTop="6px",p.style.marginBottom="4px",p.addEventListener("click",()=>{n.mapper.clearPostProcessOverrides();for(const x of _c){const C=this.postSliders.get(x.param);C&&(C.input.value=String(x.defaultValue),C.readout.textContent=ks(x.defaultValue,x.step))}n.onRenderIdle()}),r.appendChild(p),r.appendChild(this.createSubheading("Audio Reactivity"));const d={param:"audioReactivity",label:"Master",min:0,max:1,step:.01,defaultValue:1},{row:m,input:b,readout:g}=this.createSliderRow(d);this.audioReactivityInput=b,this.audioReactivityReadout=g,b.addEventListener("input",()=>{const x=parseFloat(b.value);g.textContent=ks(x,d.step),n.mapper.setAudioReactivityScale(x)}),r.appendChild(m),r.appendChild(this.createSubheading("Particles"));const f=document.createElement("div");f.className="visual-slider-row";const _=document.createElement("span");_.className="visual-slider-label",_.textContent="Enabled",f.appendChild(_),this.particleToggle=document.createElement("div"),this.particleToggle.className="visual-toggle-switch on",this.particleToggle.addEventListener("click",()=>{this.particleToggle.classList.contains("on")?(this.particleToggle.classList.remove("on"),n.particleSystem.setEnabled(!1)):(this.particleToggle.classList.add("on"),n.particleSystem.setEnabled(!0)),n.onRenderIdle()}),f.appendChild(this.particleToggle),r.appendChild(f);const k={param:"particleIntensity",label:"Intensity",min:0,max:2,step:.01,defaultValue:1},{row:v,input:w,readout:T}=this.createSliderRow(k);if(this.particleIntensityInput=w,this.particleIntensityReadout=T,w.addEventListener("input",()=>{const x=parseFloat(w.value);T.textContent=ks(x,k.step),n.particleSystem.setIntensity(x)}),r.appendChild(v),n.onReverbPreset){r.appendChild(this.createSubheading("Master Reverb"));const x=document.createElement("div");x.className="visual-theme-row";const C=document.createElement("span");C.className="visual-slider-label",C.textContent="Preset",x.appendChild(C);const E=document.createElement("select");E.className="editor-select",E.style.flex="1";const S=[{value:"algorithmic",label:"Algorithmic (Default)"},{value:"hall",label:"Concert Hall"},{value:"cathedral",label:"Cathedral"},{value:"plate",label:"Plate"},{value:"room",label:"Small Room"}];for(const M of S){const I=document.createElement("option");I.value=M.value,I.textContent=M.label,E.appendChild(I)}n.getReverbPreset&&(E.value=n.getReverbPreset()),E.addEventListener("change",()=>{n.onReverbPreset(E.value)}),x.appendChild(E),r.appendChild(x)}this.panelEl.appendChild(r),t.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateTheme(t){document.activeElement!==this.themeSelect&&(t&&Pn.has(t)?this.themeSelect.value=t:this.themeSelect.value="auto",this.updateSwatchFromSelect())}updateMode(t){document.activeElement!==this.modeSelect&&(this.modeSelect.value=t)}updateSwatchFromSelect(){const t=this.themeSelect.value;t==="auto"?this.themeSwatchEl.style.background="rgba(128,128,128,0.3)":this.themeSwatchEl.style.background=Zx(t)}createSubheading(t){const e=document.createElement("div");return e.className="visual-subheading",e.textContent=t,e}createSliderRow(t){const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("span");n.className="visual-slider-label",n.textContent=t.label,e.appendChild(n);const i=document.createElement("input");i.type="range",i.className="visual-slider",i.min=String(t.min),i.max=String(t.max),i.step=String(t.step),i.value=String(t.defaultValue),e.appendChild(i);const o=document.createElement("span");return o.className="visual-slider-value",o.textContent=ks(t.defaultValue,t.step),e.appendChild(o),{row:e,input:i,readout:o}}}const nr=[{id:"heros-journey",name:"Hero's Journey",description:"A mythic arc from humble beginnings through trials to triumphant resolution",cards:[{narrativeName:"Opening",sectionType:"intro",energyLevel:.25,defaultBeats:16,visualMode:"domain-warp",transitionIn:"crossfade"},{narrativeName:"Call to Adventure",sectionType:"verse",energyLevel:.4,defaultBeats:32,transitionIn:"bloom-burst"},{narrativeName:"Rising Action",sectionType:"buildup",energyLevel:.65,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Climax",sectionType:"drop",energyLevel:.95,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Resolution",sectionType:"chorus",energyLevel:.7,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"zoom-punch"},{narrativeName:"Epilogue",sectionType:"outro",energyLevel:.2,defaultBeats:16,transitionIn:"pull-back"}]},{id:"sunrise-to-sunset",name:"Sunrise to Sunset",description:"The gentle passage of a day, from first light through radiant noon to starlit dusk",cards:[{narrativeName:"Dawn",sectionType:"intro",energyLevel:.3,defaultBeats:16,visualTheme:"sunrise",visualMode:"domain-warp",transitionIn:"crossfade"},{narrativeName:"Morning",sectionType:"verse",energyLevel:.5,defaultBeats:32,visualTheme:"aurora",transitionIn:"bloom-burst"},{narrativeName:"Noon",sectionType:"chorus",energyLevel:.85,defaultBeats:32,visualTheme:"crystal",transitionIn:"flash-white"},{narrativeName:"Afternoon",sectionType:"verse",energyLevel:.6,defaultBeats:32,visualTheme:"earth-ambient",transitionIn:"crossfade"},{narrativeName:"Twilight",sectionType:"bridge",energyLevel:.4,defaultBeats:16,visualTheme:"warm-jazz",transitionIn:"pull-back"},{narrativeName:"Night",sectionType:"outro",energyLevel:.15,defaultBeats:16,visualTheme:"midnight",visualMode:"julia",transitionIn:"crossfade"}]},{id:"emotional-arc",name:"Emotional Arc",description:"From inner stillness through emotional upheaval to cathartic release and peace",cards:[{narrativeName:"Calm",sectionType:"intro",energyLevel:.2,defaultBeats:16,visualMode:"flow-field",transitionIn:"crossfade"},{narrativeName:"Tension",sectionType:"buildup",energyLevel:.55,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Conflict",sectionType:"drop",energyLevel:.9,defaultBeats:32,visualMode:"reaction-diffusion",transitionIn:"flash-black"},{narrativeName:"Catharsis",sectionType:"chorus",energyLevel:.75,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"bloom-burst"},{narrativeName:"Peace",sectionType:"outro",energyLevel:.15,defaultBeats:16,visualMode:"domain-warp",transitionIn:"pull-back"}]},{id:"electronic-build",name:"Electronic Build",description:"The classic EDM arc: tension, release, breakdown, and a massive final drop",cards:[{narrativeName:"Intro",sectionType:"intro",energyLevel:.3,defaultBeats:16,visualMode:"voronoi",visualTheme:"neon-electric",transitionIn:"crossfade"},{narrativeName:"Buildup",sectionType:"buildup",energyLevel:.7,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Drop",sectionType:"drop",energyLevel:.95,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Breakdown",sectionType:"breakdown",energyLevel:.35,defaultBeats:16,transitionIn:"hard-cut"},{narrativeName:"Final Build",sectionType:"buildup",energyLevel:.8,defaultBeats:16,transitionIn:"crossfade"},{narrativeName:"Final Drop",sectionType:"drop",energyLevel:1,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Outro",sectionType:"outro",energyLevel:.2,defaultBeats:16,transitionIn:"pull-back"}]},{id:"three-act",name:"Three-Act",description:"Classical dramatic structure: setup, confrontation, and resolution",cards:[{narrativeName:"Setup",sectionType:"intro",energyLevel:.35,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Development",sectionType:"verse",energyLevel:.5,defaultBeats:32,transitionIn:"bloom-burst"},{narrativeName:"Confrontation",sectionType:"chorus",energyLevel:.85,defaultBeats:32,transitionIn:"zoom-punch"},{narrativeName:"Resolution",sectionType:"bridge",energyLevel:.55,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Denouement",sectionType:"outro",energyLevel:.25,defaultBeats:16,transitionIn:"pull-back"}]},{id:"nocturne",name:"Nocturne",description:"A night reverie: stillness gives way to moonlit wandering and starlit dreams",cards:[{narrativeName:"Stillness",sectionType:"intro",energyLevel:.15,defaultBeats:16,visualTheme:"midnight",visualMode:"julia",transitionIn:"crossfade"},{narrativeName:"Moonrise",sectionType:"verse",energyLevel:.35,defaultBeats:32,visualTheme:"ocean-deep",transitionIn:"bloom-burst"},{narrativeName:"Wandering",sectionType:"bridge",energyLevel:.5,defaultBeats:32,visualTheme:"forest-night",visualMode:"flow-field",transitionIn:"crossfade"},{narrativeName:"Starlight",sectionType:"solo",energyLevel:.65,defaultBeats:32,visualTheme:"aurora",visualMode:"voronoi",transitionIn:"ripple"},{narrativeName:"Fading",sectionType:"outro",energyLevel:.1,defaultBeats:16,visualTheme:"midnight",transitionIn:"pull-back"}]},{id:"storm-cycle",name:"Storm Cycle",description:"Gathering clouds, unleashed fury, eye of the storm, and aftermath",cards:[{narrativeName:"Gathering",sectionType:"buildup",energyLevel:.45,defaultBeats:32,visualMode:"flow-field",visualTheme:"ocean-deep",transitionIn:"crossfade"},{narrativeName:"Unleashed",sectionType:"drop",energyLevel:.95,defaultBeats:32,visualMode:"reaction-diffusion",visualTheme:"fire-forge",transitionIn:"flash-white"},{narrativeName:"Eye of the Storm",sectionType:"breakdown",energyLevel:.2,defaultBeats:16,visualMode:"julia",transitionIn:"hard-cut"},{narrativeName:"Second Wave",sectionType:"chorus",energyLevel:.85,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"zoom-punch"},{narrativeName:"Aftermath",sectionType:"outro",energyLevel:.25,defaultBeats:16,visualMode:"domain-warp",visualTheme:"earth-ambient",transitionIn:"pull-back"}]}],Kx=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],Qx=["crossfade","hard-cut","zoom-punch","pull-back","flash-white","flash-black","bloom-burst","ripple"],Jx=["cosmic","warm-jazz","neon-electric","earth-ambient","ocean-deep","fire-forge","aurora","midnight","sunrise","crystal","hip-hop-gold","world-spice","punk-raw","gospel-light","vapor-wave","forest-night"],wc={intro:"✦",verse:"♪",chorus:"★",bridge:"═",outro:"✶",drop:"⚡",breakdown:"❖",buildup:"▲",solo:"❂"},kc={intro:"rgba(100, 160, 255, 0.6)",verse:"rgba(100, 200, 100, 0.6)",chorus:"rgba(255, 180, 50, 0.6)",bridge:"rgba(180, 100, 255, 0.6)",outro:"rgba(100, 160, 255, 0.4)",drop:"rgba(255, 80, 80, 0.7)",breakdown:"rgba(80, 80, 255, 0.5)",buildup:"rgba(255, 200, 80, 0.6)",solo:"rgba(255, 100, 200, 0.6)"};let tw=0;function sr(){return"sac-"+ ++tw}class ew{constructor(t){y(this,"container");y(this,"panelEl");y(this,"bodyEl");y(this,"templateSelectEl");y(this,"cardListEl");y(this,"arcBarEl");y(this,"applyBtnEl");y(this,"emptyStateEl");y(this,"cards",[]);y(this,"changeCallback",null);y(this,"dragIndex",-1);y(this,"dropIndex",-1);y(this,"dragGhost",null);y(this,"stylesInjected",!1);this.container=t,this.injectStyles(),this.build()}loadTemplate(t){this.cards=t.cards.map(e=>({uid:sr(),narrativeName:e.narrativeName,sectionType:e.sectionType,energyLevel:e.energyLevel,defaultBeats:e.defaultBeats,visualMode:e.visualMode,visualTheme:e.visualTheme,transitionIn:e.transitionIn,expanded:!1})),this.render()}toSections(){let t=1;return this.cards.map(e=>{const n=t,i=t+e.defaultBeats;t=i;const o={id:e.uid,name:e.narrativeName,type:e.sectionType,startBeat:n,endBeat:i,energyLevel:e.energyLevel};return e.visualMode&&(o.visualMode=e.visualMode),e.visualTheme&&(o.visualTheme=e.visualTheme),e.transitionIn&&(o.transitionIn=e.transitionIn),o})}onChange(t){this.changeCallback=t}setFromSections(t){this.cards=t.map(e=>({uid:sr(),narrativeName:e.name,sectionType:e.type,energyLevel:e.energyLevel,defaultBeats:e.endBeat-e.startBeat,visualMode:e.visualMode,visualTheme:e.visualTheme,transitionIn:e.transitionIn,expanded:!1})),this.templateSelectEl.value="";for(const e of nr)if(e.cards.length===this.cards.length&&e.cards.every((n,i)=>n.narrativeName===this.cards[i].narrativeName)){this.templateSelectEl.value=e.id;break}this.render()}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel sa-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Story Arc',t.addEventListener("click",()=>this.panelEl.classList.toggle("collapsed"));const n=document.createElement("div");n.className="editor-panel-header-actions";const i=document.createElement("button");i.className="editor-btn small primary",i.textContent="+ Card",i.addEventListener("click",c=>{c.stopPropagation(),this.addBlankCard()}),n.appendChild(i),t.appendChild(e),t.appendChild(n),this.panelEl.appendChild(t),this.bodyEl=document.createElement("div"),this.bodyEl.className="editor-panel-body";const o=document.createElement("div");o.className="sa-template-row";const r=document.createElement("span");r.className="sa-template-label",r.textContent="Template",o.appendChild(r),this.templateSelectEl=document.createElement("select"),this.templateSelectEl.className="editor-select sa-template-select";const a=document.createElement("option");a.value="",a.textContent="Choose a narrative arc...",this.templateSelectEl.appendChild(a);for(const c of nr){const l=document.createElement("option");l.value=c.id,l.textContent=c.name,this.templateSelectEl.appendChild(l)}this.templateSelectEl.addEventListener("change",()=>{const c=nr.find(l=>l.id===this.templateSelectEl.value);c&&this.loadTemplate(c)}),o.appendChild(this.templateSelectEl),this.bodyEl.appendChild(o),this.arcBarEl=document.createElement("div"),this.arcBarEl.className="sa-arc-bar",this.bodyEl.appendChild(this.arcBarEl),this.cardListEl=document.createElement("div"),this.cardListEl.className="sa-card-list",this.bodyEl.appendChild(this.cardListEl),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.className="sa-empty",this.emptyStateEl.textContent="Choose a template or add cards to build your story",this.bodyEl.appendChild(this.emptyStateEl),this.applyBtnEl=document.createElement("button"),this.applyBtnEl.className="editor-btn primary sa-apply-btn",this.applyBtnEl.textContent="Apply to Composition",this.applyBtnEl.addEventListener("click",()=>this.applyToComposition()),this.bodyEl.appendChild(this.applyBtnEl),this.panelEl.appendChild(this.bodyEl),this.container.appendChild(this.panelEl),this.render()}render(){const t=this.cards.length>0;this.emptyStateEl.style.display=t?"none":"block",this.applyBtnEl.style.display=t?"block":"none",this.arcBarEl.style.display=t?"flex":"none",this.cardListEl.style.display=t?"flex":"none",this.renderArcBar(),this.renderCards()}renderArcBar(){if(this.arcBarEl.innerHTML="",this.cards.length===0)return;const t=this.cards.reduce((e,n)=>e+n.defaultBeats,0);for(const e of this.cards){const n=document.createElement("div");n.className="sa-arc-segment";const i=e.defaultBeats/t*100;n.style.flex=`0 0 ${i}%`;const o=document.createElement("div");o.className="sa-arc-fill",o.style.height=`${Math.round(e.energyLevel*100)}%`,o.style.background=kc[e.sectionType]||"rgba(196, 164, 65, 0.5)",n.appendChild(o);const r=document.createElement("div");r.className="sa-arc-label",r.textContent=e.narrativeName,n.appendChild(r),this.arcBarEl.appendChild(n)}}renderCards(){this.cardListEl.innerHTML="";for(let t=0;t<this.cards.length;t++){const e=this.cards[t],n=document.createElement("div");n.className="sa-drop-indicator",n.dataset.dropIndex=String(t),this.setupDropTarget(n,t),this.cardListEl.appendChild(n);const i=this.createCardElement(e,t);this.cardListEl.appendChild(i)}if(this.cards.length>0){const t=document.createElement("div");t.className="sa-drop-indicator",t.dataset.dropIndex=String(this.cards.length),this.setupDropTarget(t,this.cards.length),this.cardListEl.appendChild(t)}}createCardElement(t,e){const n=document.createElement("div");n.className="sa-card"+(t.expanded?" expanded":""),n.draggable=!0,n.dataset.index=String(e),n.addEventListener("dragstart",b=>this.onDragStart(b,e)),n.addEventListener("dragend",()=>this.onDragEnd()),n.addEventListener("dragover",b=>b.preventDefault());const i=document.createElement("div");i.className="sa-card-header";const o=document.createElement("div");o.className="sa-card-handle",o.textContent="≡",i.appendChild(o);const r=document.createElement("div");r.className="sa-card-type-pill",r.style.borderColor=kc[t.sectionType]||"rgba(196,164,65,0.3)",r.textContent=`${wc[t.sectionType]||""} ${t.sectionType}`,i.appendChild(r);const a=document.createElement("div");a.className="sa-card-name",a.textContent=t.narrativeName,i.appendChild(a);const c=document.createElement("div");c.className="sa-card-energy-wrap";const l=document.createElement("div");l.className="sa-card-energy-bar";const h=document.createElement("div");h.className="sa-card-energy-fill",h.style.width=`${Math.round(t.energyLevel*100)}%`,l.appendChild(h),c.appendChild(l);const u=document.createElement("span");u.className="sa-card-energy-label",u.textContent=`${Math.round(t.energyLevel*100)}%`,c.appendChild(u),i.appendChild(c);const p=document.createElement("div");p.className="sa-card-beats",p.textContent=`${t.defaultBeats}b`,i.appendChild(p);const d=document.createElement("button");d.className="sa-card-expand-btn",d.textContent=t.expanded?"▴":"▾",d.title=t.expanded?"Collapse":"Expand",d.addEventListener("click",b=>{b.stopPropagation(),t.expanded=!t.expanded,this.render()}),i.appendChild(d);const m=document.createElement("button");if(m.className="sa-card-delete-btn",m.textContent="×",m.title="Remove card",m.addEventListener("click",b=>{b.stopPropagation(),this.cards.splice(e,1),this.render()}),i.appendChild(m),n.appendChild(i),i.addEventListener("click",()=>{t.expanded=!t.expanded,this.render()}),t.expanded){const b=this.createCardDetails(t,e);n.appendChild(b)}return n}createCardDetails(t,e){const n=document.createElement("div");n.className="sa-card-details";const i=document.createElement("div");i.className="sa-details-row",i.appendChild(this.labeledField("Name",()=>{const a=document.createElement("input");return a.className="editor-input sa-detail-input",a.value=t.narrativeName,a.addEventListener("change",()=>{t.narrativeName=a.value.trim()||t.sectionType,this.render()}),a})),i.appendChild(this.labeledField("Type",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";for(const c of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const l=document.createElement("option");l.value=c,l.textContent=`${wc[c]} ${c}`,c===t.sectionType&&(l.selected=!0),a.appendChild(l)}return a.addEventListener("change",()=>{t.sectionType=a.value,this.render()}),a})),n.appendChild(i);const o=document.createElement("div");o.className="sa-details-row",o.appendChild(this.labeledField("Energy",()=>{const a=document.createElement("div");a.className="sa-slider-wrap";const c=document.createElement("input");c.type="range",c.min="0",c.max="100",c.value=String(Math.round(t.energyLevel*100)),c.className="sa-detail-slider";const l=document.createElement("span");return l.className="sa-slider-value",l.textContent=`${Math.round(t.energyLevel*100)}%`,c.addEventListener("input",()=>{const h=parseInt(c.value);t.energyLevel=h/100,l.textContent=`${h}%`}),c.addEventListener("change",()=>this.render()),a.appendChild(c),a.appendChild(l),a})),o.appendChild(this.labeledField("Beats",()=>{const a=document.createElement("input");return a.className="editor-input sa-detail-input",a.type="number",a.min="4",a.step="4",a.value=String(t.defaultBeats),a.style.width="60px",a.addEventListener("change",()=>{t.defaultBeats=Math.max(4,parseInt(a.value)||16),this.render()}),a})),n.appendChild(o);const r=document.createElement("div");return r.className="sa-details-row",r.appendChild(this.labeledField("Mode",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="Auto",a.appendChild(c);for(const l of Kx){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.visualMode&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.visualMode=a.value||void 0}),a})),r.appendChild(this.labeledField("Theme",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="Auto",a.appendChild(c);for(const l of Jx){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.visualTheme&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.visualTheme=a.value||void 0}),a})),r.appendChild(this.labeledField("Transition",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="None",a.appendChild(c);for(const l of Qx){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.transitionIn&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.transitionIn=a.value||void 0}),a})),n.appendChild(r),n}labeledField(t,e){const n=document.createElement("div");n.className="sa-field";const i=document.createElement("div");return i.className="sa-field-label",i.textContent=t,n.appendChild(i),n.appendChild(e()),n}onDragStart(t,e){this.dragIndex=e,t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",String(e)));const n=t.currentTarget;requestAnimationFrame(()=>n.classList.add("dragging"))}onDragEnd(){this.dragIndex=-1,this.dropIndex=-1,this.cardListEl.querySelectorAll(".dragging").forEach(n=>n.classList.remove("dragging")),this.cardListEl.querySelectorAll(".sa-drop-indicator.active").forEach(n=>n.classList.remove("active"))}setupDropTarget(t,e){t.addEventListener("dragover",n=>{if(n.preventDefault(),this.dragIndex===-1)return;n.dataTransfer&&(n.dataTransfer.dropEffect="move"),this.dropIndex=e,this.cardListEl.querySelectorAll(".sa-drop-indicator").forEach(o=>o.classList.remove("active")),t.classList.add("active")}),t.addEventListener("dragleave",()=>{t.classList.remove("active")}),t.addEventListener("drop",n=>{if(n.preventDefault(),t.classList.remove("active"),this.dragIndex===-1)return;const i=this.dragIndex;let o=e;if(i===o||i+1===o){this.dragIndex=-1;return}const[r]=this.cards.splice(i,1);o>i&&o--,this.cards.splice(o,0,r),this.dragIndex=-1,this.dropIndex=-1,this.render()})}addBlankCard(){this.cards.push({uid:sr(),narrativeName:"New Section",sectionType:"verse",energyLevel:.5,defaultBeats:16,expanded:!0}),this.render(),requestAnimationFrame(()=>{const t=this.cardListEl.querySelector(".sa-card:last-of-type");t&&t.scrollIntoView({behavior:"smooth",block:"nearest"})})}applyToComposition(){if(this.cards.length===0)return;const t=this.toSections();this.changeCallback&&this.changeCallback(t)}injectStyles(){if(this.stylesInjected||(this.stylesInjected=!0,document.getElementById("story-arc-styles")))return;const e=document.createElement("style");e.id="story-arc-styles",e.textContent=`
      /* ===== Story Arc Panel ===== */
      .sa-panel {
        min-height: 0;
      }

      /* ===== Template Selector ===== */
      .sa-template-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }

      .sa-template-label {
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.4);
        flex-shrink: 0;
      }

      .sa-template-select {
        flex: 1;
        font-size: 12px;
      }

      /* ===== Energy Arc Bar ===== */
      .sa-arc-bar {
        display: flex;
        height: 40px;
        gap: 1px;
        border-radius: 6px;
        overflow: hidden;
        background: rgba(0, 0, 0, 0.35);
        margin-bottom: 10px;
        border: 1px solid rgba(196, 164, 65, 0.06);
      }

      .sa-arc-segment {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        position: relative;
        min-width: 0;
        overflow: hidden;
      }

      .sa-arc-fill {
        width: 100%;
        border-radius: 2px 2px 0 0;
        transition: height 0.3s ease;
        position: relative;
      }

      .sa-arc-fill::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, transparent, rgba(255, 255, 255, 0.15));
        pointer-events: none;
      }

      .sa-arc-label {
        position: absolute;
        bottom: 2px;
        left: 0;
        right: 0;
        text-align: center;
        font-size: 8px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.55);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 0 2px;
        pointer-events: none;
      }

      /* ===== Card List ===== */
      .sa-card-list {
        display: flex;
        flex-direction: column;
        gap: 0;
        margin-bottom: 10px;
        max-height: 340px;
        overflow-y: auto;
        padding-right: 2px;
      }

      .sa-card-list::-webkit-scrollbar {
        width: 3px;
      }
      .sa-card-list::-webkit-scrollbar-thumb {
        background: rgba(196, 164, 65, 0.15);
        border-radius: 2px;
      }

      /* ===== Drop Indicator ===== */
      .sa-drop-indicator {
        height: 0;
        transition: height 0.15s ease, background 0.15s ease;
        border-radius: 3px;
        margin: 0 4px;
        flex-shrink: 0;
      }

      .sa-drop-indicator.active {
        height: 4px;
        background: rgba(196, 164, 65, 0.5);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.3);
        margin: 2px 4px;
      }

      /* ===== Card ===== */
      .sa-card {
        background: rgba(8, 12, 24, 0.65);
        border: 1px solid rgba(196, 164, 65, 0.1);
        border-radius: 8px;
        margin: 2px 0;
        transition: all 0.25s ease;
        backdrop-filter: blur(6px);
        overflow: hidden;
      }

      .sa-card:hover {
        border-color: rgba(196, 164, 65, 0.2);
        background: rgba(10, 14, 31, 0.75);
      }

      .sa-card.expanded {
        border-color: rgba(196, 164, 65, 0.25);
        background: rgba(10, 14, 31, 0.8);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }

      .sa-card.dragging {
        opacity: 0.4;
        transform: scale(0.97);
        border-color: rgba(196, 164, 65, 0.3);
      }

      /* ===== Card Header ===== */
      .sa-card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        cursor: pointer;
        user-select: none;
      }

      .sa-card-handle {
        font-size: 16px;
        color: rgba(196, 164, 65, 0.25);
        cursor: grab;
        line-height: 1;
        flex-shrink: 0;
        transition: color 0.2s;
      }

      .sa-card-handle:hover {
        color: rgba(196, 164, 65, 0.5);
      }

      .sa-card-handle:active {
        cursor: grabbing;
      }

      .sa-card-type-pill {
        font-size: 9px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid rgba(196, 164, 65, 0.2);
        background: rgba(10, 14, 31, 0.5);
        color: rgba(255, 255, 255, 0.65);
        flex-shrink: 0;
        white-space: nowrap;
      }

      .sa-card-name {
        flex: 1;
        min-width: 0;
        font-family: 'Cinzel Decorative', serif;
        font-size: 12px;
        letter-spacing: 0.08em;
        color: rgba(196, 164, 65, 0.85);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ===== Card Energy ===== */
      .sa-card-energy-wrap {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }

      .sa-card-energy-bar {
        width: 40px;
        height: 6px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 3px;
        overflow: hidden;
      }

      .sa-card-energy-fill {
        height: 100%;
        background: linear-gradient(90deg, rgba(196, 164, 65, 0.4), rgba(196, 164, 65, 0.75));
        border-radius: 3px;
        transition: width 0.3s ease;
      }

      .sa-card-energy-label {
        font-size: 9px;
        color: rgba(196, 164, 65, 0.4);
        min-width: 24px;
        text-align: right;
      }

      .sa-card-beats {
        font-size: 9px;
        color: rgba(196, 164, 65, 0.45);
        background: rgba(196, 164, 65, 0.05);
        padding: 1px 5px;
        border-radius: 6px;
        flex-shrink: 0;
      }

      .sa-card-expand-btn {
        background: none;
        border: none;
        color: rgba(196, 164, 65, 0.3);
        font-size: 12px;
        cursor: pointer;
        padding: 2px 4px;
        line-height: 1;
        transition: color 0.2s;
        flex-shrink: 0;
      }

      .sa-card-expand-btn:hover {
        color: rgba(196, 164, 65, 0.7);
      }

      .sa-card-delete-btn {
        background: none;
        border: none;
        color: rgba(200, 60, 60, 0.3);
        font-size: 14px;
        cursor: pointer;
        padding: 2px 4px;
        line-height: 1;
        transition: color 0.2s;
        flex-shrink: 0;
      }

      .sa-card-delete-btn:hover {
        color: rgba(200, 60, 60, 0.8);
      }

      /* ===== Card Details (expanded) ===== */
      .sa-card-details {
        padding: 4px 10px 10px 10px;
        border-top: 1px solid rgba(196, 164, 65, 0.06);
        display: flex;
        flex-direction: column;
        gap: 8px;
        animation: sa-expand-in 0.2s ease;
      }

      @keyframes sa-expand-in {
        from {
          opacity: 0;
          max-height: 0;
          padding-top: 0;
          padding-bottom: 0;
        }
        to {
          opacity: 1;
          max-height: 200px;
          padding-top: 4px;
          padding-bottom: 10px;
        }
      }

      .sa-details-row {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        flex-wrap: wrap;
      }

      .sa-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        flex: 1;
        min-width: 70px;
      }

      .sa-field-label {
        font-size: 9px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.35);
      }

      .sa-detail-input {
        font-size: 12px;
        padding: 4px 8px;
      }

      .sa-detail-select {
        font-size: 11px;
        padding: 4px 6px;
      }

      .sa-slider-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .sa-detail-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(196, 164, 65, 0.12);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }

      .sa-detail-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.6);
        border: 1px solid rgba(196, 164, 65, 0.3);
        cursor: pointer;
        transition: background 0.2s;
      }

      .sa-detail-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 0.85);
      }

      .sa-slider-value {
        font-size: 10px;
        color: rgba(196, 164, 65, 0.5);
        min-width: 28px;
        text-align: right;
      }

      /* ===== Empty State ===== */
      .sa-empty {
        text-align: center;
        padding: 20px 12px;
        color: rgba(196, 164, 65, 0.25);
        font-size: 12px;
        letter-spacing: 0.04em;
        line-height: 1.5;
      }

      /* ===== Apply Button ===== */
      .sa-apply-btn {
        display: block;
        width: 100%;
        text-align: center;
        padding: 8px 0;
        font-size: 12px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        margin-top: 2px;
      }
    `,document.head.appendChild(e)}}class nw{constructor(t){y(this,"container");y(this,"tabBar");y(this,"contentArea");y(this,"tabs",new Map);y(this,"activeTabId","");y(this,"changeCallbacks",[]);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,n,i){const o=document.createElement("button");o.className="editor-right-tab",o.innerHTML=`<span class="editor-right-tab-icon">${n}</span>${e}`,o.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(o);const r=document.createElement("div");r.className="editor-right-tab-pane",r.style.display="none",r.appendChild(i),this.contentArea.appendChild(r),this.tabs.set(t,{button:o,pane:r}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,n]of this.tabs)n.button.classList.remove("active"),n.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t;for(const n of this.changeCallbacks)n(t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallbacks.push(t)}}function sw(s){if(Object.prototype.hasOwnProperty.call(s,"__esModule"))return s;var t=s.default;if(typeof t=="function"){var e=function n(){return this instanceof n?Reflect.construct(t,arguments,this.constructor):t.apply(this,arguments)};e.prototype=t.prototype}else e={};return Object.defineProperty(e,"__esModule",{value:!0}),Object.keys(s).forEach(function(n){var i=Object.getOwnPropertyDescriptor(s,n);Object.defineProperty(e,n,i.get?i:{enumerable:!0,get:function(){return s[n]}})}),e}var yn={},Pi={},ir,Cc;function iw(){if(Cc)return ir;Cc=1;function s(i){var o=new n(i),r=o.readChunk();if(r.id!="MThd")throw"Bad MIDI file.  Expected 'MHdr', got: '"+r.id+"'";for(var a=t(r.data),c=[],l=0;!o.eof()&&l<a.numTracks;l++){var h=o.readChunk();if(h.id!="MTrk")throw"Bad MIDI file.  Expected 'MTrk', got: '"+h.id+"'";var u=e(h.data);c.push(u)}return{header:a,tracks:c}}function t(i){var o=new n(i),r=o.readUInt16(),a=o.readUInt16(),c={format:r,numTracks:a},l=o.readUInt16();return l&32768?(c.framesPerSecond=256-(l>>8),c.ticksPerFrame=l&255):c.ticksPerBeat=l,c}function e(i){for(var o=new n(i),r=[];!o.eof();){var a=l();r.push(a)}return r;var c;function l(){var h={};h.deltaTime=o.readVarInt();var u=o.readUInt8();if((u&240)===240)if(u===255){h.meta=!0;var p=o.readUInt8(),d=o.readVarInt();switch(p){case 0:if(h.type="sequenceNumber",d!==2)throw"Expected length for sequenceNumber event is 2, got "+d;return h.number=o.readUInt16(),h;case 1:return h.type="text",h.text=o.readString(d),h;case 2:return h.type="copyrightNotice",h.text=o.readString(d),h;case 3:return h.type="trackName",h.text=o.readString(d),h;case 4:return h.type="instrumentName",h.text=o.readString(d),h;case 5:return h.type="lyrics",h.text=o.readString(d),h;case 6:return h.type="marker",h.text=o.readString(d),h;case 7:return h.type="cuePoint",h.text=o.readString(d),h;case 32:if(h.type="channelPrefix",d!=1)throw"Expected length for channelPrefix event is 1, got "+d;return h.channel=o.readUInt8(),h;case 33:if(h.type="portPrefix",d!=1)throw"Expected length for portPrefix event is 1, got "+d;return h.port=o.readUInt8(),h;case 47:if(h.type="endOfTrack",d!=0)throw"Expected length for endOfTrack event is 0, got "+d;return h;case 81:if(h.type="setTempo",d!=3)throw"Expected length for setTempo event is 3, got "+d;return h.microsecondsPerBeat=o.readUInt24(),h;case 84:if(h.type="smpteOffset",d!=5)throw"Expected length for smpteOffset event is 5, got "+d;var m=o.readUInt8(),b={0:24,32:25,64:29,96:30};return h.frameRate=b[m&96],h.hour=m&31,h.min=o.readUInt8(),h.sec=o.readUInt8(),h.frame=o.readUInt8(),h.subFrame=o.readUInt8(),h;case 88:if(h.type="timeSignature",d!=2&&d!=4)throw"Expected length for timeSignature event is 4 or 2, got "+d;return h.numerator=o.readUInt8(),h.denominator=1<<o.readUInt8(),d===4?(h.metronome=o.readUInt8(),h.thirtyseconds=o.readUInt8()):(h.metronome=36,h.thirtyseconds=8),h;case 89:if(h.type="keySignature",d!=2)throw"Expected length for keySignature event is 2, got "+d;return h.key=o.readInt8(),h.scale=o.readUInt8(),h;case 127:return h.type="sequencerSpecific",h.data=o.readBytes(d),h;default:return h.type="unknownMeta",h.data=o.readBytes(d),h.metatypeByte=p,h}}else if(u==240){h.type="sysEx";var d=o.readVarInt();return h.data=o.readBytes(d),h}else if(u==247){h.type="endSysEx";var d=o.readVarInt();return h.data=o.readBytes(d),h}else throw"Unrecognised MIDI event type byte: "+u;else{var g;if((u&128)===0){if(c===null)throw"Running status byte encountered before status byte";g=u,u=c,h.running=!0}else g=o.readUInt8(),c=u;var f=u>>4;switch(h.channel=u&15,f){case 8:return h.type="noteOff",h.noteNumber=g,h.velocity=o.readUInt8(),h;case 9:var _=o.readUInt8();return h.type=_===0?"noteOff":"noteOn",h.noteNumber=g,h.velocity=_,_===0&&(h.byte9=!0),h;case 10:return h.type="noteAftertouch",h.noteNumber=g,h.amount=o.readUInt8(),h;case 11:return h.type="controller",h.controllerType=g,h.value=o.readUInt8(),h;case 12:return h.type="programChange",h.programNumber=g,h;case 13:return h.type="channelAftertouch",h.amount=g,h;case 14:return h.type="pitchBend",h.value=g+(o.readUInt8()<<7)-8192,h;default:throw"Unrecognised MIDI event type: "+f}}}}function n(i){this.buffer=i,this.bufferLen=this.buffer.length,this.pos=0}return n.prototype.eof=function(){return this.pos>=this.bufferLen},n.prototype.readUInt8=function(){var i=this.buffer[this.pos];return this.pos+=1,i},n.prototype.readInt8=function(){var i=this.readUInt8();return i&128?i-256:i},n.prototype.readUInt16=function(){var i=this.readUInt8(),o=this.readUInt8();return(i<<8)+o},n.prototype.readInt16=function(){var i=this.readUInt16();return i&32768?i-65536:i},n.prototype.readUInt24=function(){var i=this.readUInt8(),o=this.readUInt8(),r=this.readUInt8();return(i<<16)+(o<<8)+r},n.prototype.readInt24=function(){var i=this.readUInt24();return i&8388608?i-16777216:i},n.prototype.readUInt32=function(){var i=this.readUInt8(),o=this.readUInt8(),r=this.readUInt8(),a=this.readUInt8();return(i<<24)+(o<<16)+(r<<8)+a},n.prototype.readBytes=function(i){var o=this.buffer.slice(this.pos,this.pos+i);return this.pos+=i,o},n.prototype.readString=function(i){var o=this.readBytes(i);return String.fromCharCode.apply(null,o)},n.prototype.readVarInt=function(){for(var i=0;!this.eof();){var o=this.readUInt8();if(o&128)i+=o&127,i<<=7;else return i+o}return i},n.prototype.readChunk=function(){var i=this.readString(4),o=this.readUInt32(),r=this.readBytes(o);return{id:i,length:o,data:r}},ir=s,ir}var or,Ec;function ow(){if(Ec)return or;Ec=1;function s(o,r){if(typeof o!="object")throw"Invalid MIDI data";r=r||{};var a=o.header||{},c=o.tracks||[],l,h=c.length,u=new i;for(t(u,a,h),l=0;l<h;l++)e(u,c[l],r);return u.buffer}function t(o,r,a){var c=r.format==null?1:r.format,l=128;r.timeDivision?l=r.timeDivision:r.ticksPerFrame&&r.framesPerSecond?l=-(r.framesPerSecond&255)<<8|r.ticksPerFrame&255:r.ticksPerBeat&&(l=r.ticksPerBeat&32767);var h=new i;h.writeUInt16(c),h.writeUInt16(a),h.writeUInt16(l),o.writeChunk("MThd",h.buffer)}function e(o,r,a){var c=new i,l,h=r.length,u=null;for(l=0;l<h;l++)(a.running===!1||!a.running&&!r[l].running)&&(u=null),u=n(c,r[l],u,a.useByte9ForNoteOff);o.writeChunk("MTrk",c.buffer)}function n(o,r,a,c){var l=r.type,h=r.deltaTime,u=r.text||"",p=r.data||[],d=null;switch(o.writeVarInt(h),l){case"sequenceNumber":o.writeUInt8(255),o.writeUInt8(0),o.writeVarInt(2),o.writeUInt16(r.number);break;case"text":o.writeUInt8(255),o.writeUInt8(1),o.writeVarInt(u.length),o.writeString(u);break;case"copyrightNotice":o.writeUInt8(255),o.writeUInt8(2),o.writeVarInt(u.length),o.writeString(u);break;case"trackName":o.writeUInt8(255),o.writeUInt8(3),o.writeVarInt(u.length),o.writeString(u);break;case"instrumentName":o.writeUInt8(255),o.writeUInt8(4),o.writeVarInt(u.length),o.writeString(u);break;case"lyrics":o.writeUInt8(255),o.writeUInt8(5),o.writeVarInt(u.length),o.writeString(u);break;case"marker":o.writeUInt8(255),o.writeUInt8(6),o.writeVarInt(u.length),o.writeString(u);break;case"cuePoint":o.writeUInt8(255),o.writeUInt8(7),o.writeVarInt(u.length),o.writeString(u);break;case"channelPrefix":o.writeUInt8(255),o.writeUInt8(32),o.writeVarInt(1),o.writeUInt8(r.channel);break;case"portPrefix":o.writeUInt8(255),o.writeUInt8(33),o.writeVarInt(1),o.writeUInt8(r.port);break;case"endOfTrack":o.writeUInt8(255),o.writeUInt8(47),o.writeVarInt(0);break;case"setTempo":o.writeUInt8(255),o.writeUInt8(81),o.writeVarInt(3),o.writeUInt24(r.microsecondsPerBeat);break;case"smpteOffset":o.writeUInt8(255),o.writeUInt8(84),o.writeVarInt(5);var m={24:0,25:32,29:64,30:96},b=r.hour&31|m[r.frameRate];o.writeUInt8(b),o.writeUInt8(r.min),o.writeUInt8(r.sec),o.writeUInt8(r.frame),o.writeUInt8(r.subFrame);break;case"timeSignature":o.writeUInt8(255),o.writeUInt8(88),o.writeVarInt(4),o.writeUInt8(r.numerator);var g=Math.floor(Math.log(r.denominator)/Math.LN2)&255;o.writeUInt8(g),o.writeUInt8(r.metronome),o.writeUInt8(r.thirtyseconds||8);break;case"keySignature":o.writeUInt8(255),o.writeUInt8(89),o.writeVarInt(2),o.writeInt8(r.key),o.writeUInt8(r.scale);break;case"sequencerSpecific":o.writeUInt8(255),o.writeUInt8(127),o.writeVarInt(p.length),o.writeBytes(p);break;case"unknownMeta":r.metatypeByte!=null&&(o.writeUInt8(255),o.writeUInt8(r.metatypeByte),o.writeVarInt(p.length),o.writeBytes(p));break;case"sysEx":o.writeUInt8(240),o.writeVarInt(p.length),o.writeBytes(p);break;case"endSysEx":o.writeUInt8(247),o.writeVarInt(p.length),o.writeBytes(p);break;case"noteOff":var f=c!==!1&&r.byte9||c&&r.velocity==0?144:128;d=f|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.velocity);break;case"noteOn":d=144|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.velocity);break;case"noteAftertouch":d=160|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.amount);break;case"controller":d=176|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.controllerType),o.writeUInt8(r.value);break;case"programChange":d=192|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.programNumber);break;case"channelAftertouch":d=208|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.amount);break;case"pitchBend":d=224|r.channel,d!==a&&o.writeUInt8(d);var _=8192+r.value,k=_&127,v=_>>7&127;o.writeUInt8(k),o.writeUInt8(v);break;default:throw"Unrecognized event type: "+l}return d}function i(){this.buffer=[]}return i.prototype.writeUInt8=function(o){this.buffer.push(o&255)},i.prototype.writeInt8=i.prototype.writeUInt8,i.prototype.writeUInt16=function(o){var r=o>>8&255,a=o&255;this.writeUInt8(r),this.writeUInt8(a)},i.prototype.writeInt16=i.prototype.writeUInt16,i.prototype.writeUInt24=function(o){var r=o>>16&255,a=o>>8&255,c=o&255;this.writeUInt8(r),this.writeUInt8(a),this.writeUInt8(c)},i.prototype.writeInt24=i.prototype.writeUInt24,i.prototype.writeUInt32=function(o){var r=o>>24&255,a=o>>16&255,c=o>>8&255,l=o&255;this.writeUInt8(r),this.writeUInt8(a),this.writeUInt8(c),this.writeUInt8(l)},i.prototype.writeInt32=i.prototype.writeUInt32,i.prototype.writeBytes=function(o){this.buffer=this.buffer.concat(Array.prototype.slice.call(o,0))},i.prototype.writeString=function(o){var r,a=o.length,c=[];for(r=0;r<a;r++)c.push(o.codePointAt(r));this.writeBytes(c)},i.prototype.writeVarInt=function(o){if(o<0)throw"Cannot write negative variable-length integer";if(o<=127)this.writeUInt8(o);else{var r=o,a=[];for(a.push(r&127),r>>=7;r;){var c=r&127|128;a.push(c),r>>=7}this.writeBytes(a.reverse())}},i.prototype.writeChunk=function(o,r){this.writeString(o),this.writeUInt32(r.length),this.writeBytes(r)},or=s,or}var Tc;function $u(){return Tc||(Tc=1,Pi.parseMidi=iw(),Pi.writeMidi=ow()),Pi}var rr={},bn={},Sc;function ju(){if(Sc)return bn;Sc=1,Object.defineProperty(bn,"__esModule",{value:!0}),bn.insert=bn.search=void 0;function s(e,n,i){i===void 0&&(i="ticks");var o=0,r=e.length,a=r;if(r>0&&e[r-1][i]<=n)return r-1;for(;o<a;){var c=Math.floor(o+(a-o)/2),l=e[c],h=e[c+1];if(l[i]===n){for(var u=c;u<e.length;u++){var p=e[u];p[i]===n&&(c=u)}return c}else{if(l[i]<n&&h[i]>n)return c;l[i]>n?a=c:l[i]<n&&(o=c+1)}}return-1}bn.search=s;function t(e,n,i){if(i===void 0&&(i="ticks"),e.length){var o=s(e,n[i],i);e.splice(o+1,0,n)}else e.push(n)}return bn.insert=t,bn}var Mc;function Pr(){return Mc||(Mc=1,(function(s){Object.defineProperty(s,"__esModule",{value:!0}),s.Header=s.keySignatureKeys=void 0;var t=ju(),e=new WeakMap;s.keySignatureKeys=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"];var n=(function(){function i(o){var r=this;if(this.tempos=[],this.timeSignatures=[],this.keySignatures=[],this.meta=[],this.name="",e.set(this,480),o){e.set(this,o.header.ticksPerBeat),o.tracks.forEach(function(c){c.forEach(function(l){l.meta&&(l.type==="timeSignature"?r.timeSignatures.push({ticks:l.absoluteTime,timeSignature:[l.numerator,l.denominator]}):l.type==="setTempo"?r.tempos.push({bpm:6e7/l.microsecondsPerBeat,ticks:l.absoluteTime}):l.type==="keySignature"&&r.keySignatures.push({key:s.keySignatureKeys[l.key+7],scale:l.scale===0?"major":"minor",ticks:l.absoluteTime}))})});var a=0;o.tracks[0].forEach(function(c){a+=c.deltaTime,c.meta&&(c.type==="trackName"?r.name=c.text:(c.type==="text"||c.type==="cuePoint"||c.type==="marker"||c.type==="lyrics")&&r.meta.push({text:c.text,ticks:a,type:c.type}))}),this.update()}}return i.prototype.update=function(){var o=this,r=0,a=0;this.tempos.sort(function(c,l){return c.ticks-l.ticks}),this.tempos.forEach(function(c,l){var h=l>0?o.tempos[l-1].bpm:o.tempos[0].bpm,u=c.ticks/o.ppq-a,p=60/h*u;c.time=p+r,r=c.time,a+=u}),this.timeSignatures.sort(function(c,l){return c.ticks-l.ticks}),this.timeSignatures.forEach(function(c,l){var h=l>0?o.timeSignatures[l-1]:o.timeSignatures[0],u=(c.ticks-h.ticks)/o.ppq,p=u/h.timeSignature[0]/(h.timeSignature[1]/4);h.measures=h.measures||0,c.measures=p+h.measures})},i.prototype.ticksToSeconds=function(o){var r=(0,t.search)(this.tempos,o);if(r!==-1){var a=this.tempos[r],c=a.time,l=(o-a.ticks)/this.ppq;return c+60/a.bpm*l}else{var h=o/this.ppq;return 60/120*h}},i.prototype.ticksToMeasures=function(o){var r=(0,t.search)(this.timeSignatures,o);if(r!==-1){var a=this.timeSignatures[r],c=(o-a.ticks)/this.ppq;return a.measures+c/(a.timeSignature[0]/a.timeSignature[1])/4}else return o/this.ppq/4},Object.defineProperty(i.prototype,"ppq",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),i.prototype.secondsToTicks=function(o){var r=(0,t.search)(this.tempos,o,"time");if(r!==-1){var a=this.tempos[r],c=a.time,l=o-c,h=l/(60/a.bpm);return Math.round(a.ticks+h*this.ppq)}else{var u=o/.5;return Math.round(u*this.ppq)}},i.prototype.toJSON=function(){return{keySignatures:this.keySignatures,meta:this.meta,name:this.name,ppq:this.ppq,tempos:this.tempos.map(function(o){return{bpm:o.bpm,ticks:o.ticks}}),timeSignatures:this.timeSignatures}},i.prototype.fromJSON=function(o){this.name=o.name,this.tempos=o.tempos.map(function(r){return Object.assign({},r)}),this.timeSignatures=o.timeSignatures.map(function(r){return Object.assign({},r)}),this.keySignatures=o.keySignatures.map(function(r){return Object.assign({},r)}),this.meta=o.meta.map(function(r){return Object.assign({},r)}),e.set(this,o.ppq),this.update()},i.prototype.setTempo=function(o){this.tempos=[{bpm:o,ticks:0}],this.update()},i})();s.Header=n})(rr)),rr}var Cs={},ar={},Ic;function Gu(){return Ic||(Ic=1,(function(s){Object.defineProperty(s,"__esModule",{value:!0}),s.ControlChange=s.controlChangeIds=s.controlChangeNames=void 0,s.controlChangeNames={1:"modulationWheel",2:"breath",4:"footController",5:"portamentoTime",7:"volume",8:"balance",10:"pan",64:"sustain",65:"portamentoTime",66:"sostenuto",67:"softPedal",68:"legatoFootswitch",84:"portamentoControl"},s.controlChangeIds=Object.keys(s.controlChangeNames).reduce(function(i,o){return i[s.controlChangeNames[o]]=o,i},{});var t=new WeakMap,e=new WeakMap,n=(function(){function i(o,r){t.set(this,r),e.set(this,o.controllerType),this.ticks=o.absoluteTime,this.value=o.value}return Object.defineProperty(i.prototype,"number",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),Object.defineProperty(i.prototype,"name",{get:function(){return s.controlChangeNames[this.number]?s.controlChangeNames[this.number]:null},enumerable:!1,configurable:!0}),Object.defineProperty(i.prototype,"time",{get:function(){var o=t.get(this);return o.ticksToSeconds(this.ticks)},set:function(o){var r=t.get(this);this.ticks=r.secondsToTicks(o)},enumerable:!1,configurable:!0}),i.prototype.toJSON=function(){return{number:this.number,ticks:this.ticks,time:this.time,value:this.value}},i})();s.ControlChange=n})(ar)),ar}var Es={},Ac;function rw(){if(Ac)return Es;Ac=1,Object.defineProperty(Es,"__esModule",{value:!0}),Es.createControlChanges=void 0;var s=Gu();function t(){return new Proxy({},{get:function(e,n){if(e[n])return e[n];if(s.controlChangeIds.hasOwnProperty(n))return e[s.controlChangeIds[n]]},set:function(e,n,i){return s.controlChangeIds.hasOwnProperty(n)?e[s.controlChangeIds[n]]=i:e[n]=i,!0}})}return Es.createControlChanges=t,Es}var Ts={},Nc;function aw(){if(Nc)return Ts;Nc=1,Object.defineProperty(Ts,"__esModule",{value:!0}),Ts.PitchBend=void 0;var s=new WeakMap,t=(function(){function e(n,i){s.set(this,i),this.ticks=n.absoluteTime,this.value=n.value}return Object.defineProperty(e.prototype,"time",{get:function(){var n=s.get(this);return n.ticksToSeconds(this.ticks)},set:function(n){var i=s.get(this);this.ticks=i.secondsToTicks(n)},enumerable:!1,configurable:!0}),e.prototype.toJSON=function(){return{ticks:this.ticks,time:this.time,value:this.value}},e})();return Ts.PitchBend=t,Ts}var Ss={},Oe={},Pc;function lw(){return Pc||(Pc=1,Object.defineProperty(Oe,"__esModule",{value:!0}),Oe.DrumKitByPatchID=Oe.InstrumentFamilyByID=Oe.instrumentByPatchID=void 0,Oe.instrumentByPatchID=["acoustic grand piano","bright acoustic piano","electric grand piano","honky-tonk piano","electric piano 1","electric piano 2","harpsichord","clavi","celesta","glockenspiel","music box","vibraphone","marimba","xylophone","tubular bells","dulcimer","drawbar organ","percussive organ","rock organ","church organ","reed organ","accordion","harmonica","tango accordion","acoustic guitar (nylon)","acoustic guitar (steel)","electric guitar (jazz)","electric guitar (clean)","electric guitar (muted)","overdriven guitar","distortion guitar","guitar harmonics","acoustic bass","electric bass (finger)","electric bass (pick)","fretless bass","slap bass 1","slap bass 2","synth bass 1","synth bass 2","violin","viola","cello","contrabass","tremolo strings","pizzicato strings","orchestral harp","timpani","string ensemble 1","string ensemble 2","synthstrings 1","synthstrings 2","choir aahs","voice oohs","synth voice","orchestra hit","trumpet","trombone","tuba","muted trumpet","french horn","brass section","synthbrass 1","synthbrass 2","soprano sax","alto sax","tenor sax","baritone sax","oboe","english horn","bassoon","clarinet","piccolo","flute","recorder","pan flute","blown bottle","shakuhachi","whistle","ocarina","lead 1 (square)","lead 2 (sawtooth)","lead 3 (calliope)","lead 4 (chiff)","lead 5 (charang)","lead 6 (voice)","lead 7 (fifths)","lead 8 (bass + lead)","pad 1 (new age)","pad 2 (warm)","pad 3 (polysynth)","pad 4 (choir)","pad 5 (bowed)","pad 6 (metallic)","pad 7 (halo)","pad 8 (sweep)","fx 1 (rain)","fx 2 (soundtrack)","fx 3 (crystal)","fx 4 (atmosphere)","fx 5 (brightness)","fx 6 (goblins)","fx 7 (echoes)","fx 8 (sci-fi)","sitar","banjo","shamisen","koto","kalimba","bag pipe","fiddle","shanai","tinkle bell","agogo","steel drums","woodblock","taiko drum","melodic tom","synth drum","reverse cymbal","guitar fret noise","breath noise","seashore","bird tweet","telephone ring","helicopter","applause","gunshot"],Oe.InstrumentFamilyByID=["piano","chromatic percussion","organ","guitar","bass","strings","ensemble","brass","reed","pipe","synth lead","synth pad","synth effects","world","percussive","sound effects"],Oe.DrumKitByPatchID={0:"standard kit",8:"room kit",16:"power kit",24:"electronic kit",25:"tr-808 kit",32:"jazz kit",40:"brush kit",48:"orchestra kit",56:"sound fx kit"}),Oe}var Rc;function cw(){if(Rc)return Ss;Rc=1,Object.defineProperty(Ss,"__esModule",{value:!0}),Ss.Instrument=void 0;var s=lw(),t=new WeakMap,e=(function(){function n(i,o){if(this.number=0,t.set(this,o),this.number=0,i){var r=i.find(function(a){return a.type==="programChange"});r&&(this.number=r.programNumber)}}return Object.defineProperty(n.prototype,"name",{get:function(){return this.percussion?s.DrumKitByPatchID[this.number]:s.instrumentByPatchID[this.number]},set:function(i){var o=s.instrumentByPatchID.indexOf(i);o!==-1&&(this.number=o)},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"family",{get:function(){return this.percussion?"drums":s.InstrumentFamilyByID[Math.floor(this.number/8)]},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"percussion",{get:function(){var i=t.get(this);return i.channel===9},enumerable:!1,configurable:!0}),n.prototype.toJSON=function(){return{family:this.family,number:this.number,name:this.name}},n.prototype.fromJSON=function(i){this.number=i.number},n})();return Ss.Instrument=e,Ss}var Ms={},Bc;function hw(){if(Bc)return Ms;Bc=1,Object.defineProperty(Ms,"__esModule",{value:!0}),Ms.Note=void 0;function s(r){var a=Math.floor(r/12)-1;return t(r)+a.toString()}function t(r){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],c=r%12;return a[c]}function e(r){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];return a.indexOf(r)}var n=(function(){var r=/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i,a={cbb:-2,cb:-1,c:0,"c#":1,cx:2,dbb:0,db:1,d:2,"d#":3,dx:4,ebb:2,eb:3,e:4,"e#":5,ex:6,fbb:3,fb:4,f:5,"f#":6,fx:7,gbb:5,gb:6,g:7,"g#":8,gx:9,abb:7,ab:8,a:9,"a#":10,ax:11,bbb:9,bb:10,b:11,"b#":12,bx:13};return function(c){var l=r.exec(c),h=l[1],u=l[2],p=a[h.toLowerCase()];return p+(parseInt(u,10)+1)*12}})(),i=new WeakMap,o=(function(){function r(a,c,l){i.set(this,l),this.midi=a.midi,this.velocity=a.velocity,this.noteOffVelocity=c.velocity,this.ticks=a.ticks,this.durationTicks=c.ticks-a.ticks}return Object.defineProperty(r.prototype,"name",{get:function(){return s(this.midi)},set:function(a){this.midi=n(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"octave",{get:function(){return Math.floor(this.midi/12)-1},set:function(a){var c=a-this.octave;this.midi+=c*12},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"pitch",{get:function(){return t(this.midi)},set:function(a){this.midi=12*(this.octave+1)+e(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"duration",{get:function(){var a=i.get(this);return a.ticksToSeconds(this.ticks+this.durationTicks)-a.ticksToSeconds(this.ticks)},set:function(a){var c=i.get(this),l=c.secondsToTicks(this.time+a);this.durationTicks=l-this.ticks},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"time",{get:function(){var a=i.get(this);return a.ticksToSeconds(this.ticks)},set:function(a){var c=i.get(this);this.ticks=c.secondsToTicks(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"bars",{get:function(){var a=i.get(this);return a.ticksToMeasures(this.ticks)},enumerable:!1,configurable:!0}),r.prototype.toJSON=function(){return{duration:this.duration,durationTicks:this.durationTicks,midi:this.midi,name:this.name,ticks:this.ticks,time:this.time,velocity:this.velocity}},r})();return Ms.Note=o,Ms}var Dc;function Fc(){if(Dc)return Cs;Dc=1,Object.defineProperty(Cs,"__esModule",{value:!0}),Cs.Track=void 0;var s=ju(),t=Gu(),e=rw(),n=aw(),i=cw(),o=hw(),r=new WeakMap,a=(function(){function c(l,h){var u=this;if(this.name="",this.notes=[],this.controlChanges=(0,e.createControlChanges)(),this.pitchBends=[],r.set(this,h),l){var p=l.find(function(v){return v.type==="trackName"});this.name=p?p.text:""}if(this.instrument=new i.Instrument(l,this),this.channel=0,l){for(var d=l.filter(function(v){return v.type==="noteOn"}),m=l.filter(function(v){return v.type==="noteOff"}),b=function(){var v=d.shift();g.channel=v.channel;var w=m.findIndex(function(x){return x.noteNumber===v.noteNumber&&x.absoluteTime>=v.absoluteTime});if(w!==-1){var T=m.splice(w,1)[0];g.addNote({durationTicks:T.absoluteTime-v.absoluteTime,midi:v.noteNumber,noteOffVelocity:T.velocity/127,ticks:v.absoluteTime,velocity:v.velocity/127})}},g=this;d.length;)b();var f=l.filter(function(v){return v.type==="controller"});f.forEach(function(v){u.addCC({number:v.controllerType,ticks:v.absoluteTime,value:v.value/127})});var _=l.filter(function(v){return v.type==="pitchBend"});_.forEach(function(v){u.addPitchBend({ticks:v.absoluteTime,value:v.value/Math.pow(2,13)})});var k=l.find(function(v){return v.type==="endOfTrack"});this.endOfTrackTicks=k!==void 0?k.absoluteTime:void 0}}return c.prototype.addNote=function(l){var h=r.get(this),u=new o.Note({midi:0,ticks:0,velocity:1},{ticks:0,velocity:0},h);return Object.assign(u,l),(0,s.insert)(this.notes,u,"ticks"),this},c.prototype.addCC=function(l){var h=r.get(this),u=new t.ControlChange({controllerType:l.number},h);return delete l.number,Object.assign(u,l),Array.isArray(this.controlChanges[u.number])||(this.controlChanges[u.number]=[]),(0,s.insert)(this.controlChanges[u.number],u,"ticks"),this},c.prototype.addPitchBend=function(l){var h=r.get(this),u=new n.PitchBend({},h);return Object.assign(u,l),(0,s.insert)(this.pitchBends,u,"ticks"),this},Object.defineProperty(c.prototype,"duration",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].time+this.notes[this.notes.length-1].duration,h=0;h<this.notes.length-1;h++){var u=this.notes[h].time+this.notes[h].duration;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),Object.defineProperty(c.prototype,"durationTicks",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].ticks+this.notes[this.notes.length-1].durationTicks,h=0;h<this.notes.length-1;h++){var u=this.notes[h].ticks+this.notes[h].durationTicks;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),c.prototype.fromJSON=function(l){var h=this;this.name=l.name,this.channel=l.channel,this.instrument=new i.Instrument(void 0,this),this.instrument.fromJSON(l.instrument),l.endOfTrackTicks!==void 0&&(this.endOfTrackTicks=l.endOfTrackTicks);for(var u in l.controlChanges)l.controlChanges[u]&&l.controlChanges[u].forEach(function(p){h.addCC({number:p.number,ticks:p.ticks,value:p.value})});l.notes.forEach(function(p){h.addNote({durationTicks:p.durationTicks,midi:p.midi,ticks:p.ticks,velocity:p.velocity})})},c.prototype.toJSON=function(){for(var l={},h=0;h<127;h++)this.controlChanges.hasOwnProperty(h)&&(l[h]=this.controlChanges[h].map(function(p){return p.toJSON()}));var u={channel:this.channel,controlChanges:l,pitchBends:this.pitchBends.map(function(p){return p.toJSON()}),instrument:this.instrument.toJSON(),name:this.name,notes:this.notes.map(function(p){return p.toJSON()})};return this.endOfTrackTicks!==void 0&&(u.endOfTrackTicks=this.endOfTrackTicks),u},c})();return Cs.Track=a,Cs}var vn={};function uw(s){var t=[];return Wu(s,t),t}function Wu(s,t){for(var e=0;e<s.length;e++){var n=s[e];Array.isArray(n)?Wu(n,t):t.push(n)}}const dw=Object.freeze(Object.defineProperty({__proto__:null,flatten:uw},Symbol.toStringTag,{value:"Module"})),pw=sw(dw);var Oc;function fw(){if(Oc)return vn;Oc=1;var s=vn&&vn.__spreadArray||function(f,_,k){if(k||arguments.length===2)for(var v=0,w=_.length,T;v<w;v++)(T||!(v in _))&&(T||(T=Array.prototype.slice.call(_,0,v)),T[v]=_[v]);return f.concat(T||Array.prototype.slice.call(_))};Object.defineProperty(vn,"__esModule",{value:!0}),vn.encode=void 0;var t=$u(),e=Pr(),n=pw;function i(f,_){return[{absoluteTime:f.ticks,channel:_,deltaTime:0,noteNumber:f.midi,type:"noteOn",velocity:Math.floor(f.velocity*127)},{absoluteTime:f.ticks+f.durationTicks,channel:_,deltaTime:0,noteNumber:f.midi,type:"noteOff",velocity:Math.floor(f.noteOffVelocity*127)}]}function o(f){return(0,n.flatten)(f.notes.map(function(_){return i(_,f.channel)}))}function r(f,_){return{absoluteTime:f.ticks,channel:_,controllerType:f.number,deltaTime:0,type:"controller",value:Math.floor(f.value*127)}}function a(f){for(var _=[],k=0;k<127;k++)f.controlChanges.hasOwnProperty(k)&&f.controlChanges[k].forEach(function(v){_.push(r(v,f.channel))});return _}function c(f,_){return{absoluteTime:f.ticks,channel:_,deltaTime:0,type:"pitchBend",value:f.value}}function l(f){var _=[];return f.pitchBends.forEach(function(k){_.push(c(k,f.channel))}),_}function h(f){return{absoluteTime:0,channel:f.channel,deltaTime:0,programNumber:f.instrument.number,type:"programChange"}}function u(f){return{absoluteTime:0,deltaTime:0,meta:!0,text:f,type:"trackName"}}function p(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,microsecondsPerBeat:Math.floor(6e7/f.bpm),type:"setTempo"}}function d(f){return{absoluteTime:f.ticks,deltaTime:0,denominator:f.timeSignature[1],meta:!0,metronome:24,numerator:f.timeSignature[0],thirtyseconds:8,type:"timeSignature"}}function m(f){var _=e.keySignatureKeys.indexOf(f.key);return{absoluteTime:f.ticks,deltaTime:0,key:_+7,meta:!0,scale:f.scale==="major"?0:1,type:"keySignature"}}function b(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,text:f.text,type:f.type}}function g(f){var _={header:{format:1,numTracks:f.tracks.length+1,ticksPerBeat:f.header.ppq},tracks:s([s(s(s(s([{absoluteTime:0,deltaTime:0,meta:!0,text:f.header.name,type:"trackName"}],f.header.keySignatures.map(function(k){return m(k)}),!0),f.header.meta.map(function(k){return b(k)}),!0),f.header.tempos.map(function(k){return p(k)}),!0),f.header.timeSignatures.map(function(k){return d(k)}),!0)],f.tracks.map(function(k){return s(s(s([u(k.name),h(k)],o(k),!0),a(k),!0),l(k),!0)}),!0)};return _.tracks=_.tracks.map(function(k){k=k.sort(function(w,T){return w.absoluteTime-T.absoluteTime});var v=0;return k.forEach(function(w){w.deltaTime=w.absoluteTime-v,v=w.absoluteTime,delete w.absoluteTime}),k.push({deltaTime:0,meta:!0,type:"endOfTrack"}),k}),new Uint8Array((0,t.writeMidi)(_))}return vn.encode=g,vn}var Lc;function mw(){return Lc||(Lc=1,(function(s){var t=yn&&yn.__awaiter||function(u,p,d,m){function b(g){return g instanceof d?g:new d(function(f){f(g)})}return new(d||(d=Promise))(function(g,f){function _(w){try{v(m.next(w))}catch(T){f(T)}}function k(w){try{v(m.throw(w))}catch(T){f(T)}}function v(w){w.done?g(w.value):b(w.value).then(_,k)}v((m=m.apply(u,p||[])).next())})},e=yn&&yn.__generator||function(u,p){var d={label:0,sent:function(){if(g[0]&1)throw g[1];return g[1]},trys:[],ops:[]},m,b,g,f;return f={next:_(0),throw:_(1),return:_(2)},typeof Symbol=="function"&&(f[Symbol.iterator]=function(){return this}),f;function _(v){return function(w){return k([v,w])}}function k(v){if(m)throw new TypeError("Generator is already executing.");for(;d;)try{if(m=1,b&&(g=v[0]&2?b.return:v[0]?b.throw||((g=b.return)&&g.call(b),0):b.next)&&!(g=g.call(b,v[1])).done)return g;switch(b=0,g&&(v=[v[0]&2,g.value]),v[0]){case 0:case 1:g=v;break;case 4:return d.label++,{value:v[1],done:!1};case 5:d.label++,b=v[1],v=[0];continue;case 7:v=d.ops.pop(),d.trys.pop();continue;default:if(g=d.trys,!(g=g.length>0&&g[g.length-1])&&(v[0]===6||v[0]===2)){d=0;continue}if(v[0]===3&&(!g||v[1]>g[0]&&v[1]<g[3])){d.label=v[1];break}if(v[0]===6&&d.label<g[1]){d.label=g[1],g=v;break}if(g&&d.label<g[2]){d.label=g[2],d.ops.push(v);break}g[2]&&d.ops.pop(),d.trys.pop();continue}v=p.call(u,d)}catch(w){v=[6,w],b=0}finally{m=g=0}if(v[0]&5)throw v[1];return{value:v[0]?v[1]:void 0,done:!0}}};Object.defineProperty(s,"__esModule",{value:!0}),s.Header=s.Track=s.Midi=void 0;var n=$u(),i=Pr(),o=Fc(),r=fw(),a=(function(){function u(p){var d=this,m=null;if(p){var b=p instanceof ArrayBuffer?new Uint8Array(p):p;m=(0,n.parseMidi)(b),m.tracks.forEach(function(g){var f=0;g.forEach(function(_){f+=_.deltaTime,_.absoluteTime=f})}),m.tracks=h(m.tracks)}this.header=new i.Header(m),this.tracks=[],p&&(this.tracks=m.tracks.map(function(g){return new o.Track(g,d.header)}),m.header.format===1&&this.tracks[0].duration===0&&this.tracks.shift())}return u.fromUrl=function(p){return t(this,void 0,void 0,function(){var d,m;return e(this,function(b){switch(b.label){case 0:return[4,fetch(p)];case 1:return d=b.sent(),d.ok?[4,d.arrayBuffer()]:[3,3];case 2:return m=b.sent(),[2,new u(m)];case 3:throw new Error("Could not load '".concat(p,"'"))}})})},Object.defineProperty(u.prototype,"name",{get:function(){return this.header.name},set:function(p){this.header.name=p},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"duration",{get:function(){var p=this.tracks.map(function(d){return d.duration});return Math.max.apply(Math,p)},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"durationTicks",{get:function(){var p=this.tracks.map(function(d){return d.durationTicks});return Math.max.apply(Math,p)},enumerable:!1,configurable:!0}),u.prototype.addTrack=function(){var p=new o.Track(void 0,this.header);return this.tracks.push(p),p},u.prototype.toArray=function(){return(0,r.encode)(this)},u.prototype.toJSON=function(){return{header:this.header.toJSON(),tracks:this.tracks.map(function(p){return p.toJSON()})}},u.prototype.fromJSON=function(p){var d=this;this.header=new i.Header,this.header.fromJSON(p.header),this.tracks=p.tracks.map(function(m){var b=new o.Track(void 0,d.header);return b.fromJSON(m),b})},u.prototype.clone=function(){var p=new u;return p.fromJSON(this.toJSON()),p},u})();s.Midi=a;var c=Fc();Object.defineProperty(s,"Track",{enumerable:!0,get:function(){return c.Track}});var l=Pr();Object.defineProperty(s,"Header",{enumerable:!0,get:function(){return l.Header}});function h(u){for(var p=[],d=0;d<u.length;d++)for(var m=p.length,b=new Map,g=Array(16).fill(0),f=0,_=u[d];f<_.length;f++){var k=_[f],v=m,w=k.channel;if(w!==void 0){k.type==="programChange"&&(g[w]=k.programNumber);var T=g[w],x="".concat(T," ").concat(w);b.has(x)?v=b.get(x):(v=m+b.size,b.set(x,v))}p[v]||p.push([]),p[v].push(k)}return p}})(yn)),yn}var Hu=mw();const gw=24,yw=96;function bw(s){return s<=7?"piano":s<=15?"bells":s<=23?"organ":s<=31?"guitar":s<=39?"bass":s<=47||s<=55?"strings":s<=59||s<=63?"brass":s<=67||s<=71?"woodwind":s<=79?"flute":s<=87?"lead":s<=95?"pad":s<=103?"synth":s<=111?"sitar":s<=119?"bells":"synth"}function vw(s){return{piano:0,strings:48,bass:33,synth:81,drums:0,organ:19,bells:14,pluck:45,pad:89,lead:80,brass:56,woodwind:71,marimba:12,harp:46,guitar:25,sitar:104,kalimba:108,cello:42,flute:73,choir:52,subbass:38,wobble:86}[s]??0}function _w(s){var c,l,h;const t=new Hu.Midi,e=((c=s.metadata)==null?void 0:c.tempo)||120;t.header.setTempo(e),(l=s.metadata)!=null&&l.timeSignature&&t.header.timeSignatures.push({ticks:0,timeSignature:[s.metadata.timeSignature.numerator,s.metadata.timeSignature.denominator],measures:0});const n=60/e;for(const u of s.tracks)if(u.instrument==="drums"){const p=t.addTrack();p.name=u.name,p.channel=9;for(const d of u.notes){const m=(d.startBeat-1)*n,b=d.duration*n,g=Math.max(0,Math.min(127,d.pitch));p.addNote({midi:g,time:m,duration:b,velocity:d.velocity/127})}}else{const p=t.addTrack();p.name=u.name,p.instrument.number=vw(u.instrument);for(const d of u.notes){const m=(d.startBeat-1)*n,b=d.duration*n,g=Math.max(0,Math.min(127,d.pitch));p.addNote({midi:g,time:m,duration:b,velocity:d.velocity/127})}}const i=t.toArray(),o=new Blob([i],{type:"audio/midi"}),r=URL.createObjectURL(o),a=document.createElement("a");a.href=r,a.download=`${((h=s.metadata)==null?void 0:h.title)||"composition"}.mid`,a.click(),URL.revokeObjectURL(r)}async function xw(s,t,e){var a;const n=await s.arrayBuffer(),i=new Hu.Midi(n),o=((a=i.header.tempos[0])==null?void 0:a.bpm)||120,r=60/o;if(t({type:"set_tempo",bpm:Math.round(o)}),i.header.timeSignatures.length>0){const c=i.header.timeSignatures[0];t({type:"set_time_signature",numerator:c.timeSignature[0],denominator:c.timeSignature[1]})}for(const c of i.tracks){if(c.notes.length===0)continue;const h=c.channel===9?"drums":bw(c.instrument.number),u=c.name||`${h} ${c.channel+1}`;t({type:"create_track",name:u,instrument:h});const p=await new Promise(b=>{const g=f=>{const _=f.tracks.find(k=>k.name===u&&k.notes.length===0);_&&(e.removeStateListener(g),b(_.id))};e.onStateUpdate(g),setTimeout(()=>{e.removeStateListener(g);const f=e.getComposition(),_=f==null?void 0:f.tracks.find(k=>k.name===u);b((_==null?void 0:_.id)||"")},3e3)});if(!p)continue;const d=c.notes.map(b=>({pitch:Math.max(gw,Math.min(yw,b.midi)),startBeat:Math.round((b.time/r+1)*1e4)/1e4,duration:Math.max(.0625,Math.round(b.duration/r*1e4)/1e4),velocity:Math.max(1,Math.min(127,Math.round(b.velocity*127)))})),m=200;for(let b=0;b<d.length;b+=m)t({type:"add_notes",trackId:p,notes:d.slice(b,b+m)})}}const ww=["I","ii","iii","IV","V","vi","vii"],kw=["i","ii","III","iv","v","VI","VII"],Cw=["I","ii","iii","IV","V","vi","vii°"],Ew=["i","ii°","III","iv","v","VI","VII"],Tw=[1,2,4],Sw=[3,4,5];class Mw{constructor(t,e){y(this,"panelEl");y(this,"gridEl");y(this,"beatInput");y(this,"durationSelect");y(this,"octaveSelect");y(this,"disabledOverlay");y(this,"key",{root:"C",mode:"major"});y(this,"selectedTrackId",null);y(this,"playheadBeat",1);y(this,"send");this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Chord Palette',n.addEventListener("click",()=>this.panelEl.classList.toggle("collapsed")),n.appendChild(i),this.panelEl.appendChild(n);const o=document.createElement("div");o.className="editor-panel-body",o.style.position="relative",this.gridEl=document.createElement("div"),this.gridEl.className="chord-grid",o.appendChild(this.gridEl);const r=document.createElement("div");r.className="chord-controls";const a=document.createElement("div");a.className="chord-control-group";const c=document.createElement("label");c.className="metadata-label",c.textContent="At Beat",this.beatInput=document.createElement("input"),this.beatInput.type="number",this.beatInput.className="editor-input",this.beatInput.style.width="60px",this.beatInput.min="1",this.beatInput.step="1",this.beatInput.value="1",a.appendChild(c),a.appendChild(this.beatInput),r.appendChild(a);const l=document.createElement("div");l.className="chord-control-group";const h=document.createElement("label");h.className="metadata-label",h.textContent="Duration",this.durationSelect=document.createElement("select"),this.durationSelect.className="editor-select";for(const d of Tw){const m=document.createElement("option");m.value=String(d),m.textContent=`${d} beat${d>1?"s":""}`,this.durationSelect.appendChild(m)}this.durationSelect.value="4",l.appendChild(h),l.appendChild(this.durationSelect),r.appendChild(l);const u=document.createElement("div");u.className="chord-control-group";const p=document.createElement("label");p.className="metadata-label",p.textContent="Octave",this.octaveSelect=document.createElement("select"),this.octaveSelect.className="editor-select";for(const d of Sw){const m=document.createElement("option");m.value=String(d),m.textContent=String(d),this.octaveSelect.appendChild(m)}this.octaveSelect.value="4",u.appendChild(p),u.appendChild(this.octaveSelect),r.appendChild(u),o.appendChild(r),this.disabledOverlay=document.createElement("div"),this.disabledOverlay.className="chord-disabled-overlay",this.disabledOverlay.textContent="Select a track to insert chords",o.appendChild(this.disabledOverlay),this.panelEl.appendChild(o),t.appendChild(this.panelEl),this.renderGrid(),this.updateDisabledState()}setKey(t){t.root===this.key.root&&t.mode===this.key.mode||(this.key=t,this.renderGrid())}setSelectedTrack(t){this.selectedTrackId=t,this.updateDisabledState()}setPlayheadBeat(t){this.playheadBeat=t,this.beatInput.value=String(Math.max(1,Math.floor(t)))}updateDisabledState(){const t=!this.selectedTrackId;this.disabledOverlay.style.display=t?"flex":"none",this.gridEl.style.pointerEvents=t?"none":"auto",this.gridEl.style.opacity=t?"0.3":"1"}renderGrid(){this.gridEl.innerHTML="";const t=this.key.mode==="major"?ww:kw,e=this.key.mode==="major"?Cw:Ew;for(let n=0;n<7;n++){const i=fs(t[n],this.key),o=document.createElement("button");o.className="chord-btn",o.title=`${i.root} ${i.quality}`;const r=document.createElement("div");r.className="chord-btn-name",r.textContent=i.root,i.quality==="minor"?r.textContent+="m":i.quality==="diminished"&&(r.textContent+="dim");const a=document.createElement("div");a.className="chord-btn-numeral",a.textContent=e[n],o.appendChild(r),o.appendChild(a),o.addEventListener("click",()=>this.insertChord(t[n])),this.gridEl.appendChild(o)}}insertChord(t){if(!this.selectedTrackId)return;const e=parseInt(this.octaveSelect.value,10),n=parseInt(this.durationSelect.value,10),i=parseFloat(this.beatInput.value)||this.playheadBeat,r=Qh(this.key,{voicingType:"close",chord:t,octave:e}).map(a=>({pitch:a,startBeat:i,duration:n,velocity:80}));this.send({type:"add_notes",trackId:this.selectedTrackId,notes:r}),this.beatInput.value=String(i+n)}}const Iw=["rock","jazz","funk","latin","electronic","hip-hop","reggae","bossa-nova","halftime"],Aw=["walking","root-fifth","arpeggio","pedal","octave"],Nw=["arch","ascending","descending","wave","plateau","valley","random"],Pw=["sparse","moderate","dense","very-dense"],Rw=["pad-sustain","drone","shimmer","evolving-chord","granular"],Bw=["bass","subbass"],Dw=["pad","strings","organ","choir"];function Fw(s){return s==="drums"?"drums":Bw.includes(s)?"bass":Dw.includes(s)?"texture":"melodic"}function Ow(s,t,e){const n=s.mode==="major"?["I","IV","V","I"]:["i","iv","v","i"],i=Math.max(1,Math.floor(e/4)),o=[];for(let r=0;r<4;r++){const a=t+r*i;if(a>=t+e)break;const c=fs(n[r],s);o.push({chord:{root:c.root,quality:c.quality},startBeat:a,duration:i})}return o}class Lw{constructor(t){y(this,"el");y(this,"controlsEl");y(this,"send");y(this,"track",null);y(this,"composition",null);y(this,"category","melodic");y(this,"startBeatInput");y(this,"endBeatInput");y(this,"drumGenreSelect");y(this,"drumEnergyInput");y(this,"drumSwingInput");y(this,"bassStyleBtns",[]);y(this,"selectedBassStyle","root-fifth");y(this,"contourBtns",[]);y(this,"selectedContour","arch");y(this,"densityBtns",[]);y(this,"selectedDensity","moderate");y(this,"textureBtns",[]);y(this,"selectedTexture","pad-sustain");this.send=t,this.el=document.createElement("div"),this.el.className="gen-toolbar",this.el.style.display="none",this.controlsEl=document.createElement("div"),this.controlsEl.className="gen-toolbar-controls",this.el.appendChild(this.controlsEl)}getElement(){return this.el}setTrack(t){if(this.track=t,!t){this.el.style.display="none";return}this.category=Fw(t.instrument),this.el.style.display="flex",this.buildControls()}setComposition(t){this.composition=t,this.updateBeatRange()}updateBeatRange(){if(!this.composition||!this.startBeatInput)return;const t=this.getTotalBeats();this.endBeatInput.value=String(t),this.endBeatInput.max=String(t+64)}getTotalBeats(){if(!this.composition)return 64;let t=64;for(const e of this.composition.tracks)for(const n of e.notes)t=Math.max(t,n.startBeat+n.duration);if(this.composition.sections)for(const e of this.composition.sections)t=Math.max(t,e.endBeat);return Math.ceil(t)}buildControls(){this.controlsEl.innerHTML="";const t=document.createElement("span");t.className="gen-toolbar-label";const e={drums:"Drums",bass:"Bass",melodic:"Melody",texture:"Texture"};switch(t.textContent=e[this.category],this.controlsEl.appendChild(t),this.category){case"drums":this.buildDrumControls();break;case"bass":this.buildBassControls();break;case"melodic":this.buildMelodyControls();break;case"texture":this.buildTextureControls();break}const n=document.createElement("div");n.className="gen-toolbar-sep",this.controlsEl.appendChild(n),this.startBeatInput=document.createElement("input"),this.startBeatInput.type="number",this.startBeatInput.className="editor-input gen-beat-input",this.startBeatInput.min="1",this.startBeatInput.value="1",this.startBeatInput.title="Start beat";const i=document.createElement("span");i.textContent="–",i.style.color="rgba(196,164,65,0.4)",this.endBeatInput=document.createElement("input"),this.endBeatInput.type="number",this.endBeatInput.className="editor-input gen-beat-input",this.endBeatInput.min="1",this.endBeatInput.value=String(this.getTotalBeats()),this.endBeatInput.title="End beat",this.controlsEl.appendChild(this.startBeatInput),this.controlsEl.appendChild(i),this.controlsEl.appendChild(this.endBeatInput);const o=document.createElement("button");o.className="editor-btn primary gen-btn",o.textContent="Generate",o.addEventListener("click",()=>this.generate()),this.controlsEl.appendChild(o);const r=document.createElement("button");r.className="editor-btn gen-btn",r.textContent="🎲",r.title="Re-roll (generate with different random seed)",r.addEventListener("click",()=>{const a=parseFloat(this.startBeatInput.value)||1;this.startBeatInput.value=String(a+.001),this.generate(),this.startBeatInput.value=String(a)}),this.controlsEl.appendChild(r)}buildDrumControls(){this.drumGenreSelect=document.createElement("select"),this.drumGenreSelect.className="editor-select";for(const n of Iw){const i=document.createElement("option");i.value=n,i.textContent=n.charAt(0).toUpperCase()+n.slice(1),this.drumGenreSelect.appendChild(i)}this.controlsEl.appendChild(this.drumGenreSelect);const t=this.createSliderGroup("Energy",0,100,50);this.drumEnergyInput=t.input,this.controlsEl.appendChild(t.el);const e=this.createSliderGroup("Swing",0,100,0);this.drumSwingInput=e.input,this.controlsEl.appendChild(e.el)}buildBassControls(){this.bassStyleBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const e of Aw){const n=document.createElement("button");n.className="gen-pill"+(e===this.selectedBassStyle?" active":""),n.textContent=e.replace("-","+"),n.addEventListener("click",()=>{this.selectedBassStyle=e,this.bassStyleBtns.forEach(i=>i.classList.remove("active")),n.classList.add("active")}),this.bassStyleBtns.push(n),t.appendChild(n)}this.controlsEl.appendChild(t)}buildMelodyControls(){this.contourBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const n of Nw){const i=document.createElement("button");i.className="gen-pill"+(n===this.selectedContour?" active":""),i.textContent=n.charAt(0).toUpperCase()+n.slice(1),i.addEventListener("click",()=>{this.selectedContour=n,this.contourBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.contourBtns.push(i),t.appendChild(i)}this.controlsEl.appendChild(t),this.densityBtns=[];const e=document.createElement("div");e.className="gen-pill-group";for(const n of Pw){const i=document.createElement("button");i.className="gen-pill small"+(n===this.selectedDensity?" active":""),i.textContent=n.charAt(0).toUpperCase()+n.slice(1).replace("-"," "),i.addEventListener("click",()=>{this.selectedDensity=n,this.densityBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.densityBtns.push(i),e.appendChild(i)}this.controlsEl.appendChild(e)}buildTextureControls(){this.textureBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const e of Rw){const n=e.replace("-"," ").replace(/\b\w/g,o=>o.toUpperCase()),i=document.createElement("button");i.className="gen-pill"+(e===this.selectedTexture?" active":""),i.textContent=n,i.addEventListener("click",()=>{this.selectedTexture=e,this.textureBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.textureBtns.push(i),t.appendChild(i)}this.controlsEl.appendChild(t)}createSliderGroup(t,e,n,i){const o=document.createElement("div");o.className="gen-slider-group";const r=document.createElement("span");r.className="gen-slider-label",r.textContent=t;const a=document.createElement("input");return a.type="range",a.className="gen-slider",a.min=String(e),a.max=String(n),a.value=String(i),o.appendChild(r),o.appendChild(a),{el:o,input:a}}getKey(){var t,e;return((e=(t=this.composition)==null?void 0:t.metadata)==null?void 0:e.key)??{root:"C",mode:"major"}}getHarmonicRhythm(t,e){var i;const n=(i=this.composition)==null?void 0:i.blueprint;if(n!=null&&n.harmonicRhythm&&n.harmonicRhythm.length>0){const o=t+e;return n.harmonicRhythm.filter(r=>r.startBeat+r.duration>t&&r.startBeat<o)}return Ow(this.getKey(),t,e)}generate(){if(!this.track)return;const t=parseFloat(this.startBeatInput.value)||1,n=(parseFloat(this.endBeatInput.value)||t+32)-t;if(n<=0)return;const i=this.getKey(),o=this.getHarmonicRhythm(t,n);let r;switch(this.category){case"drums":{const c=parseInt(this.drumEnergyInput.value,10)/100,l=parseInt(this.drumSwingInput.value,10);r=su({genre:this.drumGenreSelect.value,startBeat:t,beats:n,energy:c,swing:l,fillFrequency:c>.5?.5:0});break}case"bass":{r=nu(i,o,{style:this.selectedBassStyle,startBeat:t,beats:n,octave:2});break}case"melodic":{const c=o.map(l=>{const h=typeof l.chord=="string"?fs(l.chord,i):l.chord;return{startBeat:l.startBeat,pitches:rn(h.root,h.quality,4)}});r=eu(i,{contour:this.selectedContour,startBeat:t,beats:n,rhythmDensity:this.selectedDensity,octave:4},c);break}case"texture":{r=Jh(i,o,{type:this.selectedTexture,startBeat:t,beats:n,octave:4,density:.5});break}default:return}if(r.length===0)return;const a=200;for(let c=0;c<r.length;c+=a)this.send({type:"add_notes",trackId:this.track.id,notes:r.slice(c,c+a).map(l=>({pitch:l.pitch,startBeat:l.startBeat,duration:l.duration,velocity:l.velocity}))})}}const zw=["Jazz","Electronic","Ambient","Rock","Classical","Hip-Hop","World"],Vw=["Calm","Neutral","Energetic"],zc=[{label:"Short",beats:32},{label:"Medium",beats:64},{label:"Long",beats:128},{label:"Epic",beats:192}],Uw=["pad","strings","organ","choir"],qw=["bass","subbass"];function $w(s,t,e){const n=s.mode==="major"?["I","IV","V","I"]:["i","iv","v","i"],i=Math.max(1,Math.floor(e/4)),o=[];for(let r=0;r<4;r++){const a=t+r*i;if(a>=t+e)break;const c=fs(n[r],s);o.push({chord:{root:c.root,quality:c.quality},startBeat:a,duration:i})}return o}class jw{constructor(t,e,n){y(this,"overlay");y(this,"send");y(this,"state");y(this,"onComplete");y(this,"selectedGenre","Jazz");y(this,"selectedMood","Neutral");y(this,"selectedDuration",64);y(this,"genreBtns",[]);y(this,"moodBtns",[]);y(this,"durationBtns",[]);y(this,"createBtn");y(this,"statusEl");this.send=t,this.state=e,this.onComplete=n,this.overlay=document.createElement("div"),this.overlay.className="qs-overlay",this.overlay.style.display="none",this.overlay.addEventListener("click",c=>{c.target===this.overlay&&this.close()});const i=document.createElement("div");i.className="qs-modal";const o=document.createElement("div");o.className="qs-title",o.textContent="Quick Start",i.appendChild(o);const r=document.createElement("div");r.className="qs-subtitle",r.textContent="Generate a full composition with one click",i.appendChild(r),i.appendChild(this.buildSection("Genre",zw,"genre")),i.appendChild(this.buildSection("Mood",Vw,"mood")),i.appendChild(this.buildSection("Duration",zc.map(c=>`${c.label} (${c.beats})`),"duration")),this.statusEl=document.createElement("div"),this.statusEl.className="qs-status",i.appendChild(this.statusEl),this.createBtn=document.createElement("button"),this.createBtn.className="editor-btn primary qs-create-btn",this.createBtn.textContent="Create",this.createBtn.addEventListener("click",()=>this.create()),i.appendChild(this.createBtn);const a=document.createElement("button");a.className="qs-close",a.textContent="×",a.addEventListener("click",()=>this.close()),i.appendChild(a),this.overlay.appendChild(i)}getElement(){return this.overlay}open(){this.overlay.style.display="flex",this.statusEl.textContent="",this.createBtn.disabled=!1,this.createBtn.textContent="Create"}close(){this.overlay.style.display="none"}buildSection(t,e,n){const i=document.createElement("div");i.className="qs-section";const o=document.createElement("div");o.className="qs-label",o.textContent=t,i.appendChild(o);const r=document.createElement("div");r.className="qs-pill-row";const a=[];for(let c=0;c<e.length;c++){const l=document.createElement("button");l.className="gen-pill large",l.textContent=e[c],(n==="genre"&&e[c]===this.selectedGenre||n==="mood"&&e[c]===this.selectedMood||n==="duration"&&c===1)&&l.classList.add("active"),l.addEventListener("click",()=>{a.forEach(u=>u.classList.remove("active")),l.classList.add("active"),n==="genre"?this.selectedGenre=e[c]:n==="mood"?this.selectedMood=e[c]:n==="duration"&&(this.selectedDuration=zc[c].beats)}),a.push(l),r.appendChild(l)}return n==="genre"?this.genreBtns=a:n==="mood"?this.moodBtns=a:n==="duration"&&(this.durationBtns=a),i.appendChild(r),i}async create(){this.createBtn.disabled=!0,this.createBtn.textContent="Creating...",this.statusEl.textContent="Generating arrangement...";try{const t=this.selectedGenre.toLowerCase(),e=u1(t,this.selectedDuration,this.selectedMood.toLowerCase());this.send({type:"new_composition"}),await this.waitForState(),this.send({type:"set_title",title:`${this.selectedGenre} ${this.selectedMood}`}),this.send({type:"set_tempo",bpm:e.tempo}),this.send({type:"set_key",root:e.key.root,mode:e.key.mode}),this.send({type:"set_theme",themeId:e.theme}),this.send({type:"set_visualization_mode",mode:e.visualizationMode}),this.statusEl.textContent="Adding sections...";for(let i=0;i<e.sections.length;i++){const o=e.sections[i];this.send({type:"add_section",section:{name:`${o.type.charAt(0).toUpperCase()+o.type.slice(1)} ${i+1}`,type:o.type,startBeat:o.startBeat,endBeat:o.endBeat,energyLevel:o.energy}})}const n=$w(e.key,1,this.selectedDuration);for(let i=0;i<e.instruments.length;i++){const o=e.instruments[i];this.statusEl.textContent=`Creating ${o} track (${i+1}/${e.instruments.length})...`;const r=o.charAt(0).toUpperCase()+o.slice(1);this.send({type:"create_track",name:r,instrument:o});const a=await this.waitForTrack(r);if(!a)continue;this.statusEl.textContent=`Generating ${o} notes...`;const c=this.generateNotesForInstrument(o,e.key,n,1,this.selectedDuration),l=200;for(let h=0;h<c.length;h+=l)this.send({type:"add_notes",trackId:a,notes:c.slice(h,h+l).map(u=>({pitch:u.pitch,startBeat:u.startBeat,duration:u.duration,velocity:u.velocity}))})}this.statusEl.textContent="Done!",setTimeout(()=>{this.close(),this.onComplete()},500)}catch(t){this.statusEl.textContent=`Error: ${t instanceof Error?t.message:String(t)}`,this.createBtn.disabled=!1,this.createBtn.textContent="Retry"}}generateNotesForInstrument(t,e,n,i,o){if(t==="drums")return su({genre:{jazz:"jazz",electronic:"electronic",ambient:"bossa-nova",rock:"rock",classical:"bossa-nova","hip-hop":"hip-hop",world:"latin"}[this.selectedGenre.toLowerCase()]??"rock",startBeat:i,beats:o,energy:this.selectedMood==="Energetic"?.8:this.selectedMood==="Calm"?.3:.5,swing:this.selectedGenre.toLowerCase()==="jazz"?40:0,fillFrequency:.3});if(qw.includes(t))return nu(e,n,{style:"root-fifth",startBeat:i,beats:o,octave:2});if(Uw.includes(t))return Jh(e,n,{type:"pad-sustain",startBeat:i,beats:o,octave:4,density:.5});const r=n.map(a=>{const c=typeof a.chord=="string"?fs(a.chord,e):a.chord;return{startBeat:a.startBeat,pitches:rn(c.root,c.quality,4)}});return eu(e,{contour:"arch",startBeat:i,beats:o,rhythmDensity:"moderate",octave:4},r)}waitForState(){return new Promise(t=>{const e=()=>{this.state.removeStateListener(e),t()};this.state.onStateUpdate(e),setTimeout(()=>{this.state.removeStateListener(e),t()},2e3)})}waitForTrack(t){return new Promise(e=>{const n=i=>{const o=i.tracks.find(r=>r.name===t&&r.notes.length===0);o&&(this.state.removeStateListener(n),e(o.id))};this.state.onStateUpdate(n),setTimeout(()=>{this.state.removeStateListener(n);const i=this.state.getComposition(),o=i==null?void 0:i.tracks.find(r=>r.name===t);e((o==null?void 0:o.id)||"")},3e3)})}}class Gw{constructor(t,e,n){y(this,"container");y(this,"state");y(this,"router");y(this,"headerEl");y(this,"leftPanel");y(this,"rightPanelEl");y(this,"rightPanelTabs");y(this,"previewContent");y(this,"songBrowser");y(this,"metadataEditor");y(this,"trackEditor");y(this,"pianoRoll");y(this,"sectionEditor");y(this,"chordHelper");y(this,"generationToolbar");y(this,"quickStart");y(this,"visualEditor",null);y(this,"storyArc");y(this,"statusDot");y(this,"statusLabel");y(this,"tabChangeCallbacks",[]);y(this,"playBtn");y(this,"callbacks",null);y(this,"built",!1);this.container=t,this.state=e,this.router=n}build(){if(this.built)return;this.built=!0,Dx();const t=v=>this.state.send(v);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const n=document.createElement("div");n.className="editor-header-title",n.textContent="Song Editor",this.headerEl.appendChild(n);const i=document.createElement("div");i.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),i.appendChild(this.playBtn);const o=document.createElement("button");o.className="editor-transport-btn",o.title="Stop",o.textContent="■",o.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),i.appendChild(o);const r=document.createElement("button");r.className="editor-btn small",r.title="Save composition",r.textContent="Save",r.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const w=prompt("Save composition as:","");w&&this.callbacks.onSave(w)}),i.appendChild(r);const a=document.createElement("button");a.className="editor-btn small",a.title="Export as MIDI file",a.textContent="Export MIDI",a.addEventListener("click",()=>{const v=this.state.getComposition();v&&v.tracks.length>0&&_w(v)}),i.appendChild(a);const c=document.createElement("button");c.className="editor-btn small",c.title="Import a MIDI file",c.textContent="Import MIDI";const l=document.createElement("input");l.type="file",l.accept=".mid,.midi",l.style.display="none",l.addEventListener("change",async()=>{var w;const v=(w=l.files)==null?void 0:w[0];if(v){c.textContent="Importing...",c.style.opacity="0.5";try{await xw(v,t,this.state)}finally{c.textContent="Import MIDI",c.style.opacity="1",l.value=""}}}),c.addEventListener("click",()=>l.click()),i.appendChild(c),i.appendChild(l),this.headerEl.appendChild(i);const h=document.createElement("div");h.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",h.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",h.appendChild(this.statusLabel),this.headerEl.appendChild(h),this.container.appendChild(this.headerEl);const u=document.createElement("div");u.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left",this.quickStart=new jw(t,this.state,()=>{this.songBrowser.collapse()}),this.container.appendChild(this.quickStart.getElement());const p=document.createElement("div");this.songBrowser=new Fx(p,{onLoad:v=>{this.state.send({type:"load_composition",name:v}),this.songBrowser.collapse()},onDelete:v=>{this.state.send({type:"delete_composition",name:v}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()},onQuickStart:()=>{this.quickStart.open()}}),this.leftPanel.appendChild(p);const d=document.createElement("div");this.metadataEditor=new Lx(d,t),this.leftPanel.appendChild(d);const m=document.createElement("div");this.trackEditor=new zx(m,t),this.leftPanel.appendChild(m);const b=document.createElement("div");this.sectionEditor=new Wx(b,t),this.leftPanel.appendChild(b);const g=document.createElement("div");this.storyArc=new ew(g),this.storyArc.onChange(v=>{const w=this.state.getComposition();if(w!=null&&w.sections)for(const T of w.sections)t({type:"remove_section",sectionId:T.id});for(const T of v){const{id:x,...C}=T;t({type:"add_section",section:C})}}),this.leftPanel.appendChild(g);const f=document.createElement("div");this.chordHelper=new Mw(f,t),this.leftPanel.appendChild(f),u.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new nw(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const _=document.createElement("div");this.generationToolbar=new Lw(t),_.appendChild(this.generationToolbar.getElement()),this.pianoRoll=new Nr(_,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",_),this.rightPanelTabs.onTabChange(v=>{for(const w of this.tabChangeCallbacks)w(v)}),u.appendChild(this.rightPanelEl),this.container.appendChild(u),this.trackEditor.onTrackSelect(v=>{if(!v){this.pianoRoll.setTrack(null),this.generationToolbar.setTrack(null),this.chordHelper.setSelectedTrack(null);return}const w=this.state.getComposition();if(w){const T=w.tracks.find(x=>x.id===v);T&&(this.pianoRoll.setTrack(T),this.generationToolbar.setTrack(T),this.chordHelper.setSelectedTrack(v),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(v=>{this.callbacks&&this.callbacks.onSoloChange(v)}),this.pianoRoll.onLoopChange((v,w)=>{this.callbacks&&this.callbacks.onLoopChange(v,w)}),this.state.onStateUpdate(v=>this.onCompositionUpdate(v)),this.state.onCompositionList(v=>this.songBrowser.updateList(v)),this.state.onConnectionChange(v=>this.setConnected(v)),this.setConnected(this.state.isConnected());const k=this.state.getComposition();k&&this.onCompositionUpdate(k),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){var n;this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.sectionEditor.updateSections(t.sections??[]),this.storyArc.setFromSections(t.sections??[]),this.pianoRoll.setSections(t.sections??[]),this.pianoRoll.setComposition(t),this.generationToolbar.setComposition(t),(n=t.metadata)!=null&&n.key&&this.chordHelper.setKey(t.metadata.key);const e=this.trackEditor.getSelectedTrackId();if(e){const i=t.tracks.find(o=>o.id===e);i?(this.pianoRoll.updateTrack(i),this.generationToolbar.setTrack(i)):(this.pianoRoll.setTrack(null),this.generationToolbar.setTrack(null))}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e,n;(e=this.pianoRoll)==null||e.setPlayheadBeat(t),(n=this.chordHelper)==null||n.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallbacks.push(t)}onSidechainChange(t){var e;(e=this.trackEditor)==null||e.onSidechainChange(t)}setVisualDeps(t){if(this.visualEditor||!this.leftPanel)return;const e=document.createElement("div"),n=i=>this.state.send(i);this.visualEditor=new Yx(e,n,t),this.leftPanel.appendChild(e)}updateTheme(t){var e;(e=this.visualEditor)==null||e.updateTheme(t)}updateMode(t){var e;(e=this.visualEditor)==null||e.updateMode(t)}}function Ww(s){const{canvas:t,renderer:e,state:n,mapper:i,player:o,agentLayer:r,sanskritLayer:a,mixerPanel:c,noteEmitter:l,nowPlaying:h,controls:u,router:p,playback:d}=s,m=document.getElementById("viewer-page"),b=document.getElementById("editor-page"),g=document.getElementById("playground-page"),f=document.getElementById("gallery-page");function _(T){i.updateFromComposition(T),T.sections&&i.updateSections(T.sections);try{o.scheduleComposition(T)}catch{}r.updateComposition(T),a.updateComposition(T),c.updateComposition(T),l.updateTracks(T.tracks),h.setComposition(T),a.setTheme(i.getCurrentThemeId()),s.renderIdleFrame()}function k(T){if(m.style.display="none",b.style.display="none",g.style.display="none",f.style.display="none",T==="gallery"){s.galleryPage?(s.galleryPage.refresh(),f.style.display=""):Yn(async()=>{const{GalleryPage:x}=await import("./gallery-page-DU5-20dh.js");return{GalleryPage:x}},[]).then(({GalleryPage:x})=>{s.galleryPage=new x(f,p),s.galleryPage.build(),s.galleryPage.onLoad(_),s.galleryPage.refresh(),f.style.display=""});return}if(T==="playground"){s.playgroundPage?(s.playgroundPage.setCanvas(t).appendChild(t),g.style.display="",e.resize()):Yn(async()=>{const{PlaygroundPage:x}=await import("./playground-page-CLWo6Ume.js");return{PlaygroundPage:x}},[]).then(({PlaygroundPage:x})=>{s.playgroundPage=new x(g,p),s.playgroundPage.build(),s.playgroundPage.setCallbacks({onPlayPause(){var S;d.playing?(o.pause(),d.playing=!1,s.stopRenderLoop()):(o.play(),d.playing=!0,s.startRenderLoop()),u.updatePlayButton(d.playing),(S=s.playgroundPage)==null||S.updatePlayState(d.playing)},onStop(){var S;o.stop(),d.playing=!1,s.stopRenderLoop(),u.updatePlayButton(!1),s.resetVisuals(),s.renderIdleFrame(),(S=s.playgroundPage)==null||S.updatePlayState(!1)},isPlaying(){return d.playing},onLoopChange(S,M){o.setLoop(S,M)},onStepToggle(){},onClear(){}}),s.playgroundPage.setCanvas(t).appendChild(t),g.style.display="",e.resize();const E=n.getComposition();E&&s.playgroundPage.updateComposition(E)});return}T==="editor"?(s.editorPage||(s.editorPage=new Gw(b,n,p),s.editorPage.build(),s.editorPage.setCallbacks({onPlayPause(){d.playing?(o.pause(),d.playing=!1,s.stopRenderLoop()):(o.play(),d.playing=!0,s.startRenderLoop()),u.updatePlayButton(d.playing),h.setPlaying(d.playing)},onStop(){o.stop(),d.playing=!1,s.stopRenderLoop(),u.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),s.resetVisuals(),s.renderIdleFrame()},onSave(C){n.send({type:"save_composition",name:C})},isPlaying(){return d.playing},onSoloChange(C){d.currentSoloIds=C;const E=n.getComposition();if(E){const S=E.tracks.map(I=>I.id),M=new Set(E.tracks.filter(I=>I.muted).map(I=>I.id));o.setSoloTracks(C,S,M)}},onLoopChange(C,E){o.setLoop(C,E)}}),s.editorPage.onTabChange(C=>{C==="preview"&&requestAnimationFrame(()=>e.resize())}),s.editorPage.onSidechainChange((C,E)=>{o.setSidechainSource(C,E)})),s.editorPage.setVisualDeps({mapper:i,particleSystem:s.particleSystem,onRenderIdle:()=>{d.playing||s.renderIdleFrame()},onReverbPreset:C=>{o.setReverbPreset(C)},getReverbPreset:()=>o.getReverbPreset()}),b.style.display="flex",s.editorPage.getRightPanel().appendChild(t),e.resize()):(m.style.display="",m.insertBefore(t,m.firstChild),e.resize())}p.onChange(T=>k(T));const v=p.getQueryParams().composition;if(v)try{const T=xx(v);n.onConnectionChange(x=>{if(x&&v){const C=`shared-${Date.now()}`;n.send({type:"save_composition",name:C}),setTimeout(()=>_(T),100)}})}catch(T){console.warn("[route-wiring] Failed to load shared composition:",T)}const w=p.getRoute();(w==="editor"||w==="playground"||w==="gallery")&&k(w)}const Vc={bass:0,mid:0,high:0,rms:0,peak:0,isBeat:!1,beatStrength:0,spectralCentroid:0,bands:[0,0,0,0,0,0,0,0],bandOnsets:[!1,!1,!1,!1,!1,!1,!1,!1],spectralFlatness:0,spectralRolloff:0,spectralFlux:0};function Hw(){const s=document.getElementById("fractal-canvas"),t=new i1(s),e=new ky,n=new Sy,i=new Ay,o=new wy,r=new Ny,a=new By,c=new Fy,l=new Gy(document.getElementById("now-playing")),h=new eb,u=new nb,p=new sb,d=new rb;d.setCanvas(s);const m=new ab,b=new hb,g=new lb;g.setCanvas(s);const f=new Na,_=new Uy(t.getGL()),k=new jy;try{_.init()}catch(A){console.warn("[main] Particle system init failed (will continue without particles):",A)}const v={playing:!1,currentSoloIds:new Set,currentAnalysis:{...Vc},currentDt:.016,currentTime:0};let w=0,T=null;t.setBeforePostProcess(()=>{const A=k.drainSpawns();A.length>0&&_.spawn(A),_.simulate(v.currentDt,v.currentTime,v.currentAnalysis.bass,v.currentAnalysis.rms,v.currentAnalysis.mid,v.currentAnalysis.bands),_.render(t.getPostFBO(),s.width,s.height,v.currentTime,[1,1,1])});function x(A,P){var V;b.beginFrame(),v.currentDt=A,v.currentTime+=A;const R=P?i.analyze():Vc;v.currentAnalysis=R,o.applyAudioAnalysis(R),r.applyAudioAnalysis(R);const D=r.tick();o.applyAgentInfluence(D);const N=o.tick(A);if(a.tick(N.colorShift),t.updateUniforms(N),t.updatePostParams(o.getPostParams()),t.render(),b.endFrame(),v.playing){const z=n.getCurrentBeat();l.updateProgress(z),(V=I.editorPage)==null||V.updatePlayhead(z)}}function C(){x(.016,!1)}function E(){if(T!==null)return;w=0;const A=P=>{if(!v.playing){T=null,w=0;return}const R=w===0?.016:Math.min((P-w)/1e3,.1);w=P,x(R,!0),T=requestAnimationFrame(A)};T=requestAnimationFrame(A)}function S(){T!==null&&(cancelAnimationFrame(T),T=null),w=0}function M(){var A;o.resetPlaybackState(),o.updateBeat(1),r.deactivateAll(),a.updateBeat(1),(A=I.editorPage)==null||A.updatePlayhead(1)}const I={canvas:s,renderer:t,state:e,player:n,analyzer:i,mapper:o,agentLayer:r,sanskritLayer:a,mixerPanel:c,nowPlaying:l,visualPanel:h,moodConductor:u,wordRain:p,theremin:d,remixModal:m,momentCapture:g,particleSystem:_,noteEmitter:k,perfMonitor:b,router:f,playback:v,editorPage:null,playgroundPage:null,galleryPage:null,controls:null,renderIdleFrame:C,startRenderLoop:E,stopRenderLoop:S,resetVisuals:M};u.setCallbacks({onTempoChange(A){Ct().bpm.rampTo(A,.5)},onParticleIntensity(A){_.setIntensity(A)},onReactivity(A){o.setAudioReactivityScale(A)},onPostOverrides(A){for(const[P,R]of Object.entries(A))o.setPostProcessOverride(P,R);v.playing||C()}}),Sx(I),Rx(I),Bx(I),Ww(I),C()}Hw();export{vl as E,Gh as F,po as O,lt as T,vt as _,Ey as a,_r as b,bl as c,C2 as d,E2 as e,k2 as f,It as g,at as i,Cg as s};
