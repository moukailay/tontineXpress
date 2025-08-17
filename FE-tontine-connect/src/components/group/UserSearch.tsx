

import React, { useState } from 'react';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
}

interface UserSearchProps {
  onUserSelected?: (user: User) => void;
}

const UserSearch: React.FC<UserSearchProps> = ({ onUserSelected }) => {
  const [query, setQuery] = useState<string>(''); // Utilisation explicite du type pour query
  const [results, setResults] = useState<User[]>([]); // Résultats de recherche sous forme de tableau d'utilisateurs
  const [error, setError] = useState<string>('');

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchQuery = e.target.value;
    setQuery(searchQuery);

    if (searchQuery.length > 2) { // Déclencher la recherche après 3 caractères
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError("Vous devez être authentifié pour effectuer cette recherche.");
          return;
        }


        const response = await axios.get(`http://localhost:8080/user/search`, {
          params: { query: searchQuery },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setResults(response.data);
        setError('');
      } catch (err: unknown) {

        if (axios.isAxiosError(err)) {

          setError("Une erreur s'est produite lors de la recherche. Veuillez réessayer.");
          console.error("Erreur Axios : ", err.response?.data || err.message);
        } else {

          setError("Une erreur inattendue s'est produite.");
          console.error("Erreur inattendue : ", err);
        }
      }
    } else {
      // Réinitialise les résultats si la saisie est trop courte
      setResults([]);
      setError('');
    }
  };

  const handleSelectUser = (user: User) => {
    if (onUserSelected) {
      onUserSelected(user); // Appelle la callback lorsqu’un utilisateur est sélectionné
    }
    setQuery(''); // Réinitialise le champ de recherche
    setResults([]); // Réinitialise les résultats
  };

  return (
    <div className="flex flex-col w-full max-w-md mx-auto">
      <input
        type="text"
        placeholder="Rechercher un utilisateur..."
        value={query}
        onChange={handleSearch}
        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 mb-4 shadow-sm"
      />
      {error && <div className="text-red-500 mb-2">{error}</div>}
      <ul className="bg-white border border-gray-300 rounded-md shadow-md max-h-40 overflow-y-auto">
        {results.map((user: User) => (
          <li
            key={user.id}
            onClick={() => handleSelectUser(user)}
            className="p-2 hover:bg-blue-100 cursor-pointer"
          >
            {user.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserSearch;



