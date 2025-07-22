
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AssignDelivererRequest {
  orderId: string;
  zone?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { orderId, zone }: AssignDelivererRequest = await req.json();

    console.log('Attribution livreur pour commande:', orderId, 'zone:', zone);

    // Utiliser la fonction SQL pour assigner un livreur
    const { data: delivererId, error: assignError } = await supabase
      .rpc('assign_deliverer_to_order', {
        order_id_param: orderId,
        delivery_zone: zone
      });

    if (assignError) {
      console.error('Erreur assignation livreur:', assignError);
      throw assignError;
    }

    if (!delivererId) {
      console.log('Aucun livreur disponible pour la commande:', orderId);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Aucun livreur disponible' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    // Récupérer les détails de la commande et du livreur pour la notification
    const { data: orderDetails, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        restaurant:restaurants(name, address, phone),
        deliverer:deliverers(name, phone, whatsapp_number, vehicle, rating)
      `)
      .eq('id', orderId)
      .single();

    if (orderError || !orderDetails) {
      console.error('Erreur récupération commande:', orderError);
      throw new Error('Commande non trouvée');
    }

    // Envoyer notification au livreur
    if (orderDetails.deliverer?.whatsapp_number) {
      await supabase.functions.invoke('send-whatsapp-notification', {
        body: {
          to: orderDetails.deliverer.whatsapp_number,
          type: 'deliverer',
          template: 'new_delivery',
          data: {
            restaurantName: orderDetails.restaurant?.name,
            zone: zone || 'Toute zone',
            totalAmount: orderDetails.total_amount,
            timeLimit: 5
          },
          orderId: orderId,
          delivererId: delivererId
        }
      });
    }

    console.log('Livreur assigné avec succès:', delivererId);

    return new Response(
      JSON.stringify({
        success: true,
        delivererId: delivererId,
        delivererName: orderDetails.deliverer?.name
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Erreur fonction assign-deliverer:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
