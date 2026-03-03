var b=Object.defineProperty;var x=(c,e,t)=>e in c?b(c,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):c[e]=t;var l=(c,e,t)=>x(c,typeof e!="symbol"?e+"":e,t);import{f,d as E,e as C}from"./index-BWzr__dY.js";const v=20;class N{constructor(e,t){l(this,"container");l(this,"router");l(this,"built",!1);l(this,"gridEl",null);l(this,"searchInput",null);l(this,"loadMoreBtn",null);l(this,"emptyEl",null);l(this,"errorEl",null);l(this,"loadingEl",null);l(this,"statusEl",null);l(this,"items",[]);l(this,"total",0);l(this,"searchQuery","");l(this,"loading",!1);l(this,"searchTimeout",null);l(this,"onLoadCallback",null);this.container=e,this.router=t}build(){if(this.built)return;this.built=!0,this.injectStyles();const e=document.createElement("div");e.className="gallery-page";const t=document.createElement("div");t.className="gallery-header";const o=document.createElement("div");o.style.cssText="display: flex; align-items: center; gap: 12px;";const i=document.createElement("button");i.className="gallery-btn",i.textContent="← Viewer",i.addEventListener("click",()=>this.router.navigate("viewer")),o.appendChild(i);const n=document.createElement("div");n.className="gallery-title",n.textContent="Gallery",o.appendChild(n),t.appendChild(o);const s=document.createElement("div");s.className="gallery-search-wrap";const d=document.createElement("span");d.className="gallery-search-icon",d.textContent="🔍",s.appendChild(d),this.searchInput=document.createElement("input"),this.searchInput.className="gallery-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>this.handleSearchInput()),s.appendChild(this.searchInput),t.appendChild(s),e.appendChild(t),this.statusEl=document.createElement("div"),this.statusEl.className="gallery-status",e.appendChild(this.statusEl),this.gridEl=document.createElement("div"),this.gridEl.className="gallery-grid",e.appendChild(this.gridEl),this.loadingEl=document.createElement("div"),this.loadingEl.className="gallery-loading",this.loadingEl.innerHTML=`
      <div class="gallery-loading-spinner"></div>
      <div class="gallery-loading-text">Loading compositions...</div>
    `,this.loadingEl.style.display="none",e.appendChild(this.loadingEl),this.errorEl=document.createElement("div"),this.errorEl.className="gallery-empty",this.errorEl.style.display="none",e.appendChild(this.errorEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="gallery-empty",this.emptyEl.innerHTML=`
      <div class="gallery-empty-icon">♫</div>
      <div class="gallery-empty-title">No compositions found</div>
      <div class="gallery-empty-sub">Published compositions will appear here</div>
    `,this.emptyEl.style.display="none",e.appendChild(this.emptyEl),this.loadMoreBtn=document.createElement("button"),this.loadMoreBtn.className="gallery-load-more",this.loadMoreBtn.textContent="Load More",this.loadMoreBtn.style.display="none",this.loadMoreBtn.addEventListener("click",()=>this.loadMore()),e.appendChild(this.loadMoreBtn),this.container.appendChild(e),this.refresh()}refresh(){this.items=[],this.total=0,this.fetchItems(0)}onLoad(e){this.onLoadCallback=e}destroy(){this.container.innerHTML="",this.gridEl=null,this.searchInput=null,this.loadMoreBtn=null,this.emptyEl=null,this.errorEl=null,this.loadingEl=null,this.statusEl=null,this.items=[],this.total=0,this.built=!1,this.searchTimeout&&(clearTimeout(this.searchTimeout),this.searchTimeout=null)}handleSearchInput(){this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(()=>{var e;this.searchQuery=((e=this.searchInput)==null?void 0:e.value.trim())??"",this.items=[],this.total=0,this.fetchItems(0)},300)}async fetchItems(e){if(!this.loading){this.loading=!0,this.loadingEl&&(this.loadingEl.style.display="flex"),this.errorEl&&(this.errorEl.style.display="none"),e===0&&this.gridEl&&(this.gridEl.style.display="none"),this.emptyEl&&(this.emptyEl.style.display="none"),this.updateStatus("");try{const t=await f({limit:v,offset:e,search:this.searchQuery||void 0});e===0?this.items=t.items:this.items=this.items.concat(t.items),this.total=t.total,this.loadingEl&&(this.loadingEl.style.display="none"),this.renderGrid(),this.updateLoadMoreVisibility(),this.updateEmptyState(),this.updateStatus(this.total>0?`Showing ${this.items.length} of ${this.total} compositions`:"")}catch(t){console.error("Gallery fetch error:",t),this.loadingEl&&(this.loadingEl.style.display="none"),this.gridEl&&(this.gridEl.style.display="none"),this.showErrorState("Failed to load gallery. Is the API server running?")}finally{this.loading=!1}}}loadMore(){this.fetchItems(this.items.length)}renderGrid(){if(this.gridEl){this.gridEl.innerHTML="";for(const e of this.items)this.gridEl.appendChild(this.createCard(e))}}createCard(e){const t=document.createElement("div");if(t.className="gallery-card",e.thumbnail){const a=document.createElement("div");a.className="gallery-card-thumb";const r=document.createElement("img");r.src=e.thumbnail,r.alt=e.title||"Fractal thumbnail",r.loading="lazy",a.appendChild(r),t.appendChild(a)}else{const a=document.createElement("div");a.className="gallery-card-thumb gallery-card-thumb-placeholder";const r=document.createElement("span");r.textContent="♫",a.appendChild(r),t.appendChild(a)}const o=document.createElement("div");o.className="gallery-card-title",o.textContent=e.title||"Untitled",t.appendChild(o);const i=document.createElement("div");i.className="gallery-card-author",i.textContent=e.author||"Anonymous",t.appendChild(i);const n=document.createElement("div");if(n.className="gallery-card-meta",e.genre){const a=document.createElement("span");a.className="gallery-card-genre",a.textContent=e.genre,n.appendChild(a)}if(e.tempo){const a=document.createElement("span");a.className="gallery-card-meta-item",a.textContent=`${e.tempo} BPM`,n.appendChild(a)}const s=document.createElement("span");s.className="gallery-card-meta-item",s.textContent=`${e.trackCount} track${e.trackCount!==1?"s":""}`,n.appendChild(s),t.appendChild(n);const d=document.createElement("div");if(d.className="gallery-card-date",d.textContent=this.formatDate(e.publishedAt),t.appendChild(d),e.provenance){const a=document.createElement("div");a.className="gallery-card-provenance";const r=document.createElement("span");r.className="gallery-card-fork-icon",r.textContent="⑂",a.appendChild(r);const p=document.createElement("span");p.textContent=`Forked from ${e.provenance.originalTitle||"Unknown"}`,e.provenance.generation>1&&(p.textContent+=` (gen ${e.provenance.generation})`),a.appendChild(p),t.appendChild(a)}const g=document.createElement("div");g.className="gallery-card-actions";const h=document.createElement("button");h.className="gallery-btn gallery-btn-play",h.textContent="▶ Play",h.addEventListener("click",a=>{a.stopPropagation(),this.handlePlay(e.id)}),g.appendChild(h);const m=document.createElement("button");m.className="gallery-btn gallery-btn-fork",m.textContent="⑂ Fork",m.addEventListener("click",a=>{a.stopPropagation(),this.handleFork(e.id)}),g.appendChild(m),t.appendChild(g);const y=document.createElement("div");y.className="gallery-card-reactions";const u=[{emoji:"❤",intent:"yearning"},{emoji:"✨",intent:"triumphant"},{emoji:"🌊",intent:"melancholy"},{emoji:"🔥",intent:"building"},{emoji:"🌿",intent:"serene"}];for(const a of u){const r=document.createElement("button");r.className="gallery-reaction-pill",r.textContent=a.emoji,r.title=a.intent,r.addEventListener("click",p=>{p.stopPropagation(),r.classList.toggle("gallery-reaction-active")}),y.appendChild(r)}return t.appendChild(y),t}async handlePlay(e){try{this.updateStatus("Loading composition...");const t=await E(e);this.onLoadCallback&&this.onLoadCallback(t),this.router.navigate("viewer")}catch(t){console.error("Failed to load composition:",t),this.updateStatus("Failed to load composition")}}async handleFork(e){try{this.updateStatus("Forking composition...");const t=await C(e);this.onLoadCallback&&this.onLoadCallback(t),this.router.navigate("editor")}catch(t){console.error("Failed to fork composition:",t),this.updateStatus("Failed to fork composition")}}updateStatus(e){this.statusEl&&(this.statusEl.textContent=e)}showErrorState(e){if(!this.errorEl)return;this.errorEl.innerHTML="";const t=document.createElement("div");t.className="gallery-empty-icon",t.textContent="⚠",this.errorEl.appendChild(t);const o=document.createElement("div");o.className="gallery-empty-title",o.textContent=e,this.errorEl.appendChild(o);const i=document.createElement("button");i.className="gallery-btn",i.textContent="Retry",i.style.marginTop="12px",i.addEventListener("click",()=>this.refresh()),this.errorEl.appendChild(i),this.errorEl.style.display="flex",this.emptyEl&&(this.emptyEl.style.display="none"),this.updateStatus("")}updateEmptyState(){if(!this.emptyEl||!this.gridEl)return;const e=this.items.length===0&&!this.loading;this.emptyEl.style.display=e?"flex":"none",this.gridEl.style.display=e?"none":"grid"}updateLoadMoreVisibility(){if(!this.loadMoreBtn)return;const e=this.items.length<this.total;this.loadMoreBtn.style.display=e?"block":"none"}formatDate(e){try{const t=new Date(e),o=new Date,i=o.getTime()-t.getTime(),n=Math.floor(i/(1e3*60*60*24));return n===0?"Today":n===1?"Yesterday":n<7?`${n} days ago`:n<30?`${Math.floor(n/7)} weeks ago`:t.toLocaleDateString("en-US",{month:"short",day:"numeric",year:t.getFullYear()!==o.getFullYear()?"numeric":void 0})}catch{return e}}injectStyles(){if(document.getElementById("gallery-styles"))return;const t=document.createElement("style");t.id="gallery-styles",t.textContent=`
      /* ===== Gallery Page ===== */
      .gallery-page {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        background: rgba(4, 6, 14, 0.95);
        color: rgba(220, 210, 190, 0.85);
        font-family: 'Cormorant Garamond', serif;
        overflow-y: auto;
        z-index: 100;
      }

      /* ── Header ────────────────────────────────── */
      .gallery-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 24px;
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .gallery-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 20px;
        color: rgba(196, 164, 65, 0.8);
        letter-spacing: 0.12em;
      }

      .gallery-btn {
        background: rgba(196, 164, 65, 0.06);
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: rgba(196, 164, 65, 0.6);
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        padding: 5px 12px;
        border-radius: 4px;
        cursor: pointer;
        letter-spacing: 0.06em;
        transition: all 0.2s ease;
      }

      .gallery-btn:hover {
        background: rgba(196, 164, 65, 0.12);
        border-color: rgba(196, 164, 65, 0.3);
        color: rgba(196, 164, 65, 0.9);
      }

      /* ── Search ────────────────────────────────── */
      .gallery-search-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }

      .gallery-search-icon {
        position: absolute;
        left: 10px;
        font-size: 13px;
        opacity: 0.4;
        pointer-events: none;
      }

      .gallery-search {
        background: rgba(196, 164, 65, 0.04);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-radius: 6px;
        color: rgba(220, 210, 190, 0.85);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        padding: 7px 12px 7px 32px;
        width: 240px;
        outline: none;
        transition: border-color 0.2s ease, background 0.2s ease;
      }

      .gallery-search:focus {
        border-color: rgba(196, 164, 65, 0.3);
        background: rgba(196, 164, 65, 0.08);
      }

      .gallery-search::placeholder {
        color: rgba(196, 164, 65, 0.25);
      }

      /* ── Status ────────────────────────────────── */
      .gallery-status {
        padding: 8px 24px;
        font-size: 11px;
        color: rgba(196, 164, 65, 0.35);
        letter-spacing: 0.06em;
        min-height: 20px;
        flex-shrink: 0;
      }

      /* ── Grid ──────────────────────────────────── */
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
        padding: 8px 24px 24px;
        flex: 1;
      }

      /* ── Card ──────────────────────────────────── */
      .gallery-card {
        background: rgba(8, 12, 24, 0.75);
        border: 1px solid rgba(196, 164, 65, 0.1);
        border-radius: 8px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0;
        overflow: hidden;
        transition: border-color 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
        cursor: default;
      }

      .gallery-card:hover {
        border-color: rgba(196, 164, 65, 0.3);
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(196, 164, 65, 0.06);
      }

      .gallery-card-thumb {
        width: 100%;
        height: 140px;
        overflow: hidden;
        position: relative;
      }

      .gallery-card-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .gallery-card-thumb-placeholder {
        background: linear-gradient(135deg, rgba(20, 15, 40, 0.9), rgba(8, 25, 45, 0.9));
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .gallery-card-thumb-placeholder span {
        font-size: 36px;
        opacity: 0.12;
      }

      .gallery-card-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 15px;
        color: rgba(196, 164, 65, 0.85);
        letter-spacing: 0.06em;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 12px 16px 0;
      }

      .gallery-card-author {
        font-size: 12px;
        color: rgba(220, 210, 190, 0.45);
        letter-spacing: 0.04em;
        padding: 0 16px;
      }

      .gallery-card-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 2px;
        padding: 0 16px;
      }

      .gallery-card-genre {
        display: inline-block;
        background: rgba(196, 164, 65, 0.1);
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 10px;
        padding: 1px 8px;
        font-size: 10px;
        color: rgba(196, 164, 65, 0.7);
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .gallery-card-meta-item {
        font-size: 11px;
        color: rgba(220, 210, 190, 0.35);
        letter-spacing: 0.04em;
      }

      .gallery-card-date {
        font-size: 10px;
        color: rgba(220, 210, 190, 0.25);
        letter-spacing: 0.04em;
        padding: 0 16px;
      }

      .gallery-card-provenance {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        color: rgba(160, 140, 200, 0.5);
        letter-spacing: 0.04em;
        padding: 2px 16px 0;
        border-top: 1px solid rgba(196, 164, 65, 0.05);
      }

      .gallery-card-fork-icon {
        font-size: 13px;
        opacity: 0.6;
      }

      .gallery-card-actions {
        display: flex;
        gap: 8px;
        margin-top: 6px;
        padding: 10px 16px 0;
        border-top: 1px solid rgba(196, 164, 65, 0.06);
      }

      .gallery-btn-play {
        flex: 1;
        background: rgba(100, 200, 120, 0.08);
        border-color: rgba(100, 200, 120, 0.2);
        color: rgba(100, 200, 120, 0.7);
      }

      .gallery-btn-play:hover {
        background: rgba(100, 200, 120, 0.15);
        border-color: rgba(100, 200, 120, 0.4);
        color: rgba(100, 200, 120, 0.95);
      }

      .gallery-btn-fork {
        flex: 1;
        background: rgba(160, 140, 200, 0.06);
        border-color: rgba(160, 140, 200, 0.15);
        color: rgba(160, 140, 200, 0.6);
      }

      .gallery-btn-fork:hover {
        background: rgba(160, 140, 200, 0.12);
        border-color: rgba(160, 140, 200, 0.3);
        color: rgba(160, 140, 200, 0.9);
      }

      /* ── Reaction Pills ─────────────────────────── */
      .gallery-card-reactions {
        display: flex;
        gap: 4px;
        padding: 6px 16px 12px;
      }

      .gallery-reaction-pill {
        background: rgba(196, 164, 65, 0.04);
        border: 1px solid rgba(196, 164, 65, 0.08);
        border-radius: 14px;
        padding: 2px 8px;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
        line-height: 1.4;
      }

      .gallery-reaction-pill:hover {
        background: rgba(196, 164, 65, 0.12);
        border-color: rgba(196, 164, 65, 0.2);
        transform: scale(1.15);
      }

      .gallery-reaction-active {
        background: rgba(196, 164, 65, 0.15);
        border-color: rgba(196, 164, 65, 0.35);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.15);
      }

      /* ── Empty State ───────────────────────────── */
      .gallery-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 24px;
        flex: 1;
        text-align: center;
      }

      .gallery-empty-icon {
        font-size: 48px;
        opacity: 0.15;
        margin-bottom: 16px;
      }

      .gallery-empty-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 16px;
        color: rgba(196, 164, 65, 0.4);
        letter-spacing: 0.08em;
        margin-bottom: 8px;
      }

      .gallery-empty-sub {
        font-size: 12px;
        color: rgba(220, 210, 190, 0.25);
        letter-spacing: 0.04em;
      }

      /* ── Loading State ─────────────────────────── */
      .gallery-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 24px;
        flex: 1;
        text-align: center;
      }

      .gallery-loading-spinner {
        width: 32px;
        height: 32px;
        border: 2px solid rgba(196, 164, 65, 0.15);
        border-top-color: rgba(196, 164, 65, 0.6);
        border-radius: 50%;
        animation: gallery-spin 0.8s linear infinite;
        margin-bottom: 12px;
      }

      @keyframes gallery-spin {
        to { transform: rotate(360deg); }
      }

      .gallery-loading-text {
        font-size: 12px;
        color: rgba(196, 164, 65, 0.4);
        letter-spacing: 0.06em;
      }

      /* ── Load More ─────────────────────────────── */
      .gallery-load-more {
        display: block;
        margin: 8px auto 32px;
        background: rgba(196, 164, 65, 0.06);
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: rgba(196, 164, 65, 0.6);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        padding: 8px 32px;
        border-radius: 6px;
        cursor: pointer;
        letter-spacing: 0.08em;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .gallery-load-more:hover {
        background: rgba(196, 164, 65, 0.12);
        border-color: rgba(196, 164, 65, 0.3);
        color: rgba(196, 164, 65, 0.9);
      }

      /* ── Responsive ────────────────────────────── */
      @media (max-width: 640px) {
        .gallery-header {
          flex-direction: column;
          gap: 10px;
          align-items: stretch;
        }

        .gallery-search {
          width: 100%;
        }

        .gallery-grid {
          grid-template-columns: 1fr;
          padding: 8px 12px 24px;
        }
      }

      @media (min-width: 1200px) {
        .gallery-grid {
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        }
      }
    `,document.head.appendChild(t)}}export{N as GalleryPage};
