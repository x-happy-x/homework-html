import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { App } from './App';
import { ContragentsProvider } from './contragents/context/ContragentsContext';

const initialContragents = [
  {
    id: '1',
    name: 'ООО «Альфа»',
    inn: '77012345678',
    address: 'г. Москва, ул. Тверская, д. 12',
    kpp: '770101001',
  },
  {
    id: '2',
    name: 'АО «Север»',
    inn: '78123456789',
    address: 'г. Санкт-Петербург, Невский пр., д. 28',
    kpp: '781201001',
  },
];

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const fillForm = ({ name, inn, address, kpp }) => {
  fireEvent.change(screen.getByLabelText('Наименование'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('ИНН'), { target: { value: inn } });
  fireEvent.change(screen.getByLabelText('Адрес'), { target: { value: address } });
  fireEvent.change(screen.getByLabelText('КПП'), { target: { value: kpp } });
};

const renderApp = () => render(
  <ContragentsProvider apiUrl="/contragents">
    <App />
  </ContragentsProvider>,
);

describe('App', () => {
  beforeEach(() => {
    global.fetch = jest.fn(async (url, options = {}) => {
      const method = options.method || 'GET';

      if (method === 'GET') {
        return jsonResponse(initialContragents);
      }

      if (method === 'POST') {
        return jsonResponse({ id: '3', ...JSON.parse(options.body) }, 201);
      }

      if (method === 'PATCH') {
        return jsonResponse({ id: url.split('/').at(-1), ...JSON.parse(options.body) });
      }

      return jsonResponse(null, 204);
    });
  });

  afterEach(() => {
    delete global.fetch;
  });

  it('получает данные через контекст и отображает структуру страницы', async () => {
    renderApp();

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка контрагентов');
    expect(await screen.findByText('ООО «Альфа»')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'МойСклад' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
    expect(screen.getByText('АО «Север»')).toBeInTheDocument();
    expect(screen.getByText('© 2007-2024 ООО "Логнекс"')).toBeInTheDocument();
  });

  it('добавляет нового контрагента через API контекста', async () => {
    renderApp();
    await screen.findByText('ООО «Альфа»');

    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
    fillForm({
      name: 'ООО «Новый»',
      inn: '12345678901',
      address: 'г. Казань, ул. Новая, д. 1',
      kpp: '123456789',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(await screen.findByText('ООО «Новый»')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('12345678901')).toBeInTheDocument();
  });

  it('редактирует контрагента по двойному клику строки через API контекста', async () => {
    renderApp();
    await screen.findByText('ООО «Альфа»');

    fireEvent.doubleClick(screen.getByText('ООО «Альфа»').closest('tr'));
    fireEvent.change(screen.getByLabelText('Наименование'), {
      target: { value: 'ООО «Альфа Плюс»' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(await screen.findByText('ООО «Альфа Плюс»')).toBeInTheDocument();
    expect(screen.queryByText('ООО «Альфа»')).not.toBeInTheDocument();
  });

  it('не изменяет контрагента после отмены', async () => {
    renderApp();
    await screen.findByText('ООО «Альфа»');

    fireEvent.doubleClick(screen.getByText('ООО «Альфа»').closest('tr'));
    fireEvent.change(screen.getByLabelText('Наименование'), {
      target: { value: 'Не сохранять' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('ООО «Альфа»')).toBeInTheDocument();
    expect(screen.queryByText('Не сохранять')).not.toBeInTheDocument();
  });

  it('удаляет выбранного контрагента через API контекста', async () => {
    renderApp();
    await screen.findByText('ООО «Альфа»');

    fireEvent.click(screen.getByRole('button', { name: 'Удалить ООО «Альфа»' }));

    await waitFor(() => {
      expect(screen.queryByText('ООО «Альфа»')).not.toBeInTheDocument();
    });
    expect(screen.getByText('АО «Север»')).toBeInTheDocument();
  });
});
