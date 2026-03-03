var q=Object.defineProperty;var O=(u,t,e)=>t in u?q(u,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):u[t]=e;var $=(u,t,e)=>O(u,typeof t!="symbol"?t+"":t,e);const F=[{label:"720p",width:1280,height:720},{label:"1080p",width:1920,height:1080},{label:"4K",width:3840,height:2160}];class D{constructor(){$(this,"overlay",null);$(this,"stylesInjected",!1)}show(){return this.injectStyles(),new Promise(t=>{const e=document.createElement("div");e.className="export-overlay",this.overlay=e;const n=document.createElement("div");n.className="export-modal";const C=document.createElement("div");C.className="export-header",C.textContent="Export Video",n.appendChild(C);const o=document.createElement("div");o.className="export-content";let d=1,r=!1,w=30,h="mp4",y=.8;o.appendChild(this.buildLabel("Resolution"));const i=document.createElement("div");i.className="export-btn-row";const N=[];F.forEach((a,R)=>{const c=document.createElement("button");c.className="export-option-btn"+(R===d?" export-option-btn--active":""),c.textContent=a.label,c.addEventListener("click",()=>{N.forEach(S=>S.classList.remove("export-option-btn--active")),c.classList.add("export-option-btn--active"),d=R,g()}),N.push(c),i.appendChild(c)}),o.appendChild(i),o.appendChild(this.buildLabel("Orientation"));const l=document.createElement("div");l.className="export-btn-row";const p=document.createElement("button");p.className="export-option-btn export-option-btn--active",p.textContent="Landscape";const b=document.createElement("button");b.className="export-option-btn",b.textContent="Portrait",p.addEventListener("click",()=>{r=!1,p.classList.add("export-option-btn--active"),b.classList.remove("export-option-btn--active"),g()}),b.addEventListener("click",()=>{r=!0,b.classList.add("export-option-btn--active"),p.classList.remove("export-option-btn--active"),g()}),l.appendChild(p),l.appendChild(b),o.appendChild(l);const E=document.createElement("div");E.className="export-dim-display",o.appendChild(E);function g(){const a=F[d],R=r?a.height:a.width,c=r?a.width:a.height;E.textContent=`${R} x ${c}`}g(),o.appendChild(this.buildLabel("Frame Rate"));const k=document.createElement("div");k.className="export-btn-row";const m=document.createElement("button");m.className="export-option-btn export-option-btn--active",m.textContent="30 fps";const L=document.createElement("button");L.className="export-option-btn",L.textContent="60 fps",m.addEventListener("click",()=>{w=30,m.classList.add("export-option-btn--active"),L.classList.remove("export-option-btn--active")}),L.addEventListener("click",()=>{w=60,L.classList.add("export-option-btn--active"),m.classList.remove("export-option-btn--active")}),k.appendChild(m),k.appendChild(L),o.appendChild(k),o.appendChild(this.buildLabel("Format"));const s=document.createElement("div");s.className="export-btn-row";const v=document.createElement("button");v.className="export-option-btn export-option-btn--active",v.textContent="MP4";const f=document.createElement("button");f.className="export-option-btn",f.textContent="WebM",v.addEventListener("click",()=>{h="mp4",v.classList.add("export-option-btn--active"),f.classList.remove("export-option-btn--active")}),f.addEventListener("click",()=>{h="webm",f.classList.add("export-option-btn--active"),v.classList.remove("export-option-btn--active")}),s.appendChild(v),s.appendChild(f),o.appendChild(s),o.appendChild(this.buildLabel("Quality"));const z=document.createElement("div");z.className="export-slider-row";const x=document.createElement("input");x.type="range",x.className="export-slider",x.min="10",x.max="100",x.step="5",x.value="80";const B=document.createElement("span");B.className="export-slider-readout",B.textContent="80%",x.addEventListener("input",()=>{const a=parseInt(x.value,10);y=a/100,B.textContent=`${a}%`}),z.appendChild(x),z.appendChild(B),o.appendChild(z),n.appendChild(o);const j=document.createElement("div");j.className="export-actions";const M=document.createElement("button");M.className="export-action-btn export-action-btn--cancel",M.textContent="Cancel",M.addEventListener("click",()=>{this.close(),t(null)});const P=document.createElement("button");P.className="export-action-btn export-action-btn--export",P.textContent="Export",P.addEventListener("click",()=>{const a=F[d],R=r?a.height:a.width,c=r?a.width:a.height,S={width:R,height:c,fps:w,format:h,quality:y};this.close(),t(S)}),j.appendChild(M),j.appendChild(P),n.appendChild(j),e.appendChild(n),document.body.appendChild(e),e.addEventListener("click",a=>{a.target===e&&(this.close(),t(null))});const I=a=>{a.key==="Escape"&&(document.removeEventListener("keydown",I),this.close(),t(null))};document.addEventListener("keydown",I),requestAnimationFrame(()=>{e.classList.add("export-overlay--visible")})})}showProgress(t){this.injectStyles();const e=document.createElement("div");e.className="export-overlay",this.overlay=e;const n=document.createElement("div");n.className="export-modal export-modal--progress";const C=document.createElement("div");C.className="export-header",C.textContent="Exporting Video",n.appendChild(C);const o=document.createElement("div");o.className="export-content";const d=document.createElement("div");d.className="export-phase-label",d.textContent="Preparing...",o.appendChild(d);const r=document.createElement("div");r.className="export-progress-container";const w=document.createElement("div");w.className="export-progress-fill",r.appendChild(w),o.appendChild(r);const h=document.createElement("div");h.className="export-stats-row";const y=document.createElement("span");y.className="export-stat",y.textContent="0%";const i=document.createElement("span");i.className="export-stat",i.textContent="Estimating...",h.appendChild(y),h.appendChild(i),o.appendChild(h),n.appendChild(o);const N=document.createElement("div");N.className="export-actions";const l=document.createElement("button");l.className="export-action-btn export-action-btn--cancel",l.textContent="Cancel",l.addEventListener("click",t),N.appendChild(l),n.appendChild(N),e.appendChild(n),document.body.appendChild(e),requestAnimationFrame(()=>{e.classList.add("export-overlay--visible")});let p=performance.now(),b="";return{update:(E,g)=>{E!==b&&(b=E,p=performance.now(),d.textContent=E);const k=Math.round(g*100);if(y.textContent=`${k}%`,w.style.width=`${k}%`,g>.02){const m=(performance.now()-p)/1e3,s=m/g-m;if(s>60){const v=Math.floor(s/60),f=Math.round(s%60);i.textContent=`~${v}m ${f}s remaining`}else s>1?i.textContent=`~${Math.round(s)}s remaining`:i.textContent="Almost done..."}},close:()=>{this.close()}}}close(){this.overlay&&(this.overlay.classList.remove("export-overlay--visible"),setTimeout(()=>{var t;(t=this.overlay)==null||t.remove(),this.overlay=null},300))}buildLabel(t){const e=document.createElement("div");return e.className="export-label",e.textContent=t,e}injectStyles(){if(this.stylesInjected)return;this.stylesInjected=!0;const t=document.createElement("style");t.textContent=`
      /* ── Overlay ─────────────────────────────────── */

      .export-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        pointer-events: none;
      }
      .export-overlay--visible {
        opacity: 1;
        pointer-events: auto;
      }

      /* ── Modal ───────────────────────────────────── */

      .export-modal {
        width: 380px;
        max-width: 90vw;
        background: rgba(8, 12, 24, 0.92);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 16px;
        box-shadow:
          0 24px 80px rgba(0, 0, 0, 0.5),
          0 0 1px rgba(196, 164, 65, 0.2),
          inset 0 1px 0 rgba(255, 255, 255, 0.04);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        transform: scale(0.95);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
      }
      .export-overlay--visible .export-modal {
        transform: scale(1);
      }

      .export-modal--progress {
        width: 420px;
      }

      /* ── Header ──────────────────────────────────── */

      .export-header {
        padding: 20px 24px 14px;
        font-size: 1.15rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.85);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      }

      /* ── Content ─────────────────────────────────── */

      .export-content {
        padding: 16px 24px;
      }

      .export-label {
        font-size: 0.72rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.55);
        margin: 14px 0 6px;
      }
      .export-label:first-child {
        margin-top: 4px;
      }

      /* ── Button Row ──────────────────────────────── */

      .export-btn-row {
        display: flex;
        gap: 6px;
      }

      .export-option-btn {
        flex: 1;
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid rgba(196, 164, 65, 0.12);
        background: rgba(255, 255, 255, 0.03);
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        text-align: center;
      }
      .export-option-btn:hover {
        border-color: rgba(196, 164, 65, 0.3);
        color: rgba(255, 255, 255, 0.8);
        background: rgba(196, 164, 65, 0.05);
      }
      .export-option-btn--active {
        border-color: rgba(196, 164, 65, 0.5);
        background: rgba(196, 164, 65, 0.15);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 12px rgba(196, 164, 65, 0.1);
      }

      /* ── Dimensions Display ──────────────────────── */

      .export-dim-display {
        margin: 8px 0 4px;
        padding: 6px 10px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 0.78rem;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.08em;
      }

      /* ── Quality Slider ──────────────────────────── */

      .export-slider-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .export-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .export-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.8);
        cursor: pointer;
        transition: background 0.2s;
      }
      .export-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .export-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.8);
        border: none;
        cursor: pointer;
      }
      .export-slider::-moz-range-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        border: none;
      }

      .export-slider-readout {
        font-size: 0.78rem;
        color: rgba(196, 164, 65, 0.7);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }

      /* ── Actions ─────────────────────────────────── */

      .export-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 24px 18px;
        border-top: 1px solid rgba(196, 164, 65, 0.06);
      }

      .export-action-btn {
        padding: 9px 22px;
        border-radius: 8px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        border: 1px solid transparent;
      }

      .export-action-btn--cancel {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.5);
      }
      .export-action-btn--cancel:hover {
        border-color: rgba(255, 255, 255, 0.2);
        color: rgba(255, 255, 255, 0.8);
        background: rgba(255, 255, 255, 0.05);
      }

      .export-action-btn--export {
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.25) 0%, rgba(196, 164, 65, 0.15) 100%);
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 16px rgba(196, 164, 65, 0.1);
      }
      .export-action-btn--export:hover {
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.35) 0%, rgba(196, 164, 65, 0.2) 100%);
        border-color: rgba(196, 164, 65, 0.6);
        box-shadow: 0 0 24px rgba(196, 164, 65, 0.15);
        transform: translateY(-1px);
      }
      .export-action-btn--export:active {
        transform: translateY(0);
        transition-duration: 0.1s;
      }

      /* ── Progress UI ─────────────────────────────── */

      .export-phase-label {
        font-size: 0.88rem;
        color: rgba(255, 255, 255, 0.7);
        margin-bottom: 14px;
        letter-spacing: 0.04em;
      }

      .export-progress-container {
        width: 100%;
        height: 6px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 3px;
        overflow: hidden;
        position: relative;
      }

      .export-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, rgba(196, 164, 65, 0.6), rgba(196, 164, 65, 0.9));
        border-radius: 3px;
        transition: width 0.15s ease-out;
        position: relative;
      }
      .export-progress-fill::after {
        content: '';
        position: absolute;
        top: 0;
        right: 0;
        width: 30px;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
        border-radius: 3px;
      }

      .export-stats-row {
        display: flex;
        justify-content: space-between;
        margin-top: 10px;
      }

      .export-stat {
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.4);
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.04em;
      }
    `,document.head.appendChild(t)}}function A(u,t){const e=URL.createObjectURL(u),n=document.createElement("a");n.href=e,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),setTimeout(()=>{document.body.removeChild(n),URL.revokeObjectURL(e)},100)}export{D as ExportModal,A as downloadBlob};
