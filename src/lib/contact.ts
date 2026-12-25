import { getCollection } from 'astro:content';

/** Every contact link goes to WhatsApp on the Syrian (+963) number in team.json. */
export async function contactNumber(): Promise<string> {
  const team = await getCollection('team');
  const syrian = team.find((m) => m.data.whatsapp?.startsWith('+963'));
  if (!syrian) throw new Error('team.json needs a member with a +963 WhatsApp number');
  return syrian.data.whatsapp!;
}
