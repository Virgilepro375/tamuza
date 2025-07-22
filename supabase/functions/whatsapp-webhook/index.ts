
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Vérification du webhook WhatsApp
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');

      if (mode === 'subscribe' && token === Deno.env.get('WHATSAPP_VERIFY_TOKEN')) {
        return new Response(challenge);
      } else {
        return new Response('Forbidden', { status: 403 });
      }
    }

    // Traitement des messages entrants
    if (req.method === 'POST') {
      const body = await req.json();
      console.log('Webhook WhatsApp reçu:', JSON.stringify(body, null, 2));

      // Traiter les messages et statuts
      if (body.entry && body.entry[0] && body.entry[0].changes) {
        for (const change of body.entry[0].changes) {
          if (change.value.messages) {
            for (const message of change.value.messages) {
              await processIncomingMessage(supabase, message);
            }
          }
          
          if (change.value.statuses) {
            for (const status of change.value.statuses) {
              await processMessageStatus(supabase, status);
            }
          }
        }
      }

      return new Response('OK', { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      });
    }

    return new Response('Method not allowed', { status: 405 });

  } catch (error: any) {
    console.error('Erreur webhook WhatsApp:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

async function processIncomingMessage(supabase: any, message: any) {
  const from = message.from;
  const text = message.text?.body?.toLowerCase();

  console.log('Message reçu de:', from, 'contenu:', text);

  if (!text) return;

  // Traiter les réponses des livreurs (OUI/NON)
  if (text.includes('oui') || text.includes('yes') || text === '1') {
    await handleDelivererAcceptance(supabase, from, true);
  } else if (text.includes('non') || text.includes('no') || text === '2') {
    await handleDelivererAcceptance(supabase, from, false);
  }
}

async function handleDelivererAcceptance(supabase: any, phone: string, accepted: boolean) {
  console.log('Traitement réponse livreur:', phone, 'accepté:', accepted);

  // Trouver le livreur par numéro de téléphone
  const { data: deliverer, error: delivererError } = await supabase
    .from('deliverers')
    .select('id')
    .eq('whatsapp_number', phone)
    .single();

  if (delivererError || !deliverer) {
    console.error('Livreur non trouvé:', phone);
    return;
  }

  // Trouver l'assignation en attente la plus récente
  const { data: assignment, error: assignmentError } = await supabase
    .from('delivery_assignments')
    .select('id, order_id')
    .eq('deliverer_id', deliverer.id)
    .eq('status', 'assigned')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (assignmentError || !assignment) {
    console.error('Aucune assignation en attente trouvée pour:', deliverer.id);
    return;
  }

  if (accepted) {
    // Accepter l'assignation
    const { error: updateError } = await supabase
      .from('delivery_assignments')
      .update({
        status: 'accepted',
        accepted_at: new Date().toISOString()
      })
      .eq('id', assignment.id);

    if (updateError) {
      console.error('Erreur mise à jour assignation:', updateError);
      return;
    }

    // Mettre à jour le statut de la commande
    await supabase
      .from('orders')
      .update({ delivery_status: 'accepted' })
      .eq('id', assignment.order_id);

    // Envoyer les détails de la course au livreur
    await sendDeliveryDetails(supabase, deliverer.id, assignment.order_id);

    console.log('Assignation acceptée:', assignment.id);
  } else {
    // Rejeter l'assignation
    await supabase
      .from('delivery_assignments')
      .update({
        status: 'rejected',
        rejected_at: new Date().toISOString()
      })
      .eq('id', assignment.id);

    // Réassigner à un autre livreur
    await supabase.functions.invoke('assign-deliverer', {
      body: { orderId: assignment.order_id }
    });

    console.log('Assignation rejetée:', assignment.id);
  }
}

async function sendDeliveryDetails(supabase: any, delivererId: string, orderId: string) {
  // Récupérer les détails complets
  const { data: orderDetails, error } = await supabase
    .from('orders')
    .select(`
      *,
      restaurant:restaurants(name, address, phone),
      profiles:user_id(first_name, last_name, phone, whatsapp_number),
      deliverer:deliverers(whatsapp_number)
    `)
    .eq('id', orderId)
    .single();

  if (error || !orderDetails) return;

  if (orderDetails.deliverer?.whatsapp_number) {
    await supabase.functions.invoke('send-whatsapp-notification', {
      body: {
        to: orderDetails.deliverer.whatsapp_number,
        type: 'deliverer',
        template: 'delivery_details',
        data: {
          restaurantName: orderDetails.restaurant?.name,
          restaurantAddress: orderDetails.restaurant?.address,
          restaurantPhone: orderDetails.restaurant?.phone,
          customerName: `${orderDetails.profiles?.first_name || ''} ${orderDetails.profiles?.last_name || ''}`.trim(),
          deliveryAddress: orderDetails.delivery_address,
          customerPhone: orderDetails.profiles?.phone || orderDetails.profiles?.whatsapp_number,
          totalAmount: orderDetails.total_amount,
          notes: orderDetails.notes
        },
        orderId: orderId,
        delivererId: delivererId
      }
    });
  }
}

async function processMessageStatus(supabase: any, status: any) {
  const messageId = status.id;
  const statusType = status.status; // sent, delivered, read, failed

  console.log('Statut message:', messageId, statusType);

  // Mettre à jour le statut dans la base de données
  const updateData: any = { status: statusType };
  
  if (statusType === 'delivered') {
    updateData.delivered_at = new Date().toISOString();
  } else if (statusType === 'read') {
    updateData.read_at = new Date().toISOString();
  }

  await supabase
    .from('whatsapp_notifications')
    .update(updateData)
    .eq('whatsapp_message_id', messageId);
}
