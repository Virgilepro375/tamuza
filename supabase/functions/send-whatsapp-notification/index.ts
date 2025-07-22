
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const WHATSAPP_API_URL = "https://graph.facebook.com/v18.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface WhatsAppMessage {
  to: string;
  type: 'client' | 'restaurant' | 'deliverer';
  template: string;
  data: Record<string, any>;
}

const templates = {
  // Templates pour les clients
  client: {
    order_confirmed: (data: any) => `🎉 *Commande confirmée !*\n\nBonjour ${data.customerName},\n\nVotre commande #${data.orderId.slice(0, 8)} chez *${data.restaurantName}* a été confirmée !\n\n📋 *Détails :*\n${data.items}\n💰 *Total :* ${data.totalAmount} FCFA\n⏰ *Temps estimé :* ${data.estimatedTime} min\n\nMerci de votre confiance ! 🙏`,
    
    order_preparing: (data: any) => `👨‍🍳 *Préparation en cours*\n\nVotre commande chez *${data.restaurantName}* est maintenant en préparation !\n\n⏰ Temps estimé : ${data.estimatedTime} min\n📱 Nous vous tiendrons informé(e) à chaque étape.`,
    
    deliverer_assigned: (data: any) => `🛵 *Livreur assigné !*\n\n*${data.delivererName}* va s'occuper de votre livraison.\n\n📞 Contact : ${data.delivererPhone}\n🚗 Véhicule : ${data.vehicle}\n⭐ Note : ${data.rating}/5\n\nIl sera bientôt chez vous ! 🎯`,
    
    order_en_route: (data: any) => `🚀 *En route vers vous !*\n\n*${data.delivererName}* a récupéré votre commande et arrive !\n\n📍 Adresse : ${data.deliveryAddress}\n⏰ Arrivée estimée : ${data.estimatedArrival} min\n\nPréparez-vous ! 😊`,
    
    order_delivered: (data: any) => `✅ *Livraison effectuée !*\n\nVotre commande a été livrée avec succès !\n\nNous espérons que vous avez apprécié ! 😋\n\n⭐ N'hésitez pas à laisser un avis sur notre plateforme.\n\nÀ bientôt ! 🙏`
  },
  
  // Templates pour les restaurants
  restaurant: {
    new_order: (data: any) => `🔔 *NOUVELLE COMMANDE !*\n\n📋 *Commande #${data.orderId.slice(0, 8)}*\n👤 *Client :* ${data.customerName}\n📞 *Contact :* ${data.customerPhone}\n\n🛍️ *Détails :*\n${data.items}\n\n💰 *Total :* ${data.totalAmount} FCFA\n📍 *Livraison :* ${data.deliveryType === 'delivery' ? data.deliveryAddress : 'À emporter'}\n\n⏰ *Merci de confirmer rapidement !*`,
    
    order_reminder: (data: any) => `⚠️ *RAPPEL COMMANDE*\n\nCommande #${data.orderId.slice(0, 8)} en attente depuis ${data.waitingTime} min.\n\nMerci de la traiter rapidement ! ⏰`
  },
  
  // Templates pour les livreurs
  deliverer: {
    new_delivery: (data: any) => `🚨 *NOUVELLE LIVRAISON DISPONIBLE*\n\n📋 *Commande #${data.orderId.slice(0, 8)}*\n🏪 *Restaurant :* ${data.restaurantName}\n📍 *Zone :* ${data.zone}\n💰 *Montant :* ${data.totalAmount} FCFA\n\n⏰ *Accepter avant ${data.timeLimit} min*\n\n✅ Répondez "OUI" pour accepter\n❌ Répondez "NON" pour refuser`,
    
    delivery_details: (data: any) => `📦 *DÉTAILS DE LIVRAISON*\n\n🏪 *Récupération :*\n${data.restaurantName}\n📍 ${data.restaurantAddress}\n📞 ${data.restaurantPhone}\n\n🏠 *Livraison :*\n👤 ${data.customerName}\n📍 ${data.deliveryAddress}\n📞 ${data.customerPhone}\n\n💰 *Montant à encaisser :* ${data.totalAmount} FCFA\n📝 *Notes :* ${data.notes || 'Aucune'}`,
    
    payment_collected: (data: any) => `💵 *CONFIRMER PAIEMENT*\n\nAvez-vous encaissé ${data.totalAmount} FCFA ?\n\n✅ Répondez "PAYÉ" si oui\n❌ Répondez "PROBLÈME" en cas de souci`
  }
};

const sendWhatsAppMessage = async (phoneNumber: string, message: string) => {
  const accessToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
  
  if (!accessToken || !phoneNumberId) {
    throw new Error("WhatsApp credentials not configured");
  }

  // Nettoyer le numéro de téléphone
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('225') ? cleanPhone : `225${cleanPhone}`;

  const response = await fetch(`${WHATSAPP_API_URL}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: formattedPhone,
      type: 'text',
      text: {
        body: message
      }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('WhatsApp API Error:', error);
    throw new Error(`WhatsApp API Error: ${error}`);
  }

  return await response.json();
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, type, template, data }: WhatsAppMessage = await req.json();

    console.log(`Sending WhatsApp message to ${to}, type: ${type}, template: ${template}`);

    // Générer le message à partir du template
    const templateFunction = templates[type]?.[template];
    if (!templateFunction) {
      throw new Error(`Template not found: ${type}.${template}`);
    }

    const message = templateFunction(data);
    console.log('Generated message:', message);

    // Envoyer le message
    const result = await sendWhatsAppMessage(to, message);
    
    console.log('WhatsApp message sent successfully:', result);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: result.messages?.[0]?.id,
      message: "Message sent successfully" 
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in send-whatsapp-notification:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
