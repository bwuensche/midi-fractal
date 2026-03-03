var u=Object.defineProperty;var y=(d,e,t)=>e in d?u(d,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):d[e]=t;var l=(d,e,t)=>y(d,typeof e!="symbol"?e+"":e,t);import{f,d as b,e as x}from"./index-CDnMKTyC.js";const E=20;class k{constructor(e,t){l(this,"container");l(this,"router");l(this,"built",!1);l(this,"gridEl",null);l(this,"searchInput",null);l(this,"loadMoreBtn",null);l(this,"emptyEl",null);l(this,"statusEl",null);l(this,"items",[]);l(this,"total",0);l(this,"searchQuery","");l(this,"loading",!1);l(this,"searchTimeout",null);l(this,"onLoadCallback",null);this.container=e,this.router=t}build(){if(this.built)return;this.built=!0,this.injectStyles();const e=document.createElement("div");e.className="gallery-page";const t=document.createElement("div");t.className="gallery-header";const o=document.createElement("div");o.style.cssText="display: flex; align-items: center; gap: 12px;";const n=document.createElement("button");n.className="gallery-btn",n.textContent="← Viewer",n.addEventListener("click",()=>this.router.navigate("viewer")),o.appendChild(n);const a=document.createElement("div");a.className="gallery-title",a.textContent="Gallery",o.appendChild(a),t.appendChild(o);const i=document.createElement("div");i.className="gallery-search-wrap";const s=document.createElement("span");s.className="gallery-search-icon",s.textContent="🔍",i.appendChild(s),this.searchInput=document.createElement("input"),this.searchInput.className="gallery-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>this.handleSearchInput()),i.appendChild(this.searchInput),t.appendChild(i),e.appendChild(t),this.statusEl=document.createElement("div"),this.statusEl.className="gallery-status",e.appendChild(this.statusEl),this.gridEl=document.createElement("div"),this.gridEl.className="gallery-grid",e.appendChild(this.gridEl),this.emptyEl=document.createElement("div"),this.emptyEl.className="gallery-empty",this.emptyEl.innerHTML=`
      <div class="gallery-empty-icon">♫</div>
      <div class="gallery-empty-title">No compositions found</div>
      <div class="gallery-empty-sub">Published compositions will appear here</div>
    `,this.emptyEl.style.display="none",e.appendChild(this.emptyEl),this.loadMoreBtn=document.createElement("button"),this.loadMoreBtn.className="gallery-load-more",this.loadMoreBtn.textContent="Load More",this.loadMoreBtn.style.display="none",this.loadMoreBtn.addEventListener("click",()=>this.loadMore()),e.appendChild(this.loadMoreBtn),this.container.appendChild(e),this.refresh()}refresh(){this.items=[],this.total=0,this.fetchItems(0)}onLoad(e){this.onLoadCallback=e}destroy(){this.container.innerHTML="",this.gridEl=null,this.searchInput=null,this.loadMoreBtn=null,this.emptyEl=null,this.statusEl=null,this.items=[],this.total=0,this.built=!1,this.searchTimeout&&(clearTimeout(this.searchTimeout),this.searchTimeout=null)}handleSearchInput(){this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(()=>{var e;this.searchQuery=((e=this.searchInput)==null?void 0:e.value.trim())??"",this.items=[],this.total=0,this.fetchItems(0)},300)}async fetchItems(e){if(!this.loading){this.loading=!0,this.updateStatus("Loading...");try{const t=await f({limit:E,offset:e,search:this.searchQuery||void 0});e===0?this.items=t.items:this.items=this.items.concat(t.items),this.total=t.total,this.renderGrid(),this.updateLoadMoreVisibility(),this.updateEmptyState(),this.updateStatus(this.total>0?`Showing ${this.items.length} of ${this.total} compositions`:"")}catch(t){console.error("Gallery fetch error:",t),this.updateStatus("Failed to load gallery. Is the API server running?"),this.updateEmptyState()}finally{this.loading=!1}}}loadMore(){this.fetchItems(this.items.length)}renderGrid(){if(this.gridEl){this.gridEl.innerHTML="";for(const e of this.items)this.gridEl.appendChild(this.createCard(e))}}createCard(e){const t=document.createElement("div");t.className="gallery-card";const o=document.createElement("div");o.className="gallery-card-title",o.textContent=e.title||"Untitled",t.appendChild(o);const n=document.createElement("div");n.className="gallery-card-author",n.textContent=e.author||"Anonymous",t.appendChild(n);const a=document.createElement("div");if(a.className="gallery-card-meta",e.genre){const r=document.createElement("span");r.className="gallery-card-genre",r.textContent=e.genre,a.appendChild(r)}if(e.tempo){const r=document.createElement("span");r.className="gallery-card-meta-item",r.textContent=`${e.tempo} BPM`,a.appendChild(r)}const i=document.createElement("span");i.className="gallery-card-meta-item",i.textContent=`${e.trackCount} track${e.trackCount!==1?"s":""}`,a.appendChild(i),t.appendChild(a);const s=document.createElement("div");if(s.className="gallery-card-date",s.textContent=this.formatDate(e.publishedAt),t.appendChild(s),e.provenance){const r=document.createElement("div");r.className="gallery-card-provenance";const h=document.createElement("span");h.className="gallery-card-fork-icon",h.textContent="⑂",r.appendChild(h);const m=document.createElement("span");m.textContent=`Forked from ${e.provenance.originalTitle||"Unknown"}`,e.provenance.generation>1&&(m.textContent+=` (gen ${e.provenance.generation})`),r.appendChild(m),t.appendChild(r)}const c=document.createElement("div");c.className="gallery-card-actions";const p=document.createElement("button");p.className="gallery-btn gallery-btn-play",p.textContent="▶ Play",p.addEventListener("click",r=>{r.stopPropagation(),this.handlePlay(e.id)}),c.appendChild(p);const g=document.createElement("button");return g.className="gallery-btn gallery-btn-fork",g.textContent="⑂ Fork",g.addEventListener("click",r=>{r.stopPropagation(),this.handleFork(e.id)}),c.appendChild(g),t.appendChild(c),t}async handlePlay(e){try{this.updateStatus("Loading composition...");const t=await b(e);this.onLoadCallback&&this.onLoadCallback(t),this.router.navigate("viewer")}catch(t){console.error("Failed to load composition:",t),this.updateStatus("Failed to load composition")}}async handleFork(e){try{this.updateStatus("Forking composition...");const t=await x(e);this.onLoadCallback&&this.onLoadCallback(t),this.router.navigate("editor")}catch(t){console.error("Failed to fork composition:",t),this.updateStatus("Failed to fork composition")}}updateStatus(e){this.statusEl&&(this.statusEl.textContent=e)}updateEmptyState(){if(!this.emptyEl||!this.gridEl)return;const e=this.items.length===0&&!this.loading;this.emptyEl.style.display=e?"flex":"none",this.gridEl.style.display=e?"none":"grid"}updateLoadMoreVisibility(){if(!this.loadMoreBtn)return;const e=this.items.length<this.total;this.loadMoreBtn.style.display=e?"block":"none"}formatDate(e){try{const t=new Date(e),o=new Date,n=o.getTime()-t.getTime(),a=Math.floor(n/(1e3*60*60*24));return a===0?"Today":a===1?"Yesterday":a<7?`${a} days ago`:a<30?`${Math.floor(a/7)} weeks ago`:t.toLocaleDateString("en-US",{month:"short",day:"numeric",year:t.getFullYear()!==o.getFullYear()?"numeric":void 0})}catch{return e}}injectStyles(){if(document.getElementById("gallery-styles"))return;const t=document.createElement("style");t.id="gallery-styles",t.textContent=`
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
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: border-color 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
        cursor: default;
      }

      .gallery-card:hover {
        border-color: rgba(196, 164, 65, 0.3);
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(196, 164, 65, 0.06);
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
      }

      .gallery-card-author {
        font-size: 12px;
        color: rgba(220, 210, 190, 0.45);
        letter-spacing: 0.04em;
      }

      .gallery-card-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 2px;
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
      }

      .gallery-card-provenance {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        color: rgba(160, 140, 200, 0.5);
        letter-spacing: 0.04em;
        padding-top: 2px;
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
        padding-top: 10px;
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
    `,document.head.appendChild(t)}}export{k as GalleryPage};
