
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AssignDelivererRequest {
  orderId: string;
  zone?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { orderId, zone }: AssignDelivererRequest = await req.json();

    console.log(`Assigning deliverer for order ${orderId} in zone ${zone || 'any'}`);

    // Utiliser la fonction SQL pour attribuer un livreur
    const { data: delivererId, error: assignError } = await supabase
      .rpc('assign_deliverer_to_order', {
        order_id_param: orderId,
        delivery_zone: zone
      });

    if (assignError) {
      console.error('Error assigning deliverer:', assignError);
      throw assignError;
    }

    if (!delivererId) {
      console.log('No available deliverer found');
      return new Response(JSON.stringify({ 
        success: false, 
        message: "Aucun livreur disponible trouvé" 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Récupérer les détails de la commande et du livreur pour l'envoi de notifications
    const { data: orderDetails, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        restaurants(name, address, phone, whatsapp_number),
        profiles(first_name, last_name, phone, whatsapp_number)
      `)
      .eq('id', orderId)
      .single();

    if (orderError) {
      console.error('Error fetching order details:', orderError);
      throw orderError;
    }

    const { data: delivererDetails, error: delivererError } = await supabase
      .from('deliverers')
      .select('*')
      .eq('id', delivererId)
      .single();

    if (delivererError) {
      console.error('Error fetching deliverer details:', delivererError);
      throw delivererError;
    }

    // Envoyer notification au livreur
    const delivererNotificationData = {
      orderId: orderDetails.id,
      restaurantName: orderDetails.restaurants.name,
      zone: delivererDetails.zone,
      totalAmount: orderDetails.total_amount,
      timeLimit: 5 // 5 minutes pour accepter
    };

    try {
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-whatsapp-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get("SUPABASE_ANON_KEY")}`
        },
        body: JSON.stringify({
          to: delivererDetails.whatsapp_number,
          type: 'deliverer',
          template: 'new_delivery',
          data: delivererNotificationData
        })
      });
    } catch (notificationError) {
      console.error('Error sending deliverer notification:', notificationError);
      // Ne pas faire échouer l'attribution pour un problème de notification
    }

    // Envoyer notification au client si le restaurant a un WhatsApp
    if (orderDetails.profiles?.whatsapp_number) {
      const clientNotificationData = {
        customerName: `${orderDetails.profiles.first_name || ''} ${orderDetails.profiles.last_name || ''}`.trim(),
        delivererName: delivererDetails.name,
        delivererPhone: delivererDetails.phone,
        vehicle: delivererDetails.vehicle,
        rating: delivererDetails.rating
      };

      try {
        await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-whatsapp-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get("SUPABASE_ANON_KEY")}`
          },
          body: JSON.stringify({
            to: orderDetails.profiles.whatsapp_number,
            type: 'client',
            template: 'deliverer_assigned',
            data: clientNotificationData
          })
        });
      } catch (notificationError) {
        console.error('Error sending client notification:', notificationError);
      }
    }

    console.log(`Deliverer ${delivererDetails.name} assigned to order ${orderId}`);

    return new Response(JSON.stringify({ 
      success: true, 
      delivererId,
      delivererName: delivererDetails.name,
      message: "Livreur assigné avec succès" 
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in assign-deliverer:", error);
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
