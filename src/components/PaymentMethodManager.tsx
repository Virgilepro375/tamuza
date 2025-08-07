import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { CreditCard, DollarSign, Smartphone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PaymentMethodManagerProps {
  restaurantId: string;
}

interface PaymentMethods {
  cash: boolean;
  mobile_money: boolean;
  bank_card: boolean;
}

const paymentMethodsConfig = [
  {
    key: 'cash' as keyof PaymentMethods,
    label: 'Efectivo',
    description: 'Pago contra entrega',
    icon: DollarSign,
  },
  {
    key: 'mobile_money' as keyof PaymentMethods,
    label: 'Mobile Money',
    description: 'Pago por móvil',
    icon: Smartphone,
  },
  {
    key: 'bank_card' as keyof PaymentMethods,
    label: 'Tarjeta bancaria',
    description: 'Visa, Mastercard',
    icon: CreditCard,
  },
];

export function PaymentMethodManager({ restaurantId }: PaymentMethodManagerProps) {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethods>({
    cash: true,
    mobile_money: false,
    bank_card: false,
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchPaymentMethods();
  }, [restaurantId]);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('restaurants')
        .select('payment_methods')
        .eq('id', restaurantId)
        .single();

      if (error) throw error;

      if (data?.payment_methods && typeof data.payment_methods === 'object') {
        const methods = data.payment_methods as Record<string, boolean>;
        setPaymentMethods({
          cash: methods.cash || false,
          mobile_money: methods.mobile_money || false,
          bank_card: methods.bank_card || false,
        });
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      toast.error('Error al cargar los métodos de pago');
    } finally {
      setLoading(false);
    }
  };

  const updatePaymentMethod = async (method: keyof PaymentMethods, enabled: boolean) => {
    try {
      setUpdating(true);
      
      const newMethods = { ...paymentMethods, [method]: enabled };
      
      // Verificar que al menos un método esté activo
      const hasActiveMethod = Object.values(newMethods).some(active => active);
      if (!hasActiveMethod) {
        toast.error('Debe mantener al menos un método de pago activo');
        return;
      }

      const { error } = await supabase
        .from('restaurants')
        .update({ payment_methods: newMethods })
        .eq('id', restaurantId);

      if (error) throw error;

      setPaymentMethods(newMethods);
      toast.success('Método de pago actualizado');
    } catch (error) {
      console.error('Error updating payment method:', error);
      toast.error('Error al actualizar el método de pago');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Métodos de Pago</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500">Cargando...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Métodos de Pago</CardTitle>
        <p className="text-sm text-gray-600">
          Configura qué métodos de pago acepta tu restaurante
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {paymentMethodsConfig.map((config) => {
          const Icon = config.icon;
          return (
            <div key={config.key} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-gray-600" />
                <div>
                  <Label htmlFor={config.key} className="font-medium">
                    {config.label}
                  </Label>
                  <p className="text-sm text-gray-600">{config.description}</p>
                </div>
              </div>
              <Switch
                id={config.key}
                checked={paymentMethods[config.key]}
                onCheckedChange={(checked) => updatePaymentMethod(config.key, checked)}
                disabled={updating}
              />
            </div>
          );
        })}
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Nota:</strong> Los clientes verán únicamente los métodos de pago que hayas activado.
            Debe mantener al menos un método activo.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}