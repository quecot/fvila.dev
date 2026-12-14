import type { APIRoute } from 'astro';
import { llmsIndex } from '../data/markdown';

export const GET: APIRoute = ({ site, url }) =>
  new Response(llmsIndex(site ?? url), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
