import styles from './ContragentsTable.module.css';

export function ContragentsTable({ contragents, onEdit, onDelete }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={styles.srOnly}>Список контрагентов</caption>
        <colgroup>
          <col className={styles.nameColumn} />
          <col className={styles.innColumn} />
          <col className={styles.addressColumn} />
          <col className={styles.kppColumn} />
          <col className={styles.actionsColumn} />
        </colgroup>
        <thead className={styles.head}>
          <tr>
            <th scope="col">Наименование</th>
            <th scope="col">ИНН</th>
            <th scope="col">Адрес</th>
            <th scope="col">КПП</th>
            <th scope="col"><span className={styles.srOnly}>Действия</span></th>
          </tr>
        </thead>
        <tbody>
          {contragents.length === 0 ? (
            <tr>
              <td colSpan="5" className={styles.empty}>Контрагенты не добавлены</td>
            </tr>
          ) : contragents.map((contragent) => (
            <tr
              key={contragent.id}
              className={styles.row}
              title="Дважды нажмите, чтобы изменить контрагента"
              onDoubleClick={() => onEdit(contragent)}
            >
              <th scope="row" className={styles.name}>{contragent.name}</th>
              <td>{contragent.inn}</td>
              <td>{contragent.address}</td>
              <td>{contragent.kpp}</td>
              <td className={styles.actions}>
                <button
                  type="button"
                  className={styles.deleteButton}
                  aria-label={`Удалить ${contragent.name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(contragent.id);
                  }}
                  onDoubleClick={(event) => event.stopPropagation()}
                >
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
