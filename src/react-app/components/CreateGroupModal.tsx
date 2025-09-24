import React, { useState } from 'react';
import { useGroups } from '../contexts/GroupContext';
import Button from './reusables/Button';
import Modal from './reusables/Modal';

interface CreateGroupModalProps {
  onClose: () => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ onClose }) => {
  const { createGroup } = useGroups();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState('public');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createGroup({ name, description, privacy });
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-2xl font-bold">Create Group</h2>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group Name"
          className="w-full border border-gray-300 rounded-md p-2"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full border border-gray-300 rounded-md p-2"
          rows={3}
        />
        <select value={privacy} onChange={(e) => setPrivacy(e.target.value)} className="w-full border border-gray-300 rounded-md p-2">
            <option value="public">Public</option>
            <option value="private">Private</option>
        </select>
        <Button type="submit">Create</Button>
      </form>
    </Modal>
  );
};

export default CreateGroupModal;