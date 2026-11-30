import { createContext, useContext, useEffect, useReducer } from "react";

const STORAGE_KEY = "readingList";
const ACCOUNT_LIST_PREFIX = "readingList:";

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      if (!action.payload) return state;
      if (state.some((book) => book.id === action.payload.id)) return state;
      return [...state, action.payload];
    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.payload);
    case "CLEAR_LIST":
      return [];
    case "HYDRATE_LIST":
      return Array.isArray(action.payload) ? action.payload : [];
    default:
      return state;
  }
}

function getInitialList() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialList,
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
  }, [readingList]);

  const addBook = (book) => dispatch({ type: "ADD_BOOK", payload: book });
  const removeBook = (bookId) => dispatch({ type: "REMOVE_BOOK", payload: bookId });
  const clearList = () => dispatch({ type: "CLEAR_LIST" });
  const mergeGuestReadingList = (accountId) => {
    if (!accountId) return;

    const guestList = getInitialList();
    let accountList = [];
    try {
      accountList = JSON.parse(
        window.localStorage.getItem(`${ACCOUNT_LIST_PREFIX}${accountId}`) || "[]",
      );
      if (!Array.isArray(accountList)) accountList = [];
    } catch {
      accountList = [];
    }

    const mergedList = [...accountList];
    guestList.forEach((book) => {
      if (!mergedList.some((savedBook) => savedBook.id === book.id)) {
        mergedList.push(book);
      }
    });

    window.localStorage.setItem(
      `${ACCOUNT_LIST_PREFIX}${accountId}`,
      JSON.stringify(mergedList),
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));
    dispatch({ type: "HYDRATE_LIST", payload: mergedList });
  };

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        readingListCount: readingList.length,
        addBook,
        removeBook,
        clearList,
        mergeGuestReadingList,
        dispatch,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error("useReadingList must be used within ReadingListProvider");
  return context;
}
