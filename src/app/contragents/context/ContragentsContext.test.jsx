import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { ContragentsProvider, useContragents } from './ContragentsContext';

const contragent = {
  id: '1',
  name: 'ООО «Альфа»',
  inn: '77012345678',
  address: 'г. Москва',
  kpp: '770101001',
};

const changedData = {
  name: 'ООО «Альфа Плюс»',
  inn: '77012345678',
  address: 'г. Москва, ул. Новая, д. 1',
  kpp: '770101001',
};

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

function ContextConsumer() {
  const {
    contragents,
    isLoading,
    error,
    addContragent,
    updateContragent,
    deleteContragent,
  } = useContragents();

  if (isLoading) {
    return <p>Загрузка</p>;
  }

  return (
    <div>
      {error && <p role="alert">{error}</p>}
      <ul>
        {contragents.map((item) => <li key={item.id}>{item.name}</li>)}
      </ul>
      <button type="button" onClick={() => addContragent(changedData)}>Добавить</button>
      <button type="button" onClick={() => updateContragent('1', changedData)}>Изменить</button>
      <button type="button" onClick={() => deleteContragent('1')}>Удалить</button>
    </div>
  );
}

const renderContext = () => render(
  <ContragentsProvider apiUrl="/contragents">
    <ContextConsumer />
  </ContragentsProvider>,
);

describe('ContragentsContext', () => {
  afterEach(() => {
    delete global.fetch;
  });

  it('получает контрагентов с сервера', async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse([contragent]));

    renderContext();

    expect(screen.getByText('Загрузка')).toBeInTheDocument();
    expect(await screen.findByText(contragent.name)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith('/contragents', undefined);
  });

  it('отправляет нового контрагента методом POST и обновляет данные', async () => {
    const createdContragent = { id: '2', ...changedData };
    global.fetch = jest.fn()
      .mockResolvedValueOnce(jsonResponse([contragent]))
      .mockResolvedValueOnce(jsonResponse(createdContragent, 201));
    renderContext();
    await screen.findByText(contragent.name);

    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(await screen.findByText(changedData.name)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenLastCalledWith('/contragents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changedData),
    });
  });

  it('редактирует контрагента методом PATCH и обновляет данные', async () => {
    const updatedContragent = { id: '1', ...changedData };
    global.fetch = jest.fn()
      .mockResolvedValueOnce(jsonResponse([contragent]))
      .mockResolvedValueOnce(jsonResponse(updatedContragent));
    renderContext();
    await screen.findByText(contragent.name);

    fireEvent.click(screen.getByRole('button', { name: 'Изменить' }));

    expect(await screen.findByText(changedData.name)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenLastCalledWith('/contragents/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changedData),
    });
  });

  it('удаляет контрагента методом DELETE и обновляет данные', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce(jsonResponse([contragent]))
      .mockResolvedValueOnce(jsonResponse(null, 204));
    renderContext();
    await screen.findByText(contragent.name);

    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(screen.queryByText(contragent.name)).not.toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenLastCalledWith('/contragents/1', { method: 'DELETE' });
  });

  it('показывает ошибку загрузки', async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse(null, 500));

    renderContext();

    expect(await screen.findByRole('alert')).toHaveTextContent('Ошибка сервера: 500');
  });
});
