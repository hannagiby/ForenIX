import { env, isSupabaseAdminConfigured } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import { ROLE_POLICE_IT_OFFICER } from '../services/authService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function setupInitialItOfficer() {
  if (!isSupabaseAdminConfigured || !supabaseAdmin) {
    console.error(
      'ERROR: SUPABASE_URL and a valid SUPABASE_SERVICE_ROLE_KEY must be set in backend/.env before running setup.'
    );
    process.exit(1);
  }

  const fullName = env.initialItOfficerName;
  const email = env.initialItOfficerEmail.toLowerCase();
  const password = env.initialItOfficerPassword;

  if (!fullName || !email || !password) {
    console.error(
      'ERROR: Set INITIAL_IT_OFFICER_NAME, INITIAL_IT_OFFICER_EMAIL, and INITIAL_IT_OFFICER_PASSWORD in backend/.env.'
    );
    process.exit(1);
  }

  if (!EMAIL_REGEX.test(email)) {
    console.error('ERROR: INITIAL_IT_OFFICER_EMAIL is not a valid email address.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('ERROR: INITIAL_IT_OFFICER_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  // 1. Prevent duplicate initial Police IT Officer provisioning
  const { data: existingItOfficers, error: checkError } = await supabaseAdmin
    .from('users')
    .select('id, email, role, account_status')
    .eq('role', ROLE_POLICE_IT_OFFICER)
    .limit(1);

  if (checkError) {
    if (checkError.code === 'PGRST205') {
      console.error(
        'ERROR: The public.users table does not exist yet. Run supabase/schema.sql in your Supabase SQL Editor first.'
      );
    } else {
      console.error('ERROR checking users table:', checkError.message);
    }
    process.exit(1);
  }

  if (existingItOfficers && existingItOfficers.length > 0) {
    console.log(
      `Initial Police IT Officer already exists (${existingItOfficers[0].email}). Skipping duplicate creation.`
    );
    return;
  }

  const { data: existingEmailProfile } = await supabaseAdmin
    .from('users')
    .select('id, email')
    .eq('email', email)
    .maybeSingle();

  if (existingEmailProfile) {
    console.error(`ERROR: A user record already exists for ${email}.`);
    process.exit(1);
  }

  const { data: usersList, error: listError } = await supabaseAdmin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    console.error('ERROR checking existing Supabase Auth users:', listError.message);
    process.exit(1);
  }

  const existingAuthUser = usersList?.users?.find(
    (u) => (u.email || '').toLowerCase() === email
  );
  if (existingAuthUser) {
    console.error(`ERROR: A Supabase Auth account already exists for ${email}.`);
    process.exit(1);
  }

  // 2. Create user in Supabase Auth (confirmed, non-public provisioning)
  const { data: createdAuth, error: createAuthError } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

  if (createAuthError || !createdAuth?.user) {
    console.error(
      'ERROR creating Supabase Auth user:',
      createAuthError?.message || 'Unknown error'
    );
    process.exit(1);
  }

  // 3. Insert user record with police_it_officer role and active status
  const { error: insertProfileError } = await supabaseAdmin.from('users').insert({
    id: createdAuth.user.id,
    full_name: fullName,
    email,
    role: ROLE_POLICE_IT_OFFICER,
    account_status: 'active',
  });

  if (insertProfileError) {
    await supabaseAdmin.auth.admin.deleteUser(createdAuth.user.id);
    console.error('ERROR creating user record (Auth user rolled back):', insertProfileError.message);
    process.exit(1);
  }

  console.log('Initial Police IT Officer account provisioned successfully.');
  console.log(`- ID: ${createdAuth.user.id}`);
  console.log(`- Name: ${fullName}`);
  console.log(`- Email: ${email}`);
  console.log(`- Role: ${ROLE_POLICE_IT_OFFICER}`);
  console.log('- Status: active');
}

setupInitialItOfficer().catch((err) => {
  console.error('Unexpected setup failure:', err?.message || err);
  process.exit(1);
});
