import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ChatBoardEntity, PropertyEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { Neighborhood, PropertyType, Property } from "@shared/types";
const CLOUDFLARE_OFFICE = { lat: 30.2672, lng: -97.7097 };
function haversineDistance(coords1: { lat: number, lng: number }, coords2: { lat: number, lng: number }) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (coords2.lat - coords1.lat) * Math.PI / 180;
  const dLon = (coords2.lng - coords1.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coords1.lat * Math.PI / 180) * Math.cos(coords2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}
function calculateDriveTime(property: Property): number {
  const distanceKm = haversineDistance({ lat: property.lat, lng: property.lng }, CLOUDFLARE_OFFICE);
  // Austin traffic heuristic: 1.5 minutes per km on average
  return Math.round(distanceKm * 1.5);
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // --- HavenFind Routes ---
  app.get('/api/properties', async (c) => {
    const zipCodes = c.req.query('zipCodes')?.split(',');
    let allProperties: Property[] = [];
    // Replace PLACEHOLDER with real Zillow API key and auth; current setup uses mocks for demo.
    try {
      if (zipCodes && zipCodes.length > 0) {
        const apiUrl = `https://api.zillow.com/v1/search?key=PLACEHOLDER&city=Austin&state=TX&beds=2&minPrice=1800&maxPrice=2400&zipCodes=${zipCodes.join(',')}&status=forRent`;
        // const apiResponse = await fetch(apiUrl, { headers: { 'Authorization': 'Bearer PLACEHOLDER' } });
        // if (apiResponse.ok) {
        //   const data = await apiResponse.json();
        //   // Map Zillow response to Property type
        //   allProperties = data.results.map((item: any) => ({
        //     id: item.listingId,
        //     listingId: item.listingId,
        //     title: `${item.address.street}, ${item.address.city}`,
        //     neighborhood: 'Zilker', // This would need a reverse geocode or zip-to-neighborhood mapping
        //     rent: item.price,
        //     type: 'House', // Determine from property type field
        //     bedrooms: 2,
        //     bathrooms: item.bathrooms || 1,
        //     sqft: item.sqft || 1000,
        //     images: [item.imageUrl],
        //     lat: item.latitude,
        //     lng: item.longitude,
        //     parking: true, inUnitWasher: true, ac: true, stainless: true, // Assume true or map from features
        //     description: item.description,
        //     source: 'Zillow',
        //     commuteTime: 0, // will be calculated later
        //     walkable: true,
        //   }));
        // } else {
        //   throw new Error(`API returned status ${apiResponse.status}`);
        // }
      }
      // For this scaffold, we'll always throw to demonstrate the fallback mechanism.
      if (allProperties.length === 0) {
        throw new Error("API call is a placeholder or returned no results.");
      }
    } catch (e) {
      console.log('API unavailable, falling back to mocks.', (e as Error).message);
      await PropertyEntity.ensureSeed(c.env);
      const { items } = await PropertyEntity.list(c.env);
      allProperties = items.map(p => ({ ...p, source: 'Mock' }));
    }
    // Server-side filtering
    const neighborhoods = c.req.query('neighborhoods')?.split(',') as Neighborhood[] | undefined;
    const minRent = c.req.query('minRent') ? parseInt(c.req.query('minRent')!, 10) : undefined;
    const maxRent = c.req.query('maxRent') ? parseInt(c.req.query('maxRent')!, 10) : undefined;
    const propertyTypes = c.req.query('propertyTypes')?.split(',') as PropertyType[] | undefined;
    const parking = c.req.query('parking') === 'true';
    const inUnitWasher = c.req.query('inUnitWasher') === 'true';
    const ac = c.req.query('ac') === 'true';
    const stainless = c.req.query('stainless') === 'true';
    const filtered = allProperties.filter(p => {
      if (neighborhoods && neighborhoods.length > 0 && !neighborhoods.includes(p.neighborhood)) return false;
      if (minRent && p.rent < minRent) return false;
      if (maxRent && p.rent > maxRent) return false;
      if (propertyTypes && propertyTypes.length > 0 && !propertyTypes.includes(p.type)) return false;
      if (parking && !p.parking) return false;
      if (inUnitWasher && !p.inUnitWasher) return false;
      if (ac && !p.ac) return false;
      if (stainless && !p.stainless) return false;
      return true;
    });
    // Compute commute time for all filtered properties
    const propertiesWithCommute = filtered.map(p => ({
      ...p,
      commuteTime: calculateDriveTime(p),
    }));
    return ok(c, { items: propertiesWithCommute, next: null });
  });
  app.get('/api/properties/:id', async (c) => {
    const property = new PropertyEntity(c.env, c.req.param('id'));
    if (!await property.exists()) return notFound(c, 'property not found');
    const propertyState = await property.getState();
    // Also compute commute time for single property fetch
    const propertyWithCommute = {
      ...propertyState,
      commuteTime: calculateDriveTime(propertyState),
    };
    return ok(c, propertyWithCommute);
  });
  app.get('/api/users/:userId', async (c) => {
    await UserEntity.ensureSeed(c.env);
    const user = new UserEntity(c.env, c.req.param('userId'));
    if (!await user.exists()) return notFound(c, 'user not found');
    return ok(c, await user.getState());
  });
  app.post('/api/users/:userId/favorites', async (c) => {
    const userId = c.req.param('userId');
    const { propertyId, action } = (await c.req.json()) as { propertyId?: string; action?: 'add' | 'remove' };
    if (!isStr(propertyId) || !action) return bad(c, 'propertyId and action (add/remove) required');
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return notFound(c, 'user not found');
    const property = new PropertyEntity(c.env, propertyId);
    if (!await property.exists()) return notFound(c, 'property not found');
    if (action === 'add') {
      await user.addFavorite(propertyId);
    } else {
      await user.removeFavorite(propertyId);
    }
    return ok(c, await user.getState());
  });
  // --- Original Demo Routes ---
  app.get('/api/test', (c) => c.json({ success: true, data: { name: 'CF Workers Demo' }}));
  // USERS
  app.get('/api/users', async (c) => {
    await UserEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await UserEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/users', async (c) => {
    const { name } = (await c.req.json()) as { name?: string };
    if (!name?.trim()) return bad(c, 'name required');
    return ok(c, await UserEntity.create(c.env, { id: crypto.randomUUID(), name: name.trim(), favorites: [] }));
  });
  // CHATS
  app.get('/api/chats', async (c) => {
    await ChatBoardEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ChatBoardEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/chats', async (c) => {
    const { title } = (await c.req.json()) as { title?: string };
    if (!title?.trim()) return bad(c, 'title required');
    const created = await ChatBoardEntity.create(c.env, { id: crypto.randomUUID(), title: title.trim(), messages: [] });
    return ok(c, { id: created.id, title: created.title });
  });
  // MESSAGES
  app.get('/api/chats/:chatId/messages', async (c) => {
    const chat = new ChatBoardEntity(c.env, c.req.param('chatId'));
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.listMessages());
  });
  app.post('/api/chats/:chatId/messages', async (c) => {
    const chatId = c.req.param('chatId');
    const { userId, text } = (await c.req.json()) as { userId?: string; text?: string };
    if (!isStr(userId) || !text?.trim()) return bad(c, 'userId and text required');
    const chat = new ChatBoardEntity(c.env, chatId);
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.sendMessage(userId, text.trim()));
  });
  // DELETE: Users
  app.delete('/api/users/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await UserEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/users/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await UserEntity.deleteMany(c.env, list), ids: list });
  });
  // DELETE: Chats
  app.delete('/api/chats/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await ChatBoardEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/chats/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await ChatBoardEntity.deleteMany(c.env, list), ids: list });
  });
}