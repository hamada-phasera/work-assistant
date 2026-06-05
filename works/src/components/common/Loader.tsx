import type { FC } from 'react';

interface LoaderProps {
  message?: string;
}

const Loader: FC<LoaderProps> = ({ message }) => {
  return (
    <div className="loader">
      <div className="loader-spinner" />
      {message && <p className="loader-message">{message}</p>}
    </div>
  );
};

export default Loader;

