export interface Source {
  id: string;
  name: string;
  text: string;
  sample?: boolean;
}
export interface Code {
  id: string;
  name: string;
  color: string;
  description: string;
  parent?: string;
}
export interface Passage {
  id: string;
  doc: string;
  code: string;
  start: number;
  end: number;
}
export interface Project {
  id: string;
  name: string;
  sample?: boolean;
  docs: Source[];
  codes: Code[];
  passages: Passage[];
  current?: string;
}
export interface Workspace {
  projects: Project[];
  active?: string;
  revision: number;
}
export const id = () => crypto.randomUUID();
export const colors = [
  '#088765',
  '#dd840c',
  '#7861d2',
  '#d35162',
  '#3276cf',
  '#b455a5',
  '#42878f',
  '#8b6748',
];

export function emptyProject(name: string): Project {
  return { id: id(), name, docs: [], codes: [], passages: [] };
}

export function sample(): Project {
  const project = emptyProject('Cycling in the city');
  project.sample = true;
  project.docs = [
    {
      sample: true,
      id: id(),
      name: '01 · The morning commute',
      text: `What made you start cycling to work?

The train was always packed. One morning I borrowed my flatmate’s bike and rode along the river. It took me ten minutes longer, but I arrived at work feeling awake. Now I do that trip four days a week.

How do you choose your route?

There’s a shortcut under the railway bridge, but the bike lane disappears just before the roundabout. I’d rather take the long way home than merge with two lanes of traffic. On the river path I can hear the birds over the sound of my wheels.

What happens when you get there?

Our office has a locked bike room downstairs. That made a bigger difference than I expected. I used to spend the first hour of every shift wondering if my bike would still be outside.

Would you change anything?

I’d connect the two sections of path by the station. Even a short stretch of protected lane would make it easier for my daughter to come with me on school mornings.`,
    },
    {
      sample: true,
      id: id(),
      name: '02 · After dark',
      text: `When do you usually travel?

I finish work at the restaurant around midnight. The buses only come once an hour by then, so a bike gives me control of my evening.

Do you take the same route in both directions?

Never. In daylight I cut through the park. On the way home the park lights are off, so I follow the tram line instead. There are always people around the tram stops.

What would make the journey easier?

A dry place to park at work. I keep a plastic bag in my pocket for the saddle, but the chain still rusts every winter.`,
    },
    {
      sample: true,
      id: id(),
      name: '03 · The school run',
      text: `Tell me about a typical morning.

We leave at eight with the little one in the front seat. My son rides beside me on the quiet streets. He likes pointing out which shops have opened.

Is there a difficult part of the journey?

We get off and walk at the big crossing. The light changes before we can both get across. Other parents wait with us, so it has turned into a little neighbourhood meeting.

What keeps you riding?

We talk more on the bike than we ever did in the car. By the time we reach the school gate, we have already planned what to do after school.`,
    },
  ];
  project.current = project.docs[0].id;
  project.codes = [
    ['Motivation', 'Reasons to ride or keep riding.'],
    ['Infrastructure', 'Street design and end-of-trip facilities.'],
    ['Safety', 'How riders describe risk.'],
    ['Barriers', 'What makes a journey difficult.'],
    ['Route choice', 'Reasons to prefer one route over another.'],
  ].map(([name, description], i) => ({ id: id(), name, description, color: colors[i] }));
  const examples: [number, number, string][] = [
    [0, 0, 'I arrived at work feeling awake'],
    [0, 1, 'the bike lane disappears just before the roundabout'],
    [0, 2, 'I’d rather take the long way home than merge with two lanes of traffic.'],
    [0, 1, 'a locked bike room downstairs'],
    [0, 3, 'wondering if my bike would still be outside'],
    [1, 0, 'a bike gives me control of my evening'],
    [1, 4, 'I follow the tram line instead'],
    [1, 2, 'the park lights are off'],
    [1, 1, 'A dry place to park at work.'],
    [2, 4, 'the quiet streets'],
    [2, 3, 'The light changes before we can both get across.'],
    [2, 0, 'We talk more on the bike than we ever did in the car.'],
  ];
  for (const [doc, code, quote] of examples) {
    const source = project.docs[doc];
    const start = source.text.indexOf(quote);
    if (start < 0) throw new Error('Sample passage missing');
    addPassage(project, source.id, project.codes[code].id, start, start + quote.length);
  }
  return project;
}

export function initial(): Workspace {
  const first = sample();
  return { projects: [first], active: first.id, revision: 0 };
}

export function addPassage(project: Project, doc: string, code: string, start: number, end: number) {
  const source = project.docs.find((d) => d.id === doc);
  if (
    !source ||
    !project.codes.some((c) => c.id === code) ||
    start < 0 ||
    end > source.text.length ||
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    !source.text.slice(start, end).trim()
  )
    return false;
  if (project.passages.some((p) => p.doc === doc && p.code === code && p.start === start && p.end === end))
    return false;
  project.passages.push({ id: id(), doc, code, start, end });
  return true;
}

export function removeCode(project: Project, key: string) {
  const removed = new Set([key, ...project.codes.filter((c) => c.parent === key).map((c) => c.id)]);
  project.codes = project.codes.filter((c) => !removed.has(c.id));
  project.passages = project.passages.filter((p) => !removed.has(p.code));
}

export function removeSource(project: Project, key: string) {
  project.docs = project.docs.filter((d) => d.id !== key);
  project.passages = project.passages.filter((p) => p.doc !== key);
  if (project.current === key) project.current = project.docs[0]?.id;
}

// Rebuild the project with fresh identifiers. Importing the same backup twice is safe.
export function fromBackup(raw: unknown): Project {
  const invalid = () => {
    throw new Error('Choose a valid Minqda project backup.');
  };
  const name = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : invalid());
  const input = raw as Project;
  if (!input || !Array.isArray(input.docs) || !Array.isArray(input.codes) || !Array.isArray(input.passages))
    return invalid();
  const project = emptyProject(name(input.name));
  const ids = new Map<string, string>();
  function fresh(key: string) {
    if (ids.has(key) || typeof key !== 'string') return invalid();
    const uid = id();
    ids.set(key, uid);
    return uid;
  }
  project.docs = input.docs.map((d) => ({
    id: fresh(d.id),
    name: name(d.name),
    text: typeof d.text === 'string' && d.text.trim() ? d.text : invalid(),
  }));
  project.current =
    project.docs.find((d) => d.id === ids.get(input.current ?? ''))?.id ?? project.docs[0]?.id;
  project.codes = input.codes.map((c) => ({
    id: fresh(c.id),
    name: name(c.name),
    color: typeof c.color === 'string' && /^#[a-f0-9]{6}$/i.test(c.color) ? c.color : invalid(),
    description: typeof c.description === 'string' ? c.description : '',
  }));
  input.codes.forEach((c, i) => {
    if (!c.parent) return;
    if (!input.codes.some((parent) => !parent.parent && parent.id === c.parent)) invalid();
    project.codes[i].parent = ids.get(c.parent);
  });
  for (const p of input.passages) {
    if (!addPassage(project, ids.get(p.doc)!, ids.get(p.code)!, p.start, p.end)) invalid();
  }
  return project;
}
