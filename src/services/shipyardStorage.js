export const STORAGE_KEY = 'rc_shipyard_studio_projects_v2';
export const SUPABASE_CONFIG_KEY = 'rc_shipyard_supabase_config_v1';

const getViteEnv = (key) => {
  try {
    return (import.meta && import.meta.env && import.meta.env[key]) || '';
  } catch {
    return '';
  }
};

export const DEFAULT_SUPABASE_URL =
  getViteEnv('VITE_SUPABASE_URL') || 'https://qruhqomvvhsgifgdyyeh.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = getViteEnv('VITE_SUPABASE_ANON_KEY') || '';

export const SUPABASE_SQL = `create table if not exists boat_projects (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

alter table boat_projects enable row level security;

create policy "Allow public access for personal shipyard"
on boat_projects for all
using (true)
with check (true);`;

const getSupabaseHeaders = (anonKey, extra = {}) => ({
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  ...extra,
});

export const sbFetchProjects = async (url, anonKey) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(
    `${cleanUrl}/rest/v1/boat_projects?select=id,data,updated_at&order=updated_at.desc`,
    { headers: getSupabaseHeaders(anonKey) }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  return rows.map((r) => r.data).filter(Boolean);
};

export const sbFetchProjectById = async (url, anonKey, projId) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(
    `${cleanUrl}/rest/v1/boat_projects?id=eq.${encodeURIComponent(projId)}&select=id,data`,
    { headers: getSupabaseHeaders(anonKey) }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  return rows[0]?.data || null;
};

export const sbUpsertProject = async (url, anonKey, projectObj) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/rest/v1/boat_projects`, {
    method: 'POST',
    headers: getSupabaseHeaders(anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    }),
    body: JSON.stringify({
      id: projectObj.id,
      data: projectObj,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

export const sbDeleteProject = async (url, anonKey, projId) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(
    `${cleanUrl}/rest/v1/boat_projects?id=eq.${encodeURIComponent(projId)}`,
    {
      method: 'DELETE',
      headers: getSupabaseHeaders(anonKey),
    }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};
