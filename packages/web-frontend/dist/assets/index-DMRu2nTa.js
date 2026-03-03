var od=Object.defineProperty;var rd=(s,t,e)=>t in s?od(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var y=(s,t,e)=>rd(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();const Zc="15.1.22",Ha=(s,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:s}),Xa=(s,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:s}),fr=(s,t)=>({startTime:t,type:"setValue",value:s}),Kc=(s,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:s}),Qc=(s,t,{startTime:e,target:n,timeConstant:i})=>n+(t-n)*Math.exp((e-s)/i),Qn=s=>s.type==="exponentialRampToValue",zi=s=>s.type==="linearRampToValue",en=s=>Qn(s)||zi(s),Vr=s=>s.type==="setValue",Le=s=>s.type==="setValueCurve",Vi=(s,t,e,n)=>{const i=s[t];return i===void 0?n:en(i)||Vr(i)?i.value:Le(i)?i.values[i.values.length-1]:Qc(e,Vi(s,t-1,i.startTime,n),i)},Ya=(s,t,e,n,i)=>e===void 0?[n.insertTime,i]:en(e)?[e.endTime,e.value]:Vr(e)?[e.startTime,e.value]:Le(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,Vi(s,t-1,e.startTime,i)],mr=s=>s.type==="cancelAndHold",gr=s=>s.type==="cancelScheduledValues",Qe=s=>mr(s)||gr(s)?s.cancelTime:Qn(s)||zi(s)?s.endTime:s.startTime,Za=(s,t,e,{endTime:n,value:i})=>e===i?i:0<e&&0<i||e<0&&i<0?e*(i/e)**((s-t)/(n-t)):0,Ka=(s,t,e,{endTime:n,value:i})=>e+(s-t)/(n-t)*(i-e),ad=(s,t)=>{const e=Math.floor(t),n=Math.ceil(t);return e===n?s[e]:(1-(t-e))*s[e]+(1-(n-t))*s[n]},ld=(s,{duration:t,startTime:e,values:n})=>{const i=(s-e)/t*(n.length-1);return ad(n,i)},_i=s=>s.type==="setTarget";class cd{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=Qe(t);if(mr(t)||gr(t)){const n=this._automationEvents.findIndex(o=>gr(t)&&Le(o)?o.startTime+o.duration>=e:Qe(o)>=e),i=this._automationEvents[n];if(n!==-1&&(this._automationEvents=this._automationEvents.slice(0,n)),mr(t)){const o=this._automationEvents[this._automationEvents.length-1];if(i!==void 0&&en(i)){if(o!==void 0&&_i(o))throw new Error("The internal list is malformed.");const r=o===void 0?i.insertTime:Le(o)?o.startTime+o.duration:Qe(o),a=o===void 0?this._defaultValue:Le(o)?o.values[o.values.length-1]:o.value,c=Qn(i)?Za(e,r,a,i):Ka(e,r,a,i),l=Qn(i)?Ha(c,e,this._currenTime):Xa(c,e,this._currenTime);this._automationEvents.push(l)}if(o!==void 0&&_i(o)&&this._automationEvents.push(fr(this.getValue(e),e)),o!==void 0&&Le(o)&&o.startTime+o.duration>e){const r=e-o.startTime,a=(o.values.length-1)/o.duration,c=Math.max(2,1+Math.ceil(r*a)),l=r/(c-1)*a,h=o.values.slice(0,c);if(l<1)for(let u=1;u<c;u+=1){const p=l*u%1;h[u]=o.values[u-1]*(1-p)+o.values[u]*p}this._automationEvents[this._automationEvents.length-1]=Kc(h,o.startTime,r)}}}else{const n=this._automationEvents.findIndex(r=>Qe(r)>e),i=n===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[n-1];if(i!==void 0&&Le(i)&&Qe(i)+i.duration>e)return!1;const o=Qn(t)?Ha(t.value,t.endTime,this._currenTime):zi(t)?Xa(t.value,e,this._currenTime):t;if(n===-1)this._automationEvents.push(o);else{if(Le(t)&&e+t.duration>Qe(this._automationEvents[n]))return!1;this._automationEvents.splice(n,0,o)}}return!0}flush(t){const e=this._automationEvents.findIndex(n=>Qe(n)>t);if(e>1){const n=this._automationEvents.slice(e-1),i=n[0];_i(i)&&n.unshift(fr(Vi(this._automationEvents,e-2,i.startTime,this._defaultValue),i.startTime)),this._automationEvents=n}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(r=>Qe(r)>t),n=this._automationEvents[e],i=(e===-1?this._automationEvents.length:e)-1,o=this._automationEvents[i];if(o!==void 0&&_i(o)&&(n===void 0||!en(n)||n.insertTime>t))return Qc(t,Vi(this._automationEvents,i-1,o.startTime,this._defaultValue),o);if(o!==void 0&&Vr(o)&&(n===void 0||!en(n)))return o.value;if(o!==void 0&&Le(o)&&(n===void 0||!en(n)||o.startTime+o.duration>t))return t<o.startTime+o.duration?ld(t,o):o.values[o.values.length-1];if(o!==void 0&&en(o)&&(n===void 0||!en(n)))return o.value;if(n!==void 0&&Qn(n)){const[r,a]=Ya(this._automationEvents,i,o,n,this._defaultValue);return Za(t,r,a,n)}if(n!==void 0&&zi(n)){const[r,a]=Ya(this._automationEvents,i,o,n,this._defaultValue);return Ka(t,r,a,n)}return this._defaultValue}}const hd=s=>({cancelTime:s,type:"cancelAndHold"}),ud=s=>({cancelTime:s,type:"cancelScheduledValues"}),dd=(s,t)=>({endTime:t,type:"exponentialRampToValue",value:s}),pd=(s,t)=>({endTime:t,type:"linearRampToValue",value:s}),fd=(s,t,e)=>({startTime:t,target:s,timeConstant:e,type:"setTarget"}),md=()=>new DOMException("","AbortError"),gd=s=>(t,e,[n,i,o],r)=>{s(t[i],[e,n,o],a=>a[0]===e&&a[1]===n,r)},yd=s=>(t,e,n)=>{const i=[];for(let o=0;o<n.numberOfInputs;o+=1)i.push(new Set);s.set(t,{activeInputs:i,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},bd=s=>(t,e)=>{s.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},ss=new WeakSet,Jc=new WeakMap,Ur=new WeakMap,th=new WeakMap,qr=new WeakMap,oo=new WeakMap,eh=new WeakMap,yr=new WeakMap,br=new WeakMap,vr=new WeakMap,nh={construct(){return nh}},vd=s=>{try{const t=new Proxy(s,nh);new t}catch{return!1}return!0},Qa=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,Ja=(s,t)=>{const e=[];let n=s.replace(/^[\s]+/,""),i=n.match(Qa);for(;i!==null;){const o=i[1].slice(1,-1),r=i[0].replace(/([\s]+)?;?$/,"").replace(o,new URL(o,t).toString());e.push(r),n=n.slice(i[0].length).replace(/^[\s]+/,""),i=n.match(Qa)}return[e.join(";"),n]},tl=s=>{if(s!==void 0&&!Array.isArray(s))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},el=s=>{if(!vd(s))throw new TypeError("The given value for processorCtor should be a constructor.");if(s.prototype===null||typeof s.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},xd=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>{let d=0;return(g,b,m={credentials:"omit"})=>{const f=h.get(g);if(f!==void 0&&f.has(b))return Promise.resolve();const _=l.get(g);if(_!==void 0){const x=_.get(b);if(x!==void 0)return x}const v=o(g),w=v.audioWorklet===void 0?i(b).then(([x,T])=>{const[C,E]=Ja(x,T),k=`${C};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${E}
})})(window,'_AWGS')`;return e(k)}).then(()=>{const x=p._AWGS.pop();if(x===void 0)throw new SyntaxError;n(v.currentTime,v.sampleRate,()=>x(class{},void 0,(T,C)=>{if(T.trim()==="")throw t();const E=br.get(v);if(E!==void 0){if(E.has(T))throw t();el(C),tl(C.parameterDescriptors),E.set(T,C)}else el(C),tl(C.parameterDescriptors),br.set(v,new Map([[T,C]]))},v.sampleRate,void 0,void 0))}):Promise.all([i(b),Promise.resolve(s(u,u))]).then(([[x,T],C])=>{const E=d+1;d=E;const[k,M]=Ja(x,T),N=`${k};((AudioWorkletProcessor,registerProcessor)=>{${M}
})(${C?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${C?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${C?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${E}',class extends AudioWorkletProcessor{process(){return !1}})`,R=new Blob([N],{type:"application/javascript; charset=utf-8"}),A=URL.createObjectURL(R);return v.audioWorklet.addModule(A,m).then(()=>{if(a(v))return v;const B=r(v);return B.audioWorklet.addModule(A,m).then(()=>B)}).then(B=>{if(c===null)throw new SyntaxError;try{new c(B,`__sac${E}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(A))});return _===void 0?l.set(g,new Map([[b,w]])):_.set(b,w),w.then(()=>{const x=h.get(g);x===void 0?h.set(g,new Set([b])):x.add(b)}).finally(()=>{const x=l.get(g);x!==void 0&&x.delete(b)}),w}},me=(s,t)=>{const e=s.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},ro=(s,t)=>{const e=Array.from(s).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[n]=e;return s.delete(n),n},sh=(s,t,e,n)=>{const i=me(s,t),o=ro(i,r=>r[0]===e&&r[1]===n);return i.size===0&&s.delete(t),o},Js=s=>me(eh,s),is=s=>{if(ss.has(s))throw new Error("The AudioNode is already stored.");ss.add(s),Js(s).forEach(t=>t(!0))},ih=s=>"port"in s,ti=s=>{if(!ss.has(s))throw new Error("The AudioNode is not stored.");ss.delete(s),Js(s).forEach(t=>t(!1))},xr=(s,t)=>{!ih(s)&&t.every(e=>e.size===0)&&ti(s)},_d=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>{const d=new WeakMap;return(g,b,m,f,_)=>{const{activeInputs:v,passiveInputs:w}=o(b),{outputs:x}=o(g),T=a(g),C=E=>{const k=c(b),M=c(g);if(E){const S=sh(w,g,m,f);s(v,g,S,!1),!_&&!u(g)&&e(M,k,m,f),p(b)&&is(b)}else{const S=n(v,g,m,f);t(w,f,S,!1),!_&&!u(g)&&i(M,k,m,f);const I=r(b);if(I===0)h(b)&&xr(b,v);else{const P=d.get(b);P!==void 0&&clearTimeout(P),d.set(b,setTimeout(()=>{h(b)&&xr(b,v)},I*1e3))}}};return l(x,[b,m,f],E=>E[0]===b&&E[1]===m&&E[2]===f,!0)?(T.add(C),h(g)?s(v,g,[m,f,C],!0):t(w,f,[g,m,C],!0),!0):!1}},wd=s=>(t,e,[n,i,o],r)=>{const a=t.get(n);a===void 0?t.set(n,new Set([[i,e,o]])):s(a,[i,e,o],c=>c[0]===i&&c[1]===e,r)},kd=s=>(t,e)=>{const n=s(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(n).connect(t.destination);const i=()=>{e.removeEventListener("ended",i),e.disconnect(n),n.disconnect()};e.addEventListener("ended",i)},Cd=s=>(t,e)=>{s(t).add(e)},Ed={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},Td=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...Ed,...c},u=n(l,h),p=o(l)?t():null;super(a,!1,u,p),this._nativeAnalyserNode=u}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Ut=(s,t)=>s.context===t,Sd=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Ut(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},Ui=s=>{try{s.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},Pe=()=>new DOMException("","IndexSizeError"),jr=s=>{s.getChannelData=(t=>e=>{try{return t.call(s,e)}catch(n){throw n.code===12?Pe():n}})(s.getChannelData)},Md={numberOfChannels:1},Id=(s,t,e,n,i,o,r,a)=>{let c=null;return class oh{constructor(h){if(i===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:u,numberOfChannels:p,sampleRate:d}={...Md,...h};c===null&&(c=new i(1,1,44100));const g=n!==null&&t(o,o)?new n({length:u,numberOfChannels:p,sampleRate:d}):c.createBuffer(p,u,d);if(g.numberOfChannels===0)throw e();return typeof g.copyFromChannel!="function"?(r(g),jr(g)):t(Ui,()=>Ui(g))||a(g),s.add(g),g}static[Symbol.hasInstance](h){return h!==null&&typeof h=="object"&&Object.getPrototypeOf(h)===oh.prototype||s.has(h)}}},Wt=-34028234663852886e22,qt=-Wt,qe=s=>ss.has(s),Ad={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},Nd=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...Ad,...h},d=i(u,p),g=r(u),b=g?t():null;super(l,!1,d,b),this._audioBufferSourceNodeRenderer=b,this._isBufferNullified=!1,this._isBufferSet=p.buffer!==null,this._nativeAudioBufferSourceNode=d,this._onended=null,this._playbackRate=e(this,g,d.playbackRate,qt,Wt)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw n();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const h=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=h;const u=this._nativeAudioBufferSourceNode.onended;this._onended=u!==null&&u===h?l:u}get playbackRate(){return this._playbackRate}start(l=0,h=0,u){if(this._nativeAudioBufferSourceNode.start(l,h,u),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=u===void 0?[l,h]:[l,h,u]),this.context.state!=="closed"){is(this);const p=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",p),qe(this)&&ti(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",p)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},Pd=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const p=Ut(u,h);if(!p){const d={buffer:u.buffer,channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,loop:u.loop,loopEnd:u.loopEnd,loopStart:u.loopStart,playbackRate:u.playbackRate.value};u=t(h,d),r!==null&&u.start(...r),a!==null&&u.stop(a)}return o.set(h,u),p?await s(h,l.playbackRate,u.playbackRate):await n(h,l.playbackRate,u.playbackRate),await i(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=o.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},Rd=s=>"playbackRate"in s,Bd=s=>"frequency"in s&&"gain"in s,Od=s=>"offset"in s,Dd=s=>!("frequency"in s)&&"gain"in s,Fd=s=>"detune"in s&&"frequency"in s&&!("gain"in s),Ld=s=>"pan"in s,jt=s=>me(Jc,s),ei=s=>me(th,s),_r=(s,t)=>{const{activeInputs:e}=jt(s);e.forEach(i=>i.forEach(([o])=>{t.includes(s)||_r(o,[...t,s])}));const n=Rd(s)?[s.playbackRate]:ih(s)?Array.from(s.parameters.values()):Bd(s)?[s.Q,s.detune,s.frequency,s.gain]:Od(s)?[s.offset]:Dd(s)?[s.gain]:Fd(s)?[s.detune,s.frequency]:Ld(s)?[s.pan]:[];for(const i of n){const o=ei(i);o!==void 0&&o.activeInputs.forEach(([r])=>_r(r,t))}qe(s)&&ti(s)},rh=s=>{_r(s.destination,[])},zd=s=>s===void 0||typeof s=="number"||typeof s=="string"&&(s==="balanced"||s==="interactive"||s==="playback"),Vd=(s,t,e,n,i,o,r,a,c)=>class extends s{constructor(h={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let u;try{u=new c(h)}catch(g){throw g.code===12&&g.message==="sampleRate is not in range"?e():g}if(u===null)throw n();if(!zd(h.latencyHint))throw new TypeError(`The provided value '${h.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(h.sampleRate!==void 0&&u.sampleRate!==h.sampleRate)throw e();super(u,2);const{latencyHint:p}=h,{sampleRate:d}=u;if(this._baseLatency=typeof u.baseLatency=="number"?u.baseLatency:p==="balanced"?512/d:p==="interactive"||p===void 0?256/d:p==="playback"?1024/d:Math.max(2,Math.min(128,Math.round(p*d/128)))*128/d,this._nativeAudioContext=u,c.name==="webkitAudioContext"?(this._nativeGainNode=u.createGain(),this._nativeOscillatorNode=u.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(u.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,u.state==="running"){this._state="suspended";const g=()=>{this._state==="suspended"&&(this._state=null),u.removeEventListener("statechange",g)};u.addEventListener("statechange",g)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),rh(this)}))}createMediaElementSource(h){return new i(this,{mediaElement:h})}createMediaStreamDestination(){return new o(this)}createMediaStreamSource(h){return new r(this,{mediaStream:h})}createMediaStreamTrackSource(h){return new a(this,{mediaStreamTrack:h})}resume(){return this._state==="suspended"?new Promise((h,u)=>{const p=()=>{this._nativeAudioContext.removeEventListener("statechange",p),this._nativeAudioContext.state==="running"?h():this.resume().then(h,u)};this._nativeAudioContext.addEventListener("statechange",p)}):this._nativeAudioContext.resume().catch(h=>{throw h===void 0||h.code===15?t():h})}suspend(){return this._nativeAudioContext.suspend().catch(h=>{throw h===void 0?t():h})}},Ud=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p=r(u),d=i(u,h,p),g=p?t(a):null;super(l,!1,d,g),this._isNodeOfNativeOfflineAudioContext=p,this._nativeAudioDestinationNode=d}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},qd=s=>{const t=new WeakMap,e=async(n,i)=>{const o=i.destination;return t.set(i,o),await s(n,i,o),o};return{render(n,i){const o=t.get(i);return o!==void 0?Promise.resolve(o):e(n,i)}}},jd=(s,t,e,n,i,o,r,a)=>(c,l)=>{const h=l.listener,u=()=>{const x=new Float32Array(1),T=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),C=r(l);let E=!1,k=[0,0,-1,0,1,0],M=[0,0,0];const S=()=>{if(E)return;E=!0;const R=n(l,256,9,0);R.onaudioprocess=({inputBuffer:A})=>{const B=[o(A,x,0),o(A,x,1),o(A,x,2),o(A,x,3),o(A,x,4),o(A,x,5)];B.some((D,U)=>D!==k[U])&&(h.setOrientation(...B),k=B);const V=[o(A,x,6),o(A,x,7),o(A,x,8)];V.some((D,U)=>D!==M[U])&&(h.setPosition(...V),M=V)},T.connect(R)},I=R=>A=>{A!==k[R]&&(k[R]=A,h.setOrientation(...k))},P=R=>A=>{A!==M[R]&&(M[R]=A,h.setPosition(...M))},N=(R,A,B)=>{const V=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:A});V.connect(T,0,R),V.start(),Object.defineProperty(V.offset,"defaultValue",{get(){return A}});const D=s({context:c},C,V.offset,qt,Wt);return a(D,"value",U=>()=>U.call(D),U=>q=>{try{U.call(D,q)}catch(O){if(O.code!==9)throw O}S(),C&&B(q)}),D.cancelAndHoldAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.cancelAndHoldAtTime),D.cancelScheduledValues=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.cancelScheduledValues),D.exponentialRampToValueAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.exponentialRampToValueAtTime),D.linearRampToValueAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.linearRampToValueAtTime),D.setTargetAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.setTargetAtTime),D.setValueAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.setValueAtTime),D.setValueCurveAtTime=(U=>C?()=>{throw i()}:(...q)=>{const O=U.apply(D,q);return S(),O})(D.setValueCurveAtTime),D};return{forwardX:N(0,0,I(0)),forwardY:N(1,0,I(1)),forwardZ:N(2,-1,I(2)),positionX:N(6,0,P(0)),positionY:N(7,0,P(1)),positionZ:N(8,0,P(2)),upX:N(3,0,I(3)),upY:N(4,1,I(4)),upZ:N(5,0,I(5))}},{forwardX:p,forwardY:d,forwardZ:g,positionX:b,positionY:m,positionZ:f,upX:_,upY:v,upZ:w}=h.forwardX===void 0?u():h;return{get forwardX(){return p},get forwardY(){return d},get forwardZ(){return g},get positionX(){return b},get positionY(){return m},get positionZ(){return f},get upX(){return _},get upY(){return v},get upZ(){return w}}},qi=s=>"context"in s,ni=s=>qi(s[0]),Ln=(s,t,e,n)=>{for(const i of s)if(e(i)){if(n)return!1;throw Error("The set contains at least one similar element.")}return s.add(t),!0},nl=(s,t,[e,n],i)=>{Ln(s,[t,e,n],o=>o[0]===t&&o[1]===e,i)},sl=(s,[t,e,n],i)=>{const o=s.get(t);o===void 0?s.set(t,new Set([[e,n]])):Ln(o,[e,n],r=>r[0]===e,i)},us=s=>"inputs"in s,ji=(s,t,e,n)=>{if(us(t)){const i=t.inputs[n];return s.connect(i,e,0),[i,e,0]}return s.connect(t,e,n),[t,e,n]},ah=(s,t,e)=>{for(const n of s)if(n[0]===t&&n[1]===e)return s.delete(n),n;return null},$d=(s,t,e)=>ro(s,n=>n[0]===t&&n[1]===e),lh=(s,t)=>{if(!Js(s).delete(t))throw new Error("Missing the expected event listener.")},ch=(s,t,e)=>{const n=me(s,t),i=ro(n,o=>o[0]===e);return n.size===0&&s.delete(t),i},$i=(s,t,e,n)=>{us(t)?s.disconnect(t.inputs[n],e,0):s.disconnect(t,e,n)},dt=s=>me(Ur,s),Vs=s=>me(qr,s),Nn=s=>yr.has(s),Oi=s=>!ss.has(s),il=(s,t)=>new Promise(e=>{if(t!==null)e(!0);else{const n=s.createScriptProcessor(256,1,1),i=s.createGain(),o=s.createBuffer(1,2,44100),r=o.getChannelData(0);r[0]=1,r[1]=1;const a=s.createBufferSource();a.buffer=o,a.loop=!0,a.connect(n).connect(s.destination),a.connect(i),a.disconnect(i),n.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,h=>h===1)?e(!0):e(!1),a.stop(),n.onaudioprocess=null,a.disconnect(n),n.disconnect(s.destination)},a.start()}}),Lo=(s,t)=>{const e=new Map;for(const n of s)for(const i of n){const o=e.get(i);e.set(i,o===void 0?1:o+1)}e.forEach((n,i)=>t(i,n))},Gi=s=>"context"in s,Gd=s=>{const t=new Map;s.connect=(e=>(n,i=0,o=0)=>{const r=Gi(n)?e(n,i,o):e(n,i),a=t.get(n);return a===void 0?t.set(n,[{input:o,output:i}]):a.every(c=>c.input!==o||c.output!==i)&&a.push({input:o,output:i}),r})(s.connect.bind(s)),s.disconnect=(e=>(n,i,o)=>{if(e.apply(s),n===void 0)t.clear();else if(typeof n=="number")for(const[r,a]of t){const c=a.filter(l=>l.output!==n);c.length===0?t.delete(r):t.set(r,c)}else if(t.has(n))if(i===void 0)t.delete(n);else{const r=t.get(n);if(r!==void 0){const a=r.filter(c=>c.output!==i&&(c.input!==o||o===void 0));a.length===0?t.delete(n):t.set(n,a)}}for(const[r,a]of t)a.forEach(c=>{Gi(r)?s.connect(r,c.output,c.input):s.connect(r,c.output)})})(s.disconnect)},Wd=(s,t,e,n)=>{const{activeInputs:i,passiveInputs:o}=ei(t),{outputs:r}=jt(s),a=Js(s),c=l=>{const h=dt(s),u=Vs(t);if(l){const p=ch(o,s,e);nl(i,s,p,!1),!n&&!Nn(s)&&h.connect(u,e)}else{const p=$d(i,s,e);sl(o,p,!1),!n&&!Nn(s)&&h.disconnect(u,e)}};return Ln(r,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),qe(s)?nl(i,s,[e,c],!0):sl(o,[s,e,c],!0),!0):!1},Hd=(s,t,e,n)=>{const{activeInputs:i,passiveInputs:o}=jt(t),r=ah(i[n],s,e);return r===null?[sh(o,s,e,n)[2],!1]:[r[2],!0]},Xd=(s,t,e)=>{const{activeInputs:n,passiveInputs:i}=ei(t),o=ah(n,s,e);return o===null?[ch(i,s,e)[1],!1]:[o[2],!0]},$r=(s,t,e,n,i)=>{const[o,r]=Hd(s,e,n,i);if(o!==null&&(lh(s,o),r&&!t&&!Nn(s)&&$i(dt(s),dt(e),n,i)),qe(e)){const{activeInputs:a}=jt(e);xr(e,a)}},Gr=(s,t,e,n)=>{const[i,o]=Xd(s,e,n);i!==null&&(lh(s,i),o&&!t&&!Nn(s)&&dt(s).disconnect(Vs(e),n))},Yd=(s,t)=>{const e=jt(s),n=[];for(const i of e.outputs)ni(i)?$r(s,t,...i):Gr(s,t,...i),n.push(i[0]);return e.outputs.clear(),n},Zd=(s,t,e)=>{const n=jt(s),i=[];for(const o of n.outputs)o[1]===e&&(ni(o)?$r(s,t,...o):Gr(s,t,...o),i.push(o[0]),n.outputs.delete(o));return i},Kd=(s,t,e,n,i)=>{const o=jt(s);return Array.from(o.outputs).filter(r=>r[0]===e&&(n===void 0||r[1]===n)&&(i===void 0||r[2]===i)).map(r=>(ni(r)?$r(s,t,...r):Gr(s,t,...r),o.outputs.delete(r),r[0]))},Qd=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,g,b)=>class extends l{constructor(f,_,v,w){super(v),this._context=f,this._nativeAudioNode=v;const x=h(f);u(x)&&e(il,()=>il(x,b))!==!0&&Gd(v),Ur.set(this,v),eh.set(this,new Set),f.state!=="closed"&&_&&is(this),s(this,w,v)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(f){this._nativeAudioNode.channelCount=f}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(f){this._nativeAudioNode.channelCountMode=f}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(f){this._nativeAudioNode.channelInterpretation=f}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(f,_=0,v=0){if(_<0||_>=this._nativeAudioNode.numberOfOutputs)throw i();const w=h(this._context),x=g(w);if(p(f)||d(f))throw o();if(qi(f)){const E=dt(f);try{const M=ji(this._nativeAudioNode,E,_,v),S=Oi(this);(x||S)&&this._nativeAudioNode.disconnect(...M),this.context.state!=="closed"&&!S&&Oi(f)&&is(f)}catch(M){throw M.code===12?o():M}if(t(this,f,_,v,x)){const M=c([this],f);Lo(M,n(x))}return f}const T=Vs(f);if(T.name==="playbackRate"&&T.maxValue===1024)throw r();try{this._nativeAudioNode.connect(T,_),(x||Oi(this))&&this._nativeAudioNode.disconnect(T,_)}catch(E){throw E.code===12?o():E}if(Wd(this,f,_,x)){const E=c([this],f);Lo(E,n(x))}}disconnect(f,_,v){let w;const x=h(this._context),T=g(x);if(f===void 0)w=Yd(this,T);else if(typeof f=="number"){if(f<0||f>=this.numberOfOutputs)throw i();w=Zd(this,T,f)}else{if(_!==void 0&&(_<0||_>=this.numberOfOutputs)||qi(f)&&v!==void 0&&(v<0||v>=f.numberOfInputs))throw i();if(w=Kd(this,T,f,_,v),w.length===0)throw o()}for(const C of w){const E=c([this],C);Lo(E,a)}}},Jd=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>(d,g,b,m=null,f=null)=>{const _=b.value,v=new cd(_),w=g?n(v):null,x={get defaultValue(){return _},get maxValue(){return m===null?b.maxValue:m},get minValue(){return f===null?b.minValue:f},get value(){return b.value},set value(T){b.value=T,x.setValueAtTime(T,d.context.currentTime)},cancelAndHoldAtTime(T){if(typeof b.cancelAndHoldAtTime=="function")w===null&&v.flush(d.context.currentTime),v.add(i(T)),b.cancelAndHoldAtTime(T);else{const C=Array.from(v).pop();w===null&&v.flush(d.context.currentTime),v.add(i(T));const E=Array.from(v).pop();b.cancelScheduledValues(T),C!==E&&E!==void 0&&(E.type==="exponentialRampToValue"?b.exponentialRampToValueAtTime(E.value,E.endTime):E.type==="linearRampToValue"?b.linearRampToValueAtTime(E.value,E.endTime):E.type==="setValue"?b.setValueAtTime(E.value,E.startTime):E.type==="setValueCurve"&&b.setValueCurveAtTime(E.values,E.startTime,E.duration))}return x},cancelScheduledValues(T){return w===null&&v.flush(d.context.currentTime),v.add(o(T)),b.cancelScheduledValues(T),x},exponentialRampToValueAtTime(T,C){if(T===0)throw new RangeError;if(!Number.isFinite(C)||C<0)throw new RangeError;const E=d.context.currentTime;return w===null&&v.flush(E),Array.from(v).length===0&&(v.add(l(_,E)),b.setValueAtTime(_,E)),v.add(r(T,C)),b.exponentialRampToValueAtTime(T,C),x},linearRampToValueAtTime(T,C){const E=d.context.currentTime;return w===null&&v.flush(E),Array.from(v).length===0&&(v.add(l(_,E)),b.setValueAtTime(_,E)),v.add(a(T,C)),b.linearRampToValueAtTime(T,C),x},setTargetAtTime(T,C,E){return w===null&&v.flush(d.context.currentTime),v.add(c(T,C,E)),b.setTargetAtTime(T,C,E),x},setValueAtTime(T,C){return w===null&&v.flush(d.context.currentTime),v.add(l(T,C)),b.setValueAtTime(T,C),x},setValueCurveAtTime(T,C,E){const k=T instanceof Float32Array?T:new Float32Array(T);if(u!==null&&u.name==="webkitAudioContext"){const M=C+E,S=d.context.sampleRate,I=Math.ceil(C*S),P=Math.floor(M*S),N=P-I,R=new Float32Array(N);for(let B=0;B<N;B+=1){const V=(k.length-1)/E*((I+B)/S-C),D=Math.floor(V),U=Math.ceil(V);R[B]=D===U?k[D]:(1-(V-D))*k[D]+(1-(U-V))*k[U]}w===null&&v.flush(d.context.currentTime),v.add(h(R,C,E)),b.setValueCurveAtTime(R,C,E);const A=P/S;A<M&&p(x,R[R.length-1],A),p(x,k[k.length-1],M)}else w===null&&v.flush(d.context.currentTime),v.add(h(k,C,E)),b.setValueCurveAtTime(k,C,E);return x}};return e.set(x,b),t.set(x,d),s(x,w),x},tp=s=>({replay(t){for(const e of s)if(e.type==="exponentialRampToValue"){const{endTime:n,value:i}=e;t.exponentialRampToValueAtTime(i,n)}else if(e.type==="linearRampToValue"){const{endTime:n,value:i}=e;t.linearRampToValueAtTime(i,n)}else if(e.type==="setTarget"){const{startTime:n,target:i,timeConstant:o}=e;t.setTargetAtTime(i,n,o)}else if(e.type==="setValue"){const{startTime:n,value:i}=e;t.setValueAtTime(i,n)}else if(e.type==="setValueCurve"){const{duration:n,startTime:i,values:o}=e;t.setValueCurveAtTime(o,i,n)}else throw new Error("Can't apply an unknown automation.")}});class hh{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((n,i)=>t.call(e,n,i,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const ep={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},np=(s,t,e,n,i,o,r,a,c,l,h,u,p,d)=>class extends t{constructor(b,m,f){var _;const v=a(b),w=c(v),x=h({...ep,...f});p(x);const T=br.get(v),C=T==null?void 0:T.get(m),E=w||v.state!=="closed"?v:(_=r(v))!==null&&_!==void 0?_:v,k=i(E,w?null:b.baseLatency,l,m,C,x),M=w?n(m,x,C):null;super(b,!0,k,M);const S=[];k.parameters.forEach((P,N)=>{const R=e(this,w,P);S.push([N,R])}),this._nativeAudioWorkletNode=k,this._onprocessorerror=null,this._parameters=new hh(S),w&&s(v,this);const{activeInputs:I}=o(this);u(k,I)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(b){const m=typeof b=="function"?d(this,b):null;this._nativeAudioWorkletNode.onprocessorerror=m;const f=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=f!==null&&f===m?b:f}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function Wi(s,t,e,n,i){if(typeof s.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),s.copyFromChannel(t[e],n,i);else{const o=s.getChannelData(n);if(t[e].byteLength===0)t[e]=o.slice(i,i+128);else{const r=new Float32Array(o.buffer,i*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(r)}}}const uh=(s,t,e,n,i)=>{typeof s.copyToChannel=="function"?t[e].byteLength!==0&&s.copyToChannel(t[e],n,i):t[e].byteLength!==0&&s.getChannelData(n).set(t[e],i)},Hi=(s,t)=>{const e=[];for(let n=0;n<s;n+=1){const i=[],o=typeof t=="number"?t:t[n];for(let r=0;r<o;r+=1)i.push(new Float32Array(128));e.push(i)}return e},sp=(s,t)=>{const e=me(vr,s),n=dt(t);return me(e,n)},ip=async(s,t,e,n,i,o,r)=>{const a=t===null?Math.ceil(s.context.length/128)*128:t.length,c=n.channelCount*n.numberOfInputs,l=i.reduce((m,f)=>m+f,0),h=l===0?null:e.createBuffer(l,a,e.sampleRate);if(o===void 0)throw new Error("Missing the processor constructor.");const u=jt(s),p=await sp(e,s),d=Hi(n.numberOfInputs,n.channelCount),g=Hi(n.numberOfOutputs,i),b=Array.from(s.parameters.keys()).reduce((m,f)=>({...m,[f]:new Float32Array(128)}),{});for(let m=0;m<a;m+=128){if(n.numberOfInputs>0&&t!==null)for(let f=0;f<n.numberOfInputs;f+=1)for(let _=0;_<n.channelCount;_+=1)Wi(t,d[f],_,_,m);o.parameterDescriptors!==void 0&&t!==null&&o.parameterDescriptors.forEach(({name:f},_)=>{Wi(t,b,f,c+_,m)});for(let f=0;f<n.numberOfInputs;f+=1)for(let _=0;_<i[f];_+=1)g[f][_].byteLength===0&&(g[f][_]=new Float32Array(128));try{const f=d.map((v,w)=>u.activeInputs[w].size===0?[]:v),_=r(m/e.sampleRate,e.sampleRate,()=>p.process(f,g,b));if(h!==null)for(let v=0,w=0;v<n.numberOfOutputs;v+=1){for(let x=0;x<i[v];x+=1)uh(h,g[v],x,w+x,m);w+=i[v]}if(!_)break}catch(f){s.dispatchEvent(new ErrorEvent("processorerror",{colno:f.colno,filename:f.filename,lineno:f.lineno,message:f.message}));break}}return h},op=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,g,b)=>(m,f,_)=>{const v=new WeakMap;let w=null;const x=async(T,C)=>{let E=h(T),k=null;const M=Ut(E,C),S=Array.isArray(f.outputChannelCount)?f.outputChannelCount:Array.from(f.outputChannelCount);if(u===null){const I=S.reduce((A,B)=>A+B,0),P=i(C,{channelCount:Math.max(1,I),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,I)}),N=[];for(let A=0;A<T.numberOfOutputs;A+=1)N.push(n(C,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:S[A]}));const R=r(C,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1});R.connect=t.bind(null,N),R.disconnect=c.bind(null,N),k=[P,N,R]}else M||(E=new u(C,m));if(v.set(C,k===null?E:k[2]),k!==null){if(w===null){if(_===void 0)throw new Error("Missing the processor constructor.");if(p===null)throw new Error("Missing the native OfflineAudioContext constructor.");const B=T.channelCount*T.numberOfInputs,V=_.parameterDescriptors===void 0?0:_.parameterDescriptors.length,D=B+V;w=ip(T,D===0?null:await(async()=>{const q=new p(D,Math.ceil(T.context.length/128)*128,C.sampleRate),O=[],G=[];for(let st=0;st<f.numberOfInputs;st+=1)O.push(r(q,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1})),G.push(i(q,{channelCount:f.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:f.channelCount}));const ht=await Promise.all(Array.from(T.parameters.values()).map(async st=>{const kt=o(q,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:st.value});return await d(q,st,kt.offset),kt})),K=n(q,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,B+V)});for(let st=0;st<f.numberOfInputs;st+=1){O[st].connect(G[st]);for(let kt=0;kt<f.channelCount;kt+=1)G[st].connect(K,kt,st*f.channelCount+kt)}for(const[st,kt]of ht.entries())kt.connect(K,0,B+st),kt.start(0);return K.connect(q.destination),await Promise.all(O.map(st=>g(T,q,st))),b(q)})(),C,f,S,_,l)}const I=await w,P=e(C,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[N,R,A]=k;I!==null&&(P.buffer=I,P.start(0)),P.connect(N);for(let B=0,V=0;B<T.numberOfOutputs;B+=1){const D=R[B];for(let U=0;U<S[B];U+=1)N.connect(D,V+U,U);V+=S[B]}return A}if(M)for(const[I,P]of T.parameters.entries())await s(C,P,E.parameters.get(I));else for(const[I,P]of T.parameters.entries())await d(C,P,E.parameters.get(I));return await g(T,C,E),E};return{render(T,C){a(C,T);const E=v.get(C);return E!==void 0?Promise.resolve(E):x(T,C)}}},rp=(s,t,e,n,i,o,r,a,c,l,h,u,p,d,g,b,m,f,_,v)=>class extends g{constructor(x,T){super(x,T),this._nativeContext=x,this._audioWorklet=s===void 0?void 0:{addModule:(C,E)=>s(this,C,E)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new i(this)}createBuffer(x,T,C){return new e({length:T,numberOfChannels:x,sampleRate:C})}createBufferSource(){return new n(this)}createChannelMerger(x=6){return new o(this,{numberOfInputs:x})}createChannelSplitter(x=6){return new r(this,{numberOfOutputs:x})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(x=1){return new h(this,{maxDelayTime:x})}createDynamicsCompressor(){return new u(this)}createGain(){return new p(this)}createIIRFilter(x,T){return new d(this,{feedback:T,feedforward:x})}createOscillator(){return new b(this)}createPanner(){return new m(this)}createPeriodicWave(x,T,C={disableNormalization:!1}){return new f(this,{...C,imag:T,real:x})}createStereoPanner(){return new _(this)}createWaveShaper(){return new v(this)}decodeAudioData(x,T,C){return l(this._nativeContext,x).then(E=>(typeof T=="function"&&T(E),E),E=>{throw typeof C=="function"&&C(E),E})}},ap={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},lp=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...ap,...h},d=i(u,p),g=r(u),b=g?e():null;super(l,!1,d,b),this._Q=t(this,g,d.Q,qt,Wt),this._detune=t(this,g,d.detune,1200*Math.log2(qt),-1200*Math.log2(qt)),this._frequency=t(this,g,d.frequency,l.sampleRate/2,0),this._gain=t(this,g,d.gain,40*Math.log10(qt),Wt),this._nativeBiquadFilterNode=d,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,h,u){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,h,u)}catch(p){throw p.code===11?n():p}if(l.length!==h.length||h.length!==u.length)throw n()}},cp=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Ut(l,c);if(!h){const u={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,u)}return o.set(c,l),h?(await s(c,a.Q,l.Q),await s(c,a.detune,l.detune),await s(c,a.frequency,l.frequency),await s(c,a.gain,l.gain)):(await n(c,a.Q,l.Q),await n(c,a.detune,l.detune),await n(c,a.frequency,l.frequency),await n(c,a.gain,l.gain)),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},hp=(s,t)=>(e,n)=>{const i=t.get(e);if(i!==void 0)return i;const o=s.get(e);if(o!==void 0)return o;try{const r=n();return r instanceof Promise?(s.set(e,r),r.catch(()=>!1).then(a=>(s.delete(e),t.set(e,a),a))):(t.set(e,r),r)}catch{return t.set(e,!1),!1}},up={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},dp=(s,t,e,n,i)=>class extends s{constructor(r,a){const c=n(r),l={...up,...a},h=e(c,l),u=i(c)?t():null;super(r,!1,h,u)}},pp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Ut(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},fp={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},mp=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h=o({...fp,...c}),u=e(l,h),p=i(l)?t():null;super(a,!1,u,p)}},gp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Ut(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=s(r,l)}return n.set(r,a),await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},yp=s=>(t,e,n)=>s(e,t,n),bp=s=>(t,e,n=0,i=0)=>{const o=t[n];if(o===void 0)throw s();return Gi(e)?o.connect(e,0,i):o.connect(e,0)},vp=s=>(t,e)=>{const n=s(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),i=t.createBuffer(1,2,44100);return n.buffer=i,n.loop=!0,n.connect(e),n.start(),()=>{n.stop(),n.disconnect(e)}},xp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},_p=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...xp,...l},p=n(h,u),d=o(h),g=d?e():null;super(c,!1,p,g),this._constantSourceNodeRenderer=g,this._nativeConstantSourceNode=p,this._offset=t(this,d,p.offset,qt,Wt),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeConstantSourceNode.onended=l;const h=this._nativeConstantSourceNode.onended;this._onended=h!==null&&h===l?c:h}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){is(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),qe(this)&&ti(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},wp=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const p=Ut(u,h);if(!p){const d={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,offset:u.offset.value};u=t(h,d),r!==null&&u.start(r),a!==null&&u.stop(a)}return o.set(h,u),p?await s(h,l.offset,u.offset):await n(h,l.offset,u.offset),await i(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=o.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},kp=s=>t=>(s[0]=t,s[0]),Cp={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},Ep=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h={...Cp,...c},u=e(l,h),d=i(l)?t():null;super(a,!1,u,d),this._isBufferNullified=!1,this._nativeConvolverNode=u,h.buffer!==null&&o(this,h.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,o(this,0)}else this._isBufferNullified=!1,o(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},Tp=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Ut(a,r)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=s(r,l)}return n.set(r,a),us(a)?await e(o,r,a.inputs[0]):await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},Sp=(s,t)=>(e,n,i)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,n,i)}catch(o){throw o.name==="SyntaxError"?s():o}},Mp=()=>new DOMException("","DataCloneError"),ol=s=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(n=>{const i=()=>{e.onmessage=null,t.close(),e.close(),n()};e.onmessage=()=>i();try{t.postMessage(s,[s])}catch{}finally{i()}})},Ip=(s,t,e,n,i,o,r,a,c,l,h)=>(u,p)=>{const d=r(u)?u:o(u);if(i.has(p)){const g=e();return Promise.reject(g)}try{i.add(p)}catch{}return t(c,()=>c(d))?d.decodeAudioData(p).then(g=>(ol(p).catch(()=>{}),t(a,()=>a(g))||h(g),s.add(g),g)):new Promise((g,b)=>{const m=async()=>{try{await ol(p)}catch{}},f=_=>{b(_),m()};try{d.decodeAudioData(p,_=>{typeof _.copyFromChannel!="function"&&(l(_),jr(_)),s.add(_),m().then(()=>g(_))},_=>{f(_===null?n():_)})}catch(_){f(_)}})},Ap=(s,t,e,n,i,o,r,a)=>(c,l)=>{const h=t.get(c);if(h===void 0)throw new Error("Missing the expected cycle count.");const u=o(c.context),p=a(u);if(h===l){if(t.delete(c),!p&&r(c)){const d=n(c),{outputs:g}=e(c);for(const b of g)if(ni(b)){const m=n(b[0]);s(d,m,b[1],b[2])}else{const m=i(b[0]);d.connect(m,b[1])}}}else t.set(c,h-l)},Np={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},Pp=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...Np,...l},p=n(h,u),d=o(h),g=d?e(u.maxDelayTime):null;super(c,!1,p,g),this._delayTime=t(this,d,p.delayTime),r(this,u.maxDelayTime)}get delayTime(){return this._delayTime}},Rp=(s,t,e,n,i)=>o=>{const r=new WeakMap,a=async(c,l)=>{let h=e(c);const u=Ut(h,l);if(!u){const p={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,delayTime:h.delayTime.value,maxDelayTime:o};h=t(l,p)}return r.set(l,h),u?await s(l,c.delayTime,h.delayTime):await n(l,c.delayTime,h.delayTime),await i(c,l,h),h};return{render(c,l){const h=r.get(l);return h!==void 0?Promise.resolve(h):a(c,l)}}},Bp=s=>(t,e,n,i)=>s(t[i],o=>o[0]===e&&o[1]===n),Op=s=>(t,e)=>{s(t).delete(e)},Dp=s=>"delayTime"in s,Fp=(s,t,e)=>function n(i,o){const r=qi(o)?o:e(s,o);if(Dp(r))return[];if(i[0]===r)return[i];if(i.includes(r))return[];const{outputs:a}=t(r);return Array.from(a).map(c=>n([...i,r],c[0])).reduce((c,l)=>c.concat(l),[])},wi=(s,t,e)=>{const n=t[e];if(n===void 0)throw s();return n},Lp=s=>(t,e=void 0,n=void 0,i=0)=>e===void 0?t.forEach(o=>o.disconnect()):typeof e=="number"?wi(s,t,e).disconnect():Gi(e)?n===void 0?t.forEach(o=>o.disconnect(e)):i===void 0?wi(s,t,n).disconnect(e,0):wi(s,t,n).disconnect(e,0,i):n===void 0?t.forEach(o=>o.disconnect(e)):wi(s,t,n).disconnect(e,0),zp={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Vp=(s,t,e,n,i,o,r,a)=>class extends s{constructor(l,h){const u=o(l),p={...zp,...h},d=n(u,p),g=r(u),b=g?e():null;super(l,!1,d,b),this._attack=t(this,g,d.attack),this._knee=t(this,g,d.knee),this._nativeDynamicsCompressorNode=d,this._ratio=t(this,g,d.ratio),this._release=t(this,g,d.release),this._threshold=t(this,g,d.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const h=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=h,i()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const h=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=h,i()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Up=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Ut(l,c);if(!h){const u={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,u)}return o.set(c,l),h?(await s(c,a.attack,l.attack),await s(c,a.knee,l.knee),await s(c,a.ratio,l.ratio),await s(c,a.release,l.release),await s(c,a.threshold,l.threshold)):(await n(c,a.attack,l.attack),await n(c,a.knee,l.knee),await n(c,a.ratio,l.ratio),await n(c,a.release,l.release),await n(c,a.threshold,l.threshold)),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},qp=()=>new DOMException("","EncodingError"),jp=s=>t=>new Promise((e,n)=>{if(s===null){n(new SyntaxError);return}const i=s.document.head;if(i===null)n(new SyntaxError);else{const o=s.document.createElement("script"),r=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(r),c=s.onerror,l=()=>{s.onerror=c,URL.revokeObjectURL(a)};s.onerror=(h,u,p,d,g)=>{if(u===a||u===s.location.href&&p===1&&d===1)return l(),n(g),!1;if(c!==null)return c(h,u,p,d,g)},o.onerror=()=>{l(),n(new SyntaxError)},o.onload=()=>{l(),e()},o.src=a,o.type="module",i.appendChild(o)}}),$p=s=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,n,i){if(n!==null){let o=this._listeners.get(n);o===void 0&&(o=s(this,n),typeof n=="function"&&this._listeners.set(n,o)),this._nativeEventTarget.addEventListener(e,o,i)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,n,i){const o=n===null?void 0:this._listeners.get(n);this._nativeEventTarget.removeEventListener(e,o===void 0?null:o,i)}},Gp=s=>(t,e,n)=>{Object.defineProperties(s,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return n()}finally{s!==null&&(delete s.currentFrame,delete s.currentTime)}},Wp=s=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw s()},Hp={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},Xp=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...Hp,...c},u=n(l,h),p=o(l),d=p?e():null;super(a,!1,u,d),this._gain=t(this,p,u.gain,qt,Wt)}get gain(){return this._gain}},Yp=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Ut(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,u)}return o.set(c,l),h?await s(c,a.gain,l.gain):await n(c,a.gain,l.gain),await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Zp=(s,t)=>e=>t(s,e),Kp=s=>t=>{const e=s(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},Qp=s=>t=>{var e;return(e=s.get(t))!==null&&e!==void 0?e:0},Jp=s=>t=>{const e=s(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},tf=s=>t=>s.get(t),Rt=()=>new DOMException("","InvalidStateError"),ef=s=>t=>{const e=s.get(t);if(e===void 0)throw Rt();return e},nf=(s,t)=>e=>{let n=s.get(e);if(n!==void 0)return n;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return n=new t(1,1,44100),s.set(e,n),n},sf=s=>t=>{const e=s.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},ao=()=>new DOMException("","InvalidAccessError"),of=s=>{s.getFrequencyResponse=(t=>(e,n,i)=>{if(e.length!==n.length||n.length!==i.length)throw ao();return t.call(s,e,n,i)})(s.getFrequencyResponse)},rf={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},af=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=n(a),h=i(l),u={...rf,...c},p=t(l,h?null:a.baseLatency,u),d=h?e(u.feedback,u.feedforward):null;super(a,!1,p,d),of(p),this._nativeIIRFilterNode=p,o(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},dh=(s,t,e,n,i,o,r,a,c,l,h)=>{const u=l.length;let p=a;for(let d=0;d<u;d+=1){let g=e[0]*l[d];for(let b=1;b<i;b+=1){const m=p-b&c-1;g+=e[b]*o[m],g-=s[b]*r[m]}for(let b=i;b<n;b+=1)g+=e[b]*o[p-b&c-1];for(let b=i;b<t;b+=1)g-=s[b]*r[p-b&c-1];o[p]=l[d],r[p]=g,p=p+1&c-1,h[d]=g}return p},lf=(s,t,e,n)=>{const i=e instanceof Float64Array?e:new Float64Array(e),o=n instanceof Float64Array?n:new Float64Array(n),r=i.length,a=o.length,c=Math.min(r,a);if(i[0]!==1){for(let g=0;g<r;g+=1)o[g]/=i[0];for(let g=1;g<a;g+=1)i[g]/=i[0]}const l=32,h=new Float32Array(l),u=new Float32Array(l),p=t.createBuffer(s.numberOfChannels,s.length,s.sampleRate),d=s.numberOfChannels;for(let g=0;g<d;g+=1){const b=s.getChannelData(g),m=p.getChannelData(g);h.fill(0),u.fill(0),dh(i,r,o,a,c,h,u,0,l,b,m)}return p},cf=(s,t,e,n,i)=>(o,r)=>{const a=new WeakMap;let c=null;const l=async(h,u)=>{let p=null,d=t(h);const g=Ut(d,u);if(u.createIIRFilter===void 0?p=s(u,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):g||(d=u.createIIRFilter(r,o)),a.set(u,p===null?d:p),p!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const m=new e(h.context.destination.channelCount,h.context.length,u.sampleRate);c=(async()=>{await n(h,m,m.destination);const f=await i(m);return lf(f,u,o,r)})()}const b=await c;return p.buffer=b,p.start(0),p}return await n(h,u,d),d};return{render(h,u){const p=a.get(u);return p!==void 0?Promise.resolve(p):l(h,u)}}},hf=(s,t,e,n,i,o)=>r=>(a,c)=>{const l=s.get(a);if(l===void 0){if(!r&&o(a)){const h=n(a),{outputs:u}=e(a);for(const p of u)if(ni(p)){const d=n(p[0]);t(h,d,p[1],p[2])}else{const d=i(p[0]);h.disconnect(d,p[1])}}s.set(a,c)}else s.set(a,l+c)},uf=(s,t)=>e=>{const n=s.get(e);return t(n)||t(e)},df=(s,t)=>e=>s.has(e)||t(e),pf=(s,t)=>e=>s.has(e)||t(e),ff=(s,t)=>e=>{const n=s.get(e);return t(n)||t(e)},mf=s=>t=>s!==null&&t instanceof s,gf=s=>t=>s!==null&&typeof s.AudioNode=="function"&&t instanceof s.AudioNode,yf=s=>t=>s!==null&&typeof s.AudioParam=="function"&&t instanceof s.AudioParam,bf=(s,t)=>e=>s(e)||t(e),vf=s=>t=>s!==null&&t instanceof s,xf=s=>s!==null&&s.isSecureContext,_f=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o),c=t(a,r);if(n(a))throw TypeError();super(o,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},wf={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},kf=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o);if(n(a))throw new TypeError;const c={...wf,...r},l=t(a,c);super(o,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},Cf=(s,t,e,n)=>class extends s{constructor(o,r){const a=e(o),c=t(a,r);if(n(a))throw new TypeError;super(o,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},Ef=(s,t,e)=>class extends s{constructor(i,o){const r=e(i),a=t(r,o);super(i,!0,a,null)}},Tf=(s,t,e,n,i,o)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,oo.set(this,a),n(a)&&i.set(a,new Set),this._destination=new s(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?o(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},Us=s=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=s.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},Sf=(s,t)=>(e,n,i)=>{const o=new Set;return e.connect=(r=>(a,c=0,l=0)=>{const h=o.size===0;if(t(a))return r.call(e,a,c,l),s(o,[a,c,l],u=>u[0]===a&&u[1]===c&&u[2]===l,!0),h&&n(),a;r.call(e,a,c),s(o,[a,c],u=>u[0]===a&&u[1]===c,!0),h&&n()})(e.connect),e.disconnect=(r=>(a,c,l)=>{const h=o.size>0;if(a===void 0)r.apply(e),o.clear();else if(typeof a=="number"){r.call(e,a);for(const p of o)p[1]===a&&o.delete(p)}else{t(a)?r.call(e,a,c,l):r.call(e,a,c);for(const p of o)p[0]===a&&(c===void 0||p[1]===c)&&(l===void 0||p[2]===l)&&o.delete(p)}const u=o.size===0;h&&u&&i()})(e.disconnect),e},mt=(s,t,e)=>{const n=t[e];n!==void 0&&n!==s[e]&&(s[e]=n)},St=(s,t)=>{mt(s,t,"channelCount"),mt(s,t,"channelCountMode"),mt(s,t,"channelInterpretation")},rl=s=>typeof s.getFloatTimeDomainData=="function",Mf=s=>{s.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);s.getByteTimeDomainData(e);const n=Math.max(e.length,s.fftSize);for(let i=0;i<n;i+=1)t[i]=(e[i]-128)*.0078125;return t}},If=(s,t)=>(e,n)=>{const i=e.createAnalyser();if(St(i,n),!(n.maxDecibels>n.minDecibels))throw t();return mt(i,n,"fftSize"),mt(i,n,"maxDecibels"),mt(i,n,"minDecibels"),mt(i,n,"smoothingTimeConstant"),s(rl,()=>rl(i))||Mf(i),i},Af=s=>s===null?null:s.hasOwnProperty("AudioBuffer")?s.AudioBuffer:null,bt=(s,t,e)=>{const n=t[e];n!==void 0&&n!==s[e].value&&(s[e].value=n)},Nf=s=>{s.start=(t=>{let e=!1;return(n=0,i=0,o)=>{if(e)throw Rt();t.call(s,n,i,o),e=!0}})(s.start)},Wr=s=>{s.start=(t=>(e=0,n=0,i)=>{if(typeof i=="number"&&i<0||n<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(s,e,n,i)})(s.start)},Hr=s=>{s.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(s,e)})(s.stop)},Pf=(s,t,e,n,i,o,r,a,c,l,h)=>(u,p)=>{const d=u.createBufferSource();return St(d,p),bt(d,p,"playbackRate"),mt(d,p,"buffer"),mt(d,p,"loop"),mt(d,p,"loopEnd"),mt(d,p,"loopStart"),t(e,()=>e(u))||Nf(d),t(n,()=>n(u))||c(d),t(i,()=>i(u))||l(d,u),t(o,()=>o(u))||Wr(d),t(r,()=>r(u))||h(d,u),t(a,()=>a(u))||Hr(d),s(u,d),d},Rf=s=>s===null?null:s.hasOwnProperty("AudioContext")?s.AudioContext:s.hasOwnProperty("webkitAudioContext")?s.webkitAudioContext:null,Bf=(s,t)=>(e,n,i)=>{const o=e.destination;if(o.channelCount!==n)try{o.channelCount=n}catch{}i&&o.channelCountMode!=="explicit"&&(o.channelCountMode="explicit"),o.maxChannelCount===0&&Object.defineProperty(o,"maxChannelCount",{value:n});const r=s(e,{channelCount:n,channelCountMode:o.channelCountMode,channelInterpretation:o.channelInterpretation,gain:1});return t(r,"channelCount",a=>()=>a.call(r),a=>c=>{a.call(r,c);try{o.channelCount=c}catch(l){if(c>o.maxChannelCount)throw l}}),t(r,"channelCountMode",a=>()=>a.call(r),a=>c=>{a.call(r,c),o.channelCountMode=c}),t(r,"channelInterpretation",a=>()=>a.call(r),a=>c=>{a.call(r,c),o.channelInterpretation=c}),Object.defineProperty(r,"maxChannelCount",{get:()=>o.maxChannelCount}),r.connect(o),r},Of=s=>s===null?null:s.hasOwnProperty("AudioWorkletNode")?s.AudioWorkletNode:null,Df=s=>{const{port1:t}=new MessageChannel;try{t.postMessage(s)}finally{t.close()}},Ff=(s,t,e,n,i)=>(o,r,a,c,l,h)=>{if(a!==null)try{const u=new a(o,c,h),p=new Map;let d=null;if(Object.defineProperties(u,{channelCount:{get:()=>h.channelCount,set:()=>{throw s()}},channelCountMode:{get:()=>"explicit",set:()=>{throw s()}},onprocessorerror:{get:()=>d,set:g=>{typeof d=="function"&&u.removeEventListener("processorerror",d),d=typeof g=="function"?g:null,typeof d=="function"&&u.addEventListener("processorerror",d)}}}),u.addEventListener=(g=>(...b)=>{if(b[0]==="processorerror"){const m=typeof b[1]=="function"?b[1]:typeof b[1]=="object"&&b[1]!==null&&typeof b[1].handleEvent=="function"?b[1].handleEvent:null;if(m!==null){const f=p.get(b[1]);f!==void 0?b[1]=f:(b[1]=_=>{_.type==="error"?(Object.defineProperties(_,{type:{value:"processorerror"}}),m(_)):m(new ErrorEvent(b[0],{..._}))},p.set(m,b[1]))}}return g.call(u,"error",b[1],b[2]),g.call(u,...b)})(u.addEventListener),u.removeEventListener=(g=>(...b)=>{if(b[0]==="processorerror"){const m=p.get(b[1]);m!==void 0&&(p.delete(b[1]),b[1]=m)}return g.call(u,"error",b[1],b[2]),g.call(u,b[0],b[1],b[2])})(u.removeEventListener),h.numberOfOutputs!==0){const g=e(o,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return u.connect(g).connect(o.destination),i(u,()=>g.disconnect(),()=>g.connect(o.destination))}return u}catch(u){throw u.code===11?n():u}if(l===void 0)throw n();return Df(h),t(o,r,l,h)},ph=(s,t)=>s===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(s*t))))),Lf=s=>new Promise((t,e)=>{const{port1:n,port2:i}=new MessageChannel;n.onmessage=({data:o})=>{n.close(),i.close(),t(o)},n.onmessageerror=({data:o})=>{n.close(),i.close(),e(o)},i.postMessage(s)}),zf=async(s,t)=>{const e=await Lf(t);return new s(e)},Vf=(s,t,e,n)=>{let i=vr.get(s);i===void 0&&(i=new WeakMap,vr.set(s,i));const o=zf(e,n);return i.set(t,o),o},Uf=(s,t,e,n,i,o,r,a,c,l,h,u,p)=>(d,g,b,m)=>{if(m.numberOfInputs===0&&m.numberOfOutputs===0)throw c();const f=Array.isArray(m.outputChannelCount)?m.outputChannelCount:Array.from(m.outputChannelCount);if(f.some(z=>z<1))throw c();if(f.length!==m.numberOfOutputs)throw t();if(m.channelCountMode!=="explicit")throw c();const _=m.channelCount*m.numberOfInputs,v=f.reduce((z,H)=>z+H,0),w=b.parameterDescriptors===void 0?0:b.parameterDescriptors.length;if(_+w>6||v>6)throw c();const x=new MessageChannel,T=[],C=[];for(let z=0;z<m.numberOfInputs;z+=1)T.push(r(d,{channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation,gain:1})),C.push(i(d,{channelCount:m.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:m.channelCount}));const E=[];if(b.parameterDescriptors!==void 0)for(const{defaultValue:z,maxValue:H,minValue:Et,name:gt}of b.parameterDescriptors){const it=o(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:m.parameterData[gt]!==void 0?m.parameterData[gt]:z===void 0?0:z});Object.defineProperties(it.offset,{defaultValue:{get:()=>z===void 0?0:z},maxValue:{get:()=>H===void 0?qt:H},minValue:{get:()=>Et===void 0?Wt:Et}}),E.push(it)}const k=n(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,_+w)}),M=ph(g,d.sampleRate),S=a(d,M,_+w,Math.max(1,v)),I=i(d,{channelCount:Math.max(1,v),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,v)}),P=[];for(let z=0;z<m.numberOfOutputs;z+=1)P.push(n(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:f[z]}));for(let z=0;z<m.numberOfInputs;z+=1){T[z].connect(C[z]);for(let H=0;H<m.channelCount;H+=1)C[z].connect(k,H,z*m.channelCount+H)}const N=new hh(b.parameterDescriptors===void 0?[]:b.parameterDescriptors.map(({name:z},H)=>{const Et=E[H];return Et.connect(k,0,_+H),Et.start(0),[z,Et.offset]}));k.connect(S);let R=m.channelInterpretation,A=null;const B=m.numberOfOutputs===0?[S]:P,V={get bufferSize(){return M},get channelCount(){return m.channelCount},set channelCount(z){throw e()},get channelCountMode(){return m.channelCountMode},set channelCountMode(z){throw e()},get channelInterpretation(){return R},set channelInterpretation(z){for(const H of T)H.channelInterpretation=z;R=z},get context(){return S.context},get inputs(){return T},get numberOfInputs(){return m.numberOfInputs},get numberOfOutputs(){return m.numberOfOutputs},get onprocessorerror(){return A},set onprocessorerror(z){typeof A=="function"&&V.removeEventListener("processorerror",A),A=typeof z=="function"?z:null,typeof A=="function"&&V.addEventListener("processorerror",A)},get parameters(){return N},get port(){return x.port2},addEventListener(...z){return S.addEventListener(z[0],z[1],z[2])},connect:s.bind(null,B),disconnect:l.bind(null,B),dispatchEvent(...z){return S.dispatchEvent(z[0])},removeEventListener(...z){return S.removeEventListener(z[0],z[1],z[2])}},D=new Map;x.port1.addEventListener=(z=>(...H)=>{if(H[0]==="message"){const Et=typeof H[1]=="function"?H[1]:typeof H[1]=="object"&&H[1]!==null&&typeof H[1].handleEvent=="function"?H[1].handleEvent:null;if(Et!==null){const gt=D.get(H[1]);gt!==void 0?H[1]=gt:(H[1]=it=>{h(d.currentTime,d.sampleRate,()=>Et(it))},D.set(Et,H[1]))}}return z.call(x.port1,H[0],H[1],H[2])})(x.port1.addEventListener),x.port1.removeEventListener=(z=>(...H)=>{if(H[0]==="message"){const Et=D.get(H[1]);Et!==void 0&&(D.delete(H[1]),H[1]=Et)}return z.call(x.port1,H[0],H[1],H[2])})(x.port1.removeEventListener);let U=null;Object.defineProperty(x.port1,"onmessage",{get:()=>U,set:z=>{typeof U=="function"&&x.port1.removeEventListener("message",U),U=typeof z=="function"?z:null,typeof U=="function"&&(x.port1.addEventListener("message",U),x.port1.start())}}),b.prototype.port=x.port1;let q=null;Vf(d,V,b,m).then(z=>q=z);const G=Hi(m.numberOfInputs,m.channelCount),ht=Hi(m.numberOfOutputs,f),K=b.parameterDescriptors===void 0?[]:b.parameterDescriptors.reduce((z,{name:H})=>({...z,[H]:new Float32Array(128)}),{});let st=!0;const kt=()=>{m.numberOfOutputs>0&&S.disconnect(I);for(let z=0,H=0;z<m.numberOfOutputs;z+=1){const Et=P[z];for(let gt=0;gt<f[z];gt+=1)I.disconnect(Et,H+gt,gt);H+=f[z]}},j=new Map;S.onaudioprocess=({inputBuffer:z,outputBuffer:H})=>{if(q!==null){const Et=u(V);for(let gt=0;gt<M;gt+=128){for(let it=0;it<m.numberOfInputs;it+=1)for(let yt=0;yt<m.channelCount;yt+=1)Wi(z,G[it],yt,yt,gt);b.parameterDescriptors!==void 0&&b.parameterDescriptors.forEach(({name:it},yt)=>{Wi(z,K,it,_+yt,gt)});for(let it=0;it<m.numberOfInputs;it+=1)for(let yt=0;yt<f[it];yt+=1)ht[it][yt].byteLength===0&&(ht[it][yt]=new Float32Array(128));try{const it=G.map((ie,Ke)=>{if(Et[Ke].size>0)return j.set(Ke,M/128),ie;const Fo=j.get(Ke);return Fo===void 0?[]:(ie.every(sd=>sd.every(id=>id===0))&&(Fo===1?j.delete(Ke):j.set(Ke,Fo-1)),ie)});st=h(d.currentTime+gt/d.sampleRate,d.sampleRate,()=>q.process(it,ht,K));for(let ie=0,Ke=0;ie<m.numberOfOutputs;ie+=1){for(let xs=0;xs<f[ie];xs+=1)uh(H,ht[ie],xs,Ke+xs,gt);Ke+=f[ie]}}catch(it){st=!1,V.dispatchEvent(new ErrorEvent("processorerror",{colno:it.colno,filename:it.filename,lineno:it.lineno,message:it.message}))}if(!st){for(let it=0;it<m.numberOfInputs;it+=1){T[it].disconnect(C[it]);for(let yt=0;yt<m.channelCount;yt+=1)C[gt].disconnect(k,yt,it*m.channelCount+yt)}if(b.parameterDescriptors!==void 0){const it=b.parameterDescriptors.length;for(let yt=0;yt<it;yt+=1){const ie=E[yt];ie.disconnect(k,0,_+yt),ie.stop()}}k.disconnect(S),S.onaudioprocess=null,bn?kt():Wn();break}}}};let bn=!1;const vn=r(d,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Gn=()=>S.connect(vn).connect(d.destination),Wn=()=>{S.disconnect(vn),vn.disconnect()},ed=()=>{if(st){Wn(),m.numberOfOutputs>0&&S.connect(I);for(let z=0,H=0;z<m.numberOfOutputs;z+=1){const Et=P[z];for(let gt=0;gt<f[z];gt+=1)I.connect(Et,H+gt,gt);H+=f[z]}}bn=!0},nd=()=>{st&&(Gn(),kt()),bn=!1};return Gn(),p(V,ed,nd)},fh=(s,t)=>{const e=s.createBiquadFilter();return St(e,t),bt(e,t,"Q"),bt(e,t,"detune"),bt(e,t,"frequency"),bt(e,t,"gain"),mt(e,t,"type"),e},qf=(s,t)=>(e,n)=>{const i=e.createChannelMerger(n.numberOfInputs);return s!==null&&s.name==="webkitAudioContext"&&t(e,i),St(i,n),i},jf=s=>{const t=s.numberOfOutputs;Object.defineProperty(s,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw Rt()}}),Object.defineProperty(s,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw Rt()}}),Object.defineProperty(s,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw Rt()}})},si=(s,t)=>{const e=s.createChannelSplitter(t.numberOfOutputs);return St(e,t),jf(e),e},$f=(s,t,e,n,i)=>(o,r)=>{if(o.createConstantSource===void 0)return e(o,r);const a=o.createConstantSource();return St(a,r),bt(a,r,"offset"),t(n,()=>n(o))||Wr(a),t(i,()=>i(o))||Hr(a),s(o,a),a},ds=(s,t)=>(s.connect=t.connect.bind(t),s.disconnect=t.disconnect.bind(t),s),Gf=(s,t,e,n)=>(i,{offset:o,...r})=>{const a=i.createBuffer(1,2,44100),c=t(i,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(i,{...r,gain:o}),h=a.getChannelData(0);h[0]=1,h[1]=1,c.buffer=a,c.loop=!0;const u={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(g){l.channelCount=g},get channelCountMode(){return l.channelCountMode},set channelCountMode(g){l.channelCountMode=g},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(g){l.channelInterpretation=g},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(g){c.onended=g},addEventListener(...g){return c.addEventListener(g[0],g[1],g[2])},dispatchEvent(...g){return c.dispatchEvent(g[0])},removeEventListener(...g){return c.removeEventListener(g[0],g[1],g[2])},start(g=0){c.start.call(c,g)},stop(g=0){c.stop.call(c,g)}},p=()=>c.connect(l),d=()=>c.disconnect(l);return s(i,c),n(ds(u,l),p,d)},Wf=(s,t)=>(e,n)=>{const i=e.createConvolver();if(St(i,n),n.disableNormalization===i.normalize&&(i.normalize=!n.disableNormalization),mt(i,n,"buffer"),n.channelCount>2||(t(i,"channelCount",o=>()=>o.call(i),o=>r=>{if(r>2)throw s();return o.call(i,r)}),n.channelCountMode==="max"))throw s();return t(i,"channelCountMode",o=>()=>o.call(i),o=>r=>{if(r==="max")throw s();return o.call(i,r)}),i},mh=(s,t)=>{const e=s.createDelay(t.maxDelayTime);return St(e,t),bt(e,t,"delayTime"),e},Hf=s=>(t,e)=>{const n=t.createDynamicsCompressor();if(St(n,e),e.channelCount>2||e.channelCountMode==="max")throw s();return bt(n,e,"attack"),bt(n,e,"knee"),bt(n,e,"ratio"),bt(n,e,"release"),bt(n,e,"threshold"),n},Kt=(s,t)=>{const e=s.createGain();return St(e,t),bt(e,t,"gain"),e},Xf=s=>(t,e,n)=>{if(t.createIIRFilter===void 0)return s(t,e,n);const i=t.createIIRFilter(n.feedforward,n.feedback);return St(i,n),i};function Yf(s,t){const e=t[0]*t[0]+t[1]*t[1];return[(s[0]*t[0]+s[1]*t[1])/e,(s[1]*t[0]-s[0]*t[1])/e]}function Zf(s,t){return[s[0]*t[0]-s[1]*t[1],s[0]*t[1]+s[1]*t[0]]}function al(s,t){let e=[0,0];for(let n=s.length-1;n>=0;n-=1)e=Zf(e,t),e[0]+=s[n];return e}const Kf=(s,t,e,n)=>(i,o,{channelCount:r,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:h})=>{const u=ph(o,i.sampleRate),p=l instanceof Float64Array?l:new Float64Array(l),d=h instanceof Float64Array?h:new Float64Array(h),g=p.length,b=d.length,m=Math.min(g,b);if(g===0||g>20)throw n();if(p[0]===0)throw t();if(b===0||b>20)throw n();if(d[0]===0)throw t();if(p[0]!==1){for(let E=0;E<b;E+=1)d[E]/=p[0];for(let E=1;E<g;E+=1)p[E]/=p[0]}const f=e(i,u,r,r);f.channelCount=r,f.channelCountMode=a,f.channelInterpretation=c;const _=32,v=[],w=[],x=[];for(let E=0;E<r;E+=1){v.push(0);const k=new Float32Array(_),M=new Float32Array(_);k.fill(0),M.fill(0),w.push(k),x.push(M)}f.onaudioprocess=E=>{const k=E.inputBuffer,M=E.outputBuffer,S=k.numberOfChannels;for(let I=0;I<S;I+=1){const P=k.getChannelData(I),N=M.getChannelData(I);v[I]=dh(p,g,d,b,m,w[I],x[I],v[I],_,P,N)}};const T=i.sampleRate/2;return ds({get bufferSize(){return u},get channelCount(){return f.channelCount},set channelCount(E){f.channelCount=E},get channelCountMode(){return f.channelCountMode},set channelCountMode(E){f.channelCountMode=E},get channelInterpretation(){return f.channelInterpretation},set channelInterpretation(E){f.channelInterpretation=E},get context(){return f.context},get inputs(){return[f]},get numberOfInputs(){return f.numberOfInputs},get numberOfOutputs(){return f.numberOfOutputs},addEventListener(...E){return f.addEventListener(E[0],E[1],E[2])},dispatchEvent(...E){return f.dispatchEvent(E[0])},getFrequencyResponse(E,k,M){if(E.length!==k.length||k.length!==M.length)throw s();const S=E.length;for(let I=0;I<S;I+=1){const P=-Math.PI*(E[I]/T),N=[Math.cos(P),Math.sin(P)],R=al(d,N),A=al(p,N),B=Yf(R,A);k[I]=Math.sqrt(B[0]*B[0]+B[1]*B[1]),M[I]=Math.atan2(B[1],B[0])}},removeEventListener(...E){return f.removeEventListener(E[0],E[1],E[2])}},f)},Qf=(s,t)=>s.createMediaElementSource(t.mediaElement),Jf=(s,t)=>{const e=s.createMediaStreamDestination();return St(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},tm=(s,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((o,r)=>o.id<r.id?-1:o.id>r.id?1:0);const n=e.slice(0,1),i=s.createMediaStreamSource(new MediaStream(n));return Object.defineProperty(i,"mediaStream",{value:t}),i},em=(s,t)=>(e,{mediaStreamTrack:n})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(n);const i=new MediaStream([n]),o=e.createMediaStreamSource(i);if(n.kind!=="audio")throw s();if(t(e))throw new TypeError;return o},nm=s=>s===null?null:s.hasOwnProperty("OfflineAudioContext")?s.OfflineAudioContext:s.hasOwnProperty("webkitOfflineAudioContext")?s.webkitOfflineAudioContext:null,sm=(s,t,e,n,i,o)=>(r,a)=>{const c=r.createOscillator();return St(c,a),bt(c,a,"detune"),bt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):mt(c,a,"type"),t(e,()=>e(r))||Wr(c),t(n,()=>n(r))||o(c,r),t(i,()=>i(r))||Hr(c),s(r,c),c},im=s=>(t,e)=>{const n=t.createPanner();return n.orientationX===void 0?s(t,e):(St(n,e),bt(n,e,"orientationX"),bt(n,e,"orientationY"),bt(n,e,"orientationZ"),bt(n,e,"positionX"),bt(n,e,"positionY"),bt(n,e,"positionZ"),mt(n,e,"coneInnerAngle"),mt(n,e,"coneOuterAngle"),mt(n,e,"coneOuterGain"),mt(n,e,"distanceModel"),mt(n,e,"maxDistance"),mt(n,e,"panningModel"),mt(n,e,"refDistance"),mt(n,e,"rolloffFactor"),n)},om=(s,t,e,n,i,o,r,a,c,l)=>(h,{coneInnerAngle:u,coneOuterAngle:p,coneOuterGain:d,distanceModel:g,maxDistance:b,orientationX:m,orientationY:f,orientationZ:_,panningModel:v,positionX:w,positionY:x,positionZ:T,refDistance:C,rolloffFactor:E,...k})=>{const M=h.createPanner();if(k.channelCount>2||k.channelCountMode==="max")throw r();St(M,k);const S={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},I=e(h,{...S,channelInterpretation:"speakers",numberOfInputs:6}),P=n(h,{...k,gain:1}),N=n(h,{...S,gain:1}),R=n(h,{...S,gain:0}),A=n(h,{...S,gain:0}),B=n(h,{...S,gain:0}),V=n(h,{...S,gain:0}),D=n(h,{...S,gain:0}),U=i(h,256,6,1),q=o(h,{...S,curve:new Float32Array([1,1]),oversample:"none"});let O=[m,f,_],G=[w,x,T];const ht=new Float32Array(1);U.onaudioprocess=({inputBuffer:j})=>{const bn=[c(j,ht,0),c(j,ht,1),c(j,ht,2)];bn.some((Gn,Wn)=>Gn!==O[Wn])&&(M.setOrientation(...bn),O=bn);const vn=[c(j,ht,3),c(j,ht,4),c(j,ht,5)];vn.some((Gn,Wn)=>Gn!==G[Wn])&&(M.setPosition(...vn),G=vn)},Object.defineProperty(R.gain,"defaultValue",{get:()=>0}),Object.defineProperty(A.gain,"defaultValue",{get:()=>0}),Object.defineProperty(B.gain,"defaultValue",{get:()=>0}),Object.defineProperty(V.gain,"defaultValue",{get:()=>0}),Object.defineProperty(D.gain,"defaultValue",{get:()=>0});const K={get bufferSize(){},get channelCount(){return M.channelCount},set channelCount(j){if(j>2)throw r();P.channelCount=j,M.channelCount=j},get channelCountMode(){return M.channelCountMode},set channelCountMode(j){if(j==="max")throw r();P.channelCountMode=j,M.channelCountMode=j},get channelInterpretation(){return M.channelInterpretation},set channelInterpretation(j){P.channelInterpretation=j,M.channelInterpretation=j},get coneInnerAngle(){return M.coneInnerAngle},set coneInnerAngle(j){M.coneInnerAngle=j},get coneOuterAngle(){return M.coneOuterAngle},set coneOuterAngle(j){M.coneOuterAngle=j},get coneOuterGain(){return M.coneOuterGain},set coneOuterGain(j){if(j<0||j>1)throw t();M.coneOuterGain=j},get context(){return M.context},get distanceModel(){return M.distanceModel},set distanceModel(j){M.distanceModel=j},get inputs(){return[P]},get maxDistance(){return M.maxDistance},set maxDistance(j){if(j<0)throw new RangeError;M.maxDistance=j},get numberOfInputs(){return M.numberOfInputs},get numberOfOutputs(){return M.numberOfOutputs},get orientationX(){return N.gain},get orientationY(){return R.gain},get orientationZ(){return A.gain},get panningModel(){return M.panningModel},set panningModel(j){M.panningModel=j},get positionX(){return B.gain},get positionY(){return V.gain},get positionZ(){return D.gain},get refDistance(){return M.refDistance},set refDistance(j){if(j<0)throw new RangeError;M.refDistance=j},get rolloffFactor(){return M.rolloffFactor},set rolloffFactor(j){if(j<0)throw new RangeError;M.rolloffFactor=j},addEventListener(...j){return P.addEventListener(j[0],j[1],j[2])},dispatchEvent(...j){return P.dispatchEvent(j[0])},removeEventListener(...j){return P.removeEventListener(j[0],j[1],j[2])}};u!==K.coneInnerAngle&&(K.coneInnerAngle=u),p!==K.coneOuterAngle&&(K.coneOuterAngle=p),d!==K.coneOuterGain&&(K.coneOuterGain=d),g!==K.distanceModel&&(K.distanceModel=g),b!==K.maxDistance&&(K.maxDistance=b),m!==K.orientationX.value&&(K.orientationX.value=m),f!==K.orientationY.value&&(K.orientationY.value=f),_!==K.orientationZ.value&&(K.orientationZ.value=_),v!==K.panningModel&&(K.panningModel=v),w!==K.positionX.value&&(K.positionX.value=w),x!==K.positionY.value&&(K.positionY.value=x),T!==K.positionZ.value&&(K.positionZ.value=T),C!==K.refDistance&&(K.refDistance=C),E!==K.rolloffFactor&&(K.rolloffFactor=E),(O[0]!==1||O[1]!==0||O[2]!==0)&&M.setOrientation(...O),(G[0]!==0||G[1]!==0||G[2]!==0)&&M.setPosition(...G);const st=()=>{P.connect(M),s(P,q,0,0),q.connect(N).connect(I,0,0),q.connect(R).connect(I,0,1),q.connect(A).connect(I,0,2),q.connect(B).connect(I,0,3),q.connect(V).connect(I,0,4),q.connect(D).connect(I,0,5),I.connect(U).connect(h.destination)},kt=()=>{P.disconnect(M),a(P,q,0,0),q.disconnect(N),N.disconnect(I),q.disconnect(R),R.disconnect(I),q.disconnect(A),A.disconnect(I),q.disconnect(B),B.disconnect(I),q.disconnect(V),V.disconnect(I),q.disconnect(D),D.disconnect(I),I.disconnect(U),U.disconnect(h.destination)};return l(ds(K,M),st,kt)},rm=s=>(t,{disableNormalization:e,imag:n,real:i})=>{const o=n instanceof Float32Array?n:new Float32Array(n),r=i instanceof Float32Array?i:new Float32Array(i),a=t.createPeriodicWave(r,o,{disableNormalization:e});if(Array.from(n).length<2)throw s();return a},ii=(s,t,e,n)=>s.createScriptProcessor(t,e,n),am=(s,t)=>(e,n)=>{const i=n.channelCountMode;if(i==="clamped-max")throw t();if(e.createStereoPanner===void 0)return s(e,n);const o=e.createStereoPanner();return St(o,n),bt(o,n,"pan"),Object.defineProperty(o,"channelCountMode",{get:()=>i,set:r=>{if(r!==i)throw t()}}),o},lm=(s,t,e,n,i,o)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},h={...l,oversample:"none"},u=(g,b,m,f)=>{const _=new Float32Array(16385),v=new Float32Array(16385);for(let k=0;k<16385;k+=1){const M=k/16384*c;_[k]=Math.cos(M),v[k]=Math.sin(M)}const w=e(g,{...l,gain:0}),x=n(g,{...h,curve:_}),T=n(g,{...h,curve:a}),C=e(g,{...l,gain:0}),E=n(g,{...h,curve:v});return{connectGraph(){b.connect(w),b.connect(T.inputs===void 0?T:T.inputs[0]),b.connect(C),T.connect(m),m.connect(x.inputs===void 0?x:x.inputs[0]),m.connect(E.inputs===void 0?E:E.inputs[0]),x.connect(w.gain),E.connect(C.gain),w.connect(f,0,0),C.connect(f,0,1)},disconnectGraph(){b.disconnect(w),b.disconnect(T.inputs===void 0?T:T.inputs[0]),b.disconnect(C),T.disconnect(m),m.disconnect(x.inputs===void 0?x:x.inputs[0]),m.disconnect(E.inputs===void 0?E:E.inputs[0]),x.disconnect(w.gain),E.disconnect(C.gain),w.disconnect(f,0,0),C.disconnect(f,0,1)}}},p=(g,b,m,f)=>{const _=new Float32Array(16385),v=new Float32Array(16385),w=new Float32Array(16385),x=new Float32Array(16385),T=Math.floor(16385/2);for(let B=0;B<16385;B+=1)if(B>T){const V=(B-T)/(16384-T)*c;_[B]=Math.cos(V),v[B]=Math.sin(V),w[B]=0,x[B]=1}else{const V=B/(16384-T)*c;_[B]=1,v[B]=0,w[B]=Math.cos(V),x[B]=Math.sin(V)}const C=t(g,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),E=e(g,{...l,gain:0}),k=n(g,{...h,curve:_}),M=e(g,{...l,gain:0}),S=n(g,{...h,curve:v}),I=n(g,{...h,curve:a}),P=e(g,{...l,gain:0}),N=n(g,{...h,curve:w}),R=e(g,{...l,gain:0}),A=n(g,{...h,curve:x});return{connectGraph(){b.connect(C),b.connect(I.inputs===void 0?I:I.inputs[0]),C.connect(E,0),C.connect(M,0),C.connect(P,1),C.connect(R,1),I.connect(m),m.connect(k.inputs===void 0?k:k.inputs[0]),m.connect(S.inputs===void 0?S:S.inputs[0]),m.connect(N.inputs===void 0?N:N.inputs[0]),m.connect(A.inputs===void 0?A:A.inputs[0]),k.connect(E.gain),S.connect(M.gain),N.connect(P.gain),A.connect(R.gain),E.connect(f,0,0),P.connect(f,0,0),M.connect(f,0,1),R.connect(f,0,1)},disconnectGraph(){b.disconnect(C),b.disconnect(I.inputs===void 0?I:I.inputs[0]),C.disconnect(E,0),C.disconnect(M,0),C.disconnect(P,1),C.disconnect(R,1),I.disconnect(m),m.disconnect(k.inputs===void 0?k:k.inputs[0]),m.disconnect(S.inputs===void 0?S:S.inputs[0]),m.disconnect(N.inputs===void 0?N:N.inputs[0]),m.disconnect(A.inputs===void 0?A:A.inputs[0]),k.disconnect(E.gain),S.disconnect(M.gain),N.disconnect(P.gain),A.disconnect(R.gain),E.disconnect(f,0,0),P.disconnect(f,0,0),M.disconnect(f,0,1),R.disconnect(f,0,1)}}},d=(g,b,m,f,_)=>{if(b===1)return u(g,m,f,_);if(b===2)return p(g,m,f,_);throw i()};return(g,{channelCount:b,channelCountMode:m,pan:f,..._})=>{if(m==="max")throw i();const v=s(g,{..._,channelCount:1,channelCountMode:m,numberOfInputs:2}),w=e(g,{..._,channelCount:b,channelCountMode:m,gain:1}),x=e(g,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:f});let{connectGraph:T,disconnectGraph:C}=d(g,b,w,x,v);Object.defineProperty(x.gain,"defaultValue",{get:()=>0}),Object.defineProperty(x.gain,"maxValue",{get:()=>1}),Object.defineProperty(x.gain,"minValue",{get:()=>-1});const E={get bufferSize(){},get channelCount(){return w.channelCount},set channelCount(I){w.channelCount!==I&&(k&&C(),{connectGraph:T,disconnectGraph:C}=d(g,I,w,x,v),k&&T()),w.channelCount=I},get channelCountMode(){return w.channelCountMode},set channelCountMode(I){if(I==="clamped-max"||I==="max")throw i();w.channelCountMode=I},get channelInterpretation(){return w.channelInterpretation},set channelInterpretation(I){w.channelInterpretation=I},get context(){return w.context},get inputs(){return[w]},get numberOfInputs(){return w.numberOfInputs},get numberOfOutputs(){return w.numberOfOutputs},get pan(){return x.gain},addEventListener(...I){return w.addEventListener(I[0],I[1],I[2])},dispatchEvent(...I){return w.dispatchEvent(I[0])},removeEventListener(...I){return w.removeEventListener(I[0],I[1],I[2])}};let k=!1;const M=()=>{T(),k=!0},S=()=>{C(),k=!1};return o(ds(E,v),M,S)}},cm=(s,t,e,n,i,o,r)=>(a,c)=>{const l=a.createWaveShaper();if(o!==null&&o.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);St(l,c);const h=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(h!==null&&h.length<2)throw t();mt(l,{curve:h},"curve"),mt(l,c,"oversample");let u=null,p=!1;return r(l,"curve",b=>()=>b.call(l),b=>m=>(b.call(l,m),p&&(n(m)&&u===null?u=s(a,l):!n(m)&&u!==null&&(u(),u=null)),m)),i(l,()=>{p=!0,n(l.curve)&&(u=s(a,l))},()=>{p=!1,u!==null&&(u(),u=null)})},hm=(s,t,e,n,i)=>(o,{curve:r,oversample:a,...c})=>{const l=o.createWaveShaper(),h=o.createWaveShaper();St(l,c),St(h,c);const u=e(o,{...c,gain:1}),p=e(o,{...c,gain:-1}),d=e(o,{...c,gain:1}),g=e(o,{...c,gain:-1});let b=null,m=!1,f=null;const _={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(x){u.channelCount=x,p.channelCount=x,l.channelCount=x,d.channelCount=x,h.channelCount=x,g.channelCount=x},get channelCountMode(){return l.channelCountMode},set channelCountMode(x){u.channelCountMode=x,p.channelCountMode=x,l.channelCountMode=x,d.channelCountMode=x,h.channelCountMode=x,g.channelCountMode=x},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(x){u.channelInterpretation=x,p.channelInterpretation=x,l.channelInterpretation=x,d.channelInterpretation=x,h.channelInterpretation=x,g.channelInterpretation=x},get context(){return l.context},get curve(){return f},set curve(x){if(x!==null&&x.length<2)throw t();if(x===null)l.curve=x,h.curve=x;else{const T=x.length,C=new Float32Array(T+2-T%2),E=new Float32Array(T+2-T%2);C[0]=x[0],E[0]=-x[T-1];const k=Math.ceil((T+1)/2),M=(T+1)/2-1;for(let S=1;S<k;S+=1){const I=S/k*M,P=Math.floor(I),N=Math.ceil(I);C[S]=P===N?x[P]:(1-(I-P))*x[P]+(1-(N-I))*x[N],E[S]=P===N?-x[T-1-P]:-((1-(I-P))*x[T-1-P])-(1-(N-I))*x[T-1-N]}C[k]=T%2===1?x[k-1]:(x[k-2]+x[k-1])/2,l.curve=C,h.curve=E}f=x,m&&(n(f)&&b===null?b=s(o,u):b!==null&&(b(),b=null))},get inputs(){return[u]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(x){l.oversample=x,h.oversample=x},addEventListener(...x){return u.addEventListener(x[0],x[1],x[2])},dispatchEvent(...x){return u.dispatchEvent(x[0])},removeEventListener(...x){return u.removeEventListener(x[0],x[1],x[2])}};r!==null&&(_.curve=r instanceof Float32Array?r:new Float32Array(r)),a!==_.oversample&&(_.oversample=a);const v=()=>{u.connect(l).connect(d),u.connect(p).connect(h).connect(g).connect(d),m=!0,n(f)&&(b=s(o,u))},w=()=>{u.disconnect(l),l.disconnect(d),u.disconnect(p),p.disconnect(h),h.disconnect(g),g.disconnect(d),m=!1,b!==null&&(b(),b=null)};return i(ds(_,d),v,w)},Gt=()=>new DOMException("","NotSupportedError"),um={numberOfChannels:1},dm=(s,t,e,n,i)=>class extends s{constructor(r,a,c){let l;if(typeof r=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:r,sampleRate:c};else if(typeof r=="object")l=r;else throw new Error("The given parameters are not valid.");const{length:h,numberOfChannels:u,sampleRate:p}={...um,...l},d=n(u,h,p);t(Us,()=>Us(d))||d.addEventListener("statechange",(()=>{let g=0;const b=m=>{this._state==="running"&&(g>0?(d.removeEventListener("statechange",b),m.stopImmediatePropagation(),this._waitForThePromiseToSettle(m)):g+=1)};return b})()),super(d,u),this._length=h,this._nativeOfflineAudioContext=d,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",i(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,rh(this)}))}_waitForThePromiseToSettle(r){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(r):setTimeout(()=>this._waitForThePromiseToSettle(r))}},pm={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},fm=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...pm,...l},p=e(h,u),d=o(h),g=d?n():null,b=c.sampleRate/2;super(c,!1,p,g),this._detune=t(this,d,p.detune,153600,-153600),this._frequency=t(this,d,p.frequency,b,-b),this._nativeOscillatorNode=p,this._onended=null,this._oscillatorNodeRenderer=g,this._oscillatorNodeRenderer!==null&&u.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=u.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeOscillatorNode.onended=l;const h=this._nativeOscillatorNode.onended;this._onended=h!==null&&h===l?c:h}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){is(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),qe(this)&&ti(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},mm=(s,t,e,n,i)=>()=>{const o=new WeakMap;let r=null,a=null,c=null;const l=async(h,u)=>{let p=e(h);const d=Ut(p,u);if(!d){const g={channelCount:p.channelCount,channelCountMode:p.channelCountMode,channelInterpretation:p.channelInterpretation,detune:p.detune.value,frequency:p.frequency.value,periodicWave:r===null?void 0:r,type:p.type};p=t(u,g),a!==null&&p.start(a),c!==null&&p.stop(c)}return o.set(u,p),d?(await s(u,h.detune,p.detune),await s(u,h.frequency,p.frequency)):(await n(u,h.detune,p.detune),await n(u,h.frequency,p.frequency)),await i(h,u,p),p};return{set periodicWave(h){r=h},set start(h){a=h},set stop(h){c=h},render(h,u){const p=o.get(u);return p!==void 0?Promise.resolve(p):l(h,u)}}},gm={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},ym=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...gm,...l},p=e(h,u),d=o(h),g=d?n():null;super(c,!1,p,g),this._nativePannerNode=p,this._orientationX=t(this,d,p.orientationX,qt,Wt),this._orientationY=t(this,d,p.orientationY,qt,Wt),this._orientationZ=t(this,d,p.orientationZ,qt,Wt),this._positionX=t(this,d,p.positionX,qt,Wt),this._positionY=t(this,d,p.positionY,qt,Wt),this._positionZ=t(this,d,p.positionZ,qt,Wt),r(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},bm=(s,t,e,n,i,o,r,a,c,l)=>()=>{const h=new WeakMap;let u=null;const p=async(d,g)=>{let b=null,m=o(d);const f={channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation},_={...f,coneInnerAngle:m.coneInnerAngle,coneOuterAngle:m.coneOuterAngle,coneOuterGain:m.coneOuterGain,distanceModel:m.distanceModel,maxDistance:m.maxDistance,panningModel:m.panningModel,refDistance:m.refDistance,rolloffFactor:m.rolloffFactor},v=Ut(m,g);if("bufferSize"in m)b=n(g,{...f,gain:1});else if(!v){const w={..._,orientationX:m.orientationX.value,orientationY:m.orientationY.value,orientationZ:m.orientationZ.value,positionX:m.positionX.value,positionY:m.positionY.value,positionZ:m.positionZ.value};m=i(g,w)}if(h.set(g,b===null?m:b),b!==null){if(u===null){if(r===null)throw new Error("Missing the native OfflineAudioContext constructor.");const S=new r(6,d.context.length,g.sampleRate),I=t(S,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});I.connect(S.destination),u=(async()=>{const P=await Promise.all([d.orientationX,d.orientationY,d.orientationZ,d.positionX,d.positionY,d.positionZ].map(async(N,R)=>{const A=e(S,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:R===0?1:0});return await a(S,N,A.offset),A}));for(let N=0;N<6;N+=1)P[N].connect(I,0,N),P[N].start(0);return l(S)})()}const w=await u,x=n(g,{...f,gain:1});await c(d,g,x);const T=[];for(let S=0;S<w.numberOfChannels;S+=1)T.push(w.getChannelData(S));let C=[T[0][0],T[1][0],T[2][0]],E=[T[3][0],T[4][0],T[5][0]],k=n(g,{...f,gain:1}),M=i(g,{..._,orientationX:C[0],orientationY:C[1],orientationZ:C[2],positionX:E[0],positionY:E[1],positionZ:E[2]});x.connect(k).connect(M.inputs[0]),M.connect(b);for(let S=128;S<w.length;S+=128){const I=[T[0][S],T[1][S],T[2][S]],P=[T[3][S],T[4][S],T[5][S]];if(I.some((N,R)=>N!==C[R])||P.some((N,R)=>N!==E[R])){C=I,E=P;const N=S/g.sampleRate;k.gain.setValueAtTime(0,N),k=n(g,{...f,gain:0}),M=i(g,{..._,orientationX:C[0],orientationY:C[1],orientationZ:C[2],positionX:E[0],positionY:E[1],positionZ:E[2]}),k.gain.setValueAtTime(1,N),x.connect(k).connect(M.inputs[0]),M.connect(b)}}return b}return v?(await s(g,d.orientationX,m.orientationX),await s(g,d.orientationY,m.orientationY),await s(g,d.orientationZ,m.orientationZ),await s(g,d.positionX,m.positionX),await s(g,d.positionY,m.positionY),await s(g,d.positionZ,m.positionZ)):(await a(g,d.orientationX,m.orientationX),await a(g,d.orientationY,m.orientationY),await a(g,d.orientationZ,m.orientationZ),await a(g,d.positionX,m.positionX),await a(g,d.positionY,m.positionY),await a(g,d.positionZ,m.positionZ)),us(m)?await c(d,g,m.inputs[0]):await c(d,g,m),m};return{render(d,g){const b=h.get(g);return b!==void 0?Promise.resolve(b):p(d,g)}}},vm={disableNormalization:!1},xm=(s,t,e,n)=>class gh{constructor(o,r){const a=t(o),c=n({...vm,...r}),l=s(a,c);return e.add(l),l}static[Symbol.hasInstance](o){return o!==null&&typeof o=="object"&&Object.getPrototypeOf(o)===gh.prototype||e.has(o)}},_m=(s,t)=>(e,n,i)=>(s(n).replay(i),t(n,e,i)),wm=(s,t,e)=>async(n,i,o)=>{const r=s(n);await Promise.all(r.activeInputs.map((a,c)=>Array.from(a).map(async([l,h])=>{const p=await t(l).render(l,i),d=n.context.destination;!e(l)&&(n!==d||!e(n))&&p.connect(o,h,c)})).reduce((a,c)=>[...a,...c],[]))},km=(s,t,e)=>async(n,i,o)=>{const r=t(n);await Promise.all(Array.from(r.activeInputs).map(async([a,c])=>{const h=await s(a).render(a,i);e(a)||h.connect(o,c)}))},Cm=(s,t,e,n)=>i=>s(Us,()=>Us(i))?Promise.resolve(s(n,n)).then(o=>{if(!o){const r=e(i,512,0,1);i.oncomplete=()=>{r.onaudioprocess=null,r.disconnect()},r.onaudioprocess=()=>i.currentTime,r.connect(i.destination)}return i.startRendering()}):new Promise(o=>{const r=t(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});i.oncomplete=a=>{r.disconnect(),o(a.renderedBuffer)},r.connect(i.destination),i.startRendering()}),Em=s=>(t,e)=>{s.set(t,e)},Tm=s=>(t,e)=>s.set(t,e),Sm=(s,t,e,n,i,o,r,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(n(l)).map(h=>e(h).render(h,l)))).then(()=>i(l)).then(h=>(typeof h.copyFromChannel!="function"?(r(h),jr(h)):t(o,()=>o(h))||a(h),s.add(h),h)),Mm={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},Im=(s,t,e,n,i,o)=>class extends s{constructor(a,c){const l=i(a),h={...Mm,...c},u=e(l,h),p=o(l),d=p?n():null;super(a,!1,u,d),this._pan=t(this,p,u.pan)}get pan(){return this._pan}},Am=(s,t,e,n,i)=>()=>{const o=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Ut(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,u)}return o.set(c,l),h?await s(c,a.pan,l.pan):await n(c,a.pan,l.pan),us(l)?await i(a,c,l.inputs[0]):await i(a,c,l),l};return{render(a,c){const l=o.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Nm=s=>()=>{if(s===null)return!1;try{new s({length:1,sampleRate:44100})}catch{return!1}return!0},Pm=(s,t)=>async()=>{if(s===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),n=new t(1,128,44100),i=URL.createObjectURL(e);let o=!1,r=!1;try{await n.audioWorklet.addModule(i);const a=new s(n,"a",{numberOfOutputs:0}),c=n.createOscillator();a.port.onmessage=()=>o=!0,a.onprocessorerror=()=>r=!0,c.connect(a),c.start(0),await n.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(i)}return o&&!r},Rm=(s,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),n=s(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(i=>{e.oncomplete=()=>{n.disconnect(),i(e.currentTime!==0)},e.startRendering()})},Bm=()=>new DOMException("","UnknownError"),Om={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},Dm=(s,t,e,n,i,o,r)=>class extends s{constructor(c,l){const h=i(c),u={...Om,...l},p=e(h,u),g=o(h)?n():null;super(c,!0,p,g),this._isCurveNullified=!1,this._nativeWaveShaperNode=p,r(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},Fm=(s,t,e)=>()=>{const n=new WeakMap,i=async(o,r)=>{let a=t(o);if(!Ut(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=s(r,l)}return n.set(r,a),us(a)?await e(o,r,a.inputs[0]):await e(o,r,a),a};return{render(o,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):i(o,r)}}},Lm=()=>typeof window>"u"?null:window,zm=(s,t)=>e=>{e.copyFromChannel=(n,i,o=0)=>{const r=s(o),a=s(i);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)n[u]=l[u+r]},e.copyToChannel=(n,i,o=0)=>{const r=s(o),a=s(i);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)l[u+r]=n[u]}},Vm=s=>t=>{t.copyFromChannel=(e=>(n,i,o=0)=>{const r=s(o),a=s(i);if(r<t.length)return e.call(t,n,a,r)})(t.copyFromChannel),t.copyToChannel=(e=>(n,i,o=0)=>{const r=s(o),a=s(i);if(r<t.length)return e.call(t,n,a,r)})(t.copyToChannel)},Um=s=>(t,e)=>{const n=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=n),s(t,"buffer",i=>()=>{const o=i.call(t);return o===n?null:o},i=>o=>i.call(t,o===null?n:o))},qm=(s,t)=>(e,n)=>{n.channelCount=1,n.channelCountMode="explicit",Object.defineProperty(n,"channelCount",{get:()=>1,set:()=>{throw s()}}),Object.defineProperty(n,"channelCountMode",{get:()=>"explicit",set:()=>{throw s()}});const i=e.createBufferSource();t(n,()=>{const a=n.numberOfInputs;for(let c=0;c<a;c+=1)i.connect(n,0,c)},()=>i.disconnect(n))},yh=(s,t,e)=>s.copyFromChannel===void 0?s.getChannelData(e)[0]:(s.copyFromChannel(t,e),t[0]),bh=s=>{if(s===null)return!1;const t=s.length;return t%2!==0?s[Math.floor(t/2)]!==0:s[t/2-1]+s[t/2]!==0},oi=(s,t,e,n)=>{let i=s;for(;!i.hasOwnProperty(t);)i=Object.getPrototypeOf(i);const{get:o,set:r}=Object.getOwnPropertyDescriptor(i,t);Object.defineProperty(s,t,{get:e(o),set:n(r)})},jm=s=>({...s,outputChannelCount:s.outputChannelCount!==void 0?s.outputChannelCount:s.numberOfInputs===1&&s.numberOfOutputs===1?[s.channelCount]:Array.from({length:s.numberOfOutputs},()=>1)}),$m=s=>({...s,channelCount:s.numberOfOutputs}),Gm=s=>{const{imag:t,real:e}=s;return t===void 0?e===void 0?{...s,imag:[0,0],real:[0,0]}:{...s,imag:Array.from(e,()=>0),real:e}:e===void 0?{...s,imag:t,real:Array.from(t,()=>0)}:{...s,imag:t,real:e}},vh=(s,t,e)=>{try{s.setValueAtTime(t,e)}catch(n){if(n.code!==9)throw n;vh(s,t,e+1e-7)}},Wm=s=>{const t=s.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},Hm=s=>{const t=s.createBufferSource(),e=s.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},Xm=s=>{const t=s.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},Xr=s=>{const t=s.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},xh=s=>{const t=s.createBuffer(1,1,44100),e=s.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},Yr=s=>{const t=s.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},Ym=s=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(s)}finally{t.close(),e.close()}},Zm=s=>{s.start=(t=>(e=0,n=0,i)=>{const o=s.buffer,r=o===null?n:Math.min(o.duration,n);o!==null&&r>o.duration-.5/s.context.sampleRate?t.call(s,e,0,0):t.call(s,e,r,i)})(s.start)},_h=(s,t)=>{const e=t.createGain();s.connect(e);const n=(i=>()=>{i.call(s,e),s.removeEventListener("ended",n)})(s.disconnect);s.addEventListener("ended",n),ds(s,e),s.stop=(i=>{let o=!1;return(r=0)=>{if(o)try{i.call(s,r)}catch{e.gain.setValueAtTime(0,r)}else i.call(s,r),o=!0}})(s.stop)},ps=(s,t)=>e=>{const n={value:s};return Object.defineProperties(e,{currentTarget:n,target:n}),typeof t=="function"?t.call(s,e):t.handleEvent.call(s,e)},Km=gd(Ln),Qm=wd(Ln),Jm=Bp(ro),wh=new WeakMap,t0=Qp(wh),ve=hp(new Map,new WeakMap),Me=Lm(),kh=If(ve,Pe),Zr=Kp(jt),Dt=wm(jt,Zr,Nn),e0=Sd(kh,dt,Dt),ut=ef(oo),Xe=nm(Me),ct=vf(Xe),Ch=new WeakMap,Eh=$p(ps),ri=Rf(Me),Kr=mf(ri),Qr=gf(Me),Th=yf(Me),qs=Of(Me),wt=Qd(yd(Jc),_d(Km,Qm,ji,Jm,$i,jt,t0,Js,dt,Ln,qe,Nn,Oi),ve,hf(yr,$i,jt,dt,Vs,qe),Pe,ao,Gt,Ap(ji,yr,jt,dt,Vs,ut,qe,ct),Fp(Ch,jt,me),Eh,ut,Kr,Qr,Th,ct,qs),n0=Td(wt,e0,Pe,kh,ut,ct),Jr=new WeakSet,ll=Af(Me),Sh=kp(new Uint32Array(1)),ta=zm(Sh,Pe),ea=Vm(Sh),Mh=Id(Jr,ve,Gt,ll,Xe,Nm(ll),ta,ea),lo=kd(Kt),Ih=km(Zr,ei,Nn),Re=yp(Ih),fs=Pf(lo,ve,Wm,Hm,Xm,Xr,xh,Yr,Zm,Um(oi),_h),Be=_m(Jp(ei),Ih),s0=Pd(Re,fs,dt,Be,Dt),xe=Jd(bd(th),Ch,qr,tp,hd,ud,dd,pd,fd,fr,Kc,ri,vh),i0=Nd(wt,s0,xe,Rt,fs,ut,ct,ps),o0=Ud(wt,qd,Pe,Rt,Bf(Kt,oi),ut,ct,Dt),r0=cp(Re,fh,dt,Be,Dt),zn=Tm(wh),a0=lp(wt,xe,r0,ao,fh,ut,ct,zn),gn=Sf(Ln,Qr),l0=qm(Rt,gn),yn=qf(ri,l0),c0=pp(yn,dt,Dt),h0=dp(wt,c0,yn,ut,ct),u0=gp(si,dt,Dt),d0=mp(wt,u0,si,ut,ct,$m),p0=Gf(lo,fs,Kt,gn),ms=$f(lo,ve,p0,Xr,Yr),f0=wp(Re,ms,dt,Be,Dt),m0=_p(wt,xe,f0,ms,ut,ct,ps),Ah=Wf(Gt,oi),g0=Tp(Ah,dt,Dt),y0=Ep(wt,g0,Ah,ut,ct,zn),b0=Rp(Re,mh,dt,Be,Dt),v0=Pp(wt,xe,b0,mh,ut,ct,zn),Nh=Hf(Gt),x0=Up(Re,Nh,dt,Be,Dt),_0=Vp(wt,xe,x0,Nh,Gt,ut,ct,zn),w0=Yp(Re,Kt,dt,Be,Dt),k0=Xp(wt,xe,w0,Kt,ut,ct),C0=Kf(ao,Rt,ii,Gt),co=Cm(ve,Kt,ii,Rm(Kt,Xe)),E0=cf(fs,dt,Xe,Dt,co),T0=Xf(C0),S0=af(wt,T0,E0,ut,ct,zn),M0=jd(xe,yn,ms,ii,Gt,yh,ct,oi),Ph=new WeakMap,I0=Tf(o0,M0,Eh,ct,Ph,ps),Rh=sm(lo,ve,Xr,xh,Yr,_h),A0=mm(Re,Rh,dt,Be,Dt),N0=fm(wt,xe,Rh,A0,ut,ct,ps),Bh=vp(fs),P0=hm(Bh,Rt,Kt,bh,gn),ho=cm(Bh,Rt,P0,bh,gn,ri,oi),R0=om(ji,Rt,yn,Kt,ii,ho,Gt,$i,yh,gn),Oh=im(R0),B0=bm(Re,yn,ms,Kt,Oh,dt,Xe,Be,Dt,co),O0=ym(wt,xe,Oh,B0,ut,ct,zn),D0=rm(Pe),F0=xm(D0,ut,new WeakSet,Gm),L0=lm(yn,si,Kt,ho,Gt,gn),Dh=am(L0,Gt),z0=Am(Re,Dh,dt,Be,Dt),V0=Im(wt,xe,Dh,z0,ut,ct),U0=Fm(ho,dt,Dt),q0=Dm(wt,Rt,ho,U0,ut,ct,zn),Fh=xf(Me),na=Gp(Me),Lh=new WeakMap,j0=nf(Lh,Xe),$0=Fh?xd(ve,Gt,jp(Me),na,Wp(md),ut,j0,ct,qs,new WeakMap,new WeakMap,Pm(qs,Xe),Me):void 0,G0=bf(Kr,ct),W0=Ip(Jr,ve,Mp,qp,new WeakSet,ut,G0,Ui,Us,ta,ea),zh=rp($0,n0,Mh,i0,a0,h0,d0,m0,y0,W0,v0,_0,k0,S0,I0,N0,O0,F0,V0,q0),H0=_f(wt,Qf,ut,ct),X0=kf(wt,Jf,ut,ct),Y0=Cf(wt,tm,ut,ct),Z0=em(Rt,ct),K0=Ef(wt,Z0,ut),Q0=Vd(zh,Rt,Gt,Bm,H0,X0,Y0,K0,ri),sa=sf(Ph),J0=Cd(sa),Vh=bp(Pe),tg=Op(sa),Uh=Lp(Pe),qh=new WeakMap,eg=Zp(qh,me),ng=Uf(Vh,Pe,Rt,yn,si,ms,Kt,ii,Gt,Uh,na,eg,gn),sg=Ff(Rt,ng,Kt,Gt,gn),ig=op(Re,Vh,fs,yn,si,ms,Kt,tg,Uh,na,dt,qs,Xe,Be,Dt,co),og=tf(Lh),rg=Em(qh),cl=Fh?np(J0,wt,xe,ig,sg,jt,og,ut,ct,qs,jm,rg,Ym,ps):void 0,ag=Sp(Gt,Xe),lg=Sm(Jr,ve,Zr,sa,co,Ui,ta,ea),cg=dm(zh,ve,Rt,ag,lg),hg=uf(oo,Kr),ug=df(Ur,Qr),dg=pf(qr,Th),pg=ff(oo,ct);function le(s){return s===void 0}function tt(s){return s!==void 0}function fg(s){return typeof s=="function"}function We(s){return typeof s=="number"}function An(s){return Object.prototype.toString.call(s)==="[object Object]"&&s.constructor===Object}function mg(s){return typeof s=="boolean"}function se(s){return Array.isArray(s)}function He(s){return typeof s=="string"}function ki(s){return He(s)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(s)}function $(s,t){if(!s)throw new Error(t)}function Ht(s,t,e=1/0){if(!(t<=s&&s<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${s}`)}function jh(s){!s.isOffline&&s.state!=="running"&&uo('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let $h=!1,hl=!1;function ul(s){$h=s}function gg(s){le(s)&&$h&&!hl&&(hl=!0,uo("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let Gh=console;function yg(...s){Gh.log(...s)}function uo(...s){Gh.warn(...s)}function bg(s){return new Q0(s)}function vg(s,t,e){return new cg(s,t,e)}const ee=typeof self=="object"?self:null,xg=ee&&(ee.hasOwnProperty("AudioContext")||ee.hasOwnProperty("webkitAudioContext"));function _g(s,t,e){return $(tt(cl),"AudioWorkletNode only works in a secure context (https or localhost)"),new(s instanceof(ee==null?void 0:ee.BaseAudioContext)?ee==null?void 0:ee.AudioWorkletNode:cl)(s,t,e)}function _e(s,t,e,n){var i=arguments.length,o=i<3?t:n===null?n=Object.getOwnPropertyDescriptor(t,e):n,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")o=Reflect.decorate(s,t,e,n);else for(var a=s.length-1;a>=0;a--)(r=s[a])&&(o=(i<3?r(o):i>3?r(t,e,o):r(t,e))||o);return i>3&&o&&Object.defineProperty(t,e,o),o}function xt(s,t,e,n){function i(o){return o instanceof e?o:new e(function(r){r(o)})}return new(e||(e=Promise))(function(o,r){function a(h){try{l(n.next(h))}catch(u){r(u)}}function c(h){try{l(n.throw(h))}catch(u){r(u)}}function l(h){h.done?o(h.value):i(h.value).then(a,c)}l((n=n.apply(s,t||[])).next())})}class wg{constructor(t,e,n,i){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(i||44100),.001),this.updateInterval=n,this._createClock()}_createWorker(){const t=new Blob([`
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
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),n=new Worker(e);n.onmessage=this._callback.bind(this),this._worker=n}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function Pn(s){return dg(s)}function rn(s){return ug(s)}function Di(s){return pg(s)}function Kn(s){return hg(s)}function kg(s){return s instanceof Mh}function Cg(s,t){return s==="value"||Pn(t)||rn(t)||kg(t)}function ce(s,...t){if(!t.length)return s;const e=t.shift();if(An(s)&&An(e))for(const n in e)Cg(n,e[n])?s[n]=e[n]:An(e[n])?(s[n]||Object.assign(s,{[n]:{}}),ce(s[n],e[n])):Object.assign(s,{[n]:e[n]});return ce(s,...t)}function Eg(s,t){return s.length===t.length&&s.every((e,n)=>t[n]===e)}function F(s,t,e=[],n){const i={},o=Array.from(t);if(An(o[0])&&n&&!Reflect.has(o[0],n)&&(Object.keys(o[0]).some(a=>Reflect.has(s,a))||(ce(i,{[n]:o[0]}),e.splice(e.indexOf(n),1),o.shift())),o.length===1&&An(o[0]))ce(i,o[0]);else for(let r=0;r<e.length;r++)tt(o[r])&&(i[e[r]]=o[r]);return ce(s,i)}function Tg(s){return s.constructor.getDefaults()}function es(s,t){return le(s)?t:s}function zt(s,t){return t.forEach(e=>{Reflect.has(s,e)&&delete s[e]}),s}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class Ye{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||ee&&this.toString()===ee.TONE_DEBUG_CLASS)&&yg(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}Ye.version=Zc;const ia=1e-6;function os(s,t){return s>t+ia}function wr(s,t){return os(s,t)||pe(s,t)}function Xi(s,t){return s+ia<t}function pe(s,t){return Math.abs(s-t)<ia}function Sg(s,t,e){return Math.max(Math.min(s,e),t)}class he extends Ye{constructor(){super(),this.name="Timeline",this._timeline=[];const t=F(he.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if($(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];$(wr(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const n=this._search(t,e);return n!==-1?this._timeline[n]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const n=this._search(t,e);return n+1<this._timeline.length?this._timeline[n+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const n=this._search(t);return n-1>=0?this._timeline[n-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(pe(this._timeline[e].time,t)){for(let n=e;n>=0&&pe(this._timeline[n].time,t);n--)e=n;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&wr(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let n=0;const i=this._timeline.length;let o=i;if(i>0&&this._timeline[i-1][e]<=t)return i-1;for(;n<o;){let r=Math.floor(n+(o-n)/2);const a=this._timeline[r],c=this._timeline[r+1];if(pe(a[e],t)){for(let l=r;l<this._timeline.length;l++){const h=this._timeline[l];if(pe(h[e],t))r=l;else break}return r}else{if(Xi(a[e],t)&&os(c[e],t))return r;os(a[e],t)?o=r:n=r+1}}return-1}_iterate(t,e=0,n=this._timeline.length-1){this._timeline.slice(e,n+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const n=this._search(t);return n!==-1&&this._iterate(e,0,n),this}forEachAfter(t,e){const n=this._search(t);return this._iterate(e,n+1),this}forEachBetween(t,e,n){let i=this._search(t),o=this._search(e);return i!==-1&&o!==-1?(this._timeline[i].time!==t&&(i+=1),this._timeline[o].time===e&&(o-=1),this._iterate(n,i,o)):i===-1&&this._iterate(n,0,o),this}forEachFrom(t,e){let n=this._search(t);for(;n>=0&&this._timeline[n].time>=t;)n--;return this._iterate(e,n+1),this}forEachAtTime(t,e){const n=this._search(t);if(n!==-1&&pe(this._timeline[n].time,t)){let i=n;for(let o=n;o>=0&&pe(this._timeline[o].time,t);o--)i=o;this._iterate(o=>{e(o)},i,n)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const Wh=[];function po(s){Wh.push(s)}function Mg(s){Wh.forEach(t=>t(s))}const Hh=[];function fo(s){Hh.push(s)}function Ig(s){Hh.forEach(t=>t(s))}class ai extends Ye{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(i=>{le(this._events)&&(this._events={}),this._events.hasOwnProperty(i)||(this._events[i]=[]),this._events[i].push(e)}),this}once(t,e){const n=(...i)=>{e(...i),this.off(t,n)};return this.on(t,n),this}off(t,e){return t.split(/\W+/).forEach(i=>{if(le(this._events)&&(this._events={}),this._events.hasOwnProperty(i))if(le(e))this._events[i]=[];else{const o=this._events[i];for(let r=o.length-1;r>=0;r--)o[r]===e&&o.splice(r,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const n=this._events[t].slice(0);for(let i=0,o=n.length;i<o;i++)n[i].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const n=Object.getOwnPropertyDescriptor(ai.prototype,e);Object.defineProperty(t.prototype,e,n)})}dispose(){return super.dispose(),this._events=void 0,this}}class Xh extends ai{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class li extends Xh{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new he,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const n=F(li.getDefaults(),arguments,["context"]);n.context?(this._context=n.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=bg({latencyHint:n.latencyHint}),this._latencyHint=n.latencyHint),this._ticker=new wg(this.emit.bind(this,"tick"),n.clockSource,n.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=n.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(Mg(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,n){return this._context.createBuffer(t,e,n)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,n){return this._context.createPeriodicWave(t,e,n)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return $(Kn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return $(Kn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return $(Kn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){$(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){$(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){$(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){$(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return _g(this.rawContext,t,e)}addAudioWorkletModule(t){return xt(this,void 0,void 0,function*(){$(tt(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return xt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return Kn(this._context)?this._context.resume():Promise.resolve()}close(){return xt(this,void 0,void 0,function*(){Kn(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&Ig(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),n=e.getChannelData(0);for(let o=0;o<n.length;o++)n[o]=t;const i=this._context.createBufferSource();return i.channelCount=1,i.channelCountMode="explicit",i.buffer=e,i.loop=!0,i.start(0),this._constants.set(t,i),i}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const n=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:n+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const n=++this._timeoutIds,i=()=>{const o=this.now();this._timeouts.add({callback:()=>{t(),i()},id:n,time:o+e})};return i(),n}}class Ag extends Xh{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,n){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,n){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return xt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function Z(s,t){se(t)?t.forEach(e=>Z(s,e)):Object.defineProperty(s,t,{enumerable:!0,writable:!1})}function oa(s,t){se(t)?t.forEach(e=>oa(s,e)):Object.defineProperty(s,t,{writable:!0})}const nt=()=>{};class lt extends Ye{constructor(){super(),this.name="ToneAudioBuffer",this.onload=nt;const t=F(lt.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,He(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:nt,onload:nt,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:Pt().sampleRate}set(t){return t instanceof lt?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return xt(this,void 0,void 0,function*(){const e=lt.load(t).then(n=>{this.set(n),this.onload(this)});lt.downloads.push(e);try{yield e}finally{const n=lt.downloads.indexOf(e);lt.downloads.splice(n,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=se(t)&&t[0].length>0,n=e?t.length:1,i=e?t[0].length:t.length,o=Pt(),r=o.createBuffer(n,i,o.sampleRate),a=!e&&n===1?[t]:t;for(let c=0;c<n;c++)r.copyToChannel(a[c],c);return this._buffer=r,this}toMono(t){if(We(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const n=this.numberOfChannels;for(let i=0;i<n;i++){const o=this.toArray(i);for(let r=0;r<o.length;r++)e[r]+=o[r]}e=e.map(i=>i/n),this.fromArray(e)}return this}toArray(t){if(We(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let n=0;n<this.numberOfChannels;n++)e[n]=this.getChannelData(n);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){$(this.loaded,"Buffer is not loaded");const n=Math.floor(t*this.sampleRate),i=Math.floor(e*this.sampleRate);$(n<i,"The start time must be less than the end time");const o=i-n,r=Pt().createBuffer(this.numberOfChannels,o,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)r.copyToChannel(this.getChannelData(a).subarray(n,i),a);return new lt(r)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new lt().fromArray(t)}static fromUrl(t){return xt(this,void 0,void 0,function*(){return yield new lt().load(t)})}static load(t){return xt(this,void 0,void 0,function*(){const e=lt.baseUrl===""||lt.baseUrl.endsWith("/")?lt.baseUrl:lt.baseUrl+"/",n=yield fetch(e+t);if(!n.ok)throw new Error(`could not load url: ${t}`);const i=yield n.arrayBuffer();return yield Pt().decodeAudioData(i)})}static supportsType(t){const e=t.split("."),n=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+n)!==""}static loaded(){return xt(this,void 0,void 0,function*(){for(yield Promise.resolve();lt.downloads.length;)yield lt.downloads[0]})}}lt.baseUrl="";lt.downloads=[];class mo extends li{constructor(){super({clockSource:"offline",context:Di(arguments[0])?arguments[0]:vg(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:Di(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=Di(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return xt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const n=Math.floor(this.sampleRate/128);t&&e%n===0&&(yield new Promise(i=>setTimeout(i,1)))}})}render(){return xt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new lt(e)})}close(){return Promise.resolve()}}const Yh=new Ag;let En=Yh;function Pt(){return En===Yh&&xg&&Ng(new li),En}function Ng(s,t=!1){t&&En.dispose(),Kn(s)?En=new li(s):Di(s)?En=new mo(s):En=s}function Pg(){return En.resume()}if(ee&&!ee.TONE_SILENCE_LOGGING){const t=` * Tone.js v${Zc} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function Zh(s){return Math.pow(10,s/20)}function Rg(s){return 20*(Math.log(s)/Math.LN10)}function Kh(s){return Math.pow(2,s/12)}let go=440;function Bg(){return go}function Og(s){go=s}function Tn(s){return Math.round(Qh(s))}function Qh(s){return 69+12*Math.log2(s/go)}function Jh(s){return go*Math.pow(2,(s-69)/12)}class ra extends Ye{constructor(t,e,n){super(),this.defaultUnits="s",this._val=e,this._units=n,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const n=parseInt(t,10),i=e==="."?1.5:1;return n===1?this._beatsToUnits(this._getTimeSignature())*i:this._beatsToUnits(4/n)*i},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,n)=>{let i=0;return t&&t!=="0"&&(i+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(i+=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(i+=this._beatsToUnits(parseFloat(n)/4)),i},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof ra&&this.fromType(this._val),le(this._val))return this._noArg();if(He(this._val)&&le(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(An(this._val)){let t=0;for(const e in this._val)if(tt(this._val[e])){const n=this._val[e],i=new this.constructor(this.context,e).valueOf()*n;t+=i}return t}if(tt(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return He(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class fe extends ra{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new fe(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const n=new this.constructor(this.context,t).valueOf(),i=this.valueOf(),a=Math.round(i/n)*n-i;return i+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let o=1;o<9;o++){const r=Math.pow(2,o);e.push(r+"n."),e.push(r+"n"),e.push(r+"t")}e.push("0");let n=e[0],i=new fe(this.context,e[0]).toSeconds();return e.forEach(o=>{const r=new fe(this.context,o).toSeconds();Math.abs(r-t)<Math.abs(i-t)&&(n=o,i=r)}),n}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const n=Math.floor(e/this._getTimeSignature());let i=e%1*4;e=Math.floor(e)%this._getTimeSignature();const o=i.toString();return o.length>3&&(i=parseFloat(parseFloat(o).toFixed(3))),[n,e,i].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return Tn(this.toFrequency())}_now(){return this.context.now()}}class Xt extends fe{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return Bg()}static set A4(t){Og(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:Xt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const i=Dg[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?i:Xt.mtof(i)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,n){let i=1;return t&&t!=="0"&&(i*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(i*=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(i*=this._beatsToUnits(parseFloat(n)/4)),i}}})}transpose(t){return new Xt(this.context,this.valueOf()*Kh(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return Tn(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/Xt.A4);let n=Math.round(12*e)+57;const i=Math.floor(n/12);return i<0&&(n+=-12*i),Fg[n%12]+i.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return Jh(t)}static ftom(t){return Tn(t)}}const Dg={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},Fg=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function tu(s,t){return new Xt(Pt(),s,t)}class Bs extends fe{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class Zt extends Ye{constructor(){super();const t=F(Zt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:Pt()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return gg(t),new fe(this.context,t).toSeconds()}toFrequency(t){return new Xt(this.context,t).toFrequency()}toTicks(t){return new Bs(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(n=>{le(t[n])&&delete e[n]}),e}get(){const t=Tg(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const n=this[e];tt(n)&&tt(n.value)&&tt(n.setValueAtTime)?t[e]=n.value:n instanceof Zt?t[e]=n._getPartialProperties(t[e]):se(n)||We(n)||He(n)||mg(n)?t[e]=n:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&tt(this[e])&&(this[e]&&tt(this[e].value)&&tt(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof Zt?this[e].set(t[e]):this[e]=t[e])}),this}}class aa extends he{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,n){return Ht(e,0),this.add(Object.assign({},n,{state:t,time:e})),this}getLastState(t,e){const n=this._search(e);for(let i=n;i>=0;i--){const o=this._timeline[i];if(o.state===t)return o}}getNextState(t,e){const n=this._search(e);if(n!==-1)for(let i=n;i<this._timeline.length;i++){const o=this._timeline[i];if(o.state===t)return o}}}class Q extends Zt{constructor(){const t=F(Q.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,$(tt(t.param)&&(Pn(t.param)||t.param instanceof Q),"param must be an AudioParam");!Pn(t.param);)t.param=t.param._param;this._swappable=tt(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new he(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,tt(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Zt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return tt(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return tt(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return tt(this.maxValue)&&tt(this.minValue)&&Ht(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?Zh(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?Rg(t):t}setValueAtTime(t,e){const n=this.toSeconds(e),i=this._fromType(t);return $(isFinite(i)&&isFinite(n),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(i),this.log(this.units,"setValueAtTime",t,n),this._events.add({time:n,type:"setValueAtTime",value:i}),this._param.setValueAtTime(i,n),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),n=this._events.getAfter(e),i=this._events.get(e);let o=this._initialValue;if(i===null)o=this._initialValue;else if(i.type==="setTargetAtTime"&&(n===null||n.type==="setValueAtTime")){const r=this._events.getBefore(i.time);let a;r===null?a=this._initialValue:a=r.value,i.type==="setTargetAtTime"&&(o=this._exponentialApproach(i.time,a,i.value,i.constant,e))}else if(n===null)o=i.value;else if(n.type==="linearRampToValueAtTime"||n.type==="exponentialRampToValueAtTime"){let r=i.value;if(i.type==="setTargetAtTime"){const a=this._events.getBefore(i.time);a===null?r=this._initialValue:r=a.value}n.type==="linearRampToValueAtTime"?o=this._linearInterpolate(i.time,r,n.time,n.value,e):o=this._exponentialInterpolate(i.time,r,n.time,n.value,e)}else o=i.value;return this._toType(o)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const n=this._fromType(t),i=this.toSeconds(e);return $(isFinite(n)&&isFinite(i),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this._events.add({time:i,type:"linearRampToValueAtTime",value:n}),this.log(this.units,"linearRampToValueAtTime",t,i),this._param.linearRampToValueAtTime(n,i),this}exponentialRampToValueAtTime(t,e){let n=this._fromType(t);n=pe(n,0)?this._minOutput:n,this._assertRange(n);const i=this.toSeconds(e);return $(isFinite(n)&&isFinite(i),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:i,type:"exponentialRampToValueAtTime",value:n}),this.log(this.units,"exponentialRampToValueAtTime",t,i),this._param.exponentialRampToValueAtTime(n,i),this}exponentialRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialRampToValueAtTime(t,n+this.toSeconds(e)),this}linearRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.linearRampToValueAtTime(t,n+this.toSeconds(e)),this}targetRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialApproachValueAtTime(t,n,e),this}exponentialApproachValueAtTime(t,e,n){e=this.toSeconds(e),n=this.toSeconds(n);const i=Math.log(n+1)/Math.log(200);return this.setTargetAtTime(t,e,i),this.cancelAndHoldAtTime(e+n*.9),this.linearRampToValueAtTime(t,e+n),this}setTargetAtTime(t,e,n){const i=this._fromType(t);$(isFinite(n)&&n>0,"timeConstant must be a number greater than 0");const o=this.toSeconds(e);return this._assertRange(i),$(isFinite(i)&&isFinite(o),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:n,time:o,type:"setTargetAtTime",value:i}),this.log(this.units,"setTargetAtTime",t,o,n),this._param.setTargetAtTime(i,o,n),this}setValueCurveAtTime(t,e,n,i=1){n=this.toSeconds(n),e=this.toSeconds(e);const o=this._fromType(t[0])*i;this.setValueAtTime(this._toType(o),e);const r=n/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*i;this.linearRampToValueAtTime(this._toType(c),e+a*r)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return $(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),n=this._fromType(this.getValueAtTime(e));$(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+n);const i=this._events.get(e),o=this._events.getAfter(e);return i&&pe(i.time,e)?o?(this._param.cancelScheduledValues(o.time),this._events.cancel(o.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):o&&(this._param.cancelScheduledValues(o.time),this._events.cancel(o.time),o.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(n),e):o.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(n),e)),this._events.add({time:e,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,e),this}rampTo(t,e=.1,n){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,n):this.linearRampTo(t,e,n),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const n=this._events.get(e);if(n&&n.type==="setTargetAtTime"){const i=this._events.getAfter(n.time),o=i?i.time:e+2,r=(o-e)/10;for(let a=e;a<o;a+=r)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,i=>{i.type==="cancelScheduledValues"?t.cancelScheduledValues(i.time):i.type==="setTargetAtTime"?t.setTargetAtTime(i.value,i.time,i.constant):t[i.type](i.value,i.time)}),this}setParam(t){$(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,n,i,o){return n+(e-n)*Math.exp(-(o-t)/i)}_linearInterpolate(t,e,n,i,o){return e+(i-e)*((o-t)/(n-t))}_exponentialInterpolate(t,e,n,i,o){return e*Math.pow(i/e,(o-t)/(n-t))}}class L extends Zt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return tt(this.input)?Pn(this.input)||this.input instanceof Q?1:this.input.numberOfInputs:0}get numberOfOutputs(){return tt(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return tt(t)&&(t instanceof L||rn(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(n=>{n.channelCount=t.channelCount,n.channelCountMode=t.channelCountMode,n.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();$(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,n=0){return ge(this,t,e,n),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return uo("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,n=0){return eu(this,t,e,n),this}chain(...t){return dn(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),tt(this.input)&&(this.input instanceof L?this.input.dispose():rn(this.input)&&this.input.disconnect()),tt(this.output)&&(this.output instanceof L?this.output.dispose():rn(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function dn(...s){const t=s.shift();s.reduce((e,n)=>(e instanceof L?e.connect(n):rn(e)&&ge(e,n),n),t)}function ge(s,t,e=0,n=0){for($(tt(s),"Cannot connect from undefined node"),$(tt(t),"Cannot connect to undefined node"),(t instanceof L||rn(t))&&$(t.numberOfInputs>0,"Cannot connect to node with no inputs"),$(s.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof L||t instanceof Q;)tt(t.input)&&(t=t.input);for(;s instanceof L;)tt(s.output)&&(s=s.output);Pn(t)?s.connect(t,e):s.connect(t,e,n)}function eu(s,t,e=0,n=0){if(tt(t))for(;t instanceof L;)t=t.input;for(;!rn(s);)tt(s.output)&&(s=s.output);Pn(t)?s.disconnect(t,e):rn(t)?s.disconnect(t,e,n):s.disconnect()}class Y extends L{constructor(){const t=F(Y.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new Q({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),Z(this,"gain")}static getDefaults(){return Object.assign(L.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class rs extends L{constructor(t){super(t),this.onended=nt,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new Y({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const n=this.toSeconds(e);return this._startTime!==-1&&n>=this._startTime&&(this._stopTime===-1||n<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(L.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:nt})}_startGain(t,e=1){$(this._startTime===-1,"Source cannot be started more than once");const n=this.toSeconds(this._fadeIn);return this._startTime=t+n,this._startTime=Math.max(this._startTime,this.context.currentTime),n>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+n):this._gainNode.gain.exponentialApproachValueAtTime(e,t,n)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){$(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const n=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+n),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==nt&&(this.onended(this),this.onended=nt,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),$(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=nt,this}}class la extends rs{constructor(){const t=F(la.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),ge(this._source,this._gainNode),this.offset=new Q({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(rs.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class J extends L{constructor(){const t=F(J.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new la({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(L.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,n=0){return yo(this,t,e,n),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,n){return this._param.exponentialRampTo(t,e,n),this}linearRampTo(t,e,n){return this._param.linearRampTo(t,e,n),this}targetRampTo(t,e,n){return this._param.targetRampTo(t,e,n),this}exponentialApproachValueAtTime(t,e,n){return this._param.exponentialApproachValueAtTime(t,e,n),this}setTargetAtTime(t,e,n){return this._param.setTargetAtTime(t,e,n),this}setValueCurveAtTime(t,e,n,i){return this._param.setValueCurveAtTime(t,e,n,i),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,n){return this._param.rampTo(t,e,n),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function yo(s,t,e,n){(t instanceof Q||Pn(t)||t instanceof J&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof J&&(t.overridden=!0)),ge(s,t,e,n)}class ca extends Q{constructor(){const t=F(ca.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new he(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Q.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,n){e=this.toSeconds(e),this.setRampPoint(e);const i=this._fromType(t),o=this._events.get(e),r=Math.round(Math.max(1/n,1));for(let a=0;a<=r;a++){const c=n*a+e,l=this._exponentialApproach(o.time,o.value,i,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const n=this.toSeconds(e);super.setValueAtTime(t,e);const i=this._events.get(n),o=this._events.previousEvent(i),r=this._getTicksUntilEvent(o,n);return i.ticks=Math.max(r,0),this}linearRampToValueAtTime(t,e){const n=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const i=this._events.get(n),o=this._events.previousEvent(i),r=this._getTicksUntilEvent(o,n);return i.ticks=Math.max(r,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const n=this._fromType(t),i=this._events.get(e),o=Math.round(Math.max((e-i.time)*10,1)),r=(e-i.time)/o;for(let a=0;a<=o;a++){const c=r*a+i.time,l=this._exponentialInterpolate(i.time,i.value,e,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if(le(t.ticks)){const r=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(r,t.time)}const n=this._fromType(this.getValueAtTime(t.time));let i=this._fromType(this.getValueAtTime(e));const o=this._events.get(e);return o&&o.time===e&&o.type==="setValueAtTime"&&(i=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(n+i)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),n=this._events.get(e);return Math.max(this._getTicksUntilEvent(n,e),0)}getDurationOfTicks(t,e){const n=this.toSeconds(e),i=this.getTicksAtTime(e);return this.getTimeOfTick(i+t)-n}getTimeOfTick(t){const e=this._events.get(t,"ticks"),n=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&n&&n.type==="linearRampToValueAtTime"&&e.value!==n.value){const i=this._fromType(this.getValueAtTime(e.time)),r=(this._fromType(this.getValueAtTime(n.time))-i)/(n.time-e.time),a=Math.sqrt(Math.pow(i,2)-2*r*(e.ticks-t)),c=(-i+a)/r,l=(-i-a)/r;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const n=this.toSeconds(e),i=this.toSeconds(t),o=this.getTicksAtTime(n);return this.getTicksAtTime(n+i)-o}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class ha extends J{constructor(){const t=F(ha.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new ca({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(J.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class ua extends Zt{constructor(){const t=F(ua.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new aa,this._tickOffset=new he,this._ticksAtTime=new he,this._secondsAtTime=new he,this.frequency=new ha({context:this.context,units:t.units,value:t.frequency}),Z(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},Zt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const n=this.toSeconds(t);return this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),tt(e)&&this.setTicksAtTime(e,n),this._ticksAtTime.cancel(n),this._secondsAtTime.cancel(n)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const n=this._state.get(e);n&&n.time>0&&(this._tickOffset.cancel(n.time),this._state.cancel(n.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),n=this._state.getLastState("stopped",e),i=this._ticksAtTime.get(e),o={state:"paused",time:e};this._state.add(o);let r=i||n,a=i?i.ticks:0,c=null;return this._state.forEachBetween(r.time,e+this.sampleTime,l=>{let h=r.time;const u=this._tickOffset.get(l.time);u&&u.time>=r.time&&(a=u.ticks,h=u.time),r.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(h),l.time!==o.time&&(c={state:l.state,time:l.time,ticks:a})),r=l}),this._state.remove(o),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),n=this.frequency.timeToTicks(t,e);this.setTicksAtTime(n,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),n={state:"paused",time:t};this._state.add(n);const i=this._secondsAtTime.get(t);let o=i||e,r=i?i.seconds:0,a=null;return this._state.forEachBetween(o.time,t+this.sampleTime,c=>{let l=o.time;const h=this._tickOffset.get(c.time);h&&h.time>=o.time&&(r=h.seconds,l=h.time),o.state==="started"&&c.state!=="started"&&(r+=c.time-l,c.time!==n.time&&(a={state:c.state,time:c.time,seconds:r})),o=c}),this._state.remove(n),a&&this._secondsAtTime.add(a),r}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const n=this._tickOffset.get(e),i=this._state.get(e),o=Math.max(n.time,i.time),r=this.frequency.getTicksAtTime(o)+t-n.ticks;return this.frequency.getTimeOfTick(r)}forEachTickBetween(t,e,n){let i=this._state.get(t);this._state.forEachBetween(t,e,r=>{i&&i.state==="started"&&r.state!=="started"&&this.forEachTickBetween(Math.max(i.time,t),r.time-this.sampleTime,n),i=r});let o=null;if(i&&i.state==="started"){const r=Math.max(i.time,t),a=this.frequency.getTicksAtTime(r),c=this.frequency.getTicksAtTime(i.time),l=a-c;let h=Math.ceil(l)-l;h=pe(h,1)?0:h;let u=this.frequency.getTimeOfTick(a+h);for(;u<e;){try{n(u,Math.round(this.getTicksAtTime(u)))}catch(p){o=p;break}u+=this.frequency.getDurationOfTicks(1,u)}}if(o)throw o;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class bo extends Zt{constructor(){const t=F(bo.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=nt,this._lastUpdate=0,this._state=new aa("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new ua({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,Z(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(Zt.getDefaults(),{callback:nt,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){jh(this.context);const n=this.toSeconds(t);return this.log("start",n),this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),this._tickSource.start(n,e),n<this._lastUpdate&&this.emit("start",n,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const n=this.toSeconds(e),i=this.getTicksAtTime(n);return this._tickSource.getTimeOfTick(i+t,n)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,n=>{switch(n.state){case"started":const i=this._tickSource.getTicksAtTime(n.time);this.emit("start",n.time,i);break;case"stopped":n.time!==0&&this.emit("stop",n.time);break;case"paused":this.emit("pause",n.time);break}}),this._tickSource.forEachTickBetween(t,e,(n,i)=>{this.callback(n,i)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}ai.mixin(bo);class as extends L{constructor(){const t=F(as.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new Q({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),Z(this,"delayTime")}static getDefaults(){return Object.assign(L.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class gs extends L{constructor(){const t=F(gs.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new Y({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,Z(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(L.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class da extends L{constructor(){const t=F(da.getDefaults(),arguments);super(t),this.name="Destination",this.input=new gs({context:this.context}),this.output=new Y({context:this.context}),this.volume=this.input.volume,dn(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(L.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),dn(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}po(s=>{s.destination=new da({context:s})});fo(s=>{s.destination.dispose()});class Lg extends L{constructor(){super(...arguments),this.name="Listener",this.positionX=new Q({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new Q({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new Q({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new Q({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new Q({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new Q({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new Q({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new Q({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new Q({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(L.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}po(s=>{s.listener=new Lg({context:s})});fo(s=>{s.listener.dispose()});class pa extends Ye{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=F(pa.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const n=t.urls[e];this.add(e,n,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:nt,onload:nt,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return $(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,n=nt,i=nt){return He(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new lt(this.baseUrl+e,n,i))):this._buffers.set(t.toString(),new lt(e,n,i)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class Yi extends Xt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return Tn(super._frequencyToUnits(t))}_ticksToUnits(t){return Tn(super._ticksToUnits(t))}_beatsToUnits(t){return Tn(super._beatsToUnits(t))}_secondsToUnits(t){return Tn(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return Jh(this.toMidi())}transpose(t){return new Yi(this.context,this.toMidi()+t)}}class Jn extends Bs{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class zg extends Zt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new he,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}po(s=>{s.draw=new zg({context:s})});fo(s=>{s.draw.dispose()});class Vg extends Ye{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){$(tt(t.time),"Events must have a time property"),$(tt(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Ug(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const n of e)if(n.event===t){this._removeNode(n),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let n,i=null;if(e>0)if(t.left.right===null)n=t.left,n.right=t.right,i=n;else{for(n=t.left.right;n.right!==null;)n=n.right;n.parent&&(n.parent.right=n.left,i=n.parent,n.left=t.left,n.right=t.right)}else if(t.right.left===null)n=t.right,n.left=t.left,i=n;else{for(n=t.right.left;n.left!==null;)n=n.left;n.parent&&(n.parent.left=n.right,i=n.parent,n.left=t.left,n.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=n:t.parent.right=n:this._setRoot(n),i&&this._rebalance(i)}t.dispose()}_rotateLeft(t){const e=t.parent,n=t.isLeftChild(),i=t.right;i&&(t.right=i.left,i.left=t),e!==null?n?e.left=i:e.right=i:this._setRoot(i)}_rotateRight(t){const e=t.parent,n=t.isLeftChild(),i=t.left;i&&(t.left=i.right,i.right=t),e!==null?n?e.left=i:e.right=i:this._setRoot(i)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let n=e[0];for(let i=1;i<e.length;i++)e[i].low>n.low&&(n=e[i]);return n.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(n=>e.push(n)),e.forEach(n=>{n.event&&t(n.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const n=[];this._root.search(t,n),n.forEach(i=>{i.event&&e(i.event)})}return this}forEachFrom(t,e){if(this._root!==null){const n=[];this._root.searchAfter(t,n),n.forEach(i=>{i.event&&e(i.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Ug{constructor(t,e,n){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=n,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class qg extends Ye{constructor(t){super(),this.name="TimelineValue",this._timeline=new he({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class Ie extends L{constructor(){super(F(Ie.getDefaults(),arguments,["context"]))}connect(t,e=0,n=0){return yo(this,t,e,n),this}}class Vn extends Ie{constructor(){const t=F(Vn.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,se(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):fg(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(J.getDefaults(),{length:1024})}setMap(t,e=1024){const n=new Float32Array(e);for(let i=0,o=e;i<o;i++){const r=i/(o-1)*2-1;n[i]=t(r,i)}return this.curve=n,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(n=>n.includes(t));$(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class vo extends Ie{constructor(){const t=F(vo.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new Vn({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(Ie.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class pn{constructor(t,e){this.id=pn._eventId++,this._remainderTime=0;const n=Object.assign(pn.getDefaults(),e);this.transport=t,this.callback=n.callback,this._once=n.once,this.time=Math.floor(n.time),this._remainderTime=n.time-this.time}static getDefaults(){return{callback:nt,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}pn._eventId=0;class fa extends pn{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const n=Object.assign(fa.getDefaults(),e);this.duration=n.duration,this._interval=n.interval,this._nextTick=n.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},pn.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return Xi(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new Jn(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){Xi(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new Jn(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);os(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class xo extends Zt{constructor(){const t=F(xo.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new qg(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new he,this._repeatedEvents=new Vg,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new bo({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),Z(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(Zt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const n=e%(this._swingTicks*2)/(this._swingTicks*2),i=Math.sin(n*Math.PI)*this._swingAmount;t+=new Jn(this.context,this._swingTicks*2/3).toSeconds()*i}ul(!0),this._timeline.forEachAtTime(e,n=>n.invoke(t)),ul(!1)}schedule(t,e){const n=new pn(this,{callback:t,time:new Bs(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}scheduleRepeat(t,e,n,i=1/0){const o=new fa(this,{callback:t,duration:new fe(this.context,i).toTicks(),interval:new fe(this.context,e).toTicks(),time:new Bs(this.context,n).toTicks()});return this._addEvent(o,this._repeatedEvents)}scheduleOnce(t,e){const n=new pn(this,{callback:t,once:!0,time:new Bs(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,n=>this.clear(n.id)),this._repeatedEvents.forEachFrom(e,n=>this.clear(n.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new Jn(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let n;return tt(e)&&(n=this.toTicks(e)),this._clock.start(t,n),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){se(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new fe(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new fe(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new Jn(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new Jn(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),n=this._clock.frequency.timeToTicks(t,e);this.ticks=n}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const n=this._clock.getTicksAtTime(e),i=this._clock.frequency.getDurationOfTicks(Math.ceil(n)-n,e),o=e+i;this.emit("stop",o),this._clock.setTicksAtTime(t,o),this.emit("start",o,this._clock.getSecondsAtTime(o))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),n=this.getTicksAtTime(e),i=t-n%t;return this._clock.nextTickTime(i,e)}}syncSignal(t,e){const n=this.now();let i=this.bpm,o=1/(60/i.getValueAtTime(n)/this.PPQ),r=[];if(t.units==="time"){const c=.015625/o,l=new Y(c),h=new vo(-1),u=new Y(c);i.chain(l,h,u),i=u,o=1/o,r=[l,h,u]}e||(t.getValueAtTime(n)!==0?e=t.getValueAtTime(n)/o:e=0);const a=new Y(e);return i.connect(a),a.connect(t._param),r.push(a),this._syncedSignals.push({initial:t.value,nodes:r,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const n=this._syncedSignals[e];n.signal===t&&(n.nodes.forEach(i=>i.dispose()),n.signal.value=n.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),oa(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}ai.mixin(xo);po(s=>{s.transport=new xo({context:s})});fo(s=>{s.transport.dispose()});class Mt extends L{constructor(t){super(t),this.input=void 0,this._state=new aa("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=nt,this._syncedStop=nt,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new gs({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,Z(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(L.getDefaults(),{mute:!1,onstop:nt,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,n){let i=le(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(i=this._clampToCurrentTime(i),!this._synced&&this._state.getValueAtTime(i)==="started")$(os(i,this._state.get(i).time),"Start time must be strictly greater than previous start time"),this._state.cancel(i),this._state.setStateAtTime("started",i),this.log("restart",i),this.restart(i,e,n);else if(this.log("start",i),this._state.setStateAtTime("started",i),this._synced){const o=this._state.get(i);o&&(o.offset=this.toSeconds(es(e,0)),o.duration=n?this.toSeconds(n):void 0);const r=this.context.transport.schedule(a=>{this._start(a,e,n)},i);this._scheduled.push(r),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>i&&this._syncedStart(this.now(),this.context.transport.seconds)}else jh(this.context),this._start(i,e,n);return this}stop(t){let e=le(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||tt(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const n=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(n)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,n){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,n)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(os(e,0)){const n=this._state.get(e);if(n&&n.state==="started"&&n.time!==e){const i=e-this.toSeconds(n.time);let o;n.duration&&(o=this.toSeconds(n.duration)-i),this._start(t,this.toSeconds(n.offset)+i,o)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=nt,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class ci extends rs{constructor(){const t=F(ci.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,ge(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new Q({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new lt(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(rs.getDefaults(),{url:new lt,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,n,i=1){$(this.buffer.loaded,"buffer is either not set or not loaded");const o=this.toSeconds(t);this._startGain(o,i),this.loop?e=es(e,this.loopStart):e=es(e,0);let r=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;wr(r,a)&&(r=(r-c)%l+c),pe(r,this.buffer.duration)&&(r=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,Xi(r,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(o,r)),tt(n)){let a=this.toSeconds(n);a=Math.max(a,0),this.stop(o+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class Rn extends Mt{constructor(){const t=F(Rn.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(Mt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if($(t in dl,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=dl[this._type];this._source=new ci({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const Hn=44100*5,zo=2,Oe={brown:null,pink:null,white:null},dl={get brown(){if(!Oe.brown){const s=[];for(let t=0;t<zo;t++){const e=new Float32Array(Hn);s[t]=e;let n=0;for(let i=0;i<Hn;i++){const o=Math.random()*2-1;e[i]=(n+.02*o)/1.02,n=e[i],e[i]*=3.5}}Oe.brown=new lt().fromArray(s)}return Oe.brown},get pink(){if(!Oe.pink){const s=[];for(let t=0;t<zo;t++){const e=new Float32Array(Hn);s[t]=e;let n,i,o,r,a,c,l;n=i=o=r=a=c=l=0;for(let h=0;h<Hn;h++){const u=Math.random()*2-1;n=.99886*n+u*.0555179,i=.99332*i+u*.0750759,o=.969*o+u*.153852,r=.8665*r+u*.3104856,a=.55*a+u*.5329522,c=-.7616*c-u*.016898,e[h]=n+i+o+r+a+c+l+u*.5362,e[h]*=.11,l=u*.115926}}Oe.pink=new lt().fromArray(s)}return Oe.pink},get white(){if(!Oe.white){const s=[];for(let t=0;t<zo;t++){const e=new Float32Array(Hn);s[t]=e;for(let n=0;n<Hn;n++)e[n]=Math.random()*2-1}Oe.white=new lt().fromArray(s)}return Oe.white}};function Un(s,t){return xt(this,void 0,void 0,function*(){const e=t/s.context.sampleRate,n=new mo(1,e,s.context.sampleRate);return new s.constructor(Object.assign(s.get(),{frequency:2/e,detune:0,context:n})).toDestination().start(0),(yield n.render()).getChannelData(0)})}class ma extends rs{constructor(){const t=F(ma.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],ge(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new Q({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new Q({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),Z(this,["frequency","detune"])}static getDefaults(){return Object.assign(rs.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class vt extends Mt{constructor(){const t=F(vt.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),Z(this,"frequency"),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Z(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(Mt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),n=new ma({context:this.context,onended:()=>this.onstop(this)});this._oscillator=n,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return vt._periodicWaveCache.find(e=>e.phase===this._phase&&Eg(e.partials,this._partials));{const t=vt._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const n=this._getCachedPeriodicWave();if(tt(n)){const{partials:i,wave:o}=n;this._wave=o,this._partials=i,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[i,o]=this._getRealImaginary(t,this._phase),r=this.context.createPeriodicWave(i,o);this._wave=r,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),vt._periodicWaveCache.push({imag:o,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:i,type:this._type,wave:this._wave}),vt._periodicWaveCache.length>100&&vt._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Ht(t,0);let e=this._type;const n=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(n&&(e=n[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const i=new Float32Array(t);this._partials.forEach((o,r)=>i[r]=o),this._partials=Array.from(i),this.type=this._type}}_getRealImaginary(t,e){let i=2048;const o=new Float32Array(i),r=new Float32Array(i);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,i=a,this._partials.length===0)return[o,r]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),i=a):this._partialCount=0,this._partials=[]}for(let c=1;c<i;++c){const l=2/(c*Math.PI);let h;switch(t){case"sine":h=c<=a?1:0,this._partials[c-1]=h;break;case"square":h=c&1?2*l:0,this._partials[c-1]=h;break;case"sawtooth":h=l*(c&1?1:-1),this._partials[c-1]=h;break;case"triangle":c&1?h=2*(l*l)*(c-1>>1&1?-1:1):h=0,this._partials[c-1]=h;break;case"custom":h=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}h!==0?(o[c]=-h*Math.sin(e*c),r[c]=h*Math.cos(e*c)):(o[c]=0,r[c]=0)}return[o,r]}_inverseFFT(t,e,n){let i=0;const o=t.length;for(let r=0;r<o;r++)i+=t[r]*Math.cos(r*n)+e[r]*Math.sin(r*n);return i}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let n=0;const i=Math.PI*2,o=32;for(let r=0;r<o;r++)n=Math.max(this._inverseFFT(t,e,r/o*i),n);return Sg(-this._inverseFFT(t,e,this._phase)/n,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}vt._periodicWaveCache=[];class ga extends Ie{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new Vn({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class ye extends J{constructor(){const t=F(ye.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new Y({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class _o extends Mt{constructor(){const t=F(_o.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new ga({context:this.context}),this._modulationNode=new Y({context:this.context}),this._carrier=new vt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new vt({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),Z(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(vt.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class hi extends Mt{constructor(){const t=F(hi.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new Y({context:this.context,gain:0}),this._carrier=new vt({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new vt({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new ye({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),Z(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(vt.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class ui extends Mt{constructor(){const t=F(ui.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new Y({context:this.context,gain:0}),this._thresh=new Vn({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new J({context:this.context,units:"audioRange",value:t.width}),this._triangle=new vt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),Z(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(Mt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class wo extends Mt{constructor(){const t=F(wo.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,Z(this,["frequency","detune"])}static getDefaults(){return Object.assign(vt.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,n=t/(this._oscillators.length-1);this._forEach((i,o)=>i.detune.value=e+n*o)}}get count(){return this._oscillators.length}set count(t){if(Ht(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const n=new vt({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):nt});this.type==="custom"&&(n.partials=this._partials),this.frequency.connect(n.frequency),this.detune.connect(n.detune),n.detune.overridden=!1,n.connect(this.output),this._oscillators[e]=n}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,n)=>e.phase=this._phase+n/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class ko extends Mt{constructor(){const t=F(ko.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new ye({context:this.context,value:2}),this._pulse=new ui({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new vt({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),Z(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(Mt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const pl={am:_o,fat:wo,fm:hi,oscillator:vt,pulse:ui,pwm:ko};class fn extends Mt{constructor(){const t=F(fn.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Z(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(vt.getDefaults(),hi.getDefaults(),_o.getDefaults(),wo.getDefaults(),ui.getDefaults(),ko.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=pl[t],n=this.now();if(this._oscillator){const i=this._oscillator;i.stop(n),this.context.setTimeout(()=>i.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(n)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof pl[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&We(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&We(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&He(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return xt(this,arguments,void 0,function*(t=1024){return Un(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class ya extends J{constructor(){super(F(ya.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new Y({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,dn(this._constantSource,this._sum)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class di extends Ie{constructor(){const t=F(di.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new ye({context:this.context,value:t.max-t.min}),this._add=this.output=new ya({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(Ie.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class ba extends Ie{constructor(){super(F(ba.getDefaults(),arguments)),this.name="Zero",this._gain=new Y({context:this.context}),this.output=this._gain,this.input=void 0,ge(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),eu(this.context.getConstant(0),this._gain),this}}class be extends L{constructor(){const t=F(be.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=Q.prototype._fromType,this._toType=Q.prototype._toType,this._is=Q.prototype._is,this._clampValue=Q.prototype._clampValue,this._oscillator=new vt(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new Y({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new J({context:this.context,units:"audioRange",value:0}),this._zeros=new ba({context:this.context}),this._a2g=new ga({context:this.context}),this._scaler=this.output=new di({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),Z(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(vt.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,n=this.max;this._units=t,this.min=e,this.max=n}get state(){return this._oscillator.state}connect(t,e,n){return(t instanceof Q||t instanceof J)&&(this.convert=t.convert,this.units=t.units),yo(this,t,e,n),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function nu(s,t=1/0){const e=new WeakMap;return function(n,i){Reflect.defineProperty(n,i,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(o){Ht(o,s,t),e.set(this,o)}})}}function Ze(s,t=1/0){const e=new WeakMap;return function(n,i){Reflect.defineProperty(n,i,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(o){Ht(this.toSeconds(o),s,t),e.set(this,o)}})}}class Co extends Mt{constructor(){const t=F(Co.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new lt({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(Mt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1,reverse:!1})}load(t){return xt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=nt){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,n){return super.start(t,e,n),this}_start(t,e,n){this._loop?e=es(e,this._loopStart):e=es(e,0);const i=this.toSeconds(e),o=n;n=es(n,Math.max(this._buffer.duration-i,0));let r=this.toSeconds(n);r=r/this._playbackRate,t=this.toSeconds(t);const a=new ci({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+r),this._state.setStateAtTime("stopped",t+r,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&le(o)?a.start(t,i):a.start(t,i,r-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(n=>n.stop(e))}restart(t,e,n){return super.restart(t,e,n),this}_restart(t,e,n){var i;(i=[...this._activeSources].pop())===null||i===void 0||i.stop(t),this._start(t,e,n)}seek(t,e){const n=this.toSeconds(e);if(this._state.getValueAtTime(n)==="started"){const i=this.toSeconds(t);this._stop(n),this._start(n,i)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Ht(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Ht(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),n=this._state.getNextState("stopped",e);n&&n.implicitEnd&&(this._state.cancel(n.time),this._activeSources.forEach(i=>i.cancelStop())),this._activeSources.forEach(i=>{i.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}_e([Ze(0)],Co.prototype,"fadeIn",void 0);_e([Ze(0)],Co.prototype,"fadeOut",void 0);class jg extends Ie{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new Vn({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class Vt extends L{constructor(){const t=F(Vt.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new J({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(L.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(He(t))return t;{let n;for(n in Ci)if(Ci[n][e]===t)return n;return t}}_setCurve(t,e,n){if(He(n)&&Reflect.has(Ci,n)){const i=Ci[n];An(i)?t!=="_decayCurve"&&(this[t]=i[e]):this[t]=i}else if(se(n)&&t!=="_decayCurve")this[t]=n;else throw new Error("Envelope: invalid curve: "+n)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let i=this.toSeconds(this.attack);const o=this.toSeconds(this.decay),r=this.getValueAtTime(t);if(r>0){const a=1/i;i=(1-r)/a}if(i<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,i,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,i,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=r&&r<=a[c]){a=this._attackCurve.slice(c),a[0]=r;break}this._sig.setValueCurveAtTime(a,t,i,e)}if(o&&this.sustain<1){const a=e*this.sustain,c=t+i;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,o+c):this._sig.exponentialApproachValueAtTime(a,c,o)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const n=this.toSeconds(this.release);n<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,n,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,n,t):($(se(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,n,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),this.triggerAttack(e,n),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,n=0){return yo(this,t,e,n),this}asArray(){return xt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,n=new mo(1,e,this.context.sampleRate),i=this.toSeconds(this.attack)+this.toSeconds(this.decay),o=i+this.toSeconds(this.release),r=o*.1,a=o+r,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:n}));return c._sig.toDestination(),c.triggerAttackRelease(e*(i+r)/a,0),(yield n.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}_e([Ze(0)],Vt.prototype,"attack",void 0);_e([Ze(0)],Vt.prototype,"decay",void 0);_e([nu(0,1)],Vt.prototype,"sustain",void 0);_e([Ze(0)],Vt.prototype,"release",void 0);const Ci=(()=>{let t,e;const n=[];for(t=0;t<128;t++)n[t]=Math.sin(t/127*(Math.PI/2));const i=[],o=6.4;for(t=0;t<127;t++){e=t/127;const p=Math.sin(e*(Math.PI*2)*o-Math.PI/2)+1;i[t]=p/10+e*.83}i[127]=1;const r=[],a=5;for(t=0;t<128;t++)r[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const p=Math.pow(e,3)*4+.2,d=Math.cos(p*Math.PI*2*e);l[t]=Math.abs(d*(1-e))}function h(p){const d=new Array(p.length);for(let g=0;g<p.length;g++)d[g]=1-p[g];return d}function u(p){return p.slice(0).reverse()}return{bounce:{In:h(l),Out:l},cosine:{In:n,Out:u(n)},exponential:"exponential",linear:"linear",ripple:{In:i,Out:h(i)},sine:{In:c,Out:h(c)},step:{In:r,Out:h(r)}}})();let Ae=class su extends L{constructor(){const t=F(su.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new gs({context:this.context,volume:t.volume}),this.volume=this._volume.volume,Z(this,"volume")}static getDefaults(){return Object.assign(L.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const n=this["_original_"+t]=this[t];this[t]=(...i)=>{const o=i[e],r=this.context.transport.schedule(a=>{i[e]=a,n.apply(this,i)},o);this._scheduledEvents.push(r)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,n,i){const o=this.toSeconds(n),r=this.toSeconds(e);return this.triggerAttack(t,o,i),this.triggerRelease(o+r),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}};class Ot extends Ae{constructor(){const t=F(Ot.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(Ae.getDefaults(),{detune:0,onsilence:nt,portamento:0})}triggerAttack(t,e,n=1){this.log("triggerAttack",t,e,n);const i=this.toSeconds(e);return this._triggerEnvelopeAttack(i,n),this.setNote(t,i),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const n=this.toSeconds(e),i=t instanceof Xt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(n)>.05){const o=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(i,o,n)}else this.frequency.setValueAtTime(i,n);return this}}_e([Ze(0)],Ot.prototype,"portamento",void 0);class pi extends Vt{constructor(){super(F(pi.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new Y({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class mn extends Ot{constructor(){const t=F(mn.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new fn(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new pi(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),Z(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(Ot.getDefaults(),{envelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(zt(fn.getDefaults(),[...Object.keys(Mt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),i=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+i)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class js extends Ot{constructor(){const t=F(js.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new mn({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new mn({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new J({context:this.context,units:"frequency"}),this.detune=new J({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new ye({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new Y({context:this.context,gain:0}),Z(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(Ot.getDefaults(),{harmonicity:3,oscillator:Object.assign(zt(fn.getDefaults(),[...Object.keys(Mt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(zt(fn.getDefaults(),[...Object.keys(Mt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class Eo extends js{constructor(){super(F(Eo.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new ga({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class Zi extends L{constructor(){const t=F(Zi.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new Q({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new Q({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new Q({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new Q({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(L.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){$(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let r=0;r<t;r++){const c=Math.pow(r/t,2)*19980+20;e[r]=c}const n=new Float32Array(t),i=new Float32Array(t),o=this.context.createBiquadFilter();return o.type=this.type,o.Q.value=this.Q.value,o.frequency.value=this.frequency.value,o.gain.value=this.gain.value,o.getFrequencyResponse(e,n,i),n}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class re extends L{constructor(){const t=F(re.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._filters=[],this._filters=[],this.Q=new J({context:this.context,units:"positive",value:t.Q}),this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.gain=new J({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,Z(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(L.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){$(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(n=>n.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=We(t)?t:parseInt(t,10),n=[-12,-24,-48,-96];let i=n.indexOf(e);$(i!==-1,`rolloff can only be ${n.join(", ")}`),i+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(o=>o.disconnect()),this._filters=new Array(i);for(let o=0;o<i;o++){const r=new Zi({context:this.context});r.type=this._type,this.frequency.connect(r.frequency),this.detune.connect(r.detune),this.Q.connect(r.Q),this.gain.connect(r.gain),this._filters[o]=r}this._internalChannels=this._filters,dn(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new Zi({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),n=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((o,r)=>n[r]*=o)}),e.dispose(),n}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),oa(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class Ki extends Vt{constructor(){const t=F(Ki.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new vo({context:this.context,value:t.exponent}),this._scale=this.output=new di({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(Vt.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Ht(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class Lt extends Ot{constructor(){const t=F(Lt.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new fn(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new re(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new Ki(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new pi(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),Z(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(Ot.getDefaults(),{envelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(zt(re.getDefaults(),Object.keys(L.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(zt(Ki.getDefaults(),Object.keys(L.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(zt(fn.getDefaults(),Object.keys(Mt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),i=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+i)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class an extends Ot{constructor(){const t=F(an.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new Lt(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new Lt(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new ye({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new be({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new Y({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new J({context:this.context,units:"frequency",value:440}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),Z(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return ce(Ot.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:ce(zt(Lt.getDefaults(),Object.keys(Ot.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:ce(zt(Lt.getDefaults(),Object.keys(Ot.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class _t extends js{constructor(){const t=F(_t.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new ye({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(js.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const fl=[1,1.483,1.932,2.546,2.63,3.897];class To extends Ot{constructor(){const t=F(To.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency=new J({context:this.context,units:"frequency"}),this._amplitude=new Y({context:this.context,gain:0}).connect(this.output),this._highpass=new re({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<fl.length;e++){const n=new hi({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):nt,type:"square"});n.connect(this._highpass),this._oscillators[e]=n;const i=new ye({context:this.context,value:fl[e]});this._freqMultipliers[e]=i,this.frequency.chain(i,n.frequency),this.detune.connect(n.detune)}this._filterFreqScaler=new di({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new Vt({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return ce(Ot.getDefaults(),{envelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(n=>n.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(n=>{n.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class qn extends mn{constructor(){const t=F(qn.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,Z(this,["oscillator","envelope"])}static getDefaults(){return ce(Ot.getDefaults(),mn.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const n=this.toSeconds(e),i=this.toFrequency(t instanceof Xt?t.toFrequency():t),o=i*this.octaves;return this.oscillator.frequency.setValueAtTime(o,n),this.oscillator.frequency.exponentialRampToValueAtTime(i,n+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}_e([nu(0)],qn.prototype,"octaves",void 0);_e([Ze(0)],qn.prototype,"pitchDecay",void 0);class So extends Ae{constructor(){const t=F(So.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new Rn(Object.assign({context:this.context},t.noise)),this.envelope=new pi(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(Ae.getDefaults(),{envelope:Object.assign(zt(Vt.getDefaults(),Object.keys(L.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(zt(Rn.getDefaults(),Object.keys(Mt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,n),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const va=new Set;function xa(s){va.add(s)}function iu(s,t){const e=`registerProcessor("${s}", ${t})`;va.add(e)}function $g(){return Array.from(va).join(`
`)}class Gg extends L{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=nt;const e=URL.createObjectURL(new Blob([$g()],{type:"text/javascript"})),n=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(n,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const Wg=`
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
`;xa(Wg);const Hg=`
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
`;xa(Hg);const Xg=`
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
`;xa(Xg);const ou="feedback-comb-filter",Yg=`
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
`;iu(ou,Yg);class _a extends Gg{constructor(){const t=F(_a.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this.delayTime=new Q({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new Q({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),Z(this,["resonance","delayTime"])}_audioWorkletName(){return ou}static getDefaults(){return Object.assign(L.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){dn(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const n=t.parameters.get("feedback");this.resonance.setParam(n)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class wa extends L{constructor(){const t=F(wa.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(L.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),n=1/(2*Math.PI*e);if(this._type==="lowpass"){const i=1/(n*this.context.sampleRate),o=i-1;this._filter=this.context.createIIRFilter([i,0],[1,o])}else{const i=1/(n*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,i])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let o=0;o<t;o++){const a=Math.pow(o/t,2)*19980+20;e[o]=a}const n=new Float32Array(t),i=new Float32Array(t);return this._filter.getFrequencyResponse(e,n,i),n}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class ka extends L{constructor(){const t=F(ka.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new _a({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new wa({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(L.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class je extends Ae{constructor(){const t=F(je.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new Rn({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new ka({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return ce(Ae.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const n=this.toFrequency(t);e=this.toSeconds(e);const i=1/n;return this._lfcf.delayTime.setValueAtTime(i,e),this._noise.start(e),this._noise.stop(e+i*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class rt extends Ae{constructor(){const t=F(rt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=i=>this.releaseAll(i),$(!We(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const n=this._voices.indexOf(this._dummyVoice);this._voices.splice(n,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(Ae.getDefaults(),{maxPolyphony:32,options:{},voice:mn})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(n=>n.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return $(t instanceof Ot,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else uo("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,n){t.forEach(i=>{const o=new Yi(this.context,i).toMidi(),r=this._getNextAvailableVoice();r&&(r.triggerAttack(i,e,n),this._activeVoices.push({midi:o,voice:r,released:!1}),this.log("triggerAttack",i,e))})}_triggerRelease(t,e){t.forEach(n=>{const i=new Yi(this.context,n).toMidi(),o=this._activeVoices.find(({midi:r,released:a})=>r===i&&!a);o&&(o.voice.triggerRelease(e),o.released=!0,this.log("triggerRelease",n,e))})}_scheduleEvent(t,e,n,i){$(!this.disposed,"Synth was already disposed"),n<=this.now()?t==="attack"?this._triggerAttack(e,n,i):this._triggerRelease(e,n):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,n,i)},n-this.now())}triggerAttack(t,e,n){Array.isArray(t)||(t=[t]);const i=this.toSeconds(e);return this._scheduleEvent("attack",t,i,n),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("release",t,n),this}triggerAttackRelease(t,e,n,i){const o=this.toSeconds(n);if(this.triggerAttack(t,o,i),se(e)){$(se(t),"If the duration is an array, the notes must also be an array"),t=t;for(let r=0;r<t.length;r++){const a=e[Math.min(r,e.length-1)],c=this.toSeconds(a);$(c>0,"The duration must be greater than 0"),this.triggerRelease(t[r],o+c)}}else{const r=this.toSeconds(e);$(r>0,"The duration must be greater than 0"),this.triggerRelease(t,o+r)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=zt(t,["onsilence","context"]);return this.options=ce(this.options,e),this._voices.forEach(n=>n.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:n})=>{n.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class Mo extends Ae{constructor(){const t=F(Mo.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(n=>{const i=parseInt(n,10);if($(ki(n)||We(i)&&isFinite(i),`url key is neither a note or midi pitch: ${n}`),ki(n)){const o=new Xt(this.context,n).toMidi();e[o]=t.urls[n]}else We(i)&&isFinite(i)&&(e[i]=t.urls[i])}),this._buffers=new pa({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(Ae.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:nt,onerror:nt,release:.1,urls:{}})}_findClosest(t){let n=0;for(;n<96;){if(this._buffers.has(t+n))return-n;if(this._buffers.has(t-n))return n;n++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,n=1){return this.log("triggerAttack",t,e,n),Array.isArray(t)||(t=[t]),t.forEach(i=>{const o=Qh(new Xt(this.context,i).toFrequency()),r=Math.round(o),a=o-r,c=this._findClosest(r),l=r-c,h=this._buffers.get(l),u=Kh(c+a),p=new ci({url:h,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:u}).connect(this.output);p.start(e,0,h.duration/u,n),se(this._activeSources.get(r))||this._activeSources.set(r,[]),this._activeSources.get(r).push(p),p.onended=()=>{if(this._activeSources&&this._activeSources.has(r)){const d=this._activeSources.get(r),g=d.indexOf(p);g!==-1&&d.splice(g,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(n=>{const i=new Xt(this.context,n).toMidi();if(this._activeSources.has(i)&&this._activeSources.get(i).length){const o=this._activeSources.get(i);e=this.toSeconds(e),o.forEach(r=>{r.stop(e)}),this._activeSources.set(i,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(n=>{for(;n.length;)n.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,n,i=1){const o=this.toSeconds(n);return this.triggerAttack(t,o,i),se(e)?($(se(t),"notes must be an array when duration is array"),t.forEach((r,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(r,o+this.toSeconds(c))})):this.triggerRelease(t,o+this.toSeconds(e)),this}add(t,e,n){if($(ki(t)||isFinite(t),`note must be a pitch or midi: ${t}`),ki(t)){const i=new Xt(this.context,t).toMidi();this._buffers.add(i,e,n)}else this._buffers.add(t,e,n);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}_e([Ze(0)],Mo.prototype,"attack",void 0);_e([Ze(0)],Mo.prototype,"release",void 0);class Io extends L{constructor(){const t=F(Io.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new jg({context:this.context}),this.a=new Y({context:this.context,gain:0}),this.b=new Y({context:this.context,gain:0}),this.output=new Y({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new J({context:this.context,units:"normalRange",value:t.fade}),Z(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",ge(this._split,this.a.gain,0),ge(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(L.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class Ne extends L{constructor(t){super(t),this.name="Effect",this._dryWet=new Io({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new Y({context:this.context}),this.effectReturn=new Y({context:this.context}),this.input=new Y({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],Z(this,"wet")}static getDefaults(){return Object.assign(L.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class ml extends Ne{constructor(t){super(t),this.name="LFOEffect",this._lfo=new be({context:this.context,frequency:t.frequency,amplitude:t.depth}),this.depth=this._lfo.amplitude,this.frequency=this._lfo.frequency,this.type=t.type,Z(this,["frequency","depth"])}static getDefaults(){return Object.assign(Ne.getDefaults(),{frequency:1,type:"sine",depth:1})}start(t){return this._lfo.start(t),this}stop(t){return this._lfo.stop(t),this}sync(){return this._lfo.sync(),this}unsync(){return this._lfo.unsync(),this}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Ca extends ml{constructor(){const t=F(Ca.getDefaults(),arguments,["frequency","baseFrequency","octaves"]);super(t),this.name="AutoFilter",this.filter=new re(Object.assign(t.filter,{context:this.context})),this.connectEffect(this.filter),this._lfo.connect(this.filter.frequency),this.octaves=t.octaves,this.baseFrequency=t.baseFrequency}static getDefaults(){return Object.assign(ml.getDefaults(),{baseFrequency:200,octaves:2.6,filter:{type:"lowpass",rolloff:-12,Q:1}})}get baseFrequency(){return this._lfo.min}set baseFrequency(t){this._lfo.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._lfo.max=this._lfo.min*Math.pow(2,t)}dispose(){return super.dispose(),this.filter.dispose(),this}}class Ea extends L{constructor(){const t=F(Ea.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new Q({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",Z(this,"pan")}static getDefaults(){return Object.assign(L.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const Zg="bit-crusher",Kg=`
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
`;iu(Zg,Kg);class fi extends L{constructor(){const t=F(fi.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(L.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class mi extends L{constructor(){const t=F(mi.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(L.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class ls extends L{constructor(t){super(t),this.name="StereoEffect",this.input=new Y({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new Io({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new fi({context:this.context,channels:2}),this._merge=new mi({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),Z(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),dn(...t),ge(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),dn(...t),ge(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(L.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class gl extends ls{constructor(t){super(t),this.feedback=new J({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new Y({context:this.context}),this._feedbackR=new Y({context:this.context}),this._feedbackSplit=new fi({context:this.context,channels:2}),this._feedbackMerge=new mi({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),Z(this,["feedback"])}static getDefaults(){return Object.assign(ls.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class de extends gl{constructor(){const t=F(de.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new be({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new be({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new as({context:this.context}),this._delayNodeR=new as({context:this.context}),this.frequency=this._lfoL.frequency,Z(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(gl.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class Qi extends Ne{constructor(){const t=F(Qi.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new Vn({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(Ne.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,n=Math.PI/180;this._shaper.setMap(i=>Math.abs(i)<.001?0:(3+e)*i*20*n/(Math.PI+e*Math.abs(i)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class yl extends Ne{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new Y({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,Z(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(Ne.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class Ji extends yl{constructor(){const t=F(Ji.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new as({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),Z(this,"delayTime")}static getDefaults(){return Object.assign(yl.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class to extends ls{constructor(){const t=F(to.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new be({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new be({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new J({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),Z(this,["frequency","Q"])}static getDefaults(){return Object.assign(ls.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const n=[];for(let i=0;i<t;i++){const o=this.context.createBiquadFilter();o.type="allpass",this.Q.connect(o.Q),e.connect(o.frequency),n.push(o)}return n}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class Ft extends Ne{constructor(){const t=F(Ft.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Ht(e,.001),this._decay=e;const n=this.toSeconds(t.preDelay);Ht(n,0),this._preDelay=n,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(Ne.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Ht(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Ht(t,0),this._preDelay=t,this.generate()}generate(){return xt(this,void 0,void 0,function*(){const t=this.ready,e=new mo(2,this._decay+this._preDelay,this.context.sampleRate),n=new Rn({context:e}),i=new Rn({context:e}),o=new mi({context:e});n.connect(o,0,0),i.connect(o,0,1);const r=new Y({context:e}).toDestination();o.connect(r),n.start(0),i.start(0),r.gain.setValueAtTime(0,0),r.gain.setValueAtTime(1,this._preDelay),r.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(nt),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class Ta extends ls{constructor(){const t=F(Ta.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new be({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new be({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new Y({context:this.context}),this._amplitudeR=new Y({context:this.context}),this.frequency=new J({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new J({context:this.context,value:t.depth,units:"normalRange"}),Z(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(ls.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Os extends Ne{constructor(){const t=F(Os.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new as({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new be({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,Z(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(Ne.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Sa extends L{constructor(){const t=F(Sa.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new Y({context:this.context}),this._split=new fi({context:this.context,channels:t.channels}),this.input.connect(this._split),Ht(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(L.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const n=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(n):this._type==="waveform"&&t.getFloatTimeDomainData(n)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,n)=>{e.fftSize=t*2,this._buffers[n]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){$(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class $s extends L{constructor(){super(F($s.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new Sa({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class Ma extends $s{constructor(){const t=F(Ma.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(L.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?Zh(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return $(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class Ia extends $s{constructor(){const t=F(Ia.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign($s.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class Ct extends L{constructor(){const t=F(Ct.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new Y({context:this.context}),Ct._allSolos.has(this.context)||Ct._allSolos.set(this.context,new Set),Ct._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(L.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),Ct._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){Ct._soloed.has(this.context)||Ct._soloed.set(this.context,new Set),Ct._soloed.get(this.context).add(this)}_removeSolo(){Ct._soloed.has(this.context)&&Ct._soloed.get(this.context).delete(this)}_isSoloed(){return Ct._soloed.has(this.context)&&Ct._soloed.get(this.context).has(this)}_noSolos(){return!Ct._soloed.has(this.context)||Ct._soloed.has(this.context)&&Ct._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),Ct._allSolos.get(this.context).delete(this),this._removeSolo(),this}}Ct._allSolos=new Map;Ct._soloed=new Map;class Aa extends L{constructor(){const t=F(Aa.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new Ea({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new gs({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,Z(this,["pan","volume"])}static getDefaults(){return Object.assign(L.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class sn extends L{constructor(){const t=F(sn.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new Ct({solo:t.solo,context:this.context}),this._panVol=this.output=new Aa({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),Z(this,["pan","volume"])}static getDefaults(){return Object.assign(L.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return sn.buses.has(t)||sn.buses.set(t,new Y({context:this.context})),sn.buses.get(t)}send(t,e=0){const n=this._getBus(t),i=new Y({context:this.context,units:"decibels",gain:e});return this.connect(i),i.connect(n),i}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}sn.buses=new Map;class ke extends L{constructor(){const t=F(ke.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new Q({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new Q({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new Q({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new Q({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new Q({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),Z(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(L.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class Na extends L{constructor(){const t=F(Na.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new ke({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,Z(this,"threshold")}static getDefaults(){return Object.assign(L.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}class Pa extends L{constructor(){const t=F(Pa.getDefaults(),arguments,["url","onload"]);super(t),this.name="Convolver",this._convolver=this.context.createConvolver(),this._buffer=new lt(t.url,e=>{this.buffer=e,t.onload()}),this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._buffer.loaded&&(this.buffer=this._buffer),this.normalize=t.normalize,this.input.chain(this._convolver,this.output)}static getDefaults(){return Object.assign(L.getDefaults(),{normalize:!0,onload:nt})}load(t){return xt(this,void 0,void 0,function*(){this.buffer=yield this._buffer.load(t)})}get buffer(){return this._buffer.length?this._buffer:null}set buffer(t){t&&this._buffer.set(t),this._convolver.buffer&&(this.input.disconnect(),this._convolver.disconnect(),this._convolver=this.context.createConvolver(),this.input.chain(this._convolver,this.output));const e=this._buffer.get();this._convolver.buffer=e||null}get normalize(){return this._convolver.normalize}set normalize(t){this._convolver.normalize=t}dispose(){return super.dispose(),this._buffer.dispose(),this._convolver.disconnect(),this}}function ru(){return Pt().now()}Pt().transport;function Tt(){return Pt().transport}Pt().destination;Pt().destination;function Ei(){return Pt().destination}Pt().listener;Pt().draw;function bl(){return Pt().draw}Pt();var _s=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,Qg=`precision highp float;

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
}`,vl=`precision highp float;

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
}`,Jg=`precision highp float;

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
}`,t1=`precision highp float;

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
}`,e1=`precision highp float;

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
}`,n1=`precision highp float;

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
}`,s1=`precision highp float;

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
}`,i1=`precision highp float;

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
}`,o1=`precision highp float;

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
  return color;
}

float starField(vec2 p, float scale, float threshold) {
  vec2 cell = floor(p * scale);
  vec2 frac = fract(p * scale);

  float h = hash21(cell);
  vec2 offset = hash22(cell);

  
  vec2 starPos = offset;
  float dist = length(frac - starPos);

  
  float star = 0.0;
  if (h > threshold) {
    
    float brightness = smoothstep(0.05, 0.0, dist) * (0.5 + 0.5 * h);
    
    float twinkle = 0.7 + 0.3 * sin(u_time * (1.0 + h * 3.0) + h * 6.28);
    star = brightness * twinkle;
  }
  return star;
}

float constellationLine(vec2 p, vec2 a, vec2 b, float width) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float dist = length(pa - ba * t);
  return smoothstep(width, 0.0, dist);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  float orbitAngle = u_time * 0.02 + u_juliaC.x * 0.5;
  float ca = cos(orbitAngle);
  float sa = sin(orbitAngle);
  p = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);

  
  vec3 bg = u_interiorColor * (0.8 + 0.2 * (1.0 - length(uv - 0.5)));
  
  float nebula1 = fbm(p * 2.0 + u_time * 0.01);
  float nebula2 = fbm(p * 3.0 - u_time * 0.015 + 3.14);
  vec3 nebulaColor1 = palette(u_colorShift + nebula1 * 0.3) * 0.15;
  vec3 nebulaColor2 = palette(u_colorShift + 0.5 + nebula2 * 0.3) * 0.08;
  bg += nebulaColor1 * smoothstep(0.3, 0.7, nebula1);
  bg += nebulaColor2 * smoothstep(0.4, 0.8, nebula2);

  vec3 color = bg;

  
  float stars = 0.0;
  stars += starField(p, 8.0, 0.92) * 0.6;   
  stars += starField(p, 16.0, 0.88) * 0.4;  
  stars += starField(p, 32.0, 0.85) * 0.25; 
  stars += starField(p, 64.0, 0.82) * 0.15; 

  
  stars *= 1.0 + u_audioEnergy * 1.5;

  
  vec3 starColor = mix(vec3(1.0), palette(u_colorShift + hash21(floor(p * 8.0)) * u_colorCycles), 0.3);
  color += starColor * stars;

  
  float lineGlow = 0.0;
  float gridScale = 4.0;
  vec2 cellId = floor(p * gridScale);

  
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 cell1 = cellId + vec2(float(dx), float(dy));
      float h1 = hash21(cell1);
      if (h1 < 0.7) continue; 

      vec2 starPos1 = (cell1 + hash22(cell1)) / gridScale;

      
      for (int ny = -1; ny <= 1; ny++) {
        for (int nx = -1; nx <= 1; nx++) {
          if (dx == 0 && dy == 0 && nx == 0 && ny == 0) continue;
          vec2 cell2 = cell1 + vec2(float(nx), float(ny));
          float h2 = hash21(cell2);
          if (h2 < 0.7) continue;

          
          float connHash = hash21(cell1 * 13.37 + cell2 * 7.13);
          if (connHash < 0.55) continue;

          vec2 starPos2 = (cell2 + hash22(cell2)) / gridScale;

          
          float lineWidth = 0.003 / u_zoom * (1.0 + u_audioBass * 0.5);
          float line = constellationLine(p, starPos1, starPos2, lineWidth);

          
          float dist = length(starPos2 - starPos1);
          line *= smoothstep(0.8, 0.2, dist); 
          lineGlow += line * 0.3;
        }
      }
    }
  }

  
  vec3 lineColor = u_glowColor * 1.5 + palette(u_colorShift) * 0.3;
  color += lineColor * lineGlow * (0.6 + u_audioBass * 0.4);

  
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 cell = cellId + vec2(float(dx), float(dy));
      float h = hash21(cell);
      if (h < 0.7) continue;

      vec2 starPos = (cell + hash22(cell)) / gridScale;
      float dist = length(p - starPos);

      
      float haloSize = 0.02 / u_zoom * (1.0 + u_audioEnergy * 2.0);
      float halo = smoothstep(haloSize, 0.0, dist);
      float coreGlow = exp(-dist * dist * 8000.0 * u_zoom * u_zoom);

      vec3 haloColor = palette(u_colorShift + h * u_colorCycles);
      color += haloColor * halo * 0.4;
      color += vec3(1.0, 0.95, 0.9) * coreGlow * (0.8 + u_audioEnergy);
    }
  }

  
  color += u_glowColor * u_audioBass * 0.08;

  
  color = clamp(color, vec3(0.0), vec3(1.5));

  gl_FragColor = vec4(color, 1.0);
}`,r1=`precision highp float;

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
  return color;
}

float terrainHeight(vec2 p) {
  
  float h = fbm(p * 0.8 + u_center * 0.5) * 0.6;

  
  float ridge1 = abs(sin(p.x * 2.0 + u_time * 0.1 + u_juliaC.x * 3.0));
  float ridge2 = abs(sin(p.x * 4.0 - u_time * 0.15 + u_juliaC.y * 2.0));
  h += ridge1 * 0.2 * (0.5 + u_audioBass * 1.5);
  h += ridge2 * 0.1 * (0.5 + u_audioEnergy * 1.0);

  
  float peaks = noise2d(p * 3.0 + u_time * 0.05);
  h += pow(peaks, 3.0) * 0.4 * u_audioEnergy;

  return h;
}

vec2 raymarchTerrain(vec2 origin, vec2 dir, float maxDist) {
  float t = 0.0;
  float lastH = 0.0;
  float lastY = 0.0;

  for (int i = 0; i < 80; i++) {
    if (t > maxDist) break;

    vec2 pos = origin + dir * t;
    float h = terrainHeight(vec2(pos.x, t * 0.5));

    
    float rayY = origin.y + dir.y * t;

    if (rayY < h) {
      
      float ratio = (lastY - lastH) / ((lastY - lastH) - (rayY - h));
      float tHit = t - (1.0 - ratio) * 0.5;
      return vec2(tHit, h);
    }

    lastH = h;
    lastY = rayY;
    
    t += max(0.5, (rayY - h) * 0.4);
  }

  return vec2(-1.0, 0.0); 
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;

  
  float camHeight = 1.2 + u_center.y * 0.3;
  float camPitch = -0.15 + (uv.y - 0.5) * 0.8;
  float camYaw = (uv.x - 0.5) * aspect * 0.8 + u_center.x * 0.5;

  
  vec2 rayOrigin = vec2(u_time * 0.03, camHeight);
  vec2 rayDir = normalize(vec2(camYaw, camPitch));

  
  float skyGrad = smoothstep(-0.1, 0.5, uv.y);
  vec3 skyBottom = u_interiorColor * 1.5;
  vec3 skyTop = palette(u_colorShift) * 0.3 + vec3(0.02, 0.01, 0.05);
  vec3 color = mix(skyBottom, skyTop, skyGrad);

  
  float horizonGlow = exp(-abs(uv.y - 0.4) * 8.0);
  color += u_glowColor * horizonGlow * 0.6 * (1.0 + u_audioBass * 0.5);

  
  if (uv.y > 0.45) {
    vec2 starUV = uv * vec2(aspect, 1.0) * 20.0;
    float starHash = hash21(floor(starUV));
    vec2 starFrac = fract(starUV);
    vec2 starPos = hash22(floor(starUV));
    float starDist = length(starFrac - starPos);
    if (starHash > 0.92) {
      float twinkle = 0.6 + 0.4 * sin(u_time * 2.0 + starHash * 6.28);
      color += vec3(1.0) * smoothstep(0.08, 0.0, starDist) * twinkle * (uv.y - 0.45) * 3.0;
    }
  }

  
  for (int layer = 0; layer < 4; layer++) {
    float depth = float(layer) + 1.0;
    float layerScale = 1.0 / depth;

    
    float xCoord = uv.x * aspect * (2.0 + depth * 0.5) + u_time * 0.01 * layerScale + u_center.x * depth * 0.1;

    
    float audioMod = 0.0;
    if (layer == 0) audioMod = u_audioBass * 0.3;
    else if (layer == 1) audioMod = u_audioEnergy * 0.2;
    else audioMod = u_audioEnergy * 0.1;

    
    float mountainH = 0.0;
    mountainH += noise2d(vec2(xCoord * 0.5, depth)) * 0.5;
    mountainH += noise2d(vec2(xCoord * 1.0, depth + 3.14)) * 0.25;
    mountainH += noise2d(vec2(xCoord * 2.0, depth + 6.28)) * 0.125;
    
    mountainH += audioMod;

    
    float baseY = 0.15 + float(layer) * 0.06; 
    float mountainY = baseY + mountainH * (0.2 + layerScale * 0.1);

    
    if (uv.y < mountainY) {
      
      float brightness = 1.0 - float(layer) * 0.2;
      vec3 mountainColor = palette(u_colorShift + float(layer) * 0.15 * u_colorCycles) * brightness * 0.6;

      
      float edgeDist = mountainY - uv.y;
      float edgeGlow = exp(-edgeDist * 30.0) * 0.5;
      vec3 edgeColor = u_glowColor * (1.0 + u_audioBass * 2.0);

      
      float bodyGrad = smoothstep(0.0, 0.3, edgeDist);
      mountainColor = mix(mountainColor * 1.3, u_interiorColor * 0.5, bodyGrad);

      
      color = mountainColor + edgeColor * edgeGlow;

      
      float lineFreq = 40.0 + float(layer) * 10.0;
      float lines = sin(uv.y * lineFreq + u_time * 2.0) * 0.5 + 0.5;
      lines = pow(lines, 8.0);
      color += palette(u_colorShift + 0.3) * lines * audioMod * 0.5;
    }
  }

  
  float barRegion = smoothstep(0.15, 0.0, uv.y);
  if (barRegion > 0.0) {
    
    float barX = uv.x * 8.0;
    float barIdx = floor(barX);
    float barFrac = fract(barX);

    
    float barWidth = smoothstep(0.0, 0.05, barFrac) * smoothstep(1.0, 0.95, barFrac);

    
    float bandHash = hash21(vec2(barIdx, 0.0));
    float bandHeight = 0.03 + bandHash * 0.05;
    
    float bassInfluence = max(0.0, 1.0 - barIdx / 4.0);
    float trebleInfluence = max(0.0, (barIdx - 3.0) / 4.0);
    bandHeight += u_audioBass * 0.08 * bassInfluence;
    bandHeight += u_audioEnergy * 0.05 * trebleInfluence;
    
    bandHeight += sin(u_time * 3.0 + barIdx * 0.7) * 0.01;

    if (uv.y < bandHeight) {
      float barGrad = uv.y / bandHeight;
      vec3 barColor = palette(u_colorShift + barIdx / 8.0 * u_colorCycles);
      barColor *= (0.5 + barGrad * 0.8);
      
      float topGlow = exp(-abs(uv.y - bandHeight) * 80.0);
      barColor += u_glowColor * topGlow * 2.0;

      color = mix(color, barColor, barWidth * 0.8);
    }
  }

  
  color *= 1.0 + u_audioEnergy * 0.2;

  gl_FragColor = vec4(color, 1.0);
}`,a1=`precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_scene;
uniform sampler2D u_bloom;     
uniform sampler2D u_feedback;  
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_bloomIntensity;
uniform float u_vignetteStrength;
uniform float u_chromaticAmount;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform float u_trailAmount;       
uniform float u_anamorphicStreak;  

uniform vec3 u_flashColor;
uniform float u_flashIntensity;
uniform vec2 u_rippleCenter;
uniform float u_rippleAmount;

uniform int u_symmetryMode;    
uniform float u_symmetryAmount; 

uniform vec2 u_gravityPoint;    
uniform float u_gravityStrength; 

uniform float u_shatterAmount;  

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 acesToneMap(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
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

  
  
  if (u_gravityStrength > 0.001) {
    vec2 toGravity = u_gravityPoint - uv;
    float gDist = length(toGravity);
    
    float pull = u_gravityStrength * 0.15 / (gDist * gDist + 0.05);
    pull = min(pull, 0.08); 
    uv += normalize(toGravity + 0.0001) * pull;
  }

  
  
  if (u_shatterAmount > 0.002) {
    
    float cellScale = mix(4.0, 12.0, u_shatterAmount); 
    vec2 cell = floor(uv * cellScale);
    vec2 cellCenter = (cell + 0.5) / cellScale;
    
    vec2 cellHash = fract(sin(vec2(
      dot(cell, vec2(127.1, 311.7)),
      dot(cell, vec2(269.5, 183.3))
    )) * 43758.5453);
    
    vec2 shardDir = cellCenter - 0.5;
    float shardMag = u_shatterAmount * 0.03 * (0.5 + cellHash.x);
    uv += shardDir * shardMag;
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

  
  
  if (u_trailAmount > 0.001) {
    vec3 prev = texture2D(u_feedback, v_uv).rgb;
    color = mix(color, prev, u_trailAmount);
  }

  
  
  float bloom = u_bloomIntensity * (1.0 + u_audioEnergy * 0.3);
  if (bloom > 0.01) {
    vec3 bloomColor = texture2D(u_bloom, uv).rgb;
    color += bloomColor * bloom;
  }

  
  
  if (u_anamorphicStreak > 0.001) {
    vec3 streak = vec3(0.0);
    float totalWeight = 0.0;
    
    for (float i = -4.0; i <= 4.0; i += 1.0) {
      float w = exp(-abs(i) * 0.5);
      vec2 sampleUV = uv + vec2(i * texel.x * 8.0, 0.0);
      vec3 s = texture2D(u_bloom, sampleUV).rgb;
      streak += s * w;
      totalWeight += w;
    }
    streak /= totalWeight;
    color += streak * u_anamorphicStreak;
  }

  
  float vignette = u_vignetteStrength;
  float vig = 1.0 - dist * dist * vignette * 2.0;
  vig = clamp(vig, 0.0, 1.0);
  color *= vig;

  
  float grain = hash(uv * u_resolution + mod(u_time, 10.0) * 3.0) * 0.04 - 0.02;
  color += grain;

  
  if (u_shatterAmount > 0.002) {
    float cellScale2 = mix(4.0, 12.0, u_shatterAmount);
    vec2 cellFract2 = fract(uv * cellScale2);
    float edgeLine = smoothstep(0.02, 0.05, min(cellFract2.x, cellFract2.y));
    edgeLine = min(edgeLine, smoothstep(0.02, 0.05, min(1.0 - cellFract2.x, 1.0 - cellFract2.y)));
    
    color *= mix(0.3, 1.0, edgeLine);
    
    color += vec3(0.8, 0.6, 0.3) * (1.0 - edgeLine) * u_shatterAmount * 0.5;
  }

  
  
  if (u_flashIntensity > 0.001) {
    color = mix(color, u_flashColor, u_flashIntensity);
  }

  
  
  color = acesToneMap(color);

  gl_FragColor = vec4(color, 1.0);
}`,l1=`precision mediump float;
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
}`,c1=`precision highp float;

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
}`;const h1=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class u1{constructor(t){y(this,"gl");y(this,"canvas");y(this,"programs",new Map);y(this,"activeMode","julia");y(this,"animationId",null);y(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:h1.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"rdFBOs",[]);y(this,"rdTextures",[]);y(this,"rdPingPong",0);y(this,"rdSimProgram",null);y(this,"rdInitialized",!1);y(this,"postFBO",null);y(this,"postTexture",null);y(this,"postProgram",null);y(this,"postInitialized",!1);y(this,"bloomFBOs",[]);y(this,"bloomTextures",[]);y(this,"bloomProgram",null);y(this,"bloomInitialized",!1);y(this,"feedbackFBO",null);y(this,"feedbackTexture",null);y(this,"feedbackInitialized",!1);y(this,"layerFBOs",[]);y(this,"layerTextures",[]);y(this,"compositeProgram",null);y(this,"layerInitialized",!1);y(this,"vertexBuffer",null);y(this,"beforePostProcessCb",null);y(this,"resizeListener",()=>this.resize());y(this,"contextLost",!1);y(this,"contextLostListener",t=>this.handleContextLost(t));y(this,"contextRestoredListener",()=>this.handleContextRestored());y(this,"onContextRestoredCb",null);this.canvas=t;const e=t.getContext("webgl",{preserveDrawingBuffer:!0});if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener),t.addEventListener("webglcontextlost",this.contextLostListener),t.addEventListener("webglcontextrestored",this.contextRestoredListener)}handleContextLost(t){t.preventDefault(),this.contextLost=!0,console.warn("[FractalRenderer] WebGL context lost")}handleContextRestored(){console.info("[FractalRenderer] WebGL context restored — reinitializing resources"),this.programs.clear(),this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1,this.postFBO=null,this.postTexture=null,this.postProgram=null,this.postInitialized=!1,this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram=null,this.bloomInitialized=!1,this.feedbackFBO=null,this.feedbackTexture=null,this.feedbackInitialized=!1,this.layerFBOs=[],this.layerTextures=[],this.compositeProgram=null,this.layerInitialized=!1,this.vertexBuffer=null,this.setupGeometry(),this.resize(),this.contextLost=!1,this.onContextRestoredCb&&this.onContextRestoredCb()}setOnContextRestored(t){this.onContextRestoredCb=t}isContextLost(){return this.contextLost}getFragmentSource(t){switch(t){case"mandelbrot":return Qg;case"julia":return vl;case"domain-warp":return Jg;case"voronoi":return t1;case"flow-field":return e1;case"kaleidoscope":return n1;case"reaction-diffusion":return s1;case"constellation":return o1;case"eq-landscape":return r1;default:return console.warn(`Unknown visualization mode: ${t}, falling back to julia`),vl}}getProgram(t){const e=this.programs.get(t);if(e)return e;const n=this.getFragmentSource(t),i=this.createProgram(_s,n);return this.programs.set(t,i),i}createShader(t,e){const n=this.gl,i=n.createShader(t);if(n.shaderSource(i,e),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS)){const o=n.getShaderInfoLog(i);throw n.deleteShader(i),new Error(`Shader compile error: ${o}`)}return i}createProgram(t,e){const n=this.gl,i=this.createShader(n.VERTEX_SHADER,t),o=this.createShader(n.FRAGMENT_SHADER,e),r=n.createProgram();if(n.attachShader(r,i),n.attachShader(r,o),n.linkProgram(r),n.deleteShader(i),n.deleteShader(o),!n.getProgramParameter(r,n.LINK_STATUS)){const l=n.getProgramInfoLog(r);throw n.deleteProgram(r),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=n.getUniformLocation(r,l);return{program:r,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,n=this.canvas.clientHeight*t;e===0||n===0||(this.canvas.width=e,this.canvas.height=n,this.gl.viewport(0,0,e,n),this.rdInitialized&&(this.cleanupReactionDiffusionFBOs(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessingFBOs(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloomFBOs(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositingFBOs(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode=t,t!=="reaction-diffusion"&&this.rdInitialized&&this.cleanupReactionDiffusion())}getMode(){return this.activeMode}getGL(){return this.gl}getCanvas(){return this.canvas}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let i=0;i<2;i++){const o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Uint8Array(e*n*4);for(let l=0;l<e*n;l++)r[l*4+0]=255,r[l*4+1]=0,r[l*4+2]=0,r[l*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,r);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o,0);const c=t.checkFramebufferStatus(t.FRAMEBUFFER);c!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] RD framebuffer ${i} incomplete: ${c}`),this.rdTextures.push(o),this.rdFBOs.push(a)}this.rdSimProgram||(this.rdSimProgram=this.createProgram(_s,i1)),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){this.cleanupReactionDiffusionFBOs();const t=this.gl;this.rdSimProgram&&(t.deleteProgram(this.rdSimProgram.program),this.rdSimProgram=null)}cleanupReactionDiffusionFBOs(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const o=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,o),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0);const r=t.checkFramebufferStatus(t.FRAMEBUFFER);if(r!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Post-process framebuffer incomplete: ${r}`),this.postTexture=i,this.postFBO=o,!this.postProgram){const a=this.createShader(t.VERTEX_SHADER,_s),c=this.createShader(t.FRAGMENT_SHADER,a1),l=t.createProgram();if(t.attachShader(l,a),t.attachShader(l,c),t.linkProgram(l),t.deleteShader(a),t.deleteShader(c),!t.getProgramParameter(l,t.LINK_STATUS)){const p=t.getProgramInfoLog(l);throw t.deleteProgram(l),new Error(`Post-process program link error: ${p}`)}const h={},u=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount","u_symmetryMode","u_symmetryAmount","u_gravityPoint","u_gravityStrength","u_shatterAmount"];for(const p of u)h[p]=t.getUniformLocation(l,p);this.postProgram={program:l,uniforms:h}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){this.cleanupPostProcessingFBOs();const t=this.gl;this.postProgram&&(t.deleteProgram(this.postProgram.program),this.postProgram=null)}cleanupPostProcessingFBOs(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postInitialized=!1}renderPostProcess(){var i,o,r,a,c,l,h;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.postProgram.uniforms;t.uniform1i(n.u_scene,0),t.uniform1i(n.u_bloom,1),t.uniform1i(n.u_feedback,2),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_time,this.params.time),t.uniform1f(n.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(n.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(n.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(n.u_audioBass,this.params.audioBass??0),t.uniform1f(n.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(n.u_trailAmount,this.params.trailAmount??0),t.uniform1f(n.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(n.u_flashColor,((i=this.params.flashColor)==null?void 0:i[0])??1,((o=this.params.flashColor)==null?void 0:o[1])??1,((r=this.params.flashColor)==null?void 0:r[2])??1),t.uniform1f(n.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(n.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(n.u_rippleAmount,this.params.rippleAmount??0),t.uniform1i(n.u_symmetryMode,this.params.symmetryMode??0),t.uniform1f(n.u_symmetryAmount,this.params.symmetryAmount??0),t.uniform2f(n.u_gravityPoint,((l=this.params.gravityPoint)==null?void 0:l[0])??.5,((h=this.params.gravityPoint)==null?void 0:h[1])??.5),t.uniform1f(n.u_gravityStrength,this.params.gravityStrength??0),t.uniform1f(n.u_shatterAmount,this.params.shatterAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount),t.symmetryMode!==void 0&&(this.params.symmetryMode=t.symmetryMode),t.symmetryAmount!==void 0&&(this.params.symmetryAmount=t.symmetryAmount),t.gravityPoint!==void 0&&(this.params.gravityPoint=t.gravityPoint),t.gravityStrength!==void 0&&(this.params.gravityStrength=t.gravityStrength),t.shatterAmount!==void 0&&(this.params.shatterAmount=t.shatterAmount)}initBloom(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let i=0;i<4;i++){const o=Math.pow(2,i+1),r=Math.max(1,Math.floor(e/o)),a=Math.max(1,Math.floor(n/o)),c=t.createTexture();t.bindTexture(t.TEXTURE_2D,c),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,r,a,0,t.RGBA,t.UNSIGNED_BYTE,null);const l=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,l),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,c,0);const h=t.checkFramebufferStatus(t.FRAMEBUFFER);h!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Bloom framebuffer ${i} incomplete: ${h}`),this.bloomTextures.push(c),this.bloomFBOs.push(l)}if(!this.bloomProgram){const i=this.createShader(t.VERTEX_SHADER,_s),o=this.createShader(t.FRAGMENT_SHADER,l1),r=t.createProgram();if(t.attachShader(r,i),t.attachShader(r,o),t.linkProgram(r),t.deleteShader(i),t.deleteShader(o),!t.getProgramParameter(r,t.LINK_STATUS)){const c=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(r,c);this.bloomProgram={program:r,uniforms:a}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){this.cleanupBloomFBOs();const t=this.gl;this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null)}cleanupBloomFBOs(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0);const i=this.canvas.width,o=this.canvas.height,r=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(i/l)),u=Math.max(1,Math.floor(o/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,h,u),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(n.u_texelSize,1/h,1/u),t.uniform1f(n.u_offset,r[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.disableVertexAttribArray(e),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const o=new Uint8Array(e*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,o);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0);const a=t.checkFramebufferStatus(t.FRAMEBUFFER);a!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Feedback framebuffer incomplete: ${a}`),this.feedbackTexture=i,this.feedbackFBO=r,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0),t.uniform2f(n.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(n.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let i=0;i<2;i++){const o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o,0);const a=t.checkFramebufferStatus(t.FRAMEBUFFER);a!==t.FRAMEBUFFER_COMPLETE&&console.error(`[FractalRenderer] Layer framebuffer ${i} incomplete: ${a}`),this.layerTextures.push(o),this.layerFBOs.push(r)}if(!this.compositeProgram){const i=this.createShader(t.VERTEX_SHADER,_s),o=this.createShader(t.FRAGMENT_SHADER,c1),r=t.createProgram();if(t.attachShader(r,i),t.attachShader(r,o),t.linkProgram(r),t.deleteShader(i),t.deleteShader(o),!t.getProgramParameter(r,t.LINK_STATUS)){const l=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(r,l);this.compositeProgram={program:r,uniforms:a}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){this.cleanupLayerCompositingFBOs();const t=this.gl;this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null)}cleanupLayerCompositingFBOs(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.layerInitialized=!1}renderModeToFBO(t,e){const n=this.gl;if(n.bindFramebuffer(n.FRAMEBUFFER,e),n.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const i=this.getProgram(t);n.useProgram(i.program),n.bindBuffer(n.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(i);const o=i.uniforms.u_state;o&&n.uniform1i(o,0),n.drawArrays(n.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const n=this.rdSimProgram;e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);for(let r=0;r<4;r++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=n.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const i=this.getProgram("reaction-diffusion");e.useProgram(i.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(i),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const o=i.uniforms.u_state;o&&e.uniform1i(o,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var i,o;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const n=this.compositeProgram.uniforms;t.uniform1i(n.u_layer0,0),t.uniform1i(n.u_layer1,1),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_opacity1,((i=this.params.layerSetup)==null?void 0:i.layer1Opacity)??.5),t.uniform1i(n.u_blendMode,((o=this.params.layerSetup)==null?void 0:o.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.disableVertexAttribArray(e),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,n=t.uniforms,i=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0),e.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(n.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(n.u_zoom,this.params.zoom),e.uniform1i(n.u_maxIterations,this.params.maxIterations),e.uniform1f(n.u_colorShift,this.params.colorShift),e.uniform1f(n.u_colorCycles,this.params.colorCycles),e.uniform1f(n.u_time,this.params.time),n.u_juliaC!==null&&e.uniform2f(n.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const o=this.params.palette;if(o)for(let c=0;c<6;c++){const l=n[`u_palette[${c}]`];l&&e.uniform3f(l,o[c][0],o[c][1],o[c][2])}if(this.params.interiorColor){const c=n.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=n.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const r=n.u_audioBass;r&&e.uniform1f(r,this.params.audioBass??0);const a=n.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!this.contextLost&&!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:n}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(n,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const n=e.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);for(let o=0;o<4;o++){const r=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[r]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");t.useProgram(n.program),this.setCommonUniforms(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=n.uniforms.u_state;i&&t.uniform1i(i,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}captureFrame(){return new Promise((t,e)=>{this.canvas.toBlob(n=>{n?t(n):e(new Error("Canvas capture failed"))},"image/png")})}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing();const t=this.gl;for(const e of this.programs.values())t.deleteProgram(e.program);this.programs.clear(),this.vertexBuffer&&(t.deleteBuffer(this.vertexBuffer),this.vertexBuffer=null),window.removeEventListener("resize",this.resizeListener),this.canvas.removeEventListener("webglcontextlost",this.contextLostListener),this.canvas.removeEventListener("webglcontextrestored",this.contextRestoredListener)}}const Ao=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],xl={Db:"C#",Eb:"D#",Gb:"F#",Ab:"G#",Bb:"A#"},$e=0,Ge=127,ft={KICK:36,SNARE:38,SIDE_STICK:37,CLAP:39,CLOSED_HIHAT:42,OPEN_HIHAT:46,CRASH_1:49,RIDE:51,LOW_TOM:45,MID_TOM:47,HIGH_TOM:50,FLOOR_TOM:41,COWBELL:56};function d1(s){const t=s.charAt(0).toUpperCase()+s.slice(1);if(xl[t])return xl[t];if(Ao.includes(t))return t;throw new Error(`Invalid note name: ${s}`)}function au(s){const t=d1(s),e=Ao.indexOf(t);if(e===-1)throw new Error(`Invalid note name: ${s}`);return e}function Ce(s,t){return au(s)+(t+1)*12}const kr={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],pentatonicMajor:[0,2,4,7,9],pentatonicMinor:[0,3,5,7,10],blues:[0,3,5,6,7,10]};function Ra(s,t,e){const n=kr[t]??kr.major,i=Ce(s,e);return n.map(o=>i+o)}const p1={major:[0,4,7],minor:[0,3,7],diminished:[0,3,6],augmented:[0,4,8],major7:[0,4,7,11],minor7:[0,3,7,10],dominant7:[0,4,7,10],sus2:[0,2,7],sus4:[0,5,7]};function ln(s,t,e){const n=Ce(s,e);return p1[t].map(o=>n+o)}const f1=["major","minor","minor","major","major","minor","diminished"],m1=["minor","diminished","major","minor","minor","major","major"],g1={I:0,II:1,III:2,IV:3,V:4,VI:5,VII:6,i:0,ii:1,iii:2,iv:3,v:4,vi:5,vii:6};function jn(s,t){const e=g1[s];if(e===void 0)throw new Error(`Invalid Roman numeral: ${s}`);const n=t.mode==="major"?"major":"minor",i=kr[n],o=(au(t.root)+i[e])%12,r=Ao[o],a=s===s.toUpperCase();let c;return a?c="major":c=(t.mode==="major"?f1[e]:m1[e])==="diminished"?"diminished":"minor",{root:r,quality:c}}function Ba(s,t){return typeof s=="string"?jn(s,t):s}function lu(s,t){const e=Ba(t.chord,s),n=t.octave??4,i=ln(e.root,e.quality,n);let o;switch(t.voicingType){case"close":o=[...i];break;case"open":o=i.map((r,a)=>a%2===1?r+12:r);break;case"drop-2":{if(o=[...i],o.length>=2){const r=o.length-2;o[r]=o[r]-12}o.sort((r,a)=>r-a);break}case"drop-3":{if(o=[...i],o.length>=3){const r=o.length-3;o[r]=o[r]-12}o.sort((r,a)=>r-a);break}case"spread":{o=[i[0]-12];for(let r=1;r<i.length;r++){const a=Math.floor((r-1)/2)*12;o.push(i[r]+a)}o.sort((r,a)=>r-a);break}case"shell":{o=[i[0]],i.length>=2&&o.push(i[1]),i.length>=4&&o.push(i[3]);break}default:o=[...i]}return t.previousPitches&&t.previousPitches.length>0&&(o=y1(o,t.previousPitches)),o.map(r=>Math.max($e,Math.min(Ge,r)))}function y1(s,t){if(t.length===0)return s;const e=[],n=new Set;for(const i of s){const o=i%12;let r=i,a=1/0;for(const h of t){if(n.has(h))continue;const u=Math.floor(h/12);for(let p=u-1;p<=u+1;p++){const d=p*12+o,g=Math.abs(d-h);g<a&&(a=g,r=d)}}let c=t[0],l=1/0;for(const h of t){if(n.has(h))continue;const u=Math.abs(r-h);u<l&&(l=u,c=h)}n.add(c),e.push(r)}return e.sort((i,o)=>i-o)}function b1(s,t,e){const i={jazz:{instruments:["piano","bass","drums","brass"],tempo:120,key:{root:"Bb",mode:"major"},theme:"warm-jazz",visualizationMode:"domain-warp",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.3,energy:.5},{type:"chorus",startFraction:.3,endFraction:.5,energy:.7},{type:"solo",startFraction:.5,endFraction:.7,energy:.8},{type:"chorus",startFraction:.7,endFraction:.9,energy:.7},{type:"outro",startFraction:.9,endFraction:1,energy:.3}]},electronic:{instruments:["synth","pad","drums","bass","lead","subbass"],tempo:128,key:{root:"A",mode:"minor"},theme:"neon-electric",visualizationMode:"reaction-diffusion",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.2},{type:"buildup",startFraction:.1,endFraction:.25,energy:.6},{type:"drop",startFraction:.25,endFraction:.45,energy:.95},{type:"breakdown",startFraction:.45,endFraction:.55,energy:.3},{type:"buildup",startFraction:.55,endFraction:.7,energy:.7},{type:"drop",startFraction:.7,endFraction:.9,energy:1},{type:"outro",startFraction:.9,endFraction:1,energy:.2}]},ambient:{instruments:["pad","bells","strings","harp","flute"],tempo:72,key:{root:"D",mode:"major"},theme:"earth-ambient",visualizationMode:"flow-field",sections:[{type:"intro",startFraction:0,endFraction:.15,energy:.15},{type:"verse",startFraction:.15,endFraction:.4,energy:.35},{type:"chorus",startFraction:.4,endFraction:.6,energy:.5},{type:"bridge",startFraction:.6,endFraction:.8,energy:.4},{type:"outro",startFraction:.8,endFraction:1,energy:.15}]},rock:{instruments:["guitar","bass","drums","organ"],tempo:140,key:{root:"E",mode:"minor"},theme:"fire-forge",visualizationMode:"kaleidoscope",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.5},{type:"verse",startFraction:.1,endFraction:.3,energy:.6},{type:"chorus",startFraction:.3,endFraction:.45,energy:.85},{type:"verse",startFraction:.45,endFraction:.6,energy:.6},{type:"chorus",startFraction:.6,endFraction:.75,energy:.9},{type:"solo",startFraction:.75,endFraction:.85,energy:.95},{type:"chorus",startFraction:.85,endFraction:.95,energy:.9},{type:"outro",startFraction:.95,endFraction:1,energy:.4}]},classical:{instruments:["piano","strings","woodwind","harp","cello","flute"],tempo:100,key:{root:"C",mode:"major"},theme:"cosmic",visualizationMode:"julia",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.3,energy:.5},{type:"bridge",startFraction:.3,endFraction:.45,energy:.65},{type:"chorus",startFraction:.45,endFraction:.65,energy:.8},{type:"verse",startFraction:.65,endFraction:.8,energy:.5},{type:"chorus",startFraction:.8,endFraction:.93,energy:.85},{type:"outro",startFraction:.93,endFraction:1,energy:.25}]},"hip-hop":{instruments:["synth","bass","drums","pad"],tempo:90,key:{root:"G",mode:"minor"},theme:"hip-hop-gold",visualizationMode:"voronoi",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.35,energy:.6},{type:"chorus",startFraction:.35,endFraction:.5,energy:.8},{type:"verse",startFraction:.5,endFraction:.7,energy:.6},{type:"chorus",startFraction:.7,endFraction:.85,energy:.85},{type:"bridge",startFraction:.85,endFraction:.93,energy:.5},{type:"outro",startFraction:.93,endFraction:1,energy:.25}]},world:{instruments:["sitar","kalimba","drums","pad"],tempo:105,key:{root:"D",mode:"minor"},theme:"world-spice",visualizationMode:"domain-warp",sections:[{type:"intro",startFraction:0,endFraction:.12,energy:.2},{type:"verse",startFraction:.12,endFraction:.35,energy:.5},{type:"chorus",startFraction:.35,endFraction:.55,energy:.7},{type:"bridge",startFraction:.55,endFraction:.7,energy:.55},{type:"chorus",startFraction:.7,endFraction:.88,energy:.75},{type:"outro",startFraction:.88,endFraction:1,energy:.2}]}}[s.toLowerCase()]??{instruments:["piano","strings","bass","drums"],tempo:120,key:{root:"C",mode:"major"},theme:"cosmic",visualizationMode:"julia",sections:[{type:"intro",startFraction:0,endFraction:.1,energy:.3},{type:"verse",startFraction:.1,endFraction:.35,energy:.5},{type:"chorus",startFraction:.35,endFraction:.55,energy:.8},{type:"verse",startFraction:.55,endFraction:.7,energy:.5},{type:"chorus",startFraction:.7,endFraction:.9,energy:.85},{type:"outro",startFraction:.9,endFraction:1,energy:.25}]};let o=i.tempo;const r=e.toLowerCase();r.includes("energetic")||r.includes("fast")||r.includes("upbeat")?o=Math.min(300,Math.round(o*1.15)):(r.includes("slow")||r.includes("calm")||r.includes("relaxed"))&&(o=Math.max(40,Math.round(o*.85)));const a=i.sections.map(l=>({type:l.type,startBeat:Math.round(l.startFraction*t)+1,endBeat:Math.round(l.endFraction*t)+1,energy:l.energy})),c=`${s} composition in ${e} mood, ${t} beats at ~${o} BPM`;return{instruments:i.instruments,sections:a,tempo:o,key:i.key,theme:i.theme,visualizationMode:i.visualizationMode,description:c}}function Oa(s,t,e){const n=e.octave??4,i=e.density??.5,o=[];switch(e.type){case"pad-sustain":v1(o,s,t,e.startBeat,e.beats,n,i);break;case"drone":x1(o,s,e.startBeat,e.beats,n,i);break;case"shimmer":_1(o,s,t,e.startBeat,e.beats,n,i);break;case"evolving-chord":w1(o,s,t,e.startBeat,e.beats,n,i);break;case"granular":k1(o,s,e.startBeat,e.beats,n,i);break}return o}function v1(s,t,e,n,i,o,r){const a=n+i,c=Math.round(40+r*30);for(const l of e){const h=Math.max(n,l.startBeat),u=Math.min(a,l.startBeat+l.duration);if(h>=u)continue;const p=Ba(l.chord,t),d=ln(p.root,p.quality,o),g=u-h;for(const b of d)s.push({pitch:Math.max($e,Math.min(Ge,b)),startBeat:h,duration:g,velocity:c})}if(s.length===0){const l=Ce(t.root,o),h=l+7;s.push({pitch:l,startBeat:n,duration:i,velocity:45},{pitch:h,startBeat:n,duration:i,velocity:40})}}function x1(s,t,e,n,i,o){const r=Ce(t.root,i-1),a=Math.round(25+o*20);if(s.push({pitch:Math.max($e,Math.min(Ge,r)),startBeat:e,duration:n,velocity:a}),o>.3&&s.push({pitch:Math.max($e,Math.min(Ge,r+7)),startBeat:e,duration:n,velocity:Math.round(a*.7)}),o>.5)for(let l=e+4;l<e+n;l+=4){const h=(l-e)/n,u=Math.sin(h*Math.PI*2)*10;s.push({pitch:Math.max($e,Math.min(Ge,r+12)),startBeat:l,duration:4,velocity:Math.max(1,Math.min(127,Math.round(a*.6+u)))})}}function _1(s,t,e,n,i,o,r){const a=o+1,c=n+i,l=t.mode==="major"?"major":"minor",h=Ra(t.root,l,a),u=[...h,...h.map(_=>_+12)],p=.25,d=2,g=d-(d-p)*r;let b=Math.round(n*100+o*7+r*31);const m=()=>(b=(b*16807+0)%2147483647,b/2147483647);let f=n;for(;f<c;){const _=Math.floor(m()*u.length),v=u[_],w=.25+m()*.5,x=Math.round(35+m()*40*r);s.push({pitch:Math.max($e,Math.min(Ge,v)),startBeat:f,duration:Math.min(w,c-f),velocity:Math.max(1,Math.min(127,x))}),f+=g*(.5+m())}}function w1(s,t,e,n,i,o,r){const a=n+i,c=Math.round(50+r*25),l=4-r*2;let h=[];for(let u=n;u<a;u+=l){const p=Math.min(l,a-u),d=e.find(b=>u>=b.startBeat&&u<b.startBeat+b.duration);let g;if(d){const b=h.length>0?"close":"open";g=lu(t,{voicingType:b,chord:d.chord,octave:o,previousPitches:h.length>0?h:void 0})}else g=ln(t.root,t.mode==="major"?"major":"minor",o);for(let b=0;b<g.length;b++){const m=(b*3+Math.round(u))%7-3;s.push({pitch:Math.max($e,Math.min(Ge,g[b])),startBeat:u,duration:p,velocity:Math.max(1,Math.min(127,c+m))})}h=g}}function k1(s,t,e,n,i,o){const r=e+n,a=t.mode==="major"?"major":"minor",c=[];for(let b=i-1;b<=i+2;b++)c.push(...Ra(t.root,a,b));const l=4+o*12,h=Math.round(l*n),u=.0625,p=.25;let d=Math.round(e*73+i*11+o*53);const g=()=>(d=(d*16807+0)%2147483647,d/2147483647);for(let b=0;b<h;b++){const m=e+g()*n;if(m>=r)continue;const f=Math.floor(g()*c.length),_=c[f],v=u+g()*(p-u),w=Math.round(20+g()*50*o);s.push({pitch:Math.max($e,Math.min(Ge,_)),startBeat:Math.round(m*16)/16,duration:Math.min(v,r-m),velocity:Math.max(1,Math.min(127,w))})}s.sort((b,m)=>b.startBeat-m.startBeat)}function No(s){let t=Math.abs(Math.floor(s))||1;return()=>(t=(t*16807+0)%2147483647,(t-1)/2147483646)}function cu(s,t,e,n){const i=[];for(let o=0;o<n;o++){const r=Ra(s,t,e+o);i.push(...r)}return i}function C1(s){switch(s){case"sparse":return[2,1,1.5,4];case"moderate":return[.5,1,.5,1,.25];case"dense":return[.25,.5,.25,.5,.125];case"very-dense":return[.125,.25,.125,.25,.0625]}}function E1(s,t,e){switch(s){case"arch":return Math.sin(t*Math.PI);case"ascending":return t;case"descending":return 1-t;case"wave":return .5+.5*Math.sin(t*Math.PI*2);case"plateau":return t<.25?t*4:t>.75?(1-t)*4:1;case"valley":return t<.25?1-t*4:t>.75?(t-.75)*4:0;case"random":return e()}}function _l(s){const t=(s-1)%4;return t<.01||Math.abs(t-2)<.01}function Da(s,t,e){const{contour:n,startBeat:i,beats:o,rhythmDensity:r="moderate",octave:a=4,scaleMode:c=s.mode==="major"?"major":"minor",phraseLength:l=4,restProbability:h=.1}=t,u=cu(s.root,c,a,2),p=C1(r),d=No(Math.floor(i*1e3+o*7)),g=[];let b=i;const m=i+o;let f=Math.floor(u.length/2);for(;b<m;){const _=p[Math.floor(d()*p.length)],v=Math.min(_,m-b);if(v<=0)break;const w=(b-i)%l;if(d()<h&&w>.5){b+=v;continue}const x=(b-i)/Math.max(o-1,1),T=E1(n,x,d);let C=Math.floor(T*(u.length-1));if(_l(b)&&e&&e.length>0){const I=e.find(P=>b>=P.startBeat);if(I&&I.pitches.length>0){const P=u[C];let N=I.pitches[0],R=127;for(const B of I.pitches)for(let V=-1;V<=1;V++){const D=B+V*12;if(D>=0&&D<=127){const U=Math.abs(D-P);U<R&&(R=U,N=D)}}const A=u.findIndex(B=>B===N);A>=0&&(C=A)}}const E=3;Math.abs(C-f)>E&&(C=f+Math.sign(C-f)*E),C=Math.max(0,Math.min(u.length-1,C));const k=u[C],M=_l(b)?90:70,S=Math.max(40,Math.min(127,M+Math.floor(d()*16-8)));g.push({pitch:k,startBeat:b,duration:v,velocity:S}),f=C,b+=v}return g}function Fa(s,t,e){const{style:n,startBeat:i,beats:o,octave:r=2}=e,a=i+o,c=[],l=No(Math.floor(i*997+o*13));function h(u){let p;for(const d of t)if(d.startBeat<=u&&d.startBeat+d.duration>u){p=d;break}return p?Ba(p.chord,s):{root:s.root,quality:s.mode==="major"?"major":"minor"}}switch(n){case"walking":{const u=s.mode==="major"?"major":"minor",p=cu(s.root,u,r,2);let d=i,g=Ce(s.root,r);for(;d<a;){const b=h(d),m=Ce(b.root,r),f=ln(b.root,b.quality,r),_=t.some(w=>Math.abs(w.startBeat-d)<.01);let v;if(_)v=m;else if(a-d<=1){const x=h(d+1),T=Ce(x.root,r);v=T>g?T-1:T+1}else{const x=[...new Set([...f,...p])].filter(T=>Math.abs(T-g)<=5&&T!==g);x.length>0?v=x[Math.floor(l()*x.length)]:v=m}v=Math.max($e,Math.min(Ge,v)),c.push({pitch:v,startBeat:d,duration:1,velocity:_?90:75+Math.floor(l()*10)}),g=v,d+=1}break}case"root-fifth":{let u=i;for(;u<a;){const p=h(u),d=Ce(p.root,r),g=ln(p.root,p.quality,r),b=g.length>=3?g[2]:d+7,m=(u-1)%4;m<.01?c.push({pitch:d,startBeat:u,duration:2,velocity:90}):Math.abs(m-2)<.01&&c.push({pitch:b,startBeat:u,duration:2,velocity:80}),u+=1}break}case"arpeggio":{let u=i;for(;u<a;){const p=h(u),d=ln(p.root,p.quality,r),g=Math.floor((u-i)*2%d.length),b=d[g];c.push({pitch:b,startBeat:u,duration:.5,velocity:75+Math.floor(l()*15)}),u+=.5}break}case"pedal":{let u=i;for(;u<a;){const p=h(u),d=Ce(p.root,r),g=Math.min(4,a-u);c.push({pitch:d,startBeat:u,duration:g,velocity:80}),u+=g}break}case"octave":{let u=i,p=!0;for(;u<a;){const d=h(u),g=Ce(d.root,p?r:r+1);c.push({pitch:g,startBeat:u,duration:1,velocity:p?90:75}),p=!p,u+=1}break}}return c}function wl(s,t,e){const n=[],i=ft.KICK,o=ft.SNARE,r=ft.CLOSED_HIHAT,a=ft.OPEN_HIHAT,c=ft.RIDE,l=ft.CLAP,h=ft.SIDE_STICK;switch(s){case"rock":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:i,beatOffset:2,velocity:95}),n.push({drum:o,beatOffset:1,velocity:100}),n.push({drum:o,beatOffset:3,velocity:100});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:70+(u%2===0?10:0)});t>.6&&n.push({drum:i,beatOffset:2.5,velocity:80});break}case"jazz":{n.push({drum:c,beatOffset:0,velocity:80}),n.push({drum:c,beatOffset:1,velocity:70}),n.push({drum:c,beatOffset:2,velocity:80}),n.push({drum:c,beatOffset:3,velocity:70}),n.push({drum:c,beatOffset:.67,velocity:55}),n.push({drum:c,beatOffset:2.67,velocity:55}),n.push({drum:i,beatOffset:0,velocity:65}),e()>.3&&n.push({drum:h,beatOffset:2,velocity:55}),t>.5&&(n.push({drum:i,beatOffset:2.5,velocity:55}),n.push({drum:h,beatOffset:3.5,velocity:50}));break}case"funk":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:i,beatOffset:1.5,velocity:90}),n.push({drum:i,beatOffset:2.75,velocity:85}),n.push({drum:o,beatOffset:1,velocity:100}),n.push({drum:o,beatOffset:3,velocity:100}),n.push({drum:o,beatOffset:.75,velocity:35}),n.push({drum:o,beatOffset:1.75,velocity:35}),n.push({drum:o,beatOffset:2.5,velocity:40});for(let u=0;u<16;u++){const p=u%4===0?80:u%2===0?65:50;n.push({drum:r,beatOffset:u*.25,velocity:p})}t>.5&&n.push({drum:a,beatOffset:1.75,velocity:70});break}case"latin":{n.push({drum:h,beatOffset:0,velocity:90}),n.push({drum:h,beatOffset:1.5,velocity:85}),n.push({drum:h,beatOffset:2.25,velocity:80}),n.push({drum:ft.COWBELL,beatOffset:.5,velocity:70}),n.push({drum:ft.COWBELL,beatOffset:1,velocity:70}),n.push({drum:ft.COWBELL,beatOffset:2.5,velocity:70}),n.push({drum:ft.COWBELL,beatOffset:3,velocity:70}),n.push({drum:i,beatOffset:0,velocity:85}),n.push({drum:i,beatOffset:2,velocity:80});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:55+Math.floor(e()*15)});break}case"electronic":{for(let u=0;u<4;u++)n.push({drum:i,beatOffset:u,velocity:110});n.push({drum:l,beatOffset:1,velocity:95}),n.push({drum:l,beatOffset:3,velocity:95});for(let u=0;u<4;u++)n.push({drum:r,beatOffset:u+.5,velocity:80});if(n.push({drum:a,beatOffset:1.5,velocity:75}),n.push({drum:a,beatOffset:3.5,velocity:75}),t>.7)for(let u=0;u<16;u++)u%2!==0&&n.push({drum:r,beatOffset:u*.25,velocity:40});break}case"hip-hop":{n.push({drum:i,beatOffset:0,velocity:110}),n.push({drum:i,beatOffset:1.75,velocity:95}),n.push({drum:o,beatOffset:2,velocity:105});for(let u=0;u<8;u++){const p=u===0||u===4?85:55+Math.floor(e()*20);n.push({drum:r,beatOffset:u*.5,velocity:p})}t>.4&&n.push({drum:a,beatOffset:2.5,velocity:70}),t>.6&&n.push({drum:i,beatOffset:3.25,velocity:80});break}case"reggae":{n.push({drum:i,beatOffset:2,velocity:95}),n.push({drum:h,beatOffset:1,velocity:80}),n.push({drum:h,beatOffset:3,velocity:80}),n.push({drum:r,beatOffset:.5,velocity:75}),n.push({drum:r,beatOffset:1.5,velocity:75}),n.push({drum:r,beatOffset:2.5,velocity:75}),n.push({drum:r,beatOffset:3.5,velocity:75}),t>.5&&n.push({drum:i,beatOffset:0,velocity:70});break}case"bossa-nova":{n.push({drum:i,beatOffset:0,velocity:75}),n.push({drum:i,beatOffset:1.5,velocity:70}),n.push({drum:i,beatOffset:2,velocity:75}),n.push({drum:h,beatOffset:1,velocity:65}),n.push({drum:h,beatOffset:3,velocity:65});for(let u=0;u<8;u++)n.push({drum:r,beatOffset:u*.5,velocity:45+Math.floor(e()*10)});break}case"halftime":{n.push({drum:i,beatOffset:0,velocity:100}),n.push({drum:o,beatOffset:2,velocity:100});for(let u=0;u<4;u++)n.push({drum:r,beatOffset:u,velocity:70});t>.5&&(n.push({drum:i,beatOffset:3,velocity:75}),n.push({drum:a,beatOffset:2.5,velocity:65}));break}}return n}function La(s){const{genre:t,startBeat:e,beats:n,energy:i=.5,swing:o=0,fillFrequency:r=0}=s,a=e+n,c=[],l=No(Math.floor(e*499+n*17)),h=4;let u=e,p=0;for(;u<a;){const d=a-u,g=Math.min(h,d);if(r>0&&p>0&&(p%4===3||p%8===7)&&l()<r&&g>=2){const m=u+g-2,f=wl(t,i,l);for(const v of f){const w=u+v.beatOffset;if(w>=u&&w<m&&w<a){let x=w;if(o>0){const T=v.beatOffset%1;Math.abs(T-.5)<.01&&(x+=o/100*.16)}c.push({pitch:v.drum,startBeat:x,duration:.125,velocity:Math.max(1,Math.min(127,v.velocity))})}}const _=T1({type:"snare-roll",startBeat:m,beats:2,intensity:i});c.push(..._)}else{const m=wl(t,i,l);for(const f of m){const _=u+f.beatOffset;if(_>=u&&_<u+g&&_<a){let v=_;if(o>0){const w=f.beatOffset%1;Math.abs(w-.5)<.01&&(v+=o/100*.16)}c.push({pitch:f.drum,startBeat:v,duration:.125,velocity:Math.max(1,Math.min(127,f.velocity))})}}}u+=h,p++}return c}function T1(s){const{type:t,startBeat:e,beats:n,intensity:i=.7}=s,o=e+n,r=[],a=No(Math.floor(e*773));switch(t){case"crash":{r.push({pitch:ft.CRASH_1,startBeat:e,duration:n,velocity:Math.round(90+i*37)}),r.push({pitch:ft.KICK,startBeat:e,duration:.25,velocity:Math.round(95+i*32)});break}case"snare-roll":{const c=i>.7?.0625:i>.4?.125:.25;let l=e;for(;l<o;){const h=(l-e)/n,u=c*(1-h*.5),p=Math.round(60+h*i*60);r.push({pitch:ft.SNARE,startBeat:l,duration:Math.min(u,o-l),velocity:Math.min(127,p)}),l+=Math.max(u,.0625)}break}case"tom-cascade":{const c=[ft.HIGH_TOM,ft.MID_TOM,ft.LOW_TOM,ft.FLOOR_TOM],l=n/(c.length*(1+i));let h=e,u=0;for(;h<o;){const p=c[u%c.length],d=Math.round(80+i*40+a()*10);r.push({pitch:p,startBeat:h,duration:Math.min(l,o-h),velocity:Math.min(127,d)}),h+=l,u++}break}case"buildup":{let c=e,l=.5;for(;c<o;){const h=(c-e)/n;h>.75?l=.0625:h>.5?l=.125:h>.25&&(l=.25);const u=Math.round(50+h*i*70),p=Math.floor((c-e)/l)%2===0?ft.SNARE:ft.KICK;r.push({pitch:p,startBeat:c,duration:Math.min(l,o-c),velocity:Math.min(127,u)}),c+=l}break}case"breakdown":{let c=e;r.push({pitch:ft.CRASH_1,startBeat:c,duration:.25,velocity:Math.round(100*i)}),r.push({pitch:ft.KICK,startBeat:c,duration:.25,velocity:Math.round(100*i)}),c+=1;let l=1;for(;c<o;){const h=(c-e)/n,u=Math.round((1-h)*i*80);if(u<20)break;a()<1-h&&r.push({pitch:a()>.5?ft.SNARE:ft.KICK,startBeat:c,duration:.25,velocity:u}),l*=1.3,c+=l}break}}return r}const S1={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},M1={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const s=[],t=[];for(let e=0;e<8;e++){const n=e*45*Math.PI/180,i=(e*45-20)*Math.PI/180,o=(e*45+20)*Math.PI/180,r=100+88*Math.cos(n),a=100+88*Math.sin(n),c=100+55*Math.cos(i),l=100+55*Math.sin(i),h=100+55*Math.cos(o),u=100+55*Math.sin(o);s.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const n=(e*45+22.5)*Math.PI/180,i=(e*45+22.5-15)*Math.PI/180,o=(e*45+22.5+15)*Math.PI/180,r=100+53*Math.cos(n),a=100+53*Math.sin(n),c=100+20*Math.cos(i),l=100+20*Math.sin(i),h=100+20*Math.cos(o),u=100+20*Math.sin(o);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}return[...s,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},I1={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},A1={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const o=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;o.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;o.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const r=o.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<o.length;c++)for(let l=c+1;l<o.length;l++)a.push(`<line x1="${o[c][0].toFixed(1)}" y1="${o[c][1].toFixed(1)}" x2="${o[l][0].toFixed(1)}" y2="${o[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${r}
</svg>`})()},N1={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="30"/>'];for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+30*Math.cos(o)).toFixed(1)}" cy="${(100+30*Math.sin(o)).toFixed(1)}" r="30"/>`)}for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+60*Math.cos(o)).toFixed(1)}" cy="${(100+60*Math.sin(o)).toFixed(1)}" r="30"/>`);const r=(i*60+30)*Math.PI/180,a=30*Math.sqrt(3);n.push(`<circle cx="${(100+a*Math.cos(r)).toFixed(1)}" cy="${(100+a*Math.sin(r)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${n.join(`
  `)}
</svg>`})()},P1={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="35"/>'];for(let i=0;i<6;i++){const o=i*60*Math.PI/180;n.push(`<circle cx="${(100+35*Math.cos(o)).toFixed(1)}" cy="${(100+35*Math.sin(o)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${n.join(`
  `)}
</svg>`})()},R1={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},B1={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const s=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,h=60+25*Math.cos(3*l),u=100+h*Math.cos(2*l),p=100+h*Math.sin(2*l);s.push(`${u.toFixed(1)},${p.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${s.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},O1={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},D1={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],n=(1+Math.sqrt(5))/2,i=300;for(let o=0;o<=i;o++){const r=o/i*4*Math.PI,a=3*Math.pow(n,r/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(r),l=105+a*Math.sin(r);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},F1={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let n=0;n<6;n++){const i=(n*60-90)*Math.PI/180,o=100+80*Math.cos(i),r=100+80*Math.sin(i);e.push(`<line x1="100" y1="100" x2="${o.toFixed(1)}" y2="${r.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(i),l=100+80*a*Math.sin(i),h=22*(1-a+.2);for(const u of[-1,1]){const p=i+u*(Math.PI/3),d=c+h*Math.cos(p),g=l+h*Math.sin(p);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${d.toFixed(1)}" y2="${g.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},L1={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const s=[];for(let t=-3;t<=3;t++){const e=[],n=100+t*18;for(let i=10;i<=190;i+=2){const o=n+8*Math.sin((i-10)*Math.PI/30);e.push(`${i},${o.toFixed(1)}`)}s.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},z1={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},V1={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const s=[];for(let t=1;t<=10;t++){const e=t*9;s.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${s.join(`
  `)}
</svg>`})()},U1={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const s=[];for(let t=0;t<4;t++){const e=[],n=t*Math.PI/2;for(let i=0;i<=100;i++){const o=i/100*3*Math.PI,r=5+25*(o/Math.PI);if(r>88)break;const a=100+r*Math.cos(o+n),c=100+r*Math.sin(o+n);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}s.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},q1={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const s=[],n=20*Math.sqrt(3);for(let i=-3;i<=3;i++)for(let o=-3;o<=3;o++){const r=100+o*30,a=100+i*n+(o%2!==0?n/2:0);if(Math.hypot(r-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const h=(l*60+30)*Math.PI/180;c.push(`${(r+20*Math.cos(h)).toFixed(1)},${(a+20*Math.sin(h)).toFixed(1)}`)}s.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},j1={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const s=[];for(let n=10;n<=190;n+=8)s.push(`<line x1="${n}" y1="10" x2="${n}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let n=-15;n<=15;n++){const i=n*8,o=100+i*t- -90*e,r=100+i*e+-90*t,a=100+i*t-90*e,c=100+i*e+90*t;s.push(`<line x1="${o.toFixed(1)}" y1="${r.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${s.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},$1={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},G1={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const s=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,n=t%3===0?85:t%3===1?65:50,i=100+n*Math.cos(e),o=100+n*Math.sin(e);s.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${o.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},W1={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},H1={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const s=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let n=0;n<6;n++)s.push(`<ellipse cx="100" cy="100" rx="${e[n][0]}" ry="${e[n][1]}" transform="rotate(${t[n]} 100 100)" opacity="${1-n*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},X1={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Y1={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const s=[];for(let e=0;e<64;e++){const n=e/64*2*Math.PI-Math.PI/2,i=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),o=45-i/2,r=45+i/2,a=100+o*Math.cos(n),c=100+o*Math.sin(n),l=100+r*Math.cos(n),h=100+r*Math.sin(n);s.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},Z1={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const s=[];for(let t=1;t<=12;t++){const e=15+t*6;s.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},K1={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const s=[];for(let e=0;e<12;e++){const n=e/12*2*Math.PI-Math.PI/2,i=1/12*Math.PI*.6,o=40,r=82,a=100+o*Math.cos(n-i),c=100+o*Math.sin(n-i),l=100+o*Math.cos(n+i),h=100+o*Math.sin(n+i),u=100+r*Math.cos(n),p=100+r*Math.sin(n),d=(o+r)/2,g=100+d*Math.cos(n-i*.5),b=100+d*Math.sin(n-i*.5),m=100+d*Math.cos(n+i*.5),f=100+d*Math.sin(n+i*.5);s.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${g.toFixed(1)},${b.toFixed(1)} ${u.toFixed(1)},${p.toFixed(1)} Q${m.toFixed(1)},${f.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Q1={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const s=[];for(let n=0;n<48;n++){const i=n/48*2*Math.PI-Math.PI/2,o=15+40*Math.abs(Math.sin(n*.7)*Math.cos(n*.3)+.3*Math.sin(n*1.5)),r=30+Math.min(o,55),a=100+30*Math.cos(i),c=100+30*Math.sin(i),l=100+r*Math.cos(i),h=100+r*Math.sin(i);s.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},J1={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},ty={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const s=[],t=[];for(let i=20;i<=180;i+=2){const o=80+25*Math.sin((i-20)*Math.PI/40);t.push(`${i},${o.toFixed(1)}`)}s.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let i=20;i<=180;i++){const o=(i-20)/40*Math.PI,r=100+20*(Math.sin(o)>=0?1:-1);e.push(`${i},${r}`)}s.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const n=[];for(let i=20;i<=180;i++){const r=120+20*(2*((i-20)%40/40)-1);n.push(`${i},${r.toFixed(1)}`)}return s.push(`<polyline points="${n.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${s.join(`
  `)}
</svg>`})()},ey={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const s=[];for(let t=1;t<=8;t++)s.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${s.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},ny={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const s=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let n=0;n<16;n++){const i=25+n*10,o=e[n],r=160-o;s.push(`<rect x="${i}" y="${r}" width="6" height="${o}" rx="1" opacity="${.5+o/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${s.join(`
  `)}
</svg>`})()},sy={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},iy={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},oy={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},ry={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const s=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,n=80,i=18,o=e-i*Math.PI/180/2,r=e+i*Math.PI/180/2,a=100+25*Math.cos(o),c=100+25*Math.sin(o),l=100+25*Math.cos(r),h=100+25*Math.sin(r),u=100+n*Math.cos(e),p=100+n*Math.sin(e),d=100+55*Math.cos(e-.15),g=100+55*Math.sin(e-.15),b=100+55*Math.cos(e+.15),m=100+55*Math.sin(e+.15);s.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${d.toFixed(1)},${g.toFixed(1)} ${u.toFixed(1)},${p.toFixed(1)} Q${b.toFixed(1)},${m.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${s.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},ay={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ly={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},cy={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const s=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const n=55+e*22.5,i=55+t*22.5,o=t===2&&e===2?5:3.5;s.push(`<circle cx="${n}" cy="${i}" r="${o}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${s.join(`
  `)}
</svg>`})()},hy=[S1,M1,I1,A1,N1,P1,R1,B1,O1,D1,F1,L1,z1,V1,U1,q1,j1,$1,G1,W1,H1,X1,Y1,Z1,K1,Q1,J1,ty,ey,ny,sy,iy,oy,ry,ay,ly,cy];new Map(hy.map(s=>[s.id,s]));const Cr=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad","cello"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass","subbass","wobble"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind","flute"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings","subbass"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth","wobble"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad","flute","cello"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano","cello","subbass"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells","cello","choir"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano","flute"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead","subbass"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass","choir"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings","flute"],suggestedModes:["minor"],tempoRange:[40,80]}],Bn=new Map(Cr.map(s=>[s.id,s]));function uy(s,t,e){let n=Cr[0],i=-1;for(const o of Cr){let r=0;const a=s.filter(u=>o.suggestedInstruments.includes(u)),c=[4,3,2,1];for(let u=0;u<Math.min(a.length,c.length);u++)r+=c[u];s.includes(o.suggestedInstruments[0])&&(r+=2),o.suggestedModes.includes(t)&&(r+=3);const[l,h]=o.tempoRange;if(e>=l&&e<=h){const u=(l+h)/2,p=(h-l)/2,d=Math.abs(e-u);r+=2+(1-d/p)}else{const u=e<l?l-e:e-h;u<30&&(r+=Math.max(0,1-u/30))}r>i&&(i=r,n=o)}return n}function Vo(s,t,e,n){switch(n){case"step":return s;case"linear":return s+(t-s)*e;case"exponential":{const i=Math.max(.001,s),o=Math.max(.001,t);return i*Math.pow(o/i,e)}case"smooth":{const i=e*e*(3-2*e);return s+(t-s)*i}default:return s+(t-s)*e}}function dy(s,t){const{keyframes:e}=s;if(e.length===0)return null;let n=t;if(e.length>=2&&s.loopMode&&s.loopMode!=="none"){const h=e[0].beat,u=e[e.length-1].beat,p=u-h;if(p>0&&t>u){const d=t-h;if(s.loopMode==="loop")n=h+d%p;else if(s.loopMode==="pingpong"){const g=d/p,b=Math.floor(g)%2===1,m=d%p;n=b?u-m:h+m}}}if(n<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(n>=e[e.length-1].beat){const h=e[e.length-1];return{center:[...h.center],zoom:h.zoom}}let i=0,o=e.length-1;for(;i<o-1;){const h=i+o>>1;e[h].beat<=n?i=h:o=h}const r=e[i],a=e[o],c=a.beat-r.beat;if(c<=0)return{center:[...r.center],zoom:r.zoom};const l=(n-r.beat)/c;return{center:[Vo(r.center[0],a.center[0],l,a.curve),Vo(r.center[1],a.center[1],l,a.curve)],zoom:Vo(r.zoom,a.zoom,l,a.curve)}}function py(s){let t=s|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}const fy=[["piano","organ","bells","marimba","kalimba","harp"],["strings","pad","choir","cello"],["pluck","guitar","sitar","harp"],["lead","synth","flute","woodwind"],["bass","subbass"],["brass","woodwind","flute"],["synth","wobble","pad","lead"]],my=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],gy=["normal","staccato","legato","accent","tenuto","ghost"];function yy(s){if(s==="drums")return["drums"];const t=new Set;for(const e of fy)if(e.includes(s))for(const n of e)n!==s&&t.add(n);return t.size===0?my.filter(e=>e!=="drums"&&e!==s):Array.from(t)}function kl(s,t){return s[Math.floor(t()*s.length)]}function Ns(s,t,e){return Math.max(t,Math.min(e,s))}function by(s){return JSON.parse(JSON.stringify(s))}function vy(s,t){const e=t==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],n=new Map;for(let i=0;i<e.length;i++)n.set((s+e[i])%12,i);return n}function xy(s,t,e){const n=e==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],i=n.length,o=(s%i+i)%i,r=Math.floor(s/i);return t+n[o]+r*12}function Er(s){const e={Db:"C#",Eb:"D#",Gb:"F#",Ab:"G#",Bb:"A#"}[s]??s,n=Ao.indexOf(e);return n>=0?n:0}function _y(s){return["C","Db","D","Eb","E","F","F#","G","Ab","A","Bb","B"][(s%12+12)%12]}function wy(s,t){const e=Math.floor(Math.random()*2147483647),n=py(e),i=by(s),o=Math.round(n()*40-20),r=i.metadata.tempo;i.metadata.tempo=Ns(r+o,40,240);const a=Er(i.metadata.key.root),c=n()<.5?1:-1,l=3+Math.floor(n()*5),h=((a+c*l)%12+12)%12;i.metadata.key.root,i.metadata.key.root=_y(h);const u=((h-a)%12+12)%12,p=[];for(const f of i.tracks)if(n()<.3){const _=yy(f.instrument);if(_.length>0&&f.instrument!=="drums"){const v=f.instrument,w=kl(_,n);f.instrument=w,p.push({trackName:f.name,from:v,to:w})}}const d=i.metadata.key.mode,g=vy(a,d),b=.8+n()*.4;for(const f of i.tracks){const _=f.instrument==="drums";for(const v of f.notes){if(_||(v.pitch=Ns(v.pitch+u,0,127)),!_&&n()<.2){const w=v.pitch%12,x=Math.floor(v.pitch/12),T=g.get(((w-u)%12+12)%12);if(T!==void 0){const C=n()<.5?1:-1,E=n()<.5?1:2,k=T+C*E,M=xy(k,h,d),S=x*12+(M%12+12)%12;v.pitch=Ns(S,0,127)}}if(n()<.1){const w=n()<.5?.5:2;v.duration=Math.max(.0625,v.duration*w)}v.velocity=Ns(Math.round(v.velocity*b),1,127),n()<.15&&(v.articulation=kl(gy,n))}}const m=s.metadata.title||"Untitled";return i.metadata.title=`Remix of ${m}`,i.history.push({timestamp:Date.now(),action:"remix",details:`Remixed from "${m}" (seed: ${e})`}),i}function ky(s,t){const e=[];if(s.metadata.tempo!==t.metadata.tempo){const l=t.metadata.tempo-s.metadata.tempo,h=l>0?"+":"";e.push(`Tempo: ${s.metadata.tempo} -> ${t.metadata.tempo} BPM (${h}${l})`)}s.metadata.key.root!==t.metadata.key.root&&e.push(`Key: ${s.metadata.key.root} ${s.metadata.key.mode} -> ${t.metadata.key.root} ${t.metadata.key.mode}`);const n=s.tracks.flatMap(l=>l.notes.map(h=>h.velocity)),i=t.tracks.flatMap(l=>l.notes.map(h=>h.velocity));if(n.length>0&&i.length>0){const l=n.reduce((u,p)=>u+p,0)/n.length,h=i.reduce((u,p)=>u+p,0)/i.length;if(Math.abs(l-h)>1){const u=Math.round((h/l-1)*100),p=u>=0?"+":"";e.push(`Velocity: ${p}${u}% overall (avg ${Math.round(l)} -> ${Math.round(h)})`)}}for(let l=0;l<s.tracks.length&&l<t.tracks.length;l++){const h=s.tracks[l],u=t.tracks[l];h.instrument!==u.instrument&&e.push(`Track "${u.name}": ${h.instrument} -> ${u.instrument}`)}let o=0,r=0,a=0,c=0;for(let l=0;l<s.tracks.length&&l<t.tracks.length;l++){const h=s.tracks[l].notes,u=t.tracks[l].notes,p=Math.min(h.length,u.length);c+=p;for(let d=0;d<p;d++){const g=Er(s.metadata.key.root),m=((Er(t.metadata.key.root)-g)%12+12)%12,f=Ns(h[d].pitch+m,0,127);u[d].pitch!==f&&o++,Math.abs(h[d].duration-u[d].duration)>.001&&r++,h[d].articulation!==u[d].articulation&&a++}}if(o>0){const l=c>0?Math.round(o/c*100):0;e.push(`Pitch variations: ${o} notes shifted (~${l}%)`)}if(r>0){const l=c>0?Math.round(r/c*100):0;e.push(`Duration changes: ${r} notes stretched/compressed (~${l}%)`)}if(a>0){const l=c>0?Math.round(a/c*100):0;e.push(`Articulation changes: ${a} notes re-articulated (~${l}%)`)}return e.length===0&&e.push("No significant changes detected"),e}const Cy={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},Ey={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class Ty{constructor(){y(this,"activeTransitions",[])}trigger(t,e){const n=e??Ey[t];let i=0,o=[0,0,0],r=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":r=1.5;break;case"pull-back":r=.3;break;case"flash-white":o=[1,1,1],i=1;break;case"flash-black":o=[0,0,0],i=1;break;case"bloom-burst":o=[1,1,1],i=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:n,initialFlash:i,flashColor:o,initialZoom:r,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...Cy};let e=[0,0,0],n=0,i=[.5,.5],o=0,r=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const h=this.activeTransitions[l];h.elapsed+=t;const u=Math.min(h.elapsed/h.duration,1);if(u>=1){c.push(l);continue}switch(h.type){case"crossfade":a=h.initialLerp*(1-u);break;case"hard-cut":a=h.initialLerp;break;case"zoom-punch":{const p=Math.exp(-u*6);r*=1+(h.initialZoom-1)*p;break}case"pull-back":{const p=u*u*(3-2*u);r*=h.initialZoom+(1-h.initialZoom)*p;break}case"flash-white":case"flash-black":{const p=Math.exp(-u*4),d=h.initialFlash*p;d>n&&(n=d,e=[...h.flashColor]);break}case"bloom-burst":{const p=Math.exp(-u*3.5),d=h.initialFlash*p;d>n&&(n=d,e=[...h.flashColor]);break}case"ripple":{const p=Math.exp(-u*3);o=Math.max(o,h.initialRipple*p),i=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:n,rippleCenter:i,rippleAmount:o,zoomMultiplier:r,lerpOverride:a}}}const Sy={clean:{bloomIntensity:.05,vignetteStrength:.3,chromaticAmount:0,trailAmount:0,anamorphicStreak:0},cinematic:{bloomIntensity:.25,vignetteStrength:.55,chromaticAmount:.003,trailAmount:.2,anamorphicStreak:.15},dreamy:{bloomIntensity:.45,vignetteStrength:.35,chromaticAmount:.001,trailAmount:.6,anamorphicStreak:0},intense:{bloomIntensity:.55,vignetteStrength:.2,chromaticAmount:.006,trailAmount:0,anamorphicStreak:.35},reactive:null},My={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},Cl=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function It(s,t,e){return s+(t-s)*e}class Iy{constructor(){y(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:Cl.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:Cl.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"beatPosition",0);y(this,"lerpFactor",.02);y(this,"agentInfluence",null);y(this,"manualTheme",null);y(this,"currentThemeId","cosmic");y(this,"visualizationMode","julia");y(this,"sections",[]);y(this,"currentSection",null);y(this,"sectionModeCallback",null);y(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});y(this,"transitionEngine",new Ty);y(this,"energyCurve",[]);y(this,"cameraPath",null);y(this,"currentTension",0);y(this,"audioAnalysis",null);y(this,"beatKick",0);y(this,"audioZoomPulse",1);y(this,"audioColorSpeed",0);y(this,"audioJuliaSpeed",1);y(this,"symmetryMode",0);y(this,"symmetryAmount",0);y(this,"gravityPoint",[.5,.5]);y(this,"gravityStrength",0);y(this,"gravityTarget",0);y(this,"juliaCOverride",null);y(this,"frozen",!1);y(this,"frozenParams",null);y(this,"shatterAmount",0);y(this,"audioReactivityScale",1);y(this,"postOverrides",{})}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=Bn.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(n=>[...n.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return{...this.postParams,symmetryMode:this.symmetryMode,symmetryAmount:this.symmetryAmount,gravityPoint:this.gravityPoint,gravityStrength:this.gravityStrength,shatterAmount:this.shatterAmount}}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}adjustZoom(t){this.targetParams.zoom*=1+t,this.targetParams.zoom=Math.max(.01,Math.min(10,this.targetParams.zoom))}setAudioReactivityScale(t){this.audioReactivityScale=Math.max(0,Math.min(1,t))}getAudioReactivityScale(){return this.audioReactivityScale}setMoodPreset(t){this.postOverrides=Sy[t]??{}}setPostProcessOverride(t,e){e===null?delete this.postOverrides[t]:this.postOverrides[t]=e}clearPostProcessOverrides(){this.postOverrides={}}setCustomPalette(t){this.targetParams.palette=t.map(e=>[...e.color])}setSymmetryMode(t,e){this.symmetryMode=t,this.symmetryAmount=e}setGravityWell(t,e){this.gravityPoint=[t,e],this.gravityTarget=1}releaseGravityWell(){this.gravityTarget=0}setJuliaCOverride(t,e){this.juliaCOverride=[t,e]}clearJuliaCOverride(){this.juliaCOverride=null}isJuliaCOverrideActive(){return this.juliaCOverride!==null}setFrozen(t){var e;t&&!this.frozen&&(this.frozenParams={...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:(e=this.currentParams.palette)==null?void 0:e.map(n=>[...n]),interiorColor:this.currentParams.interiorColor?[...this.currentParams.interiorColor]:void 0,glowColor:this.currentParams.glowColor?[...this.currentParams.glowColor]:void 0}),this.frozen=t}isFrozen(){return this.frozen}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let n=0,i=e.length-1;for(;n<i-1;){const l=n+i>>1;e[l].beat<=t?n=l:i=l}const o=e[n],r=e[i],a=r.beat-o.beat;if(a<=0)return o.energy;const c=(t-o.beat)/a;switch(r.curve){case"step":return o.energy;case"linear":return o.energy+(r.energy-o.energy)*c;case"exponential":{const l=Math.max(.001,o.energy),h=Math.max(.001,r.energy);return l*Math.pow(h/l,c)}case"smooth":{const l=c*c*(3-2*c);return o.energy+(r.energy-o.energy)*l}default:return o.energy+(r.energy-o.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break;case"constellation":this.targetParams.zoom=.3,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break;case"eq-landscape":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=80;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((f,_)=>f+_.pitch,0)/e.length-64)/64*1.5,c=e.map(f=>f.pitch),h=-.5+(Math.max(...c)-Math.min(...c))/127*.5,p=.5+new Set(e.map(f=>f.pitch%12)).size*.15,d=e.reduce((f,_)=>f+_.velocity,0)/e.length,g=Math.round(80+d/127*220),m=.45/(1+e.length*.01);this.targetParams.center=[h,a],this.targetParams.zoom=m,this.targetParams.maxIterations=g,this.targetParams.colorCycles=p}const n=t.metadata.key.root,i=My[n]??0,o=t.metadata.key.mode;if(this.targetParams.colorShift=i+(o==="minor"?.1:0),!this.manualTheme){const r=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=uy(r,o,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(n=>t>=n.startBeat&&t<n.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t;const e=this.audioReactivityScale;this.audioZoomPulse=1+t.bass*.15*e,this.audioJuliaSpeed=1+t.mid*2*e,this.audioColorSpeed=t.high*.02*e,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength*e),this.shatterAmount=Math.max(this.shatterAmount,t.beatStrength*.8*e))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0,this.gravityStrength=0,this.gravityTarget=0,this.shatterAmount=0,this.frozen=!1,this.frozenParams=null,this.juliaCOverride=null}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,h,u,p;if(this.frozen&&this.frozenParams)return this.frozenParams.time+=t,this.gravityStrength=It(this.gravityStrength,this.gravityTarget,.05),this.shatterAmount*=.88,this.transitionEngine.tick(t),this.frozenParams;const e=this.transitionEngine.tick(t),n=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[It(this.currentParams.center[0],this.targetParams.center[0],n),It(this.currentParams.center[1],this.targetParams.center[1],n)],this.currentParams.zoom=It(this.currentParams.zoom,this.targetParams.zoom,n),this.cameraPath){const d=dy(this.cameraPath,this.beatPosition);if(d&&(this.currentParams.center=d.center,this.currentParams.zoom=d.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const g=this.cameraPath.audioModulation;if(g.bassSway>0){const b=this.audioAnalysis.bass*g.bassSway*.1;this.currentParams.center[0]+=b*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=b*Math.cos(this.beatPosition*.1)}if(g.centroidDrift>0){const b=(this.audioAnalysis.spectralCentroid-.5)*g.centroidDrift*.05;this.currentParams.center[0]+=b,this.currentParams.center[1]+=b*.7}g.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,g.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const i=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(It(this.currentParams.maxIterations,this.targetParams.maxIterations,n)+i)),this.currentParams.colorShift=It(this.currentParams.colorShift,this.targetParams.colorShift,n),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=It(this.currentParams.colorCycles,this.targetParams.colorCycles,n),this.currentParams.palette&&this.targetParams.palette)for(let d=0;d<6;d++)for(let g=0;g<3;g++)this.currentParams.palette[d][g]=It(this.currentParams.palette[d][g],this.targetParams.palette[d][g],n);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let d=0;d<3;d++)this.currentParams.interiorColor[d]=It(this.currentParams.interiorColor[d],this.targetParams.interiorColor[d],n);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let d=0;d<3;d++)this.currentParams.glowColor[d]=It(this.currentParams.glowColor[d],this.targetParams.glowColor[d],n);const o=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*o),.7885*Math.cos(this.beatPosition*o*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*o),.3+.2*Math.cos(this.beatPosition*o)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*o*.3),.5*Math.cos(this.beatPosition*o*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*o*.5),Math.cos(this.beatPosition*o*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*o*.2),.06+.005*Math.cos(this.beatPosition*o*.15)];break;case"constellation":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*o*.2),.5*Math.cos(this.beatPosition*o*.15)];break;case"eq-landscape":this.currentParams.juliaC=[.3*Math.sin(this.beatPosition*o*.3),.3*Math.cos(this.beatPosition*o*.25)];break}if(this.juliaCOverride&&(this.currentParams.juliaC=[this.juliaCOverride[0]*3-1.5,this.juliaCOverride[1]*3-1.5]),this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const d=this.getEnergyFromCurve(this.beatPosition),g=this.getEnergyFromCurve(this.beatPosition-2);if(d>=0&&g>=0){const b=d-g;this.currentTension=d*.5+Math.max(0,b)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const r=1+this.currentTension*.3;this.currentParams.juliaC[0]*=r,this.currentParams.juliaC[1]*=r,this.currentParams.audioBass=Math.min(1,(((h=this.audioAnalysis)==null?void 0:h.bass)??0)*this.audioReactivityScale),this.currentParams.audioEnergy=Math.min(1,(((u=this.audioAnalysis)==null?void 0:u.rms)??0)*this.audioReactivityScale);const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((p=this.currentSection)==null?void 0:p.energyLevel)??.15;if(this.postParams.bloomIntensity=It(.15,.6,c),this.postParams.vignetteStrength=It(.5,.3,c),this.postParams.chromaticAmount=It(0,.006,c),this.postParams.vignetteStrength=Math.min(1,this.postParams.vignetteStrength+this.currentTension*.1),this.postParams.chromaticAmount=Math.min(.01,this.postParams.chromaticAmount+this.currentTension*.002),this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?It(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?It(0,.4,(c-.5)*2):0,this.postOverrides.bloomIntensity!==void 0&&(this.postParams.bloomIntensity=this.postOverrides.bloomIntensity),this.postOverrides.vignetteStrength!==void 0&&(this.postParams.vignetteStrength=this.postOverrides.vignetteStrength),this.postOverrides.chromaticAmount!==void 0&&(this.postParams.chromaticAmount=this.postOverrides.chromaticAmount),this.postOverrides.trailAmount!==void 0&&(this.postParams.trailAmount=this.postOverrides.trailAmount),this.postOverrides.anamorphicStreak!==void 0&&(this.postParams.anamorphicStreak=this.postOverrides.anamorphicStreak),this.currentSection){const d=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(d*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*It(1,1.3,d)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*It(1,1.2,d)))}return this.gravityStrength=It(this.gravityStrength,this.gravityTarget,.05),this.shatterAmount*=.88,this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const n of t.tracks)n.muted||e.push(...n.notes);return e}}const El=50;class Ay{constructor(t="ws://localhost:9900"){y(this,"ws",null);y(this,"composition",null);y(this,"reconnectTimer",null);y(this,"messageQueue",[]);y(this,"stateListeners",[]);y(this,"playbackListeners",[]);y(this,"connectionListeners",[]);y(this,"compositionListListeners",[]);y(this,"agentVisualsListeners",[]);y(this,"themeListeners",[]);y(this,"visualizationModeListeners",[]);y(this,"blueprintListeners",[]);y(this,"cameraPathListeners",[]);y(this,"layerSetupListeners",[]);y(this,"transitionTriggerListeners",[]);y(this,"url");this.url=t,this.connect()}connect(){try{console.log("[state] Connecting to",this.url),this.ws=new WebSocket(this.url),this.ws.onopen=()=>{if(console.log("[state] WebSocket connected"),this.notifyConnection(!0),this.messageQueue.length>0){const t=this.messageQueue.splice(0);console.log(`[state] Flushing ${t.length} queued messages`);for(const e of t)this.ws.send(JSON.stringify(e))}this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);console.log("[state] Received:",e.type),this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=t=>{console.log("[state] WebSocket closed, code:",t.code,"reason:",t.reason),this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=t=>{var e;console.error("[state] WebSocket error:",t),(e=this.ws)==null||e.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}removeStateListener(t){const e=this.stateListeners.indexOf(t);e>=0&&this.stateListeners.splice(e,1)}onPlaybackCommand(t){return this.playbackListeners.push(t),()=>{const e=this.playbackListeners.indexOf(t);e>=0&&this.playbackListeners.splice(e,1)}}onConnectionChange(t){return this.connectionListeners.push(t),()=>{const e=this.connectionListeners.indexOf(t);e>=0&&this.connectionListeners.splice(e,1)}}onCompositionList(t){return this.compositionListListeners.push(t),()=>{const e=this.compositionListListeners.indexOf(t);e>=0&&this.compositionListListeners.splice(e,1)}}onAgentVisualsUpdate(t){return this.agentVisualsListeners.push(t),()=>{const e=this.agentVisualsListeners.indexOf(t);e>=0&&this.agentVisualsListeners.splice(e,1)}}onThemeUpdate(t){return this.themeListeners.push(t),()=>{const e=this.themeListeners.indexOf(t);e>=0&&this.themeListeners.splice(e,1)}}onVisualizationModeUpdate(t){return this.visualizationModeListeners.push(t),()=>{const e=this.visualizationModeListeners.indexOf(t);e>=0&&this.visualizationModeListeners.splice(e,1)}}onBlueprintUpdate(t){return this.blueprintListeners.push(t),()=>{const e=this.blueprintListeners.indexOf(t);e>=0&&this.blueprintListeners.splice(e,1)}}onCameraPathUpdate(t){return this.cameraPathListeners.push(t),()=>{const e=this.cameraPathListeners.indexOf(t);e>=0&&this.cameraPathListeners.splice(e,1)}}onLayerSetupUpdate(t){return this.layerSetupListeners.push(t),()=>{const e=this.layerSetupListeners.indexOf(t);e>=0&&this.layerSetupListeners.splice(e,1)}}onTransitionTrigger(t){return this.transitionTriggerListeners.push(t),()=>{const e=this.transitionTriggerListeners.indexOf(t);e>=0&&this.transitionTriggerListeners.splice(e,1)}}send(t){var e;return((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN?(this.ws.send(JSON.stringify(t)),!0):(this.messageQueue.length<El?(this.messageQueue.push(t),console.log(`[state] Queued message (${this.messageQueue.length}/${El}):`,t.type)):console.warn("[state] Message queue full, dropping:",t.type),!1)}getQueuedCount(){return this.messageQueue.length}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}function L2(s,t){const e=new Map,n=new rt(_t,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",n);const i=new rt(an,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",i);const o=new Lt({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",o);const r=new rt(_t,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",r);const a={noise:new So({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new qn({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new To({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new rt(Eo,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new rt(_t,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const h=new je({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",h);const u=new rt(an,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",u);const p=new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});p.set({portamento:.05}),e.set("lead",p);const d=new rt(_t,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",d);const g=new rt(_t,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",g);const b=new rt(_t,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",b);const m=new je({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",m);const f=new je({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",f);const _=new rt(_t,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",_);const v=new rt(_t,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});e.set("kalimba",v);const w=new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});e.set("cello",w);const x=new rt(_t,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});e.set("flute",x);const T=new rt(an,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});e.set("choir",T);const C=new Lt({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});e.set("subbass",C);const E=new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});if(e.set("wobble",E),s&&t)for(const[k,M]of e){const S=t.get(k);S&&s.connectInstrument(M,k,S)}else for(const[,k]of e)at(k)?(k.noise.toDestination(),k.membrane.toDestination(),k.metal.toDestination()):k.toDestination();return e}function Ny(s){switch(s){case"piano":return new rt(_t,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});case"strings":return new rt(an,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});case"bass":return new Lt({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});case"synth":return new rt(_t,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});case"drums":return{noise:new So({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new qn({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new To({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};case"organ":return new rt(Eo,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});case"bells":return new rt(_t,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});case"pluck":return new je({attackNoise:1,dampening:4e3,resonance:.9});case"pad":return new rt(an,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});case"lead":const t=new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});return t.set({portamento:.05}),t;case"brass":return new rt(_t,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});case"woodwind":return new rt(_t,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});case"marimba":return new rt(_t,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});case"harp":return new je({attackNoise:.8,dampening:5e3,resonance:.97});case"guitar":return new je({attackNoise:1.5,dampening:3500,resonance:.92});case"sitar":return new rt(_t,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});case"kalimba":return new rt(_t,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});case"cello":return new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});case"flute":return new rt(_t,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});case"choir":return new rt(an,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});case"subbass":return new Lt({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});case"wobble":return new Lt({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});default:return console.warn(`Unknown instrument type: ${s}, falling back to piano`),new rt(_t,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}})}}function at(s){return typeof s=="object"&&"noise"in s&&"membrane"in s&&"metal"in s}function Tr(s){return s instanceof je}const Py={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2,cello:-.25,flute:.3,choir:0,subbass:0,wobble:.05};class Tl{constructor(){y(this,"masterChannel");y(this,"masterCompressor");y(this,"masterReverb");y(this,"masterLimiter");y(this,"masterConvolver",null);y(this,"currentReverbPreset","algorithmic");y(this,"trackChannels",new Map);y(this,"perTrackEffects",new Map);y(this,"trackEffectNodes",new Map);y(this,"sidechainGains",new Map);y(this,"sidechainTargets",new Map);this.masterLimiter=new Na(-1),this.masterReverb=new Ft({decay:3,wet:.3}),this.masterCompressor=new ke({threshold:-18,ratio:3}),this.masterChannel=new sn({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,n){const i=new sn({volume:0});i.pan.value=Py[e]??0,this.trackChannels.set(n,i);const o=[],r=new re({frequency:2e4,type:"lowpass",rolloff:-12});o.push(r);const a={automationFilter:r};switch(e){case"piano":{const l=new de({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(o.push(l),a.chorus=l,at(t))break;t.connect(l),l.connect(r);break}case"strings":{if(at(t))break;const l=new de({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),h=new Ft({decay:4,wet:.5});o.push(l,h),a.chorus=l,a.reverb=h,t.connect(l),l.connect(h),h.connect(r);break}case"bass":{const l=new ke({threshold:-12,ratio:4,attack:.003,release:.1}),h=new re({frequency:300,type:"lowpass",rolloff:-12});if(o.push(l,h),at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"synth":{const l=new Ji({delayTime:"8n",feedback:.3,wet:.2});if(o.push(l),a.delay=l,at(t))break;t.connect(l),l.connect(r);break}case"drums":{const l=new re({frequency:60,type:"highpass"}),h=new ke({threshold:-15,ratio:3,attack:.001,release:.05});o.push(l,h),at(t)&&(t.noise.connect(l),t.membrane.connect(l),t.metal.connect(l),l.connect(h),h.connect(r));break}case"organ":{const l=new de({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),h=new Ta({frequency:5,depth:.6}).start();if(o.push(l,h),a.chorus=l,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"bells":{const l=new Ft({decay:5,wet:.6});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"pluck":{const l=new de({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),h=new ke({threshold:-15,ratio:3});if(o.push(l,h),a.chorus=l,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"pad":{const l=new to({frequency:.5,octaves:3,baseFrequency:350}),h=new Ft({decay:6,wet:.7});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"lead":{const l=new Qi({distortion:.2,wet:.3}),h=new Os({frequency:5,depth:.1}),u=new Ji({delayTime:"8n",feedback:.25,wet:.2});if(o.push(l,h,u),a.distortion=l,a.delay=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"brass":{const l=new ke({threshold:-15,ratio:3}),h=new Ft({decay:1.5,wet:.3});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"woodwind":{const l=new re({frequency:1800,type:"bandpass",Q:1.5}),h=new Ft({decay:2.5,wet:.4}),u=new de({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(o.push(l,h,u),a.reverb=h,a.chorus=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"marimba":{const l=new Ft({decay:2,wet:.4});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"harp":{const l=new Ft({decay:4,wet:.5}),h=new de({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(o.push(l,h),a.reverb=l,a.chorus=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"guitar":{const l=new de({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),h=new Ft({decay:1.5,wet:.25});if(o.push(l,h),a.chorus=l,a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"sitar":{const l=new Os({frequency:5.5,depth:.15}),h=new Ft({decay:4,wet:.5});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"kalimba":{const l=new Ft({decay:3,wet:.45});if(o.push(l),a.reverb=l,at(t))break;t.connect(l),l.connect(r);break}case"cello":{const l=new Os({frequency:4,depth:.1}),h=new de({frequency:.6,delayTime:3.5,depth:.4,wet:.15}).start(),u=new Ft({decay:3,wet:.4});if(o.push(l,h,u),a.chorus=h,a.reverb=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"flute":{const l=new re({frequency:2500,type:"bandpass",Q:1.2}),h=new Ft({decay:3,wet:.45}),u=new de({frequency:1.2,delayTime:3,depth:.2,wet:.1}).start();if(o.push(l,h,u),a.reverb=h,a.chorus=u,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}case"choir":{const l=new to({frequency:.3,octaves:2,baseFrequency:400}),h=new Ft({decay:5,wet:.65});if(o.push(l,h),a.reverb=h,at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"subbass":{const l=new ke({threshold:-10,ratio:5,attack:.003,release:.1}),h=new re({frequency:200,type:"lowpass",rolloff:-24});if(o.push(l,h),at(t))break;t.connect(l),l.connect(h),h.connect(r);break}case"wobble":{const l=new Ca({frequency:4,baseFrequency:100,octaves:4,depth:.8}).start(),h=new Qi({distortion:.3,wet:.4}),u=new ke({threshold:-12,ratio:4,attack:.003,release:.1});if(o.push(l,h,u),a.distortion=h,at(t))break;t.connect(l),l.connect(h),h.connect(u),u.connect(r);break}default:{at(t)?(t.noise.connect(r),t.membrane.connect(r),t.metal.connect(r)):t.connect(r);break}}const c=new Y(1);return r.connect(c),c.connect(i),this.sidechainGains.set(n,c),o.push(c),this.perTrackEffects.set(n,o),this.trackEffectNodes.set(n,a),i.connect(this.masterChannel),i}setTrackVolume(t,e){const n=this.trackChannels.get(t);n&&(n.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const n=this.trackChannels.get(t);n&&(n.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,n){const i=this.trackChannels.get(t),o=this.trackEffectNodes.get(t);switch(e){case"volume":i&&i.volume.rampTo(n<=.001?-60:20*Math.log10(Math.max(.001,n)),.05);break;case"pan":i&&i.pan.rampTo(Math.max(-1,Math.min(1,n)),.05);break;case"filterCutoff":o!=null&&o.automationFilter&&o.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,n)),.05);break;case"filterResonance":o!=null&&o.automationFilter&&o.automationFilter.Q.rampTo(Math.max(0,Math.min(20,n)),.05);break;case"reverbWet":o!=null&&o.reverb&&o.reverb.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayWet":o!=null&&o.delay&&o.delay.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayFeedback":o!=null&&o.delay&&o.delay.feedback.rampTo(Math.max(0,Math.min(.95,n)),.05);break;case"distortion":o!=null&&o.distortion&&(o.distortion.distortion=Math.max(0,Math.min(1,n)));break;case"chorusWet":o!=null&&o.chorus&&o.chorus.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"tempo":Tt().bpm.value=Math.max(20,Math.min(300,n));break}}setupSidechain(t,e){this.sidechainTargets.has(t)||this.sidechainTargets.set(t,new Set),this.sidechainTargets.get(t).add(e)}clearSidechain(t){for(const[,e]of this.sidechainTargets)e.delete(t)}triggerSidechainDuck(t,e){const n=this.sidechainTargets.get(t);if(!n||n.size===0)return;const i=e??ru();for(const o of n){const r=this.sidechainGains.get(o);r&&(r.gain.cancelScheduledValues(i),r.gain.setValueAtTime(r.gain.value,i),r.gain.linearRampToValueAtTime(.25,i+.01),r.gain.linearRampToValueAtTime(1,i+.21))}}setReverbPreset(t){if(t===this.currentReverbPreset)return;if(t==="algorithmic"){this.masterConvolver&&(this.masterCompressor.disconnect(this.masterConvolver),this.masterConvolver.disconnect(this.masterLimiter),this.masterConvolver.dispose(),this.masterConvolver=null),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.currentReverbPreset="algorithmic";return}const e=this.generateIR(t);this.currentReverbPreset==="algorithmic"?(this.masterCompressor.disconnect(this.masterReverb),this.masterReverb.disconnect(this.masterLimiter)):this.masterConvolver&&(this.masterCompressor.disconnect(this.masterConvolver),this.masterConvolver.disconnect(this.masterLimiter),this.masterConvolver.dispose()),this.masterConvolver=new Pa(e),this.masterConvolver.wet.value=.3,this.masterCompressor.connect(this.masterConvolver),this.masterConvolver.connect(this.masterLimiter),this.currentReverbPreset=t}getReverbPreset(){return this.currentReverbPreset}generateIR(t){const e=Pt().rawContext,n=e.sampleRate;let i,o,r;switch(t){case"hall":i=3,o=2,r=8e3;break;case"cathedral":i=5,o=1.2,r=4e3;break;case"plate":i=1.5,o=4,r=16e3;break;case"room":i=.8,o=5,r=1e4;break;default:i=2,o=2.5,r=8e3;break}const a=Math.ceil(n*i),c=e.createBuffer(2,a,n),l=1/(2*Math.PI*r),h=1/n,u=h/(l+h);for(let p=0;p<2;p++){const d=c.getChannelData(p);let g=0;for(let b=0;b<a;b++){const m=b/n,f=Math.random()*2-1,_=u*f+(1-u)*g;g=_,d[b]=_*Math.exp(-o*m)}}return c}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.sidechainGains.clear(),this.sidechainTargets.clear(),this.masterConvolver&&(this.masterConvolver.dispose(),this.masterConvolver=null),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class Sl{constructor(t){y(this,"lanes",[]);y(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const n=this.evaluateLane(e,t);n!==void 0&&this.effects.setTrackParam(e.trackId,e.param,n)}}evaluateLane(t,e){const{points:n}=t;if(n.length===0||e<n[0].beat)return;if(e>=n[n.length-1].beat)return n[n.length-1].value;let i=0,o=n.length-1;for(;i<o-1;){const h=i+o>>1;n[h].beat<=e?i=h:o=h}const r=n[i],a=n[o],c=a.beat-r.beat;if(c<=0)return r.value;const l=(e-r.beat)/c;return this.interpolate(r.value,a.value,l,a.curve)}interpolate(t,e,n,i){switch(i){case"step":return t;case"linear":return t+(e-t)*n;case"exponential":{const o=Math.max(.001,t),r=Math.max(.001,e);return o*Math.pow(r/o,n)}case"smooth":{const o=n*n*(3-2*n);return t+(e-t)*o}default:return t+(e-t)*n}}}class Ry{constructor(){y(this,"trackNotes",new Map);y(this,"trackPhrases",new Map)}setTrackNotes(t,e){const n=[...e].sort((i,o)=>i.startBeat-o.startBeat);this.trackNotes.set(t,n),this.trackPhrases.set(t,this.detectPhrases(n))}processNote(t,e,n){const i=t.startBeat-1;let o=t.velocity,r=t.duration,a=i;((n==null?void 0:n.phraseShaping)??!0)&&(o=this.applyPhraseShaping(t,o));const l=t.articulation??"normal",h=this.applyArticulation(l,o,r);o=h.velocity,r=h.duration;const u=(n==null?void 0:n.grooveTemplate)??"straight";a=this.applyGrooveTemplate(u,a,t,e),o=Math.max(1,Math.min(127,Math.round(o))),r=Math.max(.01,r),a=Math.max(0,a);let p;return((n==null?void 0:n.dynamicSynthesis)??!0)&&(p=this.computeSynthParams(o,e)),{time:a,velocity:o,duration:r,synthParams:p}}detectPhrases(t){if(t.length===0)return[];const e=[];let n=0;for(let i=1;i<t.length;i++){const o=t[i-1].startBeat+t[i-1].duration;t[i].startBeat-o>1&&(e.push({startIdx:n,endIdx:i,noteCount:i-n}),n=i)}return e.push({startIdx:n,endIdx:t.length,noteCount:t.length-n}),e}applyPhraseShaping(t,e){const n=this.trackPhrases.get(t.trackId),i=this.trackNotes.get(t.trackId);if(!n||!i||n.length===0)return e;const o=i.findIndex(u=>u.startBeat===t.startBeat&&u.pitch===t.pitch);if(o===-1)return e;const r=n.find(u=>o>=u.startIdx&&o<u.endIdx);if(!r||r.noteCount<=1)return e;const a=(o-r.startIdx)/(r.noteCount-1),c=.6;let l;if(a<=c){const u=a/c;l=u*u}else{const u=(a-c)/(1-c);l=1-u*u*.6}const h=(l-.5)*.3;return e*(1+h)}applyArticulation(t,e,n){switch(t){case"staccato":return{velocity:e*1.1,duration:n*.3};case"legato":return{velocity:e*.95,duration:n*1.05};case"accent":return{velocity:e*1.2,duration:n};case"tenuto":return{velocity:e,duration:n*1.1};case"ghost":return{velocity:e*.3,duration:n};case"normal":default:return{velocity:e,duration:n}}}applyGrooveTemplate(t,e,n,i){switch(t){case"straight":return this.applyStraight(e,i);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,n);case"push":return this.applyPush(e,i);case"drag":return this.applyDrag(e,i);default:return this.applyStraight(e,i)}}applyStraight(t,e){const i={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006,cello:.012,flute:.008,choir:.015,subbass:.004,wobble:.004}[e]??.008,o=(Math.random()*2-1)*i;return t+o}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const i=(Math.random()*2-1)*.006;return t+i}applyFunk(t){const e=t%4,n=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const i=n*4%1;if(i>.1&&i<.9){const r=Math.random()*.02-.005;return t+r}const o=(Math.random()*2-1)*.005;return t+o}applyRubato(t,e){const n=this.trackPhrases.get(e.trackId),i=this.trackNotes.get(e.trackId);if(!n||!i)return t+(Math.random()*2-1)*.01;const o=i.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(o===-1)return t;const r=n.find(l=>o>=l.startIdx&&o<l.endIdx);if(!r||r.noteCount<=1)return t;const a=(o-r.startIdx)/(r.noteCount-1),c=(Math.sin(a*Math.PI*2)+1)*.0125;return t+c}applyPush(t,e){const i=(Math.random()*2-1)*.004;return t+-.016+i}applyDrag(t,e){const i=(Math.random()*2-1)*.004;return t+.016+i}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba","flute"].includes(e))return;let i;return t<40?i=3:t<=80?i=5+(t-40)/40*3:t<=100?i=8+(t-80)/20*2:i=10+(t-100)/27*4,{modulationIndex:i}}}const By=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Uo(s){const t=Math.floor(s/12)-1;return`${By[s%12]}${t}`}function qo(s,t=4){const n=String(s).split(":");if(n.length<3)return 0;const i=parseFloat(n[0])||0,o=parseFloat(n[1])||0,r=parseFloat(n[2])||0;return i*t+o+r/4}class Oy{constructor(){y(this,"instruments");y(this,"effects");y(this,"automationEngine");y(this,"expressionEngine");y(this,"beatCallbacks",[]);y(this,"noteCallbacks",[]);y(this,"scheduledEvents",[]);y(this,"beatEvent",null);y(this,"automationEvent",null);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"pendingSeekOffset",null);y(this,"lastScheduledTime",-1);y(this,"scheduleOffset",0);this.effects=new Tl,this.automationEngine=new Sl(this.effects),this.expressionEngine=new Ry,this.instruments=new Map}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;Tt().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new Tl,this.automationEngine=new Sl(this.effects),this.instruments=new Map;for(const n of t.tracks){const i=Ny(n.instrument);this.effects.connectInstrument(i,n.instrument,n.id),this.instruments.set(n.id,i)}for(const n of t.tracks)this.effects.setTrackVolume(n.id,n.volume??.8),this.effects.muteTrack(n.id,n.muted??!1);for(const n of t.tracks)n.sidechainSource&&this.effects.setupSidechain(n.sidechainSource,n.id);for(const n of t.tracks){if(n.muted)continue;const i=this.instruments.get(n.id);if(!i)continue;this.expressionEngine.setTrackNotes(n.id,n.notes);const o=[...n.notes].sort((r,a)=>r.startBeat-a.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const r of o)this.scheduleNote(r,i,n.instrument,n.volume??.8,n.expression)}this.beatEvent=Tt().scheduleRepeat(n=>{const i=Tt().position,o=qo(i);bl().schedule(()=>{this.beatCallbacks.forEach(r=>r(o+1))},n)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=Tt().scheduleRepeat(()=>{const n=Tt().position,i=qo(n);this.automationEngine.applyAtBeat(i+1)},"16n")}scheduleNote(t,e,n,i,o){const r=this.expressionEngine.processNote(t,n,o),a=r.time,c=r.velocity,l=`0:${r.duration}:0`;n==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const u=`0:${a+(n==="drums"?this.scheduleOffset:0)}:0`,p=Tt().schedule(d=>{var g;n==="drums"&&this.effects.triggerSidechainDuck(t.trackId,d),bl().schedule(()=>{this.noteCallbacks.forEach(b=>b(t))},d);try{if(n==="drums"&&at(e)){const b=c/127*i;if(t.pitch<=40)e.membrane.triggerAttackRelease(Uo(t.pitch),l,d,b);else if(t.pitch<=53){const m=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(m,d,b)}else{const m=tu(t.pitch,"midi").toFrequency(),_=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(m,_,d,b)}}else if(Tr(e))e.triggerAttack(Uo(t.pitch),d);else if(!at(e)){if(((g=r.synthParams)==null?void 0:g.modulationIndex)!==void 0)try{e.set({modulationIndex:r.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(Uo(t.pitch),l,d,c/127*i)}}catch{}},u);this.scheduledEvents.push(p)}clearScheduled(){for(const t of this.scheduledEvents)Tt().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(Tt().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(Tt().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{at(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),n=Math.floor(e/4),i=e-n*4,o=`${n}:${i}:0`;Tt().position=o,this.pendingSeekOffset=o}getCurrentBeat(){const t=Tt().position;return qo(t)+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}this.pendingSeekOffset!==null?(Tt().start(void 0,this.pendingSeekOffset),this.pendingSeekOffset=null):Tt().start()}pause(){Tt().pause()}stop(){Tt().stop(),Tt().position=0,this.pendingSeekOffset=null}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const n=Tt();if(t===null||e===null){n.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const i=Math.max(0,t-1),o=Math.max(0,e-1),r=Math.floor(i/4),a=i-r*4,c=Math.floor(o/4),l=o-c*4;n.loopStart=`${r}:${a}:0`,n.loopEnd=`${c}:${l}:0`,n.loop=!0}setSoloTracks(t,e,n){for(const i of e){const o=n.has(i)||t.size>0&&!t.has(i);this.effects.muteTrack(i,o)}}setSidechainSource(t,e){e?this.effects.setupSidechain(e,t):this.effects.clearSidechain(t)}setReverbPreset(t){this.effects.setReverbPreset(t)}getReverbPreset(){return this.effects.getReverbPreset()}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const Dy=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],jo=1024,Xn=8,Fy=15;class Ly{constructor(){y(this,"fft");y(this,"waveform");y(this,"prevSpectrum");y(this,"fluxHistory",[]);y(this,"fluxThreshold",0);y(this,"prevBandEnergy",new Array(Xn).fill(0));y(this,"bandFluxHistory",Array.from({length:Xn},()=>[]));y(this,"smoothedRms",0);this.fft=new Ma(jo),this.waveform=new Ia(256),Ei().connect(this.fft),Ei().connect(this.waveform),this.prevSpectrum=new Float32Array(jo/2)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),i=Pt().sampleRate/jo,o=new Float32Array(t.length);for(let O=0;O<t.length;O++){const G=Math.pow(10,t[O]/20);o[O]=G*G}let r=0,a=0,c=0,l=0,h=0;for(let O=0;O<t.length;O++){const G=O*i,ht=o[O];G<250?r+=ht:G<2e3?a+=ht:c+=ht,l+=ht,h+=G*ht}const u=Math.min(1,Math.sqrt(Math.max(0,r))*4),p=Math.min(1,Math.sqrt(Math.max(0,a))*3),d=Math.min(1,Math.sqrt(Math.max(0,c))*5),g=new Array(Xn).fill(0),b=[6,5,4,3.5,3,4,5,6];for(let O=0;O<Xn;O++){const[G,ht]=Dy[O];let K=0;for(let st=0;st<t.length;st++){const kt=st*i;kt>=G&&kt<ht&&(K+=o[st])}g[O]=Math.min(1,Math.sqrt(Math.max(0,K))*b[O])}const m=new Array(Xn).fill(!1);for(let O=0;O<Xn;O++){const G=Math.max(0,g[O]-this.prevBandEnergy[O]);this.bandFluxHistory[O].push(G),this.bandFluxHistory[O].length>Fy&&this.bandFluxHistory[O].shift();const K=(this.bandFluxHistory[O].length>0?this.bandFluxHistory[O].reduce((st,kt)=>st+kt,0)/this.bandFluxHistory[O].length:0)*1.5+.02;m[O]=G>K,this.prevBandEnergy[O]=g[O]}let f=0,_=0;for(let O=0;O<e.length;O++){const G=e[O];f+=G*G,_=Math.max(_,Math.abs(G))}const v=Math.min(1,Math.sqrt(f/e.length)*3),w=Math.min(1,_);v>this.smoothedRms?this.smoothedRms=this.smoothedRms+(v-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(v-this.smoothedRms)*.02;const x=this.smoothedRms,T=l>1e-4?h/l:0,C=Math.min(1,Math.max(0,(T-100)/8e3));let E=0,k=0,M=0;for(let O=0;O<t.length;O++){const G=Math.max(o[O],1e-12);E+=Math.log(G),k+=G,M++}let S=0;if(M>0&&k>1e-12){const O=Math.exp(E/M),G=k/M;S=G>1e-9?Math.min(1,O/G):0}let I=0;const P=l*.85;let N=t.length-1;for(let O=0;O<t.length;O++)if(I+=o[O],I>=P){N=O;break}const R=t.length>1?Math.min(1,N/(t.length-1)):0;let A=0;for(let O=0;O<t.length;O++){const G=t[O]-this.prevSpectrum[O];G>0&&(A+=G)}this.prevSpectrum.set(t),this.fluxHistory.push(A),this.fluxHistory.length>30&&this.fluxHistory.shift();const B=this.fluxHistory.length>0?this.fluxHistory.reduce((O,G)=>O+G,0)/this.fluxHistory.length:0;this.fluxThreshold=B*1.5+10;const V=A>this.fluxThreshold&&A>20,D=V?Math.min(1,(A-this.fluxThreshold)/(this.fluxThreshold+1)):0,q=Math.min(1,A/500);return{bass:u,mid:p,high:d,rms:x,peak:w,isBeat:V,beatStrength:D,spectralCentroid:C,bands:g,bandOnsets:m,spectralFlatness:S,spectralRolloff:R,spectralFlux:q}}dispose(){try{Ei().disconnect(this.fft),Ei().disconnect(this.waveform)}catch{}this.fft.dispose(),this.waveform.dispose()}}class zy{constructor(){y(this,"container");y(this,"avatarElements",new Map);y(this,"visuals",{avatars:[],fractalInfluences:[]});y(this,"composition",null);y(this,"currentBeat",0);y(this,"lastBeatInt",-1);y(this,"trackIntensities",new Map);y(this,"audioRms",0);y(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,n]of this.avatarElements)t.has(e)||(n.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let n=this.avatarElements.get(e.trackId);n||(n=document.createElement("div"),n.className="agent-avatar",n.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(n),this.avatarElements.set(e.trackId,n),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(n,e)}}updateAvatarElement(t,e){var c;const n=e.position.x*100,i=e.position.y*100;t.style.left=`${n}%`,t.style.top=`${i}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const o=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=o;const r=t.querySelector(".avatar-svg");r&&(r.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${o.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(r=>r.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const n=this.currentBeat;let i=0,o=0;for(const r of e.notes)n>=r.startBeat&&n<r.startBeat+r.duration&&(i+=r.velocity,o++);return o===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:i/o,noteCount:o}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const n=e.querySelector(".avatar-glow");n&&(n.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),n=e>this.lastBeatInt;this.lastBeatInt=e;for(const i of this.visuals.avatars){const o=this.getTrackActivity(i.trackId),r=this.trackIntensities.get(i.trackId)??0;let a=0;o.active&&(a=o.avgVelocity/127*Math.min(1,.5+o.noteCount*.15));const c=r+(a-r)*.08;this.trackIntensities.set(i.trackId,c);const l=this.avatarElements.get(i.trackId);if(l){const u=c*(1+this.audioRms*.5),p=u>.05;l.classList.toggle("active",p);const d=l.querySelector(".avatar-glow");d&&(d.style.opacity=String(Math.min(1,u*.6+this.audioBeatFlash*.3)));const g=`hsl(${i.hueShift}, 80%, 60%)`,b=Math.round((u+this.audioBeatFlash*.5)*20);if(l.style.filter=u>.05?`drop-shadow(0 0 ${b}px ${g})`:"none",n&&i.animation==="ripple"&&c>.05){const m=document.createElement("div");m.className="ripple-effect",l.appendChild(m),m.addEventListener("animationend",()=>m.remove())}}const h=this.visuals.fractalInfluences.find(u=>u.trackId===i.trackId);if(h&&c>.01){const u=c*h.intensity;t.juliaCDelta[0]+=h.juliaCOffset[0]*u,t.juliaCDelta[1]+=h.juliaCOffset[1]*u,t.colorShiftDelta+=h.colorShiftOffset*u,t.zoomMultiplier*=1+(h.zoomFactor-1)*u}}return this.audioBeatFlash*=.85,t}}const ws={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},Vy={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function Uy(s){for(const t of s)if(ws[t])return ws[t];for(const t of s){const e=Vy[t];if(e&&ws[e])return ws[e]}return ws.cosmic}class qy{constructor(){y(this,"elements",[]);y(this,"composition",null);y(this,"currentBeat",0);y(this,"globalIntensity",0);y(this,"omIntensity",0);y(this,"brahmasmiGlow",0);y(this,"themeGlowColor",null);y(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=Bn.get(t);if(!e)return;const n=Uy(e.suggestedGenres);for(let r=0;r<this.elements.length&&r<n.texts.length;r++)this.elements[r].textContent=n.texts[r],this.elements[r].style.fontFamily=n.fontFamily||"";let i=[1,1,1],o=0;for(const r of e.palette){const a=r.color[0]*.299+r.color[1]*.587+r.color[2]*.114;a>o&&(o=a,i=r.color)}this.themePrimaryColor=i,this.themeGlowColor=[...e.glowColor];for(const r of this.elements){const a=Math.round(i[0]*255),c=Math.round(i[1]*255),l=Math.round(i[2]*255);r.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,n=this.currentBeat,i=this.composition.metadata.timeSignature.numerator;let o=0,r=0,a=0,c=!0;for(const b of e){if(b.muted)continue;a++;let m=0,f=0;for(const _ of b.notes)n>=_.startBeat&&n<_.startBeat+_.duration&&(m+=_.velocity,f++);f>0?(r++,o+=m/f):c=!1}const l=r>0?o/r:0,h=r>0?l/127:0;this.globalIntensity+=(h-this.globalIntensity)*.08;const u=l/127;this.omIntensity+=(u-this.omIntensity)*.08;const p=this.elements[0];if(p){const b=.15+this.omIntensity*.85,m=n%i,_=(m<.2||i>=4&&Math.abs(m-2)<.2)&&this.omIntensity>.1?1.05:1;p.style.filter=`brightness(${b.toFixed(2)})`,p.style.setProperty("--beat-scale",String(_)),this.applyColorShadow(p,t,this.omIntensity*.8)}const d=a>1&&c?1:0;this.brahmasmiGlow+=(d-this.brahmasmiGlow)*.08;const g=this.elements[4];if(g){const b=this.brahmasmiGlow;if(b>.05){let m=255,f=215,_=0;this.themePrimaryColor&&(m=Math.round(this.themePrimaryColor[0]*255),f=Math.round(this.themePrimaryColor[1]*255),_=Math.round(this.themePrimaryColor[2]*255));const v=`0 0 30px rgba(${m}, ${f}, ${_}, ${(b*.6).toFixed(2)}), 0 0 60px rgba(${m}, ${f}, ${_}, ${(b*.3).toFixed(2)})`;g.style.textShadow=v}this.applyColorShadow(g,t,b*.5)}for(let b=1;b<this.elements.length;b++){if(b===4)continue;const m=this.elements[b];if(!m)continue;const f=.6+this.globalIntensity*.4;m.style.filter=`brightness(${f.toFixed(2)})`,this.applyColorShadow(m,t,this.globalIntensity*.3)}}applyColorShadow(t,e,n){if(n<.01)return;const o=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(n*.5).toFixed(2)})`;let r,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),h=Math.round(this.themeGlowColor[2]*255);r=`rgba(${c}, ${l}, ${h}, 0.7)`,a=`rgba(${c}, ${l}, ${h}, ${(n*.25).toFixed(2)})`}else r="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(n*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${o}, 0 0 50px ${r}, 0 0 80px ${a}`}}const jy={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁",organ:"🎹",bells:"🔔",pluck:"🎵",pad:"☁",lead:"⚡",brass:"🎺",woodwind:"🎷",marimba:"🎶",harp:"🎵",guitar:"🎸",sitar:"🎶",kalimba:"🎵",cello:"🎻",flute:"🎵",choir:"🎤",subbass:"🔊",wobble:"🌊"};class $y{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"trackList");y(this,"isOpen",!1);y(this,"muteCallback",null);y(this,"volumeCallback",null);y(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.setAttribute("aria-label","Toggle mixer panel"),this.toggleBtn.setAttribute("aria-expanded","false"),this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel",this.panel.setAttribute("role","dialog"),this.panel.setAttribute("aria-label","Track mixer"),this.panel.setAttribute("aria-hidden","true");const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen),this.toggleBtn.setAttribute("aria-expanded",String(this.isOpen)),this.panel.setAttribute("aria-hidden",String(!this.isOpen))}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const n=document.createElement("div");n.className="mixer-track",n.dataset.trackId=e.id;const i=document.createElement("div");i.className="mixer-track-icon",i.textContent=jy[e.instrument]??"🎵",n.appendChild(i);const o=document.createElement("div");o.className="mixer-track-info";const r=document.createElement("div");r.className="mixer-track-name",r.textContent=e.name,o.appendChild(r);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,o.appendChild(a),n.appendChild(o);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.setAttribute("aria-label",`${e.muted?"Unmute":"Mute"} ${e.name}`),l.addEventListener("click",()=>{var p;const u=!e.muted;(p=this.muteCallback)==null||p.call(this,e.id,u)}),c.appendChild(l);const h=document.createElement("input");h.type="range",h.className="mixer-volume",h.min="0",h.max="1",h.step="0.01",h.value=String(e.volume),h.title=`Volume: ${Math.round(e.volume*100)}%`,h.setAttribute("aria-label",`Volume for ${e.name}`),h.addEventListener("input",()=>{var p;const u=parseFloat(h.value);h.title=`Volume: ${Math.round(u*100)}%`,(p=this.volumeCallback)==null||p.call(this,e.id,u)}),c.appendChild(h),n.appendChild(c),this.trackList.appendChild(n)}}onMuteChange(t){this.muteCallback=t}onVolumeChange(t){this.volumeCallback=t}}var Gy=`precision highp float;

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
}`,Wy=`attribute float a_index;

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
}`,Hy=`precision highp float;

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
}`;const Xy=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,kn=128,Cn=128,Ti=kn*Cn;class Yy{constructor(t){y(this,"gl");y(this,"initialized",!1);y(this,"enabled",!0);y(this,"intensityScale",1);y(this,"fbos",[]);y(this,"textures",[]);y(this,"pingPong",0);y(this,"simProg",null);y(this,"renderProg",null);y(this,"quadBuffer",null);y(this,"indexBuffer",null);y(this,"spawnQueue",[]);y(this,"nextFreeSlot",0);y(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const n=kn,i=Cn*2;for(let r=0;r<2;r++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const h=new Float32Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.FLOAT,h)}else{const h=new Uint8Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,h)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const h=new Uint8Array(n*i*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const r=this.textures[1];if(t.bindFramebuffer(t.FRAMEBUFFER,this.fbos[1]),t.bindTexture(t.TEXTURE_2D,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(n*i*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,i,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(Xy,Gy,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(Wy,Hy,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const o=new Float32Array(Ti);for(let r=0;r<Ti;r++)o[r]=r;t.bufferData(t.ARRAY_BUFFER,o,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}setEnabled(t){this.enabled=t}setIntensity(t){this.intensityScale=Math.max(0,Math.min(2,t))}isEnabled(){return this.enabled}getIntensity(){return this.intensityScale}createShader(t,e){const n=this.gl,i=n.createShader(t);if(n.shaderSource(i,e),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS)){const o=n.getShaderInfoLog(i);throw n.deleteShader(i),new Error(`[ParticleSystem] Shader compile error: ${o}`)}return i}compileProgram(t,e,n){const i=this.gl,o=this.createShader(i.VERTEX_SHADER,t),r=this.createShader(i.FRAGMENT_SHADER,e),a=i.createProgram();if(i.attachShader(a,o),i.attachShader(a,r),i.linkProgram(a),i.deleteShader(o),i.deleteShader(r),!i.getProgramParameter(a,i.LINK_STATUS)){const l=i.getProgramInfoLog(a);throw i.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of n)c[l]=i.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){if(this.enabled)if(this.intensityScale<1&&t.length>1){const e=Math.max(1,Math.round(t.length*this.intensityScale));this.spawnQueue.push(...t.slice(0,e))}else if(this.intensityScale>1){this.spawnQueue.push(...t);const e=Math.round(t.length*(this.intensityScale-1));for(let n=0;n<e&&n<t.length;n++)this.spawnQueue.push(t[n])}else this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,n=this.textures[e];t.bindTexture(t.TEXTURE_2D,n);for(const i of this.spawnQueue){const o=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%Ti;const r=o%kn,a=Math.floor(o/kn);if(this.hasFloatTexture){const c=new Float32Array([i.x,i.y,i.vx,i.vy]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([i.life,i.life,i.instrumentIndex/21,i.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Cn,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(i.x*255),Math.round(i.y*255),Math.round((i.vx+1)*.5*255),Math.round((i.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,i.life/5)*255),Math.round(Math.min(1,i.life/5)*255),Math.round(i.instrumentIndex/21*255),Math.round(Math.min(1,i.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Cn,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,n,i,o,r){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,h=a.getParameter(a.FRAMEBUFFER_BINDING),u=a.getParameter(a.VIEWPORT);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,kn,Cn*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const p=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(p),a.vertexAttribPointer(p,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,kn,Cn*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,n),a.uniform1f(d.u_audioEnergy,i),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,o*.3),r&&r.length>=8?(a.uniform4f(d.u_bands,r[0],r[1],r[2],r[3]),a.uniform4f(d.u_bandsHigh,r[4],r[5],r[6],r[7])):(a.uniform4f(d.u_bands,n,n*.8,o*.5,o),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),a.disableVertexAttribArray(p),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,h),a.viewport(u[0],u[1],u[2],u[3])}render(t,e,n,i,o){if(!this.initialized||!this.renderProg||!this.enabled)return;const r=this.gl,a=r.getParameter(r.BLEND),c=r.getParameter(r.BLEND_SRC_RGB),l=r.getParameter(r.BLEND_DST_RGB),h=r.getParameter(r.BLEND_SRC_ALPHA),u=r.getParameter(r.BLEND_DST_ALPHA);r.bindFramebuffer(r.FRAMEBUFFER,t),r.viewport(0,0,e,n),r.useProgram(this.renderProg.program),r.bindBuffer(r.ARRAY_BUFFER,this.indexBuffer);const p=r.getAttribLocation(this.renderProg.program,"a_index");r.enableVertexAttribArray(p),r.vertexAttribPointer(p,1,r.FLOAT,!1,0,0),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.textures[this.pingPong]);const d=this.renderProg.uniforms;r.uniform1i(d.u_particles,0),r.uniform2f(d.u_texSize,kn,Cn),r.uniform1f(d.u_pointScale,Math.min(e,n)/400),r.uniform3f(d.u_baseColor,o[0],o[1],o[2]),r.uniform1f(d.u_time,i),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE),r.drawArrays(r.POINTS,0,Ti),a?(r.enable(r.BLEND),r.blendFuncSeparate(c,l,h,u)):r.disable(r.BLEND),r.disableVertexAttribArray(p)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const Ml={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4},cello:{spawnCount:10,life:3.5,size:[3,7],speed:.08,gravity:.01,damping:.993,color:[.6,.35,.2],colorVariance:.12,shape:"circle",trail:.5},flute:{spawnCount:10,life:2.5,size:[2,5],speed:.1,gravity:-.008,damping:.99,color:[.7,.85,1],colorVariance:.12,shape:"star",trail:.4},choir:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.95,.7,.6],colorVariance:.15,shape:"circle",trail:.8},subbass:{spawnCount:6,life:1,size:[6,12],speed:.15,gravity:.12,damping:.955,color:[.15,.1,.6],colorVariance:.1,shape:"circle",trail:.1},wobble:{spawnCount:20,life:1.5,size:[2,7],speed:.25,gravity:.03,damping:.97,color:[.3,1,.4],colorVariance:.25,shape:"spark",trail:.3}},Il=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"];class Zy{constructor(){y(this,"pendingSpawns",[]);y(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const n=Ml[e],i=Il.indexOf(e),o=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,h=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:o+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:i,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}emitExternalNote(t,e){const n=Ml[e],i=Il.indexOf(e),o=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,h=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:o+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:i,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class Ky{constructor(t){y(this,"container");y(this,"titleEl");y(this,"fillEl");y(this,"glowEl");y(this,"currentTimeEl");y(this,"totalTimeEl");y(this,"progressWrapper");y(this,"trackEl");y(this,"totalBeats",0);y(this,"totalSeconds",0);y(this,"tempo",120);y(this,"seekCallback",null);y(this,"dragging",!1);y(this,"activePointerId",null);y(this,"onPointerDown",t=>{t.button===0&&(this.dragging=!0,this.activePointerId=t.pointerId,this.progressWrapper.setPointerCapture(t.pointerId),this.seekFromClientX(t.clientX))});y(this,"onPointerMove",t=>{!this.dragging||this.activePointerId!==t.pointerId||this.seekFromClientX(t.clientX)});y(this,"onPointerEnd",t=>{this.activePointerId===t.pointerId&&(this.dragging=!1,this.activePointerId=null,this.progressWrapper.hasPointerCapture(t.pointerId)&&this.progressWrapper.releasePointerCapture(t.pointerId))});this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}setupSeekInteraction(){this.progressWrapper.addEventListener("pointerdown",this.onPointerDown),this.progressWrapper.addEventListener("pointermove",this.onPointerMove),this.progressWrapper.addEventListener("pointerup",this.onPointerEnd),this.progressWrapper.addEventListener("pointercancel",this.onPointerEnd)}seekFromClientX(t){var o;if(this.totalBeats<=0)return;const e=this.trackEl.getBoundingClientRect(),i=Math.max(0,Math.min(1,(t-e.left)/e.width))*this.totalBeats+1;(o=this.seekCallback)==null||o.call(this,i),this.updateProgress(i)}formatTime(t){const e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),i=e%60;return`${n}:${i.toString().padStart(2,"0")}`}setComposition(t){var i;const e=((i=t.metadata)==null?void 0:i.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let n=0;for(const o of t.tracks)for(const r of o.notes){const a=r.startBeat+r.duration;a>n&&(n=a)}if(t.sections)for(const o of t.sections)o.endBeat>n&&(n=o.endBeat);this.totalBeats=n,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const n=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${n}%`,this.glowEl.style.left=`${n}%`;const i=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(i)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallback=t}destroy(){this.progressWrapper.removeEventListener("pointerdown",this.onPointerDown),this.progressWrapper.removeEventListener("pointermove",this.onPointerMove),this.progressWrapper.removeEventListener("pointerup",this.onPointerEnd),this.progressWrapper.removeEventListener("pointercancel",this.onPointerEnd),this.seekCallback=null,this.dragging=!1,this.activePointerId=null}}function Qy(s,t,e){const n=i=>Math.round(i*255).toString(16).padStart(2,"0");return`#${n(s)}${n(t)}${n(e)}`}function Jy(s){const t=parseInt(s.slice(1,3),16)/255,e=parseInt(s.slice(3,5),16)/255,n=parseInt(s.slice(5,7),16)/255;return[t,e,n]}function tb(s){return`rgb(${Math.round(s[0]*255)}, ${Math.round(s[1]*255)}, ${Math.round(s[2]*255)})`}const eb=[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.8,color:[1,1,1]},{position:1,color:[.035,.045,.16]}];class Al{constructor(t){y(this,"container");y(this,"gradientBar");y(this,"stops");y(this,"callback",null);y(this,"enabled",!1);y(this,"toggleBtn");y(this,"handleRow");this.stops=eb.map(e=>({position:e.position,color:[...e.color]})),this.container=document.createElement("div"),this.container.className="palette-editor",this.toggleBtn=document.createElement("button"),this.toggleBtn.className="visual-pill",this.toggleBtn.textContent="Custom Palette",this.toggleBtn.addEventListener("click",()=>{var e;this.enabled=!this.enabled,this.toggleBtn.classList.toggle("visual-pill--active",this.enabled),this.gradientBar.style.display=this.enabled?"block":"none",this.handleRow.style.display=this.enabled?"flex":"none",this.enabled&&((e=this.callback)==null||e.call(this,this.stops))}),this.container.appendChild(this.toggleBtn),this.gradientBar=document.createElement("div"),this.gradientBar.className="palette-gradient-bar",this.gradientBar.style.display="none",this.container.appendChild(this.gradientBar),this.handleRow=document.createElement("div"),this.handleRow.className="palette-handle-row",this.handleRow.style.display="none",this.container.appendChild(this.handleRow),this.buildHandles(),this.updateGradient(),t.appendChild(this.container)}buildHandles(){this.handleRow.innerHTML="";for(let t=0;t<this.stops.length;t++){const e=this.stops[t],n=document.createElement("input");n.type="color",n.className="palette-color-picker",n.value=Qy(e.color[0],e.color[1],e.color[2]),n.title=`Stop ${t+1} (${Math.round(e.position*100)}%)`,n.addEventListener("input",()=>{var i;this.stops[t].color=Jy(n.value),this.updateGradient(),this.enabled&&((i=this.callback)==null||i.call(this,this.stops))}),this.handleRow.appendChild(n)}}updateGradient(){const t=this.stops.map(e=>`${tb(e.color)} ${Math.round(e.position*100)}%`);this.gradientBar.style.background=`linear-gradient(to right, ${t.join(", ")})`}setFromTheme(t){this.enabled||(this.stops=t.map(e=>({position:e.position,color:[...e.color]})),this.buildHandles(),this.updateGradient())}onChange(t){this.callback=t}isEnabled(){return this.enabled}getStops(){return this.stops}static injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}}const nb=[{id:"club-night",label:"Club Night",emoji:"🎶",theme:"neon-electric",mode:"flow-field",mood:"intense",reactivity:1,particleIntensity:1.5},{id:"deep-space",label:"Deep Space",emoji:"🌌",theme:"cosmic",mode:"julia",mood:"cinematic",reactivity:.7,particleIntensity:.8},{id:"campfire",label:"Campfire",emoji:"🔥",theme:"fire-forge",mode:"domain-warp",mood:"dreamy",reactivity:.5,particleIntensity:1},{id:"rainy-day",label:"Rainy Day",emoji:"🌧️",theme:"ocean-deep",mode:"reaction-diffusion",mood:"dreamy",reactivity:.4,particleIntensity:.6},{id:"sunrise",label:"Sunrise",emoji:"🌅",theme:"sunrise",mode:"kaleidoscope",mood:"clean",reactivity:.6,particleIntensity:1},{id:"fever-dream",label:"Fever Dream",emoji:"🌀",theme:"vapor-wave",mode:"voronoi",mood:"intense",reactivity:1,particleIntensity:1.8},{id:"sacred",label:"Sacred",emoji:"🕉️",theme:"aurora",mode:"kaleidoscope",mood:"cinematic",reactivity:.5,particleIntensity:.7},{id:"neon-city",label:"Neon City",emoji:"🌇",theme:"hip-hop-gold",mode:"flow-field",mood:"reactive",reactivity:.9,particleIntensity:1.3},{id:"enchanted",label:"Enchanted",emoji:"✨",theme:"forest-night",mode:"reaction-diffusion",mood:"dreamy",reactivity:.6,particleIntensity:1},{id:"zen",label:"Zen",emoji:"🧘",theme:"earth-ambient",mode:"domain-warp",mood:"clean",reactivity:.3,particleIntensity:.4}],sb=[{id:"julia",label:"Julia"},{id:"mandelbrot",label:"Mandel"},{id:"domain-warp",label:"Warp"},{id:"voronoi",label:"Voronoi"},{id:"flow-field",label:"Flow"},{id:"kaleidoscope",label:"Kaleid"},{id:"reaction-diffusion",label:"RD"},{id:"constellation",label:"Stars"},{id:"eq-landscape",label:"EQ Land"}],ib=[{id:"clean",label:"Clean"},{id:"cinematic",label:"Cinematic"},{id:"dreamy",label:"Dreamy"},{id:"intense",label:"Intense"},{id:"reactive",label:"Reactive"}];function ob(s){return`rgb(${Math.round(s[0]*255)}, ${Math.round(s[1]*255)}, ${Math.round(s[2]*255)})`}function rb(s){return`conic-gradient(${s.map(e=>`${ob(e.color)} ${Math.round(e.position*360)}deg`).join(", ")})`}class ab{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"isOpen",!1);y(this,"themeCallback",null);y(this,"modeCallback",null);y(this,"moodCallback",null);y(this,"reactivityCallback",null);y(this,"vibeCallback",null);y(this,"paletteCallback",null);y(this,"symmetryCallback",null);y(this,"paletteEditor");y(this,"activeThemeId","auto");y(this,"activeModeId","julia");y(this,"activeMoodId","reactive");y(this,"activeVibeId",null);y(this,"themeSwatches",new Map);y(this,"modeBtns",new Map);y(this,"moodBtns",new Map);y(this,"vibeBtns",new Map);y(this,"reactivitySlider");y(this,"reactivityReadout");this.injectStyles(),Al.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="visual-toggle",this.toggleBtn.innerHTML="&#9671;",this.toggleBtn.title="Toggle Visual Controls",this.toggleBtn.setAttribute("aria-label","Toggle visual controls panel"),this.toggleBtn.setAttribute("aria-expanded","false"),this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="visual-panel",this.panel.setAttribute("role","dialog"),this.panel.setAttribute("aria-label","Visual controls"),this.panel.setAttribute("aria-hidden","true");const t=document.createElement("div");t.className="visual-header",t.textContent="Visuals",this.panel.appendChild(t);const e=document.createElement("div");e.className="visual-content",e.appendChild(this.buildVibeSection()),e.appendChild(this.buildThemeSection()),e.appendChild(this.buildPaletteSection()),e.appendChild(this.buildModeSection()),e.appendChild(this.buildMoodSection()),e.appendChild(this.buildSymmetrySection()),e.appendChild(this.buildReactivitySection()),this.panel.appendChild(e),document.body.appendChild(this.panel)}buildSectionTitle(t){const e=document.createElement("div");return e.className="visual-section-title",e.textContent=t,e}buildVibeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Vibes"));const e=document.createElement("div");e.className="visual-vibe-grid";for(const n of nb){const i=document.createElement("button");i.className="visual-vibe-tile",i.title=n.label;const o=document.createElement("span");o.className="visual-vibe-emoji",o.textContent=n.emoji,i.appendChild(o);const r=document.createElement("span");r.className="visual-vibe-label",r.textContent=n.label,i.appendChild(r),i.addEventListener("click",()=>{var a;this.setActiveVibe(n.id),this.setActiveTheme(n.theme),this.setActiveMode(n.mode),this.setActiveMood(n.mood),this.reactivitySlider.value=String(Math.round(n.reactivity*100)),this.reactivityReadout.textContent=`${Math.round(n.reactivity*100)}%`,(a=this.vibeCallback)==null||a.call(this,n)}),e.appendChild(i),this.vibeBtns.set(n.id,i)}return t.appendChild(e),t}setActiveVibe(t){if(this.activeVibeId){const e=this.vibeBtns.get(this.activeVibeId);e&&e.classList.remove("visual-vibe-tile--active")}if(this.activeVibeId=t,t){const e=this.vibeBtns.get(t);e&&e.classList.add("visual-vibe-tile--active")}}buildThemeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Theme"));const e=document.createElement("div");e.className="visual-theme-grid";const n=document.createElement("button");n.className="visual-theme-swatch visual-theme-swatch--active",n.title="Auto",n.style.background="conic-gradient(from 0deg, #c4a441, #3a7bd5, #b44aca, #c4a441)";const i=document.createElement("span");i.className="visual-theme-auto-label",i.textContent="A",n.appendChild(i),n.addEventListener("click",()=>{var o;this.setActiveVibe(null),this.setActiveTheme("auto"),(o=this.themeCallback)==null||o.call(this,"auto")}),e.appendChild(n),this.themeSwatches.set("auto",n);for(const[o,r]of Bn){const a=document.createElement("button");a.className="visual-theme-swatch",a.title=r.name,a.style.background=rb(r.palette),a.addEventListener("click",()=>{var c;this.setActiveVibe(null),this.setActiveTheme(o),(c=this.themeCallback)==null||c.call(this,o)}),e.appendChild(a),this.themeSwatches.set(o,a)}return t.appendChild(e),t}buildPaletteSection(){const t=document.createElement("div");return t.className="visual-section",t.appendChild(this.buildSectionTitle("Palette")),this.paletteEditor=new Al(t),this.paletteEditor.onChange(e=>{var n;(n=this.paletteCallback)==null||n.call(this,e)}),t}buildModeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mode"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of sb){const i=document.createElement("button");i.className="visual-pill"+(n.id===this.activeModeId?" visual-pill--active":""),i.textContent=n.label,i.addEventListener("click",()=>{var o;this.setActiveVibe(null),this.setActiveMode(n.id),(o=this.modeCallback)==null||o.call(this,n.id)}),e.appendChild(i),this.modeBtns.set(n.id,i)}return t.appendChild(e),t}buildMoodSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mood"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of ib){const i=document.createElement("button");i.className="visual-pill visual-pill--mood"+(n.id===this.activeMoodId?" visual-pill--mood-active":""),i.textContent=n.label,i.addEventListener("click",()=>{var o;this.setActiveVibe(null),this.setActiveMood(n.id),(o=this.moodCallback)==null||o.call(this,n.id)}),e.appendChild(i),this.moodBtns.set(n.id,i)}return t.appendChild(e),t}buildSymmetrySection(){const t=[{id:0,label:"Off"},{id:1,label:"H-Mirror"},{id:2,label:"V-Mirror"},{id:3,label:"Radial 4"},{id:4,label:"Radial 6"},{id:5,label:"Radial 8"}],e=document.createElement("div");e.className="visual-section",e.appendChild(this.buildSectionTitle("Symmetry"));const n=document.createElement("div");n.className="visual-pill-row";let i=0,o=1;const r=new Map;for(const h of t){const u=document.createElement("button");u.className="visual-pill"+(h.id===0?" visual-pill--active":""),u.textContent=h.label,u.addEventListener("click",()=>{var d;const p=r.get(i);p&&p.classList.remove("visual-pill--active"),i=h.id,u.classList.add("visual-pill--active"),(d=this.symmetryCallback)==null||d.call(this,i,o)}),n.appendChild(u),r.set(h.id,u)}e.appendChild(n);const a=document.createElement("div");a.className="visual-slider-row",a.style.marginTop="6px";const c=document.createElement("input");c.type="range",c.className="visual-slider",c.min="0",c.max="100",c.step="1",c.value="100";const l=document.createElement("span");return l.className="visual-slider-readout",l.textContent="100%",c.addEventListener("input",()=>{var h;o=parseInt(c.value,10)/100,l.textContent=`${Math.round(o*100)}%`,(h=this.symmetryCallback)==null||h.call(this,i,o)}),a.appendChild(c),a.appendChild(l),e.appendChild(a),e}buildReactivitySection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Audio Reactivity"));const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("input");n.type="range",n.className="visual-slider",n.min="0",n.max="100",n.step="1",n.value="100",this.reactivitySlider=n;const i=document.createElement("span");return i.className="visual-slider-readout",i.textContent="100%",this.reactivityReadout=i,n.addEventListener("input",()=>{var r;const o=parseInt(n.value,10);i.textContent=`${o}%`,(r=this.reactivityCallback)==null||r.call(this,o/100)}),e.appendChild(n),e.appendChild(i),t.appendChild(e),t}setActiveTheme(t){const e=this.themeSwatches.get(this.activeThemeId);e&&e.classList.remove("visual-theme-swatch--active"),this.activeThemeId=t;const n=this.themeSwatches.get(t);n&&n.classList.add("visual-theme-swatch--active")}setActiveMode(t){const e=this.modeBtns.get(this.activeModeId);e&&e.classList.remove("visual-pill--active"),this.activeModeId=t;const n=this.modeBtns.get(t);n&&n.classList.add("visual-pill--active")}setActiveMood(t){const e=this.moodBtns.get(this.activeMoodId);e&&e.classList.remove("visual-pill--mood-active"),this.activeMoodId=t;const n=this.moodBtns.get(t);n&&n.classList.add("visual-pill--mood-active")}onThemeChange(t){this.themeCallback=t}onModeChange(t){this.modeCallback=t}onMoodPresetChange(t){this.moodCallback=t}onReactivityChange(t){this.reactivityCallback=t}onVibeChange(t){this.vibeCallback=t}onPaletteChange(t){this.paletteCallback=t}onSymmetryChange(t){this.symmetryCallback=t}updateTheme(t){this.setActiveTheme(t)}updateMode(t){this.setActiveMode(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen),this.toggleBtn.setAttribute("aria-expanded",String(this.isOpen)),this.panel.setAttribute("aria-hidden",String(!this.isOpen))}injectStyles(){if(document.getElementById("midi-fractal-visual-panel-style"))return;const t=document.createElement("style");t.id="midi-fractal-visual-panel-style",t.textContent=`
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
    `,document.head.appendChild(t)}}function Je(s,t,e){return s+(t-s)*e}class lb{constructor(){y(this,"slider");y(this,"container");y(this,"label");y(this,"value",.5);y(this,"callbacks",null);this.injectStyles(),this.container=document.createElement("div"),this.container.id="mood-conductor";const t=document.createElement("div");t.className="mood-conductor-label mood-conductor-top",t.textContent="Energy",this.container.appendChild(t),this.slider=document.createElement("input"),this.slider.type="range",this.slider.className="mood-conductor-slider",this.slider.min="0",this.slider.max="100",this.slider.step="1",this.slider.value="50",this.slider.orient="vertical",this.container.appendChild(this.slider);const e=document.createElement("div");e.className="mood-conductor-label mood-conductor-bottom",e.textContent="Calm",this.container.appendChild(e),this.label=document.createElement("div"),this.label.className="mood-conductor-readout",this.label.textContent="50%",this.container.appendChild(this.label),this.slider.addEventListener("input",()=>{this.value=parseInt(this.slider.value,10)/100,this.label.textContent=`${Math.round(this.value*100)}%`,this.apply()}),document.body.appendChild(this.container)}setCallbacks(t){this.callbacks=t}apply(){if(!this.callbacks)return;const t=this.value,e=Je(60,160,t);this.callbacks.onTempoChange(e),this.callbacks.onParticleIntensity(Je(.3,1.8,t)),this.callbacks.onReactivity(Je(.2,1,t)),this.callbacks.onPostOverrides({bloomIntensity:Je(.05,.5,t),vignetteStrength:Je(.5,.2,t),chromaticAmount:Je(0,.005,t),trailAmount:t<.3?Je(.5,0,t/.3):0,anamorphicStreak:t>.6?Je(0,.3,(t-.6)/.4):0})}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}}class za{constructor(){y(this,"current","viewer");y(this,"listeners",[]);y(this,"queryParams");this.queryParams=za.parseQueryParams(),this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}static parseQueryParams(){const t=new URLSearchParams(window.location.search);return{obs:t.has("obs")||t.has("stream")||t.has("clean"),bg:t.get("bg"),composition:t.get("c")}}parseHash(){const t=window.location.hash;return t==="#/editor"?"editor":t==="#/playground"?"playground":t==="#/gallery"?"gallery":"viewer"}getRoute(){return this.current}getQueryParams(){return this.queryParams}isOBSMode(){return this.queryParams.obs}navigate(t){t==="editor"?window.location.hash="#/editor":t==="playground"?window.location.hash="#/playground":t==="gallery"?window.location.hash="#/gallery":window.location.hash="#/"}onChange(t){this.listeners.push(t)}}const $o={ambient:["drift","glow","haze","vapor","echo","shimmer","dissolve","breath","space","void","mist","aether","silk","aurora","nebula","tide"],jazz:["groove","swing","blue","soul","smooth","cool","riff","vibe","sway","brass","mellow","midnight","smoke","velvet","rhythm","pulse"],electronic:["pulse","grid","wave","sync","beam","flux","neon","code","signal","surge","arc","spark","glitch","byte","volt","phase"],classical:["grace","bloom","rise","fall","arch","throne","crown","light","shadow","dawn","dusk","silk","marble","golden","crystal","eternal"],"hip-hop":["flow","beat","fire","gold","crown","rise","grind","shine","hustle","dream","power","street","anthem","legend","throne","glory"],rock:["roar","thunder","flame","steel","storm","fury","crash","wild","rebel","rage","blaze","howl","shadow","edge","ignite","surge"],world:["earth","sky","river","root","seed","wind","stone","fire","ocean","moon","sun","rain","desert","forest","spirit","dream"],default:["sound","light","wave","flow","dream","echo","pulse","glow","drift","spark","rise","fall","bloom","fade","breathe","dance"]};function Nl(s){const t=s.toLowerCase();for(const e of Object.keys($o))if(t.includes(e))return $o[e];return $o.default}const Pl=30;class cb{constructor(){y(this,"container");y(this,"words",[]);y(this,"activeCount",0);y(this,"enabled",!1);y(this,"mode","rain");y(this,"paletteColors",["rgba(196, 164, 65, 0.8)","rgba(65, 105, 225, 0.7)","rgba(200, 200, 200, 0.6)"]);this.injectStyles(),this.container=document.createElement("div"),this.container.id="word-rain-overlay",document.body.appendChild(this.container),this.words=Nl("default")}setEnabled(t){this.enabled=t,this.container.style.display=t?"block":"none"}setMode(t){this.mode=t}setGenre(t){this.words=Nl(t)}setCustomWords(t){t.length>0&&(this.words=t)}setPaletteColors(t){this.paletteColors=t.map(e=>`rgba(${Math.round(e[0]*255)}, ${Math.round(e[1]*255)}, ${Math.round(e[2]*255)}, 0.7)`)}onBeat(t){if(!this.enabled||this.activeCount>=Pl)return;const e=Math.min(3,1+Math.floor(t*2));for(let n=0;n<e;n++)this.spawnWord()}spawnWord(){if(this.activeCount>=Pl)return;const t=this.words[Math.floor(Math.random()*this.words.length)],e=document.createElement("span");e.className=`word-rain-word word-rain-${this.mode}`,e.textContent=t.toUpperCase();const n=this.paletteColors[Math.floor(Math.random()*this.paletteColors.length)];switch(e.style.color=n,e.style.fontSize=`${.7+Math.random()*1.2}rem`,e.style.fontWeight=Math.random()>.5?"700":"300",e.style.opacity=`${.3+Math.random()*.5}`,this.mode){case"rain":e.style.left=`${5+Math.random()*90}%`,e.style.top="-5%";break;case"float":e.style.left=`${5+Math.random()*90}%`,e.style.bottom="-5%";break;case"burst":e.style.left="50%",e.style.top="50%",e.style.transform="translate(-50%, -50%)",e.style.setProperty("--dx",`${(Math.random()-.5)*100}vw`),e.style.setProperty("--dy",`${(Math.random()-.5)*100}vh`);break;case"wave":e.style.left="-10%",e.style.top=`${20+Math.random()*60}%`;break}const i=2+Math.random()*3;e.style.animationDuration=`${i}s`,this.container.appendChild(e),this.activeCount++;let o=!1;e.addEventListener("animationend",()=>{o||(o=!0,e.remove(),this.activeCount=Math.max(0,this.activeCount-1))}),setTimeout(()=>{o||(o=!0,e.parentNode&&e.remove(),this.activeCount=Math.max(0,this.activeCount-1))},(i+.5)*1e3)}injectStyles(){if(document.getElementById("word-rain-styles"))return;const t=document.createElement("style");t.id="word-rain-styles",t.textContent=`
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
    `,document.head.appendChild(t)}}const hu=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function hb(s){const t=Math.floor(s/12)-1;return`${hu[s%12]}${t}`}function ub(s){const t=Math.floor(s/12)-1;return`${hu[s%12]}${t}`}class db{constructor(){y(this,"active",!1);y(this,"canvas",null);y(this,"synth",null);y(this,"instrumentType","synth");y(this,"scalePitches",[]);y(this,"noteCallback",null);y(this,"toggleBtn");y(this,"labelEl");y(this,"isPointerDown",!1);y(this,"lastPitch",-1);y(this,"lastTriggerTime",0);y(this,"trackId","__theremin__");y(this,"handlePointerDown");y(this,"handlePointerMove");y(this,"handlePointerUp");y(this,"handlePointerLeave");this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="theremin-toggle",this.toggleBtn.title="Fractal Touch Theremin",this.toggleBtn.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2v4"/>
      <path d="M12 18v4"/>
      <circle cx="12" cy="12" r="4"/>
      <path d="M4.93 4.93l2.83 2.83"/>
      <path d="M16.24 16.24l2.83 2.83"/>
      <path d="M2 12h4"/>
      <path d="M18 12h4"/>
      <path d="M4.93 19.07l2.83-2.83"/>
      <path d="M16.24 7.76l2.83-2.83"/>
    </svg>`,this.toggleBtn.addEventListener("click",()=>this.toggle()),this.labelEl=document.createElement("div"),this.labelEl.id="theremin-label",this.labelEl.style.display="none",document.body.appendChild(this.labelEl),this.handlePointerDown=this.onPointerDown.bind(this),this.handlePointerMove=this.onPointerMove.bind(this),this.handlePointerUp=this.onPointerUp.bind(this),this.handlePointerLeave=this.onPointerUp.bind(this)}getToggleButton(){return this.toggleBtn}setCanvas(t){this.canvas&&this.active&&this.detachCanvasListeners(this.canvas),this.canvas=t,this.active&&this.attachCanvasListeners(t)}setInstrument(t,e){this.synth=t,this.instrumentType=e}setScale(t){this.scalePitches=t}onNoteEmit(t){this.noteCallback=t}isActive(){return this.active}toggle(){this.active=!this.active,this.toggleBtn.classList.toggle("theremin-active",this.active),this.canvas&&(this.active?(this.attachCanvasListeners(this.canvas),this.canvas.style.cursor="crosshair"):(this.detachCanvasListeners(this.canvas),this.canvas.style.cursor="",this.labelEl.style.display="none",this.isPointerDown=!1))}attachCanvasListeners(t){t.addEventListener("pointerdown",this.handlePointerDown),t.addEventListener("pointermove",this.handlePointerMove),t.addEventListener("pointerup",this.handlePointerUp),t.addEventListener("pointerleave",this.handlePointerLeave)}detachCanvasListeners(t){t.removeEventListener("pointerdown",this.handlePointerDown),t.removeEventListener("pointermove",this.handlePointerMove),t.removeEventListener("pointerup",this.handlePointerUp),t.removeEventListener("pointerleave",this.handlePointerLeave)}onPointerDown(t){this.active&&(t.preventDefault(),this.isPointerDown=!0,this.lastPitch=-1,this.triggerFromEvent(t))}onPointerMove(t){!this.active||!this.isPointerDown||(t.preventDefault(),this.triggerFromEvent(t))}onPointerUp(t){if(this.active&&(t.preventDefault(),this.isPointerDown=!1,this.lastPitch=-1,this.labelEl.style.display="none",this.synth&&!at(this.synth)&&!Tr(this.synth)))try{this.synth.releaseAll()}catch{}}triggerFromEvent(t){var l;if(!this.canvas||this.scalePitches.length===0)return;const e=this.canvas.getBoundingClientRect(),n=Math.max(0,Math.min(1,(t.clientX-e.left)/e.width)),i=Math.max(0,Math.min(1,(t.clientY-e.top)/e.height)),o=this.pitchFromNormX(n),r=Math.round(30+(1-i)*97),a=performance.now();if(o===this.lastPitch&&a-this.lastTriggerTime<60){this.updateLabel(t.clientX,t.clientY,o);return}this.lastPitch=o,this.lastTriggerTime=a,this.triggerSynthNote(o,r);const c={pitch:o,startBeat:1,duration:.25,velocity:r,trackId:this.trackId};(l=this.noteCallback)==null||l.call(this,c),this.updateLabel(t.clientX,t.clientY,o)}pitchFromNormX(t){if(this.scalePitches.length===0)return 60;const e=this.scalePitches,n=e[0],i=e.map(h=>h-n),o=[],r=2,a=7;for(let h=r;h<=a;h++){const u=h*12+n%12;for(const p of i){const d=u+p;d>=24&&d<=108&&o.push(d)}}const c=[...new Set(o)].sort((h,u)=>h-u);if(c.length===0)return 60;const l=Math.round(t*(c.length-1));return c[Math.max(0,Math.min(c.length-1,l))]}triggerSynthNote(t,e){if(!this.synth)return;const n=hb(t),i=e/127;try{if(at(this.synth))if(t<=40)this.synth.membrane.triggerAttackRelease(n,"16n",void 0,i);else if(t<=53)this.synth.noise.triggerAttackRelease("16n",void 0,i);else{const o=tu(t,"midi").toFrequency();this.synth.metal.triggerAttackRelease(o,"16n",void 0,i)}else Tr(this.synth)?this.synth.triggerAttack(n):this.synth.triggerAttackRelease(n,"8n",void 0,i)}catch{}}updateLabel(t,e,n){const i=ub(n);this.labelEl.textContent=i,this.labelEl.style.display="block",this.labelEl.style.left=`${t+16}px`,this.labelEl.style.top=`${e-28}px`}injectStyles(){if(document.getElementById("theremin-styles"))return;const t=document.createElement("style");t.id="theremin-styles",t.textContent=`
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
    `,document.head.appendChild(t)}}class pb{constructor(){y(this,"active",!1);y(this,"toggleBtn");y(this,"noteCallback",null);y(this,"transitionCallback",null);y(this,"kickSynth",null);y(this,"trackId","__beat-stomp__");y(this,"handleKeyDown");y(this,"handleKeyUp");y(this,"isHolding",!1);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="beat-stomp-toggle",this.toggleBtn.title="Beat Stomp Mode (Space = Kick)",this.toggleBtn.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2L8 10h8l-4 8"/>
      <circle cx="12" cy="20" r="2"/>
    </svg>`,this.toggleBtn.addEventListener("click",()=>this.toggle()),this.handleKeyDown=this.onKeyDown.bind(this),this.handleKeyUp=this.onKeyUp.bind(this)}getToggleButton(){return this.toggleBtn}onNoteEmit(t){this.noteCallback=t}onTransition(t){this.transitionCallback=t}isActive(){return this.active}toggle(){this.active=!this.active,this.toggleBtn.classList.toggle("beat-stomp-active",this.active),this.active?(document.addEventListener("keydown",this.handleKeyDown),document.addEventListener("keyup",this.handleKeyUp),this.kickSynth||(this.kickSynth=new qn({pitchDecay:.05,octaves:6,oscillator:{type:"sine"},envelope:{attack:.001,decay:.3,sustain:0,release:.1}}).toDestination())):(document.removeEventListener("keydown",this.handleKeyDown),document.removeEventListener("keyup",this.handleKeyUp),this.isHolding=!1)}stomp(){this.active&&this.fireStomp()}onKeyDown(t){var n;if(!this.active)return;const e=(n=t.target)==null?void 0:n.tagName;e==="INPUT"||e==="TEXTAREA"||e==="SELECT"||t.key===" "&&!t.repeat&&!this.isHolding&&(t.preventDefault(),t.stopPropagation(),this.isHolding=!0,this.fireStomp())}onKeyUp(t){t.key===" "&&(this.isHolding=!1)}fireStomp(){var e,n;if(this.kickSynth)try{this.kickSynth.triggerAttackRelease("C1","8n")}catch{}const t={pitch:36,startBeat:1,duration:.25,velocity:120,trackId:this.trackId};(e=this.noteCallback)==null||e.call(this,t),(n=this.transitionCallback)==null||n.call(this),this.toggleBtn.classList.add("beat-stomp-flash"),setTimeout(()=>this.toggleBtn.classList.remove("beat-stomp-flash"),200)}injectStyles(){if(document.getElementById("beat-stomp-styles"))return;const t=document.createElement("style");t.id="beat-stomp-styles",t.textContent=`
      #beat-stomp-toggle {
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

      #beat-stomp-toggle svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
      }

      #beat-stomp-toggle:hover svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #beat-stomp-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
      }

      #beat-stomp-toggle.beat-stomp-active {
        background: rgba(200, 100, 50, 0.12);
        border-color: rgba(200, 100, 50, 0.5);
        color: rgba(200, 100, 50, 1);
        box-shadow: 0 0 16px rgba(200, 100, 50, 0.25),
                    inset 0 0 8px rgba(200, 100, 50, 0.08);
      }

      #beat-stomp-toggle.beat-stomp-active svg {
        opacity: 1;
        filter: drop-shadow(0 0 4px rgba(200, 100, 50, 0.5));
      }

      @keyframes beatStompPulse {
        0%, 100% { box-shadow: 0 0 16px rgba(200, 100, 50, 0.25), inset 0 0 8px rgba(200, 100, 50, 0.08); }
        50% { box-shadow: 0 0 24px rgba(200, 100, 50, 0.4), inset 0 0 12px rgba(200, 100, 50, 0.12); }
      }

      #beat-stomp-toggle.beat-stomp-active {
        animation: beatStompPulse 2s ease-in-out infinite;
      }

      @keyframes beatStompFlash {
        0% { transform: scale(1.2); box-shadow: 0 0 30px rgba(255, 120, 50, 0.6); }
        100% { transform: scale(1); }
      }

      #beat-stomp-toggle.beat-stomp-flash {
        animation: beatStompFlash 0.2s ease-out;
      }

      .obs-mode #beat-stomp-toggle { display: none !important; }
    `,document.head.appendChild(t)}}class fb{constructor(){y(this,"overlay",null);y(this,"styleEl",null);y(this,"resolve",null);y(this,"onKeyHandler",null);this.injectStyles()}show(t,e,n){return this.destroy(),new Promise(i=>{this.resolve=i,this.overlay=document.createElement("div"),this.overlay.className="remix-modal-overlay",this.overlay.addEventListener("click",E=>{E.target===this.overlay&&this.close("cancel")});const o=document.createElement("div");o.className="remix-modal";const r=document.createElement("div");r.className="remix-modal-header";const a=document.createElement("h2");a.className="remix-modal-title",a.textContent="Remix Preview",r.appendChild(a);const c=document.createElement("div");c.className="remix-modal-subtitle";const l=t.metadata.title||"Untitled",h=e.metadata.title||"Untitled Remix";c.textContent=`${l}  →  ${h}`,r.appendChild(c),o.appendChild(r);const u=document.createElement("div");u.className="remix-modal-body";const p=document.createElement("div");p.className="remix-modal-summary-label",p.textContent="Changes",u.appendChild(p);const d=document.createElement("ul");d.className="remix-modal-change-list";for(const E of n){const k=document.createElement("li");k.className="remix-modal-change-item";const M=document.createElement("span");M.className="remix-modal-change-icon",M.textContent=this.getChangeIcon(E),k.appendChild(M);const S=document.createElement("span");S.className="remix-modal-change-text",S.textContent=E,k.appendChild(S),d.appendChild(k)}u.appendChild(d);const g=document.createElement("div");g.className="remix-modal-meta";const b=document.createElement("span");b.className="remix-modal-meta-item",b.textContent=`${e.metadata.tempo} BPM`,g.appendChild(b);const m=document.createElement("span");m.className="remix-modal-meta-item",m.textContent=`${e.metadata.key.root} ${e.metadata.key.mode}`,g.appendChild(m);const f=document.createElement("span");f.className="remix-modal-meta-item",f.textContent=`${e.tracks.length} tracks`,g.appendChild(f);const _=e.tracks.reduce((E,k)=>E+k.notes.length,0),v=document.createElement("span");v.className="remix-modal-meta-item",v.textContent=`${_} notes`,g.appendChild(v),u.appendChild(g),o.appendChild(u);const w=document.createElement("div");w.className="remix-modal-footer";const x=document.createElement("button");x.className="remix-modal-btn remix-modal-btn--cancel",x.textContent="Cancel",x.addEventListener("click",()=>this.close("cancel"));const T=document.createElement("button");T.className="remix-modal-btn remix-modal-btn--retry",T.textContent="Try Again",T.addEventListener("click",()=>this.close("retry"));const C=document.createElement("button");C.className="remix-modal-btn remix-modal-btn--accept",C.textContent="Accept",C.addEventListener("click",()=>this.close("accept")),w.appendChild(x),w.appendChild(T),w.appendChild(C),o.appendChild(w),this.overlay.appendChild(o),document.body.appendChild(this.overlay),requestAnimationFrame(()=>{this.overlay&&this.overlay.classList.add("remix-modal-overlay--visible")}),this.onKeyHandler=E=>{E.key==="Escape"&&this.close("cancel")},document.addEventListener("keydown",this.onKeyHandler)})}close(t){if(this.resolve){const e=this.resolve;if(this.resolve=null,this.overlay){let n=!1;this.overlay.classList.remove("remix-modal-overlay--visible"),this.overlay.addEventListener("transitionend",()=>{n||(n=!0,this.destroy(),e(t))},{once:!0}),setTimeout(()=>{n||(n=!0,this.destroy(),e(t))},400)}else this.destroy(),e(t)}}destroy(){this.onKeyHandler&&(document.removeEventListener("keydown",this.onKeyHandler),this.onKeyHandler=null),this.overlay&&this.overlay.parentNode&&this.overlay.parentNode.removeChild(this.overlay),this.overlay=null,this.resolve=null}getChangeIcon(t){const e=t.toLowerCase();return e.startsWith("tempo")?"♪":e.startsWith("key")?"♭":e.startsWith("track")?"↔":e.includes("velocity")?"▲":e.includes("pitch")?"↕":e.includes("duration")?"⏩":e.includes("articulation")?"✧":"•"}injectStyles(){document.getElementById("remix-modal-styles")||(this.styleEl=document.createElement("style"),this.styleEl.id="remix-modal-styles",this.styleEl.textContent=`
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
    `,document.head.appendChild(this.styleEl))}}class mb{constructor(){y(this,"canvas",null);y(this,"stream",null);y(this,"recorder",null);y(this,"chunks",[]);y(this,"capturing",!1);y(this,"bufferDuration",15e3);y(this,"recordStartTime",0);y(this,"toggleBtn",null);y(this,"saveBtn",null);y(this,"saveLabelEl",null);y(this,"saveLabelTimer",null);y(this,"onSaveCallback",null);this.injectStyles(),window.addEventListener("beforeunload",()=>this.destroy())}setCanvas(t){const e=this.capturing;e&&this.stopCapture(),this.canvas=t,e&&this.startCapture()}startCapture(){if(this.capturing||!this.canvas)return;this.capturing=!0,this.stream=this.canvas.captureStream(30);const t=this.getSupportedMimeType();this.recorder=new MediaRecorder(this.stream,{mimeType:t,videoBitsPerSecond:5e6}),this.chunks=[],this.recordStartTime=Date.now(),this.recorder.ondataavailable=e=>{if(e.data.size>0){this.chunks.push({data:e.data,timestamp:Date.now()});const n=Date.now()-this.bufferDuration;for(;this.chunks.length>1&&this.chunks[0].timestamp<n;)this.chunks.shift()}this.updateButtonStates()},this.recorder.start(1e3),this.updateButtonStates()}stopCapture(){this.capturing&&(this.capturing=!1,this.recorder&&this.recorder.state!=="inactive"&&this.recorder.stop(),this.stream&&this.stream.getTracks().forEach(t=>t.stop()),this.recorder=null,this.stream=null,this.updateButtonStates())}isCapturing(){return this.capturing}getBufferDuration(){if(this.chunks.length===0)return 0;const t=this.chunks[0].timestamp,e=this.chunks[this.chunks.length-1].timestamp;return Math.min(this.bufferDuration/1e3,(e-t+1e3)/1e3)}async saveMoment(){if(this.chunks.length===0||(this.recorder&&this.recorder.state==="recording"&&(this.recorder.requestData(),await new Promise(n=>setTimeout(n,150))),this.chunks.length===0))return null;const t=this.getSupportedMimeType();return new Blob(this.chunks.map(n=>n.data),{type:t})}onSave(t){this.onSaveCallback=t}getToggleButton(){if(this.toggleBtn)return this.toggleBtn;const t=document.createElement("button");t.id="moment-capture-toggle",t.title="Start recording buffer (Moment Capture)";const e=document.createElement("span");e.className="moment-rec-dot";const n=document.createElement("span");return n.className="moment-rec-label",n.textContent="REC",t.appendChild(e),t.appendChild(n),t.addEventListener("click",()=>{this.capturing?this.stopCapture():this.startCapture(),this.updateButtonStates()}),this.toggleBtn=t,t}getSaveButton(){if(this.saveBtn)return this.saveBtn;const t=document.createElement("button");t.id="moment-save-btn",t.disabled=!0,t.title="Save the last 15 seconds as a video clip",t.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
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
    `,document.head.appendChild(t)}}const gb=60;class yb{constructor(){y(this,"el");y(this,"visible",!1);y(this,"frameTimes",[]);y(this,"frameStart",0);y(this,"fpsEl");y(this,"msEl");y(this,"particleEl");y(this,"particleCount",0);y(this,"stylesInjected",!1);this.el=document.createElement("div"),this.el.className="perf-monitor",this.el.style.display="none",this.fpsEl=document.createElement("span"),this.msEl=document.createElement("span"),this.particleEl=document.createElement("span"),this.el.appendChild(this.fpsEl),this.el.appendChild(this.msEl),this.el.appendChild(this.particleEl)}injectStyles(){if(this.stylesInjected)return;this.stylesInjected=!0;const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t),document.body.appendChild(this.el)}toggle(){this.injectStyles(),this.visible=!this.visible,this.el.style.display=this.visible?"flex":"none"}beginFrame(){this.frameStart=performance.now()}endFrame(){if(!this.visible)return;const t=performance.now()-this.frameStart;this.frameTimes.push(t),this.frameTimes.length>gb&&this.frameTimes.shift();const e=this.frameTimes.reduce((i,o)=>i+o,0)/this.frameTimes.length,n=e>0?Math.round(1e3/e):0;this.fpsEl.textContent=`${n} FPS`,this.msEl.textContent=`${e.toFixed(1)} ms`,this.particleEl.textContent=`${this.particleCount} P`}setParticleCount(t){this.particleCount=t}isVisible(){return this.visible}}const bb="modulepreload",vb=function(s){return"/"+s},Rl={},ts=function(t,e,n){let i=Promise.resolve();if(e&&e.length>0){let r=function(l){return Promise.all(l.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const a=document.querySelector("meta[property=csp-nonce]"),c=(a==null?void 0:a.nonce)||(a==null?void 0:a.getAttribute("nonce"));i=r(e.map(l=>{if(l=vb(l),l in Rl)return;Rl[l]=!0;const h=l.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${l}"]${u}`))return;const p=document.createElement("link");if(p.rel=h?"stylesheet":bb,h||(p.as="script"),p.crossOrigin="",p.href=l,c&&p.setAttribute("nonce",c),document.head.appendChild(p),h)return new Promise((d,g)=>{p.addEventListener("load",d),p.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${l}`)))})}))}function o(r){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=r,window.dispatchEvent(a),!a.defaultPrevented)throw r}return i.then(r=>{for(const a of r||[])a.status==="rejected"&&o(a.reason);return t().catch(o)})},Bl={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D",constellation:"Stars","eq-landscape":"EQ Land"};function xb(s,t){if(s.innerHTML="",s.setAttribute("role","toolbar"),s.setAttribute("aria-label","Playback and composition controls"),!document.getElementById("midi-fractal-controls-style")){const A=document.createElement("style");A.id="midi-fractal-controls-style",A.textContent=`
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
  `,document.head.appendChild(A)}const e=document.createElement("button");e.textContent="Start Audio",e.setAttribute("aria-label","Start audio engine"),e.addEventListener("click",async()=>{await Pg(),e.textContent="Audio Ready",e.disabled=!0}),s.appendChild(e);const n=document.createElement("button");n.textContent="Play",n.setAttribute("aria-label","Play or pause composition"),n.addEventListener("click",()=>{t.onPlayPause(),n.textContent=t.isPlaying()?"Pause":"Play"}),s.appendChild(n);const i=document.createElement("button");i.textContent="Stop",i.setAttribute("aria-label","Stop playback"),i.addEventListener("click",()=>{t.onStop(),n.textContent="Play"}),s.appendChild(i);const o=document.createElement("span");o.className="controls-separator",s.appendChild(o);const r=document.createElement("button");r.textContent="Julia",r.setAttribute("aria-label","Cycle visualization mode");const a=()=>{const A=t.getCurrentMode();r.textContent=Bl[A]??A,r.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};a(),r.addEventListener("click",()=>{t.onCycleMode(),a()}),s.appendChild(r);const c=document.createElement("button");c.className="screenshot-btn",c.title="Capture fractal image",c.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="2" x2="15" y2="9.5"/>
    <line x1="21" y1="8" x2="14" y2="10"/>
    <line x1="19" y1="17" x2="13.5" y2="12"/>
    <line x1="12" y1="22" x2="9" y2="14.5"/>
    <line x1="3" y1="16" x2="10" y2="14"/>
    <line x1="5" y1="7" x2="10.5" y2="12"/>
  </svg>`,c.addEventListener("click",()=>{var A;c.classList.add("screenshot-flash"),setTimeout(()=>c.classList.remove("screenshot-flash"),600),(A=t.onScreenshot)==null||A.call(t)}),s.appendChild(c);const l=document.createElement("button");l.className="screenshot-btn controls-hide-mobile",l.title="Generate album art",l.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="2"/>
    <circle cx="9" cy="9" r="2"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>`,l.addEventListener("click",()=>{var A;l.classList.add("screenshot-flash"),setTimeout(()=>l.classList.remove("screenshot-flash"),600),(A=t.onAlbumArt)==null||A.call(t)}),s.appendChild(l);const h=document.createElement("button");h.className="screenshot-btn controls-hide-mobile",h.title="Export video",h.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <line x1="2" y1="8" x2="22" y2="8"/>
    <line x1="6" y1="4" x2="6" y2="8"/>
    <line x1="10" y1="4" x2="10" y2="8"/>
    <line x1="14" y1="4" x2="14" y2="8"/>
    <line x1="18" y1="4" x2="18" y2="8"/>
    <polygon points="10,12 10,18 16,15" fill="currentColor" stroke="none"/>
  </svg>`,h.addEventListener("click",()=>{var A;(A=t.onVideoExport)==null||A.call(t)}),s.appendChild(h);const u=document.createElement("button");u.className="share-btn",u.title="Share composition link",u.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>`,u.addEventListener("click",()=>{var A;(A=t.onShare)==null||A.call(t)}),s.appendChild(u);const p=document.createElement("button");p.className="screenshot-btn controls-hide-mobile",p.title="Remix composition",p.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="8" cy="16" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none"/>
  </svg>`,p.addEventListener("click",()=>{var A;(A=t.onRemix)==null||A.call(t)}),s.appendChild(p);const d=document.createElement("span");d.className="controls-separator",s.appendChild(d);const g=document.createElement("span");g.className="library-wrapper";const b=document.createElement("button");b.textContent="Library";const m=document.createElement("div");m.className="library-dropdown",m.style.display="none";const f=document.createElement("div");f.className="library-save-section";const _=document.createElement("input");_.type="text",_.placeholder="Composition name...";const v=document.createElement("button");v.textContent="Save",v.addEventListener("click",()=>{const A=_.value.trim();A&&(t.onSave(A),_.value="")}),_.addEventListener("keydown",A=>{A.key==="Enter"&&v.click()}),f.appendChild(_),f.appendChild(v),m.appendChild(f);const w=document.createElement("div");w.className="library-list",m.appendChild(w);let x=[];function T(){if(w.innerHTML="",x.length===0){const A=document.createElement("div");A.className="library-empty",A.textContent="No saved compositions",w.appendChild(A);return}for(const A of x){const B=document.createElement("div");B.className="library-item";const V=document.createElement("div");V.className="library-item-info";const D=document.createElement("div");D.className="library-item-name",D.textContent=A.name;const U=document.createElement("div");U.className="library-item-meta",U.textContent=`${A.key.root} ${A.key.mode} · ${A.tempo} bpm · ${A.trackCount} tracks`,V.appendChild(D),V.appendChild(U);const q=document.createElement("div");q.className="library-item-actions";const O=document.createElement("button");O.textContent="Load",O.addEventListener("click",()=>{t.onLoad(A.name),m.style.display="none"});const G=document.createElement("button");G.textContent="Delete";let ht=null;G.addEventListener("click",()=>{G.classList.contains("confirm-delete")?(t.onDelete(A.name),ht&&clearTimeout(ht)):(G.textContent="Sure?",G.classList.add("confirm-delete"),ht=setTimeout(()=>{G.textContent="Delete",G.classList.remove("confirm-delete"),ht=null},3e3))}),q.appendChild(O),q.appendChild(G),B.appendChild(V),B.appendChild(q),w.appendChild(B)}}T(),b.addEventListener("click",()=>{m.style.display!=="none"?m.style.display="none":(t.onListCompositions(),m.style.display="flex")}),document.addEventListener("mousedown",A=>{m.style.display!=="none"&&!g.contains(A.target)&&(m.style.display="none")}),g.appendChild(b),g.appendChild(m),s.appendChild(g);const C=document.createElement("span");C.className="controls-separator",s.appendChild(C);const E=document.createElement("button");E.textContent="Playground",E.addEventListener("click",()=>{var A;(A=t.onPlaygroundOpen)==null||A.call(t)}),s.appendChild(E);const k=document.createElement("button");k.textContent="Editor",k.addEventListener("click",()=>{var A;(A=t.onEditorOpen)==null||A.call(t)}),s.appendChild(k);const M=document.createElement("button");M.textContent="Gallery",M.addEventListener("click",()=>{var A;(A=t.onGalleryOpen)==null||A.call(t)}),s.appendChild(M);const S=document.createElement("button");S.className="screenshot-btn",S.title="Publish to gallery",S.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>`,S.addEventListener("click",()=>{var A;(A=t.onPublish)==null||A.call(t)}),s.appendChild(S);const I=document.createElement("button");I.textContent="Jam",I.title="Start or join a jam session",I.addEventListener("click",()=>{var A;(A=t.onJamSession)==null||A.call(t)}),s.appendChild(I);const P=document.createElement("span");P.className="status-label";const N=document.createElement("span");N.className="status-dot",N.id="ws-status-dot",P.appendChild(N);const R=document.createElement("span");return R.textContent="Disconnected",R.id="ws-status-label",P.appendChild(R),s.appendChild(P),{setConnected(A){N.className=A?"status-dot connected":"status-dot",R.textContent=A?"Connected":"Disconnected"},updatePlayButton(A){n.textContent=A?"Pause":"Play"},updateCompositionList(A){x=A,T()},updateMode(A){r.textContent=Bl[A]??A,r.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}const _b=3,wb=4e3;class kb{constructor(){y(this,"container");y(this,"toasts",[]);y(this,"stylesInjected",!1);this.container=document.createElement("div"),this.container.className="toast-container"}ensureStyles(){if(this.stylesInjected)return;this.stylesInjected=!0;const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t),document.body.appendChild(this.container)}show(t,e="info"){this.ensureStyles();const n={success:"✓",error:"✗",info:"ℹ",warning:"⚠"},i=document.createElement("div");i.className=`toast toast--${e}`;const o=document.createElement("span");o.className="toast-icon",o.textContent=n[e],i.appendChild(o);const r=document.createElement("span");r.className="toast-body",r.textContent=t,i.appendChild(r);const a=document.createElement("button");a.className="toast-dismiss",a.textContent="×",a.addEventListener("click",()=>this.remove(c)),i.appendChild(a);const c={el:i,timer:null};for(e!=="error"&&(c.timer=setTimeout(()=>this.remove(c),wb)),this.toasts.push(c),this.container.appendChild(i);this.toasts.length>_b;)this.remove(this.toasts[0])}remove(t){const e=this.toasts.indexOf(t);e<0||(t.timer&&clearTimeout(t.timer),t.el.classList.add("toast-exit"),setTimeout(()=>{t.el.remove()},300),this.toasts.splice(e,1))}}const ze=new kb;class Cb{constructor(t,e){y(this,"el");y(this,"callbacks");y(this,"touchStartTime",0);y(this,"touchStartX",0);y(this,"touchStartY",0);y(this,"initialPinchDist",0);y(this,"lastPinchDist",0);y(this,"isSwiping",!1);y(this,"isPinching",!1);this.el=t,this.callbacks=e,this.onTouchStart=this.onTouchStart.bind(this),this.onTouchMove=this.onTouchMove.bind(this),this.onTouchEnd=this.onTouchEnd.bind(this),t.addEventListener("touchstart",this.onTouchStart,{passive:!1}),t.addEventListener("touchmove",this.onTouchMove,{passive:!1}),t.addEventListener("touchend",this.onTouchEnd,{passive:!0})}onTouchStart(t){t.touches.length===2?(t.preventDefault(),this.isPinching=!0,this.isSwiping=!1,this.initialPinchDist=this.getTouchDistance(t.touches),this.lastPinchDist=this.initialPinchDist):t.touches.length===1&&(this.isSwiping=!1,this.isPinching=!1,this.touchStartTime=Date.now(),this.touchStartX=t.touches[0].clientX,this.touchStartY=t.touches[0].clientY)}onTouchMove(t){if(this.isPinching&&t.touches.length===2){t.preventDefault();const e=this.getTouchDistance(t.touches),n=(e-this.lastPinchDist)/this.initialPinchDist;this.lastPinchDist=e,this.callbacks.onPinchZoom(n)}else if(t.touches.length===1&&!this.isPinching){const e=t.touches[0].clientX-this.touchStartX,n=t.touches[0].clientY-this.touchStartY;Math.abs(e)>30&&Math.abs(e)>Math.abs(n)*1.5&&(this.isSwiping=!0)}}onTouchEnd(t){if(this.isPinching){t.touches.length<2&&(this.isPinching=!1);return}if(t.touches.length>0)return;const e=Date.now()-this.touchStartTime;if(this.isSwiping){const i=t.changedTouches[0].clientX-this.touchStartX;i>60?this.callbacks.onSwipeRight():i<-60&&this.callbacks.onSwipeLeft(),this.isSwiping=!1;return}if(e<300){const n=t.changedTouches[0].clientX,i=t.changedTouches[0].clientY;Math.hypot(n-this.touchStartX,i-this.touchStartY)<15&&this.callbacks.onTap()}}getTouchDistance(t){const e=t[0].clientX-t[1].clientX,n=t[0].clientY-t[1].clientY;return Math.hypot(e,n)}destroy(){this.el.removeEventListener("touchstart",this.onTouchStart),this.el.removeEventListener("touchmove",this.onTouchMove),this.el.removeEventListener("touchend",this.onTouchEnd)}}let te=null,Ol=!1;function Eb(){if(Ol)return;Ol=!0;const s=document.createElement("style");s.textContent=`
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
  `,document.head.appendChild(s)}const Tb=[{title:"Viewer",items:[["Space","Play / Pause"],["M","Cycle visualization mode"],["Shift+O","Toggle OBS mode"],["Shift+P","Toggle FPS monitor"],["?","Show keyboard shortcuts"],["Esc","Close open panel"]]}];function Sb(){if(te){eo();return}Mb()}function Mb(){if(te)return;Eb(),te=document.createElement("div"),te.className="kbd-help-overlay",te.setAttribute("role","dialog"),te.setAttribute("aria-label","Keyboard shortcuts");const s=document.createElement("div");s.className="kbd-help-modal";const t=document.createElement("h2");t.textContent="Keyboard Shortcuts",s.appendChild(t);for(const n of Tb){const i=document.createElement("div");i.className="kbd-help-section";const o=document.createElement("h3");o.textContent=n.title,i.appendChild(o);for(const[r,a]of n.items){const c=document.createElement("div");c.className="kbd-help-row";const l=document.createElement("span");l.className="kbd-help-action",l.textContent=a,c.appendChild(l);const h=document.createElement("span");h.className="kbd-key",h.textContent=r,c.appendChild(h),i.appendChild(c)}s.appendChild(i)}const e=document.createElement("button");e.className="kbd-help-close",e.textContent="Close (Esc)",e.addEventListener("click",eo),s.appendChild(e),te.appendChild(s),te.addEventListener("click",n=>{n.target===te&&eo()}),document.body.appendChild(te),e.focus()}function eo(){te&&(te.remove(),te=null)}/*! pako 2.1.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */const Ib=4,Dl=0,Fl=1,Ab=2;function ys(s){let t=s.length;for(;--t>=0;)s[t]=0}const Nb=0,uu=1,Pb=2,Rb=3,Bb=258,Va=29,gi=256,Gs=gi+1+Va,ns=30,Ua=19,du=2*Gs+1,Sn=15,Go=16,Ob=7,qa=256,pu=16,fu=17,mu=18,Sr=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Fi=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),Db=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),gu=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Fb=512,Ve=new Array((Gs+2)*2);ys(Ve);const Ds=new Array(ns*2);ys(Ds);const Ws=new Array(Fb);ys(Ws);const Hs=new Array(Bb-Rb+1);ys(Hs);const ja=new Array(Va);ys(ja);const no=new Array(ns);ys(no);function Wo(s,t,e,n,i){this.static_tree=s,this.extra_bits=t,this.extra_base=e,this.elems=n,this.max_length=i,this.has_stree=s&&s.length}let yu,bu,vu;function Ho(s,t){this.dyn_tree=s,this.max_code=0,this.stat_desc=t}const xu=s=>s<256?Ws[s]:Ws[256+(s>>>7)],Xs=(s,t)=>{s.pending_buf[s.pending++]=t&255,s.pending_buf[s.pending++]=t>>>8&255},Yt=(s,t,e)=>{s.bi_valid>Go-e?(s.bi_buf|=t<<s.bi_valid&65535,Xs(s,s.bi_buf),s.bi_buf=t>>Go-s.bi_valid,s.bi_valid+=e-Go):(s.bi_buf|=t<<s.bi_valid&65535,s.bi_valid+=e)},Ee=(s,t,e)=>{Yt(s,e[t*2],e[t*2+1])},_u=(s,t)=>{let e=0;do e|=s&1,s>>>=1,e<<=1;while(--t>0);return e>>>1},Lb=s=>{s.bi_valid===16?(Xs(s,s.bi_buf),s.bi_buf=0,s.bi_valid=0):s.bi_valid>=8&&(s.pending_buf[s.pending++]=s.bi_buf&255,s.bi_buf>>=8,s.bi_valid-=8)},zb=(s,t)=>{const e=t.dyn_tree,n=t.max_code,i=t.stat_desc.static_tree,o=t.stat_desc.has_stree,r=t.stat_desc.extra_bits,a=t.stat_desc.extra_base,c=t.stat_desc.max_length;let l,h,u,p,d,g,b=0;for(p=0;p<=Sn;p++)s.bl_count[p]=0;for(e[s.heap[s.heap_max]*2+1]=0,l=s.heap_max+1;l<du;l++)h=s.heap[l],p=e[e[h*2+1]*2+1]+1,p>c&&(p=c,b++),e[h*2+1]=p,!(h>n)&&(s.bl_count[p]++,d=0,h>=a&&(d=r[h-a]),g=e[h*2],s.opt_len+=g*(p+d),o&&(s.static_len+=g*(i[h*2+1]+d)));if(b!==0){do{for(p=c-1;s.bl_count[p]===0;)p--;s.bl_count[p]--,s.bl_count[p+1]+=2,s.bl_count[c]--,b-=2}while(b>0);for(p=c;p!==0;p--)for(h=s.bl_count[p];h!==0;)u=s.heap[--l],!(u>n)&&(e[u*2+1]!==p&&(s.opt_len+=(p-e[u*2+1])*e[u*2],e[u*2+1]=p),h--)}},wu=(s,t,e)=>{const n=new Array(Sn+1);let i=0,o,r;for(o=1;o<=Sn;o++)i=i+e[o-1]<<1,n[o]=i;for(r=0;r<=t;r++){let a=s[r*2+1];a!==0&&(s[r*2]=_u(n[a]++,a))}},Vb=()=>{let s,t,e,n,i;const o=new Array(Sn+1);for(e=0,n=0;n<Va-1;n++)for(ja[n]=e,s=0;s<1<<Sr[n];s++)Hs[e++]=n;for(Hs[e-1]=n,i=0,n=0;n<16;n++)for(no[n]=i,s=0;s<1<<Fi[n];s++)Ws[i++]=n;for(i>>=7;n<ns;n++)for(no[n]=i<<7,s=0;s<1<<Fi[n]-7;s++)Ws[256+i++]=n;for(t=0;t<=Sn;t++)o[t]=0;for(s=0;s<=143;)Ve[s*2+1]=8,s++,o[8]++;for(;s<=255;)Ve[s*2+1]=9,s++,o[9]++;for(;s<=279;)Ve[s*2+1]=7,s++,o[7]++;for(;s<=287;)Ve[s*2+1]=8,s++,o[8]++;for(wu(Ve,Gs+1,o),s=0;s<ns;s++)Ds[s*2+1]=5,Ds[s*2]=_u(s,5);yu=new Wo(Ve,Sr,gi+1,Gs,Sn),bu=new Wo(Ds,Fi,0,ns,Sn),vu=new Wo(new Array(0),Db,0,Ua,Ob)},ku=s=>{let t;for(t=0;t<Gs;t++)s.dyn_ltree[t*2]=0;for(t=0;t<ns;t++)s.dyn_dtree[t*2]=0;for(t=0;t<Ua;t++)s.bl_tree[t*2]=0;s.dyn_ltree[qa*2]=1,s.opt_len=s.static_len=0,s.sym_next=s.matches=0},Cu=s=>{s.bi_valid>8?Xs(s,s.bi_buf):s.bi_valid>0&&(s.pending_buf[s.pending++]=s.bi_buf),s.bi_buf=0,s.bi_valid=0},Ll=(s,t,e,n)=>{const i=t*2,o=e*2;return s[i]<s[o]||s[i]===s[o]&&n[t]<=n[e]},Xo=(s,t,e)=>{const n=s.heap[e];let i=e<<1;for(;i<=s.heap_len&&(i<s.heap_len&&Ll(t,s.heap[i+1],s.heap[i],s.depth)&&i++,!Ll(t,n,s.heap[i],s.depth));)s.heap[e]=s.heap[i],e=i,i<<=1;s.heap[e]=n},zl=(s,t,e)=>{let n,i,o=0,r,a;if(s.sym_next!==0)do n=s.pending_buf[s.sym_buf+o++]&255,n+=(s.pending_buf[s.sym_buf+o++]&255)<<8,i=s.pending_buf[s.sym_buf+o++],n===0?Ee(s,i,t):(r=Hs[i],Ee(s,r+gi+1,t),a=Sr[r],a!==0&&(i-=ja[r],Yt(s,i,a)),n--,r=xu(n),Ee(s,r,e),a=Fi[r],a!==0&&(n-=no[r],Yt(s,n,a)));while(o<s.sym_next);Ee(s,qa,t)},Mr=(s,t)=>{const e=t.dyn_tree,n=t.stat_desc.static_tree,i=t.stat_desc.has_stree,o=t.stat_desc.elems;let r,a,c=-1,l;for(s.heap_len=0,s.heap_max=du,r=0;r<o;r++)e[r*2]!==0?(s.heap[++s.heap_len]=c=r,s.depth[r]=0):e[r*2+1]=0;for(;s.heap_len<2;)l=s.heap[++s.heap_len]=c<2?++c:0,e[l*2]=1,s.depth[l]=0,s.opt_len--,i&&(s.static_len-=n[l*2+1]);for(t.max_code=c,r=s.heap_len>>1;r>=1;r--)Xo(s,e,r);l=o;do r=s.heap[1],s.heap[1]=s.heap[s.heap_len--],Xo(s,e,1),a=s.heap[1],s.heap[--s.heap_max]=r,s.heap[--s.heap_max]=a,e[l*2]=e[r*2]+e[a*2],s.depth[l]=(s.depth[r]>=s.depth[a]?s.depth[r]:s.depth[a])+1,e[r*2+1]=e[a*2+1]=l,s.heap[1]=l++,Xo(s,e,1);while(s.heap_len>=2);s.heap[--s.heap_max]=s.heap[1],zb(s,t),wu(e,c,s.bl_count)},Vl=(s,t,e)=>{let n,i=-1,o,r=t[1],a=0,c=7,l=4;for(r===0&&(c=138,l=3),t[(e+1)*2+1]=65535,n=0;n<=e;n++)o=r,r=t[(n+1)*2+1],!(++a<c&&o===r)&&(a<l?s.bl_tree[o*2]+=a:o!==0?(o!==i&&s.bl_tree[o*2]++,s.bl_tree[pu*2]++):a<=10?s.bl_tree[fu*2]++:s.bl_tree[mu*2]++,a=0,i=o,r===0?(c=138,l=3):o===r?(c=6,l=3):(c=7,l=4))},Ul=(s,t,e)=>{let n,i=-1,o,r=t[1],a=0,c=7,l=4;for(r===0&&(c=138,l=3),n=0;n<=e;n++)if(o=r,r=t[(n+1)*2+1],!(++a<c&&o===r)){if(a<l)do Ee(s,o,s.bl_tree);while(--a!==0);else o!==0?(o!==i&&(Ee(s,o,s.bl_tree),a--),Ee(s,pu,s.bl_tree),Yt(s,a-3,2)):a<=10?(Ee(s,fu,s.bl_tree),Yt(s,a-3,3)):(Ee(s,mu,s.bl_tree),Yt(s,a-11,7));a=0,i=o,r===0?(c=138,l=3):o===r?(c=6,l=3):(c=7,l=4)}},Ub=s=>{let t;for(Vl(s,s.dyn_ltree,s.l_desc.max_code),Vl(s,s.dyn_dtree,s.d_desc.max_code),Mr(s,s.bl_desc),t=Ua-1;t>=3&&s.bl_tree[gu[t]*2+1]===0;t--);return s.opt_len+=3*(t+1)+5+5+4,t},qb=(s,t,e,n)=>{let i;for(Yt(s,t-257,5),Yt(s,e-1,5),Yt(s,n-4,4),i=0;i<n;i++)Yt(s,s.bl_tree[gu[i]*2+1],3);Ul(s,s.dyn_ltree,t-1),Ul(s,s.dyn_dtree,e-1)},jb=s=>{let t=4093624447,e;for(e=0;e<=31;e++,t>>>=1)if(t&1&&s.dyn_ltree[e*2]!==0)return Dl;if(s.dyn_ltree[18]!==0||s.dyn_ltree[20]!==0||s.dyn_ltree[26]!==0)return Fl;for(e=32;e<gi;e++)if(s.dyn_ltree[e*2]!==0)return Fl;return Dl};let ql=!1;const $b=s=>{ql||(Vb(),ql=!0),s.l_desc=new Ho(s.dyn_ltree,yu),s.d_desc=new Ho(s.dyn_dtree,bu),s.bl_desc=new Ho(s.bl_tree,vu),s.bi_buf=0,s.bi_valid=0,ku(s)},Eu=(s,t,e,n)=>{Yt(s,(Nb<<1)+(n?1:0),3),Cu(s),Xs(s,e),Xs(s,~e),e&&s.pending_buf.set(s.window.subarray(t,t+e),s.pending),s.pending+=e},Gb=s=>{Yt(s,uu<<1,3),Ee(s,qa,Ve),Lb(s)},Wb=(s,t,e,n)=>{let i,o,r=0;s.level>0?(s.strm.data_type===Ab&&(s.strm.data_type=jb(s)),Mr(s,s.l_desc),Mr(s,s.d_desc),r=Ub(s),i=s.opt_len+3+7>>>3,o=s.static_len+3+7>>>3,o<=i&&(i=o)):i=o=e+5,e+4<=i&&t!==-1?Eu(s,t,e,n):s.strategy===Ib||o===i?(Yt(s,(uu<<1)+(n?1:0),3),zl(s,Ve,Ds)):(Yt(s,(Pb<<1)+(n?1:0),3),qb(s,s.l_desc.max_code+1,s.d_desc.max_code+1,r+1),zl(s,s.dyn_ltree,s.dyn_dtree)),ku(s),n&&Cu(s)},Hb=(s,t,e)=>(s.pending_buf[s.sym_buf+s.sym_next++]=t,s.pending_buf[s.sym_buf+s.sym_next++]=t>>8,s.pending_buf[s.sym_buf+s.sym_next++]=e,t===0?s.dyn_ltree[e*2]++:(s.matches++,t--,s.dyn_ltree[(Hs[e]+gi+1)*2]++,s.dyn_dtree[xu(t)*2]++),s.sym_next===s.sym_end);var Xb=$b,Yb=Eu,Zb=Wb,Kb=Hb,Qb=Gb,Jb={_tr_init:Xb,_tr_stored_block:Yb,_tr_flush_block:Zb,_tr_tally:Kb,_tr_align:Qb};const tv=(s,t,e,n)=>{let i=s&65535|0,o=s>>>16&65535|0,r=0;for(;e!==0;){r=e>2e3?2e3:e,e-=r;do i=i+t[n++]|0,o=o+i|0;while(--r);i%=65521,o%=65521}return i|o<<16|0};var Ys=tv;const ev=()=>{let s,t=[];for(var e=0;e<256;e++){s=e;for(var n=0;n<8;n++)s=s&1?3988292384^s>>>1:s>>>1;t[e]=s}return t},nv=new Uint32Array(ev()),sv=(s,t,e,n)=>{const i=nv,o=n+e;s^=-1;for(let r=n;r<o;r++)s=s>>>8^i[(s^t[r])&255];return s^-1};var Nt=sv,On={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},yi={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8};const{_tr_init:iv,_tr_stored_block:Ir,_tr_flush_block:ov,_tr_tally:cn,_tr_align:rv}=Jb,{Z_NO_FLUSH:hn,Z_PARTIAL_FLUSH:av,Z_FULL_FLUSH:lv,Z_FINISH:ae,Z_BLOCK:jl,Z_OK:Bt,Z_STREAM_END:$l,Z_STREAM_ERROR:Te,Z_DATA_ERROR:cv,Z_BUF_ERROR:Yo,Z_DEFAULT_COMPRESSION:hv,Z_FILTERED:uv,Z_HUFFMAN_ONLY:Si,Z_RLE:dv,Z_FIXED:pv,Z_DEFAULT_STRATEGY:fv,Z_UNKNOWN:mv,Z_DEFLATED:Po}=yi,gv=9,yv=15,bv=8,vv=29,xv=256,Ar=xv+1+vv,_v=30,wv=19,kv=2*Ar+1,Cv=15,et=3,on=258,Se=on+et+1,Ev=32,cs=42,$a=57,Nr=69,Pr=73,Rr=91,Br=103,Mn=113,Ps=666,$t=1,bs=2,Dn=3,vs=4,Tv=3,In=(s,t)=>(s.msg=On[t],t),Gl=s=>s*2-(s>4?9:0),nn=s=>{let t=s.length;for(;--t>=0;)s[t]=0},Sv=s=>{let t,e,n,i=s.w_size;t=s.hash_size,n=t;do e=s.head[--n],s.head[n]=e>=i?e-i:0;while(--t);t=i,n=t;do e=s.prev[--n],s.prev[n]=e>=i?e-i:0;while(--t)};let Mv=(s,t,e)=>(t<<s.hash_shift^e)&s.hash_mask,un=Mv;const Jt=s=>{const t=s.state;let e=t.pending;e>s.avail_out&&(e=s.avail_out),e!==0&&(s.output.set(t.pending_buf.subarray(t.pending_out,t.pending_out+e),s.next_out),s.next_out+=e,t.pending_out+=e,s.total_out+=e,s.avail_out-=e,t.pending-=e,t.pending===0&&(t.pending_out=0))},ne=(s,t)=>{ov(s,s.block_start>=0?s.block_start:-1,s.strstart-s.block_start,t),s.block_start=s.strstart,Jt(s.strm)},ot=(s,t)=>{s.pending_buf[s.pending++]=t},ks=(s,t)=>{s.pending_buf[s.pending++]=t>>>8&255,s.pending_buf[s.pending++]=t&255},Or=(s,t,e,n)=>{let i=s.avail_in;return i>n&&(i=n),i===0?0:(s.avail_in-=i,t.set(s.input.subarray(s.next_in,s.next_in+i),e),s.state.wrap===1?s.adler=Ys(s.adler,t,i,e):s.state.wrap===2&&(s.adler=Nt(s.adler,t,i,e)),s.next_in+=i,s.total_in+=i,i)},Tu=(s,t)=>{let e=s.max_chain_length,n=s.strstart,i,o,r=s.prev_length,a=s.nice_match;const c=s.strstart>s.w_size-Se?s.strstart-(s.w_size-Se):0,l=s.window,h=s.w_mask,u=s.prev,p=s.strstart+on;let d=l[n+r-1],g=l[n+r];s.prev_length>=s.good_match&&(e>>=2),a>s.lookahead&&(a=s.lookahead);do if(i=t,!(l[i+r]!==g||l[i+r-1]!==d||l[i]!==l[n]||l[++i]!==l[n+1])){n+=2,i++;do;while(l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&l[++n]===l[++i]&&n<p);if(o=on-(p-n),n=p-on,o>r){if(s.match_start=t,r=o,o>=a)break;d=l[n+r-1],g=l[n+r]}}while((t=u[t&h])>c&&--e!==0);return r<=s.lookahead?r:s.lookahead},hs=s=>{const t=s.w_size;let e,n,i;do{if(n=s.window_size-s.lookahead-s.strstart,s.strstart>=t+(t-Se)&&(s.window.set(s.window.subarray(t,t+t-n),0),s.match_start-=t,s.strstart-=t,s.block_start-=t,s.insert>s.strstart&&(s.insert=s.strstart),Sv(s),n+=t),s.strm.avail_in===0)break;if(e=Or(s.strm,s.window,s.strstart+s.lookahead,n),s.lookahead+=e,s.lookahead+s.insert>=et)for(i=s.strstart-s.insert,s.ins_h=s.window[i],s.ins_h=un(s,s.ins_h,s.window[i+1]);s.insert&&(s.ins_h=un(s,s.ins_h,s.window[i+et-1]),s.prev[i&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=i,i++,s.insert--,!(s.lookahead+s.insert<et)););}while(s.lookahead<Se&&s.strm.avail_in!==0)},Su=(s,t)=>{let e=s.pending_buf_size-5>s.w_size?s.w_size:s.pending_buf_size-5,n,i,o,r=0,a=s.strm.avail_in;do{if(n=65535,o=s.bi_valid+42>>3,s.strm.avail_out<o||(o=s.strm.avail_out-o,i=s.strstart-s.block_start,n>i+s.strm.avail_in&&(n=i+s.strm.avail_in),n>o&&(n=o),n<e&&(n===0&&t!==ae||t===hn||n!==i+s.strm.avail_in)))break;r=t===ae&&n===i+s.strm.avail_in?1:0,Ir(s,0,0,r),s.pending_buf[s.pending-4]=n,s.pending_buf[s.pending-3]=n>>8,s.pending_buf[s.pending-2]=~n,s.pending_buf[s.pending-1]=~n>>8,Jt(s.strm),i&&(i>n&&(i=n),s.strm.output.set(s.window.subarray(s.block_start,s.block_start+i),s.strm.next_out),s.strm.next_out+=i,s.strm.avail_out-=i,s.strm.total_out+=i,s.block_start+=i,n-=i),n&&(Or(s.strm,s.strm.output,s.strm.next_out,n),s.strm.next_out+=n,s.strm.avail_out-=n,s.strm.total_out+=n)}while(r===0);return a-=s.strm.avail_in,a&&(a>=s.w_size?(s.matches=2,s.window.set(s.strm.input.subarray(s.strm.next_in-s.w_size,s.strm.next_in),0),s.strstart=s.w_size,s.insert=s.strstart):(s.window_size-s.strstart<=a&&(s.strstart-=s.w_size,s.window.set(s.window.subarray(s.w_size,s.w_size+s.strstart),0),s.matches<2&&s.matches++,s.insert>s.strstart&&(s.insert=s.strstart)),s.window.set(s.strm.input.subarray(s.strm.next_in-a,s.strm.next_in),s.strstart),s.strstart+=a,s.insert+=a>s.w_size-s.insert?s.w_size-s.insert:a),s.block_start=s.strstart),s.high_water<s.strstart&&(s.high_water=s.strstart),r?vs:t!==hn&&t!==ae&&s.strm.avail_in===0&&s.strstart===s.block_start?bs:(o=s.window_size-s.strstart,s.strm.avail_in>o&&s.block_start>=s.w_size&&(s.block_start-=s.w_size,s.strstart-=s.w_size,s.window.set(s.window.subarray(s.w_size,s.w_size+s.strstart),0),s.matches<2&&s.matches++,o+=s.w_size,s.insert>s.strstart&&(s.insert=s.strstart)),o>s.strm.avail_in&&(o=s.strm.avail_in),o&&(Or(s.strm,s.window,s.strstart,o),s.strstart+=o,s.insert+=o>s.w_size-s.insert?s.w_size-s.insert:o),s.high_water<s.strstart&&(s.high_water=s.strstart),o=s.bi_valid+42>>3,o=s.pending_buf_size-o>65535?65535:s.pending_buf_size-o,e=o>s.w_size?s.w_size:o,i=s.strstart-s.block_start,(i>=e||(i||t===ae)&&t!==hn&&s.strm.avail_in===0&&i<=o)&&(n=i>o?o:i,r=t===ae&&s.strm.avail_in===0&&n===i?1:0,Ir(s,s.block_start,n,r),s.block_start+=n,Jt(s.strm)),r?Dn:$t)},Zo=(s,t)=>{let e,n;for(;;){if(s.lookahead<Se){if(hs(s),s.lookahead<Se&&t===hn)return $t;if(s.lookahead===0)break}if(e=0,s.lookahead>=et&&(s.ins_h=un(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart),e!==0&&s.strstart-e<=s.w_size-Se&&(s.match_length=Tu(s,e)),s.match_length>=et)if(n=cn(s,s.strstart-s.match_start,s.match_length-et),s.lookahead-=s.match_length,s.match_length<=s.max_lazy_match&&s.lookahead>=et){s.match_length--;do s.strstart++,s.ins_h=un(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart;while(--s.match_length!==0);s.strstart++}else s.strstart+=s.match_length,s.match_length=0,s.ins_h=s.window[s.strstart],s.ins_h=un(s,s.ins_h,s.window[s.strstart+1]);else n=cn(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++;if(n&&(ne(s,!1),s.strm.avail_out===0))return $t}return s.insert=s.strstart<et-1?s.strstart:et-1,t===ae?(ne(s,!0),s.strm.avail_out===0?Dn:vs):s.sym_next&&(ne(s,!1),s.strm.avail_out===0)?$t:bs},Yn=(s,t)=>{let e,n,i;for(;;){if(s.lookahead<Se){if(hs(s),s.lookahead<Se&&t===hn)return $t;if(s.lookahead===0)break}if(e=0,s.lookahead>=et&&(s.ins_h=un(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart),s.prev_length=s.match_length,s.prev_match=s.match_start,s.match_length=et-1,e!==0&&s.prev_length<s.max_lazy_match&&s.strstart-e<=s.w_size-Se&&(s.match_length=Tu(s,e),s.match_length<=5&&(s.strategy===uv||s.match_length===et&&s.strstart-s.match_start>4096)&&(s.match_length=et-1)),s.prev_length>=et&&s.match_length<=s.prev_length){i=s.strstart+s.lookahead-et,n=cn(s,s.strstart-1-s.prev_match,s.prev_length-et),s.lookahead-=s.prev_length-1,s.prev_length-=2;do++s.strstart<=i&&(s.ins_h=un(s,s.ins_h,s.window[s.strstart+et-1]),e=s.prev[s.strstart&s.w_mask]=s.head[s.ins_h],s.head[s.ins_h]=s.strstart);while(--s.prev_length!==0);if(s.match_available=0,s.match_length=et-1,s.strstart++,n&&(ne(s,!1),s.strm.avail_out===0))return $t}else if(s.match_available){if(n=cn(s,0,s.window[s.strstart-1]),n&&ne(s,!1),s.strstart++,s.lookahead--,s.strm.avail_out===0)return $t}else s.match_available=1,s.strstart++,s.lookahead--}return s.match_available&&(n=cn(s,0,s.window[s.strstart-1]),s.match_available=0),s.insert=s.strstart<et-1?s.strstart:et-1,t===ae?(ne(s,!0),s.strm.avail_out===0?Dn:vs):s.sym_next&&(ne(s,!1),s.strm.avail_out===0)?$t:bs},Iv=(s,t)=>{let e,n,i,o;const r=s.window;for(;;){if(s.lookahead<=on){if(hs(s),s.lookahead<=on&&t===hn)return $t;if(s.lookahead===0)break}if(s.match_length=0,s.lookahead>=et&&s.strstart>0&&(i=s.strstart-1,n=r[i],n===r[++i]&&n===r[++i]&&n===r[++i])){o=s.strstart+on;do;while(n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&n===r[++i]&&i<o);s.match_length=on-(o-i),s.match_length>s.lookahead&&(s.match_length=s.lookahead)}if(s.match_length>=et?(e=cn(s,1,s.match_length-et),s.lookahead-=s.match_length,s.strstart+=s.match_length,s.match_length=0):(e=cn(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++),e&&(ne(s,!1),s.strm.avail_out===0))return $t}return s.insert=0,t===ae?(ne(s,!0),s.strm.avail_out===0?Dn:vs):s.sym_next&&(ne(s,!1),s.strm.avail_out===0)?$t:bs},Av=(s,t)=>{let e;for(;;){if(s.lookahead===0&&(hs(s),s.lookahead===0)){if(t===hn)return $t;break}if(s.match_length=0,e=cn(s,0,s.window[s.strstart]),s.lookahead--,s.strstart++,e&&(ne(s,!1),s.strm.avail_out===0))return $t}return s.insert=0,t===ae?(ne(s,!0),s.strm.avail_out===0?Dn:vs):s.sym_next&&(ne(s,!1),s.strm.avail_out===0)?$t:bs};function we(s,t,e,n,i){this.good_length=s,this.max_lazy=t,this.nice_length=e,this.max_chain=n,this.func=i}const Rs=[new we(0,0,0,0,Su),new we(4,4,8,4,Zo),new we(4,5,16,8,Zo),new we(4,6,32,32,Zo),new we(4,4,16,16,Yn),new we(8,16,32,32,Yn),new we(8,16,128,128,Yn),new we(8,32,128,256,Yn),new we(32,128,258,1024,Yn),new we(32,258,258,4096,Yn)],Nv=s=>{s.window_size=2*s.w_size,nn(s.head),s.max_lazy_match=Rs[s.level].max_lazy,s.good_match=Rs[s.level].good_length,s.nice_match=Rs[s.level].nice_length,s.max_chain_length=Rs[s.level].max_chain,s.strstart=0,s.block_start=0,s.lookahead=0,s.insert=0,s.match_length=s.prev_length=et-1,s.match_available=0,s.ins_h=0};function Pv(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=Po,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(kv*2),this.dyn_dtree=new Uint16Array((2*_v+1)*2),this.bl_tree=new Uint16Array((2*wv+1)*2),nn(this.dyn_ltree),nn(this.dyn_dtree),nn(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(Cv+1),this.heap=new Uint16Array(2*Ar+1),nn(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Ar+1),nn(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}const bi=s=>{if(!s)return 1;const t=s.state;return!t||t.strm!==s||t.status!==cs&&t.status!==$a&&t.status!==Nr&&t.status!==Pr&&t.status!==Rr&&t.status!==Br&&t.status!==Mn&&t.status!==Ps?1:0},Mu=s=>{if(bi(s))return In(s,Te);s.total_in=s.total_out=0,s.data_type=mv;const t=s.state;return t.pending=0,t.pending_out=0,t.wrap<0&&(t.wrap=-t.wrap),t.status=t.wrap===2?$a:t.wrap?cs:Mn,s.adler=t.wrap===2?0:1,t.last_flush=-2,iv(t),Bt},Iu=s=>{const t=Mu(s);return t===Bt&&Nv(s.state),t},Rv=(s,t)=>bi(s)||s.state.wrap!==2?Te:(s.state.gzhead=t,Bt),Au=(s,t,e,n,i,o)=>{if(!s)return Te;let r=1;if(t===hv&&(t=6),n<0?(r=0,n=-n):n>15&&(r=2,n-=16),i<1||i>gv||e!==Po||n<8||n>15||t<0||t>9||o<0||o>pv||n===8&&r!==1)return In(s,Te);n===8&&(n=9);const a=new Pv;return s.state=a,a.strm=s,a.status=cs,a.wrap=r,a.gzhead=null,a.w_bits=n,a.w_size=1<<a.w_bits,a.w_mask=a.w_size-1,a.hash_bits=i+7,a.hash_size=1<<a.hash_bits,a.hash_mask=a.hash_size-1,a.hash_shift=~~((a.hash_bits+et-1)/et),a.window=new Uint8Array(a.w_size*2),a.head=new Uint16Array(a.hash_size),a.prev=new Uint16Array(a.w_size),a.lit_bufsize=1<<i+6,a.pending_buf_size=a.lit_bufsize*4,a.pending_buf=new Uint8Array(a.pending_buf_size),a.sym_buf=a.lit_bufsize,a.sym_end=(a.lit_bufsize-1)*3,a.level=t,a.strategy=o,a.method=e,Iu(s)},Bv=(s,t)=>Au(s,t,Po,yv,bv,fv),Ov=(s,t)=>{if(bi(s)||t>jl||t<0)return s?In(s,Te):Te;const e=s.state;if(!s.output||s.avail_in!==0&&!s.input||e.status===Ps&&t!==ae)return In(s,s.avail_out===0?Yo:Te);const n=e.last_flush;if(e.last_flush=t,e.pending!==0){if(Jt(s),s.avail_out===0)return e.last_flush=-1,Bt}else if(s.avail_in===0&&Gl(t)<=Gl(n)&&t!==ae)return In(s,Yo);if(e.status===Ps&&s.avail_in!==0)return In(s,Yo);if(e.status===cs&&e.wrap===0&&(e.status=Mn),e.status===cs){let i=Po+(e.w_bits-8<<4)<<8,o=-1;if(e.strategy>=Si||e.level<2?o=0:e.level<6?o=1:e.level===6?o=2:o=3,i|=o<<6,e.strstart!==0&&(i|=Ev),i+=31-i%31,ks(e,i),e.strstart!==0&&(ks(e,s.adler>>>16),ks(e,s.adler&65535)),s.adler=1,e.status=Mn,Jt(s),e.pending!==0)return e.last_flush=-1,Bt}if(e.status===$a){if(s.adler=0,ot(e,31),ot(e,139),ot(e,8),e.gzhead)ot(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(e.gzhead.extra?4:0)+(e.gzhead.name?8:0)+(e.gzhead.comment?16:0)),ot(e,e.gzhead.time&255),ot(e,e.gzhead.time>>8&255),ot(e,e.gzhead.time>>16&255),ot(e,e.gzhead.time>>24&255),ot(e,e.level===9?2:e.strategy>=Si||e.level<2?4:0),ot(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length&&(ot(e,e.gzhead.extra.length&255),ot(e,e.gzhead.extra.length>>8&255)),e.gzhead.hcrc&&(s.adler=Nt(s.adler,e.pending_buf,e.pending,0)),e.gzindex=0,e.status=Nr;else if(ot(e,0),ot(e,0),ot(e,0),ot(e,0),ot(e,0),ot(e,e.level===9?2:e.strategy>=Si||e.level<2?4:0),ot(e,Tv),e.status=Mn,Jt(s),e.pending!==0)return e.last_flush=-1,Bt}if(e.status===Nr){if(e.gzhead.extra){let i=e.pending,o=(e.gzhead.extra.length&65535)-e.gzindex;for(;e.pending+o>e.pending_buf_size;){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex+=a,Jt(s),e.pending!==0)return e.last_flush=-1,Bt;i=0,o-=a}let r=new Uint8Array(e.gzhead.extra);e.pending_buf.set(r.subarray(e.gzindex,e.gzindex+o),e.pending),e.pending+=o,e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=Pr}if(e.status===Pr){if(e.gzhead.name){let i=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i)),Jt(s),e.pending!==0)return e.last_flush=-1,Bt;i=0}e.gzindex<e.gzhead.name.length?o=e.gzhead.name.charCodeAt(e.gzindex++)&255:o=0,ot(e,o)}while(o!==0);e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=Rr}if(e.status===Rr){if(e.gzhead.comment){let i=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i)),Jt(s),e.pending!==0)return e.last_flush=-1,Bt;i=0}e.gzindex<e.gzhead.comment.length?o=e.gzhead.comment.charCodeAt(e.gzindex++)&255:o=0,ot(e,o)}while(o!==0);e.gzhead.hcrc&&e.pending>i&&(s.adler=Nt(s.adler,e.pending_buf,e.pending-i,i))}e.status=Br}if(e.status===Br){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size&&(Jt(s),e.pending!==0))return e.last_flush=-1,Bt;ot(e,s.adler&255),ot(e,s.adler>>8&255),s.adler=0}if(e.status=Mn,Jt(s),e.pending!==0)return e.last_flush=-1,Bt}if(s.avail_in!==0||e.lookahead!==0||t!==hn&&e.status!==Ps){let i=e.level===0?Su(e,t):e.strategy===Si?Av(e,t):e.strategy===dv?Iv(e,t):Rs[e.level].func(e,t);if((i===Dn||i===vs)&&(e.status=Ps),i===$t||i===Dn)return s.avail_out===0&&(e.last_flush=-1),Bt;if(i===bs&&(t===av?rv(e):t!==jl&&(Ir(e,0,0,!1),t===lv&&(nn(e.head),e.lookahead===0&&(e.strstart=0,e.block_start=0,e.insert=0))),Jt(s),s.avail_out===0))return e.last_flush=-1,Bt}return t!==ae?Bt:e.wrap<=0?$l:(e.wrap===2?(ot(e,s.adler&255),ot(e,s.adler>>8&255),ot(e,s.adler>>16&255),ot(e,s.adler>>24&255),ot(e,s.total_in&255),ot(e,s.total_in>>8&255),ot(e,s.total_in>>16&255),ot(e,s.total_in>>24&255)):(ks(e,s.adler>>>16),ks(e,s.adler&65535)),Jt(s),e.wrap>0&&(e.wrap=-e.wrap),e.pending!==0?Bt:$l)},Dv=s=>{if(bi(s))return Te;const t=s.state.status;return s.state=null,t===Mn?In(s,cv):Bt},Fv=(s,t)=>{let e=t.length;if(bi(s))return Te;const n=s.state,i=n.wrap;if(i===2||i===1&&n.status!==cs||n.lookahead)return Te;if(i===1&&(s.adler=Ys(s.adler,t,e,0)),n.wrap=0,e>=n.w_size){i===0&&(nn(n.head),n.strstart=0,n.block_start=0,n.insert=0);let c=new Uint8Array(n.w_size);c.set(t.subarray(e-n.w_size,e),0),t=c,e=n.w_size}const o=s.avail_in,r=s.next_in,a=s.input;for(s.avail_in=e,s.next_in=0,s.input=t,hs(n);n.lookahead>=et;){let c=n.strstart,l=n.lookahead-(et-1);do n.ins_h=un(n,n.ins_h,n.window[c+et-1]),n.prev[c&n.w_mask]=n.head[n.ins_h],n.head[n.ins_h]=c,c++;while(--l);n.strstart=c,n.lookahead=et-1,hs(n)}return n.strstart+=n.lookahead,n.block_start=n.strstart,n.insert=n.lookahead,n.lookahead=0,n.match_length=n.prev_length=et-1,n.match_available=0,s.next_in=r,s.input=a,s.avail_in=o,n.wrap=i,Bt};var Lv=Bv,zv=Au,Vv=Iu,Uv=Mu,qv=Rv,jv=Ov,$v=Dv,Gv=Fv,Wv="pako deflate (from Nodeca project)",Fs={deflateInit:Lv,deflateInit2:zv,deflateReset:Vv,deflateResetKeep:Uv,deflateSetHeader:qv,deflate:jv,deflateEnd:$v,deflateSetDictionary:Gv,deflateInfo:Wv};const Hv=(s,t)=>Object.prototype.hasOwnProperty.call(s,t);var Xv=function(s){const t=Array.prototype.slice.call(arguments,1);for(;t.length;){const e=t.shift();if(e){if(typeof e!="object")throw new TypeError(e+"must be non-object");for(const n in e)Hv(e,n)&&(s[n]=e[n])}}return s},Yv=s=>{let t=0;for(let n=0,i=s.length;n<i;n++)t+=s[n].length;const e=new Uint8Array(t);for(let n=0,i=0,o=s.length;n<o;n++){let r=s[n];e.set(r,i),i+=r.length}return e},Ro={assign:Xv,flattenChunks:Yv};let Nu=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{Nu=!1}const Zs=new Uint8Array(256);for(let s=0;s<256;s++)Zs[s]=s>=252?6:s>=248?5:s>=240?4:s>=224?3:s>=192?2:1;Zs[254]=Zs[254]=1;var Zv=s=>{if(typeof TextEncoder=="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(s);let t,e,n,i,o,r=s.length,a=0;for(i=0;i<r;i++)e=s.charCodeAt(i),(e&64512)===55296&&i+1<r&&(n=s.charCodeAt(i+1),(n&64512)===56320&&(e=65536+(e-55296<<10)+(n-56320),i++)),a+=e<128?1:e<2048?2:e<65536?3:4;for(t=new Uint8Array(a),o=0,i=0;o<a;i++)e=s.charCodeAt(i),(e&64512)===55296&&i+1<r&&(n=s.charCodeAt(i+1),(n&64512)===56320&&(e=65536+(e-55296<<10)+(n-56320),i++)),e<128?t[o++]=e:e<2048?(t[o++]=192|e>>>6,t[o++]=128|e&63):e<65536?(t[o++]=224|e>>>12,t[o++]=128|e>>>6&63,t[o++]=128|e&63):(t[o++]=240|e>>>18,t[o++]=128|e>>>12&63,t[o++]=128|e>>>6&63,t[o++]=128|e&63);return t};const Kv=(s,t)=>{if(t<65534&&s.subarray&&Nu)return String.fromCharCode.apply(null,s.length===t?s:s.subarray(0,t));let e="";for(let n=0;n<t;n++)e+=String.fromCharCode(s[n]);return e};var Qv=(s,t)=>{const e=t||s.length;if(typeof TextDecoder=="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(s.subarray(0,t));let n,i;const o=new Array(e*2);for(i=0,n=0;n<e;){let r=s[n++];if(r<128){o[i++]=r;continue}let a=Zs[r];if(a>4){o[i++]=65533,n+=a-1;continue}for(r&=a===2?31:a===3?15:7;a>1&&n<e;)r=r<<6|s[n++]&63,a--;if(a>1){o[i++]=65533;continue}r<65536?o[i++]=r:(r-=65536,o[i++]=55296|r>>10&1023,o[i++]=56320|r&1023)}return Kv(o,i)},Jv=(s,t)=>{t=t||s.length,t>s.length&&(t=s.length);let e=t-1;for(;e>=0&&(s[e]&192)===128;)e--;return e<0||e===0?t:e+Zs[s[e]]>t?e:t},Ks={string2buf:Zv,buf2string:Qv,utf8border:Jv};function tx(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var Pu=tx;const Ru=Object.prototype.toString,{Z_NO_FLUSH:ex,Z_SYNC_FLUSH:nx,Z_FULL_FLUSH:sx,Z_FINISH:ix,Z_OK:so,Z_STREAM_END:ox,Z_DEFAULT_COMPRESSION:rx,Z_DEFAULT_STRATEGY:ax,Z_DEFLATED:lx}=yi;function vi(s){this.options=Ro.assign({level:rx,method:lx,chunkSize:16384,windowBits:15,memLevel:8,strategy:ax},s||{});let t=this.options;t.raw&&t.windowBits>0?t.windowBits=-t.windowBits:t.gzip&&t.windowBits>0&&t.windowBits<16&&(t.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Pu,this.strm.avail_out=0;let e=Fs.deflateInit2(this.strm,t.level,t.method,t.windowBits,t.memLevel,t.strategy);if(e!==so)throw new Error(On[e]);if(t.header&&Fs.deflateSetHeader(this.strm,t.header),t.dictionary){let n;if(typeof t.dictionary=="string"?n=Ks.string2buf(t.dictionary):Ru.call(t.dictionary)==="[object ArrayBuffer]"?n=new Uint8Array(t.dictionary):n=t.dictionary,e=Fs.deflateSetDictionary(this.strm,n),e!==so)throw new Error(On[e]);this._dict_set=!0}}vi.prototype.push=function(s,t){const e=this.strm,n=this.options.chunkSize;let i,o;if(this.ended)return!1;for(t===~~t?o=t:o=t===!0?ix:ex,typeof s=="string"?e.input=Ks.string2buf(s):Ru.call(s)==="[object ArrayBuffer]"?e.input=new Uint8Array(s):e.input=s,e.next_in=0,e.avail_in=e.input.length;;){if(e.avail_out===0&&(e.output=new Uint8Array(n),e.next_out=0,e.avail_out=n),(o===nx||o===sx)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(i=Fs.deflate(e,o),i===ox)return e.next_out>0&&this.onData(e.output.subarray(0,e.next_out)),i=Fs.deflateEnd(this.strm),this.onEnd(i),this.ended=!0,i===so;if(e.avail_out===0){this.onData(e.output);continue}if(o>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};vi.prototype.onData=function(s){this.chunks.push(s)};vi.prototype.onEnd=function(s){s===so&&(this.result=Ro.flattenChunks(this.chunks)),this.chunks=[],this.err=s,this.msg=this.strm.msg};function Ga(s,t){const e=new vi(t);if(e.push(s,!0),e.err)throw e.msg||On[e.err];return e.result}function cx(s,t){return t=t||{},t.raw=!0,Ga(s,t)}function hx(s,t){return t=t||{},t.gzip=!0,Ga(s,t)}var ux=vi,dx=Ga,px=cx,fx=hx,mx={Deflate:ux,deflate:dx,deflateRaw:px,gzip:fx};const Mi=16209,gx=16191;var yx=function(t,e){let n,i,o,r,a,c,l,h,u,p,d,g,b,m,f,_,v,w,x,T,C,E,k,M;const S=t.state;n=t.next_in,k=t.input,i=n+(t.avail_in-5),o=t.next_out,M=t.output,r=o-(e-t.avail_out),a=o+(t.avail_out-257),c=S.dmax,l=S.wsize,h=S.whave,u=S.wnext,p=S.window,d=S.hold,g=S.bits,b=S.lencode,m=S.distcode,f=(1<<S.lenbits)-1,_=(1<<S.distbits)-1;t:do{g<15&&(d+=k[n++]<<g,g+=8,d+=k[n++]<<g,g+=8),v=b[d&f];e:for(;;){if(w=v>>>24,d>>>=w,g-=w,w=v>>>16&255,w===0)M[o++]=v&65535;else if(w&16){x=v&65535,w&=15,w&&(g<w&&(d+=k[n++]<<g,g+=8),x+=d&(1<<w)-1,d>>>=w,g-=w),g<15&&(d+=k[n++]<<g,g+=8,d+=k[n++]<<g,g+=8),v=m[d&_];n:for(;;){if(w=v>>>24,d>>>=w,g-=w,w=v>>>16&255,w&16){if(T=v&65535,w&=15,g<w&&(d+=k[n++]<<g,g+=8,g<w&&(d+=k[n++]<<g,g+=8)),T+=d&(1<<w)-1,T>c){t.msg="invalid distance too far back",S.mode=Mi;break t}if(d>>>=w,g-=w,w=o-r,T>w){if(w=T-w,w>h&&S.sane){t.msg="invalid distance too far back",S.mode=Mi;break t}if(C=0,E=p,u===0){if(C+=l-w,w<x){x-=w;do M[o++]=p[C++];while(--w);C=o-T,E=M}}else if(u<w){if(C+=l+u-w,w-=u,w<x){x-=w;do M[o++]=p[C++];while(--w);if(C=0,u<x){w=u,x-=w;do M[o++]=p[C++];while(--w);C=o-T,E=M}}}else if(C+=u-w,w<x){x-=w;do M[o++]=p[C++];while(--w);C=o-T,E=M}for(;x>2;)M[o++]=E[C++],M[o++]=E[C++],M[o++]=E[C++],x-=3;x&&(M[o++]=E[C++],x>1&&(M[o++]=E[C++]))}else{C=o-T;do M[o++]=M[C++],M[o++]=M[C++],M[o++]=M[C++],x-=3;while(x>2);x&&(M[o++]=M[C++],x>1&&(M[o++]=M[C++]))}}else if((w&64)===0){v=m[(v&65535)+(d&(1<<w)-1)];continue n}else{t.msg="invalid distance code",S.mode=Mi;break t}break}}else if((w&64)===0){v=b[(v&65535)+(d&(1<<w)-1)];continue e}else if(w&32){S.mode=gx;break t}else{t.msg="invalid literal/length code",S.mode=Mi;break t}break}}while(n<i&&o<a);x=g>>3,n-=x,g-=x<<3,d&=(1<<g)-1,t.next_in=n,t.next_out=o,t.avail_in=n<i?5+(i-n):5-(n-i),t.avail_out=o<a?257+(a-o):257-(o-a),S.hold=d,S.bits=g};const Zn=15,Wl=852,Hl=592,Xl=0,Ko=1,Yl=2,bx=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),vx=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78]),xx=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),_x=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),wx=(s,t,e,n,i,o,r,a)=>{const c=a.bits;let l=0,h=0,u=0,p=0,d=0,g=0,b=0,m=0,f=0,_=0,v,w,x,T,C,E=null,k;const M=new Uint16Array(Zn+1),S=new Uint16Array(Zn+1);let I=null,P,N,R;for(l=0;l<=Zn;l++)M[l]=0;for(h=0;h<n;h++)M[t[e+h]]++;for(d=c,p=Zn;p>=1&&M[p]===0;p--);if(d>p&&(d=p),p===0)return i[o++]=1<<24|64<<16|0,i[o++]=1<<24|64<<16|0,a.bits=1,0;for(u=1;u<p&&M[u]===0;u++);for(d<u&&(d=u),m=1,l=1;l<=Zn;l++)if(m<<=1,m-=M[l],m<0)return-1;if(m>0&&(s===Xl||p!==1))return-1;for(S[1]=0,l=1;l<Zn;l++)S[l+1]=S[l]+M[l];for(h=0;h<n;h++)t[e+h]!==0&&(r[S[t[e+h]]++]=h);if(s===Xl?(E=I=r,k=20):s===Ko?(E=bx,I=vx,k=257):(E=xx,I=_x,k=0),_=0,h=0,l=u,C=o,g=d,b=0,x=-1,f=1<<d,T=f-1,s===Ko&&f>Wl||s===Yl&&f>Hl)return 1;for(;;){P=l-b,r[h]+1<k?(N=0,R=r[h]):r[h]>=k?(N=I[r[h]-k],R=E[r[h]-k]):(N=96,R=0),v=1<<l-b,w=1<<g,u=w;do w-=v,i[C+(_>>b)+w]=P<<24|N<<16|R|0;while(w!==0);for(v=1<<l-1;_&v;)v>>=1;if(v!==0?(_&=v-1,_+=v):_=0,h++,--M[l]===0){if(l===p)break;l=t[e+r[h]]}if(l>d&&(_&T)!==x){for(b===0&&(b=d),C+=u,g=l-b,m=1<<g;g+b<p&&(m-=M[g+b],!(m<=0));)g++,m<<=1;if(f+=1<<g,s===Ko&&f>Wl||s===Yl&&f>Hl)return 1;x=_&T,i[x]=d<<24|g<<16|C-o|0}}return _!==0&&(i[C+_]=l-b<<24|64<<16|0),a.bits=d,0};var Ls=wx;const kx=0,Bu=1,Ou=2,{Z_FINISH:Zl,Z_BLOCK:Cx,Z_TREES:Ii,Z_OK:Fn,Z_STREAM_END:Ex,Z_NEED_DICT:Tx,Z_STREAM_ERROR:ue,Z_DATA_ERROR:Du,Z_MEM_ERROR:Fu,Z_BUF_ERROR:Sx,Z_DEFLATED:Kl}=yi,Bo=16180,Ql=16181,Jl=16182,tc=16183,ec=16184,nc=16185,sc=16186,ic=16187,oc=16188,rc=16189,io=16190,De=16191,Qo=16192,ac=16193,Jo=16194,lc=16195,cc=16196,hc=16197,uc=16198,Ai=16199,Ni=16200,dc=16201,pc=16202,fc=16203,mc=16204,gc=16205,tr=16206,yc=16207,bc=16208,pt=16209,Lu=16210,zu=16211,Mx=852,Ix=592,Ax=15,Nx=Ax,vc=s=>(s>>>24&255)+(s>>>8&65280)+((s&65280)<<8)+((s&255)<<24);function Px(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}const $n=s=>{if(!s)return 1;const t=s.state;return!t||t.strm!==s||t.mode<Bo||t.mode>zu?1:0},Vu=s=>{if($n(s))return ue;const t=s.state;return s.total_in=s.total_out=t.total=0,s.msg="",t.wrap&&(s.adler=t.wrap&1),t.mode=Bo,t.last=0,t.havedict=0,t.flags=-1,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new Int32Array(Mx),t.distcode=t.distdyn=new Int32Array(Ix),t.sane=1,t.back=-1,Fn},Uu=s=>{if($n(s))return ue;const t=s.state;return t.wsize=0,t.whave=0,t.wnext=0,Vu(s)},qu=(s,t)=>{let e;if($n(s))return ue;const n=s.state;return t<0?(e=0,t=-t):(e=(t>>4)+5,t<48&&(t&=15)),t&&(t<8||t>15)?ue:(n.window!==null&&n.wbits!==t&&(n.window=null),n.wrap=e,n.wbits=t,Uu(s))},ju=(s,t)=>{if(!s)return ue;const e=new Px;s.state=e,e.strm=s,e.window=null,e.mode=Bo;const n=qu(s,t);return n!==Fn&&(s.state=null),n},Rx=s=>ju(s,Nx);let xc=!0,er,nr;const Bx=s=>{if(xc){er=new Int32Array(512),nr=new Int32Array(32);let t=0;for(;t<144;)s.lens[t++]=8;for(;t<256;)s.lens[t++]=9;for(;t<280;)s.lens[t++]=7;for(;t<288;)s.lens[t++]=8;for(Ls(Bu,s.lens,0,288,er,0,s.work,{bits:9}),t=0;t<32;)s.lens[t++]=5;Ls(Ou,s.lens,0,32,nr,0,s.work,{bits:5}),xc=!1}s.lencode=er,s.lenbits=9,s.distcode=nr,s.distbits=5},$u=(s,t,e,n)=>{let i;const o=s.state;return o.window===null&&(o.wsize=1<<o.wbits,o.wnext=0,o.whave=0,o.window=new Uint8Array(o.wsize)),n>=o.wsize?(o.window.set(t.subarray(e-o.wsize,e),0),o.wnext=0,o.whave=o.wsize):(i=o.wsize-o.wnext,i>n&&(i=n),o.window.set(t.subarray(e-n,e-n+i),o.wnext),n-=i,n?(o.window.set(t.subarray(e-n,e),0),o.wnext=n,o.whave=o.wsize):(o.wnext+=i,o.wnext===o.wsize&&(o.wnext=0),o.whave<o.wsize&&(o.whave+=i))),0},Ox=(s,t)=>{let e,n,i,o,r,a,c,l,h,u,p,d,g,b,m=0,f,_,v,w,x,T,C,E;const k=new Uint8Array(4);let M,S;const I=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if($n(s)||!s.output||!s.input&&s.avail_in!==0)return ue;e=s.state,e.mode===De&&(e.mode=Qo),r=s.next_out,i=s.output,c=s.avail_out,o=s.next_in,n=s.input,a=s.avail_in,l=e.hold,h=e.bits,u=a,p=c,E=Fn;t:for(;;)switch(e.mode){case Bo:if(e.wrap===0){e.mode=Qo;break}for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&2&&l===35615){e.wbits===0&&(e.wbits=15),e.check=0,k[0]=l&255,k[1]=l>>>8&255,e.check=Nt(e.check,k,2,0),l=0,h=0,e.mode=Ql;break}if(e.head&&(e.head.done=!1),!(e.wrap&1)||(((l&255)<<8)+(l>>8))%31){s.msg="incorrect header check",e.mode=pt;break}if((l&15)!==Kl){s.msg="unknown compression method",e.mode=pt;break}if(l>>>=4,h-=4,C=(l&15)+8,e.wbits===0&&(e.wbits=C),C>15||C>e.wbits){s.msg="invalid window size",e.mode=pt;break}e.dmax=1<<e.wbits,e.flags=0,s.adler=e.check=1,e.mode=l&512?rc:De,l=0,h=0;break;case Ql:for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.flags=l,(e.flags&255)!==Kl){s.msg="unknown compression method",e.mode=pt;break}if(e.flags&57344){s.msg="unknown header flags set",e.mode=pt;break}e.head&&(e.head.text=l>>8&1),e.flags&512&&e.wrap&4&&(k[0]=l&255,k[1]=l>>>8&255,e.check=Nt(e.check,k,2,0)),l=0,h=0,e.mode=Jl;case Jl:for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.head&&(e.head.time=l),e.flags&512&&e.wrap&4&&(k[0]=l&255,k[1]=l>>>8&255,k[2]=l>>>16&255,k[3]=l>>>24&255,e.check=Nt(e.check,k,4,0)),l=0,h=0,e.mode=tc;case tc:for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.head&&(e.head.xflags=l&255,e.head.os=l>>8),e.flags&512&&e.wrap&4&&(k[0]=l&255,k[1]=l>>>8&255,e.check=Nt(e.check,k,2,0)),l=0,h=0,e.mode=ec;case ec:if(e.flags&1024){for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.length=l,e.head&&(e.head.extra_len=l),e.flags&512&&e.wrap&4&&(k[0]=l&255,k[1]=l>>>8&255,e.check=Nt(e.check,k,2,0)),l=0,h=0}else e.head&&(e.head.extra=null);e.mode=nc;case nc:if(e.flags&1024&&(d=e.length,d>a&&(d=a),d&&(e.head&&(C=e.head.extra_len-e.length,e.head.extra||(e.head.extra=new Uint8Array(e.head.extra_len)),e.head.extra.set(n.subarray(o,o+d),C)),e.flags&512&&e.wrap&4&&(e.check=Nt(e.check,n,d,o)),a-=d,o+=d,e.length-=d),e.length))break t;e.length=0,e.mode=sc;case sc:if(e.flags&2048){if(a===0)break t;d=0;do C=n[o+d++],e.head&&C&&e.length<65536&&(e.head.name+=String.fromCharCode(C));while(C&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=Nt(e.check,n,d,o)),a-=d,o+=d,C)break t}else e.head&&(e.head.name=null);e.length=0,e.mode=ic;case ic:if(e.flags&4096){if(a===0)break t;d=0;do C=n[o+d++],e.head&&C&&e.length<65536&&(e.head.comment+=String.fromCharCode(C));while(C&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=Nt(e.check,n,d,o)),a-=d,o+=d,C)break t}else e.head&&(e.head.comment=null);e.mode=oc;case oc:if(e.flags&512){for(;h<16;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&4&&l!==(e.check&65535)){s.msg="header crc mismatch",e.mode=pt;break}l=0,h=0}e.head&&(e.head.hcrc=e.flags>>9&1,e.head.done=!0),s.adler=e.check=0,e.mode=De;break;case rc:for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}s.adler=e.check=vc(l),l=0,h=0,e.mode=io;case io:if(e.havedict===0)return s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,Tx;s.adler=e.check=1,e.mode=De;case De:if(t===Cx||t===Ii)break t;case Qo:if(e.last){l>>>=h&7,h-=h&7,e.mode=tr;break}for(;h<3;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}switch(e.last=l&1,l>>>=1,h-=1,l&3){case 0:e.mode=ac;break;case 1:if(Bx(e),e.mode=Ai,t===Ii){l>>>=2,h-=2;break t}break;case 2:e.mode=cc;break;case 3:s.msg="invalid block type",e.mode=pt}l>>>=2,h-=2;break;case ac:for(l>>>=h&7,h-=h&7;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if((l&65535)!==(l>>>16^65535)){s.msg="invalid stored block lengths",e.mode=pt;break}if(e.length=l&65535,l=0,h=0,e.mode=Jo,t===Ii)break t;case Jo:e.mode=lc;case lc:if(d=e.length,d){if(d>a&&(d=a),d>c&&(d=c),d===0)break t;i.set(n.subarray(o,o+d),r),a-=d,o+=d,c-=d,r+=d,e.length-=d;break}e.mode=De;break;case cc:for(;h<14;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.nlen=(l&31)+257,l>>>=5,h-=5,e.ndist=(l&31)+1,l>>>=5,h-=5,e.ncode=(l&15)+4,l>>>=4,h-=4,e.nlen>286||e.ndist>30){s.msg="too many length or distance symbols",e.mode=pt;break}e.have=0,e.mode=hc;case hc:for(;e.have<e.ncode;){for(;h<3;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.lens[I[e.have++]]=l&7,l>>>=3,h-=3}for(;e.have<19;)e.lens[I[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,M={bits:e.lenbits},E=Ls(kx,e.lens,0,19,e.lencode,0,e.work,M),e.lenbits=M.bits,E){s.msg="invalid code lengths set",e.mode=pt;break}e.have=0,e.mode=uc;case uc:for(;e.have<e.nlen+e.ndist;){for(;m=e.lencode[l&(1<<e.lenbits)-1],f=m>>>24,_=m>>>16&255,v=m&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(v<16)l>>>=f,h-=f,e.lens[e.have++]=v;else{if(v===16){for(S=f+2;h<S;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(l>>>=f,h-=f,e.have===0){s.msg="invalid bit length repeat",e.mode=pt;break}C=e.lens[e.have-1],d=3+(l&3),l>>>=2,h-=2}else if(v===17){for(S=f+3;h<S;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=f,h-=f,C=0,d=3+(l&7),l>>>=3,h-=3}else{for(S=f+7;h<S;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=f,h-=f,C=0,d=11+(l&127),l>>>=7,h-=7}if(e.have+d>e.nlen+e.ndist){s.msg="invalid bit length repeat",e.mode=pt;break}for(;d--;)e.lens[e.have++]=C}}if(e.mode===pt)break;if(e.lens[256]===0){s.msg="invalid code -- missing end-of-block",e.mode=pt;break}if(e.lenbits=9,M={bits:e.lenbits},E=Ls(Bu,e.lens,0,e.nlen,e.lencode,0,e.work,M),e.lenbits=M.bits,E){s.msg="invalid literal/lengths set",e.mode=pt;break}if(e.distbits=6,e.distcode=e.distdyn,M={bits:e.distbits},E=Ls(Ou,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,M),e.distbits=M.bits,E){s.msg="invalid distances set",e.mode=pt;break}if(e.mode=Ai,t===Ii)break t;case Ai:e.mode=Ni;case Ni:if(a>=6&&c>=258){s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,yx(s,p),r=s.next_out,i=s.output,c=s.avail_out,o=s.next_in,n=s.input,a=s.avail_in,l=e.hold,h=e.bits,e.mode===De&&(e.back=-1);break}for(e.back=0;m=e.lencode[l&(1<<e.lenbits)-1],f=m>>>24,_=m>>>16&255,v=m&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(_&&(_&240)===0){for(w=f,x=_,T=v;m=e.lencode[T+((l&(1<<w+x)-1)>>w)],f=m>>>24,_=m>>>16&255,v=m&65535,!(w+f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=w,h-=w,e.back+=w}if(l>>>=f,h-=f,e.back+=f,e.length=v,_===0){e.mode=gc;break}if(_&32){e.back=-1,e.mode=De;break}if(_&64){s.msg="invalid literal/length code",e.mode=pt;break}e.extra=_&15,e.mode=dc;case dc:if(e.extra){for(S=e.extra;h<S;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.length+=l&(1<<e.extra)-1,l>>>=e.extra,h-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=pc;case pc:for(;m=e.distcode[l&(1<<e.distbits)-1],f=m>>>24,_=m>>>16&255,v=m&65535,!(f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if((_&240)===0){for(w=f,x=_,T=v;m=e.distcode[T+((l&(1<<w+x)-1)>>w)],f=m>>>24,_=m>>>16&255,v=m&65535,!(w+f<=h);){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}l>>>=w,h-=w,e.back+=w}if(l>>>=f,h-=f,e.back+=f,_&64){s.msg="invalid distance code",e.mode=pt;break}e.offset=v,e.extra=_&15,e.mode=fc;case fc:if(e.extra){for(S=e.extra;h<S;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}e.offset+=l&(1<<e.extra)-1,l>>>=e.extra,h-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){s.msg="invalid distance too far back",e.mode=pt;break}e.mode=mc;case mc:if(c===0)break t;if(d=p-c,e.offset>d){if(d=e.offset-d,d>e.whave&&e.sane){s.msg="invalid distance too far back",e.mode=pt;break}d>e.wnext?(d-=e.wnext,g=e.wsize-d):g=e.wnext-d,d>e.length&&(d=e.length),b=e.window}else b=i,g=r-e.offset,d=e.length;d>c&&(d=c),c-=d,e.length-=d;do i[r++]=b[g++];while(--d);e.length===0&&(e.mode=Ni);break;case gc:if(c===0)break t;i[r++]=e.length,c--,e.mode=Ni;break;case tr:if(e.wrap){for(;h<32;){if(a===0)break t;a--,l|=n[o++]<<h,h+=8}if(p-=c,s.total_out+=p,e.total+=p,e.wrap&4&&p&&(s.adler=e.check=e.flags?Nt(e.check,i,p,r-p):Ys(e.check,i,p,r-p)),p=c,e.wrap&4&&(e.flags?l:vc(l))!==e.check){s.msg="incorrect data check",e.mode=pt;break}l=0,h=0}e.mode=yc;case yc:if(e.wrap&&e.flags){for(;h<32;){if(a===0)break t;a--,l+=n[o++]<<h,h+=8}if(e.wrap&4&&l!==(e.total&4294967295)){s.msg="incorrect length check",e.mode=pt;break}l=0,h=0}e.mode=bc;case bc:E=Ex;break t;case pt:E=Du;break t;case Lu:return Fu;case zu:default:return ue}return s.next_out=r,s.avail_out=c,s.next_in=o,s.avail_in=a,e.hold=l,e.bits=h,(e.wsize||p!==s.avail_out&&e.mode<pt&&(e.mode<tr||t!==Zl))&&$u(s,s.output,s.next_out,p-s.avail_out),u-=s.avail_in,p-=s.avail_out,s.total_in+=u,s.total_out+=p,e.total+=p,e.wrap&4&&p&&(s.adler=e.check=e.flags?Nt(e.check,i,p,s.next_out-p):Ys(e.check,i,p,s.next_out-p)),s.data_type=e.bits+(e.last?64:0)+(e.mode===De?128:0)+(e.mode===Ai||e.mode===Jo?256:0),(u===0&&p===0||t===Zl)&&E===Fn&&(E=Sx),E},Dx=s=>{if($n(s))return ue;let t=s.state;return t.window&&(t.window=null),s.state=null,Fn},Fx=(s,t)=>{if($n(s))return ue;const e=s.state;return(e.wrap&2)===0?ue:(e.head=t,t.done=!1,Fn)},Lx=(s,t)=>{const e=t.length;let n,i,o;return $n(s)||(n=s.state,n.wrap!==0&&n.mode!==io)?ue:n.mode===io&&(i=1,i=Ys(i,t,e,0),i!==n.check)?Du:(o=$u(s,t,e,e),o?(n.mode=Lu,Fu):(n.havedict=1,Fn))};var zx=Uu,Vx=qu,Ux=Vu,qx=Rx,jx=ju,$x=Ox,Gx=Dx,Wx=Fx,Hx=Lx,Xx="pako inflate (from Nodeca project)",Ue={inflateReset:zx,inflateReset2:Vx,inflateResetKeep:Ux,inflateInit:qx,inflateInit2:jx,inflate:$x,inflateEnd:Gx,inflateGetHeader:Wx,inflateSetDictionary:Hx,inflateInfo:Xx};function Yx(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var Zx=Yx;const Gu=Object.prototype.toString,{Z_NO_FLUSH:Kx,Z_FINISH:Qx,Z_OK:Qs,Z_STREAM_END:sr,Z_NEED_DICT:ir,Z_STREAM_ERROR:Jx,Z_DATA_ERROR:_c,Z_MEM_ERROR:t_}=yi;function xi(s){this.options=Ro.assign({chunkSize:1024*64,windowBits:15,to:""},s||{});const t=this.options;t.raw&&t.windowBits>=0&&t.windowBits<16&&(t.windowBits=-t.windowBits,t.windowBits===0&&(t.windowBits=-15)),t.windowBits>=0&&t.windowBits<16&&!(s&&s.windowBits)&&(t.windowBits+=32),t.windowBits>15&&t.windowBits<48&&(t.windowBits&15)===0&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Pu,this.strm.avail_out=0;let e=Ue.inflateInit2(this.strm,t.windowBits);if(e!==Qs)throw new Error(On[e]);if(this.header=new Zx,Ue.inflateGetHeader(this.strm,this.header),t.dictionary&&(typeof t.dictionary=="string"?t.dictionary=Ks.string2buf(t.dictionary):Gu.call(t.dictionary)==="[object ArrayBuffer]"&&(t.dictionary=new Uint8Array(t.dictionary)),t.raw&&(e=Ue.inflateSetDictionary(this.strm,t.dictionary),e!==Qs)))throw new Error(On[e])}xi.prototype.push=function(s,t){const e=this.strm,n=this.options.chunkSize,i=this.options.dictionary;let o,r,a;if(this.ended)return!1;for(t===~~t?r=t:r=t===!0?Qx:Kx,Gu.call(s)==="[object ArrayBuffer]"?e.input=new Uint8Array(s):e.input=s,e.next_in=0,e.avail_in=e.input.length;;){for(e.avail_out===0&&(e.output=new Uint8Array(n),e.next_out=0,e.avail_out=n),o=Ue.inflate(e,r),o===ir&&i&&(o=Ue.inflateSetDictionary(e,i),o===Qs?o=Ue.inflate(e,r):o===_c&&(o=ir));e.avail_in>0&&o===sr&&e.state.wrap>0&&s[e.next_in]!==0;)Ue.inflateReset(e),o=Ue.inflate(e,r);switch(o){case Jx:case _c:case ir:case t_:return this.onEnd(o),this.ended=!0,!1}if(a=e.avail_out,e.next_out&&(e.avail_out===0||o===sr))if(this.options.to==="string"){let c=Ks.utf8border(e.output,e.next_out),l=e.next_out-c,h=Ks.buf2string(e.output,c);e.next_out=l,e.avail_out=n-l,l&&e.output.set(e.output.subarray(c,c+l),0),this.onData(h)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out));if(!(o===Qs&&a===0)){if(o===sr)return o=Ue.inflateEnd(this.strm),this.onEnd(o),this.ended=!0,!0;if(e.avail_in===0)break}}return!0};xi.prototype.onData=function(s){this.chunks.push(s)};xi.prototype.onEnd=function(s){s===Qs&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=Ro.flattenChunks(this.chunks)),this.chunks=[],this.err=s,this.msg=this.strm.msg};function Wa(s,t){const e=new xi(t);if(e.push(s),e.err)throw e.msg||On[e.err];return e.result}function e_(s,t){return t=t||{},t.raw=!0,Wa(s,t)}var n_=xi,s_=Wa,i_=e_,o_=Wa,r_={Inflate:n_,inflate:s_,inflateRaw:i_,ungzip:o_};const{Deflate:a_,deflate:l_,deflateRaw:c_,gzip:h_}=mx,{Inflate:u_,inflate:d_,inflateRaw:p_,ungzip:f_}=r_;var m_=a_,g_=l_,y_=c_,b_=h_,v_=u_,x_=d_,__=p_,w_=f_,k_=yi,Wu={Deflate:m_,deflate:g_,deflateRaw:y_,gzip:b_,Inflate:v_,inflate:x_,inflateRaw:__,ungzip:w_,constants:k_};const C_=8e3;function E_(s){let t="";for(let e=0;e<s.length;e++)t+=String.fromCharCode(s[e]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function T_(s){let t=s.replace(/-/g,"+").replace(/_/g,"/");for(;t.length%4;)t+="=";const e=atob(t),n=new Uint8Array(e.length);for(let i=0;i<e.length;i++)n[i]=e.charCodeAt(i);return n}function Hu(s){var t,e;return{metadata:s.metadata,tracks:s.tracks.map(n=>({...n,notes:n.notes.map(i=>({pitch:i.pitch,startBeat:i.startBeat,duration:i.duration,velocity:i.velocity,trackId:i.trackId,...i.articulation&&i.articulation!=="normal"?{articulation:i.articulation}:{}}))})),...(t=s.sections)!=null&&t.length?{sections:s.sections}:{},...s.visualizationMode?{visualizationMode:s.visualizationMode}:{},...s.blueprint?{blueprint:s.blueprint}:{},...s.cameraPath?{cameraPath:s.cameraPath}:{},...(e=s.automation)!=null&&e.length?{automation:s.automation}:{},history:[]}}function S_(s){const t=Hu(s),e=JSON.stringify(t),n=Wu.deflateRaw(e);return E_(n)}function M_(s){const t=T_(s),e=Wu.inflateRaw(t,{to:"string"});return JSON.parse(e)}function I_(s){const t=S_(s),e=`${window.location.origin}${window.location.pathname}`,n=window.location.hash||"#/",i=`${e}?c=${t}${n}`;return i.length>C_?{url:"",fallbackJson:JSON.stringify(Hu(s),null,2)}:{url:i,fallbackJson:null}}async function A_(s,t,e={}){var v,w,x,T,C,E;const n=e.size??2048,i=s.getCanvas(),o=i.width,r=i.height,a=i.style.width,c=i.style.height;i.width=n,i.height=n,i.style.width=`${n}px`,i.style.height=`${n}px`,s.resize(),s.render();const l=await s.captureFrame();i.width=o,i.height=r,i.style.width=a,i.style.height=c,s.resize();const h=await createImageBitmap(l),u=document.createElement("canvas");u.width=n,u.height=n;const p=u.getContext("2d");p.drawImage(h,0,0,n,n);const d=p.createRadialGradient(n/2,n/2,n*.25,n/2,n/2,n*.72);d.addColorStop(0,"rgba(0,0,0,0)"),d.addColorStop(1,"rgba(0,0,0,0.55)"),p.fillStyle=d,p.fillRect(0,0,n,n);const g=((v=t.metadata)==null?void 0:v.title)||"Untitled",b=`${((x=(w=t.metadata)==null?void 0:w.key)==null?void 0:x.root)??"C"} ${((C=(T=t.metadata)==null?void 0:T.key)==null?void 0:C.mode)??"major"}`,m=`${((E=t.metadata)==null?void 0:E.tempo)??120} BPM`,f=Math.round(n*.04),_=Math.round(n*.022);return p.save(),p.textAlign="center",p.textBaseline="bottom",p.shadowColor="rgba(0,0,0,0.8)",p.shadowBlur=12,p.shadowOffsetY=2,p.font=`500 ${f}px 'Cinzel Decorative', 'Cormorant Garamond', serif`,p.fillStyle="rgba(196, 164, 65, 0.85)",p.fillText(g.toUpperCase(),n/2,n-n*.08),p.font=`400 ${_}px 'Cormorant Garamond', serif`,p.fillStyle="rgba(255, 255, 255, 0.5)",p.fillText(`${b}  ·  ${m}`,n/2,n-n*.04),p.restore(),new Promise((k,M)=>{u.toBlob(S=>{S?k(S):M(new Error("Soundprint capture failed"))},"image/png")})}async function N_(s){const n=s.getCanvas(),i=n.width,o=n.height,r=n.style.width,a=n.style.height;n.width=320,n.height=180,n.style.width="320px",n.style.height="180px",s.resize(),s.render();const c=await s.captureFrame();n.width=i,n.height=o,n.style.width=r,n.style.height=a,s.resize();const l=await createImageBitmap(c),h=document.createElement("canvas");return h.width=320,h.height=180,h.getContext("2d").drawImage(l,0,0,320,180),h.toDataURL("image/jpeg",.75)}const or={},Oo=(or==null?void 0:or.VITE_API_BASE)??"http://localhost:3001/api",P_=1e4;async function Do(s,t){const e=new AbortController,n=setTimeout(()=>e.abort(),P_);try{return await fetch(s,{...t,signal:e.signal})}finally{clearTimeout(n)}}async function z2(s){const t=new URLSearchParams;t.set("limit",String(s.limit)),s!=null&&s.offset&&t.set("offset",String(s.offset)),s!=null&&s.search&&t.set("search",s.search);const e=await Do(`${Oo}/compositions?${t}`);if(!e.ok)throw new Error(`Gallery fetch failed: ${e.status}`);return e.json()}async function V2(s){const t=await Do(`${Oo}/compositions/${s}`);if(!t.ok)throw new Error(`Composition fetch failed: ${t.status}`);return t.json()}async function R_(s,t,e,n){const i=await Do(`${Oo}/compositions`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({composition:s,title:t,author:e,thumbnail:n})});if(!i.ok)throw new Error(`Publish failed: ${i.status}`);return i.json()}async function U2(s){const t=await Do(`${Oo}/compositions/${s}/fork`,{method:"POST"});if(!t.ok)throw new Error(`Fork failed: ${t.status}`);return t.json()}const Qt=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion","constellation","eq-landscape"];function B_(s){if(document.body.classList.add("obs-mode"),s==="green"){document.body.style.background="#00ff00";const t=document.getElementById("fractal-canvas");t&&(t.style.background="#00ff00")}else s==="black"&&(document.body.style.background="#000000")}let Li=!1;function O_(){Li=!Li,document.body.classList.toggle("obs-mode",Li)}function D_(s){const{canvas:t,state:e,renderer:n,mapper:i,player:o,visualPanel:r,nowPlaying:a,remixModal:c,agentLayer:l,sanskritLayer:h,mixerPanel:u,noteEmitter:p,particleSystem:d,theremin:g,beatStomp:b,momentCapture:m,perfMonitor:f,router:_,playback:v}=s;_.isOBSMode()&&(Li=!0,B_(_.getQueryParams().bg));let w=!1;t.addEventListener("pointerdown",k=>{if(g.isActive()||b.isActive()||i.isJuliaCOverrideActive())return;w=!0;const M=t.getBoundingClientRect(),S=(k.clientX-M.left)/M.width,I=1-(k.clientY-M.top)/M.height;i.setGravityWell(S,I),v.playing||s.renderIdleFrame()}),t.addEventListener("pointermove",k=>{if(!w)return;const M=t.getBoundingClientRect(),S=(k.clientX-M.left)/M.width,I=1-(k.clientY-M.top)/M.height;i.setGravityWell(S,I),v.playing||s.renderIdleFrame()}),t.addEventListener("pointerup",()=>{w&&(w=!1,i.releaseGravityWell())}),t.addEventListener("pointerleave",()=>{w&&(w=!1,i.releaseGravityWell())}),t.addEventListener("pointermove",k=>{if(!i.isJuliaCOverrideActive())return;const M=t.getBoundingClientRect(),S=(k.clientX-M.left)/M.width,I=1-(k.clientY-M.top)/M.height;i.setJuliaCOverride(S,I),v.playing||s.renderIdleFrame()}),b.onNoteEmit(k=>{s.noteEmitter.emitExternalNote(k,"drums")}),b.onTransition(()=>{i.triggerTransition("zoom-punch",.3),v.playing||s.renderIdleFrame()}),document.addEventListener("keydown",k=>{var S,I;const M=(S=k.target)==null?void 0:S.tagName;if(!(M==="INPUT"||M==="TEXTAREA"||M==="SELECT")){if(k.shiftKey&&k.key==="O"&&!k.ctrlKey&&!k.metaKey&&!k.altKey){O_();return}if(k.shiftKey&&k.key==="P"&&!k.ctrlKey&&!k.metaKey&&!k.altKey){f.toggle();return}if((k.key==="w"||k.key==="W")&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey){i.isJuliaCOverrideActive()?(i.clearJuliaCOverride(),t.style.cursor=""):(i.setJuliaCOverride(.5,.5),t.style.cursor="none"),v.playing||s.renderIdleFrame();return}if((k.key==="f"||k.key==="F")&&!k.repeat&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey){i.setFrozen(!0);return}if(!(b.isActive()&&k.key===" "&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey)){if(k.key===" "&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey){k.preventDefault(),v.playing?(o.pause(),v.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),v.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),s.controls.updatePlayButton(v.playing),(I=s.editorPage)==null||I.updatePlayState(v.playing);return}if((k.key==="m"||k.key==="M")&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey){const P=n.getMode(),N=Qt.indexOf(P),R=Qt[(N+1)%Qt.length];n.setMode(R),i.setVisualizationMode(R),s.controls.updateMode(R),r.updateMode(R),v.playing||s.renderIdleFrame();return}if(k.key==="?"){Sb();return}if(k.key==="Escape"){eo();return}}}}),document.addEventListener("keyup",k=>{(k.key==="f"||k.key==="F")&&i.isFrozen()&&(i.setFrozen(!1),i.triggerTransition("bloom-burst",.8),v.playing||s.renderIdleFrame())});const x=document.getElementById("controls"),T=xb(x,{onPlayPause(){var k;v.playing?(o.pause(),v.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),v.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),(k=s.editorPage)==null||k.updatePlayState(v.playing)},onStop(){var k;o.stop(),v.playing=!1,s.stopRenderLoop(),a.setPlaying(!1),a.updateProgress(1),(k=s.editorPage)==null||k.updatePlayState(!1),s.resetVisuals(),s.renderIdleFrame()},onCycleMode(){const k=n.getMode(),M=Qt.indexOf(k),S=Qt[(M+1)%Qt.length];n.setMode(S),i.setVisualizationMode(S),r.updateMode(S),v.playing||s.renderIdleFrame()},getCurrentMode(){return n.getMode()},isPlaying(){return v.playing},onSave(k){e.send({type:"save_composition",name:k})},onLoad(k){e.send({type:"load_composition",name:k})},onDelete(k){e.send({type:"delete_composition",name:k})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){_.navigate("editor")},onPlaygroundOpen(){_.navigate("playground")},onGalleryOpen(){_.navigate("gallery")},async onPublish(){var S;const k=e.getComposition();if(!k)return;const M=prompt("Your name (optional):")||void 0;try{let I;try{s.renderIdleFrame(),I=await N_(n)}catch(N){console.warn("[controls] Thumbnail generation failed, publishing without:",N)}const P=await R_(k,(S=k.metadata)==null?void 0:S.title,M,I);ze.show(`Published! ID: ${P.id}`,"success")}catch(I){console.error("[controls] Publish failed:",I),ze.show("Failed to publish. Is the API server running?","error")}},async onJamSession(){try{const{JamSession:k}=await ts(async()=>{const{JamSession:R}=await import("./jam-session-Y5QtKgW_.js");return{JamSession:R}},[]),{JamUI:M}=await ts(async()=>{const{JamUI:R}=await import("./jam-ui-B4T-Z63V.js");return{JamUI:R}},[]),S=new k;S.connect("http://localhost:3001");const I=document.createElement("div");document.body.appendChild(I);const P=new M(I,S),N=await P.showJoinModal();if(!N){I.remove(),S.disconnect();return}if(N.action==="create"){const R=e.getComposition();R&&S.createSession(N.name,R)}else N.sessionId&&S.joinSession(N.sessionId,N.name);P.buildPanel(),P.show(),S.onTrackEdit(()=>{s.renderIdleFrame()}),S.onTransport(R=>{R==="play"?(o.play(),v.playing=!0,s.startRenderLoop(),T.updatePlayButton(!0)):R==="pause"?(o.pause(),v.playing=!1,s.stopRenderLoop(),T.updatePlayButton(!1)):R==="stop"&&(o.stop(),v.playing=!1,s.stopRenderLoop(),T.updatePlayButton(!1),s.resetVisuals(),s.renderIdleFrame())})}catch(k){console.error("[controls] Jam session failed:",k),ze.show("Failed to start jam session. Is the API server running?","error")}},onShare(){const k=e.getComposition();if(!k)return;const M=I_(k),S=document.createElement("div");S.className="share-modal-overlay";const I=document.createElement("div");if(I.className="share-modal",M.url){I.innerHTML="<h3>Share Composition</h3>";const R=document.createElement("div");R.className="share-url-box";const A=document.createElement("input");A.type="text",A.readOnly=!0,A.value=M.url;const B=document.createElement("button");B.textContent="Copy",B.addEventListener("click",()=>{navigator.clipboard.writeText(M.url).then(()=>{B.textContent="Copied!",setTimeout(()=>{B.textContent="Copy"},2e3)})}),R.appendChild(A),R.appendChild(B),I.appendChild(R)}else{I.innerHTML=`<h3>Share Composition</h3>
          <p style="color: rgba(196,164,65,0.6); font-size: 12px; margin-bottom: 12px;">
            Composition too large for URL. Copy JSON below:
          </p>`;const R=document.createElement("textarea");R.value=M.fallbackJson||"",R.readOnly=!0,I.appendChild(R);const A=document.createElement("button");A.textContent="Copy JSON",A.addEventListener("click",()=>{navigator.clipboard.writeText(R.value).then(()=>{A.textContent="Copied!",setTimeout(()=>{A.textContent="Copy JSON"},2e3)})}),I.appendChild(A)}const P=document.createElement("div");P.className="share-modal-footer";const N=document.createElement("button");N.textContent="Close",N.addEventListener("click",()=>S.remove()),P.appendChild(N),I.appendChild(P),S.appendChild(I),S.addEventListener("click",R=>{R.target===S&&S.remove()}),document.body.appendChild(S)},async onVideoExport(){var M;const k=e.getComposition();if(k)try{const{ExportModal:S}=await ts(async()=>{const{ExportModal:B}=await import("./export-modal-DJj7fFNx.js");return{ExportModal:B}},[]),{VideoExporter:I}=await ts(async()=>{const{VideoExporter:B}=await import("./video-exporter-DClcEehs.js");return{VideoExporter:B}},[]),P=new S,N=await P.show();if(!N)return;const R=new I(n,i),A=P.showProgress(()=>R.cancel());try{const B=await R.export(k,N,(O,G)=>{A.update(O,G)});A.close();const V=URL.createObjectURL(B),D=document.createElement("a");D.href=V;const U=((M=k.metadata)==null?void 0:M.title)||"fractal-video",q=N.format==="webm"?"webm":"mp4";D.download=`${U}.${q}`,document.body.appendChild(D),D.click(),document.body.removeChild(D),URL.revokeObjectURL(V),s.renderIdleFrame()}catch(B){A.close(),B.message!=="Export cancelled"&&console.error("[controls] Video export failed:",B),s.renderIdleFrame()}}catch(S){console.error("[controls] Failed to load video export modules:",S)}},onRemix(){const k=e.getComposition();if(!k)return;const M=async()=>{const S=wy(k),I=ky(k,S),P=await c.show(k,S,I);if(P==="accept"){i.updateFromComposition(S),S.sections&&i.updateSections(S.sections);try{o.scheduleComposition(S)}catch(N){console.warn("[control-wiring] Scheduling error:",N),ze.show("Playback error: "+N.message,"error")}l.updateComposition(S),h.updateComposition(S),u.updateComposition(S),p.updateTracks(S.tracks),a.setComposition(S),h.setTheme(i.getCurrentThemeId()),s.renderIdleFrame()}else P==="retry"&&M()};M()},async onScreenshot(){var k;s.renderIdleFrame();try{const M=await n.captureFrame(),S=URL.createObjectURL(M),I=document.createElement("a");I.href=S;const P=e.getComposition(),N=((k=P==null?void 0:P.metadata)==null?void 0:k.title)||"fractal",R=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);I.download=`${N}-${R}.png`,document.body.appendChild(I),I.click(),document.body.removeChild(I),URL.revokeObjectURL(S),ze.show("Screenshot saved","success")}catch(M){console.error("[controls] Screenshot failed:",M),ze.show("Screenshot failed","error")}},async onAlbumArt(){var M;const k=e.getComposition();if(k){s.renderIdleFrame();try{const S=await A_(n,k,{size:2048}),I=URL.createObjectURL(S),P=document.createElement("a");P.href=I;const N=((M=k.metadata)==null?void 0:M.title)||"soundprint",R=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);P.download=`${N}-album-art-${R}.png`,document.body.appendChild(P),P.click(),document.body.removeChild(P),URL.revokeObjectURL(I),s.renderIdleFrame()}catch(S){console.error("[controls] Album art generation failed:",S),s.renderIdleFrame()}}}});s.controls=T;const C=document.getElementById("controls"),E=C.querySelectorAll(".controls-separator")[2];E?(C.insertBefore(m.getSaveButton(),E),C.insertBefore(m.getToggleButton(),m.getSaveButton()),C.insertBefore(b.getToggleButton(),m.getToggleButton()),C.insertBefore(g.getToggleButton(),b.getToggleButton())):(C.appendChild(g.getToggleButton()),C.appendChild(b.getToggleButton()),C.appendChild(m.getToggleButton()),C.appendChild(m.getSaveButton())),new Cb(t,{onPinchZoom(k){i.adjustZoom(k),v.playing||s.renderIdleFrame()},onSwipeLeft(){const k=n.getMode(),M=Qt.indexOf(k),S=Qt[(M+1)%Qt.length];n.setMode(S),i.setVisualizationMode(S),T.updateMode(S),r.updateMode(S),v.playing||s.renderIdleFrame()},onSwipeRight(){const k=n.getMode(),M=Qt.indexOf(k),S=Qt[(M-1+Qt.length)%Qt.length];n.setMode(S),i.setVisualizationMode(S),T.updateMode(S),r.updateMode(S),v.playing||s.renderIdleFrame()},onTap(){var k;v.playing?(o.pause(),v.playing=!1,s.stopRenderLoop(),a.setPlaying(!1)):(o.play(),v.playing=!0,s.startRenderLoop(),a.setPlaying(!0)),T.updatePlayButton(v.playing),(k=s.editorPage)==null||k.updatePlayState(v.playing)}})}const F_="midi-fractal",L_=1,tn="drafts",rr="current-draft",z_=2e3,V_=3e4;class U_{constructor(){y(this,"db",null);y(this,"debounceTimer",null);y(this,"lastSaveTime",0);y(this,"pending",null)}async open(){return new Promise((t,e)=>{const n=indexedDB.open(F_,L_);n.onupgradeneeded=()=>{const i=n.result;i.objectStoreNames.contains(tn)||i.createObjectStore(tn,{keyPath:"key"})},n.onsuccess=()=>{this.db=n.result,t()},n.onerror=()=>e(n.error)})}scheduleSave(t){if(this.pending=t,Date.now()-this.lastSaveTime>=V_){this.flush();return}this.debounceTimer&&clearTimeout(this.debounceTimer),this.debounceTimer=setTimeout(()=>this.flush(),z_)}async flush(){if(this.debounceTimer&&(clearTimeout(this.debounceTimer),this.debounceTimer=null),!this.pending||!this.db)return;const t=this.pending;this.pending=null,this.lastSaveTime=Date.now();try{await this.put({key:rr,composition:t,timestamp:Date.now()})}catch(e){console.warn("[draft-storage] Save failed:",e)}}async getDraft(){return this.db?new Promise((t,e)=>{const o=this.db.transaction(tn,"readonly").objectStore(tn).get(rr);o.onsuccess=()=>t(o.result??null),o.onerror=()=>e(o.error)}):null}async clearDraft(){if(this.db)return new Promise((t,e)=>{const o=this.db.transaction(tn,"readwrite").objectStore(tn).delete(rr);o.onsuccess=()=>t(),o.onerror=()=>e(o.error)})}put(t){return new Promise((e,n)=>{const r=this.db.transaction(tn,"readwrite").objectStore(tn).put(t);r.onsuccess=()=>e(),r.onerror=()=>n(r.error)})}}function q_(s){const{state:t,renderer:e,mapper:n,agentLayer:i,sanskritLayer:o,mixerPanel:r,noteEmitter:a,nowPlaying:c,visualPanel:l,wordRain:h,particleSystem:u,controls:p,playback:d}=s;t.onStateUpdate(m=>{var f,_;n.updateFromComposition(m),m.sections&&n.updateSections(m.sections),m.cameraPath&&n.setCameraPath(m.cameraPath),m.layerSetup&&e.updateLayerSetup({layer0Mode:m.layerSetup.layers[0].mode,layer1Mode:m.layerSetup.layers[1].mode,layer1Opacity:m.layerSetup.layers[1].opacity,blendMode:m.layerSetup.layers[1].blendMode});try{if(s.player.scheduleComposition(m),d.currentSoloIds.size>0){const v=m.tracks.map(x=>x.id),w=new Set(m.tracks.filter(x=>x.muted).map(x=>x.id));s.player.setSoloTracks(d.currentSoloIds,v,w)}}catch(v){console.warn("[visual-wiring] scheduleComposition error:",v)}i.updateComposition(m),o.updateComposition(m),r.updateComposition(m),a.updateTracks(m.tracks),c.setComposition(m),o.setTheme(n.getCurrentThemeId()),(f=m.blueprint)!=null&&f.genre&&h.setGenre(m.blueprint.genre),(_=s.playgroundPage)==null||_.updateComposition(m),d.playing||s.renderIdleFrame()});const g=new U_;g.open().then(async()=>{try{const m=await g.getDraft();m&&Date.now()-m.timestamp<1440*60*1e3&&ze.show("Unsaved draft found. Click here to restore.","info")}catch{}}).catch(()=>{console.warn("[visual-wiring] IndexedDB unavailable — auto-save disabled")}),t.onStateUpdate(m=>{g.scheduleSave(m)}),t.onAgentVisualsUpdate(m=>{i.updateVisuals(m)}),t.onThemeUpdate(m=>{var _;n.setTheme(m),o.setTheme(m),l.updateTheme(m),(_=s.editorPage)==null||_.updateTheme(m);const f=Bn.get(m);f&&h.setPaletteColors(f.palette.map(v=>v.color)),d.playing||s.renderIdleFrame()}),t.onVisualizationModeUpdate(m=>{var f;e.setMode(m),n.setVisualizationMode(m),p.updateMode(m),l.updateMode(m),(f=s.editorPage)==null||f.updateMode(m),d.playing||s.renderIdleFrame()}),t.onBlueprintUpdate(m=>{n.updateEnergyCurve(m.energyCurve)}),t.onCameraPathUpdate(m=>{n.setCameraPath(m),d.playing||s.renderIdleFrame()}),t.onLayerSetupUpdate(m=>{m?e.updateLayerSetup({layer0Mode:m.layers[0].mode,layer1Mode:m.layers[1].mode,layer1Opacity:m.layers[1].opacity,blendMode:m.layers[1].blendMode}):e.updateLayerSetup(null),d.playing||s.renderIdleFrame()}),t.onTransitionTrigger((m,f)=>{n.triggerTransition(m,f),d.playing||s.renderIdleFrame()}),n.onSectionModeChange(m=>{var f;e.setMode(m),p.updateMode(m),l.updateMode(m),(f=s.editorPage)==null||f.updateMode(m),d.playing||s.renderIdleFrame()}),l.onThemeChange(m=>{n.setTheme(m),o.setTheme(m),t.send({type:"set_theme",themeId:m}),d.playing||s.renderIdleFrame()}),l.onModeChange(m=>{e.setMode(m),n.setVisualizationMode(m),p.updateMode(m),t.send({type:"set_visualization_mode",mode:m}),d.playing||s.renderIdleFrame()}),l.onMoodPresetChange(m=>{n.setMoodPreset(m),d.playing||s.renderIdleFrame()}),l.onReactivityChange(m=>{n.setAudioReactivityScale(m)}),l.onSymmetryChange((m,f)=>{n.setSymmetryMode(m,f),d.playing||s.renderIdleFrame()}),l.onPaletteChange(m=>{n.setCustomPalette(m),d.playing||s.renderIdleFrame()}),l.onVibeChange(m=>{n.setTheme(m.theme),o.setTheme(m.theme),t.send({type:"set_theme",themeId:m.theme}),e.setMode(m.mode),n.setVisualizationMode(m.mode),p.updateMode(m.mode),t.send({type:"set_visualization_mode",mode:m.mode}),n.setMoodPreset(m.mood),n.setAudioReactivityScale(m.reactivity),u.setIntensity(m.particleIntensity),d.playing||s.renderIdleFrame()}),r.onMuteChange((m,f)=>{t.send({type:"mute_track",trackId:m,muted:f})}),r.onVolumeChange((m,f)=>{t.send({type:"set_track_volume",trackId:m,volume:f})});let b=!1;t.onConnectionChange(m=>{if(p.setConnected(m),m&&!b){const f=t.getQueuedCount();f>0&&ze.show(`Reconnected — synced ${f} queued changes`,"success")}else!m&&b&&ze.show("Disconnected — changes will sync when reconnected","warning");b=m}),t.onCompositionList(m=>p.updateCompositionList(m))}function j_(s){const{state:t,player:e,mapper:n,agentLayer:i,sanskritLayer:o,wordRain:r,noteEmitter:a,nowPlaying:c,theremin:l,controls:h,playback:u}=s;t.onPlaybackCommand(p=>{var d,g,b,m,f,_;switch(p){case"play":e.play(),u.playing=!0,s.startRenderLoop(),h.updatePlayButton(!0),c.setPlaying(!0),(d=s.editorPage)==null||d.updatePlayState(!0),(g=s.playgroundPage)==null||g.updatePlayState(!0);break;case"pause":e.pause(),u.playing=!1,s.stopRenderLoop(),h.updatePlayButton(!1),c.setPlaying(!1),(b=s.editorPage)==null||b.updatePlayState(!1),(m=s.playgroundPage)==null||m.updatePlayState(!1);break;case"stop":e.stop(),u.playing=!1,s.stopRenderLoop(),h.updatePlayButton(!1),c.setPlaying(!1),c.updateProgress(1),(f=s.editorPage)==null||f.updatePlayState(!1),(_=s.playgroundPage)==null||_.updatePlayState(!1),s.resetVisuals(),s.renderIdleFrame();break}}),e.onBeat(p=>{var d;n.updateBeat(p),i.updateBeat(p),o.updateBeat(p),r.onBeat(u.currentAnalysis.beatStrength),(d=s.playgroundPage)==null||d.updatePlayhead(p)}),e.onNote(p=>{a.emitNote(p)}),l.onNoteEmit(p=>{a.emitNote(p)}),c.onSeek(p=>{var d;e.seekToBeat(p),n.updateBeat(p),i.updateBeat(p),o.updateBeat(p),(d=s.editorPage)==null||d.updatePlayhead(p),u.playing||s.renderIdleFrame()})}let wc=!1;function $_(){if(wc)return;wc=!0;const s=document.createElement("style");s.textContent=`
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
  `,document.head.appendChild(s)}class G_{constructor(t,e){y(this,"container");y(this,"callbacks");y(this,"list",[]);y(this,"searchTerm","");y(this,"gridEl");y(this,"searchInput");y(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',n.addEventListener("click",()=>this.toggle()),n.appendChild(i),this.panelEl.appendChild(n);const o=document.createElement("div");o.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),o.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",o.appendChild(this.gridEl),this.panelEl.appendChild(o),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");if(t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t),this.callbacks.onQuickStart){const n=document.createElement("div");n.className="browser-card new-card qs-card",n.innerHTML='<span class="qs-card-icon">✨</span> Surprise Me',n.addEventListener("click",()=>this.callbacks.onQuickStart()),this.gridEl.appendChild(n)}const e=this.list.filter(n=>n.name.toLowerCase().includes(this.searchTerm)||n.title.toLowerCase().includes(this.searchTerm));for(const n of e){const i=document.createElement("div");i.className="browser-card";const o=document.createElement("div");o.className="browser-card-title",o.textContent=n.title||n.name,i.appendChild(o);const r=document.createElement("div");r.className="browser-card-meta",r.textContent=`${n.key.root} ${n.key.mode} · ${n.tempo} bpm · ${n.trackCount} tracks`,i.appendChild(r);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",u=>{u.stopPropagation(),this.callbacks.onLoad(n.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let h=null;l.addEventListener("click",u=>{u.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(n.name),h&&clearTimeout(h)):(l.textContent="Sure?",h=setTimeout(()=>{l.textContent="Delete",h=null},3e3))}),a.appendChild(l),i.appendChild(a),this.gridEl.appendChild(i)}}}const W_=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class H_{constructor(t,e){y(this,"container");y(this,"send");y(this,"titleInput");y(this,"tempoInput");y(this,"rootSelect");y(this,"modeSelect");y(this,"tsNumInput");y(this,"tsDenInput");y(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const n=document.createElement("div");n.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),n.appendChild(this.titleInput);const i=document.createElement("div");i.className="metadata-grid";const o=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const p=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(p),this.send({type:"set_tempo",bpm:p})}),o.appendChild(this.tempoInput),i.appendChild(o);const r=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const p of W_){const d=document.createElement("option");d.value=p,d.textContent=p,this.rootSelect.appendChild(d)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const p of["major","minor"]){const d=document.createElement("option");d.value=p,d.textContent=p,this.modeSelect.appendChild(d)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),r.appendChild(a),i.appendChild(r);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const h=document.createElement("span");h.textContent="/",h.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const u=()=>{const p=parseInt(this.tsNumInput.value)||4,d=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:p,denominator:d})};this.tsNumInput.addEventListener("change",u),this.tsDenInput.addEventListener("change",u),l.appendChild(this.tsNumInput),l.appendChild(h),l.appendChild(this.tsDenInput),c.appendChild(l),i.appendChild(c),n.appendChild(i),this.panelEl.appendChild(n),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const n=document.createElement("div");return n.className="metadata-label",n.textContent=t,e.appendChild(n),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const Pi={melody:{label:"Carry the Melody",description:"Lead voice that sings the main tune",icon:"♫",defaultInstrument:"piano",instruments:["piano","synth","lead","bells","pluck","flute","guitar","sitar","kalimba","harp","marimba"]},beat:{label:"Lay Down the Beat",description:"Rhythmic foundation that drives the groove",icon:"♡",defaultInstrument:"drums",instruments:["drums","bass","subbass"]},fill:{label:"Fill the Space",description:"Pads, textures, and atmosphere",icon:"☁",defaultInstrument:"pad",instruments:["pad","strings","organ","choir","cello","brass","woodwind"]}};function X_(s,t,e){const n=s.mode==="major"?["I","IV","V","I"]:["i","iv","v","i"],i=Math.max(1,Math.floor(e/4)),o=[];for(let r=0;r<4;r++){const a=t+r*i;if(a>=t+e)break;const c=jn(n[r],s);o.push({chord:{root:c.root,quality:c.quality},startBeat:a,duration:i})}return o}class Y_{constructor(t){y(this,"overlay");y(this,"send");y(this,"composition",null);y(this,"selectedRole","melody");y(this,"density",.5);y(this,"roleBtns",[]);y(this,"instSelect");y(this,"densitySlider");y(this,"densityLabel");y(this,"resolvePromise",null);this.send=t,this.injectStyles(),this.overlay=document.createElement("div"),this.overlay.className="lb-overlay",this.overlay.style.display="none",this.overlay.addEventListener("click",p=>{p.target===this.overlay&&this.close(null)});const e=document.createElement("div");e.className="lb-modal";const n=document.createElement("div");n.className="lb-title",n.textContent="What role should this track play?",e.appendChild(n);const i=document.createElement("div");i.className="lb-cards";for(const[p,d]of Object.entries(Pi)){const g=document.createElement("button");g.className="lb-card",p===this.selectedRole&&g.classList.add("lb-card-selected"),g.innerHTML=`
        <span class="lb-card-icon">${d.icon}</span>
        <span class="lb-card-label">${d.label}</span>
        <span class="lb-card-desc">${d.description}</span>
      `,g.addEventListener("click",()=>this.selectRole(p)),i.appendChild(g),this.roleBtns.push(g)}e.appendChild(i);const o=document.createElement("div");o.className="lb-row";const r=document.createElement("label");r.className="lb-label",r.textContent="Instrument",this.instSelect=document.createElement("select"),this.instSelect.className="lb-select",this.populateInstruments(),o.appendChild(r),o.appendChild(this.instSelect),e.appendChild(o);const a=document.createElement("div");a.className="lb-row",this.densityLabel=document.createElement("label"),this.densityLabel.className="lb-label",this.densityLabel.textContent="Density: Moderate",this.densitySlider=document.createElement("input"),this.densitySlider.type="range",this.densitySlider.min="0",this.densitySlider.max="100",this.densitySlider.value="50",this.densitySlider.className="lb-slider",this.densitySlider.addEventListener("input",()=>{this.density=parseInt(this.densitySlider.value)/100;const p=["Very Sparse","Sparse","Moderate","Dense","Very Dense"],d=Math.min(4,Math.floor(this.density*5));this.densityLabel.textContent=`Density: ${p[d]}`}),a.appendChild(this.densityLabel),a.appendChild(this.densitySlider),e.appendChild(a);const c=document.createElement("div");c.className="lb-buttons";const l=document.createElement("button");l.className="lb-btn",l.textContent="Cancel",l.addEventListener("click",()=>this.close(null));const h=document.createElement("button");h.className="lb-btn",h.textContent="Blank Track",h.addEventListener("click",()=>this.createBlank());const u=document.createElement("button");u.className="lb-btn lb-btn-primary",u.textContent="Generate & Create",u.addEventListener("click",()=>this.generate()),c.appendChild(l),c.appendChild(h),c.appendChild(u),e.appendChild(c),this.overlay.appendChild(e),document.body.appendChild(this.overlay)}setComposition(t){this.composition=t}show(){return this.overlay.style.display="flex",new Promise(t=>{this.resolvePromise=t})}close(t){var e;this.overlay.style.display="none",(e=this.resolvePromise)==null||e.call(this,t),this.resolvePromise=null}selectRole(t){this.selectedRole=t;const e=Object.keys(Pi);this.roleBtns.forEach((n,i)=>{n.classList.toggle("lb-card-selected",e[i]===t)}),this.populateInstruments()}populateInstruments(){const t=Pi[this.selectedRole];this.instSelect.innerHTML="";for(const e of t.instruments){const n=document.createElement("option");n.value=e,n.textContent=e,e===t.defaultInstrument&&(n.selected=!0),this.instSelect.appendChild(n)}}createBlank(){const t=this.instSelect.value;this.close({name:`${t.charAt(0).toUpperCase()+t.slice(1)} Track`,instrument:t,notes:[]})}generate(){const t=this.composition;if(!t){this.createBlank();return}const e=this.instSelect.value;t.metadata.key;const n=1,i=this.getTotalBeats(t);this.getHarmonicRhythm(t,n,i);let o=[];const r=this.density;switch(this.selectedRole){case"melody":{o=Da({});break}case"beat":{if(e==="drums"){const a=["rock","jazz","funk","electronic","hip-hop","latin"],c=a[Math.floor(Math.random()*a.length)],l=.3+r*.6;o=La({genre:c,startBeat:n,beats:i,energy:l,swing:0})}else o=Fa({});break}case"fill":{o=Oa({});break}}this.close({name:`${Pi[this.selectedRole].label.split(" ").pop()} — ${e}`,instrument:e,notes:o})}getTotalBeats(t){let e=32;for(const n of t.tracks)for(const i of n.notes)e=Math.max(e,i.startBeat+i.duration);return Math.ceil(e/8)*8}getHarmonicRhythm(t,e,n){var i,o;return(o=(i=t.blueprint)==null?void 0:i.harmonicRhythm)!=null&&o.length?t.blueprint.harmonicRhythm:X_(t.metadata.key,e,n)}injectStyles(){if(document.getElementById("layer-builder-styles"))return;const t=document.createElement("style");t.id="layer-builder-styles",t.textContent=`
      .lb-overlay {
        position: fixed; inset: 0; z-index: 300;
        background: rgba(0,0,0,0.7);
        backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
      }
      .lb-modal {
        background: rgba(5,8,16,0.95);
        border: 1px solid rgba(196,164,65,0.25);
        border-radius: 16px;
        padding: 28px;
        max-width: 540px; width: 92%;
        box-shadow: 0 0 60px rgba(26,58,138,0.2);
      }
      .lb-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 16px; font-weight: 400;
        letter-spacing: 0.1em;
        color: rgba(196,164,65,0.9);
        text-align: center;
        margin-bottom: 20px;
      }
      .lb-cards {
        display: flex; gap: 12px; margin-bottom: 20px;
      }
      .lb-card {
        flex: 1;
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(196,164,65,0.12);
        border-radius: 12px;
        padding: 16px 12px;
        cursor: pointer;
        display: flex; flex-direction: column; align-items: center; gap: 8px;
        transition: all 0.3s;
        color: rgba(196,164,65,0.6);
        font-family: 'Cormorant Garamond', serif;
      }
      .lb-card:hover {
        border-color: rgba(196,164,65,0.35);
        background: rgba(196,164,65,0.04);
        color: rgba(196,164,65,0.9);
      }
      .lb-card-selected {
        border-color: rgba(196,164,65,0.5) !important;
        background: rgba(196,164,65,0.08) !important;
        color: rgba(196,164,65,1) !important;
        box-shadow: 0 0 12px rgba(196,164,65,0.15);
      }
      .lb-card-icon { font-size: 28px; line-height: 1; }
      .lb-card-label {
        font-size: 13px; font-weight: 600;
        letter-spacing: 0.05em;
        text-align: center;
      }
      .lb-card-desc {
        font-size: 11px; opacity: 0.6;
        text-align: center; line-height: 1.4;
      }
      .lb-row {
        display: flex; align-items: center; gap: 12px;
        margin-bottom: 14px;
      }
      .lb-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px; color: rgba(196,164,65,0.7);
        min-width: 110px;
      }
      .lb-select {
        flex: 1;
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(196,164,65,0.15);
        border-radius: 6px;
        padding: 6px 8px;
        color: rgba(196,164,65,0.9);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
      }
      .lb-slider {
        flex: 1;
        accent-color: rgba(196,164,65,0.7);
      }
      .lb-buttons {
        display: flex; gap: 8px; justify-content: flex-end;
        margin-top: 20px;
      }
      .lb-btn {
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(196,164,65,0.15);
        border-radius: 8px;
        padding: 8px 18px;
        color: rgba(196,164,65,0.7);
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px; letter-spacing: 0.08em;
        cursor: pointer;
        transition: all 0.3s;
      }
      .lb-btn:hover {
        border-color: rgba(196,164,65,0.35);
        color: rgba(196,164,65,1);
      }
      .lb-btn-primary {
        background: rgba(196,164,65,0.1);
        border-color: rgba(196,164,65,0.35);
        color: rgba(196,164,65,1);
      }
      .lb-btn-primary:hover {
        background: rgba(196,164,65,0.18);
        box-shadow: 0 0 12px rgba(196,164,65,0.2);
      }
      @media (max-width: 500px) {
        .lb-cards { flex-direction: column; }
      }
    `,document.head.appendChild(t)}}const Z_=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],Dr={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"};class K_{constructor(t,e){y(this,"container");y(this,"send");y(this,"listEl");y(this,"panelEl");y(this,"selectedTrackId",null);y(this,"trackSelectCallback",null);y(this,"soloChangeCallback",null);y(this,"sidechainChangeCallback",null);y(this,"soloedTracks",new Set);y(this,"tracks",[]);y(this,"pendingSelectNew",!1);y(this,"composition",null);y(this,"layerBuilder");this.container=t,this.send=e,this.layerBuilder=new Y_(e),this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',n.addEventListener("click",()=>this.toggle());const o=document.createElement("div");o.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add Track",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),o.appendChild(r),n.appendChild(i),n.appendChild(o),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectCallback=t}onSoloChange(t){this.soloChangeCallback=t}onSidechainChange(t){this.sidechainChangeCallback=t}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){var o,r;this.composition=t,this.layerBuilder.setComposition(t);const e=new Set(this.tracks.map(a=>a.id));if(this.tracks=t.tracks,this.pendingSelectNew){const a=t.tracks.find(c=>!e.has(c.id));a&&(this.pendingSelectNew=!1,this.selectedTrackId=a.id,(o=this.trackSelectCallback)==null||o.call(this,a.id))}const n=new Set(t.tracks.map(a=>a.id));let i=!1;for(const a of this.soloedTracks)n.has(a)||(this.soloedTracks.delete(a),i=!0);i&&((r=this.soloChangeCallback)==null||r.call(this,this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{var f;this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),(f=this.trackSelectCallback)==null||f.call(this,this.selectedTrackId)});const n=document.createElement("div");n.className="track-color",n.style.background=Dr[t.instrument]||"#666",e.appendChild(n);const i=document.createElement("div");i.className="track-info";const o=document.createElement("div");o.className="track-name",o.textContent=t.name;const r=document.createElement("div");r.className="track-meta",r.textContent=t.instrument,i.appendChild(o),i.appendChild(r),e.appendChild(i);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const f of Z_){const _=document.createElement("option");_.value=f,_.textContent=f,f===t.instrument&&(_.selected=!0),l.appendChild(_)}l.addEventListener("click",f=>f.stopPropagation()),l.addEventListener("change",f=>{f.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const h=this.tracks.filter(f=>f.id!==t.id);if(h.length>0){const f=document.createElement("select");f.className="editor-select",f.style.fontSize="10px",f.style.padding="2px 4px",f.style.maxWidth="60px",f.title="Sidechain source (ducks this track)";const _=document.createElement("option");_.value="",_.textContent="SC:Off",f.appendChild(_);for(const v of h){const w=document.createElement("option");w.value=v.id,w.textContent=`SC:${v.name.substring(0,6)}`,t.sidechainSource===v.id&&(w.selected=!0),f.appendChild(w)}f.addEventListener("click",v=>v.stopPropagation()),f.addEventListener("change",v=>{var x;v.stopPropagation();const w=f.value||null;(x=this.sidechainChangeCallback)==null||x.call(this,t.id,w)}),c.appendChild(f)}const u=this.soloedTracks.has(t.id),p=document.createElement("button");p.className="editor-btn small",p.textContent="S",p.style.opacity=u?"1":"0.4",p.style.color=u?"rgba(218,165,32,0.95)":"",p.style.fontWeight=u?"700":"",p.title=u?"Unsolo":"Solo",p.addEventListener("click",f=>{var _;f.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),(_=this.soloChangeCallback)==null||_.call(this,this.soloedTracks),this.render()}),c.appendChild(p);const d=document.createElement("button");d.className="editor-btn small",d.textContent=t.muted?"M✕":"M",d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",f=>{f.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const g=document.createElement("button");g.className="editor-btn small",g.textContent="Clear",g.addEventListener("click",f=>{f.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(g);const b=document.createElement("button");b.className="editor-btn small danger",b.textContent="Del";let m=null;b.addEventListener("click",f=>{var _;f.stopPropagation(),b.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,(_=this.trackSelectCallback)==null||_.call(this,null)),m&&clearTimeout(m)):(b.textContent="Sure?",m=setTimeout(()=>{b.textContent="Del",m=null},3e3))}),c.appendChild(b),e.appendChild(c),this.listEl.appendChild(e)}}async showAddForm(){const t=await this.layerBuilder.show();!t||!this.send({type:"create_track",name:t.name,instrument:t.instrument})||(this.pendingSelectNew=!0,t.notes.length>0&&setTimeout(()=>{const n=this.tracks.find(i=>i.name===t.name);n&&t.notes.length>0&&this.send({type:"add_notes",trackId:n.id,notes:t.notes.map(i=>({pitch:i.pitch,startBeat:i.startBeat,duration:i.duration,velocity:i.velocity}))})},500))}}const oe=24,At=96,kc=At-oe,Q_=10,J_=40,X=36,W=20,Ri=60,Xu=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],tw=100,Cc=new Set([1,3,6,8,10]),Ec={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]},Cs={intro:[100,160,255],verse:[100,200,120],chorus:[255,175,50],bridge:[175,100,255],outro:[100,140,200],drop:[255,70,70],breakdown:[70,90,220],buildup:[255,200,70],solo:[255,100,180]};function ar(s){const t=Xu[s%12],e=Math.floor(s/12)-1;return`${t}${e}`}function Tc(s){const t=s.replace("#","");return[parseInt(t.substring(0,2),16),parseInt(t.substring(2,4),16),parseInt(t.substring(4,6),16)]}const zs=class zs{constructor(t,e){y(this,"container");y(this,"send");y(this,"canvas");y(this,"ctx");y(this,"track",null);y(this,"trackId",null);y(this,"scrollX",0);y(this,"scrollY",0);y(this,"zoomX",1);y(this,"zoomY",1);y(this,"selectedNotes",new Set);y(this,"playheadBeat",1);y(this,"totalBeats",64);y(this,"isPlaying",!1);y(this,"autoFollow",!0);y(this,"lastPlayheadX",0);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"isSettingLoop",!1);y(this,"loopDragStartBeat",0);y(this,"loopChangeCallback",null);y(this,"drag",null);y(this,"hoverNoteIndex",-1);y(this,"mode","draw");y(this,"marqueeRect",null);y(this,"undoStack",[]);y(this,"redoStack",[]);y(this,"preDragSnapshots",[]);y(this,"clipboard",null);y(this,"showVelocityLane",!0);y(this,"velocityDrag",null);y(this,"velocityDrawMode","off");y(this,"velocityCurveStart",null);y(this,"velocityCurveEnd",null);y(this,"velocityCurvePreDrag",[]);y(this,"showGhostNotes",!0);y(this,"composition",null);y(this,"sections",[]);y(this,"showSections",!0);y(this,"snapToScale",!1);y(this,"scalePitchClasses",new Set);y(this,"defaultVelocity",80);y(this,"defaultDuration",1);y(this,"defaultArticulation","normal");y(this,"contextMenuEl",null);y(this,"stepInputMode",!1);y(this,"stepCursor",1);y(this,"stepBaseOctave",4);y(this,"stepInputKeys",new Set);y(this,"stepInputTimer",null);y(this,"modeStepBtn");y(this,"showMinimap",!1);y(this,"minimapCanvas");y(this,"minimapCtx");y(this,"minimapH",50);y(this,"minimapDrag",!1);y(this,"modeMinimapBtn");y(this,"infoEl");y(this,"hintEl");y(this,"toolbarEl");y(this,"modeDrawBtn");y(this,"modeSelectBtn");y(this,"modeSectionsBtn");y(this,"modeGhostBtn");y(this,"modeScaleBtn");y(this,"modeVelBtn");y(this,"tooltipEl");y(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const n=document.createElement("div");n.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),n.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),n.appendChild(this.modeSelectBtn),this.modeStepBtn=document.createElement("button"),this.modeStepBtn.className="editor-btn small",this.modeStepBtn.textContent="⌨",this.modeStepBtn.title="Step input: enter notes via keyboard",this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeStepBtn.addEventListener("click",()=>this.toggleStepInput()),n.appendChild(this.modeStepBtn),this.modeMinimapBtn=document.createElement("button"),this.modeMinimapBtn.className="editor-btn small",this.modeMinimapBtn.textContent="M",this.modeMinimapBtn.title="Toggle mini-map overview",this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;",this.modeMinimapBtn.addEventListener("click",()=>this.toggleMinimap()),n.appendChild(this.modeMinimapBtn),this.toolbarEl.appendChild(n),this.modeSectionsBtn=document.createElement("button"),this.modeSectionsBtn.className="editor-btn small",this.modeSectionsBtn.textContent="§",this.modeSectionsBtn.title="Toggle section overlay",this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSectionsBtn.addEventListener("click",()=>this.toggleSections()),this.toolbarEl.appendChild(this.modeSectionsBtn),this.modeGhostBtn=document.createElement("button"),this.modeGhostBtn.className="editor-btn small",this.modeGhostBtn.textContent="G",this.modeGhostBtn.title="Show/hide ghost notes from other tracks",this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeGhostBtn.addEventListener("click",()=>this.toggleGhostNotes()),this.toolbarEl.appendChild(this.modeGhostBtn),this.modeScaleBtn=document.createElement("button"),this.modeScaleBtn.className="editor-btn small",this.modeScaleBtn.textContent="S",this.modeScaleBtn.title="Snap to scale: constrain notes to scale tones",this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.modeScaleBtn.addEventListener("click",()=>this.toggleSnapToScale()),this.toolbarEl.appendChild(this.modeScaleBtn),this.modeVelBtn=document.createElement("button"),this.modeVelBtn.className="editor-btn small",this.modeVelBtn.textContent="V",this.modeVelBtn.title="Toggle velocity lane",this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeVelBtn.addEventListener("click",()=>this.toggleVelocityLane()),this.toolbarEl.appendChild(this.modeVelBtn);const i=document.createElement("button");i.className="editor-btn small",i.textContent="~",i.title="Velocity curve draw: off → linear → arc → off",i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",i.addEventListener("click",()=>{const f=["off","linear","arc"],_=f.indexOf(this.velocityDrawMode);this.velocityDrawMode=f[(_+1)%f.length],this.velocityDrawMode==="off"?(i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",i.title="Velocity curve draw: off → linear → arc → off"):(i.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15); font-weight: bold;",i.title=`Velocity curve: ${this.velocityDrawMode} (click to cycle)`),i.textContent=this.velocityDrawMode==="arc"?"⌒":"~"}),this.toolbarEl.appendChild(i);const o=document.createElement("select");o.className="editor-select",o.style.fontSize="10px",o.title="Advanced selection tools";const r=[["Select...",""],["Same Pitch","pitch"],["Same Octave","octave"],["Loop Region","loop"],["High Velocity (>80)","vel-high"],["Low Velocity (<50)","vel-low"],["Similar Notes","similar"]];for(const[f,_]of r){const v=document.createElement("option");v.value=_,v.textContent=f,o.appendChild(v)}o.addEventListener("change",()=>{var _,v;const f=o.value;if(f==="pitch"&&this.track&&this.selectedNotes.size>0){const w=this.selectedNotes.values().next().value;w!==void 0&&this.selectByPitch((_=this.track.notes[w])==null?void 0:_.pitch)}else if(f==="octave"&&this.track&&this.selectedNotes.size>0){const w=this.selectedNotes.values().next().value;w!==void 0&&this.selectByOctave(Math.floor(((v=this.track.notes[w])==null?void 0:v.pitch)/12))}else f==="loop"?this.selectInLoopRegion():f==="vel-high"?this.selectByVelocityRange(80,127):f==="vel-low"?this.selectByVelocityRange(1,50):f==="similar"&&this.selectSimilar();o.value=""}),this.toolbarEl.appendChild(o);const a=document.createElement("span");a.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",a.textContent="Art:",this.toolbarEl.appendChild(a);const c=document.createElement("select");c.className="editor-select",c.style.fontSize="10px",c.title="Default articulation for new notes (right-click note to change)";const l=[["Normal","normal"],["Staccato","staccato"],["Legato","legato"],["Accent","accent"],["Tenuto","tenuto"],["Ghost","ghost"]];for(const[f,_]of l){const v=document.createElement("option");v.value=_,v.textContent=f,c.appendChild(v)}c.addEventListener("change",()=>{if(this.defaultArticulation=c.value,this.track&&this.selectedNotes.size>0){const f=[];for(const v of this.selectedNotes)v<this.track.notes.length&&f.push(this.snapshotNote(this.track.notes[v]));for(const v of this.selectedNotes){const w=this.track.notes[v];w&&(w.articulation=this.defaultArticulation==="normal"?void 0:this.defaultArticulation)}const _=[];for(const v of this.selectedNotes)v<this.track.notes.length&&_.push(this.snapshotNote(this.track.notes[v]));this.pushUndo({type:"articulation",before:f,after:_}),this.commitNotes(),this.draw()}}),this.toolbarEl.appendChild(c);const h=document.createElement("span");h.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",h.textContent="Velocity:",this.toolbarEl.appendChild(h);const u=document.createElement("input");u.className="editor-input",u.type="number",u.min="1",u.max="127",u.value=String(this.defaultVelocity),u.style.width="50px",u.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(u.value)||80))}),this.toolbarEl.appendChild(u);const p=document.createElement("span");p.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",p.textContent="Duration:",this.toolbarEl.appendChild(p);const d=document.createElement("select");d.className="editor-select",d.style.fontSize="10px";const g=[["1/16",.0625],["1/8T",1/12],["1/8",.125],["1/4T",1/6],["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]];for(const[f,_]of g){const v=document.createElement("option");v.value=String(_),v.textContent=f+" beat",_===1&&(v.selected=!0),d.appendChild(v)}d.addEventListener("change",()=>{this.defaultDuration=parseFloat(d.value),this.draw()}),this.toolbarEl.appendChild(d),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · Alt+scroll: V-zoom",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.minimapCanvas=document.createElement("canvas"),this.minimapCanvas.style.cssText=`display: none; width: 100%; height: ${this.minimapH}px; flex-shrink: 0; cursor: pointer; border-bottom: 1px solid rgba(196,164,65,0.08);`,this.minimapCanvas.addEventListener("mousedown",f=>this.onMinimapMouseDown(f)),this.minimapCanvas.addEventListener("mousemove",f=>this.onMinimapMouseMove(f)),this.minimapCanvas.addEventListener("mouseup",()=>{this.minimapDrag=!1}),this.minimapCanvas.addEventListener("mouseleave",()=>{this.minimapDrag=!1}),this.container.appendChild(this.minimapCanvas),this.minimapCtx=this.minimapCanvas.getContext("2d"),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const b=document.createElement("div");b.className="piano-roll-container",b.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",b.appendChild(this.canvas),b.appendChild(this.emptyStateEl),this.tooltipEl=document.createElement("div"),this.tooltipEl.style.cssText='position: absolute; pointer-events: none; z-index: 10; display: none; background: rgba(10, 14, 28, 0.9); color: rgba(196, 164, 65, 0.8); padding: 2px 6px; border-radius: 3px; font: 9px "Cormorant Garamond", serif; white-space: nowrap;',b.appendChild(this.tooltipEl),this.container.appendChild(b),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",f=>this.onMouseDown(f)),this.canvas.addEventListener("mousemove",f=>this.onMouseMove(f)),this.canvas.addEventListener("mouseup",f=>this.onMouseUp(f)),this.canvas.addEventListener("wheel",f=>this.onWheel(f),{passive:!1}),this.canvas.addEventListener("dblclick",f=>this.onDoubleClick(f)),this.canvas.addEventListener("mouseleave",()=>{this.tooltipEl.style.display="none"}),this.canvas.addEventListener("contextmenu",f=>this.onContextMenu(f)),document.addEventListener("mouseup",f=>{this.isSettingLoop&&this.onMouseUp(f)}),document.addEventListener("keydown",f=>{if(this.container.offsetParent===null||document.activeElement!==this.canvas&&document.activeElement!==document.body||this.stepInputMode&&this.handleStepInput(f))return;const _=f.metaKey||f.ctrlKey;if((f.key==="Delete"||f.key==="Backspace")&&this.selectedNotes.size>0&&this.track){f.preventDefault(),this.deleteSelectedNotes();return}if(f.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)){this.clearLoop();return}if(_&&f.key==="z"&&!f.shiftKey){f.preventDefault(),this.undo();return}if(_&&f.key==="z"&&f.shiftKey||_&&f.key==="y"){f.preventDefault(),this.redo();return}if(_&&f.key==="a"){f.preventDefault(),this.selectAll();return}if(_&&f.key==="c"){f.preventDefault(),this.copySelectedNotes();return}if(_&&f.key==="v"){f.preventDefault(),this.pasteNotes();return}if(_&&f.key==="d"){f.preventDefault(),this.duplicateSelectedNotes();return}if(_&&f.key==="q"){f.preventDefault(),this.quantizeSelected();return}if(_&&f.key==="b"){f.preventDefault(),this.splitSelectedAtPlayhead();return}if(_&&f.key==="j"){f.preventDefault(),this.joinSelectedNotes();return}if(f.key==="ArrowUp"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?12:1);return}if(f.key==="ArrowDown"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?-12:-1);return}}),new ResizeObserver(()=>{this.resizeCanvas(),this.showMinimap&&this.resizeMinimap()}).observe(b),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · marquee: drag-select · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="default")}setSections(t){this.sections=t,this.modeSectionsBtn.style.display=t.length>0?"":"none",this.draw()}setComposition(t){this.composition=t,this.updateScalePitchClasses(),this.draw()}toggleSections(){this.showSections=!this.showSections,this.showSections?this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleGhostNotes(){this.showGhostNotes=!this.showGhostNotes,this.showGhostNotes?this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleSnapToScale(){this.snapToScale=!this.snapToScale,this.snapToScale?this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleVelocityLane(){this.showVelocityLane=!this.showVelocityLane,this.showVelocityLane?this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;",this.draw()}updateScalePitchClasses(){var i,o;if(this.scalePitchClasses.clear(),!((o=(i=this.composition)==null?void 0:i.metadata)!=null&&o.key))return;const t=this.composition.metadata.key,e=Ec[t.mode]??Ec.major,n=Xu.indexOf(t.root);if(!(n<0))for(const r of e)this.scalePitchClasses.add((n+r)%12)}snapPitch(t){if(!this.snapToScale||this.scalePitchClasses.size===0||this.scalePitchClasses.has((t%12+12)%12))return t;for(let e=1;e<=6;e++){const n=t+e;if(n<=At&&this.scalePitchClasses.has(n%12))return n;const i=t-e;if(i>=oe&&this.scalePitchClasses.has((i%12+12)%12))return i}return t}nextScalePitch(t,e){for(let n=1;n<=12;n++){const i=t+n*e;if(i<oe||i>At)return t;if(this.scalePitchClasses.has((i%12+12)%12))return i}return t}quantizeSelected(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=[];for(const i of this.selectedNotes)i<this.track.notes.length&&t.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const o=this.track.notes[i];o&&(o.startBeat=this.snapBeat(o.startBeat))}const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));t.some((i,o)=>o<e.length&&Math.abs(i.startBeat-e[o].startBeat)>.001)&&this.pushUndo({type:"move",before:t,after:e}),this.commitNotes(),this.draw()}transposeSelected(t){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const e=[];for(const o of this.selectedNotes)o<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[o]));for(const o of this.selectedNotes){const r=this.track.notes[o];r&&(this.snapToScale&&this.scalePitchClasses.size>0&&Math.abs(t)===1?r.pitch=this.nextScalePitch(r.pitch,t>0?1:-1):r.pitch=Math.max(oe,Math.min(At,r.pitch+t)))}const n=[];for(const o of this.selectedNotes)o<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[o]));e.some((o,r)=>r<n.length&&o.pitch!==n[r].pitch)&&this.pushUndo({type:"move",before:e,after:n}),this.commitNotes(),this.draw()}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),this.undoStack=[],this.redoStack=[],t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(n=>n.startBeat+n.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=At-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}getPlayheadBeat(){return this.playheadBeat}getContainer(){return this.container}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallback=t}emitLoopChange(){var t;(t=this.loopChangeCallback)==null||t.call(this,this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=X+this.gridW*.75,n=X+this.gridW*.1;if(t>e||t<n){const i=X+this.gridW*.25;this.scrollX=this.playheadBeat-1-(i-X)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.canvas.width=e.width*n,this.canvas.height=e.height*n,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(n,0,0,n,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get keyHeight(){return Q_*this.zoomY}get beatWidth(){return J_*this.zoomX}get gridW(){return this.canvasW-X}get velocityLaneHeight(){return this.showVelocityLane?Ri:0}get gridBottom(){return this.canvasH-this.velocityLaneHeight}get gridH(){return this.canvasH-W-this.velocityLaneHeight}get visiblePitchRows(){return Math.floor(this.gridH/this.keyHeight)}pitchToY(t){return W+(At-t-this.scrollY)*this.keyHeight}yToPitch(t){return Math.floor(At-(t-W)/this.keyHeight-this.scrollY)}beatToX(t){return X+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-X)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration,n=Math.round((t-1)/e)*e+1;return Math.round(n*1e4)/1e4}fitViewToNotes(t){if(t.length===0)return;let e=127,n=0;for(const h of t)h.pitch<e&&(e=h.pitch),h.pitch>n&&(n=h.pitch);e=Math.max(oe,e-4),n=Math.min(At,n+4);const i=(e+n)/2,o=this.visiblePitchRows||30;this.scrollY=At-i-o/2;const r=Math.min(...t.map(h=>h.startBeat)),a=Math.max(...t.map(h=>h.startBeat+h.duration)),c=(r+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,n=Math.max(0,kc-t+1);this.scrollY=Math.max(e,Math.min(n,this.scrollY));const i=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-i,this.scrollX))}snapshotNote(t){return{pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}}pushUndo(t){this.undoStack.push(t),this.undoStack.length>tw&&this.undoStack.shift(),this.redoStack=[]}findNoteIndex(t){if(!this.track)return-1;const e=.001;return this.track.notes.findIndex(n=>n.pitch===t.pitch&&Math.abs(n.startBeat-t.startBeat)<e&&Math.abs(n.duration-t.duration)<e&&Math.abs(n.velocity-t.velocity)<e&&(n.articulation??"normal")===(t.articulation??"normal"))}applyUndoAction(t,e){if(!this.track)return;const n=r=>{for(const a of r)this.track.notes.push({...a,trackId:this.trackId})},i=r=>{const a=r.map(c=>this.findNoteIndex(c)).filter(c=>c>=0).sort((c,l)=>l-c);for(const c of a)this.track.notes.splice(c,1)},o=(r,a)=>{for(let c=0;c<r.length;c++){const l=this.findNoteIndex(r[c]);if(l>=0){const h=this.track.notes[l];h.pitch=a[c].pitch,h.startBeat=a[c].startBeat,h.duration=a[c].duration,h.velocity=a[c].velocity,h.articulation=a[c].articulation}}};switch(t.type){case"add":case"paste":e?i(t.added):n(t.added);break;case"delete":e?n(t.deleted):i(t.deleted);break;case"move":case"resize":case"velocity":case"articulation":e?o(t.after,t.before):o(t.before,t.after);break;case"compound":e?(i(t.added),n(t.deleted)):(i(t.deleted),n(t.added));break}}undo(){if(this.undoStack.length===0||!this.track)return;const t=this.undoStack.pop();this.applyUndoAction(t,!0),this.redoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}redo(){if(this.redoStack.length===0||!this.track)return;const t=this.redoStack.pop();this.applyUndoAction(t,!1),this.undoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}selectAll(){if(this.track){this.selectedNotes.clear();for(let t=0;t<this.track.notes.length;t++)this.selectedNotes.add(t);this.draw()}}selectByPredicate(t){if(this.track){this.selectedNotes.clear();for(let e=0;e<this.track.notes.length;e++)t(this.track.notes[e],e)&&this.selectedNotes.add(e);this.draw()}}selectByPitch(t){this.selectByPredicate(e=>e.pitch===t)}selectByOctave(t){this.selectByPredicate(e=>Math.floor(e.pitch/12)===t)}selectByVelocityRange(t,e){this.selectByPredicate(n=>n.velocity>=t&&n.velocity<=e)}selectByBeatRange(t,e){this.selectByPredicate(n=>n.startBeat+n.duration>t&&n.startBeat<e)}selectInLoopRegion(){this.loopStartBeat!==null&&this.loopEndBeat!==null&&this.selectByBeatRange(this.loopStartBeat,this.loopEndBeat)}selectSimilar(){if(!this.track||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).map(o=>this.track.notes[o]).filter(Boolean);if(t.length===0)return;const e=new Set(t.map(o=>o.pitch)),n=t.map(o=>o.duration),i=n.reduce((o,r)=>o+r,0)/n.length;this.selectByPredicate(o=>e.has(o.pitch)&&Math.abs(o.duration-i)<=i*.25)}toggleStepInput(){this.stepInputMode=!this.stepInputMode,this.stepInputMode?(this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(100,200,200,0.9); background: rgba(100,200,200,0.15);",this.stepCursor=this.playheadBeat,this.stepInputKeys.clear()):this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.draw()}handleStepInput(t){return!this.stepInputMode||!this.track||!this.trackId||t.metaKey||t.ctrlKey?!1:t.key==="z"||t.key==="Z"?(t.preventDefault(),this.stepBaseOctave=Math.max(1,this.stepBaseOctave-1),!0):t.key==="x"||t.key==="X"?(t.preventDefault(),this.stepBaseOctave=Math.min(7,this.stepBaseOctave+1),!0):t.key===" "?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Backspace"?(t.preventDefault(),this.undo(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowLeft"?(t.preventDefault(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowRight"?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Escape"?(t.preventDefault(),this.toggleStepInput(),!0):zs.STEP_KEY_MAP[t.key.toLowerCase()]!==void 0?(t.preventDefault(),this.stepInputKeys.add(t.key.toLowerCase()),this.stepInputTimer&&clearTimeout(this.stepInputTimer),this.stepInputTimer=setTimeout(()=>this.commitStepChord(),80),!0):!1}commitStepChord(){if(!this.track||!this.trackId||this.stepInputKeys.size===0)return;this.stepInputTimer=null;const t=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,e=[];for(const n of this.stepInputKeys){const i=zs.STEP_KEY_MAP[n];if(i===void 0)continue;const o=this.stepBaseOctave*12+12+i;if(o<oe||o>At)continue;const a={pitch:this.snapPitch(o),startBeat:this.stepCursor,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:t,trackId:this.trackId};this.track.notes.push(a),e.push(this.snapshotNote(a))}e.length>0&&(this.pushUndo({type:"add",added:e}),this.stepCursor+=this.defaultDuration,this.commitNotes()),this.stepInputKeys.clear(),this.draw()}toggleMinimap(){this.showMinimap=!this.showMinimap,this.minimapCanvas.style.display=this.showMinimap?"block":"none",this.showMinimap?(this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.resizeMinimap()):this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;"}resizeMinimap(){const t=this.minimapCanvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.minimapCanvas.width=e.width*n,this.minimapCanvas.height=this.minimapH*n,this.minimapCanvas.style.width=e.width+"px",this.minimapCanvas.style.height=this.minimapH+"px",this.minimapCtx.setTransform(n,0,0,n,0,0),this.drawMinimap()}drawMinimap(){if(!this.showMinimap)return;const t=this.minimapCtx,e=this.minimapCanvas.width/(window.devicePixelRatio||1),n=this.minimapH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,e,n);const i=this.totalBeats,o=e/i,r=n/kc;if(this.showSections&&this.sections.length>0)for(const u of this.sections){const[p,d,g]=Cs[u.type]??[150,150,150],b=(u.startBeat-1)*o,m=(u.endBeat-1)*o;t.fillStyle=`rgba(${p},${d},${g},0.12)`,t.fillRect(b,0,m-b,n)}if(this.showGhostNotes&&this.composition)for(const u of this.composition.tracks){if(u.id===this.trackId||u.muted)continue;const p=Dr[u.instrument]||"#666666",[d,g,b]=Tc(p);t.fillStyle=`rgba(${d},${g},${b},0.2)`;for(const m of u.notes){const f=(m.startBeat-1)*o,_=(At-m.pitch)*r,v=Math.max(1,m.duration*o);t.fillRect(f,_,v,Math.max(1,r))}}if(this.track)for(let u=0;u<this.track.notes.length;u++){const p=this.track.notes[u],d=(p.startBeat-1)*o,g=(At-p.pitch)*r,b=Math.max(1,p.duration*o),m=this.selectedNotes.has(u);t.fillStyle=m?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.7)",t.fillRect(d,g,b,Math.max(1,r))}const a=this.scrollX*o,l=this.gridW/this.beatWidth*o;t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.strokeRect(a,0,l,n),t.fillStyle="rgba(196, 164, 65, 0.04)",t.fillRect(a,0,l,n);const h=(this.playheadBeat-1)*o;t.strokeStyle="rgba(196, 164, 65, 0.7)",t.lineWidth=1,t.beginPath(),t.moveTo(h,0),t.lineTo(h,n),t.stroke()}onMinimapMouseDown(t){this.minimapDrag=!0,this.minimapJumpTo(t)}onMinimapMouseMove(t){this.minimapDrag&&this.minimapJumpTo(t)}minimapJumpTo(t){const e=this.minimapCanvas.getBoundingClientRect(),n=t.clientX-e.left,i=e.width,o=this.gridW/this.beatWidth,r=n/i*this.totalBeats;this.scrollX=r-o/2,this.clampScroll(),this.draw()}drawStepCursor(){if(!this.stepInputMode)return;const t=this.ctx,e=this.beatToX(this.stepCursor),n=this.beatToX(this.stepCursor+this.defaultDuration);n<X||e>this.canvasW||(t.fillStyle="rgba(100, 200, 200, 0.08)",t.fillRect(e,W,n-e,this.gridBottom-W),t.strokeStyle="rgba(100, 200, 200, 0.5)",t.lineWidth=1.5,t.beginPath(),t.moveTo(e,W),t.lineTo(e,this.gridBottom),t.stroke(),t.fillStyle="rgba(100, 200, 200, 0.6)",t.font='9px "Cormorant Garamond", serif',t.fillText(`Oct ${this.stepBaseOctave}`,e+3,W+12))}copySelectedNotes(){if(!this.track||this.selectedNotes.size===0)return;const t=[];let e=1/0;for(const n of this.selectedNotes){const i=this.track.notes[n];i&&(t.push(this.snapshotNote(i)),i.startBeat<e&&(e=i.startBeat))}this.clipboard={notes:t,baseStartBeat:e}}pasteNotes(){if(!this.clipboard||!this.track||!this.trackId)return;const t=this.playheadBeat-this.clipboard.baseStartBeat,e=[];for(const i of this.clipboard.notes){const o={...i,startBeat:Math.round((i.startBeat+t)*1e4)/1e4};e.push(o),this.track.notes.push({...o,trackId:this.trackId})}this.pushUndo({type:"paste",added:e}),this.selectedNotes.clear();const n=this.track.notes.length;for(let i=n-e.length;i<n;i++)this.selectedNotes.add(i);this.commitNotes(),this.draw()}duplicateSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;let t=1/0,e=-1/0;const n=[];for(const a of this.selectedNotes){const c=this.track.notes[a];if(c){n.push(this.snapshotNote(c)),c.startBeat<t&&(t=c.startBeat);const l=c.startBeat+c.duration;l>e&&(e=l)}}const i=e-t,o=[];for(const a of n){const c={...a,startBeat:Math.round((a.startBeat+i)*1e4)/1e4};o.push(c),this.track.notes.push({...c,trackId:this.trackId})}this.pushUndo({type:"paste",added:o}),this.selectedNotes.clear();const r=this.track.notes.length;for(let a=r-o.length;a<r;a++)this.selectedNotes.add(a);this.commitNotes(),this.draw()}draw(){const t=this.ctx,e=this.canvasW,n=this.canvasH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,n),this.drawSectionBands(),this.drawRuler(),this.drawRulerSectionStrips(),this.drawGrid(),this.drawSectionBoundaries(),this.drawLoopOverlay(),this.track&&(this.drawGhostNotes(),this.drawNotes()),this.drawMarquee(),this.drawStepCursor(),this.drawVelocityLane(),this.drawSectionLabels(),this.drawPlayhead(),this.drawPianoKeys(),this.drawMinimap()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(X,0,e-X,W);const n=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let o=n;o<=Math.min(i,this.totalBeats);o++){const r=this.beatToX(o);if(r<X||r>e)continue;const a=(o-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(r,a?W*.3:W*.6),t.lineTo(r,W),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(o),r+3,11))}if(this.defaultDuration<1){const o=Math.round(1/this.defaultDuration);if(this.beatWidth/o>=6){const a=o===3||o===6||o===12;for(let c=n;c<=Math.min(i,this.totalBeats);c++)for(let l=1;l<o;l++){const h=this.beatToX(c+l/o);h<X||h>e||(t.strokeStyle=a?"rgba(160, 120, 200, 0.15)":"rgba(196, 164, 65, 0.08)",t.lineWidth=.5,t.beginPath(),t.moveTo(h,W*.75),t.lineTo(h,W),t.stroke())}}}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,W),t.lineTo(e,W),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(X,this.beatToX(this.loopStartBeat)),n=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(n<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,W,n-e,this.gridBottom-W),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,n-e,W),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const i of[e,n])i>X&&i<this.canvasW&&(t.beginPath(),t.moveTo(i,0),t.lineTo(i,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const i of[e,n])i>X&&i<this.canvasW&&(t.beginPath(),t.moveTo(i-3,W),t.lineTo(i+3,W),t.lineTo(i,W-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,n=this.gridBottom;for(let r=oe;r<=At;r++){const a=this.pitchToY(r);if(a<W||a>n)continue;const c=Cc.has(r%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(X,a,e-X,this.keyHeight),this.snapToScale&&this.scalePitchClasses.size>0&&!this.scalePitchClasses.has((r%12+12)%12)&&(t.fillStyle="rgba(5, 8, 16, 0.3)",t.fillRect(X,a,e-X,this.keyHeight)),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,a),t.lineTo(e,a),t.stroke(),r%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,a+this.keyHeight),t.lineTo(e,a+this.keyHeight),t.stroke())}const i=Math.max(1,Math.floor(this.scrollX)),o=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let r=i;r<=Math.min(o,this.totalBeats);r++){const a=this.beatToX(r);if(a<X||a>e)continue;const c=(r-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,W),t.lineTo(a,n),t.stroke()}if(this.defaultDuration<1){const r=Math.round(1/this.defaultDuration);if(this.beatWidth/r>=6){const c=r===3||r===6||r===12;for(let l=i;l<=Math.min(o,this.totalBeats);l++)for(let h=1;h<r;h++){const u=this.beatToX(l+h/r);u<X||u>e||(t.strokeStyle=c?"rgba(160, 120, 200, 0.08)":"rgba(196, 164, 65, 0.03)",t.lineWidth=.5,t.beginPath(),t.moveTo(u,W),t.lineTo(u,n),t.stroke())}}}}drawPianoKeys(){const t=this.ctx,e=this.gridBottom;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,W,X,e-W),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,X,W),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,W),t.lineTo(X,e),t.stroke();for(let n=oe;n<=At;n++){const i=this.pitchToY(n);if(i<-this.keyHeight||i>e)continue;Cc.has(n%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,i,X*.65,this.keyHeight)),n%12===0&&this.keyHeight>=8&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font=`${Math.min(9,this.keyHeight-1)}px "Cormorant Garamond", serif`,t.fillText(ar(n),2,i+this.keyHeight-1)),this.snapToScale&&this.scalePitchClasses.size>0&&this.scalePitchClasses.has((n%12+12)%12)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.beginPath(),t.arc(X-5,i+this.keyHeight/2,1.5,0,Math.PI*2),t.fill())}}drawGhostNotes(){if(!this.showGhostNotes||!this.composition||!this.trackId)return;const t=this.ctx,e=this.gridBottom;for(const n of this.composition.tracks){if(n.id===this.trackId||n.muted)continue;const i=Dr[n.instrument]||"#666666",[o,r,a]=Tc(i);for(const c of n.notes){const l=this.beatToX(c.startBeat),h=this.pitchToY(c.pitch),u=c.duration*this.beatWidth;if(l+u<X||l>this.canvasW||h+this.keyHeight<W||h>e)continue;t.fillStyle=`rgba(${o},${r},${a},0.15)`,this.roundRect(t,l,h+1,u-1,this.keyHeight-2,2),t.fill()}}}drawNotes(){if(!this.track)return;const t=this.ctx,e=this.gridBottom;for(let n=0;n<this.track.notes.length;n++){const i=this.track.notes[n],o=this.beatToX(i.startBeat),r=this.pitchToY(i.pitch),a=i.duration*this.beatWidth;if(o+a<X||o>this.canvasW||r+this.keyHeight<0||r>e)continue;const c=this.selectedNotes.has(n),l=n===this.hoverNoteIndex,h=.3+i.velocity/127*.5;t.fillStyle=c?`rgba(196, 164, 65, ${h+.2})`:`rgba(65, 130, 225, ${h})`;const u=2;this.roundRect(t,o,r+1,a-1,this.keyHeight-2,u),t.fill(),t.strokeStyle=c?"rgba(196, 164, 65, 0.8)":l?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=c?1.5:.5,this.roundRect(t,o,r+1,a-1,this.keyHeight-2,u),t.stroke(),(l||c)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(o+a-4,r+2,3,this.keyHeight-4));const p=i.articulation;if(p&&p!=="normal"){const d={staccato:"rgba(255,165,0,0.8)",legato:"rgba(80,200,80,0.8)",accent:"rgba(255,70,70,0.8)",tenuto:"rgba(80,140,255,0.8)",ghost:"rgba(150,150,150,0.6)"},g={staccato:"S",legato:"L",accent:"A",tenuto:"T",ghost:"G"};t.fillStyle=d[p]||"rgba(150,150,150,0.6)",t.fillRect(o,r+1,2,this.keyHeight-2),a>12&&this.keyHeight>=8&&(t.font=`${Math.min(8,this.keyHeight-3)}px "Cormorant Garamond", serif`,t.fillText(g[p]||"",o+4,r+this.keyHeight-2))}}}drawMarquee(){if(!this.marqueeRect)return;const t=this.ctx,{x1:e,y1:n,x2:i,y2:o}=this.marqueeRect,r=Math.min(e,i),a=Math.min(n,o),c=Math.abs(i-e),l=Math.abs(o-n);t.fillStyle="rgba(196, 164, 65, 0.08)",t.fillRect(r,a,c,l),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.setLineDash([4,3]),t.strokeRect(r,a,c,l),t.setLineDash([])}drawVelocityLane(){if(!this.showVelocityLane||!this.track)return;const t=this.ctx,e=this.canvasW,n=this.gridBottom,i=Ri,o=n;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,o,e,i),t.strokeStyle="rgba(196, 164, 65, 0.2)",t.lineWidth=1,t.beginPath(),t.moveTo(0,o),t.lineTo(e,o),t.stroke(),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,o,X,i),t.fillStyle="rgba(196, 164, 65, 0.3)",t.font='8px "Cormorant Garamond", serif',t.fillText("VEL",4,o+i/2+3),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,o),t.lineTo(X,o+i),t.stroke();for(const a of[.25,.5,.75]){const c=o+i*(1-a);t.strokeStyle=a===.5?"rgba(196, 164, 65, 0.12)":"rgba(196, 164, 65, 0.05)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,c),t.lineTo(e,c),t.stroke()}const r=i-4;for(let a=0;a<this.track.notes.length;a++){const c=this.track.notes[a],l=this.beatToX(c.startBeat);if(l<X-2||l>e+2)continue;const h=c.velocity/127*r,u=Math.max(3,Math.min(8,c.duration*this.beatWidth*.6)),p=l+1,d=o+i-2-h,g=this.selectedNotes.has(a);t.fillStyle=g?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.6)",t.fillRect(p,d,u,h),t.fillStyle=g?"rgba(196, 164, 65, 1)":"rgba(100, 160, 255, 0.8)",t.fillRect(p-1,d-1,u+2,2)}if(this.velocityCurveStart&&this.velocityCurveEnd){const a=this.velocityCurveStart,c=this.velocityCurveEnd,l=this.beatToX(a.beat),h=this.beatToX(c.beat),u=p=>o+i-2-p/127*r;if(t.strokeStyle="rgba(196, 164, 65, 0.6)",t.lineWidth=2,t.beginPath(),this.velocityDrawMode==="arc"){const d=a.velocity,g=c.velocity,b=Math.max(d,g)+Math.abs(g-d)*.3;for(let m=0;m<=40;m++){const f=m/40,_=l+(h-l)*f,v=d*(1-f)*(1-f)+2*b*f*(1-f)+g*f*f,w=u(Math.max(1,Math.min(127,v)));m===0?t.moveTo(_,w):t.lineTo(_,w)}}else t.moveTo(l,u(a.velocity)),t.lineTo(h,u(c.velocity));t.stroke()}}drawSectionBands(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom;for(const n of this.sections){const[i,o,r]=Cs[n.type]??[150,150,150],a=Math.max(X,this.beatToX(n.startBeat)),c=Math.min(this.canvasW,this.beatToX(n.endBeat));if(c<=a)continue;t.fillStyle=`rgba(${i},${o},${r},0.045)`,t.fillRect(a,W,c-a,e-W);const l=t.createLinearGradient(0,W,0,W+20);l.addColorStop(0,`rgba(${i},${o},${r},0.06)`),l.addColorStop(1,`rgba(${i},${o},${r},0)`),t.fillStyle=l,t.fillRect(a,W,c-a,20)}}drawRulerSectionStrips(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;for(const e of this.sections){const[n,i,o]=Cs[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),a=Math.min(this.canvasW,this.beatToX(e.endBeat));a<=r||(t.fillStyle=`rgba(${n},${i},${o},0.35)`,t.fillRect(r,W-2,a-r,2))}}drawSectionBoundaries(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom,n=new Map;for(const i of this.sections){const[o,r,a]=Cs[i.type]??[150,150,150];n.has(i.startBeat)||n.set(i.startBeat,[o,r,a]),n.has(i.endBeat)||n.set(i.endBeat,[o,r,a])}for(const[i,[o,r,a]]of n){const c=this.beatToX(i);c<=X||c>=this.canvasW||(t.strokeStyle=`rgba(${o},${r},${a},0.3)`,t.lineWidth=1,t.beginPath(),t.moveTo(c,W),t.lineTo(c,e),t.stroke(),t.fillStyle=`rgba(${o},${r},${a},0.4)`,t.beginPath(),t.moveTo(c-3,W),t.lineTo(c+3,W),t.lineTo(c,W-5),t.closePath(),t.fill())}}drawSectionLabels(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;t.font='8px "Cormorant Garamond", serif';for(const e of this.sections){const[n,i,o]=Cs[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),c=Math.min(this.canvasW,this.beatToX(e.endBeat))-r;if(c<24)continue;const l=(e.name||e.type).toUpperCase(),h=t.measureText(l).width,u=Math.min(h+10,c-4),p=14,d=r+3,g=W+3;t.fillStyle="rgba(5,8,16,0.7)",this.roundRect(t,d,g,u,p,3),t.fill(),t.strokeStyle=`rgba(${n},${i},${o},0.4)`,t.lineWidth=.5,this.roundRect(t,d,g,u,p,3),t.stroke(),t.save(),t.beginPath(),t.rect(d+1,g,u-2,p),t.clip(),t.fillStyle=`rgba(${n},${i},${o},0.8)`,t.fillText(l,d+5,g+10),t.restore()}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<X||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const n=e.createLinearGradient(t-12,0,t,0);n.addColorStop(0,"rgba(196, 164, 65, 0)"),n.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=n,e.fillRect(t-12,W,12,this.gridBottom-W)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,W),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,W),e.stroke()}roundRect(t,e,n,i,o,r){t.beginPath(),t.moveTo(e+r,n),t.lineTo(e+i-r,n),t.quadraticCurveTo(e+i,n,e+i,n+r),t.lineTo(e+i,n+o-r),t.quadraticCurveTo(e+i,n+o,e+i-r,n+o),t.lineTo(e+r,n+o),t.quadraticCurveTo(e,n+o,e,n+o-r),t.lineTo(e,n+r),t.quadraticCurveTo(e,n,e+r,n),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let n=this.track.notes.length-1;n>=0;n--){const i=this.track.notes[n],o=this.beatToX(i.startBeat),r=this.pitchToY(i.pitch),a=i.duration*this.beatWidth;if(t>=o&&t<=o+a&&e>=r&&e<=r+this.keyHeight)return t>=o+a-6?{index:n,edge:"end"}:{index:n,edge:"body"}}return null}hitTestVelocityBar(t,e){if(!this.track||!this.showVelocityLane)return-1;const n=this.gridBottom,i=Ri;if(e<n||e>n+i)return-1;const o=i-4;for(let r=this.track.notes.length-1;r>=0;r--){const a=this.track.notes[r],c=this.beatToX(a.startBeat),l=Math.max(3,Math.min(8,a.duration*this.beatWidth*.6)),h=c+1,u=a.velocity/127*o,p=n+i-2-u;if(t>=h-2&&t<=h+l+2&&e>=p-4&&e<=p+6)return r}return-1}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if(n<X)return;if(i<W){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(n),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}if(i>=this.gridBottom&&this.showVelocityLane){if(this.velocityDrawMode!=="off"){const a=this.xToBeat(n),c=this.yToVelocity(i);this.velocityCurveStart={beat:a,velocity:c},this.velocityCurveEnd={beat:a,velocity:c},this.velocityCurvePreDrag=this.track.notes.map(l=>this.snapshotNote(l)),this.draw();return}const r=this.hitTestVelocityBar(n,i);if(r>=0){const a=new Map;if(a.set(r,this.track.notes[r].velocity),this.selectedNotes.has(r))for(const c of this.selectedNotes)c<this.track.notes.length&&a.set(c,this.track.notes[c].velocity);else this.selectedNotes.clear(),this.selectedNotes.add(r);this.preDragSnapshots=[];for(const c of a.keys())this.preDragSnapshots.push(this.snapshotNote(this.track.notes[c]));this.velocityDrag={noteIndex:r,startY:i,origVelocity:this.track.notes[r].velocity,origVelocities:a},this.draw()}return}const o=this.hitTestNote(n,i);if(o){const r=this.track.notes[o.index];t.shiftKey?this.selectedNotes.has(o.index)?this.selectedNotes.delete(o.index):this.selectedNotes.add(o.index):this.selectedNotes.has(o.index)||(this.selectedNotes.clear(),this.selectedNotes.add(o.index)),this.preDragSnapshots=[];for(const a of this.selectedNotes)a<this.track.notes.length&&this.preDragSnapshots.push(this.snapshotNote(this.track.notes[a]));o.edge==="end"?this.drag={type:"resize-end",noteIndex:o.index,startX:n,startY:i,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration}:this.drag={type:"move",noteIndex:o.index,startX:n,startY:i,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration},this.draw()}else if(this.mode==="select")t.shiftKey||this.selectedNotes.clear(),this.marqueeRect={x1:n,y1:i,x2:n,y2:i},this.drag={type:"select-box",noteIndex:-1,startX:n,startY:i,origBeat:0,origPitch:0,origDuration:0},this.draw();else{if(t.shiftKey||this.selectedNotes.clear(),this.trackId){const r=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(i));if(a>=oe&&a<=At&&r>=1){const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}this.draw()}}onMouseMove(t){if(!this.track){this.tooltipEl.style.display="none";return}const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if((this.isSettingLoop||this.velocityDrag||this.drag||this.velocityCurveStart)&&(this.tooltipEl.style.display="none"),this.isSettingLoop){const o=this.xToBeat(n);o<this.loopDragStartBeat?(this.loopStartBeat=o,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=o),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd!==null){const o=this.xToBeat(n),r=this.yToVelocity(i);this.velocityCurveEnd={beat:o,velocity:r},this.draw();return}if(this.velocityDrag&&this.track){const o=this.velocityDrag.startY-i,r=Math.round(o*1.5);for(const[a,c]of this.velocityDrag.origVelocities)a<this.track.notes.length&&(this.track.notes[a].velocity=Math.max(1,Math.min(127,c+r)));this.draw();return}if(this.drag){if(this.drag.type==="select-box"){this.marqueeRect&&(this.marqueeRect.x2=n,this.marqueeRect.y2=i),this.draw();return}const o=n-this.drag.startX,r=i-this.drag.startY;if(this.drag.type==="move"){const a=o/this.beatWidth,c=-Math.round(r/this.keyHeight),l=this.snapBeat(this.drag.origBeat+a),h=Math.max(1,l)-this.drag.origBeat;let u=0;for(const p of this.selectedNotes){const d=this.track.notes[p];d&&u<this.preDragSnapshots.length&&(d.startBeat=Math.max(1,this.preDragSnapshots[u].startBeat+h),d.pitch=this.snapPitch(Math.max(oe,Math.min(At,this.preDragSnapshots[u].pitch+c)))),u++}}else if(this.drag.type==="resize-end"){const a=o/this.beatWidth,l=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1)-this.drag.origDuration;let h=0;for(const u of this.selectedNotes){const p=this.track.notes[u];p&&h<this.preDragSnapshots.length&&(p.duration=Math.max(.25,this.preDragSnapshots[h].duration+l)),h++}}this.draw()}else{if(i<W&&n>=X){this.canvas.style.cursor="col-resize",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}if(i>=this.gridBottom&&this.showVelocityLane){const a=this.hitTestVelocityBar(n,i);this.canvas.style.cursor=a>=0?"ns-resize":"default",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const o=this.hitTestNote(n,i),r=o?o.index:-1;if(r!==this.hoverNoteIndex&&(this.hoverNoteIndex=r,(o==null?void 0:o.edge)==="end"?this.canvas.style.cursor="ew-resize":o?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw()),o&&this.track){const a=this.track.notes[o.index];this.tooltipEl.textContent=`${ar(a.pitch)}  beat ${parseFloat(a.startBeat.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(i-20,0)}px`}else if(i>W&&i<this.gridBottom&&n>=X){const a=this.yToPitch(i),c=this.snapBeat(this.xToBeat(n));a>=oe&&a<=At?(this.tooltipEl.textContent=`${ar(a)}  beat ${parseFloat(c.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(i-20,0)}px`):this.tooltipEl.style.display="none"}else this.tooltipEl.style.display="none"}}onMouseUp(t){var e;if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd&&this.track&&this.trackId){const n=Math.min(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),i=Math.max(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),o=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveStart.velocity:this.velocityCurveEnd.velocity,r=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveEnd.velocity:this.velocityCurveStart.velocity,a=this.velocityCurvePreDrag;for(const h of this.track.notes)if(h.startBeat>=n&&h.startBeat<=i&&i>n){const u=(h.startBeat-n)/(i-n);let p;if(this.velocityDrawMode==="arc"){const d=Math.max(o,r)+Math.abs(r-o)*.3;p=o*(1-u)*(1-u)+2*d*u*(1-u)+r*u*u}else p=o+(r-o)*u;h.velocity=Math.max(1,Math.min(127,Math.round(p)))}const c=this.track.notes.map(h=>this.snapshotNote(h));a.some((h,u)=>u<c.length&&h.velocity!==c[u].velocity)&&this.pushUndo({type:"velocity",before:a,after:c}),this.velocityCurveStart=null,this.velocityCurveEnd=null,this.velocityCurvePreDrag=[],this.commitNotes(),this.draw();return}if(this.velocityDrag&&this.track&&this.trackId){const n=[];for(const i of this.velocityDrag.origVelocities.keys())i<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[i]));this.preDragSnapshots.length>0&&n.length>0&&this.preDragSnapshots.some((o,r)=>r<n.length&&o.velocity!==n[r].velocity)&&this.pushUndo({type:"velocity",before:this.preDragSnapshots,after:n}),this.velocityDrag=null,this.preDragSnapshots=[],this.commitNotes(),this.draw();return}if(((e=this.drag)==null?void 0:e.type)==="select-box"&&this.marqueeRect&&this.track){const{x1:n,y1:i,x2:o,y2:r}=this.marqueeRect,a=Math.min(n,o),c=Math.min(i,r),l=Math.abs(o-n),h=Math.abs(r-i);if(l>3||h>3)for(let u=0;u<this.track.notes.length;u++){const p=this.track.notes[u],d=this.beatToX(p.startBeat),g=this.pitchToY(p.pitch),b=p.duration*this.beatWidth,m=this.keyHeight;d+b>a&&d<a+l&&g+m>c&&g<c+h&&this.selectedNotes.add(u)}this.marqueeRect=null,this.drag=null,this.draw();return}if(this.drag&&this.track&&this.trackId){if(this.preDragSnapshots.length>0&&(this.drag.type==="move"||this.drag.type==="resize-end")){const n=[];for(const r of this.selectedNotes)r<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[r]));const i=this.drag.type==="move"?"move":"resize";this.preDragSnapshots.some((r,a)=>{if(a>=n.length)return!1;const c=n[a];return r.pitch!==c.pitch||Math.abs(r.startBeat-c.startBeat)>.001||Math.abs(r.duration-c.duration)>.001})&&this.pushUndo({type:i,before:this.preDragSnapshots,after:n})}this.preDragSnapshots=[],this.commitNotes(),this.drag=null}}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top;if(n<X)return;if(i<W){this.clearLoop();return}if(i>=this.gridBottom&&this.showVelocityLane)return;const o=this.hitTestNote(n,i);if(o)this.selectedNotes.clear(),this.selectedNotes.add(o.index),this.deleteSelectedNotes();else if(this.mode==="select"){const r=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(i));if(a<oe||a>At||r<1)return;const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.altKey){const e=t.deltaY>0?.9:1.1;this.zoomY=Math.max(.5,Math.min(3,this.zoomY*e))}else if(t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/this.keyHeight,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((n,i)=>i-n),e=[];for(const n of t)n>=0&&n<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[n]));for(const n of t)n>=0&&n<this.track.notes.length&&this.track.notes.splice(n,1);this.pushUndo({type:"delete",deleted:e}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}onContextMenu(t){if(t.preventDefault(),!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top,o=this.hitTestNote(n,i);if(!o){this.closeContextMenu();return}this.selectedNotes.has(o.index)||(this.selectedNotes.clear(),this.selectedNotes.add(o.index),this.draw()),this.closeContextMenu();const r=document.createElement("div");r.style.cssText=`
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
      `,d.innerHTML=`<span>${h}</span>${p?`<span style="color: rgba(196,164,65,0.35); font-size: 10px; margin-left: 16px;">${p}</span>`:""}`,d.addEventListener("mouseenter",()=>{d.style.background="rgba(196, 164, 65, 0.08)"}),d.addEventListener("mouseleave",()=>{d.style.background="transparent"}),d.addEventListener("click",()=>{this.setArticulationOnSelected(u),this.closeContextMenu()}),r.appendChild(d)}document.body.appendChild(r),this.contextMenuEl=r;const c=h=>{r.contains(h.target)||(this.closeContextMenu(),document.removeEventListener("mousedown",c))},l=h=>{h.key==="Escape"&&(this.closeContextMenu(),document.removeEventListener("keydown",l))};setTimeout(()=>{document.addEventListener("mousedown",c),document.addEventListener("keydown",l)},0)}closeContextMenu(){this.contextMenuEl&&(this.contextMenuEl.remove(),this.contextMenuEl=null)}yToVelocity(t){const e=this.gridBottom,n=Ri,i=1-(t-e-2)/(n-4);return Math.max(1,Math.min(127,Math.round(i*127)))}splitSelectedAtPlayhead(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=this.playheadBeat,e=[],n=[],i=.0625,o=Array.from(this.selectedNotes).sort((r,a)=>a-r);for(const r of o){const a=this.track.notes[r];if(!a)continue;const c=a.startBeat+a.duration;if(t<=a.startBeat+i||t>=c-i)continue;e.push(this.snapshotNote(a));const l=t-a.startBeat,h=c-t,u={pitch:a.pitch,startBeat:a.startBeat,duration:l,velocity:a.velocity,articulation:a.articulation},p={pitch:a.pitch,startBeat:t,duration:h,velocity:a.velocity,articulation:a.articulation};n.push(u,p),this.track.notes.splice(r,1),this.track.notes.push({...u,trackId:this.trackId},{...p,trackId:this.trackId})}e.length>0&&(this.pushUndo({type:"compound",deleted:e,added:n}),this.selectedNotes.clear(),this.commitNotes(),this.draw())}joinSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size<2)return;const t=.01,e=new Map;for(const o of this.selectedNotes){const r=this.track.notes[o];if(!r)continue;let a=e.get(r.pitch);a||(a=[],e.set(r.pitch,a)),a.push(o)}const n=[],i=[];for(const[,o]of e){if(o.length<2)continue;o.sort((a,c)=>this.track.notes[a].startBeat-this.track.notes[c].startBeat);const r=[[o[0]]];for(let a=1;a<o.length;a++){const c=this.track.notes[o[a-1]],l=this.track.notes[o[a]];Math.abs(c.startBeat+c.duration-l.startBeat)<=t?r[r.length-1].push(o[a]):r.push([o[a]])}for(const a of r){if(a.length<2)continue;for(const u of a)n.push(this.snapshotNote(this.track.notes[u]));const c=this.track.notes[a[0]],l=this.track.notes[a[a.length-1]],h={pitch:c.pitch,startBeat:c.startBeat,duration:l.startBeat+l.duration-c.startBeat,velocity:c.velocity,articulation:c.articulation};i.push(h)}}if(n.length>0){const o=n.map(r=>this.findNoteIndex(r)).filter(r=>r>=0).sort((r,a)=>a-r);for(const r of o)this.track.notes.splice(r,1);for(const r of i)this.track.notes.push({...r,trackId:this.trackId});this.pushUndo({type:"compound",deleted:n,added:i}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}}setArticulationOnSelected(t){if(!this.track||this.selectedNotes.size===0)return;const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const o=this.track.notes[i];o&&(o.articulation=t==="normal"?void 0:t)}const n=[];for(const i of this.selectedNotes)i<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[i]));this.pushUndo({type:"articulation",before:e,after:n}),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}};y(zs,"STEP_KEY_MAP",{a:0,s:2,d:4,f:5,g:7,h:9,j:11,k:12,w:1,e:3,t:6,y:8,u:10});let Fr=zs;const ew=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion","constellation","eq-landscape"],nw=["crossfade","hard-cut","zoom-punch","pull-back","flash-white","flash-black","bloom-burst","ripple"],sw=["cosmic","warm-jazz","neon-electric","earth-ambient","ocean-deep","fire-forge","aurora","midnight","sunrise","crystal","hip-hop-gold","world-spice","punk-raw","gospel-light","vapor-wave","forest-night"],Sc={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class iw{constructor(t,e){y(this,"container");y(this,"send");y(this,"sections",[]);y(this,"totalBeats",64);y(this,"timelineEl");y(this,"listEl");y(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',n.addEventListener("click",()=>this.toggle());const o=document.createElement("div");o.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),o.appendChild(r),n.appendChild(i),n.appendChild(o),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const n=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${n}%`,e.style.background=Sc[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const n=document.createElement("div");n.className="section-color-dot",n.style.background=Sc[t.type]||"rgba(128,128,128,0.5)",e.appendChild(n);const i=document.createElement("div");i.className="section-item-info",i.textContent=`${t.name} (${t.type})`,e.appendChild(i);const o=document.createElement("div");o.className="section-item-beats",o.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(o);const r=document.createElement("div");r.className="section-energy-bar";const a=document.createElement("div");if(a.className="section-energy-fill",a.style.width=`${Math.round(t.energyLevel*100)}%`,r.appendChild(a),r.title=`Energy: ${Math.round(t.energyLevel*100)}%`,e.appendChild(r),t.visualMode){const l=document.createElement("span");l.className="section-override-badge mode",l.textContent=t.visualMode.slice(0,4),l.title=`Mode: ${t.visualMode}`,e.appendChild(l)}if(t.visualTheme){const l=document.createElement("span");l.className="section-override-badge theme",l.textContent=t.visualTheme.slice(0,5),l.title=`Theme: ${t.visualTheme}`,e.appendChild(l)}if(t.transitionIn){const l=document.createElement("span");l.className="section-override-badge transition",l.textContent=t.transitionIn.slice(0,5),l.title=`Transition: ${t.transitionIn}`,e.appendChild(l)}const c=document.createElement("button");c.className="editor-btn small danger",c.textContent="Del",c.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Name",n.style.flex="1",e.appendChild(n);const i=document.createElement("select");i.className="editor-select";for(const E of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const k=document.createElement("option");k.value=E,k.textContent=E,i.appendChild(k)}e.appendChild(i),t.appendChild(e);const o=document.createElement("div");o.style.display="flex",o.style.gap="6px",o.style.alignItems="center";const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",r.textContent="Start:",o.appendChild(r);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",o.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",o.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",o.appendChild(l),t.appendChild(o);const h=document.createElement("div");h.style.display="flex",h.style.gap="6px",h.style.alignItems="center",h.style.flexWrap="wrap";const u=document.createElement("span");u.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",u.textContent="Energy:",h.appendChild(u);const p=document.createElement("input");p.type="range",p.min="0",p.max="100",p.value="50",p.style.cssText="width: 60px; height: 4px; -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.1); border-radius: 2px; outline: none; cursor: pointer;",h.appendChild(p);const d=document.createElement("span");d.style.cssText="font-size: 10px; color: rgba(196,164,65,0.5); min-width: 24px;",d.textContent="50%",p.addEventListener("input",()=>{d.textContent=p.value+"%"}),h.appendChild(d),t.appendChild(h);const g=document.createElement("div");g.style.display="flex",g.style.gap="4px",g.style.alignItems="center";const b=document.createElement("select");b.className="editor-select",b.style.fontSize="10px";const m=document.createElement("option");m.value="",m.textContent="Mode: auto",b.appendChild(m);for(const E of ew){const k=document.createElement("option");k.value=E,k.textContent=E,b.appendChild(k)}g.appendChild(b);const f=document.createElement("select");f.className="editor-select",f.style.fontSize="10px";const _=document.createElement("option");_.value="",_.textContent="Theme: auto",f.appendChild(_);for(const E of sw){const k=document.createElement("option");k.value=E,k.textContent=E,f.appendChild(k)}g.appendChild(f);const v=document.createElement("select");v.className="editor-select",v.style.fontSize="10px";const w=document.createElement("option");w.value="",w.textContent="Transition: none",v.appendChild(w);for(const E of nw){const k=document.createElement("option");k.value=E,k.textContent=E,v.appendChild(k)}g.appendChild(v),t.appendChild(g);const x=document.createElement("div");x.style.display="flex",x.style.gap="6px",x.style.justifyContent="flex-end";const T=document.createElement("button");T.className="editor-btn small",T.textContent="Cancel",T.addEventListener("click",()=>t.remove()),x.appendChild(T);const C=document.createElement("button");C.className="editor-btn small primary",C.textContent="Add",C.addEventListener("click",()=>{const E=i.value,k=n.value.trim()||E.charAt(0).toUpperCase()+E.slice(1),M=parseInt(a.value)||1,S=parseInt(l.value)||M+16,I={name:k,type:E,startBeat:M,endBeat:S,energyLevel:parseInt(p.value)/100};if(b.value&&(I.visualMode=b.value),f.value&&(I.visualTheme=f.value),v.value&&(I.transitionIn=v.value),this.send({type:"add_section",section:I}))t.remove();else{let N=t.querySelector(".add-section-error");N||(N=document.createElement("div"),N.className="add-section-error",N.style.cssText="color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;",t.appendChild(N)),N.textContent="Not connected to server. Check that the MCP server is running."}}),x.appendChild(C),t.appendChild(x),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const ow=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion","constellation","eq-landscape"],Mc=[{param:"bloomIntensity",label:"Bloom",min:0,max:1,step:.01,defaultValue:.15},{param:"trailAmount",label:"Motion Trails",min:0,max:1,step:.01,defaultValue:0},{param:"vignetteStrength",label:"Vignette",min:0,max:1,step:.01,defaultValue:.5},{param:"chromaticAmount",label:"Chromatic",min:0,max:.01,step:.001,defaultValue:0},{param:"anamorphicStreak",label:"Anam. Streak",min:0,max:.5,step:.01,defaultValue:0}];let Ic=!1;function rw(){if(Ic)return;Ic=!0;const s=document.createElement("style");s.textContent=`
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
`,document.head.appendChild(s)}function Es(s,t){return t>=1?String(Math.round(s)):t>=.1?s.toFixed(1):t>=.01?s.toFixed(2):s.toFixed(3)}function aw(s){const t=Bn.get(s);return t?`conic-gradient(${t.palette.map(n=>{const i=Math.round(n.color[0]*255),o=Math.round(n.color[1]*255),r=Math.round(n.color[2]*255);return`rgb(${i},${o},${r})`}).join(", ")})`:"rgba(128,128,128,0.3)"}class lw{constructor(t,e,n){y(this,"panelEl");y(this,"themeSelect");y(this,"themeSwatchEl");y(this,"modeSelect");y(this,"postSliders",new Map);y(this,"audioReactivityInput");y(this,"audioReactivityReadout");y(this,"particleToggle");y(this,"particleIntensityInput");y(this,"particleIntensityReadout");y(this,"deps");y(this,"send");this.send=e,this.deps=n,rw(),this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel collapsed";const i=document.createElement("div");i.className="editor-panel-header";const o=document.createElement("div");o.className="editor-panel-title",o.innerHTML='<span class="editor-panel-chevron">▼</span> Visuals',i.addEventListener("click",()=>this.toggle()),i.appendChild(o),this.panelEl.appendChild(i);const r=document.createElement("div");r.className="editor-panel-body";const a=document.createElement("div");a.className="visual-theme-row";const c=document.createElement("span");c.className="visual-slider-label",c.textContent="Theme",a.appendChild(c),this.themeSelect=document.createElement("select"),this.themeSelect.className="editor-select",this.themeSelect.style.flex="1";const l=document.createElement("option");l.value="auto",l.textContent="Auto",this.themeSelect.appendChild(l);for(const[C,E]of Bn){const k=document.createElement("option");k.value=C,k.textContent=E.name,this.themeSelect.appendChild(k)}this.themeSelect.addEventListener("change",()=>{const C=this.themeSelect.value;this.send({type:"set_theme",themeId:C==="auto"?"auto":C}),this.updateSwatchFromSelect()}),a.appendChild(this.themeSelect),this.themeSwatchEl=document.createElement("div"),this.themeSwatchEl.className="visual-theme-swatch",this.updateSwatchFromSelect(),a.appendChild(this.themeSwatchEl),r.appendChild(a);const h=document.createElement("div");h.className="visual-theme-row";const u=document.createElement("span");u.className="visual-slider-label",u.textContent="Mode",h.appendChild(u),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select",this.modeSelect.style.flex="1";for(const C of ow){const E=document.createElement("option");E.value=C,E.textContent=C,this.modeSelect.appendChild(E)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_visualization_mode",mode:this.modeSelect.value})}),h.appendChild(this.modeSelect),r.appendChild(h),r.appendChild(this.createSubheading("Post-Processing"));for(const C of Mc){const{row:E,input:k,readout:M}=this.createSliderRow(C);k.addEventListener("input",()=>{const S=parseFloat(k.value);M.textContent=Es(S,C.step),n.mapper.setPostProcessOverride(C.param,S),n.onRenderIdle()}),this.postSliders.set(C.param,{input:k,readout:M}),r.appendChild(E)}const p=document.createElement("button");p.className="editor-btn small",p.textContent="Reset to Auto",p.style.marginTop="6px",p.style.marginBottom="4px",p.addEventListener("click",()=>{n.mapper.clearPostProcessOverrides();for(const C of Mc){const E=this.postSliders.get(C.param);E&&(E.input.value=String(C.defaultValue),E.readout.textContent=Es(C.defaultValue,C.step))}n.onRenderIdle()}),r.appendChild(p),r.appendChild(this.createSubheading("Audio Reactivity"));const d={param:"audioReactivity",label:"Master",min:0,max:1,step:.01,defaultValue:1},{row:g,input:b,readout:m}=this.createSliderRow(d);this.audioReactivityInput=b,this.audioReactivityReadout=m,b.addEventListener("input",()=>{const C=parseFloat(b.value);m.textContent=Es(C,d.step),n.mapper.setAudioReactivityScale(C)}),r.appendChild(g),r.appendChild(this.createSubheading("Particles"));const f=document.createElement("div");f.className="visual-slider-row";const _=document.createElement("span");_.className="visual-slider-label",_.textContent="Enabled",f.appendChild(_),this.particleToggle=document.createElement("div"),this.particleToggle.className="visual-toggle-switch on",this.particleToggle.addEventListener("click",()=>{this.particleToggle.classList.contains("on")?(this.particleToggle.classList.remove("on"),n.particleSystem.setEnabled(!1)):(this.particleToggle.classList.add("on"),n.particleSystem.setEnabled(!0)),n.onRenderIdle()}),f.appendChild(this.particleToggle),r.appendChild(f);const v={param:"particleIntensity",label:"Intensity",min:0,max:2,step:.01,defaultValue:1},{row:w,input:x,readout:T}=this.createSliderRow(v);if(this.particleIntensityInput=x,this.particleIntensityReadout=T,x.addEventListener("input",()=>{const C=parseFloat(x.value);T.textContent=Es(C,v.step),n.particleSystem.setIntensity(C)}),r.appendChild(w),n.onReverbPreset){r.appendChild(this.createSubheading("Master Reverb"));const C=document.createElement("div");C.className="visual-theme-row";const E=document.createElement("span");E.className="visual-slider-label",E.textContent="Preset",C.appendChild(E);const k=document.createElement("select");k.className="editor-select",k.style.flex="1";const M=[{value:"algorithmic",label:"Algorithmic (Default)"},{value:"hall",label:"Concert Hall"},{value:"cathedral",label:"Cathedral"},{value:"plate",label:"Plate"},{value:"room",label:"Small Room"}];for(const S of M){const I=document.createElement("option");I.value=S.value,I.textContent=S.label,k.appendChild(I)}n.getReverbPreset&&(k.value=n.getReverbPreset()),k.addEventListener("change",()=>{n.onReverbPreset(k.value)}),C.appendChild(k),r.appendChild(C)}this.panelEl.appendChild(r),t.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateTheme(t){document.activeElement!==this.themeSelect&&(t&&Bn.has(t)?this.themeSelect.value=t:this.themeSelect.value="auto",this.updateSwatchFromSelect())}updateMode(t){document.activeElement!==this.modeSelect&&(this.modeSelect.value=t)}updateSwatchFromSelect(){const t=this.themeSelect.value;t==="auto"?this.themeSwatchEl.style.background="rgba(128,128,128,0.3)":this.themeSwatchEl.style.background=aw(t)}createSubheading(t){const e=document.createElement("div");return e.className="visual-subheading",e.textContent=t,e}createSliderRow(t){const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("span");n.className="visual-slider-label",n.textContent=t.label,e.appendChild(n);const i=document.createElement("input");i.type="range",i.className="visual-slider",i.min=String(t.min),i.max=String(t.max),i.step=String(t.step),i.value=String(t.defaultValue),e.appendChild(i);const o=document.createElement("span");return o.className="visual-slider-value",o.textContent=Es(t.defaultValue,t.step),e.appendChild(o),{row:e,input:i,readout:o}}}const lr=[{id:"heros-journey",name:"Hero's Journey",description:"A mythic arc from humble beginnings through trials to triumphant resolution",cards:[{narrativeName:"Opening",sectionType:"intro",energyLevel:.25,defaultBeats:16,visualMode:"domain-warp",transitionIn:"crossfade"},{narrativeName:"Call to Adventure",sectionType:"verse",energyLevel:.4,defaultBeats:32,transitionIn:"bloom-burst"},{narrativeName:"Rising Action",sectionType:"buildup",energyLevel:.65,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Climax",sectionType:"drop",energyLevel:.95,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Resolution",sectionType:"chorus",energyLevel:.7,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"zoom-punch"},{narrativeName:"Epilogue",sectionType:"outro",energyLevel:.2,defaultBeats:16,transitionIn:"pull-back"}]},{id:"sunrise-to-sunset",name:"Sunrise to Sunset",description:"The gentle passage of a day, from first light through radiant noon to starlit dusk",cards:[{narrativeName:"Dawn",sectionType:"intro",energyLevel:.3,defaultBeats:16,visualTheme:"sunrise",visualMode:"domain-warp",transitionIn:"crossfade"},{narrativeName:"Morning",sectionType:"verse",energyLevel:.5,defaultBeats:32,visualTheme:"aurora",transitionIn:"bloom-burst"},{narrativeName:"Noon",sectionType:"chorus",energyLevel:.85,defaultBeats:32,visualTheme:"crystal",transitionIn:"flash-white"},{narrativeName:"Afternoon",sectionType:"verse",energyLevel:.6,defaultBeats:32,visualTheme:"earth-ambient",transitionIn:"crossfade"},{narrativeName:"Twilight",sectionType:"bridge",energyLevel:.4,defaultBeats:16,visualTheme:"warm-jazz",transitionIn:"pull-back"},{narrativeName:"Night",sectionType:"outro",energyLevel:.15,defaultBeats:16,visualTheme:"midnight",visualMode:"julia",transitionIn:"crossfade"}]},{id:"emotional-arc",name:"Emotional Arc",description:"From inner stillness through emotional upheaval to cathartic release and peace",cards:[{narrativeName:"Calm",sectionType:"intro",energyLevel:.2,defaultBeats:16,visualMode:"flow-field",transitionIn:"crossfade"},{narrativeName:"Tension",sectionType:"buildup",energyLevel:.55,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Conflict",sectionType:"drop",energyLevel:.9,defaultBeats:32,visualMode:"reaction-diffusion",transitionIn:"flash-black"},{narrativeName:"Catharsis",sectionType:"chorus",energyLevel:.75,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"bloom-burst"},{narrativeName:"Peace",sectionType:"outro",energyLevel:.15,defaultBeats:16,visualMode:"domain-warp",transitionIn:"pull-back"}]},{id:"electronic-build",name:"Electronic Build",description:"The classic EDM arc: tension, release, breakdown, and a massive final drop",cards:[{narrativeName:"Intro",sectionType:"intro",energyLevel:.3,defaultBeats:16,visualMode:"voronoi",visualTheme:"neon-electric",transitionIn:"crossfade"},{narrativeName:"Buildup",sectionType:"buildup",energyLevel:.7,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Drop",sectionType:"drop",energyLevel:.95,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Breakdown",sectionType:"breakdown",energyLevel:.35,defaultBeats:16,transitionIn:"hard-cut"},{narrativeName:"Final Build",sectionType:"buildup",energyLevel:.8,defaultBeats:16,transitionIn:"crossfade"},{narrativeName:"Final Drop",sectionType:"drop",energyLevel:1,defaultBeats:32,transitionIn:"flash-white"},{narrativeName:"Outro",sectionType:"outro",energyLevel:.2,defaultBeats:16,transitionIn:"pull-back"}]},{id:"three-act",name:"Three-Act",description:"Classical dramatic structure: setup, confrontation, and resolution",cards:[{narrativeName:"Setup",sectionType:"intro",energyLevel:.35,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Development",sectionType:"verse",energyLevel:.5,defaultBeats:32,transitionIn:"bloom-burst"},{narrativeName:"Confrontation",sectionType:"chorus",energyLevel:.85,defaultBeats:32,transitionIn:"zoom-punch"},{narrativeName:"Resolution",sectionType:"bridge",energyLevel:.55,defaultBeats:32,transitionIn:"crossfade"},{narrativeName:"Denouement",sectionType:"outro",energyLevel:.25,defaultBeats:16,transitionIn:"pull-back"}]},{id:"nocturne",name:"Nocturne",description:"A night reverie: stillness gives way to moonlit wandering and starlit dreams",cards:[{narrativeName:"Stillness",sectionType:"intro",energyLevel:.15,defaultBeats:16,visualTheme:"midnight",visualMode:"julia",transitionIn:"crossfade"},{narrativeName:"Moonrise",sectionType:"verse",energyLevel:.35,defaultBeats:32,visualTheme:"ocean-deep",transitionIn:"bloom-burst"},{narrativeName:"Wandering",sectionType:"bridge",energyLevel:.5,defaultBeats:32,visualTheme:"forest-night",visualMode:"flow-field",transitionIn:"crossfade"},{narrativeName:"Starlight",sectionType:"solo",energyLevel:.65,defaultBeats:32,visualTheme:"aurora",visualMode:"voronoi",transitionIn:"ripple"},{narrativeName:"Fading",sectionType:"outro",energyLevel:.1,defaultBeats:16,visualTheme:"midnight",transitionIn:"pull-back"}]},{id:"storm-cycle",name:"Storm Cycle",description:"Gathering clouds, unleashed fury, eye of the storm, and aftermath",cards:[{narrativeName:"Gathering",sectionType:"buildup",energyLevel:.45,defaultBeats:32,visualMode:"flow-field",visualTheme:"ocean-deep",transitionIn:"crossfade"},{narrativeName:"Unleashed",sectionType:"drop",energyLevel:.95,defaultBeats:32,visualMode:"reaction-diffusion",visualTheme:"fire-forge",transitionIn:"flash-white"},{narrativeName:"Eye of the Storm",sectionType:"breakdown",energyLevel:.2,defaultBeats:16,visualMode:"julia",transitionIn:"hard-cut"},{narrativeName:"Second Wave",sectionType:"chorus",energyLevel:.85,defaultBeats:32,visualMode:"kaleidoscope",transitionIn:"zoom-punch"},{narrativeName:"Aftermath",sectionType:"outro",energyLevel:.25,defaultBeats:16,visualMode:"domain-warp",visualTheme:"earth-ambient",transitionIn:"pull-back"}]}],cw=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],hw=["crossfade","hard-cut","zoom-punch","pull-back","flash-white","flash-black","bloom-burst","ripple"],uw=["cosmic","warm-jazz","neon-electric","earth-ambient","ocean-deep","fire-forge","aurora","midnight","sunrise","crystal","hip-hop-gold","world-spice","punk-raw","gospel-light","vapor-wave","forest-night"],Ac={intro:"✦",verse:"♪",chorus:"★",bridge:"═",outro:"✶",drop:"⚡",breakdown:"❖",buildup:"▲",solo:"❂"},Nc={intro:"rgba(100, 160, 255, 0.6)",verse:"rgba(100, 200, 100, 0.6)",chorus:"rgba(255, 180, 50, 0.6)",bridge:"rgba(180, 100, 255, 0.6)",outro:"rgba(100, 160, 255, 0.4)",drop:"rgba(255, 80, 80, 0.7)",breakdown:"rgba(80, 80, 255, 0.5)",buildup:"rgba(255, 200, 80, 0.6)",solo:"rgba(255, 100, 200, 0.6)"};let dw=0;function cr(){return"sac-"+ ++dw}class pw{constructor(t){y(this,"container");y(this,"panelEl");y(this,"bodyEl");y(this,"templateSelectEl");y(this,"cardListEl");y(this,"arcBarEl");y(this,"applyBtnEl");y(this,"emptyStateEl");y(this,"cards",[]);y(this,"changeCallback",null);y(this,"dragIndex",-1);y(this,"dropIndex",-1);y(this,"dragGhost",null);y(this,"stylesInjected",!1);this.container=t,this.injectStyles(),this.build()}loadTemplate(t){this.cards=t.cards.map(e=>({uid:cr(),narrativeName:e.narrativeName,sectionType:e.sectionType,energyLevel:e.energyLevel,defaultBeats:e.defaultBeats,visualMode:e.visualMode,visualTheme:e.visualTheme,transitionIn:e.transitionIn,expanded:!1})),this.render()}toSections(){let t=1;return this.cards.map(e=>{const n=t,i=t+e.defaultBeats;t=i;const o={id:e.uid,name:e.narrativeName,type:e.sectionType,startBeat:n,endBeat:i,energyLevel:e.energyLevel};return e.visualMode&&(o.visualMode=e.visualMode),e.visualTheme&&(o.visualTheme=e.visualTheme),e.transitionIn&&(o.transitionIn=e.transitionIn),o})}onChange(t){this.changeCallback=t}setFromSections(t){this.cards=t.map(e=>({uid:cr(),narrativeName:e.name,sectionType:e.type,energyLevel:e.energyLevel,defaultBeats:e.endBeat-e.startBeat,visualMode:e.visualMode,visualTheme:e.visualTheme,transitionIn:e.transitionIn,expanded:!1})),this.templateSelectEl.value="";for(const e of lr)if(e.cards.length===this.cards.length&&e.cards.every((n,i)=>n.narrativeName===this.cards[i].narrativeName)){this.templateSelectEl.value=e.id;break}this.render()}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel sa-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Story Arc',t.addEventListener("click",()=>this.panelEl.classList.toggle("collapsed"));const n=document.createElement("div");n.className="editor-panel-header-actions";const i=document.createElement("button");i.className="editor-btn small primary",i.textContent="+ Card",i.addEventListener("click",c=>{c.stopPropagation(),this.addBlankCard()}),n.appendChild(i),t.appendChild(e),t.appendChild(n),this.panelEl.appendChild(t),this.bodyEl=document.createElement("div"),this.bodyEl.className="editor-panel-body";const o=document.createElement("div");o.className="sa-template-row";const r=document.createElement("span");r.className="sa-template-label",r.textContent="Template",o.appendChild(r),this.templateSelectEl=document.createElement("select"),this.templateSelectEl.className="editor-select sa-template-select";const a=document.createElement("option");a.value="",a.textContent="Choose a narrative arc...",this.templateSelectEl.appendChild(a);for(const c of lr){const l=document.createElement("option");l.value=c.id,l.textContent=c.name,this.templateSelectEl.appendChild(l)}this.templateSelectEl.addEventListener("change",()=>{const c=lr.find(l=>l.id===this.templateSelectEl.value);c&&this.loadTemplate(c)}),o.appendChild(this.templateSelectEl),this.bodyEl.appendChild(o),this.arcBarEl=document.createElement("div"),this.arcBarEl.className="sa-arc-bar",this.bodyEl.appendChild(this.arcBarEl),this.cardListEl=document.createElement("div"),this.cardListEl.className="sa-card-list",this.bodyEl.appendChild(this.cardListEl),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.className="sa-empty",this.emptyStateEl.textContent="Choose a template or add cards to build your story",this.bodyEl.appendChild(this.emptyStateEl),this.applyBtnEl=document.createElement("button"),this.applyBtnEl.className="editor-btn primary sa-apply-btn",this.applyBtnEl.textContent="Apply to Composition",this.applyBtnEl.addEventListener("click",()=>this.applyToComposition()),this.bodyEl.appendChild(this.applyBtnEl),this.panelEl.appendChild(this.bodyEl),this.container.appendChild(this.panelEl),this.render()}render(){const t=this.cards.length>0;this.emptyStateEl.style.display=t?"none":"block",this.applyBtnEl.style.display=t?"block":"none",this.arcBarEl.style.display=t?"flex":"none",this.cardListEl.style.display=t?"flex":"none",this.renderArcBar(),this.renderCards()}renderArcBar(){if(this.arcBarEl.innerHTML="",this.cards.length===0)return;const t=this.cards.reduce((e,n)=>e+n.defaultBeats,0);for(const e of this.cards){const n=document.createElement("div");n.className="sa-arc-segment";const i=e.defaultBeats/t*100;n.style.flex=`0 0 ${i}%`;const o=document.createElement("div");o.className="sa-arc-fill",o.style.height=`${Math.round(e.energyLevel*100)}%`,o.style.background=Nc[e.sectionType]||"rgba(196, 164, 65, 0.5)",n.appendChild(o);const r=document.createElement("div");r.className="sa-arc-label",r.textContent=e.narrativeName,n.appendChild(r),this.arcBarEl.appendChild(n)}}renderCards(){this.cardListEl.innerHTML="";for(let t=0;t<this.cards.length;t++){const e=this.cards[t],n=document.createElement("div");n.className="sa-drop-indicator",n.dataset.dropIndex=String(t),this.setupDropTarget(n,t),this.cardListEl.appendChild(n);const i=this.createCardElement(e,t);this.cardListEl.appendChild(i)}if(this.cards.length>0){const t=document.createElement("div");t.className="sa-drop-indicator",t.dataset.dropIndex=String(this.cards.length),this.setupDropTarget(t,this.cards.length),this.cardListEl.appendChild(t)}}createCardElement(t,e){const n=document.createElement("div");n.className="sa-card"+(t.expanded?" expanded":""),n.draggable=!0,n.dataset.index=String(e),n.addEventListener("dragstart",b=>this.onDragStart(b,e)),n.addEventListener("dragend",()=>this.onDragEnd()),n.addEventListener("dragover",b=>b.preventDefault());const i=document.createElement("div");i.className="sa-card-header";const o=document.createElement("div");o.className="sa-card-handle",o.textContent="≡",i.appendChild(o);const r=document.createElement("div");r.className="sa-card-type-pill",r.style.borderColor=Nc[t.sectionType]||"rgba(196,164,65,0.3)",r.textContent=`${Ac[t.sectionType]||""} ${t.sectionType}`,i.appendChild(r);const a=document.createElement("div");a.className="sa-card-name",a.textContent=t.narrativeName,i.appendChild(a);const c=document.createElement("div");c.className="sa-card-energy-wrap";const l=document.createElement("div");l.className="sa-card-energy-bar";const h=document.createElement("div");h.className="sa-card-energy-fill",h.style.width=`${Math.round(t.energyLevel*100)}%`,l.appendChild(h),c.appendChild(l);const u=document.createElement("span");u.className="sa-card-energy-label",u.textContent=`${Math.round(t.energyLevel*100)}%`,c.appendChild(u),i.appendChild(c);const p=document.createElement("div");p.className="sa-card-beats",p.textContent=`${t.defaultBeats}b`,i.appendChild(p);const d=document.createElement("button");d.className="sa-card-expand-btn",d.textContent=t.expanded?"▴":"▾",d.title=t.expanded?"Collapse":"Expand",d.addEventListener("click",b=>{b.stopPropagation(),t.expanded=!t.expanded,this.render()}),i.appendChild(d);const g=document.createElement("button");if(g.className="sa-card-delete-btn",g.textContent="×",g.title="Remove card",g.addEventListener("click",b=>{b.stopPropagation(),this.cards.splice(e,1),this.render()}),i.appendChild(g),n.appendChild(i),i.addEventListener("click",()=>{t.expanded=!t.expanded,this.render()}),t.expanded){const b=this.createCardDetails(t,e);n.appendChild(b)}return n}createCardDetails(t,e){const n=document.createElement("div");n.className="sa-card-details";const i=document.createElement("div");i.className="sa-details-row",i.appendChild(this.labeledField("Name",()=>{const a=document.createElement("input");return a.className="editor-input sa-detail-input",a.value=t.narrativeName,a.addEventListener("change",()=>{t.narrativeName=a.value.trim()||t.sectionType,this.render()}),a})),i.appendChild(this.labeledField("Type",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";for(const c of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const l=document.createElement("option");l.value=c,l.textContent=`${Ac[c]} ${c}`,c===t.sectionType&&(l.selected=!0),a.appendChild(l)}return a.addEventListener("change",()=>{t.sectionType=a.value,this.render()}),a})),n.appendChild(i);const o=document.createElement("div");o.className="sa-details-row",o.appendChild(this.labeledField("Energy",()=>{const a=document.createElement("div");a.className="sa-slider-wrap";const c=document.createElement("input");c.type="range",c.min="0",c.max="100",c.value=String(Math.round(t.energyLevel*100)),c.className="sa-detail-slider";const l=document.createElement("span");return l.className="sa-slider-value",l.textContent=`${Math.round(t.energyLevel*100)}%`,c.addEventListener("input",()=>{const h=parseInt(c.value);t.energyLevel=h/100,l.textContent=`${h}%`}),c.addEventListener("change",()=>this.render()),a.appendChild(c),a.appendChild(l),a})),o.appendChild(this.labeledField("Beats",()=>{const a=document.createElement("input");return a.className="editor-input sa-detail-input",a.type="number",a.min="4",a.step="4",a.value=String(t.defaultBeats),a.style.width="60px",a.addEventListener("change",()=>{t.defaultBeats=Math.max(4,parseInt(a.value)||16),this.render()}),a})),n.appendChild(o);const r=document.createElement("div");return r.className="sa-details-row",r.appendChild(this.labeledField("Mode",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="Auto",a.appendChild(c);for(const l of cw){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.visualMode&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.visualMode=a.value||void 0}),a})),r.appendChild(this.labeledField("Theme",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="Auto",a.appendChild(c);for(const l of uw){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.visualTheme&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.visualTheme=a.value||void 0}),a})),r.appendChild(this.labeledField("Transition",()=>{const a=document.createElement("select");a.className="editor-select sa-detail-select";const c=document.createElement("option");c.value="",c.textContent="None",a.appendChild(c);for(const l of hw){const h=document.createElement("option");h.value=l,h.textContent=l,l===t.transitionIn&&(h.selected=!0),a.appendChild(h)}return a.addEventListener("change",()=>{t.transitionIn=a.value||void 0}),a})),n.appendChild(r),n}labeledField(t,e){const n=document.createElement("div");n.className="sa-field";const i=document.createElement("div");return i.className="sa-field-label",i.textContent=t,n.appendChild(i),n.appendChild(e()),n}onDragStart(t,e){this.dragIndex=e,t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",String(e)));const n=t.currentTarget;requestAnimationFrame(()=>n.classList.add("dragging"))}onDragEnd(){this.dragIndex=-1,this.dropIndex=-1,this.cardListEl.querySelectorAll(".dragging").forEach(n=>n.classList.remove("dragging")),this.cardListEl.querySelectorAll(".sa-drop-indicator.active").forEach(n=>n.classList.remove("active"))}setupDropTarget(t,e){t.addEventListener("dragover",n=>{if(n.preventDefault(),this.dragIndex===-1)return;n.dataTransfer&&(n.dataTransfer.dropEffect="move"),this.dropIndex=e,this.cardListEl.querySelectorAll(".sa-drop-indicator").forEach(o=>o.classList.remove("active")),t.classList.add("active")}),t.addEventListener("dragleave",()=>{t.classList.remove("active")}),t.addEventListener("drop",n=>{if(n.preventDefault(),t.classList.remove("active"),this.dragIndex===-1)return;const i=this.dragIndex;let o=e;if(i===o||i+1===o){this.dragIndex=-1;return}const[r]=this.cards.splice(i,1);o>i&&o--,this.cards.splice(o,0,r),this.dragIndex=-1,this.dropIndex=-1,this.render()})}addBlankCard(){this.cards.push({uid:cr(),narrativeName:"New Section",sectionType:"verse",energyLevel:.5,defaultBeats:16,expanded:!0}),this.render(),requestAnimationFrame(()=>{const t=this.cardListEl.querySelector(".sa-card:last-of-type");t&&t.scrollIntoView({behavior:"smooth",block:"nearest"})})}applyToComposition(){if(this.cards.length===0)return;const t=this.toSections();this.changeCallback&&this.changeCallback(t)}injectStyles(){if(this.stylesInjected||(this.stylesInjected=!0,document.getElementById("story-arc-styles")))return;const e=document.createElement("style");e.id="story-arc-styles",e.textContent=`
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
    `,document.head.appendChild(e)}}class fw{constructor(t){y(this,"container");y(this,"tabBar");y(this,"contentArea");y(this,"tabs",new Map);y(this,"activeTabId","");y(this,"changeCallback",null);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,n,i){const o=document.createElement("button");o.className="editor-right-tab",o.innerHTML=`<span class="editor-right-tab-icon">${n}</span>${e}`,o.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(o);const r=document.createElement("div");r.className="editor-right-tab-pane",r.style.display="none",r.appendChild(i),this.contentArea.appendChild(r),this.tabs.set(t,{button:o,pane:r}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){var n;if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,i]of this.tabs)i.button.classList.remove("active"),i.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t,(n=this.changeCallback)==null||n.call(this,t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallback=t}}function mw(s){if(Object.prototype.hasOwnProperty.call(s,"__esModule"))return s;var t=s.default;if(typeof t=="function"){var e=function n(){return this instanceof n?Reflect.construct(t,arguments,this.constructor):t.apply(this,arguments)};e.prototype=t.prototype}else e={};return Object.defineProperty(e,"__esModule",{value:!0}),Object.keys(s).forEach(function(n){var i=Object.getOwnPropertyDescriptor(s,n);Object.defineProperty(e,n,i.get?i:{enumerable:!0,get:function(){return s[n]}})}),e}var xn={},Bi={},hr,Pc;function gw(){if(Pc)return hr;Pc=1;function s(i){var o=new n(i),r=o.readChunk();if(r.id!="MThd")throw"Bad MIDI file.  Expected 'MHdr', got: '"+r.id+"'";for(var a=t(r.data),c=[],l=0;!o.eof()&&l<a.numTracks;l++){var h=o.readChunk();if(h.id!="MTrk")throw"Bad MIDI file.  Expected 'MTrk', got: '"+h.id+"'";var u=e(h.data);c.push(u)}return{header:a,tracks:c}}function t(i){var o=new n(i),r=o.readUInt16(),a=o.readUInt16(),c={format:r,numTracks:a},l=o.readUInt16();return l&32768?(c.framesPerSecond=256-(l>>8),c.ticksPerFrame=l&255):c.ticksPerBeat=l,c}function e(i){for(var o=new n(i),r=[];!o.eof();){var a=l();r.push(a)}return r;var c;function l(){var h={};h.deltaTime=o.readVarInt();var u=o.readUInt8();if((u&240)===240)if(u===255){h.meta=!0;var p=o.readUInt8(),d=o.readVarInt();switch(p){case 0:if(h.type="sequenceNumber",d!==2)throw"Expected length for sequenceNumber event is 2, got "+d;return h.number=o.readUInt16(),h;case 1:return h.type="text",h.text=o.readString(d),h;case 2:return h.type="copyrightNotice",h.text=o.readString(d),h;case 3:return h.type="trackName",h.text=o.readString(d),h;case 4:return h.type="instrumentName",h.text=o.readString(d),h;case 5:return h.type="lyrics",h.text=o.readString(d),h;case 6:return h.type="marker",h.text=o.readString(d),h;case 7:return h.type="cuePoint",h.text=o.readString(d),h;case 32:if(h.type="channelPrefix",d!=1)throw"Expected length for channelPrefix event is 1, got "+d;return h.channel=o.readUInt8(),h;case 33:if(h.type="portPrefix",d!=1)throw"Expected length for portPrefix event is 1, got "+d;return h.port=o.readUInt8(),h;case 47:if(h.type="endOfTrack",d!=0)throw"Expected length for endOfTrack event is 0, got "+d;return h;case 81:if(h.type="setTempo",d!=3)throw"Expected length for setTempo event is 3, got "+d;return h.microsecondsPerBeat=o.readUInt24(),h;case 84:if(h.type="smpteOffset",d!=5)throw"Expected length for smpteOffset event is 5, got "+d;var g=o.readUInt8(),b={0:24,32:25,64:29,96:30};return h.frameRate=b[g&96],h.hour=g&31,h.min=o.readUInt8(),h.sec=o.readUInt8(),h.frame=o.readUInt8(),h.subFrame=o.readUInt8(),h;case 88:if(h.type="timeSignature",d!=2&&d!=4)throw"Expected length for timeSignature event is 4 or 2, got "+d;return h.numerator=o.readUInt8(),h.denominator=1<<o.readUInt8(),d===4?(h.metronome=o.readUInt8(),h.thirtyseconds=o.readUInt8()):(h.metronome=36,h.thirtyseconds=8),h;case 89:if(h.type="keySignature",d!=2)throw"Expected length for keySignature event is 2, got "+d;return h.key=o.readInt8(),h.scale=o.readUInt8(),h;case 127:return h.type="sequencerSpecific",h.data=o.readBytes(d),h;default:return h.type="unknownMeta",h.data=o.readBytes(d),h.metatypeByte=p,h}}else if(u==240){h.type="sysEx";var d=o.readVarInt();return h.data=o.readBytes(d),h}else if(u==247){h.type="endSysEx";var d=o.readVarInt();return h.data=o.readBytes(d),h}else throw"Unrecognised MIDI event type byte: "+u;else{var m;if((u&128)===0){if(c===null)throw"Running status byte encountered before status byte";m=u,u=c,h.running=!0}else m=o.readUInt8(),c=u;var f=u>>4;switch(h.channel=u&15,f){case 8:return h.type="noteOff",h.noteNumber=m,h.velocity=o.readUInt8(),h;case 9:var _=o.readUInt8();return h.type=_===0?"noteOff":"noteOn",h.noteNumber=m,h.velocity=_,_===0&&(h.byte9=!0),h;case 10:return h.type="noteAftertouch",h.noteNumber=m,h.amount=o.readUInt8(),h;case 11:return h.type="controller",h.controllerType=m,h.value=o.readUInt8(),h;case 12:return h.type="programChange",h.programNumber=m,h;case 13:return h.type="channelAftertouch",h.amount=m,h;case 14:return h.type="pitchBend",h.value=m+(o.readUInt8()<<7)-8192,h;default:throw"Unrecognised MIDI event type: "+f}}}}function n(i){this.buffer=i,this.bufferLen=this.buffer.length,this.pos=0}return n.prototype.eof=function(){return this.pos>=this.bufferLen},n.prototype.readUInt8=function(){var i=this.buffer[this.pos];return this.pos+=1,i},n.prototype.readInt8=function(){var i=this.readUInt8();return i&128?i-256:i},n.prototype.readUInt16=function(){var i=this.readUInt8(),o=this.readUInt8();return(i<<8)+o},n.prototype.readInt16=function(){var i=this.readUInt16();return i&32768?i-65536:i},n.prototype.readUInt24=function(){var i=this.readUInt8(),o=this.readUInt8(),r=this.readUInt8();return(i<<16)+(o<<8)+r},n.prototype.readInt24=function(){var i=this.readUInt24();return i&8388608?i-16777216:i},n.prototype.readUInt32=function(){var i=this.readUInt8(),o=this.readUInt8(),r=this.readUInt8(),a=this.readUInt8();return(i<<24)+(o<<16)+(r<<8)+a},n.prototype.readBytes=function(i){var o=this.buffer.slice(this.pos,this.pos+i);return this.pos+=i,o},n.prototype.readString=function(i){var o=this.readBytes(i);return String.fromCharCode.apply(null,o)},n.prototype.readVarInt=function(){for(var i=0;!this.eof();){var o=this.readUInt8();if(o&128)i+=o&127,i<<=7;else return i+o}return i},n.prototype.readChunk=function(){var i=this.readString(4),o=this.readUInt32(),r=this.readBytes(o);return{id:i,length:o,data:r}},hr=s,hr}var ur,Rc;function yw(){if(Rc)return ur;Rc=1;function s(o,r){if(typeof o!="object")throw"Invalid MIDI data";r=r||{};var a=o.header||{},c=o.tracks||[],l,h=c.length,u=new i;for(t(u,a,h),l=0;l<h;l++)e(u,c[l],r);return u.buffer}function t(o,r,a){var c=r.format==null?1:r.format,l=128;r.timeDivision?l=r.timeDivision:r.ticksPerFrame&&r.framesPerSecond?l=-(r.framesPerSecond&255)<<8|r.ticksPerFrame&255:r.ticksPerBeat&&(l=r.ticksPerBeat&32767);var h=new i;h.writeUInt16(c),h.writeUInt16(a),h.writeUInt16(l),o.writeChunk("MThd",h.buffer)}function e(o,r,a){var c=new i,l,h=r.length,u=null;for(l=0;l<h;l++)(a.running===!1||!a.running&&!r[l].running)&&(u=null),u=n(c,r[l],u,a.useByte9ForNoteOff);o.writeChunk("MTrk",c.buffer)}function n(o,r,a,c){var l=r.type,h=r.deltaTime,u=r.text||"",p=r.data||[],d=null;switch(o.writeVarInt(h),l){case"sequenceNumber":o.writeUInt8(255),o.writeUInt8(0),o.writeVarInt(2),o.writeUInt16(r.number);break;case"text":o.writeUInt8(255),o.writeUInt8(1),o.writeVarInt(u.length),o.writeString(u);break;case"copyrightNotice":o.writeUInt8(255),o.writeUInt8(2),o.writeVarInt(u.length),o.writeString(u);break;case"trackName":o.writeUInt8(255),o.writeUInt8(3),o.writeVarInt(u.length),o.writeString(u);break;case"instrumentName":o.writeUInt8(255),o.writeUInt8(4),o.writeVarInt(u.length),o.writeString(u);break;case"lyrics":o.writeUInt8(255),o.writeUInt8(5),o.writeVarInt(u.length),o.writeString(u);break;case"marker":o.writeUInt8(255),o.writeUInt8(6),o.writeVarInt(u.length),o.writeString(u);break;case"cuePoint":o.writeUInt8(255),o.writeUInt8(7),o.writeVarInt(u.length),o.writeString(u);break;case"channelPrefix":o.writeUInt8(255),o.writeUInt8(32),o.writeVarInt(1),o.writeUInt8(r.channel);break;case"portPrefix":o.writeUInt8(255),o.writeUInt8(33),o.writeVarInt(1),o.writeUInt8(r.port);break;case"endOfTrack":o.writeUInt8(255),o.writeUInt8(47),o.writeVarInt(0);break;case"setTempo":o.writeUInt8(255),o.writeUInt8(81),o.writeVarInt(3),o.writeUInt24(r.microsecondsPerBeat);break;case"smpteOffset":o.writeUInt8(255),o.writeUInt8(84),o.writeVarInt(5);var g={24:0,25:32,29:64,30:96},b=r.hour&31|g[r.frameRate];o.writeUInt8(b),o.writeUInt8(r.min),o.writeUInt8(r.sec),o.writeUInt8(r.frame),o.writeUInt8(r.subFrame);break;case"timeSignature":o.writeUInt8(255),o.writeUInt8(88),o.writeVarInt(4),o.writeUInt8(r.numerator);var m=Math.floor(Math.log(r.denominator)/Math.LN2)&255;o.writeUInt8(m),o.writeUInt8(r.metronome),o.writeUInt8(r.thirtyseconds||8);break;case"keySignature":o.writeUInt8(255),o.writeUInt8(89),o.writeVarInt(2),o.writeInt8(r.key),o.writeUInt8(r.scale);break;case"sequencerSpecific":o.writeUInt8(255),o.writeUInt8(127),o.writeVarInt(p.length),o.writeBytes(p);break;case"unknownMeta":r.metatypeByte!=null&&(o.writeUInt8(255),o.writeUInt8(r.metatypeByte),o.writeVarInt(p.length),o.writeBytes(p));break;case"sysEx":o.writeUInt8(240),o.writeVarInt(p.length),o.writeBytes(p);break;case"endSysEx":o.writeUInt8(247),o.writeVarInt(p.length),o.writeBytes(p);break;case"noteOff":var f=c!==!1&&r.byte9||c&&r.velocity==0?144:128;d=f|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.velocity);break;case"noteOn":d=144|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.velocity);break;case"noteAftertouch":d=160|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.noteNumber),o.writeUInt8(r.amount);break;case"controller":d=176|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.controllerType),o.writeUInt8(r.value);break;case"programChange":d=192|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.programNumber);break;case"channelAftertouch":d=208|r.channel,d!==a&&o.writeUInt8(d),o.writeUInt8(r.amount);break;case"pitchBend":d=224|r.channel,d!==a&&o.writeUInt8(d);var _=8192+r.value,v=_&127,w=_>>7&127;o.writeUInt8(v),o.writeUInt8(w);break;default:throw"Unrecognized event type: "+l}return d}function i(){this.buffer=[]}return i.prototype.writeUInt8=function(o){this.buffer.push(o&255)},i.prototype.writeInt8=i.prototype.writeUInt8,i.prototype.writeUInt16=function(o){var r=o>>8&255,a=o&255;this.writeUInt8(r),this.writeUInt8(a)},i.prototype.writeInt16=i.prototype.writeUInt16,i.prototype.writeUInt24=function(o){var r=o>>16&255,a=o>>8&255,c=o&255;this.writeUInt8(r),this.writeUInt8(a),this.writeUInt8(c)},i.prototype.writeInt24=i.prototype.writeUInt24,i.prototype.writeUInt32=function(o){var r=o>>24&255,a=o>>16&255,c=o>>8&255,l=o&255;this.writeUInt8(r),this.writeUInt8(a),this.writeUInt8(c),this.writeUInt8(l)},i.prototype.writeInt32=i.prototype.writeUInt32,i.prototype.writeBytes=function(o){this.buffer=this.buffer.concat(Array.prototype.slice.call(o,0))},i.prototype.writeString=function(o){var r,a=o.length,c=[];for(r=0;r<a;r++)c.push(o.codePointAt(r));this.writeBytes(c)},i.prototype.writeVarInt=function(o){if(o<0)throw"Cannot write negative variable-length integer";if(o<=127)this.writeUInt8(o);else{var r=o,a=[];for(a.push(r&127),r>>=7;r;){var c=r&127|128;a.push(c),r>>=7}this.writeBytes(a.reverse())}},i.prototype.writeChunk=function(o,r){this.writeString(o),this.writeUInt32(r.length),this.writeBytes(r)},ur=s,ur}var Bc;function Yu(){return Bc||(Bc=1,Bi.parseMidi=gw(),Bi.writeMidi=yw()),Bi}var dr={},_n={},Oc;function Zu(){if(Oc)return _n;Oc=1,Object.defineProperty(_n,"__esModule",{value:!0}),_n.insert=_n.search=void 0;function s(e,n,i){i===void 0&&(i="ticks");var o=0,r=e.length,a=r;if(r>0&&e[r-1][i]<=n)return r-1;for(;o<a;){var c=Math.floor(o+(a-o)/2),l=e[c],h=e[c+1];if(l[i]===n){for(var u=c;u<e.length;u++){var p=e[u];p[i]===n&&(c=u)}return c}else{if(l[i]<n&&h[i]>n)return c;l[i]>n?a=c:l[i]<n&&(o=c+1)}}return-1}_n.search=s;function t(e,n,i){if(i===void 0&&(i="ticks"),e.length){var o=s(e,n[i],i);e.splice(o+1,0,n)}else e.push(n)}return _n.insert=t,_n}var Dc;function Lr(){return Dc||(Dc=1,(function(s){Object.defineProperty(s,"__esModule",{value:!0}),s.Header=s.keySignatureKeys=void 0;var t=Zu(),e=new WeakMap;s.keySignatureKeys=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"];var n=(function(){function i(o){var r=this;if(this.tempos=[],this.timeSignatures=[],this.keySignatures=[],this.meta=[],this.name="",e.set(this,480),o){e.set(this,o.header.ticksPerBeat),o.tracks.forEach(function(c){c.forEach(function(l){l.meta&&(l.type==="timeSignature"?r.timeSignatures.push({ticks:l.absoluteTime,timeSignature:[l.numerator,l.denominator]}):l.type==="setTempo"?r.tempos.push({bpm:6e7/l.microsecondsPerBeat,ticks:l.absoluteTime}):l.type==="keySignature"&&r.keySignatures.push({key:s.keySignatureKeys[l.key+7],scale:l.scale===0?"major":"minor",ticks:l.absoluteTime}))})});var a=0;o.tracks[0].forEach(function(c){a+=c.deltaTime,c.meta&&(c.type==="trackName"?r.name=c.text:(c.type==="text"||c.type==="cuePoint"||c.type==="marker"||c.type==="lyrics")&&r.meta.push({text:c.text,ticks:a,type:c.type}))}),this.update()}}return i.prototype.update=function(){var o=this,r=0,a=0;this.tempos.sort(function(c,l){return c.ticks-l.ticks}),this.tempos.forEach(function(c,l){var h=l>0?o.tempos[l-1].bpm:o.tempos[0].bpm,u=c.ticks/o.ppq-a,p=60/h*u;c.time=p+r,r=c.time,a+=u}),this.timeSignatures.sort(function(c,l){return c.ticks-l.ticks}),this.timeSignatures.forEach(function(c,l){var h=l>0?o.timeSignatures[l-1]:o.timeSignatures[0],u=(c.ticks-h.ticks)/o.ppq,p=u/h.timeSignature[0]/(h.timeSignature[1]/4);h.measures=h.measures||0,c.measures=p+h.measures})},i.prototype.ticksToSeconds=function(o){var r=(0,t.search)(this.tempos,o);if(r!==-1){var a=this.tempos[r],c=a.time,l=(o-a.ticks)/this.ppq;return c+60/a.bpm*l}else{var h=o/this.ppq;return 60/120*h}},i.prototype.ticksToMeasures=function(o){var r=(0,t.search)(this.timeSignatures,o);if(r!==-1){var a=this.timeSignatures[r],c=(o-a.ticks)/this.ppq;return a.measures+c/(a.timeSignature[0]/a.timeSignature[1])/4}else return o/this.ppq/4},Object.defineProperty(i.prototype,"ppq",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),i.prototype.secondsToTicks=function(o){var r=(0,t.search)(this.tempos,o,"time");if(r!==-1){var a=this.tempos[r],c=a.time,l=o-c,h=l/(60/a.bpm);return Math.round(a.ticks+h*this.ppq)}else{var u=o/.5;return Math.round(u*this.ppq)}},i.prototype.toJSON=function(){return{keySignatures:this.keySignatures,meta:this.meta,name:this.name,ppq:this.ppq,tempos:this.tempos.map(function(o){return{bpm:o.bpm,ticks:o.ticks}}),timeSignatures:this.timeSignatures}},i.prototype.fromJSON=function(o){this.name=o.name,this.tempos=o.tempos.map(function(r){return Object.assign({},r)}),this.timeSignatures=o.timeSignatures.map(function(r){return Object.assign({},r)}),this.keySignatures=o.keySignatures.map(function(r){return Object.assign({},r)}),this.meta=o.meta.map(function(r){return Object.assign({},r)}),e.set(this,o.ppq),this.update()},i.prototype.setTempo=function(o){this.tempos=[{bpm:o,ticks:0}],this.update()},i})();s.Header=n})(dr)),dr}var Ts={},pr={},Fc;function Ku(){return Fc||(Fc=1,(function(s){Object.defineProperty(s,"__esModule",{value:!0}),s.ControlChange=s.controlChangeIds=s.controlChangeNames=void 0,s.controlChangeNames={1:"modulationWheel",2:"breath",4:"footController",5:"portamentoTime",7:"volume",8:"balance",10:"pan",64:"sustain",65:"portamentoTime",66:"sostenuto",67:"softPedal",68:"legatoFootswitch",84:"portamentoControl"},s.controlChangeIds=Object.keys(s.controlChangeNames).reduce(function(i,o){return i[s.controlChangeNames[o]]=o,i},{});var t=new WeakMap,e=new WeakMap,n=(function(){function i(o,r){t.set(this,r),e.set(this,o.controllerType),this.ticks=o.absoluteTime,this.value=o.value}return Object.defineProperty(i.prototype,"number",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),Object.defineProperty(i.prototype,"name",{get:function(){return s.controlChangeNames[this.number]?s.controlChangeNames[this.number]:null},enumerable:!1,configurable:!0}),Object.defineProperty(i.prototype,"time",{get:function(){var o=t.get(this);return o.ticksToSeconds(this.ticks)},set:function(o){var r=t.get(this);this.ticks=r.secondsToTicks(o)},enumerable:!1,configurable:!0}),i.prototype.toJSON=function(){return{number:this.number,ticks:this.ticks,time:this.time,value:this.value}},i})();s.ControlChange=n})(pr)),pr}var Ss={},Lc;function bw(){if(Lc)return Ss;Lc=1,Object.defineProperty(Ss,"__esModule",{value:!0}),Ss.createControlChanges=void 0;var s=Ku();function t(){return new Proxy({},{get:function(e,n){if(e[n])return e[n];if(s.controlChangeIds.hasOwnProperty(n))return e[s.controlChangeIds[n]]},set:function(e,n,i){return s.controlChangeIds.hasOwnProperty(n)?e[s.controlChangeIds[n]]=i:e[n]=i,!0}})}return Ss.createControlChanges=t,Ss}var Ms={},zc;function vw(){if(zc)return Ms;zc=1,Object.defineProperty(Ms,"__esModule",{value:!0}),Ms.PitchBend=void 0;var s=new WeakMap,t=(function(){function e(n,i){s.set(this,i),this.ticks=n.absoluteTime,this.value=n.value}return Object.defineProperty(e.prototype,"time",{get:function(){var n=s.get(this);return n.ticksToSeconds(this.ticks)},set:function(n){var i=s.get(this);this.ticks=i.secondsToTicks(n)},enumerable:!1,configurable:!0}),e.prototype.toJSON=function(){return{ticks:this.ticks,time:this.time,value:this.value}},e})();return Ms.PitchBend=t,Ms}var Is={},Fe={},Vc;function xw(){return Vc||(Vc=1,Object.defineProperty(Fe,"__esModule",{value:!0}),Fe.DrumKitByPatchID=Fe.InstrumentFamilyByID=Fe.instrumentByPatchID=void 0,Fe.instrumentByPatchID=["acoustic grand piano","bright acoustic piano","electric grand piano","honky-tonk piano","electric piano 1","electric piano 2","harpsichord","clavi","celesta","glockenspiel","music box","vibraphone","marimba","xylophone","tubular bells","dulcimer","drawbar organ","percussive organ","rock organ","church organ","reed organ","accordion","harmonica","tango accordion","acoustic guitar (nylon)","acoustic guitar (steel)","electric guitar (jazz)","electric guitar (clean)","electric guitar (muted)","overdriven guitar","distortion guitar","guitar harmonics","acoustic bass","electric bass (finger)","electric bass (pick)","fretless bass","slap bass 1","slap bass 2","synth bass 1","synth bass 2","violin","viola","cello","contrabass","tremolo strings","pizzicato strings","orchestral harp","timpani","string ensemble 1","string ensemble 2","synthstrings 1","synthstrings 2","choir aahs","voice oohs","synth voice","orchestra hit","trumpet","trombone","tuba","muted trumpet","french horn","brass section","synthbrass 1","synthbrass 2","soprano sax","alto sax","tenor sax","baritone sax","oboe","english horn","bassoon","clarinet","piccolo","flute","recorder","pan flute","blown bottle","shakuhachi","whistle","ocarina","lead 1 (square)","lead 2 (sawtooth)","lead 3 (calliope)","lead 4 (chiff)","lead 5 (charang)","lead 6 (voice)","lead 7 (fifths)","lead 8 (bass + lead)","pad 1 (new age)","pad 2 (warm)","pad 3 (polysynth)","pad 4 (choir)","pad 5 (bowed)","pad 6 (metallic)","pad 7 (halo)","pad 8 (sweep)","fx 1 (rain)","fx 2 (soundtrack)","fx 3 (crystal)","fx 4 (atmosphere)","fx 5 (brightness)","fx 6 (goblins)","fx 7 (echoes)","fx 8 (sci-fi)","sitar","banjo","shamisen","koto","kalimba","bag pipe","fiddle","shanai","tinkle bell","agogo","steel drums","woodblock","taiko drum","melodic tom","synth drum","reverse cymbal","guitar fret noise","breath noise","seashore","bird tweet","telephone ring","helicopter","applause","gunshot"],Fe.InstrumentFamilyByID=["piano","chromatic percussion","organ","guitar","bass","strings","ensemble","brass","reed","pipe","synth lead","synth pad","synth effects","world","percussive","sound effects"],Fe.DrumKitByPatchID={0:"standard kit",8:"room kit",16:"power kit",24:"electronic kit",25:"tr-808 kit",32:"jazz kit",40:"brush kit",48:"orchestra kit",56:"sound fx kit"}),Fe}var Uc;function _w(){if(Uc)return Is;Uc=1,Object.defineProperty(Is,"__esModule",{value:!0}),Is.Instrument=void 0;var s=xw(),t=new WeakMap,e=(function(){function n(i,o){if(this.number=0,t.set(this,o),this.number=0,i){var r=i.find(function(a){return a.type==="programChange"});r&&(this.number=r.programNumber)}}return Object.defineProperty(n.prototype,"name",{get:function(){return this.percussion?s.DrumKitByPatchID[this.number]:s.instrumentByPatchID[this.number]},set:function(i){var o=s.instrumentByPatchID.indexOf(i);o!==-1&&(this.number=o)},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"family",{get:function(){return this.percussion?"drums":s.InstrumentFamilyByID[Math.floor(this.number/8)]},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"percussion",{get:function(){var i=t.get(this);return i.channel===9},enumerable:!1,configurable:!0}),n.prototype.toJSON=function(){return{family:this.family,number:this.number,name:this.name}},n.prototype.fromJSON=function(i){this.number=i.number},n})();return Is.Instrument=e,Is}var As={},qc;function ww(){if(qc)return As;qc=1,Object.defineProperty(As,"__esModule",{value:!0}),As.Note=void 0;function s(r){var a=Math.floor(r/12)-1;return t(r)+a.toString()}function t(r){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],c=r%12;return a[c]}function e(r){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];return a.indexOf(r)}var n=(function(){var r=/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i,a={cbb:-2,cb:-1,c:0,"c#":1,cx:2,dbb:0,db:1,d:2,"d#":3,dx:4,ebb:2,eb:3,e:4,"e#":5,ex:6,fbb:3,fb:4,f:5,"f#":6,fx:7,gbb:5,gb:6,g:7,"g#":8,gx:9,abb:7,ab:8,a:9,"a#":10,ax:11,bbb:9,bb:10,b:11,"b#":12,bx:13};return function(c){var l=r.exec(c),h=l[1],u=l[2],p=a[h.toLowerCase()];return p+(parseInt(u,10)+1)*12}})(),i=new WeakMap,o=(function(){function r(a,c,l){i.set(this,l),this.midi=a.midi,this.velocity=a.velocity,this.noteOffVelocity=c.velocity,this.ticks=a.ticks,this.durationTicks=c.ticks-a.ticks}return Object.defineProperty(r.prototype,"name",{get:function(){return s(this.midi)},set:function(a){this.midi=n(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"octave",{get:function(){return Math.floor(this.midi/12)-1},set:function(a){var c=a-this.octave;this.midi+=c*12},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"pitch",{get:function(){return t(this.midi)},set:function(a){this.midi=12*(this.octave+1)+e(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"duration",{get:function(){var a=i.get(this);return a.ticksToSeconds(this.ticks+this.durationTicks)-a.ticksToSeconds(this.ticks)},set:function(a){var c=i.get(this),l=c.secondsToTicks(this.time+a);this.durationTicks=l-this.ticks},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"time",{get:function(){var a=i.get(this);return a.ticksToSeconds(this.ticks)},set:function(a){var c=i.get(this);this.ticks=c.secondsToTicks(a)},enumerable:!1,configurable:!0}),Object.defineProperty(r.prototype,"bars",{get:function(){var a=i.get(this);return a.ticksToMeasures(this.ticks)},enumerable:!1,configurable:!0}),r.prototype.toJSON=function(){return{duration:this.duration,durationTicks:this.durationTicks,midi:this.midi,name:this.name,ticks:this.ticks,time:this.time,velocity:this.velocity}},r})();return As.Note=o,As}var jc;function $c(){if(jc)return Ts;jc=1,Object.defineProperty(Ts,"__esModule",{value:!0}),Ts.Track=void 0;var s=Zu(),t=Ku(),e=bw(),n=vw(),i=_w(),o=ww(),r=new WeakMap,a=(function(){function c(l,h){var u=this;if(this.name="",this.notes=[],this.controlChanges=(0,e.createControlChanges)(),this.pitchBends=[],r.set(this,h),l){var p=l.find(function(w){return w.type==="trackName"});this.name=p?p.text:""}if(this.instrument=new i.Instrument(l,this),this.channel=0,l){for(var d=l.filter(function(w){return w.type==="noteOn"}),g=l.filter(function(w){return w.type==="noteOff"}),b=function(){var w=d.shift();m.channel=w.channel;var x=g.findIndex(function(C){return C.noteNumber===w.noteNumber&&C.absoluteTime>=w.absoluteTime});if(x!==-1){var T=g.splice(x,1)[0];m.addNote({durationTicks:T.absoluteTime-w.absoluteTime,midi:w.noteNumber,noteOffVelocity:T.velocity/127,ticks:w.absoluteTime,velocity:w.velocity/127})}},m=this;d.length;)b();var f=l.filter(function(w){return w.type==="controller"});f.forEach(function(w){u.addCC({number:w.controllerType,ticks:w.absoluteTime,value:w.value/127})});var _=l.filter(function(w){return w.type==="pitchBend"});_.forEach(function(w){u.addPitchBend({ticks:w.absoluteTime,value:w.value/Math.pow(2,13)})});var v=l.find(function(w){return w.type==="endOfTrack"});this.endOfTrackTicks=v!==void 0?v.absoluteTime:void 0}}return c.prototype.addNote=function(l){var h=r.get(this),u=new o.Note({midi:0,ticks:0,velocity:1},{ticks:0,velocity:0},h);return Object.assign(u,l),(0,s.insert)(this.notes,u,"ticks"),this},c.prototype.addCC=function(l){var h=r.get(this),u=new t.ControlChange({controllerType:l.number},h);return delete l.number,Object.assign(u,l),Array.isArray(this.controlChanges[u.number])||(this.controlChanges[u.number]=[]),(0,s.insert)(this.controlChanges[u.number],u,"ticks"),this},c.prototype.addPitchBend=function(l){var h=r.get(this),u=new n.PitchBend({},h);return Object.assign(u,l),(0,s.insert)(this.pitchBends,u,"ticks"),this},Object.defineProperty(c.prototype,"duration",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].time+this.notes[this.notes.length-1].duration,h=0;h<this.notes.length-1;h++){var u=this.notes[h].time+this.notes[h].duration;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),Object.defineProperty(c.prototype,"durationTicks",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].ticks+this.notes[this.notes.length-1].durationTicks,h=0;h<this.notes.length-1;h++){var u=this.notes[h].ticks+this.notes[h].durationTicks;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),c.prototype.fromJSON=function(l){var h=this;this.name=l.name,this.channel=l.channel,this.instrument=new i.Instrument(void 0,this),this.instrument.fromJSON(l.instrument),l.endOfTrackTicks!==void 0&&(this.endOfTrackTicks=l.endOfTrackTicks);for(var u in l.controlChanges)l.controlChanges[u]&&l.controlChanges[u].forEach(function(p){h.addCC({number:p.number,ticks:p.ticks,value:p.value})});l.notes.forEach(function(p){h.addNote({durationTicks:p.durationTicks,midi:p.midi,ticks:p.ticks,velocity:p.velocity})})},c.prototype.toJSON=function(){for(var l={},h=0;h<127;h++)this.controlChanges.hasOwnProperty(h)&&(l[h]=this.controlChanges[h].map(function(p){return p.toJSON()}));var u={channel:this.channel,controlChanges:l,pitchBends:this.pitchBends.map(function(p){return p.toJSON()}),instrument:this.instrument.toJSON(),name:this.name,notes:this.notes.map(function(p){return p.toJSON()})};return this.endOfTrackTicks!==void 0&&(u.endOfTrackTicks=this.endOfTrackTicks),u},c})();return Ts.Track=a,Ts}var wn={};function kw(s){var t=[];return Qu(s,t),t}function Qu(s,t){for(var e=0;e<s.length;e++){var n=s[e];Array.isArray(n)?Qu(n,t):t.push(n)}}const Cw=Object.freeze(Object.defineProperty({__proto__:null,flatten:kw},Symbol.toStringTag,{value:"Module"})),Ew=mw(Cw);var Gc;function Tw(){if(Gc)return wn;Gc=1;var s=wn&&wn.__spreadArray||function(f,_,v){if(v||arguments.length===2)for(var w=0,x=_.length,T;w<x;w++)(T||!(w in _))&&(T||(T=Array.prototype.slice.call(_,0,w)),T[w]=_[w]);return f.concat(T||Array.prototype.slice.call(_))};Object.defineProperty(wn,"__esModule",{value:!0}),wn.encode=void 0;var t=Yu(),e=Lr(),n=Ew;function i(f,_){return[{absoluteTime:f.ticks,channel:_,deltaTime:0,noteNumber:f.midi,type:"noteOn",velocity:Math.floor(f.velocity*127)},{absoluteTime:f.ticks+f.durationTicks,channel:_,deltaTime:0,noteNumber:f.midi,type:"noteOff",velocity:Math.floor(f.noteOffVelocity*127)}]}function o(f){return(0,n.flatten)(f.notes.map(function(_){return i(_,f.channel)}))}function r(f,_){return{absoluteTime:f.ticks,channel:_,controllerType:f.number,deltaTime:0,type:"controller",value:Math.floor(f.value*127)}}function a(f){for(var _=[],v=0;v<127;v++)f.controlChanges.hasOwnProperty(v)&&f.controlChanges[v].forEach(function(w){_.push(r(w,f.channel))});return _}function c(f,_){return{absoluteTime:f.ticks,channel:_,deltaTime:0,type:"pitchBend",value:f.value}}function l(f){var _=[];return f.pitchBends.forEach(function(v){_.push(c(v,f.channel))}),_}function h(f){return{absoluteTime:0,channel:f.channel,deltaTime:0,programNumber:f.instrument.number,type:"programChange"}}function u(f){return{absoluteTime:0,deltaTime:0,meta:!0,text:f,type:"trackName"}}function p(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,microsecondsPerBeat:Math.floor(6e7/f.bpm),type:"setTempo"}}function d(f){return{absoluteTime:f.ticks,deltaTime:0,denominator:f.timeSignature[1],meta:!0,metronome:24,numerator:f.timeSignature[0],thirtyseconds:8,type:"timeSignature"}}function g(f){var _=e.keySignatureKeys.indexOf(f.key);return{absoluteTime:f.ticks,deltaTime:0,key:_+7,meta:!0,scale:f.scale==="major"?0:1,type:"keySignature"}}function b(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,text:f.text,type:f.type}}function m(f){var _={header:{format:1,numTracks:f.tracks.length+1,ticksPerBeat:f.header.ppq},tracks:s([s(s(s(s([{absoluteTime:0,deltaTime:0,meta:!0,text:f.header.name,type:"trackName"}],f.header.keySignatures.map(function(v){return g(v)}),!0),f.header.meta.map(function(v){return b(v)}),!0),f.header.tempos.map(function(v){return p(v)}),!0),f.header.timeSignatures.map(function(v){return d(v)}),!0)],f.tracks.map(function(v){return s(s(s([u(v.name),h(v)],o(v),!0),a(v),!0),l(v),!0)}),!0)};return _.tracks=_.tracks.map(function(v){v=v.sort(function(x,T){return x.absoluteTime-T.absoluteTime});var w=0;return v.forEach(function(x){x.deltaTime=x.absoluteTime-w,w=x.absoluteTime,delete x.absoluteTime}),v.push({deltaTime:0,meta:!0,type:"endOfTrack"}),v}),new Uint8Array((0,t.writeMidi)(_))}return wn.encode=m,wn}var Wc;function Sw(){return Wc||(Wc=1,(function(s){var t=xn&&xn.__awaiter||function(u,p,d,g){function b(m){return m instanceof d?m:new d(function(f){f(m)})}return new(d||(d=Promise))(function(m,f){function _(x){try{w(g.next(x))}catch(T){f(T)}}function v(x){try{w(g.throw(x))}catch(T){f(T)}}function w(x){x.done?m(x.value):b(x.value).then(_,v)}w((g=g.apply(u,p||[])).next())})},e=xn&&xn.__generator||function(u,p){var d={label:0,sent:function(){if(m[0]&1)throw m[1];return m[1]},trys:[],ops:[]},g,b,m,f;return f={next:_(0),throw:_(1),return:_(2)},typeof Symbol=="function"&&(f[Symbol.iterator]=function(){return this}),f;function _(w){return function(x){return v([w,x])}}function v(w){if(g)throw new TypeError("Generator is already executing.");for(;d;)try{if(g=1,b&&(m=w[0]&2?b.return:w[0]?b.throw||((m=b.return)&&m.call(b),0):b.next)&&!(m=m.call(b,w[1])).done)return m;switch(b=0,m&&(w=[w[0]&2,m.value]),w[0]){case 0:case 1:m=w;break;case 4:return d.label++,{value:w[1],done:!1};case 5:d.label++,b=w[1],w=[0];continue;case 7:w=d.ops.pop(),d.trys.pop();continue;default:if(m=d.trys,!(m=m.length>0&&m[m.length-1])&&(w[0]===6||w[0]===2)){d=0;continue}if(w[0]===3&&(!m||w[1]>m[0]&&w[1]<m[3])){d.label=w[1];break}if(w[0]===6&&d.label<m[1]){d.label=m[1],m=w;break}if(m&&d.label<m[2]){d.label=m[2],d.ops.push(w);break}m[2]&&d.ops.pop(),d.trys.pop();continue}w=p.call(u,d)}catch(x){w=[6,x],b=0}finally{g=m=0}if(w[0]&5)throw w[1];return{value:w[0]?w[1]:void 0,done:!0}}};Object.defineProperty(s,"__esModule",{value:!0}),s.Header=s.Track=s.Midi=void 0;var n=Yu(),i=Lr(),o=$c(),r=Tw(),a=(function(){function u(p){var d=this,g=null;if(p){var b=p instanceof ArrayBuffer?new Uint8Array(p):p;g=(0,n.parseMidi)(b),g.tracks.forEach(function(m){var f=0;m.forEach(function(_){f+=_.deltaTime,_.absoluteTime=f})}),g.tracks=h(g.tracks)}this.header=new i.Header(g),this.tracks=[],p&&(this.tracks=g.tracks.map(function(m){return new o.Track(m,d.header)}),g.header.format===1&&this.tracks[0].duration===0&&this.tracks.shift())}return u.fromUrl=function(p){return t(this,void 0,void 0,function(){var d,g;return e(this,function(b){switch(b.label){case 0:return[4,fetch(p)];case 1:return d=b.sent(),d.ok?[4,d.arrayBuffer()]:[3,3];case 2:return g=b.sent(),[2,new u(g)];case 3:throw new Error("Could not load '".concat(p,"'"))}})})},Object.defineProperty(u.prototype,"name",{get:function(){return this.header.name},set:function(p){this.header.name=p},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"duration",{get:function(){var p=this.tracks.map(function(d){return d.duration});return Math.max.apply(Math,p)},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"durationTicks",{get:function(){var p=this.tracks.map(function(d){return d.durationTicks});return Math.max.apply(Math,p)},enumerable:!1,configurable:!0}),u.prototype.addTrack=function(){var p=new o.Track(void 0,this.header);return this.tracks.push(p),p},u.prototype.toArray=function(){return(0,r.encode)(this)},u.prototype.toJSON=function(){return{header:this.header.toJSON(),tracks:this.tracks.map(function(p){return p.toJSON()})}},u.prototype.fromJSON=function(p){var d=this;this.header=new i.Header,this.header.fromJSON(p.header),this.tracks=p.tracks.map(function(g){var b=new o.Track(void 0,d.header);return b.fromJSON(g),b})},u.prototype.clone=function(){var p=new u;return p.fromJSON(this.toJSON()),p},u})();s.Midi=a;var c=$c();Object.defineProperty(s,"Track",{enumerable:!0,get:function(){return c.Track}});var l=Lr();Object.defineProperty(s,"Header",{enumerable:!0,get:function(){return l.Header}});function h(u){for(var p=[],d=0;d<u.length;d++)for(var g=p.length,b=new Map,m=Array(16).fill(0),f=0,_=u[d];f<_.length;f++){var v=_[f],w=g,x=v.channel;if(x!==void 0){v.type==="programChange"&&(m[x]=v.programNumber);var T=m[x],C="".concat(T," ").concat(x);b.has(C)?w=b.get(C):(w=g+b.size,b.set(C,w))}p[w]||p.push([]),p[w].push(v)}return p}})(xn)),xn}var Ju=Sw();const Mw=24,Iw=96;function Aw(s){return s<=7?"piano":s<=15?"bells":s<=23?"organ":s<=31?"guitar":s<=39?"bass":s<=47||s<=55?"strings":s<=59||s<=63?"brass":s<=67||s<=71?"woodwind":s<=79?"flute":s<=87?"lead":s<=95?"pad":s<=103?"synth":s<=111?"sitar":s<=119?"bells":"synth"}function Nw(s){return{piano:0,strings:48,bass:33,synth:81,drums:0,organ:19,bells:14,pluck:45,pad:89,lead:80,brass:56,woodwind:71,marimba:12,harp:46,guitar:25,sitar:104,kalimba:108,cello:42,flute:73,choir:52,subbass:38,wobble:86}[s]??0}function Pw(s){var c,l,h;const t=new Ju.Midi,e=((c=s.metadata)==null?void 0:c.tempo)||120;t.header.setTempo(e),(l=s.metadata)!=null&&l.timeSignature&&t.header.timeSignatures.push({ticks:0,timeSignature:[s.metadata.timeSignature.numerator,s.metadata.timeSignature.denominator],measures:0});const n=60/e;for(const u of s.tracks)if(u.instrument==="drums"){const p=t.addTrack();p.name=u.name,p.channel=9;for(const d of u.notes){const g=(d.startBeat-1)*n,b=d.duration*n,m=Math.max(0,Math.min(127,d.pitch));p.addNote({midi:m,time:g,duration:b,velocity:d.velocity/127})}}else{const p=t.addTrack();p.name=u.name,p.instrument.number=Nw(u.instrument);for(const d of u.notes){const g=(d.startBeat-1)*n,b=d.duration*n,m=Math.max(0,Math.min(127,d.pitch));p.addNote({midi:m,time:g,duration:b,velocity:d.velocity/127})}}const i=t.toArray(),o=new Blob([i],{type:"audio/midi"}),r=URL.createObjectURL(o),a=document.createElement("a");a.href=r,a.download=`${((h=s.metadata)==null?void 0:h.title)||"composition"}.mid`,a.click(),URL.revokeObjectURL(r)}async function Rw(s,t,e){var a;const n=await s.arrayBuffer(),i=new Ju.Midi(n),o=((a=i.header.tempos[0])==null?void 0:a.bpm)||120,r=60/o;if(t({type:"set_tempo",bpm:Math.round(o)}),i.header.timeSignatures.length>0){const c=i.header.timeSignatures[0];t({type:"set_time_signature",numerator:c.timeSignature[0],denominator:c.timeSignature[1]})}for(const c of i.tracks){if(c.notes.length===0)continue;const h=c.channel===9?"drums":Aw(c.instrument.number),u=c.name||`${h} ${c.channel+1}`;t({type:"create_track",name:u,instrument:h});const p=await new Promise(b=>{const m=f=>{const _=f.tracks.find(v=>v.name===u&&v.notes.length===0);_&&(e.removeStateListener(m),b(_.id))};e.onStateUpdate(m),setTimeout(()=>{e.removeStateListener(m);const f=e.getComposition(),_=f==null?void 0:f.tracks.find(v=>v.name===u);b((_==null?void 0:_.id)||"")},3e3)});if(!p)continue;const d=c.notes.map(b=>({pitch:Math.max(Mw,Math.min(Iw,b.midi)),startBeat:Math.round((b.time/r+1)*1e4)/1e4,duration:Math.max(.0625,Math.round(b.duration/r*1e4)/1e4),velocity:Math.max(1,Math.min(127,Math.round(b.velocity*127)))})),g=200;for(let b=0;b<d.length;b+=g)t({type:"add_notes",trackId:p,notes:d.slice(b,b+g)})}}const Bw=["I","ii","iii","IV","V","vi","vii"],Ow=["i","ii","III","iv","v","VI","VII"],Dw=["I","ii","iii","IV","V","vi","vii°"],Fw=["i","ii°","III","iv","v","VI","VII"],Lw=[1,2,4],zw=[3,4,5];class Vw{constructor(t,e){y(this,"panelEl");y(this,"gridEl");y(this,"beatInput");y(this,"durationSelect");y(this,"octaveSelect");y(this,"disabledOverlay");y(this,"key",{root:"C",mode:"major"});y(this,"selectedTrackId",null);y(this,"playheadBeat",1);y(this,"send");this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Chord Palette',n.addEventListener("click",()=>this.panelEl.classList.toggle("collapsed")),n.appendChild(i),this.panelEl.appendChild(n);const o=document.createElement("div");o.className="editor-panel-body",o.style.position="relative",this.gridEl=document.createElement("div"),this.gridEl.className="chord-grid",o.appendChild(this.gridEl);const r=document.createElement("div");r.className="chord-controls";const a=document.createElement("div");a.className="chord-control-group";const c=document.createElement("label");c.className="metadata-label",c.textContent="At Beat",this.beatInput=document.createElement("input"),this.beatInput.type="number",this.beatInput.className="editor-input",this.beatInput.style.width="60px",this.beatInput.min="1",this.beatInput.step="1",this.beatInput.value="1",a.appendChild(c),a.appendChild(this.beatInput),r.appendChild(a);const l=document.createElement("div");l.className="chord-control-group";const h=document.createElement("label");h.className="metadata-label",h.textContent="Duration",this.durationSelect=document.createElement("select"),this.durationSelect.className="editor-select";for(const d of Lw){const g=document.createElement("option");g.value=String(d),g.textContent=`${d} beat${d>1?"s":""}`,this.durationSelect.appendChild(g)}this.durationSelect.value="4",l.appendChild(h),l.appendChild(this.durationSelect),r.appendChild(l);const u=document.createElement("div");u.className="chord-control-group";const p=document.createElement("label");p.className="metadata-label",p.textContent="Octave",this.octaveSelect=document.createElement("select"),this.octaveSelect.className="editor-select";for(const d of zw){const g=document.createElement("option");g.value=String(d),g.textContent=String(d),this.octaveSelect.appendChild(g)}this.octaveSelect.value="4",u.appendChild(p),u.appendChild(this.octaveSelect),r.appendChild(u),o.appendChild(r),this.disabledOverlay=document.createElement("div"),this.disabledOverlay.className="chord-disabled-overlay",this.disabledOverlay.textContent="Select a track to insert chords",o.appendChild(this.disabledOverlay),this.panelEl.appendChild(o),t.appendChild(this.panelEl),this.renderGrid(),this.updateDisabledState()}setKey(t){t.root===this.key.root&&t.mode===this.key.mode||(this.key=t,this.renderGrid())}setSelectedTrack(t){this.selectedTrackId=t,this.updateDisabledState()}setPlayheadBeat(t){this.playheadBeat=t,this.beatInput.value=String(Math.max(1,Math.floor(t)))}updateDisabledState(){const t=!this.selectedTrackId;this.disabledOverlay.style.display=t?"flex":"none",this.gridEl.style.pointerEvents=t?"none":"auto",this.gridEl.style.opacity=t?"0.3":"1"}renderGrid(){this.gridEl.innerHTML="";const t=this.key.mode==="major"?Bw:Ow,e=this.key.mode==="major"?Dw:Fw;for(let n=0;n<7;n++){const i=jn(t[n],this.key),o=document.createElement("button");o.className="chord-btn",o.title=`${i.root} ${i.quality}`;const r=document.createElement("div");r.className="chord-btn-name",r.textContent=i.root,i.quality==="minor"?r.textContent+="m":i.quality==="diminished"&&(r.textContent+="dim");const a=document.createElement("div");a.className="chord-btn-numeral",a.textContent=e[n],o.appendChild(r),o.appendChild(a),o.addEventListener("click",()=>this.insertChord(t[n])),this.gridEl.appendChild(o)}}insertChord(t){if(!this.selectedTrackId)return;const e=parseInt(this.octaveSelect.value,10),n=parseInt(this.durationSelect.value,10),i=parseFloat(this.beatInput.value)||this.playheadBeat,r=lu(this.key,{voicingType:"close",chord:t,octave:e}).map(a=>({pitch:a,startBeat:i,duration:n,velocity:80}));this.send({type:"add_notes",trackId:this.selectedTrackId,notes:r}),this.beatInput.value=String(i+n)}}const Uw=["rock","jazz","funk","latin","electronic","hip-hop","reggae","bossa-nova","halftime"],qw=["walking","root-fifth","arpeggio","pedal","octave"],jw=["arch","ascending","descending","wave","plateau","valley","random"],$w=["sparse","moderate","dense","very-dense"],Gw=["pad-sustain","drone","shimmer","evolving-chord","granular"],Ww=["bass","subbass"],Hw=["pad","strings","organ","choir"];function Xw(s){return s==="drums"?"drums":Ww.includes(s)?"bass":Hw.includes(s)?"texture":"melodic"}function Yw(s,t,e){const n=s.mode==="major"?["I","IV","V","I"]:["i","iv","v","i"],i=Math.max(1,Math.floor(e/4)),o=[];for(let r=0;r<4;r++){const a=t+r*i;if(a>=t+e)break;const c=jn(n[r],s);o.push({chord:{root:c.root,quality:c.quality},startBeat:a,duration:i})}return o}class Zw{constructor(t){y(this,"el");y(this,"controlsEl");y(this,"send");y(this,"track",null);y(this,"composition",null);y(this,"category","melodic");y(this,"startBeatInput");y(this,"endBeatInput");y(this,"drumGenreSelect");y(this,"drumEnergyInput");y(this,"drumSwingInput");y(this,"bassStyleBtns",[]);y(this,"selectedBassStyle","root-fifth");y(this,"contourBtns",[]);y(this,"selectedContour","arch");y(this,"densityBtns",[]);y(this,"selectedDensity","moderate");y(this,"textureBtns",[]);y(this,"selectedTexture","pad-sustain");this.send=t,this.el=document.createElement("div"),this.el.className="gen-toolbar",this.el.style.display="none",this.controlsEl=document.createElement("div"),this.controlsEl.className="gen-toolbar-controls",this.el.appendChild(this.controlsEl)}getElement(){return this.el}setTrack(t){if(this.track=t,!t){this.el.style.display="none";return}this.category=Xw(t.instrument),this.el.style.display="flex",this.buildControls()}setComposition(t){this.composition=t,this.updateBeatRange()}updateBeatRange(){if(!this.composition||!this.startBeatInput)return;const t=this.getTotalBeats();this.endBeatInput.value=String(t),this.endBeatInput.max=String(t+64)}getTotalBeats(){if(!this.composition)return 64;let t=64;for(const e of this.composition.tracks)for(const n of e.notes)t=Math.max(t,n.startBeat+n.duration);if(this.composition.sections)for(const e of this.composition.sections)t=Math.max(t,e.endBeat);return Math.ceil(t)}buildControls(){this.controlsEl.innerHTML="";const t=document.createElement("span");t.className="gen-toolbar-label";const e={drums:"Drums",bass:"Bass",melodic:"Melody",texture:"Texture"};switch(t.textContent=e[this.category],this.controlsEl.appendChild(t),this.category){case"drums":this.buildDrumControls();break;case"bass":this.buildBassControls();break;case"melodic":this.buildMelodyControls();break;case"texture":this.buildTextureControls();break}const n=document.createElement("div");n.className="gen-toolbar-sep",this.controlsEl.appendChild(n),this.startBeatInput=document.createElement("input"),this.startBeatInput.type="number",this.startBeatInput.className="editor-input gen-beat-input",this.startBeatInput.min="1",this.startBeatInput.value="1",this.startBeatInput.title="Start beat";const i=document.createElement("span");i.textContent="–",i.style.color="rgba(196,164,65,0.4)",this.endBeatInput=document.createElement("input"),this.endBeatInput.type="number",this.endBeatInput.className="editor-input gen-beat-input",this.endBeatInput.min="1",this.endBeatInput.value=String(this.getTotalBeats()),this.endBeatInput.title="End beat",this.controlsEl.appendChild(this.startBeatInput),this.controlsEl.appendChild(i),this.controlsEl.appendChild(this.endBeatInput);const o=document.createElement("button");o.className="editor-btn primary gen-btn",o.textContent="Generate",o.addEventListener("click",()=>this.generate()),this.controlsEl.appendChild(o);const r=document.createElement("button");r.className="editor-btn gen-btn",r.textContent="🎲",r.title="Re-roll (generate with different random seed)",r.addEventListener("click",()=>{const a=parseFloat(this.startBeatInput.value)||1;this.startBeatInput.value=String(a+.001),this.generate(),this.startBeatInput.value=String(a)}),this.controlsEl.appendChild(r)}buildDrumControls(){this.drumGenreSelect=document.createElement("select"),this.drumGenreSelect.className="editor-select";for(const n of Uw){const i=document.createElement("option");i.value=n,i.textContent=n.charAt(0).toUpperCase()+n.slice(1),this.drumGenreSelect.appendChild(i)}this.controlsEl.appendChild(this.drumGenreSelect);const t=this.createSliderGroup("Energy",0,100,50);this.drumEnergyInput=t.input,this.controlsEl.appendChild(t.el);const e=this.createSliderGroup("Swing",0,100,0);this.drumSwingInput=e.input,this.controlsEl.appendChild(e.el)}buildBassControls(){this.bassStyleBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const e of qw){const n=document.createElement("button");n.className="gen-pill"+(e===this.selectedBassStyle?" active":""),n.textContent=e.replace("-","+"),n.addEventListener("click",()=>{this.selectedBassStyle=e,this.bassStyleBtns.forEach(i=>i.classList.remove("active")),n.classList.add("active")}),this.bassStyleBtns.push(n),t.appendChild(n)}this.controlsEl.appendChild(t)}buildMelodyControls(){this.contourBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const n of jw){const i=document.createElement("button");i.className="gen-pill"+(n===this.selectedContour?" active":""),i.textContent=n.charAt(0).toUpperCase()+n.slice(1),i.addEventListener("click",()=>{this.selectedContour=n,this.contourBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.contourBtns.push(i),t.appendChild(i)}this.controlsEl.appendChild(t),this.densityBtns=[];const e=document.createElement("div");e.className="gen-pill-group";for(const n of $w){const i=document.createElement("button");i.className="gen-pill small"+(n===this.selectedDensity?" active":""),i.textContent=n.charAt(0).toUpperCase()+n.slice(1).replace("-"," "),i.addEventListener("click",()=>{this.selectedDensity=n,this.densityBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.densityBtns.push(i),e.appendChild(i)}this.controlsEl.appendChild(e)}buildTextureControls(){this.textureBtns=[];const t=document.createElement("div");t.className="gen-pill-group";for(const e of Gw){const n=e.replace("-"," ").replace(/\b\w/g,o=>o.toUpperCase()),i=document.createElement("button");i.className="gen-pill"+(e===this.selectedTexture?" active":""),i.textContent=n,i.addEventListener("click",()=>{this.selectedTexture=e,this.textureBtns.forEach(o=>o.classList.remove("active")),i.classList.add("active")}),this.textureBtns.push(i),t.appendChild(i)}this.controlsEl.appendChild(t)}createSliderGroup(t,e,n,i){const o=document.createElement("div");o.className="gen-slider-group";const r=document.createElement("span");r.className="gen-slider-label",r.textContent=t;const a=document.createElement("input");return a.type="range",a.className="gen-slider",a.min=String(e),a.max=String(n),a.value=String(i),o.appendChild(r),o.appendChild(a),{el:o,input:a}}getKey(){var t,e;return((e=(t=this.composition)==null?void 0:t.metadata)==null?void 0:e.key)??{root:"C",mode:"major"}}getHarmonicRhythm(t,e){var i;const n=(i=this.composition)==null?void 0:i.blueprint;if(n!=null&&n.harmonicRhythm&&n.harmonicRhythm.length>0){const o=t+e;return n.harmonicRhythm.filter(r=>r.startBeat+r.duration>t&&r.startBeat<o)}return Yw(this.getKey(),t,e)}generate(){if(!this.track)return;const t=parseFloat(this.startBeatInput.value)||1,n=(parseFloat(this.endBeatInput.value)||t+32)-t;if(n<=0)return;const i=this.getKey(),o=this.getHarmonicRhythm(t,n);let r;switch(this.category){case"drums":{const c=parseInt(this.drumEnergyInput.value,10)/100,l=parseInt(this.drumSwingInput.value,10);r=La({genre:this.drumGenreSelect.value,startBeat:t,beats:n,energy:c,swing:l,fillFrequency:c>.5?.5:0});break}case"bass":{r=Fa(i,o,{style:this.selectedBassStyle,startBeat:t,beats:n,octave:2});break}case"melodic":{const c=o.map(l=>{const h=typeof l.chord=="string"?jn(l.chord,i):l.chord;return{startBeat:l.startBeat,pitches:ln(h.root,h.quality,4)}});r=Da(i,{contour:this.selectedContour,startBeat:t,beats:n,rhythmDensity:this.selectedDensity,octave:4},c);break}case"texture":{r=Oa(i,o,{type:this.selectedTexture,startBeat:t,beats:n,octave:4,density:.5});break}default:return}if(r.length===0)return;const a=200;for(let c=0;c<r.length;c+=a)this.send({type:"add_notes",trackId:this.track.id,notes:r.slice(c,c+a).map(l=>({pitch:l.pitch,startBeat:l.startBeat,duration:l.duration,velocity:l.velocity}))})}}const Kw=["Jazz","Electronic","Ambient","Rock","Classical","Hip-Hop","World"],Qw=["Calm","Neutral","Energetic"],Hc=[{label:"Short",beats:32},{label:"Medium",beats:64},{label:"Long",beats:128},{label:"Epic",beats:192}],Jw=["pad","strings","organ","choir"],t2=["bass","subbass"];function e2(s,t,e){const n=s.mode==="major"?["I","IV","V","I"]:["i","iv","v","i"],i=Math.max(1,Math.floor(e/4)),o=[];for(let r=0;r<4;r++){const a=t+r*i;if(a>=t+e)break;const c=jn(n[r],s);o.push({chord:{root:c.root,quality:c.quality},startBeat:a,duration:i})}return o}class n2{constructor(t,e,n){y(this,"overlay");y(this,"send");y(this,"state");y(this,"onComplete");y(this,"selectedGenre","Jazz");y(this,"selectedMood","Neutral");y(this,"selectedDuration",64);y(this,"genreBtns",[]);y(this,"moodBtns",[]);y(this,"durationBtns",[]);y(this,"createBtn");y(this,"statusEl");this.send=t,this.state=e,this.onComplete=n,this.overlay=document.createElement("div"),this.overlay.className="qs-overlay",this.overlay.style.display="none",this.overlay.addEventListener("click",c=>{c.target===this.overlay&&this.close()});const i=document.createElement("div");i.className="qs-modal";const o=document.createElement("div");o.className="qs-title",o.textContent="Quick Start",i.appendChild(o);const r=document.createElement("div");r.className="qs-subtitle",r.textContent="Generate a full composition with one click",i.appendChild(r),i.appendChild(this.buildSection("Genre",Kw,"genre")),i.appendChild(this.buildSection("Mood",Qw,"mood")),i.appendChild(this.buildSection("Duration",Hc.map(c=>`${c.label} (${c.beats})`),"duration")),this.statusEl=document.createElement("div"),this.statusEl.className="qs-status",i.appendChild(this.statusEl),this.createBtn=document.createElement("button"),this.createBtn.className="editor-btn primary qs-create-btn",this.createBtn.textContent="Create",this.createBtn.addEventListener("click",()=>this.create()),i.appendChild(this.createBtn);const a=document.createElement("button");a.className="qs-close",a.textContent="×",a.addEventListener("click",()=>this.close()),i.appendChild(a),this.overlay.appendChild(i)}getElement(){return this.overlay}open(){this.overlay.style.display="flex",this.statusEl.textContent="",this.createBtn.disabled=!1,this.createBtn.textContent="Create"}close(){this.overlay.style.display="none"}buildSection(t,e,n){const i=document.createElement("div");i.className="qs-section";const o=document.createElement("div");o.className="qs-label",o.textContent=t,i.appendChild(o);const r=document.createElement("div");r.className="qs-pill-row";const a=[];for(let c=0;c<e.length;c++){const l=document.createElement("button");l.className="gen-pill large",l.textContent=e[c],(n==="genre"&&e[c]===this.selectedGenre||n==="mood"&&e[c]===this.selectedMood||n==="duration"&&c===1)&&l.classList.add("active"),l.addEventListener("click",()=>{a.forEach(u=>u.classList.remove("active")),l.classList.add("active"),n==="genre"?this.selectedGenre=e[c]:n==="mood"?this.selectedMood=e[c]:n==="duration"&&(this.selectedDuration=Hc[c].beats)}),a.push(l),r.appendChild(l)}return n==="genre"?this.genreBtns=a:n==="mood"?this.moodBtns=a:n==="duration"&&(this.durationBtns=a),i.appendChild(r),i}async create(){this.createBtn.disabled=!0,this.createBtn.textContent="Creating...",this.statusEl.textContent="Generating arrangement...";try{const t=this.selectedGenre.toLowerCase(),e=b1(t,this.selectedDuration,this.selectedMood.toLowerCase());this.send({type:"new_composition"}),await this.waitForState(),this.send({type:"set_title",title:`${this.selectedGenre} ${this.selectedMood}`}),this.send({type:"set_tempo",bpm:e.tempo}),this.send({type:"set_key",root:e.key.root,mode:e.key.mode}),this.send({type:"set_theme",themeId:e.theme}),this.send({type:"set_visualization_mode",mode:e.visualizationMode}),this.statusEl.textContent="Adding sections...";for(let i=0;i<e.sections.length;i++){const o=e.sections[i];this.send({type:"add_section",section:{name:`${o.type.charAt(0).toUpperCase()+o.type.slice(1)} ${i+1}`,type:o.type,startBeat:o.startBeat,endBeat:o.endBeat,energyLevel:o.energy}})}const n=e2(e.key,1,this.selectedDuration);for(let i=0;i<e.instruments.length;i++){const o=e.instruments[i];this.statusEl.textContent=`Creating ${o} track (${i+1}/${e.instruments.length})...`;const r=o.charAt(0).toUpperCase()+o.slice(1);this.send({type:"create_track",name:r,instrument:o});const a=await this.waitForTrack(r);if(!a)continue;this.statusEl.textContent=`Generating ${o} notes...`;const c=this.generateNotesForInstrument(o,e.key,n,1,this.selectedDuration),l=200;for(let h=0;h<c.length;h+=l)this.send({type:"add_notes",trackId:a,notes:c.slice(h,h+l).map(u=>({pitch:u.pitch,startBeat:u.startBeat,duration:u.duration,velocity:u.velocity}))})}this.statusEl.textContent="Done!",setTimeout(()=>{this.close(),this.onComplete()},500)}catch(t){this.statusEl.textContent=`Error: ${t instanceof Error?t.message:String(t)}`,this.createBtn.disabled=!1,this.createBtn.textContent="Retry"}}generateNotesForInstrument(t,e,n,i,o){if(t==="drums")return La({genre:{jazz:"jazz",electronic:"electronic",ambient:"bossa-nova",rock:"rock",classical:"bossa-nova","hip-hop":"hip-hop",world:"latin"}[this.selectedGenre.toLowerCase()]??"rock",startBeat:i,beats:o,energy:this.selectedMood==="Energetic"?.8:this.selectedMood==="Calm"?.3:.5,swing:this.selectedGenre.toLowerCase()==="jazz"?40:0,fillFrequency:.3});if(t2.includes(t))return Fa(e,n,{style:"root-fifth",startBeat:i,beats:o,octave:2});if(Jw.includes(t))return Oa(e,n,{type:"pad-sustain",startBeat:i,beats:o,octave:4,density:.5});const r=n.map(a=>{const c=typeof a.chord=="string"?jn(a.chord,e):a.chord;return{startBeat:a.startBeat,pitches:ln(c.root,c.quality,4)}});return Da(e,{contour:"arch",startBeat:i,beats:o,rhythmDensity:"moderate",octave:4},r)}waitForState(){return new Promise(t=>{const e=()=>{this.state.removeStateListener(e),t()};this.state.onStateUpdate(e),setTimeout(()=>{this.state.removeStateListener(e),t()},2e3)})}waitForTrack(t){return new Promise(e=>{const n=i=>{const o=i.tracks.find(r=>r.name===t&&r.notes.length===0);o&&(this.state.removeStateListener(n),e(o.id))};this.state.onStateUpdate(n),setTimeout(()=>{this.state.removeStateListener(n);const i=this.state.getComposition(),o=i==null?void 0:i.tracks.find(r=>r.name===t);e((o==null?void 0:o.id)||"")},3e3)})}}const td=[{id:"jazz-lick",name:"Jazz Lick",category:"melody",icon:"♫",color:"#f59e0b",instrument:"piano",notes:[{pitchOffset:0,beatOffset:0,duration:.5,velocity:90},{pitchOffset:3,beatOffset:.5,duration:.25,velocity:80},{pitchOffset:5,beatOffset:.75,duration:.25,velocity:85},{pitchOffset:7,beatOffset:1,duration:.5,velocity:95},{pitchOffset:5,beatOffset:1.5,duration:.5,velocity:75},{pitchOffset:3,beatOffset:2,duration:.25,velocity:80},{pitchOffset:0,beatOffset:2.25,duration:.75,velocity:90}]},{id:"rising-phrase",name:"Rising Phrase",category:"melody",icon:"↗",color:"#22d3ee",instrument:"synth",notes:[{pitchOffset:0,beatOffset:0,duration:.5,velocity:75},{pitchOffset:2,beatOffset:.5,duration:.5,velocity:80},{pitchOffset:4,beatOffset:1,duration:.5,velocity:85},{pitchOffset:5,beatOffset:1.5,duration:.5,velocity:90},{pitchOffset:7,beatOffset:2,duration:1,velocity:100}]},{id:"falling-melody",name:"Falling Melody",category:"melody",icon:"↘",color:"#a855f7",instrument:"bells",notes:[{pitchOffset:12,beatOffset:0,duration:.5,velocity:95},{pitchOffset:10,beatOffset:.5,duration:.5,velocity:90},{pitchOffset:7,beatOffset:1,duration:.75,velocity:85},{pitchOffset:5,beatOffset:1.75,duration:.5,velocity:80},{pitchOffset:0,beatOffset:2.25,duration:1.75,velocity:75}]},{id:"call-response",name:"Call & Response",category:"melody",icon:"⇄",color:"#ef4444",instrument:"lead",notes:[{pitchOffset:7,beatOffset:0,duration:.5,velocity:95},{pitchOffset:5,beatOffset:.5,duration:.5,velocity:90},{pitchOffset:0,beatOffset:1,duration:.5,velocity:85},{pitchOffset:0,beatOffset:2,duration:.5,velocity:80},{pitchOffset:2,beatOffset:2.5,duration:.5,velocity:85},{pitchOffset:4,beatOffset:3,duration:1,velocity:90}]},{id:"four-on-floor",name:"Four on Floor",category:"rhythm",icon:"⬤",color:"#ef4444",instrument:"drums",notes:[{pitchOffset:-24,beatOffset:0,duration:.25,velocity:110},{pitchOffset:-24,beatOffset:1,duration:.25,velocity:105},{pitchOffset:-24,beatOffset:2,duration:.25,velocity:110},{pitchOffset:-24,beatOffset:3,duration:.25,velocity:105},{pitchOffset:12,beatOffset:.5,duration:.25,velocity:60},{pitchOffset:12,beatOffset:1.5,duration:.25,velocity:60},{pitchOffset:12,beatOffset:2.5,duration:.25,velocity:60},{pitchOffset:12,beatOffset:3.5,duration:.25,velocity:60},{pitchOffset:0,beatOffset:1,duration:.25,velocity:95},{pitchOffset:0,beatOffset:3,duration:.25,velocity:95}]},{id:"snare-fill",name:"Snare Fill",category:"rhythm",icon:"↻",color:"#fb923c",instrument:"drums",notes:[{pitchOffset:0,beatOffset:0,duration:.25,velocity:80},{pitchOffset:0,beatOffset:.25,duration:.25,velocity:85},{pitchOffset:0,beatOffset:.5,duration:.25,velocity:90},{pitchOffset:0,beatOffset:.75,duration:.25,velocity:100},{pitchOffset:0,beatOffset:1,duration:.25,velocity:105},{pitchOffset:0,beatOffset:1.25,duration:.25,velocity:110},{pitchOffset:-24,beatOffset:1.5,duration:.5,velocity:120}]},{id:"syncopated-beat",name:"Syncopated Beat",category:"rhythm",icon:"⟡",color:"#f97316",instrument:"drums",notes:[{pitchOffset:-24,beatOffset:0,duration:.25,velocity:110},{pitchOffset:12,beatOffset:.25,duration:.25,velocity:65},{pitchOffset:0,beatOffset:.75,duration:.25,velocity:90},{pitchOffset:-24,beatOffset:1.25,duration:.25,velocity:100},{pitchOffset:12,beatOffset:1.5,duration:.25,velocity:65},{pitchOffset:0,beatOffset:2,duration:.25,velocity:95},{pitchOffset:-24,beatOffset:2.5,duration:.25,velocity:105},{pitchOffset:12,beatOffset:3,duration:.25,velocity:60},{pitchOffset:0,beatOffset:3.5,duration:.25,velocity:85}]},{id:"bass-groove",name:"Bass Groove",category:"bass",icon:"≡",color:"#3b82f6",instrument:"bass",notes:[{pitchOffset:0,beatOffset:0,duration:.75,velocity:100},{pitchOffset:0,beatOffset:1,duration:.25,velocity:80},{pitchOffset:-2,beatOffset:1.5,duration:.5,velocity:85},{pitchOffset:0,beatOffset:2,duration:.75,velocity:100},{pitchOffset:5,beatOffset:3,duration:.5,velocity:90},{pitchOffset:3,beatOffset:3.5,duration:.5,velocity:85}]},{id:"walking-bass",name:"Walking Bass",category:"bass",icon:"🎵",color:"#2563eb",instrument:"bass",notes:[{pitchOffset:0,beatOffset:0,duration:1,velocity:95},{pitchOffset:2,beatOffset:1,duration:1,velocity:85},{pitchOffset:4,beatOffset:2,duration:1,velocity:90},{pitchOffset:5,beatOffset:3,duration:1,velocity:85}]},{id:"octave-bounce",name:"Octave Bounce",category:"bass",icon:"⇕",color:"#4338ca",instrument:"subbass",notes:[{pitchOffset:0,beatOffset:0,duration:.5,velocity:110},{pitchOffset:12,beatOffset:.5,duration:.5,velocity:80},{pitchOffset:0,beatOffset:1,duration:.5,velocity:105},{pitchOffset:12,beatOffset:1.5,duration:.5,velocity:80},{pitchOffset:0,beatOffset:2,duration:.5,velocity:110},{pitchOffset:12,beatOffset:2.5,duration:.5,velocity:80},{pitchOffset:5,beatOffset:3,duration:.5,velocity:100},{pitchOffset:17,beatOffset:3.5,duration:.5,velocity:75}]},{id:"harp-glissando",name:"Harp Glissando",category:"fill",icon:"✨",color:"#e879f9",instrument:"harp",notes:[{pitchOffset:0,beatOffset:0,duration:1.5,velocity:60},{pitchOffset:2,beatOffset:.1,duration:1.4,velocity:65},{pitchOffset:4,beatOffset:.2,duration:1.3,velocity:70},{pitchOffset:5,beatOffset:.3,duration:1.2,velocity:75},{pitchOffset:7,beatOffset:.4,duration:1.1,velocity:80},{pitchOffset:9,beatOffset:.5,duration:1,velocity:85},{pitchOffset:11,beatOffset:.6,duration:.9,velocity:90},{pitchOffset:12,beatOffset:.7,duration:1.3,velocity:95}]},{id:"pad-swell",name:"Pad Swell",category:"texture",icon:"☁",color:"#a855f7",instrument:"pad",notes:[{pitchOffset:0,beatOffset:0,duration:4,velocity:40},{pitchOffset:4,beatOffset:0,duration:4,velocity:35},{pitchOffset:7,beatOffset:0,duration:4,velocity:35},{pitchOffset:12,beatOffset:0,duration:4,velocity:30}]},{id:"choir-aah",name:"Choir Aah",category:"texture",icon:"☆",color:"#f9a8d4",instrument:"choir",notes:[{pitchOffset:0,beatOffset:0,duration:3,velocity:55},{pitchOffset:4,beatOffset:.5,duration:2.5,velocity:50},{pitchOffset:7,beatOffset:1,duration:2,velocity:50},{pitchOffset:12,beatOffset:1.5,duration:1.5,velocity:45}]},{id:"bell-chime",name:"Bell Chime",category:"fill",icon:"🔔",color:"#a3e635",instrument:"bells",notes:[{pitchOffset:12,beatOffset:0,duration:2,velocity:80},{pitchOffset:19,beatOffset:.5,duration:1.5,velocity:70},{pitchOffset:24,beatOffset:1,duration:1,velocity:60}]},{id:"string-tremolo",name:"String Tremolo",category:"texture",icon:"≈",color:"#8b5cf6",instrument:"strings",notes:[{pitchOffset:0,beatOffset:0,duration:.25,velocity:60},{pitchOffset:0,beatOffset:.25,duration:.25,velocity:50},{pitchOffset:0,beatOffset:.5,duration:.25,velocity:60},{pitchOffset:0,beatOffset:.75,duration:.25,velocity:50},{pitchOffset:0,beatOffset:1,duration:.25,velocity:65},{pitchOffset:0,beatOffset:1.25,duration:.25,velocity:55},{pitchOffset:0,beatOffset:1.5,duration:.25,velocity:70},{pitchOffset:0,beatOffset:1.75,duration:.25,velocity:60}]},{id:"kalimba-pattern",name:"Kalimba Pattern",category:"melody",icon:"❀",color:"#2dd4bf",instrument:"kalimba",notes:[{pitchOffset:12,beatOffset:0,duration:.5,velocity:85},{pitchOffset:7,beatOffset:.5,duration:.5,velocity:75},{pitchOffset:5,beatOffset:1,duration:.5,velocity:80},{pitchOffset:12,beatOffset:1.5,duration:.5,velocity:85},{pitchOffset:9,beatOffset:2,duration:.5,velocity:75},{pitchOffset:7,beatOffset:2.5,duration:.5,velocity:80},{pitchOffset:5,beatOffset:3,duration:.5,velocity:85},{pitchOffset:0,beatOffset:3.5,duration:.5,velocity:90}]},{id:"arpeggio-up",name:"Arpeggio Up",category:"melody",icon:"⬆",color:"#06b6d4",instrument:"pluck",notes:[{pitchOffset:0,beatOffset:0,duration:.25,velocity:80},{pitchOffset:4,beatOffset:.25,duration:.25,velocity:80},{pitchOffset:7,beatOffset:.5,duration:.25,velocity:85},{pitchOffset:12,beatOffset:.75,duration:.25,velocity:85},{pitchOffset:16,beatOffset:1,duration:.25,velocity:90},{pitchOffset:19,beatOffset:1.25,duration:.25,velocity:90},{pitchOffset:24,beatOffset:1.5,duration:.5,velocity:95}]},{id:"power-chord",name:"Power Chord",category:"fill",icon:"⚡",color:"#ef4444",instrument:"guitar",notes:[{pitchOffset:0,beatOffset:0,duration:2,velocity:110},{pitchOffset:7,beatOffset:0,duration:2,velocity:105},{pitchOffset:12,beatOffset:0,duration:2,velocity:100}]},{id:"flute-trill",name:"Flute Trill",category:"fill",icon:"∿",color:"#67e8f9",instrument:"flute",notes:[{pitchOffset:12,beatOffset:0,duration:.125,velocity:75},{pitchOffset:14,beatOffset:.125,duration:.125,velocity:70},{pitchOffset:12,beatOffset:.25,duration:.125,velocity:75},{pitchOffset:14,beatOffset:.375,duration:.125,velocity:70},{pitchOffset:12,beatOffset:.5,duration:.125,velocity:80},{pitchOffset:14,beatOffset:.625,duration:.125,velocity:75},{pitchOffset:12,beatOffset:.75,duration:.25,velocity:85}]},{id:"wobble-drop",name:"Wobble Drop",category:"bass",icon:"⌇",color:"#4ade80",instrument:"wobble",notes:[{pitchOffset:0,beatOffset:0,duration:1,velocity:120},{pitchOffset:0,beatOffset:1,duration:.5,velocity:110},{pitchOffset:-5,beatOffset:1.5,duration:.5,velocity:115},{pitchOffset:0,beatOffset:2,duration:1,velocity:120},{pitchOffset:3,beatOffset:3,duration:.5,velocity:105},{pitchOffset:0,beatOffset:3.5,duration:.5,velocity:110}]}];function s2(s){return td.filter(t=>t.category===s)}function i2(){return["melody","rhythm","bass","texture","fill"]}const zr=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Xc(s,t){const e=zr.indexOf(s.replace("b",""));return s.includes("b")?(zr.indexOf(s.replace("b",""))-1+12)%12+(t+1)*12:e+(t+1)*12}class o2{constructor(t,e){y(this,"container");y(this,"panelEl");y(this,"send");y(this,"currentKey",{root:"C",mode:"major"});y(this,"currentTrackId",null);y(this,"previewSynth",null);y(this,"selectedCategory","melody");this.container=t,this.send=e,this.injectStyles(),this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Sound Stickers',n.addEventListener("click",()=>this.toggle()),n.appendChild(i),this.panelEl.appendChild(n);const o=document.createElement("div");o.className="editor-panel-body";const r=document.createElement("div");r.className="sticker-tabs";for(const c of i2()){const l=document.createElement("button");l.className="sticker-tab",c===this.selectedCategory&&l.classList.add("sticker-tab-active"),l.textContent=c.charAt(0).toUpperCase()+c.slice(1),l.addEventListener("click",()=>{this.selectedCategory=c,r.querySelectorAll(".sticker-tab").forEach(h=>h.classList.remove("sticker-tab-active")),l.classList.add("sticker-tab-active"),this.renderStickers(a)}),r.appendChild(l)}o.appendChild(r);const a=document.createElement("div");a.className="sticker-grid",this.renderStickers(a),o.appendChild(a),this.panelEl.appendChild(o),this.container.appendChild(this.panelEl),this.panelEl.classList.add("collapsed")}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}setKey(t){this.currentKey=t}setTrackId(t){this.currentTrackId=t}renderStickers(t){t.innerHTML="";const e=s2(this.selectedCategory);for(const n of e){const i=this.createStickerElement(n);t.appendChild(i)}}createStickerElement(t){const e=document.createElement("div");return e.className="sticker-item",e.draggable=!0,e.style.borderColor=t.color+"40",e.innerHTML=`
      <span class="sticker-icon" style="color: ${t.color}">${t.icon}</span>
      <span class="sticker-name">${t.name}</span>
    `,e.addEventListener("mouseenter",()=>{e.style.borderColor=t.color+"80",e.style.background=t.color+"10"}),e.addEventListener("mouseleave",()=>{e.style.borderColor=t.color+"40",e.style.background=""}),e.addEventListener("click",()=>this.previewSticker(t)),e.addEventListener("dblclick",()=>{this.currentTrackId&&this.placeSticker(t,this.currentTrackId,1)}),e.addEventListener("dragstart",n=>{var i;(i=n.dataTransfer)==null||i.setData("application/x-sticker-id",t.id),e.classList.add("sticker-dragging")}),e.addEventListener("dragend",()=>{e.classList.remove("sticker-dragging")}),e}placeSticker(t,e,n){const i=Xc(this.currentKey.root,4),o=t.notes.map(r=>({pitch:Math.max(0,Math.min(127,i+r.pitchOffset)),startBeat:n+r.beatOffset,duration:r.duration,velocity:r.velocity}));this.send({type:"add_notes",trackId:e,notes:o})}getStickerById(t){return td.find(e=>e.id===t)}previewSticker(t){this.previewSynth||(this.previewSynth=new rt(mn,{oscillator:{type:"triangle"},envelope:{attack:.02,decay:.3,sustain:.3,release:.5},volume:-12}).toDestination());const e=Xc(this.currentKey.root,4),n=ru();for(const i of t.notes){const o=e+i.pitchOffset,r=zr[o%12]+(Math.floor(o/12)-1),a=n+i.beatOffset*.2,c=Math.max(.05,i.duration*.2);try{this.previewSynth.triggerAttackRelease(r,c,a,i.velocity/127)}catch{}}}injectStyles(){if(document.getElementById("sticker-panel-styles"))return;const t=document.createElement("style");t.id="sticker-panel-styles",t.textContent=`
      .sticker-tabs {
        display: flex;
        gap: 4px;
        margin-bottom: 8px;
        flex-wrap: wrap;
      }
      .sticker-tab {
        background: rgba(10,14,31,0.4);
        border: 1px solid rgba(196,164,65,0.1);
        border-radius: 12px;
        padding: 3px 10px;
        color: rgba(196,164,65,0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .sticker-tab:hover {
        border-color: rgba(196,164,65,0.3);
        color: rgba(196,164,65,0.8);
      }
      .sticker-tab-active {
        border-color: rgba(196,164,65,0.4) !important;
        background: rgba(196,164,65,0.08) !important;
        color: rgba(196,164,65,1) !important;
      }
      .sticker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
        gap: 6px;
      }
      .sticker-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border: 1px solid rgba(196,164,65,0.1);
        border-radius: 8px;
        cursor: grab;
        transition: all 0.2s;
        user-select: none;
      }
      .sticker-item:active { cursor: grabbing; }
      .sticker-dragging {
        opacity: 0.5;
        transform: scale(0.95);
      }
      .sticker-icon {
        font-size: 16px;
        line-height: 1;
        flex-shrink: 0;
      }
      .sticker-name {
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        color: rgba(196,164,65,0.7);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,document.head.appendChild(t)}}class r2{constructor(t,e,n){y(this,"container");y(this,"state");y(this,"router");y(this,"headerEl");y(this,"leftPanel");y(this,"rightPanelEl");y(this,"rightPanelTabs");y(this,"previewContent");y(this,"songBrowser");y(this,"metadataEditor");y(this,"trackEditor");y(this,"stickerPanel");y(this,"pianoRoll");y(this,"sectionEditor");y(this,"chordHelper");y(this,"generationToolbar");y(this,"quickStart");y(this,"visualEditor",null);y(this,"storyArc");y(this,"statusDot");y(this,"statusLabel");y(this,"tabChangeCallback",null);y(this,"playBtn");y(this,"callbacks",null);y(this,"built",!1);this.container=t,this.state=e,this.router=n}build(){if(this.built)return;this.built=!0,$_();const t=x=>this.state.send(x);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const n=document.createElement("div");n.className="editor-header-title",n.textContent="Song Editor",this.headerEl.appendChild(n);const i=document.createElement("div");i.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),i.appendChild(this.playBtn);const o=document.createElement("button");o.className="editor-transport-btn",o.title="Stop",o.textContent="■",o.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),i.appendChild(o);const r=document.createElement("button");r.className="editor-btn small",r.title="Save composition",r.textContent="Save",r.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const T=prompt("Save composition as:","");T&&this.callbacks.onSave(T)}),i.appendChild(r);const a=document.createElement("button");a.className="editor-btn small",a.title="Export as MIDI file",a.textContent="Export MIDI",a.addEventListener("click",()=>{const x=this.state.getComposition();x&&x.tracks.length>0&&Pw(x)}),i.appendChild(a);const c=document.createElement("button");c.className="editor-btn small",c.title="Import a MIDI file",c.textContent="Import MIDI";const l=document.createElement("input");l.type="file",l.accept=".mid,.midi",l.style.display="none",l.addEventListener("change",async()=>{var T;const x=(T=l.files)==null?void 0:T[0];if(x){c.textContent="Importing...",c.style.opacity="0.5";try{await Rw(x,t,this.state)}finally{c.textContent="Import MIDI",c.style.opacity="1",l.value=""}}}),c.addEventListener("click",()=>l.click()),i.appendChild(c),i.appendChild(l),this.headerEl.appendChild(i);const h=document.createElement("div");h.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",h.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",h.appendChild(this.statusLabel),this.headerEl.appendChild(h),this.container.appendChild(this.headerEl);const u=document.createElement("div");u.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left",this.quickStart=new n2(t,this.state,()=>{this.songBrowser.collapse()}),this.container.appendChild(this.quickStart.getElement());const p=document.createElement("div");this.songBrowser=new G_(p,{onLoad:x=>{this.state.send({type:"load_composition",name:x}),this.songBrowser.collapse()},onDelete:x=>{this.state.send({type:"delete_composition",name:x}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()},onQuickStart:()=>{this.quickStart.open()}}),this.leftPanel.appendChild(p);const d=document.createElement("div");this.metadataEditor=new H_(d,t),this.leftPanel.appendChild(d);const g=document.createElement("div");this.trackEditor=new K_(g,t),this.leftPanel.appendChild(g);const b=document.createElement("div");this.stickerPanel=new o2(b,t),this.leftPanel.appendChild(b);const m=document.createElement("div");this.sectionEditor=new iw(m,t),this.leftPanel.appendChild(m);const f=document.createElement("div");this.storyArc=new pw(f),this.storyArc.onChange(x=>{const T=this.state.getComposition();if(T!=null&&T.sections)for(const C of T.sections)t({type:"remove_section",sectionId:C.id});for(const C of x){const{id:E,...k}=C;t({type:"add_section",section:k})}}),this.leftPanel.appendChild(f);const _=document.createElement("div");this.chordHelper=new Vw(_,t),this.leftPanel.appendChild(_),u.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new fw(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const v=document.createElement("div");this.generationToolbar=new Zw(t),v.appendChild(this.generationToolbar.getElement()),this.pianoRoll=new Fr(v,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",v),this.rightPanelTabs.onTabChange(x=>{var T;(T=this.tabChangeCallback)==null||T.call(this,x)}),u.appendChild(this.rightPanelEl),this.container.appendChild(u),this.trackEditor.onTrackSelect(x=>{if(this.stickerPanel.setTrackId(x),!x){this.pianoRoll.setTrack(null),this.generationToolbar.setTrack(null),this.chordHelper.setSelectedTrack(null);return}const T=this.state.getComposition();if(T){const C=T.tracks.find(E=>E.id===x);C&&(this.pianoRoll.setTrack(C),this.generationToolbar.setTrack(C),this.chordHelper.setSelectedTrack(x),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(x=>{this.callbacks&&this.callbacks.onSoloChange(x)}),this.pianoRoll.onLoopChange((x,T)=>{this.callbacks&&this.callbacks.onLoopChange(x,T)}),this.state.onStateUpdate(x=>this.onCompositionUpdate(x)),this.state.onCompositionList(x=>this.songBrowser.updateList(x)),this.state.onConnectionChange(x=>this.setConnected(x)),this.setConnected(this.state.isConnected());const w=this.state.getComposition();w&&this.onCompositionUpdate(w),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){var n;this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.stickerPanel.setKey(t.metadata.key),this.sectionEditor.updateSections(t.sections??[]),this.storyArc.setFromSections(t.sections??[]),this.pianoRoll.setSections(t.sections??[]),this.pianoRoll.setComposition(t),this.generationToolbar.setComposition(t),(n=t.metadata)!=null&&n.key&&this.chordHelper.setKey(t.metadata.key);const e=this.trackEditor.getSelectedTrackId();if(e){const i=t.tracks.find(o=>o.id===e);i?(this.pianoRoll.updateTrack(i),this.generationToolbar.setTrack(i)):(this.pianoRoll.setTrack(null),this.generationToolbar.setTrack(null))}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e,n;(e=this.pianoRoll)==null||e.setPlayheadBeat(t),(n=this.chordHelper)==null||n.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallback=t}onSidechainChange(t){var e;(e=this.trackEditor)==null||e.onSidechainChange(t)}setVisualDeps(t){if(this.visualEditor||!this.leftPanel)return;const e=document.createElement("div"),n=i=>this.state.send(i);this.visualEditor=new lw(e,n,t),this.leftPanel.appendChild(e)}updateTheme(t){var e;(e=this.visualEditor)==null||e.updateTheme(t)}updateMode(t){var e;(e=this.visualEditor)==null||e.updateMode(t)}}function a2(s){const{canvas:t,renderer:e,state:n,mapper:i,player:o,agentLayer:r,sanskritLayer:a,mixerPanel:c,noteEmitter:l,nowPlaying:h,controls:u,router:p,playback:d}=s,g=document.getElementById("viewer-page"),b=document.getElementById("editor-page"),m=document.getElementById("playground-page"),f=document.getElementById("gallery-page");function _(T){i.updateFromComposition(T),T.sections&&i.updateSections(T.sections);try{o.scheduleComposition(T)}catch(C){console.warn("[route-wiring] Scheduling error:",C)}r.updateComposition(T),a.updateComposition(T),c.updateComposition(T),l.updateTracks(T.tracks),h.setComposition(T),a.setTheme(i.getCurrentThemeId()),s.renderIdleFrame()}function v(T){if(g.style.display="none",b.style.display="none",m.style.display="none",f.style.display="none",T==="gallery"){s.galleryPage?(s.galleryPage.refresh(),f.style.display=""):ts(async()=>{const{GalleryPage:C}=await import("./gallery-page-CTAxCNra.js");return{GalleryPage:C}},[]).then(({GalleryPage:C})=>{s.galleryPage=new C(f,p),s.galleryPage.build(),s.galleryPage.onLoad(_),s.galleryPage.refresh(),f.style.display=""});return}if(T==="playground"){s.playgroundPage?(s.playgroundPage.setCanvas(t).appendChild(t),m.style.display="",e.resize()):ts(async()=>{const{PlaygroundPage:C}=await import("./playground-page-CLWo6Ume.js");return{PlaygroundPage:C}},[]).then(({PlaygroundPage:C})=>{s.playgroundPage=new C(m,p),s.playgroundPage.build(),s.playgroundPage.setCallbacks({onPlayPause(){var M;d.playing?(o.pause(),d.playing=!1,s.stopRenderLoop()):(o.play(),d.playing=!0,s.startRenderLoop()),u.updatePlayButton(d.playing),(M=s.playgroundPage)==null||M.updatePlayState(d.playing)},onStop(){var M;o.stop(),d.playing=!1,s.stopRenderLoop(),u.updatePlayButton(!1),s.resetVisuals(),s.renderIdleFrame(),(M=s.playgroundPage)==null||M.updatePlayState(!1)},isPlaying(){return d.playing},onLoopChange(M,S){o.setLoop(M,S)},onStepToggle(M,S,I){var U,q;const N=(((U=s.playgroundPage)==null?void 0:U.getTracks())??[])[M];if(!N)return;const R=((q=s.playgroundPage)==null?void 0:q.getStepsPerBar())??16,A=4,V=1+S*(A/R),D=A/R;if(I){const O=N.instrument==="drums"?36:60;n.send({type:"add_notes",trackId:N.id,notes:[{pitch:O,startBeat:V,duration:D,velocity:80}]})}else n.send({type:"delete_notes",trackId:N.id,startBeat:V,endBeat:V+D})},onClear(){var N,R;const M=((N=s.playgroundPage)==null?void 0:N.getTracks())??[],P=1+(((R=s.playgroundPage)==null?void 0:R.getBars())??2)*4;for(const A of M)n.send({type:"delete_notes",trackId:A.id,startBeat:1,endBeat:P})}}),s.playgroundPage.setCanvas(t).appendChild(t),m.style.display="",e.resize();const k=n.getComposition();k&&s.playgroundPage.updateComposition(k)});return}T==="editor"?(s.editorPage||(s.editorPage=new r2(b,n,p),s.editorPage.build(),s.editorPage.setCallbacks({onPlayPause(){d.playing?(o.pause(),d.playing=!1,s.stopRenderLoop()):(o.play(),d.playing=!0,s.startRenderLoop()),u.updatePlayButton(d.playing),h.setPlaying(d.playing)},onStop(){o.stop(),d.playing=!1,s.stopRenderLoop(),u.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),s.resetVisuals(),s.renderIdleFrame()},onSave(E){n.send({type:"save_composition",name:E})},isPlaying(){return d.playing},onSoloChange(E){d.currentSoloIds=E;const k=n.getComposition();if(k){const M=k.tracks.map(I=>I.id),S=new Set(k.tracks.filter(I=>I.muted).map(I=>I.id));o.setSoloTracks(E,M,S)}},onLoopChange(E,k){o.setLoop(E,k)}}),s.editorPage.onTabChange(E=>{E==="preview"&&requestAnimationFrame(()=>e.resize())}),s.editorPage.onSidechainChange((E,k)=>{o.setSidechainSource(E,k)})),s.editorPage.setVisualDeps({mapper:i,particleSystem:s.particleSystem,onRenderIdle:()=>{d.playing||s.renderIdleFrame()},onReverbPreset:E=>{o.setReverbPreset(E)},getReverbPreset:()=>o.getReverbPreset()}),b.style.display="flex",s.editorPage.getRightPanel().appendChild(t),e.resize()):(g.style.display="",g.insertBefore(t,g.firstChild),e.resize())}p.onChange(T=>v(T));const w=p.getQueryParams().composition;if(w){let T=!1;try{const C=M_(w);n.onConnectionChange(E=>{if(E&&!T){T=!0;const k=`shared-${Date.now()}`;n.send({type:"save_composition",name:k});const M=()=>{n.removeStateListener(M),_(C)};n.onStateUpdate(M)}})}catch(C){console.warn("[route-wiring] Failed to load shared composition:",C)}}const x=p.getRoute();(x==="editor"||x==="playground"||x==="gallery")&&v(x)}const Yc={bass:0,mid:0,high:0,rms:0,peak:0,isBeat:!1,beatStrength:0,spectralCentroid:0,bands:[0,0,0,0,0,0,0,0],bandOnsets:[!1,!1,!1,!1,!1,!1,!1,!1],spectralFlatness:0,spectralRolloff:0,spectralFlux:0};function l2(){const s=document.getElementById("fractal-canvas"),t=new u1(s),e=new Ay,n=new Oy,i=new Ly,o=new Iy,r=new zy,a=new qy,c=new $y,l=new Ky(document.getElementById("now-playing")),h=new ab,u=new lb,p=new cb,d=new db;d.setCanvas(s);const g=new pb,b=new fb,m=new yb,f=new mb;f.setCanvas(s);const _=new za,v=new Yy(t.getGL()),w=new Zy;try{v.init()}catch(A){console.warn("[main] Particle system init failed (will continue without particles):",A)}t.setOnContextRestored(()=>{try{v.destroy(),v.init()}catch(A){console.warn("[main] Particle system reinit after context restore failed:",A)}});const x={playing:!1,currentSoloIds:new Set,currentAnalysis:{...Yc},currentDt:.016,currentTime:0};let T=0,C=null;t.setBeforePostProcess(()=>{const A=w.drainSpawns();A.length>0&&v.spawn(A),v.simulate(x.currentDt,x.currentTime,x.currentAnalysis.bass,x.currentAnalysis.rms,x.currentAnalysis.mid,x.currentAnalysis.bands),v.render(t.getPostFBO(),s.width,s.height,x.currentTime,[1,1,1])});let E=null,k=0;function M(A,B){var V;m.beginFrame();try{x.currentDt=A,x.currentTime+=A;const D=B?i.analyze():Yc;x.currentAnalysis=D,o.applyAudioAnalysis(D),r.applyAudioAnalysis(D);const U=r.tick();o.applyAgentInfluence(U);const q=o.tick(A);a.tick(q.colorShift),t.updateUniforms(q),t.updatePostParams(o.getPostParams()),t.render(),E&&(E=null,k=0)}catch(D){const U=D instanceof Error?D.message:String(D);U!==E?(console.error("[runVisualFrame] Render error:",U),E=U,k=1):(k++,k%60===0&&console.warn(`[runVisualFrame] Recurring error (${k}x): ${U}`))}try{m.endFrame()}catch{}if(x.playing){const D=n.getCurrentBeat();l.updateProgress(D),(V=R.editorPage)==null||V.updatePlayhead(D)}}function S(){M(.016,!1)}function I(){if(C!==null)return;T=0;const A=B=>{if(!x.playing){C=null,T=0;return}const V=T===0?.016:Math.min((B-T)/1e3,.1);T=B,M(V,!0),C=requestAnimationFrame(A)};C=requestAnimationFrame(A)}function P(){C!==null&&(cancelAnimationFrame(C),C=null),T=0}function N(){var A;o.resetPlaybackState(),o.updateBeat(1),r.deactivateAll(),a.updateBeat(1),(A=R.editorPage)==null||A.updatePlayhead(1)}const R={canvas:s,renderer:t,state:e,player:n,analyzer:i,mapper:o,agentLayer:r,sanskritLayer:a,mixerPanel:c,nowPlaying:l,visualPanel:h,moodConductor:u,wordRain:p,theremin:d,beatStomp:g,remixModal:b,momentCapture:f,particleSystem:v,noteEmitter:w,perfMonitor:m,router:_,playback:x,editorPage:null,playgroundPage:null,galleryPage:null,controls:null,renderIdleFrame:S,startRenderLoop:I,stopRenderLoop:P,resetVisuals:N};u.setCallbacks({onTempoChange(A){Tt().bpm.rampTo(A,.5)},onParticleIntensity(A){v.setIntensity(A)},onReactivity(A){o.setAudioReactivityScale(A)},onPostOverrides(A){for(const[B,V]of Object.entries(A))o.setPostProcessOverride(B,V);x.playing||S()}}),D_(R),q_(R),j_(R),a2(R),S()}l2();export{Tl as E,tu as F,mo as O,lt as T,xt as _,Ry as a,Tr as b,L2 as c,V2 as d,U2 as e,z2 as f,Pt as g,at as i,Ng as s};
