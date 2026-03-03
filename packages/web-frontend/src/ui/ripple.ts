let stylesInjected = false;

function injectRippleStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    .ripple-target {
      position: relative;
      overflow: hidden;
    }
    .ripple-ink {
      position: absolute;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.25);
      transform: scale(0);
      animation: rippleExpand 500ms ease-out forwards;
      pointer-events: none;
    }
    @keyframes rippleExpand {
      to {
        transform: scale(2.5);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

export function attachRipple(btn: HTMLElement): void {
  injectRippleStyles();
  btn.classList.add('ripple-target');
  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const ink = document.createElement('span');
    ink.className = 'ripple-ink';
    ink.style.width = ink.style.height = `${size}px`;
    ink.style.left = `${x}px`;
    ink.style.top = `${y}px`;
    btn.appendChild(ink);
    ink.addEventListener('animationend', () => ink.remove());
  });
}
