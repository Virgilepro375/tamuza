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
      console.log('=== REQUEST DATA RECEIVED ===')
      console.log('Raw request data:', JSON.stringify(requestData, null, 2))
      console.log('Request data summary:', {
        name: requestData.name,
        category_id: requestData.category_id,
        address: requestData.address,
        owner_username: requestData.owner_username,
        owner_first_name: requestData.owner_first_name,
        owner_last_name: requestData.owner_last_name,
        image_url: requestData.image_url ? 'provided' : 'not provided',
        delivery_fee: requestData.delivery_fee,
        delivery_fee_type: typeof requestData.delivery_fee,
        minimum_order: requestData.minimum_order,
        minimum_order_type: typeof requestData.minimum_order,
        delivery_time: requestData.delivery_time,
        delivery_time_type: typeof requestData.delivery_time
      })
    } catch (error) {
      console.error('Error parsing request body:', error)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid request body - must be valid JSON',
          details: error.message
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Validate required fields with detailed logging
    const requiredFields = ['name', 'category_id', 'address', 'owner_username', 'owner_password', 'owner_first_name', 'owner_last_name']
    const missingFields = requiredFields.filter(field => {
      const value = requestData[field as keyof CreateRestaurantRequest]
      const isEmpty = !value || (typeof value === 'string' && value.trim() === '')
      if (isEmpty) {
        console.log(`Missing or empty field: ${field}, value:`, value)
      }
      return isEmpty
    })
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`,
          details: 'Please provide all required fields'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Enhanced numeric field validation with detailed logging
    console.log('=== VALIDATING NUMERIC FIELDS ===')
    
    // Delivery fee validation
    let deliveryFee = 2500 // default value
    if (requestData.delivery_fee !== undefined) {
      console.log('delivery_fee received:', requestData.delivery_fee, 'type:', typeof requestData.delivery_fee)
      const parsedDeliveryFee = Number(requestData.delivery_fee)
      console.log('parsed delivery_fee:', parsedDeliveryFee, 'isNaN:', isNaN(parsedDeliveryFee))
      
      if (isNaN(parsedDeliveryFee) || parsedDeliveryFee < 0) {
        console.error('Invalid delivery_fee:', requestData.delivery_fee, 'parsed:', parsedDeliveryFee)
        return new Response(
          JSON.stringify({
            success: false,
            error: 'delivery_fee must be a positive number',
            details: `Received: ${requestData.delivery_fee} (type: ${typeof requestData.delivery_fee}), parsed: ${parsedDeliveryFee}`
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        )
      }
      deliveryFee = parsedDeliveryFee
    }

    // Minimum order validation
    let minimumOrder = 15000 // default value
    if (requestData.minimum_order !== undefined) {
      console.log('minimum_order received:', requestData.minimum_order, 'type:', typeof requestData.minimum_order)
      const parsedMinimumOrder = Number(requestData.minimum_order)
      console.log('parsed minimum_order:', parsedMinimumOrder, 'isNaN:', isNaN(parsedMinimumOrder))
      
      if (isNaN(parsedMinimumOrder) || parsedMinimumOrder < 0) {
        console.error('Invalid minimum_order:', requestData.minimum_order, 'parsed:', parsedMinimumOrder)
        return new Response(
          JSON.stringify({
            success: false,
            error: 'minimum_order must be a positive number',
            details: `Received: ${requestData.minimum_order} (type: ${typeof requestData.minimum_order}), parsed: ${parsedMinimumOrder}`
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        )
      }
      minimumOrder = parsedMinimumOrder
    }

    // Delivery time validation
    let deliveryTime = 30 // default value
    if (requestData.delivery_time !== undefined) {
      console.log('delivery_time received:', requestData.delivery_time, 'type:', typeof requestData.delivery_time)
      const parsedDeliveryTime = Number(requestData.delivery_time)
      console.log('parsed delivery_time:', parsedDeliveryTime, 'isNaN:', isNaN(parsedDeliveryTime))
      
      if (isNaN(parsedDeliveryTime) || parsedDeliveryTime < 0) {
        console.error('Invalid delivery_time:', requestData.delivery_time, 'parsed:', parsedDeliveryTime)
        return new Response(
          JSON.stringify({
            success: false,
            error: 'delivery_time must be a positive number',
            details: `Received: ${requestData.delivery_time} (type: ${typeof requestData.delivery_time}), parsed: ${parsedDeliveryTime}`
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        )
      }
      deliveryTime = parsedDeliveryTime
    }

    console.log('Final numeric values:', {
      delivery_fee: deliveryFee,
      minimum_order: minimumOrder,
      delivery_time: deliveryTime
    })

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
          error: 'User not authenticated',
          details: userError?.message || 'No user found'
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
          error: 'Only admins can create restaurants',
          details: profileError?.message || 'User is not admin'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      )
    }

    console.log('Admin verification passed')

    console.log('Verifying category exists:', requestData.category_id)
    const { data: categoryExists, error: categoryError } = await supabaseAdmin
      .from('categories')
      .select('id')
      .eq('id', requestData.category_id)
      .maybeSingle()

    if (categoryError) {
      console.error('Category verification failed:', categoryError)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Failed to verify category',
          details: categoryError.message
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    if (!categoryExists) {
      console.error('Category does not exist:', requestData.category_id)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Selected category does not exist',
          details: `Category ID: ${requestData.category_id}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('Category verification passed')

    const password = requestData.owner_password || Math.random().toString(36).slice(-8)
    
    console.log('Creating user account with email:', `${requestData.owner_username}@fooddelivery.local`)
    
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
          error: `Failed to create user account: ${createUserError?.message || 'Unknown error'}`,
          details: createUserError
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('User created successfully:', newUser.user.id)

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
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create user profile: ${profileCreateError.message}`,
          details: profileCreateError
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('Profile created successfully')

    let finalImageUrl = requestData.image_url
    if (finalImageUrl) {
      if (finalImageUrl.startsWith('blob:')) {
        console.log('Blob URL detected, setting image_url to null')
        finalImageUrl = null
      } else if (!finalImageUrl.startsWith('http://') && !finalImageUrl.startsWith('https://')) {
        console.log('Invalid image URL format, setting to null:', finalImageUrl)
        finalImageUrl = null
      }
    }

    const restaurantData = {
      name: requestData.name.trim(),
      category_id: requestData.category_id,
      address: requestData.address.trim(),
      phone: requestData.phone?.trim() || null,
      email: requestData.email?.trim() || null,
      description: requestData.description?.trim() || null,
      image_url: finalImageUrl,
      delivery_fee: deliveryFee,
      minimum_order: minimumOrder,
      delivery_time: deliveryTime,
      owner_id: newUser.user.id,
      is_open: true
    }

    console.log('=== CREATING RESTAURANT ===')
    console.log('Restaurant data:', JSON.stringify(restaurantData, null, 2))

    const { data: restaurant, error: restaurantError } = await supabaseAdmin
      .from('restaurants')
      .insert([restaurantData])
      .select()
      .single()

    if (restaurantError) {
      console.error('Restaurant creation failed:', restaurantError)
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create restaurant: ${restaurantError.message}`,
          details: restaurantError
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
        error: `Unexpected error: ${error.message || 'Unknown error occurred'}`,
        details: {
          message: error.message,
          stack: error.stack
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
