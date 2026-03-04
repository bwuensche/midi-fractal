let stylesInjected = false;

function injectLoadingStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    .loading-dots {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      justify-content: center;
    }
    .loading-dots span {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.8);
      animation: dotPulse 1s ease-in-out infinite;
    }
    .loading-dots span:nth-child(2) { animation-delay: 0.15s; }
    .loading-dots span:nth-child(3) { animation-delay: 0.3s; }
    @keyframes dotPulse {
      0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
      40% { opacity: 1; transform: scale(1.2); }
    }
  `;
  document.head.appendChild(style);
}

export async function withLoadingState(btn: HTMLButtonElement, action: () => Promise<void>): Promise<void> {
  injectLoadingStyles();
  const origText = btn.textContent || '';
  const origHTML = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="loading-dots"><span></span><span></span><span></span></span>';
  try {
    await action();
    btn.innerHTML = '';
    btn.textContent = '\u2713';
    btn.style.color = 'rgba(100, 200, 100, 0.9)';
    await new Promise(r => setTimeout(r, 600));
  } catch {
    btn.innerHTML = '';
    btn.textContent = '\u2717';
    btn.style.color = 'rgba(220, 50, 50, 0.9)';
    await new Promise(r => setTimeout(r, 600));
  } finally {
    btn.innerHTML = origHTML;
    btn.textContent = origText;
    btn.style.color = '';
    btn.disabled = false;
  }
}
