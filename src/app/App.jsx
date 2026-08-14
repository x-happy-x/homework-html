import { useState } from 'react';
import { ContragentsTable } from './contragents/table/ContragentsTable';
import { ContragentModal } from './contragents/modal/ContragentModal';
import { useContragents } from './contragents/context/ContragentsContext';
import logo from './logo.png';
import styles from './App.module.css';

export function App() {
  const {
    contragents,
    isLoading,
    error,
    addContragent,
    updateContragent,
    deleteContragent,
  } = useContragents();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedContragent, setSelectedContragent] = useState(null);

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

  const saveContragent = async (data) => {
    try {
      if (selectedContragent) {
        await updateContragent(selectedContragent.id, data);
      } else {
        await addContragent(data);
      }

      closeModal();
    } catch {
      // Контекст отображает ошибку, а форма остаётся открытой для повторной попытки.
    }
  };

  const removeContragent = (id) => {
    deleteContragent(id).catch(() => {
      // Сообщение об ошибке отображается из контекста.
    });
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
          {isLoading ? (
            <p className={styles.message} role="status">Загрузка контрагентов…</p>
          ) : (
            <ContragentsTable
              contragents={contragents}
              onEdit={openEditModal}
              onDelete={removeContragent}
            />
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}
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
