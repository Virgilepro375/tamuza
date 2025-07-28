import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useUser } from '@/hooks/useUser';
import { supabase } from '@/integrations/supabase/client';
import { MenuItem } from '@/types';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, ArrowLeft, Phone } from 'lucide-react';
import { WhatsAppRedirectionOption } from '@/components/WhatsAppRedirectionOption';
import { useWhatsAppTemplates } from '@/hooks/useWhatsAppTemplates';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { useLanguage } from '@/hooks/useLanguage';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  delivery_fee: number;
  whatsapp_enabled?: boolean;
  whatsapp_number?: string;
}

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart, getCartTotal, removeFromCart, updateQuantity } = useCart();
  const { user, session, loading: userLoading } = useUser();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [notes, setNotes] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');
  const [loading, setLoading] = useState(false);
  const { t, setLocale } = useLanguage();
  
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [customMessage, setCustomMessage] = useState('');
  
  const { templates, getDefaultTemplate } = useWhatsAppTemplates(
    cartItems.length > 0 ? cartItems[0].restaurantId : undefined
  );
  
  const { processTemplate, recordRedirection, redirectToWhatsApp } = useWhatsAppRedirection();

  // Configurer la langue par défaut en espagnol
  useEffect(() => {
    setLocale('es');
  }, [setLocale]);

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchRestaurant(cartItems[0].restaurantId);
    } else {
      setRestaurant(null);
    }
  }, [cartItems]);

  const fetchRestaurant = async (restaurantId: string) => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single();

    if (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Error al cargar los detalles del restaurante');
    } else {
      setRestaurant(data);
    }
  };

  const handleRemoveFromCart = (itemId: string) => {
    removeFromCart(itemId);
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    updateQuantity(itemId, quantity);
  };

  const handleClearCart = () => {
    clearCart();
    navigate('/');
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const cleanPhone = phone.replace(/\D/g, '');
    
    console.log('Validating phone number:', phone, 'cleaned:', cleanPhone);
    
    // Accept Equatorial Guinea numbers:
    // - 9 digits (local): XXXXXXXXX
    // - 12 digits with country code: 240XXXXXXXXX
    // - 13 digits with + and country code: +240XXXXXXXXX
    
    // Local number (9 digits)
    if (cleanPhone.length === 9) {
      console.log('Valid local number (9 digits)');
      return true;
    }
    
    // Number with country code (12 digits starting with 240)
    if (cleanPhone.length === 12 && cleanPhone.startsWith('240')) {
      console.log('Valid number with country code (12 digits)');
      return true;
    }
    
    // Number with + (13 digits after cleaning, starting with 240)
    if (cleanPhone.length === 13 && cleanPhone.startsWith('240')) {
      console.log('Valid number with + prefix (13 digits)');
      return true;
    }
    
    console.log('Invalid phone number format');
    return false;
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== Début de la soumission de commande ===');
    console.log('Session:', session);
    console.log('Articles du panier:', cartItems);
    console.log('Numéro de téléphone:', phoneNumber);
    console.log('Adresse de livraison:', deliveryAddress);
    console.log('Type de livraison:', deliveryType);
    console.log('WhatsApp activé:', whatsappEnabled);
    
    if (!session || !user) {
      console.error('Aucune session trouvée');
      toast.error(t('cart.loginRequired'));
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) {
      console.error('Le panier est vide');
      toast.error(t('cart.empty'));
      return;
    }

    if (!deliveryAddress && deliveryType === 'delivery') {
      console.error('Adresse de livraison requise');
      toast.error(t('cart.addressRequired'));
      return;
    }

    if (!phoneNumber) {
      console.error('Numéro de téléphone requis');
      toast.error(t('cart.phoneRequired'));
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      console.error('Format de numéro de téléphone invalide:', phoneNumber);
      toast.error('Número de teléfono inválido. Formatos válidos: XXXXXXXXX, 240XXXXXXXXX, +240XXXXXXXXX');
      return;
    }
    
    if (!restaurant) {
      console.error('Aucun restaurant trouvé');
      toast.error('Error: No se encontró información del restaurante');
      return;
    }
    
    setLoading(true);
    
    try {
      // Calculer les montants avec précision appropriée
      const subtotal = getCartTotal();
      const deliveryFee = restaurant?.delivery_fee || 0;
      const totalAmount = subtotal + deliveryFee;
      
      console.log('Montants de la commande:', { subtotal, deliveryFee, totalAmount });
      
      // Valider les montants
      if (totalAmount <= 0) {
        throw new Error('Le montant total doit être supérieur à 0');
      }
      
      console.log('Création de la commande avec les données:', {
        user_id: user.id,
        restaurant_id: cartItems[0].restaurantId,
        total_amount: totalAmount,
        delivery_address: deliveryAddress,
        delivery_type: deliveryType,
        notes: notes || null
      });
      
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: cartItems[0].restaurantId,
          total_amount: totalAmount,
          delivery_address: deliveryAddress,
          delivery_type: deliveryType,
          notes: notes || null,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) {
        console.error('Erreur lors de la création de la commande:', orderError);
        throw new Error(`Erreur lors de la création de la commande: ${orderError.message}`);
      }

      console.log('Commande créée avec succès:', orderData);
      
      // Insérer les éléments de commande
      console.log('Insertion des éléments de commande...');
      for (const item of cartItems) {
        const unitPrice = item.price;
        const totalPrice = item.price * item.quantity;
        
        console.log('Insertion de l\'élément:', {
          order_id: orderData.id,
          menu_item_id: item.id,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: totalPrice
        });
        
        const { error: orderItemError } = await supabase
          .from('order_items')
          .insert({
            order_id: orderData.id,
            menu_item_id: item.id,
            quantity: item.quantity,
            unit_price: unitPrice,
            total_price: totalPrice
          });

        if (orderItemError) {
          console.error('Erreur lors de l\'insertion de l\'élément de commande:', orderItemError);
          throw new Error(`Erreur lors de l'ajout de l'article: ${orderItemError.message}`);
        }
      }
      
      console.log('Tous les éléments de commande insérés avec succès');
      
      // Gérer la redirection WhatsApp si activée
      if (whatsappEnabled && restaurant?.whatsapp_enabled && restaurant?.whatsapp_number) {
        console.log('Traitement de la redirection WhatsApp...');
        
        try {
          const template = getDefaultTemplate();
          if (template) {
            const itemsList = cartItems.map(item => 
              `• ${item.name} x${item.quantity} - ${(item.price * item.quantity).toFixed(0)} FCFA`
            ).join('\n');
            
            const messageData = {
              platformName: 'Food Delivery',
              customerName: user.user_metadata?.first_name || 'Cliente',
              customerPhone: phoneNumber,
              itemsList,
              totalAmount: totalAmount.toFixed(0),
              paymentMethod: paymentMethod === 'cash' ? 'Efectivo' : 
                            paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta',
              deliveryInfo: deliveryType === 'delivery' ? 
                `Entrega a domicilio: ${deliveryAddress}` : 
                'Recoger en restaurante',
              notes: notes || null
            };
            
            const processedMessage = customMessage || processTemplate(template.template_content, messageData);
            
            // Enregistrer la redirection
            await recordRedirection({
              orderId: orderData.id,
              restaurantId: cartItems[0].restaurantId,
              customerPhone: phoneNumber,
              restaurantWhatsApp: restaurant.whatsapp_number,
              messageContent: processedMessage,
              userChoice: whatsappEnabled
            });
            
            // Rediriger vers WhatsApp
            const success = await redirectToWhatsApp(
              restaurant.whatsapp_number,
              processedMessage,
              whatsappEnabled
            );
            
            if (success) {
              console.log('Redirection WhatsApp réussie');
              toast.success('Pedido creado y redirigido a WhatsApp exitosamente');
            } else {
              console.log('Échec de la redirection WhatsApp, mais commande créée');
              toast.success('Pedido creado exitosamente');
            }
          } else {
            console.log('Aucun modèle WhatsApp trouvé');
            toast.success('Pedido creado exitosamente');
          }
        } catch (whatsappError) {
          console.error('Erreur de redirection WhatsApp:', whatsappError);
          toast.success('Pedido creado exitosamente (sin redirección WhatsApp)');
        }
      } else {
        console.log('Redirection WhatsApp non activée ou non configurée');
        toast.success(t('cart.orderSuccess'));
      }
      
      // Vider le panier
      clearCart();
      console.log('=== Soumission de commande terminée avec succès ===');
      
      // Rediriger vers la confirmation de commande - TOUJOURS, même sans WhatsApp
      navigate(`/order-confirmation/${orderData.id}`);
      
    } catch (error: any) {
      console.error('=== Erreur lors de la soumission de commande ===');
      console.error('Détails de l\'erreur:', error);
      
      const errorMessage = error.message || 'Erreur inconnue lors du traitement de la commande';
      toast.error(`Erreur lors du traitement de la commande: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const getMessagePreview = () => {
    if (!restaurant || cartItems.length === 0) return '';
    
    const template = getDefaultTemplate();
    if (!template) return '';
    
    const itemsList = cartItems.map(item => 
      `• ${item.name} x${item.quantity} - ${(item.price * item.quantity).toFixed(0)} FCFA`
    ).join('\n');
    
    const messageData = {
      platformName: 'Food Delivery',
      customerName: user?.user_metadata?.first_name || 'Cliente',
      customerPhone: phoneNumber,
      itemsList,
      totalAmount: getCartTotal().toFixed(0),
      paymentMethod: paymentMethod === 'cash' ? 'Efectivo' : 
                    paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta',
      deliveryInfo: deliveryType === 'delivery' ? 
        `Entrega a domicilio: ${deliveryAddress}` : 
        'Recoger en restaurante',
      notes: notes || null
    };
    
    return customMessage || processTemplate(template.template_content, messageData);
  };

  if (userLoading) {
    return <div className="container mx-auto px-4 py-8">Cargando...</div>;
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('cart.back')}
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">{t('cart.title')}</h1>
        </div>
        <p>{t('cart.empty')}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Link to="/restaurants">
          <Button variant="outline" className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('cart.back')}
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">{t('cart.title')}</h1>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {cartItems.length === 0 ? (
            <p>{t('cart.empty')}</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map(item => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle>{item.name}</CardTitle>
                    <CardDescription>{item.restaurant}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <img src={item.image} alt={item.name} className="w-full h-32 object-cover rounded-md" />
                    </div>
                    <div>
                      <p>{t('cart.price')}: {item.price.toFixed(0)} {t('unit.fcfa')}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Label htmlFor={`quantity-${item.id}`}>{t('cart.quantity')}:</Label>
                        <Input
                          type="number"
                          id={`quantity-${item.id}`}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                          className="w-20"
                          min="1"
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <Button variant="destructive" onClick={() => handleRemoveFromCart(item.id)}>
                      {t('cart.remove')}
                    </Button>
                    <div>{t('cart.total')}: {(item.price * item.quantity).toFixed(0)} {t('unit.fcfa')}</div>
                  </CardFooter>
                </Card>
              ))}
              <Button onClick={handleClearCart} variant="secondary">{t('cart.clear')}</Button>
            </div>
          )}
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.orderSummary')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{t('cart.subtotal')}: {getCartTotal().toFixed(0)} {t('unit.fcfa')}</p>
              <p>{t('cart.deliveryFee')}: {(restaurant?.delivery_fee || 0).toFixed(0)} {t('unit.fcfa')}</p>
              <p className="font-bold">{t('cart.total')}: {(getCartTotal() + (restaurant?.delivery_fee || 0)).toFixed(0)} {t('unit.fcfa')}</p>
            </CardContent>
          </Card>
          
          {/* Option de redirection WhatsApp */}
          {restaurant?.whatsapp_enabled && restaurant?.whatsapp_number && (
            <WhatsAppRedirectionOption
              enabled={whatsappEnabled}
              onToggle={setWhatsappEnabled}
              restaurantName={restaurant.name}
              restaurantWhatsApp={restaurant.whatsapp_number}
              messagePreview={getMessagePreview()}
              onMessageChange={setCustomMessage}
              canEdit={true}
            />
          )}
          
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.deliveryDetails')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="deliveryType">{t('cart.deliveryType')}</Label>
                <RadioGroup defaultValue={deliveryType} onValueChange={(value) => setDeliveryType(value as 'delivery' | 'pickup')}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="r1" />
                    <Label htmlFor="r1">{t('cart.delivery')}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="r2" />
                    <Label htmlFor="r2">{t('cart.pickup')}</Label>
                  </div>
                </RadioGroup>
              </div>

              {deliveryType === 'delivery' && (
                <div className="grid gap-2">
                  <Label htmlFor="address">{t('cart.address')}</Label>
                  <Input
                    type="text"
                    id="address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={t('cart.addressPlaceholder')}
                  />
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="phone">
                  <Phone className="h-4 w-4 inline mr-2" />
                  {t('cart.phone')}
                </Label>
                <Input
                  type="tel"
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Ej: 222333444, 240222333444, +240222333444"
                  required
                />
                <p className="text-sm text-gray-500">
                  Formatos válidos: XXXXXXXXX, 240XXXXXXXXX, +240XXXXXXXXX
                </p>
              </div>

              <div className="grid gap-2">
                <Label>Método de pago</Label>
                <PaymentMethodSelector
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">{t('cart.notes')}</Label>
                <Textarea
                  id="notes"
                  placeholder={t('cart.notesPlaceholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleOrderSubmit} disabled={loading} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('cart.submitOrder')}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
