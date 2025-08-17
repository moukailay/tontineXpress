import React from 'react';
import axios from 'axios';
import UserSearch from './UserSearch';

interface AddMemberProps {
  groupId: number;
  onUserAdded?: (user: { id: number; name: string }) => void;
}

const AddMemberToGroup: React.FC<AddMemberProps> = ({ groupId, onUserAdded }) => {
  const handleUserSelected = async (user: { id: number; name: string }) => {
    try {
      await axios.post(
        `http://localhost:8080/groups/${groupId}/members`,
        { userId: user.id }
      );


      alert(`${user.name} a été ajouté au groupe avec succès !`);


      if (onUserAdded) {
        onUserAdded(user);
      }
    } catch (error) {
      // Gestion des erreurs spécifiques à Axios
      if (axios.isAxiosError(error)) {
        console.error("Erreur Axios :", error.response?.data || error.message);
        alert(
          "Erreur lors de l'ajout de l'utilisateur : " +
          (error.response?.data?.message || error.message)
        );
      } else {
        // Gestion des erreurs inattendues
        console.error("Erreur inattendue :", error);
        alert("Une erreur inattendue s'est produite.");
      }
    }
  };

  return (
    <div>
      <h2>Ajouter un membre au groupe</h2>
      {/* Le composant UserSearch gère la recherche des utilisateurs */}
      <UserSearch onUserSelected={handleUserSelected} />
    </div>
  );
};

export default AddMemberToGroup;
