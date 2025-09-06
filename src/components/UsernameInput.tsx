
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { User, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { validateUsername, generateEmailFromUsername, USERNAME_RULES } from '@/utils/authUtils';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';

interface UsernameInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidationChange?: (isValid: boolean, isAvailable: boolean) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  showEmailPreview?: boolean;
}

export const UsernameInput: React.FC<UsernameInputProps> = ({
  value,
  onChange,
  onValidationChange,
  label,
  placeholder,
  disabled = false,
  showEmailPreview = true
}) => {
  const { t } = useLanguage();
  const [validation, setValidation] = useState(validateUsername(value, t));
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [checkTimeoutId, setCheckTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const generateUsernameSuggestions = async (baseUsername: string): Promise<string[]> => {
    const suggestions: string[] = [];
    const maxSuggestions = 3;
    
    // Generate different types of suggestions
    const suggestionTypes = [
      `${baseUsername}1`,
      `${baseUsername}2`,
      `${baseUsername}_${new Date().getFullYear()}`,
      `${baseUsername}_user`,
      `${baseUsername}123`
    ];
    
    for (const suggestion of suggestionTypes) {
      if (suggestions.length >= maxSuggestions) break;
      
      try {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', suggestion)
          .maybeSingle();
          
        if (!existingProfile) {
          suggestions.push(suggestion);
        }
      } catch (error) {
        // If there's an error, assume it might be available
        suggestions.push(suggestion);
      }
    }
    
    return suggestions;
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username.trim()) {
      setIsAvailable(null);
      setSuggestions([]);
      onValidationChange?.(false, false);
      return;
    }

    const validation = validateUsername(username, t);
    if (!validation.isValid) {
      setIsAvailable(null);
      setSuggestions([]);
      onValidationChange?.(false, false);
      return;
    }

    setIsChecking(true);

    try {
      // Check in profiles table for existing username
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('username', username)
        .maybeSingle();

      if (profileError) {
        console.warn('Error checking profile:', profileError);
        setIsAvailable(null);
        setSuggestions([]);
        onValidationChange?.(false, false);
        return;
      }

      const isUsernameTaken = !!profileData;

      if (isUsernameTaken) {
        setIsAvailable(false);
        // Generate suggestions for alternative usernames
        const suggestions = await generateUsernameSuggestions(username);
        setSuggestions(suggestions);
        onValidationChange?.(true, false);
      } else {
        setIsAvailable(true);
        setSuggestions([]);
        onValidationChange?.(true, true);
      }
      
    } catch (error) {
      console.error('Error checking username:', error);
      setIsAvailable(null);
      setSuggestions([]);
      onValidationChange?.(false, false);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    const newValidation = validateUsername(value, t);
    setValidation(newValidation);
    
    if (checkTimeoutId) {
      clearTimeout(checkTimeoutId);
    }

    const timeoutId = setTimeout(() => {
      checkUsernameAvailability(value);
    }, 500);

    setCheckTimeoutId(timeoutId);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [value, t]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toLowerCase();
    onChange(newValue);
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
  };

  const generatedEmail = value ? generateEmailFromUsername(value) : '';

  const getStatusIcon = () => {
    if (isChecking) {
      return <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />;
    }
    if (value && validation.isValid && isAvailable === true) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    if (value && (!validation.isValid || isAvailable === false)) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    return null;
  };

  const getStatusMessage = () => {
    if (isChecking) {
      return <span className="text-sm text-gray-500">{t('username.checking')}</span>;
    }
    if (value && validation.isValid && isAvailable === true) {
      return <span className="text-sm text-green-600">{t('username.available')}</span>;
    }
    if (value && isAvailable === false) {
      return <span className="text-sm text-red-600">{t('username.exists')}</span>;
    }
    return null;
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="username">{label || t('profile.username')} *</Label>
      <div className="relative">
        <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        <Input
          id="username"
          type="text"
          placeholder={placeholder || t('auth.usernamePlaceholder')}
          value={value}
          onChange={handleChange}
          className={`pl-10 pr-10 ${
            value && (!validation.isValid || isAvailable === false) ? 'border-red-500' : 
            value && validation.isValid && isAvailable === true ? 'border-green-500' : ''
          }`}
          disabled={disabled}
          autoComplete="username"
        />
        <div className="absolute right-3 top-3">
          {getStatusIcon()}
        </div>
      </div>
      
      {value && !validation.isValid && validation.error && (
        <p className="text-sm text-red-600">{validation.error}</p>
      )}
      
      {getStatusMessage()}
      
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">{t('username.suggestionsTitle')}</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-xs"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      )}
      
      {showEmailPreview && value && validation.isValid && isAvailable === true && (
        <div className="text-sm text-gray-600">
          <span className="font-medium">{t('username.emailGenerated')}</span> {generatedEmail}
        </div>
      )}
      
      <div className="text-xs text-gray-500">
        <p>{t('username.rules')} {USERNAME_RULES.MIN_LENGTH}-{USERNAME_RULES.MAX_LENGTH} {t('username.charactersAllowed')}</p>
      </div>
    </div>
  );
};
