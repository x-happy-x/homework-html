import { forwardRef, useEffect, useRef } from 'react';
import { Field, Form } from 'react-final-form';
import styles from './ContragentModal.module.css';

const emptyValues = {
  name: '',
  inn: '',
  address: '',
  kpp: '',
};

const required = (message) => (value) => (value?.trim() ? undefined : message);
const exactDigits = (length, message) => (value) => (
  new RegExp(`^\\d{${length}}$`).test(value) ? undefined : message
);

const validateName = required('Укажите наименование');
const validateInn = exactDigits(11, 'ИНН должен содержать ровно 11 цифр');
const validateAddress = required('Укажите адрес');
const validateKpp = exactDigits(9, 'КПП должен содержать ровно 9 цифр');

const getInitialValues = (contragent) => (contragent ? {
  name: contragent.name,
  inn: contragent.inn,
  address: contragent.address,
  kpp: contragent.kpp,
} : emptyValues);

const visibleError = (meta) => (
  meta.touched || meta.submitFailed ? meta.error : undefined
);

export function ContragentModal({ isOpen, contragent, onSave, onCancel }) {
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      nameInputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const submit = (values) => onSave({
    name: values.name.trim(),
    inn: values.inn,
    address: values.address.trim(),
    kpp: values.kpp,
  });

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

        <Form
          initialValues={getInitialValues(contragent)}
          onSubmit={submit}
          render={({ handleSubmit, submitting }) => (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <Field name="name" validate={validateName}>
                {({ input, meta }) => (
                  <FormInput
                    {...input}
                    ref={nameInputRef}
                    id="contragent-name"
                    label="Наименование"
                    error={visibleError(meta)}
                    placeholder="ООО «Компания»"
                    autoComplete="organization"
                  />
                )}
              </Field>
              <Field name="inn" validate={validateInn}>
                {({ input, meta }) => (
                  <FormInput
                    {...input}
                    id="contragent-inn"
                    label="ИНН"
                    error={visibleError(meta)}
                    placeholder="11 цифр"
                    inputMode="numeric"
                    maxLength="11"
                  />
                )}
              </Field>
              <Field name="address" validate={validateAddress}>
                {({ input, meta }) => (
                  <FormInput
                    {...input}
                    id="contragent-address"
                    label="Адрес"
                    error={visibleError(meta)}
                    placeholder="Город, улица, дом"
                    autoComplete="street-address"
                  />
                )}
              </Field>
              <Field name="kpp" validate={validateKpp}>
                {({ input, meta }) => (
                  <FormInput
                    {...input}
                    id="contragent-kpp"
                    label="КПП"
                    error={visibleError(meta)}
                    placeholder="9 цифр"
                    inputMode="numeric"
                    maxLength="9"
                  />
                )}
              </Field>

              <div className={styles.actions}>
                <button type="button" className={styles.cancelButton} onClick={onCancel}>
                  Отменить
                </button>
                <button type="submit" className={styles.saveButton} disabled={submitting}>
                  Сохранить
                </button>
              </div>
            </form>
          )}
        />
      </section>
    </div>
  );
}

const FormInput = forwardRef(function FormInput({ id, label, error, ...inputProps }, ref) {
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
