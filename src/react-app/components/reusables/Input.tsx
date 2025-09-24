
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input: React.FC<InputProps> = (props) => {
  return (
    <input className="border border-gray-300 rounded-md px-3 py-2 w-full" {...props} />
  );
};

export default Input;
