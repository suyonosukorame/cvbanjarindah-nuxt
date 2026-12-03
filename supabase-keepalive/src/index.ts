interface Env {
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
}

export default {
  async scheduled(
    _controller: { cron: string; scheduledTime: number },
    env: Env,
  ): Promise<void> {
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY secrets are required')
    }

    const url = new URL('/rest/v1/page_visits', env.SUPABASE_URL)
    url.searchParams.set('select', 'id')
    url.searchParams.set('limit', '1')

    const response = await fetch(url, {
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Supabase keepalive failed with HTTP ${response.status}`)
    }

    console.log(`Supabase keepalive succeeded at ${new Date().toISOString()}`)
  },
}
