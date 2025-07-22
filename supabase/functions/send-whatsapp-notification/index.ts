
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WhatsAppTemplateData {
  to: string;
  type: 'client' | 'restaurant' | 'deliverer';
  template: string;
  data: Record<string, any>;
  orderId?: string;
  delivererId?: string;
}

const templates = {
  // Templates pour clients
  order_confirmed: (data: any) => `🛒 Commande #${data.orderId} confirmée !
📍 Restaurant: ${data.restaurantName}
💰 Total: ${data.totalAmount} FCFA
⏰ Livraison estimée: ${data.estimatedTime} min
📱 Merci pour votre confiance !`,

  order_preparing: (data: any) => `👨‍🍳 Votre commande est en préparation !
🏪 Restaurant: ${data.restaurantName}
⏰ Temps restant: ~${data.estimatedTime} min
🚗 Un livreur sera bientôt assigné !`,

  deliverer_assigned: (data: any) => `🛵 Livreur assigné à votre commande !
👤 Livreur: ${data.delivererName}
📞 Téléphone: ${data.delivererPhone}
🚗 Véhicule: ${data.vehicle}
⭐ Note: ${data.rating}/5`,

  order_on_the_way: (data: any) => `🚚 Votre commande est en route !
👤 Livreur: ${data.delivererName}
📞 Contact: ${data.delivererPhone}
⏰ Arrivée estimée: ${data.estimatedTime} min`,

  order_delivered: (data: any) => `✅ Commande livrée !
💰 Total: ${data.totalAmount} FCFA
⭐ N'hésitez pas à noter votre expérience !
Merci et à bientôt ! 😊`,

  // Templates pour restaurants
  new_order: (data: any) => `🔔 NOUVELLE COMMANDE #${data.orderId}
👤 Client: ${data.customerName}
📞 Tél: ${data.customerPhone}
📍 Adresse: ${data.deliveryAddress}
💰 Montant: ${data.totalAmount} FCFA
🍽️ Articles:
${data.items}
⏰ Type: ${data.deliveryType}`,

  order_ready_reminder: (data: any) => `⏰ RAPPEL: Commande #${data.orderId}
🔔 En attente de confirmation de préparation
👤 Client: ${data.customerName}
💰 Montant: ${data.totalAmount} FCFA`,

  // Templates pour livreurs
  new_delivery: (data: any) => `🚨 NOUVELLE COURSE DISPONIBLE
🏪 Restaurant: ${data.restaurantName}
📍 Zone: ${data.zone}
💰 Gain: ${data.totalAmount * 0.1} FCFA
⏰ Limite acceptation: ${data.timeLimit} min
Répondez OUI pour accepter`,

  delivery_details: (data: any) => `📋 DÉTAILS DE LA COURSE
🏪 Restaurant: ${data.restaurantName}
📍 Pickup: ${data.restaurantAddress}
📞 Restaurant: ${data.restaurantPhone}

👤 Client: ${data.customerName}
📍 Livraison: ${data.deliveryAddress}
📞 Client: ${data.customerPhone}
💰 Total: ${data.totalAmount} FCFA
📝 Notes: ${data.notes || 'Aucune'}`,

  delivery_reminder: (data: any) => `⏰ RAPPEL DE COURSE
🏪 Restaurant: ${data.restaurantName}
👤 Client: ${data.customerName}
📍 Adresse: ${data.deliveryAddress}
⚠️ Course non confirmée !`
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { to, type, template, data, orderId, delivererId }: WhatsAppTemplateData = await req.json();

    console.log('Envoi notification WhatsApp:', { to, type, template });

    // Générer le message à partir du template
    const templateFunction = templates[template as keyof typeof templates];
    if (!templateFunction) {
      throw new Error(`Template non trouvé: ${template}`);
    }

    const messageContent = templateFunction(data);

    // Simuler l'envoi WhatsApp (remplacer par l'API WhatsApp Business réelle)
    const whatsappResponse = await sendWhatsAppMessage(to, messageContent);

    // Enregistrer la notification dans la base de données
    const { error: dbError } = await supabase
      .from('whatsapp_notifications')
      .insert({
        recipient_number: to,
        recipient_type: type,
        template_name: template,
        message_content: messageContent,
        status: whatsappResponse.success ? 'sent' : 'failed',
        whatsapp_message_id: whatsappResponse.messageId,
        error_message: whatsappResponse.error,
        sent_at: whatsappResponse.success ? new Date().toISOString() : null,
        related_order_id: orderId || null,
        related_deliverer_id: delivererId || null
      });

    if (dbError) {
      console.error('Erreur sauvegarde notification:', dbError);
    }

    return new Response(
      JSON.stringify({
        success: whatsappResponse.success,
        messageId: whatsappResponse.messageId,
        message: messageContent
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: whatsappResponse.success ? 200 : 500,
      }
    );

  } catch (error: any) {
    console.error('Erreur fonction send-whatsapp-notification:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

async function sendWhatsAppMessage(to: string, message: string) {
  try {
    // Pour l'instant, simuler l'envoi (remplacer par l'API WhatsApp Business)
    console.log(`Simulation envoi WhatsApp à ${to}:`, message);
    
    // Ici, vous intégrerez l'API WhatsApp Business
    // const response = await fetch(`https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     messaging_product: "whatsapp",
    //     to: to,
    //     text: { body: message }
    //   })
    // });

    return {
      success: true,
      messageId: `sim_${Date.now()}`,
      error: null
    };
  } catch (error: any) {
    return {
      success: false,
      messageId: null,
      error: error.message
    };
  }
}
