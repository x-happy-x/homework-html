import { forwardRef, useEffect, useRef, useState } from 'react';
import styles from './ContragentModal.module.css';

const emptyValues = {
  name: '',
  inn: '',
  address: '',
  kpp: '',
};

export function ContragentModal({ isOpen, contragent, onSave, onCancel }) {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setValues(contragent ? {
      name: contragent.name,
      inn: contragent.inn,
      address: contragent.address,
      kpp: contragent.kpp,
    } : emptyValues);
    setErrors({});
  }, [contragent, isOpen]);

  useEffect(() => {
    if (isOpen) {
      nameInputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const changeField = (event) => {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = 'Укажите наименование';
    }

    if (!/^\d{11}$/.test(values.inn)) {
      nextErrors.inn = 'ИНН должен содержать ровно 11 цифр';
    }

    if (!values.address.trim()) {
      nextErrors.address = 'Укажите адрес';
    }

    if (!/^\d{9}$/.test(values.kpp)) {
      nextErrors.kpp = 'КПП должен содержать ровно 9 цифр';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    onSave({
      name: values.name.trim(),
      inn: values.inn,
      address: values.address.trim(),
      kpp: values.kpp,
    });
  };

  return (
    <div className={styles.backdrop}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contragent-modal-title"
      >
        <header className={styles.header}>
          <h2 id="contragent-modal-title">Контрагент</h2>
        </header>

        <form className={styles.form} onSubmit={submit} noValidate>
          <Field
            ref={nameInputRef}
            id="contragent-name"
            label="Наименование"
            name="name"
            value={values.name}
            error={errors.name}
            placeholder="ООО «Компания»"
            autoComplete="organization"
            onChange={changeField}
          />
          <Field
            id="contragent-inn"
            label="ИНН"
            name="inn"
            value={values.inn}
            error={errors.inn}
            placeholder="11 цифр"
            inputMode="numeric"
            maxLength="11"
            onChange={changeField}
          />
          <Field
            id="contragent-address"
            label="Адрес"
            name="address"
            value={values.address}
            error={errors.address}
            placeholder="Город, улица, дом"
            autoComplete="street-address"
            onChange={changeField}
          />
          <Field
            id="contragent-kpp"
            label="КПП"
            name="kpp"
            value={values.kpp}
            error={errors.kpp}
            placeholder="9 цифр"
            inputMode="numeric"
            maxLength="9"
            onChange={changeField}
          />

          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onCancel}>
              Отменить
            </button>
            <button type="submit" className={styles.saveButton}>
              Сохранить
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

const Field = forwardRef(function Field({ id, label, error, ...inputProps }, ref) {
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && <p id={errorId} className={styles.error}>{error}</p>}
    </div>
  );
});
