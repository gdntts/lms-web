import { useRef, useState } from "react";
import type { User } from "../../types";
import styles from "./UserSearch.module.css";

interface Props {
  users: User[];
  selectedUser: User | null;
  onSelect: (user: User) => void;
  onClear: () => void;
}

export default function UserSearch({
  users,
  selectedUser,
  onSelect,
  onClear,
}: Props) {
  const [search, setSearch] = useState(selectedUser?.name ?? "");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions =
    search.trim().length > 0
      ? users.filter(
          (user) =>
            user.name.toLowerCase().includes(search.toLowerCase()) ||
            user.email.toLowerCase().includes(search.toLowerCase()),
        )
      : users;

  const handleSelect = (user: User) => {
    onSelect(user);
    setSearch(user.name);
    setShowSuggestions(false);
  };

  const handleClear = () => {
    onClear();
    setSearch("");
    inputRef.current?.focus();
  };

  return (
    <>
      <div className="field">
        <label className="label" htmlFor="user-search">
          Buscar usuário
        </label>
        <div className={styles["user-autocomplete"]}>
          <input
            ref={inputRef}
            id="user-search"
            type="text"
            className="input input--search"
            placeholder="Nome ou e-mail..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (selectedUser) onClear();
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            autoComplete="off"
          />

          {showSuggestions && suggestions.length > 0 && (
            <div className={styles["user-autocomplete__list"]} role="listbox">
              {suggestions.map((user) => (
                <div
                  key={user.id}
                  className={styles["user-autocomplete__item"]}
                  role="option"
                  aria-selected={selectedUser?.id === user.id}
                  onMouseDown={() => handleSelect(user)}
                >
                  <span className={styles["user-autocomplete__item-name"]}>
                    {user.name}
                  </span>
                  <span className={styles["user-autocomplete__item-email"]}>
                    {user.email}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedUser && (
        <div className={styles["user-found"]}>
          <div className={styles["user-found__avatar"]}>
            {selectedUser.name[0]}
          </div>
          <div className={styles["user-found__info"]}>
            <div className={styles["user-found__name"]}>
              {selectedUser.name}
            </div>
            <div className={styles["user-found__email"]}>
              {selectedUser.email}
            </div>
          </div>
          <button className="btn btn--outline btn--sm" onClick={handleClear}>
            Trocar
          </button>
        </div>
      )}

      {users.length === 0 && (
        <div className="feedback feedback--info">
          ℹ️ Nenhum usuário cadastrado ainda. Acesse a aba{" "}
          <strong>Cadastro</strong> para criar uma conta.
        </div>
      )}
    </>
  );
}
