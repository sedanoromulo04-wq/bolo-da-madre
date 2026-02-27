import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY!

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

async function testSupabase() {
    console.log('Testing Supabase Connection...')

    const email = `test+${Date.now()}@example.com`
    const password = 'Password123!'

    console.log(`\n1. Creating test user: ${email}`)
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                nome: 'Test Developer'
            }
        }
    })

    if (authError) {
        console.error('❌ Auth Error:', authError.message)
        return
    }

    console.log('✅ User created successfully in auth.users:', authData.user?.id)

    console.log('\n2. Waiting 2 seconds for trigger to execute...')
    await new Promise(resolve => setTimeout(resolve, 2000))

    console.log('\n3. Logging in...')
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if (loginError) {
        console.error('❌ Login Error:', loginError.message)
        return
    }

    console.log('✅ Logged in successfully.')

    console.log('\n4. Checking if Funcionario profile was created by the trigger...')
    const { data: profileData, error: profileError } = await supabase
        .from('funcionarios')
        .select('*')
        .eq('user_id', authData.user?.id!)
        .single()

    if (profileError) {
        console.error('❌ Profile Fetch Error:', profileError.message)
        console.log('This means the trigger failed to insert into the `funcionarios` table. Possible causes:')
        console.log('- Trigger not created correctly')
        console.log('- RLS blocks the trigger from inserting')
        console.log('- ENUM values or constraints failed')
        return
    }

    console.log('✅ Profile found in `funcionarios` table!', profileData)

    console.log('\n5. Testing table access')
    const { data: catData, error: catError } = await supabase.from('categorias').select('*').limit(1)
    if (catError) {
        console.error('❌ Categories fetch error:', catError)
    } else {
        console.log('✅ Accessible categories. RLS is OK.')
    }
}

testSupabase()
