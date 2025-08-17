import React from 'react';

interface MemberDetailsModalProps {
  group: {
    groupId: number;
    name: string;
    memberUsernames: string[];
  };
  onClose: () => void;
}

const MemberDetailsModal: React.FC<MemberDetailsModalProps> = ({ group, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">{group.name} - Membres</h2>
        <ul>
          {group.memberUsernames.map((member, idx) => (
            <li
              key={idx}
              className="text-gray-800 text-sm border-b border-gray-200 py-2"
            >
              {member}
            </li>
          ))}
        </ul>
        <button
          onClick={onClose}
          className="mt-4 bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

export default MemberDetailsModal;