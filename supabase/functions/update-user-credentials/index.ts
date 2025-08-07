
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseServiceRole = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { targetUserId, newPassword, newEmail } = await req.json()

    if (!targetUserId) {
      throw new Error('targetUserId est requis')
    }

    console.log('Updating credentials for user:', targetUserId)

    const updates: any = {}
    
    if (newPassword) {
      updates.password = newPassword
      console.log('New password will be set')
    }
    
    if (newEmail) {
      // Ensure the email uses the consistent domain
      const emailToUse = newEmail.includes('@') ? newEmail : `${newEmail}@fooddelivery.com`
      updates.email = emailToUse
      console.log('New email will be set:', emailToUse)
    }

    if (Object.keys(updates).length === 0) {
      throw new Error('Au moins un champ à mettre à jour doit être fourni')
    }

    // Utiliser l'admin API pour mettre à jour les identifiants
    const { data: updatedUser, error: updateError } = await supabaseServiceRole.auth.admin.updateUserById(
      targetUserId,
      updates
    )

    if (updateError) {
      console.error('Error updating user:', updateError)
      throw updateError
    }

    console.log('User credentials updated successfully:', updatedUser.user?.email)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Identifiants mis à jour avec succès',
        user: {
          id: updatedUser.user?.id,
          email: updatedUser.user?.email
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error in update-user-credentials function:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Erreur lors de la mise à jour des identifiants' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
