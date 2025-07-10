
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateRestaurantRequest {
  // Restaurant data
  name: string
  category_id: string
  address: string
  phone?: string
  email?: string
  description?: string
  image_url?: string
  delivery_fee?: number
  minimum_order?: number
  delivery_time?: number
  
  // Owner data
  owner_username: string
  owner_password: string
  owner_first_name: string
  owner_last_name: string
  owner_phone?: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
    })

    // Create regular client for checking current user
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: { persistSession: false },
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const requestData: CreateRestaurantRequest = await req.json()
    
    console.log('Creating restaurant with owner:', requestData.name)

    // Verify that the current user is an admin
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      console.error('User not authenticated:', userError)
      throw new Error('User not authenticated')
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (profileError || !profile || profile.user_type !== 'admin') {
      console.error('Access denied - not admin:', profile)
      throw new Error('Only admins can create restaurants')
    }

    // Generate password if not provided
    const password = requestData.owner_password || Math.random().toString(36).slice(-8)
    
    console.log('Creating user with credentials:', {
      email: `${requestData.owner_username}@fooddelivery.local`,
      username: requestData.owner_username,
      password: password
    })
    
    // Create the restaurant owner user account
    const { data: newUser, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
      email: `${requestData.owner_username}@fooddelivery.local`,
      password: password,
      email_confirm: true, // Confirmer automatiquement l'email
      user_metadata: {
        username: requestData.owner_username,
        first_name: requestData.owner_first_name,
        last_name: requestData.owner_last_name,
      }
    })

    if (createUserError || !newUser.user) {
      console.error('Error creating user:', createUserError)
      throw new Error(`Failed to create user account: ${createUserError?.message}`)
    }

    console.log('User created successfully:', newUser.user.id)

    // Create the profile for the restaurant owner
    const { error: profileCreateError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: newUser.user.id,
        username: requestData.owner_username,
        first_name: requestData.owner_first_name,
        last_name: requestData.owner_last_name,
        phone: requestData.owner_phone,
        user_type: 'restaurant'
      })

    if (profileCreateError) {
      console.error('Error creating profile:', profileCreateError)
      // Clean up the user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      throw new Error(`Failed to create user profile: ${profileCreateError.message}`)
    }

    console.log('Profile created successfully')

    // Create the restaurant
    const restaurantData = {
      name: requestData.name,
      category_id: requestData.category_id,
      address: requestData.address,
      phone: requestData.phone,
      email: requestData.email,
      description: requestData.description,
      image_url: requestData.image_url,
      delivery_fee: requestData.delivery_fee || 2.50,
      minimum_order: requestData.minimum_order || 15.00,
      delivery_time: requestData.delivery_time || 30,
      owner_id: newUser.user.id,
      is_open: true
    }

    const { data: restaurant, error: restaurantError } = await supabaseAdmin
      .from('restaurants')
      .insert([restaurantData])
      .select()
      .single()

    if (restaurantError) {
      console.error('Error creating restaurant:', restaurantError)
      // Clean up the user and profile if restaurant creation fails
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      throw new Error(`Failed to create restaurant: ${restaurantError.message}`)
    }

    console.log('Restaurant created successfully:', restaurant.id)

    return new Response(
      JSON.stringify({
        success: true,
        restaurant: restaurant,
        owner: {
          id: newUser.user.id,
          username: requestData.owner_username,
          email: `${requestData.owner_username}@fooddelivery.local`,
          temporary_password: password
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error in create-restaurant-with-owner:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An unexpected error occurred'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
