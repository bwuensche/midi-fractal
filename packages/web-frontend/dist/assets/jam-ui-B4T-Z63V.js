var C=Object.defineProperty;var k=(p,e,t)=>e in p?C(p,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):p[e]=t;var c=(p,e,t)=>k(p,typeof e!="symbol"?e+"":e,t);class L{constructor(e,t){c(this,"container");c(this,"session");c(this,"panelEl",null);c(this,"participantsListEl",null);c(this,"chatMessagesEl",null);c(this,"chatInputEl",null);c(this,"sessionIdDisplayEl",null);c(this,"leaveBtn",null);c(this,"isVisible",!1);this.container=e,this.session=t,this.injectStyles(),this.session.onStateChange(a=>this.handleStateChange(a)),this.session.onChat(a=>this.addChatMessage(a)),this.session.onError(a=>this.showError(a))}showJoinModal(){return new Promise(e=>{const t=document.createElement("div");t.className="jam-modal-overlay";const a=document.createElement("div");a.className="jam-modal";const s=document.createElement("div");s.className="jam-modal-header",s.textContent="Jam Session",a.appendChild(s);const n=document.createElement("div");n.className="jam-modal-subtext",n.textContent="Collaborate with up to 4 musicians in real-time",a.appendChild(n);const i=document.createElement("div");i.className="jam-modal-tabs";const o=document.createElement("button");o.className="jam-modal-tab jam-modal-tab--active",o.textContent="Start a Jam";const d=document.createElement("button");d.className="jam-modal-tab",d.textContent="Join a Jam",i.appendChild(o),i.appendChild(d),a.appendChild(i);const r=document.createElement("div");r.className="jam-modal-content",a.appendChild(r);const m=this.buildStartForm(),u=this.buildJoinForm();r.appendChild(m);let b="start";o.addEventListener("click",()=>{b!=="start"&&(b="start",o.classList.add("jam-modal-tab--active"),d.classList.remove("jam-modal-tab--active"),r.innerHTML="",r.appendChild(m))}),d.addEventListener("click",()=>{b!=="join"&&(b="join",d.classList.add("jam-modal-tab--active"),o.classList.remove("jam-modal-tab--active"),r.innerHTML="",r.appendChild(u))}),t.addEventListener("click",l=>{l.target===t&&(t.remove(),e(null))});const g=l=>{l.key==="Escape"&&(t.remove(),document.removeEventListener("keydown",g),e(null))};document.addEventListener("keydown",g);const v=m.querySelector(".jam-modal-submit"),h=m.querySelector(".jam-modal-name-input");v.addEventListener("click",()=>{const l=h.value.trim();if(!l){h.classList.add("jam-modal-input--error");return}t.remove(),document.removeEventListener("keydown",g),e({action:"create",name:l})}),h.addEventListener("keydown",l=>{h.classList.remove("jam-modal-input--error"),l.key==="Enter"&&v.click()});const E=u.querySelector(".jam-modal-submit"),x=u.querySelector(".jam-modal-name-input"),f=u.querySelector(".jam-modal-session-input");E.addEventListener("click",()=>{const l=x.value.trim(),y=f.value.trim().toUpperCase();let j=!1;l||(x.classList.add("jam-modal-input--error"),j=!0),y||(f.classList.add("jam-modal-input--error"),j=!0),!j&&(t.remove(),document.removeEventListener("keydown",g),e({action:"join",name:l,sessionId:y}))}),x.addEventListener("keydown",l=>{x.classList.remove("jam-modal-input--error"),l.key==="Enter"&&E.click()}),f.addEventListener("keydown",l=>{f.classList.remove("jam-modal-input--error"),l.key==="Enter"&&E.click()}),t.appendChild(a),this.container.appendChild(t),setTimeout(()=>h.focus(),100)})}buildStartForm(){const e=document.createElement("div");e.className="jam-modal-form";const t=document.createElement("label");t.className="jam-modal-label",t.textContent="Your Name";const a=document.createElement("input");a.type="text",a.className="jam-modal-input jam-modal-name-input",a.placeholder="Enter your name...",a.maxLength=24;const s=document.createElement("button");return s.className="jam-modal-submit",s.textContent="Create Session",e.appendChild(t),e.appendChild(a),e.appendChild(s),e}buildJoinForm(){const e=document.createElement("div");e.className="jam-modal-form";const t=document.createElement("label");t.className="jam-modal-label",t.textContent="Your Name";const a=document.createElement("input");a.type="text",a.className="jam-modal-input jam-modal-name-input",a.placeholder="Enter your name...",a.maxLength=24;const s=document.createElement("label");s.className="jam-modal-label",s.textContent="Session Code";const n=document.createElement("input");n.type="text",n.className="jam-modal-input jam-modal-session-input",n.placeholder="e.g. ABC123",n.maxLength=6,n.style.textTransform="uppercase",n.style.letterSpacing="0.2em",n.style.textAlign="center",n.style.fontFamily="monospace",n.style.fontSize="1.1rem";const i=document.createElement("button");return i.className="jam-modal-submit",i.textContent="Join Session",e.appendChild(t),e.appendChild(a),e.appendChild(s),e.appendChild(n),e.appendChild(i),e}buildPanel(){if(this.panelEl)return;this.panelEl=document.createElement("div"),this.panelEl.id="jam-panel";const e=document.createElement("div");e.className="jam-panel-header";const t=document.createElement("span");t.className="jam-panel-title",t.textContent="Jam Session",this.sessionIdDisplayEl=document.createElement("span"),this.sessionIdDisplayEl.className="jam-panel-session-id",this.sessionIdDisplayEl.title="Click to copy session code",this.sessionIdDisplayEl.addEventListener("click",()=>{const r=this.session.getSessionId();r&&(navigator.clipboard.writeText(r).catch(()=>{}),this.sessionIdDisplayEl.classList.add("jam-panel-session-id--copied"),setTimeout(()=>{var m;(m=this.sessionIdDisplayEl)==null||m.classList.remove("jam-panel-session-id--copied")},1500))}),e.appendChild(t),e.appendChild(this.sessionIdDisplayEl),this.panelEl.appendChild(e);const a=document.createElement("div");a.className="jam-section-title",a.textContent="Participants",this.panelEl.appendChild(a),this.participantsListEl=document.createElement("div"),this.participantsListEl.className="jam-participants-list",this.panelEl.appendChild(this.participantsListEl);const s=document.createElement("div");s.className="jam-divider",this.panelEl.appendChild(s);const n=document.createElement("div");n.className="jam-section-title",n.textContent="Chat",this.panelEl.appendChild(n),this.chatMessagesEl=document.createElement("div"),this.chatMessagesEl.className="jam-chat-messages",this.panelEl.appendChild(this.chatMessagesEl);const i=document.createElement("div");i.className="jam-chat-input-row",this.chatInputEl=document.createElement("input"),this.chatInputEl.type="text",this.chatInputEl.className="jam-chat-input",this.chatInputEl.placeholder="Type a message...",this.chatInputEl.maxLength=500,this.chatInputEl.addEventListener("keydown",r=>{if(r.key==="Enter"){const m=this.chatInputEl.value.trim();m&&(this.session.sendChat(m),this.chatInputEl.value="")}r.stopPropagation()});const o=document.createElement("button");o.className="jam-chat-send",o.innerHTML="&#9654;",o.addEventListener("click",()=>{const r=this.chatInputEl.value.trim();r&&(this.session.sendChat(r),this.chatInputEl.value="")}),i.appendChild(this.chatInputEl),i.appendChild(o),this.panelEl.appendChild(i);const d=document.createElement("div");d.className="jam-divider",this.panelEl.appendChild(d),this.leaveBtn=document.createElement("button"),this.leaveBtn.className="jam-leave-btn",this.leaveBtn.textContent="Leave Session",this.leaveBtn.addEventListener("click",()=>{this.session.leaveSession(),this.hide()}),this.panelEl.appendChild(this.leaveBtn),this.container.appendChild(this.panelEl)}handleStateChange(e){if(!e.sessionId){this.hide();return}this.sessionIdDisplayEl&&(this.sessionIdDisplayEl.textContent=e.sessionId),this.updateParticipants(e.participants)}updateParticipants(e){if(!this.participantsListEl)return;this.participantsListEl.innerHTML="";const t=this.session.getParticipantId(),a=this.session.getIsHost();for(const s of e){const n=document.createElement("div");n.className="jam-participant-row";const i=document.createElement("span");i.className="jam-participant-dot",i.style.backgroundColor=s.color;const o=document.createElement("span");if(o.className="jam-participant-name",o.textContent=s.name||"Unknown",s.id===t&&(o.textContent+=" (you)"),n.appendChild(i),n.appendChild(o),a&&s.id===t){const d=document.createElement("span");d.className="jam-participant-badge",d.textContent="HOST",n.appendChild(d)}this.participantsListEl.appendChild(n)}}addChatMessage(e){if(!this.chatMessagesEl)return;const t=document.createElement("div");t.className="jam-chat-msg";const a=this.session.getParticipantById(e.participantId),s=(a==null?void 0:a.color)??"#888",n=document.createElement("span");n.className="jam-chat-name",n.style.color=s,n.textContent=e.name;const i=document.createElement("span");i.className="jam-chat-text",i.textContent=e.text,t.appendChild(n),t.appendChild(i),this.chatMessagesEl.appendChild(t),this.chatMessagesEl.scrollTop=this.chatMessagesEl.scrollHeight}showError(e){if(!this.chatMessagesEl)return;const t=document.createElement("div");t.className="jam-chat-msg jam-chat-error",t.textContent=e,this.chatMessagesEl.appendChild(t),this.chatMessagesEl.scrollTop=this.chatMessagesEl.scrollHeight}show(){this.panelEl||this.buildPanel(),this.isVisible=!0,this.panelEl.classList.add("jam-panel--open")}hide(){this.isVisible=!1,this.panelEl&&this.panelEl.classList.remove("jam-panel--open")}toggle(){this.isVisible?this.hide():this.show()}getIsVisible(){return this.isVisible}destroy(){this.panelEl&&(this.panelEl.remove(),this.panelEl=null);const e=document.getElementById("jam-styles");e&&e.remove()}injectStyles(){if(document.getElementById("jam-styles"))return;const e=document.createElement("style");e.id="jam-styles",e.textContent=`
      /* ── Modal Overlay ───────────────────────────── */

      .jam-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: rgba(2, 4, 10, 0.75);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: jam-fade-in 0.2s ease-out;
      }

      @keyframes jam-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* ── Modal ───────────────────────────────────── */

      .jam-modal {
        width: 380px;
        max-width: 90vw;
        background: rgba(8, 12, 24, 0.95);
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 16px;
        box-shadow:
          0 0 80px rgba(26, 58, 138, 0.15),
          0 0 40px rgba(196, 164, 65, 0.05),
          inset 0 1px 0 rgba(255, 255, 255, 0.04);
        padding: 32px 28px;
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        animation: jam-modal-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      @keyframes jam-modal-in {
        from {
          opacity: 0;
          transform: scale(0.95) translateY(10px);
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }

      .jam-modal-header {
        font-size: 1.4rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.85);
        text-align: center;
        margin-bottom: 4px;
      }

      .jam-modal-subtext {
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
        margin-bottom: 24px;
        letter-spacing: 0.04em;
      }

      /* ── Tabs ────────────────────────────────────── */

      .jam-modal-tabs {
        display: flex;
        gap: 0;
        margin-bottom: 20px;
        border-bottom: 1px solid rgba(196, 164, 65, 0.1);
      }

      .jam-modal-tab {
        flex: 1;
        padding: 10px 0;
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        color: rgba(255, 255, 255, 0.4);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.08em;
        cursor: pointer;
        transition: all 0.2s;
      }

      .jam-modal-tab:hover {
        color: rgba(255, 255, 255, 0.7);
      }

      .jam-modal-tab--active {
        color: rgba(196, 164, 65, 0.9);
        border-bottom-color: rgba(196, 164, 65, 0.6);
      }

      /* ── Form ────────────────────────────────────── */

      .jam-modal-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .jam-modal-label {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.5);
        margin-bottom: -6px;
      }

      .jam-modal-input {
        padding: 10px 14px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 8px;
        color: rgba(255, 255, 255, 0.9);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.95rem;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }

      .jam-modal-input::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }

      .jam-modal-input:focus {
        border-color: rgba(196, 164, 65, 0.4);
        box-shadow: 0 0 12px rgba(196, 164, 65, 0.08);
      }

      .jam-modal-input--error {
        border-color: rgba(220, 80, 80, 0.6) !important;
        box-shadow: 0 0 8px rgba(220, 80, 80, 0.15) !important;
      }

      .jam-modal-submit {
        margin-top: 8px;
        padding: 12px 20px;
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.2) 0%, rgba(196, 164, 65, 0.1) 100%);
        border: 1px solid rgba(196, 164, 65, 0.35);
        border-radius: 8px;
        color: rgba(196, 164, 65, 0.95);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.9rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
      }

      .jam-modal-submit:hover {
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.3) 0%, rgba(196, 164, 65, 0.15) 100%);
        border-color: rgba(196, 164, 65, 0.5);
        box-shadow: 0 0 20px rgba(196, 164, 65, 0.12);
      }

      .jam-modal-submit:active {
        transform: scale(0.98);
      }

      /* ── Sidebar Panel ───────────────────────────── */

      #jam-panel {
        position: fixed;
        right: 0;
        top: 0;
        width: 300px;
        height: 100%;
        z-index: 15;
        background: rgba(5, 8, 16, 0.85);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border-left: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.03);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.75);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
      }

      #jam-panel.jam-panel--open {
        transform: translateX(0);
      }

      /* ── Panel Header ────────────────────────────── */

      .jam-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 20px 14px;
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .jam-panel-title {
        font-size: 0.9rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
      }

      .jam-panel-session-id {
        font-family: monospace;
        font-size: 0.85rem;
        letter-spacing: 0.15em;
        color: rgba(196, 164, 65, 0.9);
        background: rgba(196, 164, 65, 0.08);
        padding: 4px 10px;
        border-radius: 6px;
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
        user-select: all;
      }

      .jam-panel-session-id:hover {
        background: rgba(196, 164, 65, 0.15);
      }

      .jam-panel-session-id--copied {
        background: rgba(100, 200, 100, 0.15) !important;
        color: rgba(100, 200, 100, 0.9) !important;
      }

      /* ── Section Title ───────────────────────────── */

      .jam-section-title {
        font-size: 0.65rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.45);
        padding: 12px 20px 6px;
        flex-shrink: 0;
      }

      .jam-divider {
        height: 1px;
        background: rgba(196, 164, 65, 0.06);
        margin: 4px 16px;
        flex-shrink: 0;
      }

      /* ── Participants ────────────────────────────── */

      .jam-participants-list {
        padding: 4px 20px 8px;
        flex-shrink: 0;
      }

      .jam-participant-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 0;
      }

      .jam-participant-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
        box-shadow: 0 0 6px currentColor;
      }

      .jam-participant-name {
        font-size: 0.85rem;
        color: rgba(255, 255, 255, 0.75);
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .jam-participant-badge {
        font-size: 0.55rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: rgba(196, 164, 65, 0.8);
        background: rgba(196, 164, 65, 0.1);
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 4px;
        padding: 2px 6px;
      }

      /* ── Chat ────────────────────────────────────── */

      .jam-chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 8px 20px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 80px;
      }

      .jam-chat-msg {
        font-size: 0.8rem;
        line-height: 1.4;
        word-wrap: break-word;
      }

      .jam-chat-name {
        font-weight: 600;
        margin-right: 6px;
      }

      .jam-chat-name::after {
        content: ':';
      }

      .jam-chat-text {
        color: rgba(255, 255, 255, 0.65);
      }

      .jam-chat-error {
        color: rgba(220, 100, 100, 0.8);
        font-style: italic;
        font-size: 0.75rem;
      }

      .jam-chat-input-row {
        display: flex;
        gap: 6px;
        padding: 8px 16px 12px;
        flex-shrink: 0;
      }

      .jam-chat-input {
        flex: 1;
        padding: 8px 12px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.85);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        outline: none;
        transition: border-color 0.2s;
      }

      .jam-chat-input::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }

      .jam-chat-input:focus {
        border-color: rgba(196, 164, 65, 0.3);
      }

      .jam-chat-send {
        width: 34px;
        height: 34px;
        background: rgba(196, 164, 65, 0.1);
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 6px;
        color: rgba(196, 164, 65, 0.7);
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .jam-chat-send:hover {
        background: rgba(196, 164, 65, 0.2);
        color: rgba(196, 164, 65, 0.95);
      }

      /* ── Leave Button ────────────────────────────── */

      .jam-leave-btn {
        margin: 8px 16px 16px;
        padding: 10px;
        background: rgba(180, 60, 60, 0.1);
        border: 1px solid rgba(180, 60, 60, 0.25);
        border-radius: 8px;
        color: rgba(180, 60, 60, 0.8);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
      }

      .jam-leave-btn:hover {
        background: rgba(180, 60, 60, 0.2);
        border-color: rgba(180, 60, 60, 0.4);
        color: rgba(220, 80, 80, 0.95);
      }

      /* ── Scrollbar ───────────────────────────────── */

      .jam-chat-messages::-webkit-scrollbar {
        width: 4px;
      }
      .jam-chat-messages::-webkit-scrollbar-track {
        background: transparent;
      }
      .jam-chat-messages::-webkit-scrollbar-thumb {
        background: rgba(196, 164, 65, 0.15);
        border-radius: 2px;
      }
      .jam-chat-messages::-webkit-scrollbar-thumb:hover {
        background: rgba(196, 164, 65, 0.3);
      }
    `,document.head.appendChild(e)}}export{L as JamUI};
