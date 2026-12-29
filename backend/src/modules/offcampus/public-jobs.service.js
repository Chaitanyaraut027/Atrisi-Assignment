export async function fetchPublicOffCampusJobs({
  search = '',
  company = '',
  location = '',
  limit = 20,
} = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('https://www.arbeitnow.com/api/job-board-api', {
      signal: controller.signal,
    });
    if (!res.ok) {
      return [];
    }

    const payload = await res.json();
    const rawJobs = Array.isArray(payload?.data) ? payload.data : [];

    const s = search.trim().toLowerCase();
    const c = company.trim().toLowerCase();
    const l = location.trim().toLowerCase();

    const filtered = rawJobs.filter((job) => {
      const title = (job.title || '').toLowerCase();
      const comp = (job.company_name || '').toLowerCase();
      const loc = (job.location || '').toLowerCase();
      const tags = Array.isArray(job.tags) ? job.tags.join(' ').toLowerCase() : '';

      if (s && !title.includes(s) && !tags.includes(s) && !comp.includes(s)) {
        return false;
      }
      if (c && !comp.includes(c)) return false;
      if (l && !loc.includes(l)) return false;
      return Boolean(job.url);
    });

    return filtered.slice(0, limit).map((job) => ({
      slug: job.slug,
      companyName: job.company_name || 'Unknown Company',
      jobTitle: job.title || 'Software Role',
      location: job.location || (job.remote ? 'Remote' : 'Not specified'),
      remote: Boolean(job.remote),
      tags: Array.isArray(job.tags) ? job.tags.slice(0, 5) : [],
      applyUrl: job.url,
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
