import { ValidationError } from '../../types/variable';

interface ValidationMessageProps {
  error: ValidationError;
}

export const ValidationMessage = ({ error }: ValidationMessageProps) => {
  return (
    <div className="absolute left-0 top-full mt-1 z-10 bg-red-50 border border-red-300 text-red-700 text-xs px-2 py-1 rounded shadow-sm whitespace-nowrap">
      {error.message}
    </div>
  );
};
