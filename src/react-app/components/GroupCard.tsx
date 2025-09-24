import React from 'react';
import { Link } from 'react-router-dom';
import Card from './reusables/Card';

const GroupCard: React.FC<{ group: any }> = ({ group }) => {
  return (
    <Link to={`/groups/${group.id}`}>
        <Card>
            <h2 className="text-xl font-bold">{group.name}</h2>
            <p className="text-gray-500">{group.description}</p>
        </Card>
    </Link>
  );
};

export default GroupCard;