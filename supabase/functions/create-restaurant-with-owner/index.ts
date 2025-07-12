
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
  console.log('=== CREATE RESTAURANT WITH OWNER FUNCTION START ===')
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request')
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Method:', req.method)
    console.log('Headers:', Object.fromEntries(req.headers.entries()))
    
    // Parse request body
    let requestData: CreateRestaurantRequest
    try {
      requestData = await req.json()
      console.log('Request data received:', {
        name: requestData.name,
        category_id: requestData.category_id,
        address: requestData.address,
        owner_username: requestData.owner_username,
        owner_first_name: requestData.owner_first_name,
        owner_last_name: requestData.owner_last_name,
        image_url: requestData.image_url ? 'provided' : 'not provided'
      })
    } catch (error) {
      console.error('Error parsing request body:', error)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid request body - must be valid JSON'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Validate required fields
    const requiredFields = ['name', 'category_id', 'address', 'owner_username', 'owner_password', 'owner_first_name', 'owner_last_name']
    const missingFields = requiredFields.filter(field => !requestData[field as keyof CreateRestaurantRequest])
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Create Supabase clients
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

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

    console.log('Supabase clients created successfully')

    // Verify current user is admin
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      console.error('User authentication failed:', userError)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'User not authenticated'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      )
    }

    console.log('User authenticated:', user.id)

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (profileError || !profile || profile.user_type !== 'admin') {
      console.error('Admin check failed:', profileError, profile)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Only admins can create restaurants'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      )
    }

    console.log('Admin verification passed')

    // Generate password if not provided
    const password = requestData.owner_password || Math.random().toString(36).slice(-8)
    
    console.log('Creating user account with email:', `${requestData.owner_username}@fooddelivery.local`)
    
    // Create restaurant owner user account
    const { data: newUser, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
      email: `${requestData.owner_username}@fooddelivery.local`,
      password: password,
      email_confirm: true,
      user_metadata: {
        username: requestData.owner_username,
        first_name: requestData.owner_first_name,
        last_name: requestData.owner_last_name,
      }
    })

    if (createUserError || !newUser.user) {
      console.error('User creation failed:', createUserError)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create user account: ${createUserError?.message || 'Unknown error'}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('User created successfully:', newUser.user.id)

    // Create profile for restaurant owner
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
      console.error('Profile creation failed:', profileCreateError)
      // Clean up user
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create user profile: ${profileCreateError.message}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('Profile created successfully')

    // Handle image_url - if it's a blob URL, set to null to avoid database issues
    let finalImageUrl = requestData.image_url
    if (finalImageUrl && finalImageUrl.startsWith('blob:')) {
      console.log('Blob URL detected, setting image_url to null')
      finalImageUrl = null
    }

    // Create restaurant
    const restaurantData = {
      name: requestData.name,
      category_id: requestData.category_id,
      address: requestData.address,
      phone: requestData.phone,
      email: requestData.email,
      description: requestData.description,
      image_url: finalImageUrl,
      delivery_fee: requestData.delivery_fee || 2500,
      minimum_order: requestData.minimum_order || 15000,
      delivery_time: requestData.delivery_time || 30,
      owner_id: newUser.user.id,
      is_open: true
    }

    console.log('Creating restaurant with data:', {
      ...restaurantData,
      image_url: restaurantData.image_url ? 'provided' : 'null'
    })

    const { data: restaurant, error: restaurantError } = await supabaseAdmin
      .from('restaurants')
      .insert([restaurantData])
      .select()
      .single()

    if (restaurantError) {
      console.error('Restaurant creation failed:', restaurantError)
      // Clean up user and profile
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create restaurant: ${restaurantError.message}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('Restaurant created successfully:', restaurant.id)
    console.log('=== CREATE RESTAURANT WITH OWNER FUNCTION SUCCESS ===')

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
    console.error('=== CREATE RESTAURANT WITH OWNER FUNCTION ERROR ===')
    console.error('Unexpected error:', error)
    console.error('Error stack:', error.stack)
    return new Response(
      JSON.stringify({
        success: false,
        error: `Unexpected error: ${error.message || 'Unknown error occurred'}`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
