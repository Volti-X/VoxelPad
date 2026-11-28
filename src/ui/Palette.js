export const DEFAULT_COLORS = [
  '#ffffff', '#c9ced6', '#7a828e', '#1f2328',
  '#e5484d', '#f76b15', '#ffc53d', '#8b5a2b',
  '#46a758', '#12a594', '#4c9aff', '#3e63dd',
  '#8e4ec6', '#d6409f', '#f5c6a5', '#99d52a',
];

export class Palette {
  constructor(container, onSelect) {
    this.swatches = new Map();

    const title = document.createElement('h2');
    title.textContent = 'Палитра';
    container.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'swatches';
    for (const color of DEFAULT_COLORS) {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = 'swatch';
      swatch.style.background = color;
      swatch.title = color;
      swatch.setAttribute('aria-label', `Цвет ${color}`);
      swatch.addEventListener('click', () => onSelect(color));
      grid.appendChild(swatch);
      this.swatches.set(color, swatch);
    }
    container.appendChild(grid);

    const label = document.createElement('label');
    label.className = 'custom-color';
    label.textContent = 'Свой цвет';
    this.input = document.createElement('input');
    this.input.type = 'color';
    this.input.addEventListener('input', () => onSelect(this.input.value));
    label.appendChild(this.input);
    container.appendChild(label);

    this.current = document.createElement('div');
    this.current.className = 'current-color';
    container.appendChild(this.current);
  }

  setActive(color) {
    for (const [value, swatch] of this.swatches) {
      swatch.classList.toggle('active', value === color);
    }
    this.input.value = color;
    this.current.textContent = `Текущий цвет: ${color}`;
  }
}
