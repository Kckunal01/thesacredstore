export const BLOG_POSTS = [
  {
    id: 1,
    slug: 'which-crystal-for-anxiety-honest-guide',
    tag: 'Deep Dive',
    title: 'Which Crystal for Anxiety — The Honest Guide',
    excerpt:
      'We break down the minerals that actually ground your nervous system, free of pseudo-science.',
    date: 'June 08, 2026',
    publishedAt: '2026-06-08',
    readTime: '6 Min Read',
    author: 'The Sacred Store Editorial',
    coverImage: '/assets/images/Blogs/which-crystal-anxiety-honest-guide.webp',
    coverImage2x: '/assets/images/Blogs/which-crystal-anxiety-honest-guide@2x.webp',
    fallbackImage: '/assets/images/Blogs/which-crystal-anxiety-honest-guide.png',
    content: [
      'In a world filled with high-frequency notifications, sensory overload, and constant cognitive demands, anxiety has transitioned from an occasional reaction to a chronic state. While mainstream advice urges us to meditate or disconnect, sometimes physical anchors are needed to bring us back to reality. This is where high-density energy tools come in.',
      'From an energetic standpoint, anxiety is a state of upward scattering. Your energy leaves the root center and pools in the head, causing circular thinking, shallow breathing, and a feeling of being unmoored. To counteract this, you need minerals that carry deep physical gravity.',
      'Black Tourmaline and Obsidian are excellent starting points. Because of their rich iron and magnesium inclusion structure, they absorb ambient electric stress. Holding a heavy specimen of raw Black Tourmaline during high-stress moments physically prompts your attention downwards.',
      'We recommend a daily five‑minute grounding check: Sit with both feet flat on the floor. Hold your raw stone in your left hand (the receptive hand). Close your eyes and breathe deeply, matching the inhale and exhale duration. Visualize the excess mental static draining through your feet, anchored by the weight of the stone in your palm.',
    ],
  },
  {
    id: 3,
    slug: '7-day-root-reset-grounding-guide',
    tag: 'Practices',
    title: 'The 7-Day Root Reset: A Practical Grounding Guide',
    excerpt:
      'A simple, actionable guide to building stability from the ground up using Red Jasper.',
    date: 'May 12, 2026',
    publishedAt: '2026-05-12',
    readTime: '5 Min Read',
    author: 'The Sacred Store Editorial',
    coverImage: '/assets/images/Blogs/root-reset-practical-guide.webp',
    coverImage2x: '/assets/images/Blogs/root-reset-practical-guide@2x.webp',
    fallbackImage: '/assets/images/Blogs/root-reset-practical-guide.png',
    content: [
      "The root center, located at the base of the spine, is the foundation of your energetic system. When this center is weak, you feel insecure, fearful, and easily overwhelmed by life's changes. The 7‑day Root Reset is designed to rebuild this foundation using Red Jasper.",
      'Red Jasper is a stone of endurance, physical vitality, and deep earth connection. Its energy is slow, steady, and grounding, making it the perfect partner for this practice.',
      'Each day of the reset, spend 10 minutes in the morning sitting quietly with your Red Jasper. Place it near the base of your spine or hold it in your lap. Focus your attention on the point of contact between your body and the chair or floor, and feel the steady energy of the stone anchoring you.',
      'By the end of the 7 days, you will notice a greater sense of stability, a reduced reactivity to stressors, and a deeper connection to your physical body.',
    ],
  },
  {
    id: 4,
    slug: 'creating-your-sacred-space',
    tag: 'Lifestyle',
    title: 'Creating Your Sacred Space',
    excerpt:
      'How to arrange your crystals for maximum energetic flow and aesthetic balance in any room.',
    date: 'May 02, 2026',
    publishedAt: '2026-05-02',
    readTime: '4 Min Read',
    author: 'The Sacred Store Editorial',
    coverImage: '/assets/images/Blogs/creating-sacred-space.webp',
    coverImage2x: '/assets/images/Blogs/creating-sacred-space@2x.webp',
    fallbackImage: '/assets/images/Blogs/creating-sacred-space.png',
    content: [
      'Your environment dictates your state of mind. When a room is cluttered, noisy, or unorganized, your thoughts naturally mirror that chaos. Creating a dedicated sacred space—a corner, a shelf, or a small table—acts as an environmental anchor that cues your mind to rest.',
      'To begin, choose a space in your home that is relatively quiet. Cleanse the area physically first. Wipe down the surfaces, remove clutter, and let fresh air circulate.',
      'Next, arrange your tools. We recommend a simple three‑point grid: placing a grounding stone (like Black Tourmaline) near the entrance of the space, an amplifying stone (like Clear Quartz) in the center, and a soft healing stone (like Rose Quartz or Amethyst) at the back. This creates an energetic gradient that filters stress and anchors your intentions.',
      'Finally, introduce a sensory ritual. Light a stick of natural sandalwood incense or a beeswax candle, take three slow breaths, and sit in silence. Repeat this daily to program your subconscious to find immediate calm whenever you enter this space.',
    ],
  },
];

export function getBlogBySlugOrId(slugOrId) {
  if (!slugOrId) return null;
  return (
    BLOG_POSTS.find(
      (p) => p.slug === slugOrId || String(p.id) === String(slugOrId)
    ) || null
  );
}
