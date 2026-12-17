const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function caseStudyLink(path: string, search: string) {
  const source = new URLSearchParams(search);
  const campaign = new URLSearchParams();
  for (const key of utmKeys) {
    const value = source.get(key)?.trim();
    if (value) campaign.set(key, value);
  }
  const query = campaign.toString();
  return query ? `${path}?${query}` : path;
}
