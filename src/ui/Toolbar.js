import { TOOLS } from '../logic/tools.js';

export class Toolbar {
  constructor(container, onSelect) {
    this.buttons = new Map();
    for (const tool of Object.values(TOOLS)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tool';
      button.textContent = tool.title;
      button.addEventListener('click', () => onSelect(tool.id));
      container.appendChild(button);
      this.buttons.set(tool.id, button);
    }
  }

  setActive(toolId) {
    for (const [id, button] of this.buttons) {
      button.classList.toggle('active', id === toolId);
    }
  }
}
