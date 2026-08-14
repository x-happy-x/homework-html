import { useRef, useState } from 'react';
import { ContragentsTable } from './contragents/table/ContragentsTable';
import { ContragentModal } from './contragents/modal/ContragentModal';
import logo from './logo.png';
import styles from './App.module.css';

const initialContragents = [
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

export function App() {
  const [contragents, setContragents] = useState(initialContragents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedContragent, setSelectedContragent] = useState(null);
  const nextId = useRef(Math.max(...initialContragents.map(({ id }) => id)) + 1);

  const openCreateModal = () => {
    setSelectedContragent(null);
    setIsModalOpen(true);
  };

  const openEditModal = (contragent) => {
    setSelectedContragent(contragent);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedContragent(null);
  };

  const saveContragent = (data) => {
    if (selectedContragent) {
      setContragents((currentContragents) => currentContragents.map((contragent) => (
        contragent.id === selectedContragent.id
          ? { id: selectedContragent.id, ...data }
          : contragent
      )));
    } else {
      const id = nextId.current;
      nextId.current += 1;
      setContragents((currentContragents) => [...currentContragents, { id, ...data }]);
    }

    closeModal();
  };

  const deleteContragent = (id) => {
    setContragents((currentContragents) => (
      currentContragents.filter((contragent) => contragent.id !== id)
    ));
  };

  return (
    <>
      <div className={styles.page}>
        <header className={styles.header}>
          <a href="#" className={styles.logoLink} aria-label="МойСклад — главная">
            <img src={logo} alt="МойСклад" className={styles.logo} />
          </a>

          <button type="button" className={styles.addButton} onClick={openCreateModal}>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Добавить
          </button>
        </header>

        <main className={styles.main}>
          <ContragentsTable
            contragents={contragents}
            onEdit={openEditModal}
            onDelete={deleteContragent}
          />
        </main>

        <footer className={styles.footer}>© 2007-2024 ООО &quot;Логнекс&quot;</footer>
      </div>

      <ContragentModal
        isOpen={isModalOpen}
        contragent={selectedContragent}
        onSave={saveContragent}
        onCancel={closeModal}
      />
    </>
  );
}
