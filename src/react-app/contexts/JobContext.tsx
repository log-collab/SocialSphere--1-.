
import React, { createContext, useContext, useState } from 'react';

const JobContext = createContext<any>(null);

export const useJobs = () => {
  return useContext(JobContext);
};

export const JobProvider: React.FC = ({ children }) => {
  const [jobs, setJobs] = useState([]);

  const value = {
    jobs,
    setJobs,
  };

  return (
    <JobContext.Provider value={value}>
      {children}
    </JobContext.Provider>
  );
};
