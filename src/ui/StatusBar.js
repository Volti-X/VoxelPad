export class StatusBar {
  constructor(container) {
    this.tool = container.appendChild(document.createElement('span'));
    this.count = container.appendChild(document.createElement('span'));
    this.cell = container.appendChild(document.createElement('span'));
    this.message = container.appendChild(document.createElement('span'));
    this.message.className = 'message';
  }

  setTool(title) {
    this.tool.textContent = `Инструмент: ${title}`;
  }

  setCount(count) {
    this.count.textContent = `Вокселей: ${count}`;
  }

  setCell(cell) {
    this.cell.textContent = cell ? `Ячейка: ${cell.join(', ')}` : 'Ячейка: —';
  }

  setMessage(text) {
    this.message.textContent = text;
  }
}
