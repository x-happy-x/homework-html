import html from './table.html';
import './table.css';

export class ContragentsTable {
  constructor({ onEdit, onDelete }) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;

    this.element = wrapper.firstElementChild;
    this.tableBody = this.element.querySelector('[data-element="table-body"]');
    this.rowTemplate = this.element.querySelector('[data-template="row"]');
    this.emptyRowTemplate = this.element.querySelector('[data-template="empty-row"]');
    this.onEdit = onEdit;
    this.onDelete = onDelete;
  }

  mount(container) {
    container.replaceChildren(this.element);
  }

  render(contragents) {
    this.tableBody.replaceChildren();

    if (contragents.length === 0) {
      this.tableBody.append(this.emptyRowTemplate.content.cloneNode(true));
      return;
    }

    contragents.forEach((contragent) => {
      const rowContent = this.rowTemplate.content.cloneNode(true);
      const row = rowContent.querySelector('tr');
      const deleteButton = rowContent.querySelector('[data-action="delete"]');

      rowContent.querySelector('[data-field="name"]').textContent = contragent.name;
      rowContent.querySelector('[data-field="inn"]').textContent = contragent.inn;
      rowContent.querySelector('[data-field="address"]').textContent = contragent.address;
      rowContent.querySelector('[data-field="kpp"]').textContent = contragent.kpp;

      row.addEventListener('dblclick', () => this.onEdit(contragent));
      deleteButton.setAttribute('aria-label', `Удалить контрагента ${contragent.name}`);
      deleteButton.addEventListener('click', (event) => {
        event.stopPropagation();
        this.onDelete(contragent.id);
      });
      deleteButton.addEventListener('dblclick', (event) => event.stopPropagation());

      this.tableBody.append(rowContent);
    });
  }
}
