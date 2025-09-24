import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGroups } from '../contexts/GroupContext';
import Post from '../components/feed/Post';
import Button from '../components/reusables/Button';
import Spinner from '../components/reusables/Spinner';

const GroupPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getGroup, joinGroup } = useGroups();
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGroup = async () => {
      if (id) {
        setLoading(true);
        const groupData = await getGroup(id);
        setGroup(groupData);
        setLoading(false);
      }
    };
    fetchGroup();
  }, [id, getGroup]);

  if (loading) {
    return <div className="flex justify-center mt-8"><Spinner /></div>;
  }

  if (!group) {
    return <div>Group not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">{group.name}</h1>
          <p className="text-gray-500">{group.description}</p>
        </div>
        <Button onClick={() => joinGroup(group.id)}>Join Group</Button>
      </div>
      <div>
        {group.posts && group.posts.map((post: any) => (
          <Post key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default GroupPage;