export class ActionBar {
  constructor(container, actions) {
    this.buttons = new Map();
    for (const action of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.title;
      if (action.hint) button.title = action.hint;
      button.addEventListener('click', action.run);
      container.appendChild(button);
      this.buttons.set(action.id, button);
    }
  }

  setEnabled(id, enabled) {
    this.buttons.get(id).disabled = !enabled;
  }
}
