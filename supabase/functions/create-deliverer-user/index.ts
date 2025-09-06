import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateDelivererUserRequest {
  email: string
  username: string
  password: string
  first_name: string
  last_name: string
  phone: string
}

Deno.serve(async (req) => {
  console.log('=== CREATE DELIVERER USER FUNCTION START ===')
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request')
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Method:', req.method)
    console.log('Headers:', Object.fromEntries(req.headers.entries()))
    
    // Parse request body
    let requestData: CreateDelivererUserRequest
    try {
      requestData = await req.json()
      console.log('=== REQUEST DATA RECEIVED ===')
      console.log('Request data:', {
        email: requestData.email,
        username: requestData.username,
        first_name: requestData.first_name,
        last_name: requestData.last_name,
        phone: requestData.phone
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

    // Validate required fields
    const requiredFields = ['email', 'username', 'password', 'first_name', 'last_name', 'phone']
    const missingFields = requiredFields.filter(field => {
      const value = requestData[field as keyof CreateDelivererUserRequest]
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

    // Create Supabase admin client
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

    // Create Supabase client for auth check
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
          error: 'Only admins can create deliverer accounts',
          details: profileError?.message || 'User is not admin'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      )
    }

    console.log('Admin verification passed')

    const password = requestData.password || Math.random().toString(36).slice(-8)
    
    console.log('Creating deliverer user account with email:', requestData.email)
    
    const { data: newUser, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
      email: requestData.email,
      password: password,
      email_confirm: true,
      user_metadata: {
        username: requestData.username,
        first_name: requestData.first_name,
        last_name: requestData.last_name,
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
        username: requestData.username,
        first_name: requestData.first_name,
        last_name: requestData.last_name,
        phone: requestData.phone,
        user_type: 'deliverer'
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
    console.log('=== CREATE DELIVERER USER FUNCTION SUCCESS ===')

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: newUser.user.id,
          email: requestData.email,
          username: requestData.username,
          temporary_password: password
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('=== CREATE DELIVERER USER FUNCTION ERROR ===')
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