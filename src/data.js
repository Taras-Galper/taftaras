// All site content lives here. Edit this file to add or change projects.
// art: which generated visual to draw when there is no image yet
//      ('hex' | 'browser' | 'nodes' | 'redacted' | 'toolpath' | 'poster')
// image: optional path under /public, e.g. '/media/colotycoon.jpg' (overrides art)

export const files = [
  {
    id: '01',
    cover: 'Designer',
    accent: '#B3141B',
    intro: 'Brands, posters and visuals with sharp contrast and a clear idea.',
    missions: [
      {
        name: 'Classified',
        tagline: 'Graphic design project',
        text: 'Brief incoming. This dossier is waiting for its first design project: a brand, a poster series or a campaign.',
        meta: [['Role', 'Designer'], ['Tools', 'TBC'], ['Year', 'TBC']],
        art: 'poster',
        placeholder: true,
      },
      {
        name: 'Classified',
        tagline: 'Graphic design project',
        text: 'Brief incoming. A second design mission will be declassified here soon.',
        meta: [['Role', 'Designer'], ['Tools', 'TBC'], ['Year', 'TBC']],
        art: 'redacted',
        placeholder: true,
      },
    ],
  },
  {
    id: '02',
    cover: 'Coder',
    accent: '#4F8A5C',
    intro: 'Games, web apps and AI pipelines, vibe-coded with Claude Code.',
    missions: [
      {
        name: 'ColoTycoon',
        tagline: 'Hex-map colony trading game',
        text: 'A colony and trading tycoon built in Unreal Engine. Found colonies, move units and run trade routes across a hex world, with a full HUD and minimap.',
        meta: [['Role', 'Solo developer'], ['Engine', 'Unreal Engine'], ['Built with', 'Claude Code']],
        art: 'hex',
      },
      {
        name: 'Who Is To Blame',
        tagline: 'Next.js web app',
        text: 'A web app built with Next.js. Short description to come from Taras.',
        meta: [['Role', 'Developer'], ['Stack', 'Next.js'], ['Live', 'whoistoblame.com']],
        link: 'https://whoistoblame.com',
        art: 'browser',
      },
      {
        name: 'Image to Video',
        tagline: 'ComfyUI AI video workflows',
        text: 'Node-based ComfyUI workflows that turn still images into short cinematic video clips for generative AI production.',
        meta: [['Role', 'Workflow designer'], ['Tool', 'ComfyUI'], ['Output', 'AI video']],
        art: 'nodes',
      },
      {
        name: 'Ice Ice Baby',
        tagline: '3D memory game',
        text: 'A tiny ice cream shop with a memory test. Look hard at the order, then pour the same one before time runs out.',
        meta: [['Role', 'Solo developer'], ['Engine', 'Three.js'], ['Built with', 'Claude Code']],
        link: 'https://taftaras.com/ice-ice-baby/',
        image: '/media/ice-ice-baby.jpg',
      },
    ],
  },
  {
    id: '03',
    cover: 'Machinist',
    accent: '#F26A1B',
    intro: 'Manufacturing plans and CNC programs that turn drawings into parts.',
    missions: [
      {
        name: 'Classified',
        tagline: 'CNC programming project',
        text: 'Brief incoming. Parts, toolpaths and machines from the shop floor will be declassified here.',
        meta: [['Role', 'CNC programmer'], ['Machine', 'TBC'], ['Year', 'TBC']],
        art: 'toolpath',
        placeholder: true,
      },
      {
        name: 'Classified',
        tagline: 'Manufacturing planning project',
        text: 'Brief incoming. A production plan that took a part from drawing to delivery.',
        meta: [['Role', 'Manufacturing planner'], ['Scope', 'TBC'], ['Year', 'TBC']],
        art: 'redacted',
        placeholder: true,
      },
    ],
  },
]
