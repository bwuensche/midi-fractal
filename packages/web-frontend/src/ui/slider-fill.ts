let stylesInjected = false;

function injectSliderFillStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    input[type="range"].slider-fill {
      background: linear-gradient(
        to right,
        rgba(212, 178, 78, 0.45) 0%,
        rgba(212, 178, 78, 0.45) var(--fill-pct, 0%),
        rgba(255, 255, 255, 0.08) var(--fill-pct, 0%),
        rgba(255, 255, 255, 0.08) 100%
      );
    }
    input[type="range"].slider-fill:active {
      background: linear-gradient(
        to right,
        rgba(212, 178, 78, 0.75) 0%,
        rgba(212, 178, 78, 0.75) var(--fill-pct, 0%),
        rgba(255, 255, 255, 0.1) var(--fill-pct, 0%),
        rgba(255, 255, 255, 0.1) 100%
      );
    }
    input[type="range"].slider-fill::-webkit-slider-thumb {
      transition: transform 0.15s;
    }
    input[type="range"].slider-fill:hover::-webkit-slider-thumb {
      transform: scale(1.3);
    }
  `;
  document.head.appendChild(style);
}

export function attachSliderFill(slider: HTMLInputElement): void {
  injectSliderFillStyles();
  slider.classList.add('slider-fill');
  const update = () => {
    const min = parseFloat(slider.min) || 0;
    const max = parseFloat(slider.max) || 100;
    const val = parseFloat(slider.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--fill-pct', `${pct}%`);
  };
  slider.addEventListener('input', update);
  update();
}
