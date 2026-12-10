const { createClient } = supabase;
const sb = createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY);

const $ = (id) => document.getElementById(id);
const status = (t) => { $('status').textContent = t; };

function render(row) {
  const li = document.createElement('li');
  li.innerHTML = `<div></div><div class="meta"></div>`;
  li.firstChild.textContent = row.message;
  li.lastChild.textContent = `${row.author_email ?? 'anonymous'} · ${new Date(row.created_at).toLocaleTimeString()}`;
  $('log').prepend(li);
}

async function load() {
  const { data, error } = await sb
    .from('build_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return status('Load failed: ' + error.message);
  $('log').innerHTML = '';
  data.forEach(render);
}

async function toggleAuth() {
  const { data: { session } } = await sb.auth.getSession();
  $('auth').hidden = !!session;
  $('board').hidden = !session;
  if (session) { await load(); status(`Signed in as ${session.user.email}`); }
  else status('');
}

$('signin').onclick = async () => {
  const { error } = await sb.auth.signInWithPassword({ email: $('email').value, password: $('password').value });
  if (error) status('Sign-in failed: ' + error.message);
  toggleAuth();
};

$('signup').onclick = async () => {
  const { error } = await sb.auth.signUp({ email: $('email').value, password: $('password').value });
  if (error) status('Sign-up failed: ' + error.message);
  else status('Account created — check email if confirmation is on, then sign in.');
};

$('post').onclick = async () => {
  const message = $('msg').value.trim();
  if (!message) return;
  const { error } = await sb.from('build_logs').insert({ message });
  if (error) status('Post failed: ' + error.message);
  else { $('msg').value = ''; }
};

// Realtime: new rows appear without refresh (SELECT policy allows authenticated read)
sb.channel('build_logs')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'build_logs' }, (payload) => render(payload.new))
  .subscribe();

toggleAuth();
