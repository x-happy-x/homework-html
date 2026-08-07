import { fireEvent, render, screen } from '@testing-library/react';
import { ContragentsTable } from './ContragentsTable';

const contragents = [
  {
    id: 1,
    name: 'ООО «Альфа»',
    inn: '77012345678',
    address: 'г. Москва, ул. Тверская, д. 12',
    kpp: '770101001',
  },
];

describe('ContragentsTable', () => {
  it('отображает данные контрагентов, переданные через props', () => {
    render(
      <ContragentsTable
        contragents={contragents}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText('Наименование')).toBeInTheDocument();
    expect(screen.getByText('ООО «Альфа»')).toBeInTheDocument();
    expect(screen.getByText('77012345678')).toBeInTheDocument();
    expect(screen.getByText('г. Москва, ул. Тверская, д. 12')).toBeInTheDocument();
    expect(screen.getByText('770101001')).toBeInTheDocument();
  });

  it('передаёт контрагента родителю по двойному клику на строку', () => {
    const onEdit = jest.fn();
    render(
      <ContragentsTable
        contragents={contragents}
        onEdit={onEdit}
        onDelete={jest.fn()}
      />,
    );

    fireEvent.doubleClick(screen.getByText('ООО «Альфа»').closest('tr'));

    expect(onEdit).toHaveBeenCalledWith(contragents[0]);
  });

  it('передаёт идентификатор родителю при удалении', () => {
    const onDelete = jest.fn();
    const onEdit = jest.fn();
    render(
      <ContragentsTable
        contragents={contragents}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Удалить ООО «Альфа»' }));

    expect(onDelete).toHaveBeenCalledWith(1);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('показывает пустое состояние', () => {
    render(
      <ContragentsTable
        contragents={[]}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText('Контрагенты не добавлены')).toBeInTheDocument();
  });
});
