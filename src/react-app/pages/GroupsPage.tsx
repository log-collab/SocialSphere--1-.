import React, { useEffect, useState } from 'react';
import { useGroups } from '../contexts/GroupContext';
import GroupCard from '../components/GroupCard';
import CreateGroupModal from '../components/CreateGroupModal';
import Button from '../components/reusables/Button';
import Spinner from '../components/reusables/Spinner';

const GroupsPage: React.FC = () => {
  const { groups, fetchGroups, loading } = useGroups();
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  if (loading) {
    return <div className="flex justify-center mt-8"><Spinner /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Groups</h1>
        <Button onClick={() => setShowCreateModal(true)}>Create Group</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group: any) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </div>
      {showCreateModal && <CreateGroupModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
};

export default GroupsPage;