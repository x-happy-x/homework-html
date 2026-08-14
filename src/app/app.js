import html from './app.html';
import './app.css';
import { ContragentsTable } from './contragents/table/table';
import { ContragentModal } from './contragents/modal/modal';

const rootElement = document.getElementById('root');
rootElement.innerHTML = html;

const contragents = [
  {
    id: 1,
    name: 'ООО «Альфа»',
    inn: '77012345678',
    address: 'г. Москва, ул. Тверская, д. 12',
    kpp: '770101001',
  },
  {
    id: 2,
    name: 'АО «Север»',
    inn: '78123456789',
    address: 'г. Санкт-Петербург, Невский пр., д. 28',
    kpp: '781201001',
  },
  {
    id: 3,
    name: 'ООО «Вектор»',
    inn: '54098765432',
    address: 'г. Новосибирск, ул. Ленина, д. 7',
    kpp: '540901001',
  },
];

let nextId = Math.max(...contragents.map(({ id }) => id), 0) + 1;
let modal;

const table = new ContragentsTable({
  onEdit: (contragent) => modal.open(contragent),
  onDelete: deleteContragent,
});

modal = new ContragentModal({
  onSave: saveContragent,
});

table.mount(document.getElementById('contragents-table-slot'));
modal.mount(document.getElementById('contragents-modal-slot'));

document
  .getElementById('add-contragent-button')
  .addEventListener('click', () => modal.open());

function saveContragent({ id, data }) {
  if (id === null) {
    contragents.push({ id: nextId, ...data });
    nextId += 1;
  } else {
    const index = contragents.findIndex((contragent) => contragent.id === id);

    if (index !== -1) {
      contragents[index] = { id, ...data };
    }
  }

  table.render(contragents);
}

function deleteContragent(id) {
  const index = contragents.findIndex((contragent) => contragent.id === id);

  if (index !== -1) {
    contragents.splice(index, 1);
    table.render(contragents);
  }
}

table.render(contragents);
