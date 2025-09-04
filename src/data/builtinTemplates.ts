import { Template, TemplateCategory } from '../types'

// 内置分类
export const BUILTIN_CATEGORIES: TemplateCategory[] = [
  { 
    id: 'portrait', 
    name: '人物肖像', 
    createdAt: Date.now() 
  },
  { 
    id: 'landscape', 
    name: '风景自然', 
    createdAt: Date.now() 
  },
  { 
    id: 'fantasy', 
    name: '奇幻科幻', 
    createdAt: Date.now() 
  },
  { 
    id: 'art_style', 
    name: '艺术风格', 
    createdAt: Date.now() 
  },
  { 
    id: 'anime', 
    name: '二次元', 
    createdAt: Date.now() 
  },
  { 
    id: 'realistic', 
    name: '写实摄影', 
    createdAt: Date.now() 
  },
  { 
    id: 'architecture', 
    name: '建筑设计', 
    createdAt: Date.now() 
  },
  { 
    id: 'animals', 
    name: '动物生态', 
    createdAt: Date.now() 
  },
  { 
    id: 'food', 
    name: '美食烹饪', 
    createdAt: Date.now() 
  },
  { 
    id: 'technology', 
    name: '科技未来', 
    createdAt: Date.now() 
  },
  { 
    id: 'fashion', 
    name: '时尚潮流', 
    createdAt: Date.now() 
  },
  { 
    id: 'concept', 
    name: '概念创意', 
    createdAt: Date.now() 
  }
]

