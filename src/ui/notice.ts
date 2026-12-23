/**
 * A message over the whole page, for when the game can't be drawn. It stands alone (no other
 * screen needs to work) and offers to reload.
 */
export class Notice {
  private readonly heading = document.createElement('h1');
  private readonly text = document.createElement('p');

  constructor(private readonly root: HTMLElement) {
    const panel = document.createElement('div');
    panel.className = 'panel notice';
    const reload = document.createElement('button');
    reload.className = 'fly';
    reload.textContent = 'RELOAD';
    reload.addEventListener('click', () => location.reload());
    panel.append(this.heading, this.text, reload);
    root.setAttribute('role', 'alert');
    root.append(panel);
  }

  show(heading: string, text: string): void {
    this.heading.textContent = heading;
    this.text.textContent = text;
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }
}
