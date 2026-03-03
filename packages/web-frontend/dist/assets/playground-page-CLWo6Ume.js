var v=Object.defineProperty;var w=(c,e,t)=>e in c?v(c,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):c[e]=t;var s=(c,e,t)=>w(c,typeof e!="symbol"?e+"":e,t);let y=!1;function C(){if(y)return;y=!0;const c=document.createElement("style");c.textContent=`
    /* ===== Playground Page Layout ===== */
    .playground-page {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .playground-canvas-container {
      position: absolute;
      inset: 0;
      z-index: 0;
    }

    .playground-canvas-container canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* ===== Overlay (above canvas, contains all UI) ===== */
    .playground-overlay {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      pointer-events: none;
    }

    .playground-overlay > * {
      pointer-events: auto;
    }

    /* ===== Header Bar ===== */
    .playground-header {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      background: linear-gradient(180deg, rgba(5, 8, 16, 0.7) 0%, transparent 100%);
      pointer-events: auto;
      z-index: 2;
    }

    .playground-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      font-weight: 400;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.6);
    }

    .playground-header-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .playground-btn {
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.5);
      border-radius: 20px;
      padding: 6px 16px;
      font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      backdrop-filter: blur(12px);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }

    .playground-btn:hover {
      background: rgba(196, 164, 65, 0.08);
      border-color: rgba(196, 164, 65, 0.35);
      color: rgba(196, 164, 65, 1);
      box-shadow: 0 0 16px rgba(196, 164, 65, 0.15);
    }

    .playground-btn:active {
      transform: scale(0.97);
    }

    .playground-btn.active {
      background: rgba(196, 164, 65, 0.12);
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.9);
      box-shadow: 0 0 12px rgba(196, 164, 65, 0.2);
    }

    /* ===== Bar Length Selector ===== */
    .playground-bars {
      display: flex;
      gap: 4px;
    }

    .playground-bars .playground-btn {
      padding: 6px 12px;
      min-width: 40px;
      text-align: center;
    }

    /* ===== Sequencer Container ===== */
    .playground-sequencer-wrapper {
      width: 100%;
      max-width: 960px;
      background: rgba(5, 8, 16, 0.65);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 16px;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      box-shadow:
        0 0 40px rgba(26, 58, 138, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.03);
      padding: 20px;
      overflow: hidden;
    }

    /* ===== Step Sequencer Grid ===== */
    .seq-grid-container {
      overflow-x: auto;
      overflow-y: visible;
    }

    .seq-grid-container::-webkit-scrollbar {
      height: 4px;
    }

    .seq-grid-container::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    .seq-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: fit-content;
    }

    /* ===== Row (track) ===== */
    .seq-row {
      display: flex;
      align-items: center;
      gap: 0;
      height: 40px;
    }

    .seq-row-label {
      flex: 0 0 100px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      font-weight: 400;
      color: rgba(196, 164, 65, 0.6);
      padding-right: 12px;
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      user-select: none;
    }

    .seq-row-label .seq-instrument-dot {
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      margin-right: 6px;
      vertical-align: middle;
      opacity: 0.7;
    }

    .seq-row-cells {
      display: flex;
      gap: 3px;
      flex: 1;
    }

    /* ===== Individual Step Pad ===== */
    .seq-pad {
      width: 40px;
      height: 36px;
      border-radius: 6px;
      border: 1px solid rgba(196, 164, 65, 0.06);
      background: rgba(10, 14, 31, 0.4);
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.1s;
      position: relative;
    }

    .seq-pad:hover {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.15);
    }

    .seq-pad:active {
      transform: scale(0.92);
    }

    .seq-pad.active {
      border-color: var(--pad-color, rgba(196, 164, 65, 0.4));
      background: var(--pad-color-bg, rgba(196, 164, 65, 0.15));
      box-shadow:
        0 0 8px var(--pad-color-glow, rgba(196, 164, 65, 0.2)),
        inset 0 0 6px var(--pad-color-glow, rgba(196, 164, 65, 0.1));
    }

    .seq-pad.active:hover {
      box-shadow:
        0 0 14px var(--pad-color-glow, rgba(196, 164, 65, 0.3)),
        inset 0 0 8px var(--pad-color-glow, rgba(196, 164, 65, 0.15));
    }

    /* Beat group separator (every 4 steps, subtle line) */
    .seq-pad.beat-start {
      margin-left: 4px;
    }

    .seq-pad.beat-start:first-child {
      margin-left: 0;
    }

    /* ===== Playhead ===== */
    .seq-pad.playhead {
      border-color: rgba(196, 164, 65, 0.5);
      box-shadow: 0 0 10px rgba(196, 164, 65, 0.25);
    }

    .seq-pad.playhead.active {
      box-shadow:
        0 0 14px var(--pad-color-glow, rgba(196, 164, 65, 0.35)),
        0 0 20px rgba(196, 164, 65, 0.15),
        inset 0 0 8px var(--pad-color-glow, rgba(196, 164, 65, 0.15));
    }

    /* ===== Playhead Column Line ===== */
    .seq-playhead-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(196, 164, 65, 0.5);
      box-shadow: 0 0 8px rgba(196, 164, 65, 0.3);
      pointer-events: none;
      z-index: 5;
      transition: left 0.05s linear;
      border-radius: 1px;
    }

    /* ===== Step Numbers Row ===== */
    .seq-step-numbers {
      display: flex;
      align-items: center;
      gap: 0;
      height: 20px;
      margin-bottom: 4px;
    }

    .seq-step-numbers-spacer {
      flex: 0 0 100px;
    }

    .seq-step-numbers-cells {
      display: flex;
      gap: 3px;
    }

    .seq-step-number {
      width: 40px;
      text-align: center;
      font-family: 'Cormorant Garamond', serif;
      font-size: 10px;
      color: rgba(196, 164, 65, 0.25);
      user-select: none;
    }

    .seq-step-number.beat-start {
      margin-left: 4px;
      color: rgba(196, 164, 65, 0.4);
    }

    .seq-step-number.beat-start:first-child {
      margin-left: 0;
    }

    /* ===== Bottom Controls ===== */
    .playground-bottom-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 16px 24px;
      background: linear-gradient(0deg, rgba(5, 8, 16, 0.7) 0%, transparent 100%);
      pointer-events: auto;
    }

    .playground-transport-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.2);
      color: rgba(196, 164, 65, 0.6);
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(12px);
    }

    .playground-transport-btn:hover {
      background: rgba(196, 164, 65, 0.08);
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 1);
      box-shadow: 0 0 20px rgba(196, 164, 65, 0.2);
    }

    .playground-transport-btn.playing {
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
      box-shadow: 0 0 16px rgba(196, 164, 65, 0.25);
    }

    /* ===== Clear Button ===== */
    .playground-clear-btn {
      color: rgba(200, 60, 60, 0.5) !important;
      border-color: rgba(200, 60, 60, 0.15) !important;
    }

    .playground-clear-btn:hover {
      color: rgba(200, 60, 60, 0.9) !important;
      border-color: rgba(200, 60, 60, 0.4) !important;
      background: rgba(200, 60, 60, 0.08) !important;
      box-shadow: 0 0 12px rgba(200, 60, 60, 0.15) !important;
    }

    /* ===== Empty State ===== */
    .playground-empty {
      text-align: center;
      padding: 40px 20px;
    }

    .playground-empty-icon {
      font-size: 36px;
      margin-bottom: 12px;
      opacity: 0.3;
    }

    .playground-empty-text {
      font-family: 'Cormorant Garamond', serif;
      font-size: 15px;
      color: rgba(196, 164, 65, 0.4);
      line-height: 1.6;
    }

    /* ===== Responsive ===== */
    @media (max-width: 768px) {
      .playground-sequencer-wrapper {
        padding: 12px;
        border-radius: 12px;
        margin: 0 8px;
      }

      .seq-pad {
        width: 30px;
        height: 28px;
        border-radius: 4px;
      }

      .seq-step-number {
        width: 30px;
        font-size: 9px;
      }

      .seq-row-label {
        flex: 0 0 70px;
        font-size: 11px;
      }

      .seq-row {
        height: 32px;
      }

      .playground-header {
        padding: 12px 16px;
      }

      .playground-title {
        font-size: 11px;
      }

      .playground-btn {
        font-size: 9px;
        padding: 5px 10px;
      }

      .seq-pad.beat-start {
        margin-left: 3px;
      }

      .seq-step-number.beat-start {
        margin-left: 3px;
      }
    }

    @media (max-width: 480px) {
      .seq-pad {
        width: 24px;
        height: 24px;
      }

      .seq-step-number {
        width: 24px;
      }

      .seq-row-label {
        flex: 0 0 56px;
        font-size: 10px;
      }

      .playground-sequencer-wrapper {
        padding: 8px;
      }
    }

    /* ===== Playhead sweep animation ===== */
    @keyframes padFlash {
      0% { filter: brightness(1.5); }
      100% { filter: brightness(1); }
    }

    .seq-pad.playhead.active {
      animation: padFlash 0.15s ease-out;
    }
  `,document.head.appendChild(c)}const q={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"},B=8,k=16;class E{constructor(e){s(this,"container");s(this,"gridContainer");s(this,"gridEl");s(this,"playheadLine");s(this,"stepNumbersRow");s(this,"tracks",[]);s(this,"stepsPerBar",k);s(this,"bars",2);s(this,"grid",[]);s(this,"padEls",[]);s(this,"currentPlayheadStep",-1);s(this,"toggleCallbacks",[]);this.container=e,this.stepNumbersRow=document.createElement("div"),this.stepNumbersRow.className="seq-step-numbers",this.container.appendChild(this.stepNumbersRow),this.gridContainer=document.createElement("div"),this.gridContainer.className="seq-grid-container",this.gridContainer.style.position="relative",this.gridEl=document.createElement("div"),this.gridEl.className="seq-grid",this.gridContainer.appendChild(this.gridEl),this.playheadLine=document.createElement("div"),this.playheadLine.className="seq-playhead-line",this.playheadLine.style.display="none",this.gridContainer.appendChild(this.playheadLine),this.container.appendChild(this.gridContainer)}setTracks(e){this.tracks=e.slice(0,B).map(t=>({id:t.id,name:t.name,instrument:t.instrument,color:q[t.instrument]??"#c4a441"})),this.rebuildGrid()}setStepsPerBar(e){e!==this.stepsPerBar&&(this.stepsPerBar=e,this.rebuildGrid())}setBars(e){if(e===this.bars)return;const t=this.totalSteps;this.bars=e;const r=this.totalSteps;for(let a=0;a<this.grid.length;a++)if(r>t)for(;this.grid[a].length<r;)this.grid[a].push(!1);else this.grid[a].length=r;this.rebuildGrid()}setStep(e,t,r){e<0||e>=this.grid.length||t<0||t>=this.totalSteps||(this.grid[e][t]=r,this.updatePadVisual(e,t))}updatePlayhead(e){const t=this.currentPlayheadStep;if(this.currentPlayheadStep=e,t>=0&&t<this.totalSteps)for(const r of this.padEls)r[t]&&r[t].classList.remove("playhead");if(e>=0&&e<this.totalSteps){for(const a of this.padEls)a[e]&&a[e].classList.add("playhead");const r=this.padEls[0];if(r&&r[e]){const a=r[e],n=this.gridContainer.getBoundingClientRect(),l=a.getBoundingClientRect(),i=l.left-n.left+l.width/2;this.playheadLine.style.left=`${i}px`,this.playheadLine.style.display=""}}else this.playheadLine.style.display="none"}onToggle(e){this.toggleCallbacks.push(e)}clearAll(){for(let e=0;e<this.grid.length;e++)for(let t=0;t<this.grid[e].length;t++)this.grid[e][t]=!1;for(let e=0;e<this.padEls.length;e++)for(let t=0;t<this.padEls[e].length;t++)this.updatePadVisual(e,t)}getGrid(){return this.grid}get totalSteps(){return this.stepsPerBar*this.bars}rebuildGrid(){const e=this.totalSteps;for(;this.grid.length<this.tracks.length;)this.grid.push(new Array(e).fill(!1));this.grid.length=this.tracks.length;for(let a=0;a<this.grid.length;a++){for(;this.grid[a].length<e;)this.grid[a].push(!1);this.grid[a].length=e}this.gridEl.innerHTML="",this.stepNumbersRow.innerHTML="",this.padEls=[];const t=document.createElement("div");t.className="seq-step-numbers-spacer",this.stepNumbersRow.appendChild(t);const r=document.createElement("div");r.className="seq-step-numbers-cells";for(let a=0;a<e;a++){const n=document.createElement("div");n.className="seq-step-number",(a%this.stepsPerBar===0&&a>0||a%4===0&&a>0)&&n.classList.add("beat-start"),n.textContent=String(a+1),r.appendChild(n)}if(this.stepNumbersRow.appendChild(r),this.tracks.length===0){const a=document.createElement("div");a.className="playground-empty",a.innerHTML=`
        <div class="playground-empty-icon">♫</div>
        <div class="playground-empty-text">
          No tracks yet.<br>
          Add tracks in the Editor to start sequencing.
        </div>
      `,this.gridEl.appendChild(a);return}for(let a=0;a<this.tracks.length;a++){const n=this.tracks[a],l=document.createElement("div");l.className="seq-row";const i=document.createElement("div");i.className="seq-row-label";const h=document.createElement("span");h.className="seq-instrument-dot",h.style.background=n.color,i.appendChild(h),i.appendChild(document.createTextNode(n.name)),i.title=`${n.name} (${n.instrument})`,l.appendChild(i);const d=document.createElement("div");d.className="seq-row-cells";const b=[];for(let u=0;u<e;u++){const o=document.createElement("div");o.className="seq-pad",u%4===0&&u>0&&o.classList.add("beat-start"),o.style.setProperty("--pad-color",this.hexToRgba(n.color,.5)),o.style.setProperty("--pad-color-bg",this.hexToRgba(n.color,.2)),o.style.setProperty("--pad-color-glow",this.hexToRgba(n.color,.3));const f=a,m=u;o.addEventListener("click",()=>{this.handleToggle(f,m)}),this.grid[a][u]&&o.classList.add("active"),d.appendChild(o),b.push(o)}l.appendChild(d),this.gridEl.appendChild(l),this.padEls.push(b)}this.currentPlayheadStep>=0&&this.updatePlayhead(this.currentPlayheadStep)}handleToggle(e,t){const r=!this.grid[e][t];this.grid[e][t]=r,this.updatePadVisual(e,t);for(const a of this.toggleCallbacks)a(e,t,r)}updatePadVisual(e,t){var a;const r=(a=this.padEls[e])==null?void 0:a[t];r&&(this.grid[e][t]?r.classList.add("active"):r.classList.remove("active"))}hexToRgba(e,t){const r=parseInt(e.slice(1,3),16),a=parseInt(e.slice(3,5),16),n=parseInt(e.slice(5,7),16);return`rgba(${r}, ${a}, ${n}, ${t})`}}class S{constructor(e,t){s(this,"container");s(this,"router");s(this,"canvasContainer",null);s(this,"overlay",null);s(this,"sequencerWrapper",null);s(this,"sequencer",null);s(this,"playBtn",null);s(this,"barButtons",[]);s(this,"callbacks",null);s(this,"currentBars",2);s(this,"tracks",[]);s(this,"stepsPerBar",16);s(this,"built",!1);this.container=e,this.router=t}build(){if(this.built)return;this.built=!0,C();const e=document.createElement("div");e.className="playground-page",this.canvasContainer=document.createElement("div"),this.canvasContainer.className="playground-canvas-container",e.appendChild(this.canvasContainer),this.overlay=document.createElement("div"),this.overlay.className="playground-overlay";const t=document.createElement("div");t.className="playground-header";const r=document.createElement("div");r.style.cssText="display: flex; align-items: center; gap: 12px;";const a=document.createElement("button");a.className="playground-btn",a.textContent="← Viewer",a.addEventListener("click",()=>this.router.navigate("viewer")),r.appendChild(a);const n=document.createElement("div");n.className="playground-title",n.textContent="Loop Playground",r.appendChild(n),t.appendChild(r);const l=document.createElement("div");l.className="playground-header-controls";const i=document.createElement("span");i.style.cssText=`
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-right: 4px;
    `,i.textContent="Bars:",l.appendChild(i);const h=document.createElement("div");h.className="playground-bars";for(const p of[2,4,8]){const g=document.createElement("button");g.className="playground-btn",g.textContent=String(p),p===this.currentBars&&g.classList.add("active"),g.addEventListener("click",()=>this.selectBars(p)),h.appendChild(g),this.barButtons.push(g)}l.appendChild(h),t.appendChild(l);const d=document.createElement("div");d.style.cssText="display: flex; align-items: center; gap: 8px;";const b=document.createElement("button");b.className="playground-btn",b.textContent="Editor →",b.addEventListener("click",()=>this.router.navigate("editor")),d.appendChild(b),t.appendChild(d),this.overlay.appendChild(t),this.sequencerWrapper=document.createElement("div"),this.sequencerWrapper.className="playground-sequencer-wrapper";const u=document.createElement("div");this.sequencer=new E(u),this.sequencer.setStepsPerBar(this.stepsPerBar),this.sequencer.setBars(this.currentBars),this.sequencer.onToggle((p,g,x)=>{this.callbacks&&this.callbacks.onStepToggle(p,g,x)}),this.sequencerWrapper.appendChild(u),this.overlay.appendChild(this.sequencerWrapper);const o=document.createElement("div");o.className="playground-bottom-bar";const f=document.createElement("button");f.className="playground-btn playground-clear-btn",f.textContent="Clear",f.addEventListener("click",()=>{var p;(p=this.sequencer)==null||p.clearAll(),this.callbacks&&this.callbacks.onClear()}),o.appendChild(f),this.playBtn=document.createElement("button"),this.playBtn.className="playground-transport-btn",this.playBtn.textContent="▶",this.playBtn.title="Play / Pause",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),o.appendChild(this.playBtn);const m=document.createElement("button");m.className="playground-transport-btn",m.textContent="■",m.title="Stop",m.addEventListener("click",()=>{var p;this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1),(p=this.sequencer)==null||p.updatePlayhead(-1))}),o.appendChild(m),this.overlay.appendChild(o),e.appendChild(this.overlay),this.container.appendChild(e),this.tracks.length>0&&this.sequencer.setTracks(this.tracks),this.emitLoopChange()}setCanvas(e){return this.canvasContainer||(this.canvasContainer=document.createElement("div"),this.canvasContainer.className="playground-canvas-container"),this.canvasContainer}destroy(){this.container.innerHTML="",this.sequencer=null,this.canvasContainer=null,this.overlay=null,this.sequencerWrapper=null,this.playBtn=null,this.barButtons=[],this.built=!1}updateComposition(e){this.tracks=e.tracks.slice(0,8),this.stepsPerBar=this.computeStepsPerBar(e),this.sequencer&&(this.sequencer.setStepsPerBar(this.stepsPerBar),this.sequencer.setTracks(this.tracks),this.populateFromNotes())}updatePlayhead(e){if(!this.sequencer)return;const r=(e-1)*(this.stepsPerBar/4),a=this.stepsPerBar*this.currentBars,n=Math.floor(r%a);this.sequencer.updatePlayhead(n)}setCallbacks(e){this.callbacks=e}updatePlayState(e){this.playBtn&&(this.playBtn.textContent=e?"⏸":"▶",this.playBtn.classList.toggle("playing",e))}getSequencer(){return this.sequencer}getBars(){return this.currentBars}getStepsPerBar(){return this.stepsPerBar}getTracks(){return this.tracks}selectBars(e){this.currentBars=e;const t=[2,4,8];for(let r=0;r<this.barButtons.length;r++)this.barButtons[r].classList.toggle("active",t[r]===e);this.sequencer&&this.sequencer.setBars(e),this.emitLoopChange()}emitLoopChange(){if(!this.callbacks)return;const t=1+this.currentBars*4;this.callbacks.onLoopChange(1,t)}computeStepsPerBar(e){var r;const t=(r=e.metadata)==null?void 0:r.timeSignature;return t?t.numerator*4:16}populateFromNotes(){if(!this.sequencer)return;const e=this.stepsPerBar*this.currentBars,t=4,r=this.currentBars*t;for(let a=0;a<this.tracks.length;a++){const n=this.tracks[a];for(const l of n.notes){const i=l.startBeat-1;if(i<0||i>=r)continue;const h=i*(this.stepsPerBar/t),d=Math.round(h)%e;d>=0&&d<e&&this.sequencer.setStep(a,d,!0)}}}}export{S as PlaygroundPage};
