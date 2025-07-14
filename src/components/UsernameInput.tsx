
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, CheckCircle, XCircle } from 'lucide-react';
import { validateUsername, generateEmailFromUsername, USERNAME_RULES } from '@/utils/authUtils';

interface UsernameInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  showEmailPreview?: boolean;
}

export const UsernameInput: React.FC<UsernameInputProps> = ({
  value,
  onChange,
  label = "Nom d'utilisateur",
  placeholder = "nom_utilisateur",
  disabled = false,
  showEmailPreview = true
}) => {
  const [validation, setValidation] = useState(validateUsername(value));

  useEffect(() => {
    setValidation(validateUsername(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toLowerCase();
    onChange(newValue);
  };

  const generatedEmail = value ? generateEmailFromUsername(value) : '';

  return (
    <div className="space-y-2">
      <Label htmlFor="username">{label} *</Label>
      <div className="relative">
        <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        <Input
          id="username"
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          className={`pl-10 pr-10 ${
            value && !validation.isValid ? 'border-red-500' : 
            value && validation.isValid ? 'border-green-500' : ''
          }`}
          disabled={disabled}
          autoComplete="username"
        />
        {value && (
          <div className="absolute right-3 top-3">
            {validation.isValid ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <XCircle className="h-4 w-4 text-red-500" />
            )}
          </div>
        )}
      </div>
      
      {value && !validation.isValid && validation.error && (
        <p className="text-sm text-red-600">{validation.error}</p>
      )}
      
      {showEmailPreview && value && validation.isValid && (
        <div className="text-sm text-gray-600">
          <span className="font-medium">Email généré:</span> {generatedEmail}
        </div>
      )}
      
      <div className="text-xs text-gray-500">
        <p>Règles: {USERNAME_RULES.MIN_LENGTH}-{USERNAME_RULES.MAX_LENGTH} caractères, lettres minuscules, chiffres, tirets (-) et underscores (_) uniquement</p>
      </div>
    </div>
  );
};
