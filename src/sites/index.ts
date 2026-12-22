// The six sites, in the order they stand in the room.
import type { Art, Site } from './types';
import * as kiln from './kiln';
import * as tideline from './tideline';
import * as signal from './signal';
import * as atrium from './atrium';
import * as orchard from './orchard';
import * as brass from './brass';

const ALL = [kiln, tideline, signal, atrium, orchard, brass];
export const ARTS: Art[] = ALL.map((s) => s.art);
export const SITES: Site[] = ALL.map((s) => s.site);

const wide = import.meta.glob<string>('./stills/*-w.webp', { eager: true, query: '?url', import: 'default' });
const tall = import.meta.glob<string>('./stills/*-t.webp', { eager: true, query: '?url', import: 'default' });
/** A held picture of each site, rendered from its own shader. It hangs in the frames that are not live, and stands in for the art where there is no WebGL. */
const more = import.meta.glob<string>('./stills/*-[wt][0-9].webp', { eager: true, query: '?url', import: 'default' });
/** Without WebGL a site that moves its art with the page needs the rest of it too: later shelves, or the whole length of the horn. */
export const moreStills = (key: string, portrait: boolean): string[] => [1, 2, 3, 4].map((n) => more[`./stills/${key}-${portrait ? 't' : 'w'}${n}.webp`]).filter(Boolean);
export const stillUrl = (key: string, portrait: boolean): string | undefined => (portrait ? tall : wide)[`./stills/${key}-${portrait ? 't' : 'w'}.webp`];
