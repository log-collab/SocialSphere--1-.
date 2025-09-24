
import React from 'react';
import Feed from '../components/feed/Feed';
import StoriesContainer from '../components/StoriesContainer';

const HomePage: React.FC = () => {
  return (
    <div>
      <StoriesContainer />
      <Feed />
    </div>
  );
};

export default HomePage;
