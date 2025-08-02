
import React from 'react';
import { CreditCard, Banknote, Smartphone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/hooks/useLanguage';

interface PaymentMethodSelectorProps {
  selectedMethod: 'cash' | 'mobile_money' | 'card';
  onMethodChange: (method: 'cash' | 'mobile_money' | 'card') => void;
}

const PaymentMethodSelector = ({ selectedMethod, onMethodChange }: PaymentMethodSelectorProps) => {
  const { t } = useLanguage();

  const paymentMethods = [
    {
      id: 'cash' as const,
      name: t('payment.cash'),
      description: t('payment.cashDesc'),
      icon: <Banknote className="h-5 w-5" />
    },
    {
      id: 'mobile_money' as const,
      name: t('payment.mobileMoney'),
      description: t('payment.mobileMoneyDesc'),
      icon: <Smartphone className="h-5 w-5" />
    },
    {
      id: 'card' as const,
      name: t('payment.card'),
      description: t('payment.cardDesc'),
      icon: <CreditCard className="h-5 w-5" />
    }
  ];

  return (
    <div className="mt-2">
      <RadioGroup value={selectedMethod} onValueChange={onMethodChange}>
        {paymentMethods.map((method) => (
          <div key={method.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
            <RadioGroupItem value={method.id} id={method.id} />
            <Label htmlFor={method.id} className="flex items-center space-x-3 cursor-pointer flex-1">
              {method.icon}
              <div>
                <div className="font-medium">{method.name}</div>
                <div className="text-sm text-gray-600">{method.description}</div>
              </div>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default PaymentMethodSelector;