// 内置模板
export const BUILTIN_TEMPLATES: Template[] = [
  // 人物肖像类
  {
    id: 'builtin_portrait_001',
    name: '专业肖像',
    content: 'professional portrait photo, beautiful person, studio lighting, high quality, photorealistic, detailed face, 85mm lens, shallow depth of field',
    category: 'portrait',
    description: '专业级肖像摄影，适合商业和个人使用',
    tags: ['人像', '专业', '摄影', '商业'],
    isPublic: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_portrait_002',
    name: '古典美人',
    content: 'classical beauty portrait, elegant woman, renaissance style, oil painting, soft lighting, detailed eyes, flowing hair, vintage dress',
    category: 'portrait',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_portrait_003',
    name: '武侠少侠',
    content: 'young martial artist, traditional Chinese clothing, sword, ancient temple background, cinematic lighting, heroic pose, detailed fabric',
    category: 'portrait',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_portrait_004',
    name: '商务精英',
    content: 'corporate executive portrait, confident business person, modern office background, professional lighting, sharp suit, leadership presence',
    category: 'portrait',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_portrait_005',
    name: '复古风格',
    content: 'vintage portrait photography, 1940s style, film grain, soft lighting, timeless elegance, classic Hollywood glamour',
    category: 'portrait',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_portrait_006',
    name: '概念角色',
    content: 'concept character design, fantasy warrior, detailed armor, dramatic lighting, epic pose, digital painting, character illustration',
    category: 'portrait',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 风景自然类
  {
    id: 'builtin_landscape_001',
    name: '梦幻森林',
    content: 'enchanted forest, magical lighting, sunbeams through trees, misty atmosphere, colorful flowers, fairy tale setting, ultra detailed',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_landscape_002',
    name: '壮丽山川',
    content: 'majestic mountain landscape, snow-capped peaks, crystal clear lake, dramatic clouds, golden hour, reflection in water, 8k resolution',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_landscape_003',
    name: '樱花季节',
    content: 'cherry blossom season, pink sakura petals falling, traditional Japanese garden, wooden bridge, peaceful atmosphere, spring morning',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_landscape_004',
    name: '热带天堂',
    content: 'tropical paradise beach, crystal clear turquoise water, palm trees, white sand, sunny day, paradise island, vacation vibe',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_landscape_005',
    name: '北极光',
    content: 'aurora borealis, northern lights dancing in night sky, snowy landscape, ethereal green and purple lights, stars, magical phenomenon',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_landscape_006',
    name: '沙漠日落',
    content: 'desert sunset, golden sand dunes, dramatic shadows, warm orange and red colors, silhouetted cacti, peaceful solitude',
    category: 'landscape',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 奇幻科幻类
  {
    id: 'builtin_fantasy_001',
    name: '未来都市',
    content: 'futuristic cyberpunk cityscape, neon lights, flying cars, holographic advertisements, rain-soaked streets, dramatic lighting, 8k, ultra detailed',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fantasy_002',
    name: '魔法城堡',
    content: 'magical floating castle, fantasy architecture, glowing crystals, mystical atmosphere, dramatic sky, ethereal lighting, high fantasy',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fantasy_003',
    name: '星际战舰',
    content: 'massive space battleship, detailed hull design, engine glow, star field background, epic scale, cinematic composition, sci-fi concept art',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fantasy_004',
    name: '外星世界',
    content: 'alien planet landscape, exotic flora and fauna, two moons, purple sky, bizarre rock formations, otherworldly atmosphere',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fantasy_005',
    name: '蒸汽朋克',
    content: 'steampunk city, brass machinery, steam engines, Victorian era architecture, flying airships, gears and cogs, industrial revolution',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fantasy_006',
    name: '神话龙',
    content: 'mythical dragon, massive scales, breathing fire, ancient creature, fantasy art, detailed wings, epic fantasy illustration',
    category: 'fantasy',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 艺术风格类 - 大幅扩展
  {
    id: 'builtin_art_001',
    name: '印象派花园',
    content: 'impressionist style garden painting, soft brushstrokes, vibrant colors, blooming flowers, dappled sunlight, monet style, artistic interpretation',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_002',
    name: '水墨山水',
    content: 'traditional Chinese ink painting, mountains and rivers, minimal composition, flowing brushwork, black ink on white paper, zen aesthetic',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_003',
    name: '抽象表现',
    content: 'abstract expressionist artwork, bold colors, dynamic brushstrokes, emotional intensity, non-representational, Jackson Pollock style, large canvas',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_004',
    name: '宫崎骏风格',
    content: 'Studio Ghibli anime style, hand-drawn animation, soft colors, detailed backgrounds, whimsical characters, magical atmosphere, Miyazaki inspired',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_005',
    name: '赛博朋克街景',
    content: 'A rainy street in a future city, full of neon signs, cyberpunk style, dark atmosphere, reflective wet pavement, holographic displays, futuristic architecture',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_006',
    name: '低面体风格',
    content: 'A minimalist 3D island floating in space, low-poly design with pastel colors, geometric shapes, clean polygonal surfaces, simple shading',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_007',
    name: '蒸汽波美学',
    content: 'Vaporwave style, neon pinks and purples, chrome textures, digital sunset gradients, 1980s retrofuturistic aesthetic, palm trees silhouettes, grid patterns',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_008',
    name: '8位像素艺术',
    content: '8-bit pixel art style game scene, retro gaming aesthetic, pixelated graphics, limited color palette, nostalgic video game atmosphere',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_009',
    name: '水彩手绘',
    content: 'Hand-painted watercolor style, soft brush strokes, translucent colors, paper texture, organic flowing shapes, artistic bleeding effects',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_010',
    name: '欧洲油画',
    content: 'A peaceful European village at sunset, oil painting style, thick paint texture, rich colors, classical composition, traditional brushwork',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_011',
    name: '漫画书风格',
    content: 'Comic book style with bold outlines, vibrant colors, dramatic lighting, speech bubbles, action lines, superhero aesthetic, pop art influence',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_012',
    name: '立体主义',
    content: 'Cubist artwork, geometric shapes, multiple perspectives, fragmented forms, analytical cubism style, angular composition, abstract representation',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_013',
    name: '超现实主义',
    content: 'Surrealist dreamscape, melting clocks, floating islands, impossible architecture, Dali style, subconscious imagery, metaphysical reality',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_014',
    name: '装饰艺术',
    content: 'Art Deco style, geometric patterns, gold accents, luxury design, roaring twenties aesthetic, symmetrical composition, elegant lines',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_015',
    name: '巴洛克风格',
    content: 'Baroque painting style, dramatic lighting, rich colors, ornate details, emotional intensity, religious themes, chiaroscuro technique',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_016',
    name: '极简主义',
    content: 'Minimalist design, clean lines, simple shapes, monochromatic color scheme, negative space, modern aesthetic, functional beauty',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_017',
    name: '民间艺术',
    content: 'Folk art style, naive painting, bright colors, simple forms, traditional patterns, handmade aesthetic, cultural heritage',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_018',
    name: '哥特风格',
    content: 'Gothic art style, dark atmosphere, ornate details, religious imagery, dramatic lighting, medieval aesthetic, architectural elements',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_019',
    name: '波普艺术',
    content: 'Pop art style, bold colors, commercial imagery, comic book aesthetics, Andy Warhol influence, mass culture themes, vibrant repetition',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_art_020',
    name: '陶艺风格',
    content: 'Pottery and ceramics art, handmade clay vessels, traditional craftsmanship, earthy tones, textured surfaces, functional art objects',
    category: 'art_style',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 二次元类
  {
    id: 'builtin_anime_001',
    name: '可爱少女',
    content: 'cute anime girl, big sparkling eyes, colorful hair, school uniform, cheerful expression, detailed character design, high quality illustration',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_anime_002',
    name: '机甲战士',
    content: 'mecha pilot, detailed robot armor, futuristic cockpit, dynamic action pose, anime style, glowing effects, detailed mechanical design',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_anime_003',
    name: '魔法少女',
    content: 'magical girl transformation, sparkling effects, colorful costume, magical wand, determined expression, anime art style, detailed illustration',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_anime_004',
    name: '动漫风格转换',
    content: 'Turn it into anime style, Japanese animation aesthetic, clean lines, vibrant colors, expressive eyes, detailed character design, high quality illustration',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_anime_005',
    name: '日式校园',
    content: 'Japanese high school scene, cherry blossoms, school building, students in uniform, nostalgic atmosphere, anime background art',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_anime_006',
    name: '奇幻冒险',
    content: 'Anime fantasy adventure, young hero with sword, magical creature, enchanted forest, epic quest, vibrant colors, detailed illustration',
    category: 'anime',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 写实摄影类
  {
    id: 'builtin_realistic_001',
    name: '街头纪实',
    content: 'street photography, candid moment, urban environment, natural lighting, documentary style, human emotion, authentic atmosphere, 35mm film grain',
    category: 'realistic',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_realistic_002',
    name: '产品摄影',
    content: 'professional product photography, clean white background, perfect lighting, sharp details, commercial quality, studio setup, high resolution',
    category: 'realistic',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_realistic_003',
    name: '自然野生',
    content: 'wildlife photography, majestic animal in natural habitat, perfect timing, shallow depth of field, golden hour lighting, National Geographic style',
    category: 'realistic',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_realistic_004',
    name: '建筑摄影',
    content: 'architectural photography, modern building, clean lines, dramatic perspective, blue hour lighting, urban landscape, geometric composition',
    category: 'realistic',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_realistic_005',
    name: '微距摄影',
    content: 'macro photography, extreme close-up, detailed textures, shallow depth of field, water droplets, insect eyes, natural patterns',
    category: 'realistic',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 建筑设计类
  {
    id: 'builtin_architecture_001',
    name: '现代别墅',
    content: 'modern luxury villa, minimalist design, floor-to-ceiling windows, clean lines, open floor plan, swimming pool, architectural beauty',
    category: 'architecture',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_architecture_002',
    name: '古典教堂',
    content: 'Gothic cathedral architecture, flying buttresses, stained glass windows, vaulted ceilings, religious building, medieval design',
    category: 'architecture',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_architecture_003',
    name: '未来城市',
    content: 'futuristic city architecture, sustainable design, green roofs, vertical gardens, smart buildings, eco-friendly urban planning',
    category: 'architecture',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_architecture_004',
    name: '日式庭院',
    content: 'traditional Japanese garden architecture, zen garden design, stone lanterns, bamboo elements, water features, peaceful harmony',
    category: 'architecture',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_architecture_005',
    name: '工业风格',
    content: 'industrial architecture, exposed brick, metal beams, large windows, loft style, warehouse conversion, urban chic design',
    category: 'architecture',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 动物生态类
  {
    id: 'builtin_animals_001',
    name: '野生动物',
    content: 'wildlife photography, African savanna, lion pride, natural habitat, golden hour lighting, National Geographic style, authentic moment',
    category: 'animals',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_animals_002',
    name: '海洋生物',
    content: 'underwater ocean scene, colorful coral reef, tropical fish swimming, marine life, clear blue water, natural beauty',
    category: 'animals',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_animals_003',
    name: '可爱宠物',
    content: 'cute pet photography, playful kitten or puppy, domestic animal, heartwarming moment, pet portrait, emotional connection',
    category: 'animals',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_animals_004',
    name: '鸟类天堂',
    content: 'exotic birds in tropical rainforest, colorful feathers, macaws and parrots, lush green vegetation, natural habitat, biodiversity',
    category: 'animals',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_animals_005',
    name: '昆虫世界',
    content: 'macro insect photography, detailed butterfly wings, compound eyes, delicate structures, vibrant colors, natural patterns',
    category: 'animals',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 美食烹饪类
  {
    id: 'builtin_food_001',
    name: '精致甜点',
    content: 'gourmet dessert photography, elegant pastry, artistic plating, delicious details, food styling, culinary art, high-end presentation',
    category: 'food',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_food_002',
    name: '传统料理',
    content: 'traditional cuisine, authentic cultural dish, homemade food recipe, culinary heritage, comfort food, family meal atmosphere',
    category: 'food',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_food_003',
    name: '新鲜水果',
    content: 'fresh fruit arrangement, vibrant colors, healthy food, natural lighting, organic produce, appetizing display, nutritional beauty',
    category: 'food',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_food_004',
    name: '咖啡艺术',
    content: 'coffee art, latte design, barista skills, foam patterns, coffee beans, cafe atmosphere, artisanal coffee making process',
    category: 'food',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_food_005',
    name: '烘焙美食',
    content: 'artisanal bread baking, fresh from oven, crusty bread, flour dusted, warm lighting, bakery atmosphere, traditional craftsmanship',
    category: 'food',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 科技未来类
  {
    id: 'builtin_technology_001',
    name: 'AI机器人',
    content: 'advanced AI robot, humanoid android, futuristic technology, blue LED lights, mechanical details, artificial intelligence design',
    category: 'technology',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_technology_002',
    name: '虚拟现实',
    content: 'virtual reality headset, futuristic interface, holographic display, digital world immersion, cyber technology, gaming setup',
    category: 'technology',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_technology_003',
    name: '太空探索',
    content: 'space exploration, Mars rover, astronaut on alien planet, advanced technology, cosmic discovery, space mission control',
    category: 'technology',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_technology_004',
    name: '量子计算',
    content: 'quantum computer visualization, complex circuitry, glowing elements, futuristic technology, scientific innovation, digital art',
    category: 'technology',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_technology_005',
    name: '生物科技',
    content: 'biotechnology laboratory, DNA helix, genetic engineering, medical research, scientific equipment, futuristic medical facility',
    category: 'technology',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 时尚潮流类
  {
    id: 'builtin_fashion_001',
    name: '高级定制',
    content: 'haute couture fashion, designer clothing, runway model, luxury fashion, elegant dress, high-end fashion photography',
    category: 'fashion',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fashion_002',
    name: '街头时尚',
    content: 'street style fashion, urban clothing, casual wear, trendy outfit, city background, contemporary fashion photography',
    category: 'fashion',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fashion_003',
    name: '传统服饰',
    content: 'traditional cultural clothing, ethnic costume, heritage fashion, ceremonial dress, cultural identity, textile art',
    category: 'fashion',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fashion_004',
    name: '配饰设计',
    content: 'luxury accessories design, jewelry collection, handbags and shoes, fashion accessories, elegant details, premium materials',
    category: 'fashion',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_fashion_005',
    name: '运动时尚',
    content: 'athletic fashion, sportswear design, fitness clothing, active lifestyle, dynamic pose, modern sport aesthetic',
    category: 'fashion',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },

  // 概念创意类
  {
    id: 'builtin_concept_001',
    name: '时间概念',
    content: 'concept of time, clock elements, flowing sand, hourglass, temporal metaphor, philosophical visualization, abstract time representation',
    category: 'concept',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_concept_002',
    name: '情感表达',
    content: 'emotional expression, abstract feelings, mood visualization, psychological states, color therapy, emotional landscape',
    category: 'concept',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_concept_003',
    name: '环境意识',
    content: 'environmental awareness concept, climate change visualization, sustainability, Earth protection, green energy future, ecological balance',
    category: 'concept',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_concept_004',
    name: '数字人生',
    content: 'digital life concept, virtual existence, online identity, social media representation, digital age metaphor, connectivity visualization',
    category: 'concept',
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'builtin_concept_005',
    name: '梦想与现实',
    content: 'dreams vs reality concept, surreal landscape, impossible physics, dreamlike atmosphere, subconscious mind visualization, metaphorical art',
    category: 'concept',
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
]

// 检查是否为内置模板
export function isBuiltinTemplate(templateId: string): boolean {
  return !!(templateId && templateId.startsWith('builtin_'))
}

// 检查是否为内置分类
export function isBuiltinCategory(categoryId: string): boolean {
  return BUILTIN_CATEGORIES.some(cat => cat.id === categoryId)
}

// 获取随机模板
export function getRandomBuiltinTemplate(): Template {
  const randomIndex = Math.floor(Math.random() * BUILTIN_TEMPLATES.length)
  return BUILTIN_TEMPLATES[randomIndex]
}

// 根据分类获取模板
export function getTemplatesByCategory(categoryId: string): Template[] {
  if (categoryId === 'all') {
    return BUILTIN_TEMPLATES
  }
  return BUILTIN_TEMPLATES.filter(t => t.category === categoryId)
}

// 搜索模板
export function searchBuiltinTemplates(keyword: string): Template[] {
  const lowerKeyword = keyword.toLowerCase()
  return BUILTIN_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(lowerKeyword) ||
    template.content.toLowerCase().includes(lowerKeyword)
  )
}