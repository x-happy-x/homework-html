import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';

const fillForm = ({ name, inn, address, kpp }) => {
  fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('ИНН'), { target: { value: inn } });
  fireEvent.change(screen.getByLabelText('Адрес'), { target: { value: address } });
  fireEvent.change(screen.getByLabelText('КПП'), { target: { value: kpp } });
};

describe('App', () => {
  it('передаёт исходные данные в таблицу и отображает структуру страницы', () => {
    render(<App />);

    expect(screen.getByRole('img', { name: 'МойСклад' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
    expect(screen.getByText('ООО «Альфа»')).toBeInTheDocument();
    expect(screen.getByText('АО «Север»')).toBeInTheDocument();
    expect(screen.getByText('© 2007-2024 ООО "Логнекс"')).toBeInTheDocument();
  });

  it('добавляет нового контрагента через модальное окно', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
    fillForm({
      name: 'ООО «Новый»',
      inn: '12345678901',
      address: 'г. Казань, ул. Новая, д. 1',
      kpp: '123456789',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('ООО «Новый»')).toBeInTheDocument();
    expect(screen.getByText('12345678901')).toBeInTheDocument();
  });

  it('редактирует контрагента по двойному клику строки', () => {
    render(<App />);

    fireEvent.doubleClick(screen.getByText('ООО «Альфа»').closest('tr'));
    fireEvent.change(screen.getByLabelText('Наименование'), {
      target: { value: 'ООО «Альфа Плюс»' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(screen.getByText('ООО «Альфа Плюс»')).toBeInTheDocument();
    expect(screen.queryByText('ООО «Альфа»')).not.toBeInTheDocument();
  });

  it('не изменяет контрагента после отмены', () => {
    render(<App />);

    fireEvent.doubleClick(screen.getByText('ООО «Альфа»').closest('tr'));
    fireEvent.change(screen.getByLabelText('Наименование'), {
      target: { value: 'Не сохранять' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('ООО «Альфа»')).toBeInTheDocument();
    expect(screen.queryByText('Не сохранять')).not.toBeInTheDocument();
  });

  it('удаляет выбранного контрагента', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Удалить ООО «Альфа»' }));

    expect(screen.queryByText('ООО «Альфа»')).not.toBeInTheDocument();
    expect(screen.getByText('АО «Север»')).toBeInTheDocument();
  });
});
