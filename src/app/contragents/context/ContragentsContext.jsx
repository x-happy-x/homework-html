import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const ContragentsContext = createContext(null);

export const CONTRAGENTS_API_URL = 'http://localhost:3001/contragents';

const request = async (url, options) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

export function ContragentsProvider({ children, apiUrl = CONTRAGENTS_API_URL }) {
  const [contragents, setContragents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadContragents = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await request(apiUrl);
      setContragents(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    loadContragents();
  }, [loadContragents]);

  const addContragent = useCallback(async (data) => {
    setError(null);

    try {
      const createdContragent = await request(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      setContragents((current) => [...current, createdContragent]);
      return createdContragent;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }, [apiUrl]);

  const updateContragent = useCallback(async (id, data) => {
    setError(null);

    try {
      const updatedContragent = await request(`${apiUrl}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      setContragents((current) => current.map((contragent) => (
        contragent.id === id ? updatedContragent : contragent
      )));
      return updatedContragent;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }, [apiUrl]);

  const deleteContragent = useCallback(async (id) => {
    setError(null);

    try {
      await request(`${apiUrl}/${id}`, { method: 'DELETE' });
      setContragents((current) => current.filter((contragent) => contragent.id !== id));
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }, [apiUrl]);

  const value = useMemo(() => ({
    contragents,
    isLoading,
    error,
    loadContragents,
    addContragent,
    updateContragent,
    deleteContragent,
  }), [
    addContragent,
    contragents,
    deleteContragent,
    error,
    isLoading,
    loadContragents,
    updateContragent,
  ]);

  return (
    <ContragentsContext.Provider value={value}>
      {children}
    </ContragentsContext.Provider>
  );
}

export function useContragents() {
  const context = useContext(ContragentsContext);

  if (!context) {
    throw new Error('useContragents должен использоваться внутри ContragentsProvider');
  }

  return context;
}
