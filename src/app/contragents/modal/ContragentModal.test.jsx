import { fireEvent, render, screen } from '@testing-library/react';
import { ContragentModal } from './ContragentModal';

const contragent = {
  id: 7,
  name: 'ООО «Альфа»',
  inn: '77012345678',
  address: 'г. Москва, ул. Тверская, д. 12',
  kpp: '770101001',
};

const renderModal = (props = {}) => {
  const onSave = jest.fn();
  const onCancel = jest.fn();

  render(
    <ContragentModal
      isOpen
      contragent={null}
      onSave={onSave}
      onCancel={onCancel}
      {...props}
    />,
  );

  return { onSave, onCancel };
};

describe('ContragentModal', () => {
  it('не отображается в закрытом состоянии', () => {
    render(
      <ContragentModal
        isOpen={false}
        contragent={null}
        onSave={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('открывается с пустыми полями для нового контрагента', () => {
    renderModal();

    expect(screen.getByRole('heading', { name: 'Контрагент' })).toBeInTheDocument();
    expect(screen.getByLabelText('Наименование')).toHaveValue('');
    expect(screen.getByLabelText('ИНН')).toHaveValue('');
    expect(screen.getByLabelText('Адрес')).toHaveValue('');
    expect(screen.getByLabelText('КПП')).toHaveValue('');
  });

  it('получает данные редактируемого контрагента через props', () => {
    renderModal({ contragent });

    expect(screen.getByLabelText('Наименование')).toHaveValue(contragent.name);
    expect(screen.getByLabelText('ИНН')).toHaveValue(contragent.inn);
    expect(screen.getByLabelText('Адрес')).toHaveValue(contragent.address);
    expect(screen.getByLabelText('КПП')).toHaveValue(contragent.kpp);
  });

  it('передаёт заполненные данные родителю при сохранении', () => {
    const { onSave } = renderModal();

    fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: 'ООО «Тест»' } });
    fireEvent.change(screen.getByLabelText('ИНН'), { target: { value: '12345678901' } });
    fireEvent.change(screen.getByLabelText('Адрес'), { target: { value: 'г. Казань' } });
    fireEvent.change(screen.getByLabelText('КПП'), { target: { value: '123456789' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).toHaveBeenCalledWith({
      name: 'ООО «Тест»',
      inn: '12345678901',
      address: 'г. Казань',
      kpp: '123456789',
    });
  });

  it('не сохраняет форму с неверными ИНН и КПП', () => {
    const { onSave } = renderModal();

    fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: 'ООО «Тест»' } });
    fireEvent.change(screen.getByLabelText('ИНН'), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText('Адрес'), { target: { value: 'г. Казань' } });
    fireEvent.change(screen.getByLabelText('КПП'), { target: { value: '456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('ИНН должен содержать ровно 11 цифр')).toBeInTheDocument();
    expect(screen.getByText('КПП должен содержать ровно 9 цифр')).toBeInTheDocument();
  });

  it('проверяет обязательные поля при отправке пустой формы', () => {
    const { onSave } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Укажите наименование')).toBeInTheDocument();
    expect(screen.getByText('Укажите адрес')).toBeInTheDocument();
    expect(screen.getByText('ИНН должен содержать ровно 11 цифр')).toBeInTheDocument();
    expect(screen.getByText('КПП должен содержать ровно 9 цифр')).toBeInTheDocument();
  });

  it('не принимает буквы в ИНН и КПП правильной длины', () => {
    const { onSave } = renderModal();

    fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: 'ООО «Тест»' } });
    fireEvent.change(screen.getByLabelText('ИНН'), { target: { value: '1234567890A' } });
    fireEvent.change(screen.getByLabelText('Адрес'), { target: { value: 'г. Казань' } });
    fireEvent.change(screen.getByLabelText('КПП'), { target: { value: '12345678A' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('ИНН должен содержать ровно 11 цифр')).toBeInTheDocument();
    expect(screen.getByText('КПП должен содержать ровно 9 цифр')).toBeInTheDocument();
  });

  it('сообщает родителю об отмене без сохранения', () => {
    const { onSave, onCancel } = renderModal({ contragent });

    fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: 'Не сохранять' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });
});
