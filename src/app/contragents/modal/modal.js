import { Modal } from 'flowbite';
import html from './modal.html';
import './modal.css';

export class ContragentModal {
  constructor({ onSave }) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;

    this.element = wrapper.firstElementChild;
    this.form = this.element.querySelector('[data-element="form"]');
    this.nameInput = this.element.querySelector('[data-field="name"]');
    this.innInput = this.element.querySelector('[data-field="inn"]');
    this.addressInput = this.element.querySelector('[data-field="address"]');
    this.kppInput = this.element.querySelector('[data-field="kpp"]');
    this.innError = this.element.querySelector('[data-error="inn"]');
    this.kppError = this.element.querySelector('[data-error="kpp"]');
    this.onSave = onSave;
    this.editingId = null;
    this.modal = null;

    this.element
      .querySelector('[data-action="cancel"]')
      .addEventListener('click', () => this.close());
    this.innInput.addEventListener('input', () => this.validateInn());
    this.kppInput.addEventListener('input', () => this.validateKpp());
    this.form.addEventListener('submit', (event) => this.handleSubmit(event));
  }

  mount(container) {
    container.replaceChildren(this.element);
    this.modal = new Modal(this.element, {
      placement: 'center',
      backdrop: 'dynamic',
      closable: false,
    });
  }

  open(contragent = null) {
    this.editingId = contragent?.id ?? null;
    this.form.reset();
    this.clearValidation();

    if (contragent) {
      this.nameInput.value = contragent.name;
      this.innInput.value = contragent.inn;
      this.addressInput.value = contragent.address;
      this.kppInput.value = contragent.kpp;
    }

    this.modal.show();
    this.nameInput.focus();
  }

  close() {
    this.editingId = null;
    this.form.reset();
    this.clearValidation();
    this.modal.hide();
  }

  handleSubmit(event) {
    event.preventDefault();

    const numericFieldsAreValid = this.validateInn() && this.validateKpp();

    if (!numericFieldsAreValid || !this.form.checkValidity()) {
      this.form.reportValidity();
      return;
    }

    this.onSave({
      id: this.editingId,
      data: {
        name: this.nameInput.value.trim(),
        inn: this.innInput.value,
        address: this.addressInput.value.trim(),
        kpp: this.kppInput.value,
      },
    });

    this.close();
  }

  setValidationError(input, errorElement, message) {
    input.setCustomValidity(message);
    input.setAttribute('aria-invalid', String(Boolean(message)));
    errorElement.textContent = message;
    errorElement.classList.toggle('hidden', !message);
  }

  validateInn() {
    const message = /^\d{11}$/.test(this.innInput.value)
      ? ''
      : 'ИНН должен содержать ровно 11 цифр';
    this.setValidationError(this.innInput, this.innError, message);
    return !message;
  }

  validateKpp() {
    const message = /^\d{9}$/.test(this.kppInput.value)
      ? ''
      : 'КПП должен содержать ровно 9 цифр';
    this.setValidationError(this.kppInput, this.kppError, message);
    return !message;
  }

  clearValidation() {
    this.setValidationError(this.innInput, this.innError, '');
    this.setValidationError(this.kppInput, this.kppError, '');
  }
}
