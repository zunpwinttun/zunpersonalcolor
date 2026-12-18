const MODEL_URL = "https://teachablemachine.withgoogle.com/models/laJZFF44B/";

let tmModel = null;
let modelLoadPromise = null;
let isPredicting = false;
let webcamStream = null;
let webcamVideo = null;
let webcamTimerId = null;

const STAMP_OPTIONS = [
  { icon: "*", label: "Spark" },
  { icon: "♥", label: "Heart" },
  { icon: "★", label: "Star" },
  { icon: "✿", label: "Blossom" },
  { icon: "❖", label: "Gem" },
  { icon: "☾", label: "Moon" },
  { icon: "☀", label: "Sun" },
  { icon: "♪", label: "Note" },
  { icon: "♡", label: "Love" },
  { icon: "✦", label: "Shine" },
  { icon: "∞", label: "Aura" },
  { icon: "☘", label: "Clover" }
];

const WHEEL_PRESETS = {
  clearWinter: {
    label: "Clear Winter · 클리어 윈터",
    tone: "Cool",
    colors: ["#2E7BE6", "#6B4CE6", "#E0248A", "#FF1A53", "#F5F7FA", "#18C9B8"]
  },
  coolWinter: {
    label: "Cool Winter · 쿨 윈터",
    tone: "Cool",
    colors: ["#1B4D9E", "#5E35B1", "#C2185B", "#D81B60", "#ECEFF1", "#00897B"]
  },
  deepWinter: {
    label: "Deep Winter · 딥 윈터",
    tone: "Cool",
    colors: ["#14213D", "#4A148C", "#880E4F", "#B71C1C", "#263238", "#004D40"]
  },
  softSummer: {
    label: "Soft Summer · 소프트 썸머",
    tone: "Cool",
    colors: ["#8E9AAF", "#A589B5", "#C4829A", "#D9A7B8", "#B8C4C2", "#7E8FA6"]
  },
  coolSummer: {
    label: "Cool Summer · 쿨 썸머",
    tone: "Cool",
    colors: ["#5C85C7", "#8D6EC7", "#D9669E", "#F29BC4", "#C5D6EB", "#5FA8B5"]
  },
  lightSummer: {
    label: "Light Summer · 라이트 썸머",
    tone: "Cool",
    colors: ["#9EC5E8", "#C5B4E3", "#F4B8D4", "#FAD2E1", "#D8E8F5", "#A8DADC"]
  },
  clearSpring: {
    label: "Clear Spring · 클리어 스프링",
    tone: "Warm",
    colors: ["#FF5E3A", "#FF9E1B", "#FFE61B", "#2EC4B6", "#3A86FF", "#FF4D8D"]
  },
  warmSpring: {
    label: "Warm Spring · 웜 스프링",
    tone: "Warm",
    colors: ["#FF7847", "#FFA62B", "#FFD166", "#70C1B3", "#4EA8DE", "#F78C6B"]
  },
  lightSpring: {
    label: "Light Spring · 라이트 스프링",
    tone: "Warm",
    colors: ["#FFA69E", "#FFD6A5", "#FDFFB6", "#CAFFBF", "#9BF6FF", "#FFC6FF"]
  },
  softAutumn: {
    label: "Soft Autumn · 소프트 어텀",
    tone: "Warm",
    colors: ["#B58369", "#C9A679", "#A39E78", "#7A8B79", "#8D7B68", "#C89D7C"]
  },
  warmAutumn: {
    label: "Warm Autumn · 웜 어텀",
    tone: "Warm",
    colors: ["#C85A28", "#D98A2B", "#B8863B", "#556B2F", "#3B5249", "#8C3B2B"]
  },
  deepAutumn: {
    label: "Deep Autumn · 딥 어텀",
    tone: "Warm",
    colors: ["#6E2618", "#8C3F19", "#5C4028", "#2F3E2E", "#233237", "#4A1E24"]
  }
};

const COLOR_ANALYSIS_FILTERS = {
  daylight: {
    label: "Natural Daylight · 자연광",
    css: (s) => `brightness(${1 + 0.04 * s}) contrast(${1 + 0.03 * s}) saturate(${1 + 0.04 * s})`,
    overlay: "transparent"
  },
  warmSun: {
    label: "Warm Golden · 웜 골든",
    css: (s) => `sepia(${0.38 * s}) saturate(${1 + 0.35 * s}) brightness(${1 + 0.05 * s})`,
    overlay: (s) => `rgba(255, 178, 92, ${(0.22 * s).toFixed(2)})`
  },
  coolStudio: {
    label: "Cool Studio · 쿨 스튜디오",
    css: (s) => `hue-rotate(${-18 * s}deg) saturate(${1 + 0.14 * s}) brightness(${1 + 0.06 * s}) contrast(${1 + 0.05 * s})`,
    overlay: (s) => `rgba(148, 188, 255, ${(0.2 * s).toFixed(2)})`
  },
  pastelSoft: {
    label: "Soft Pastel · 소프트 파스텔",
    css: (s) => `saturate(${1 - 0.25 * s}) brightness(${1 + 0.12 * s}) contrast(${1 - 0.08 * s})`,
    overlay: (s) => `rgba(255, 214, 232, ${(0.24 * s).toFixed(2)})`
  },
  vividContrast: {
    label: "Vivid Clear · 비비드 클리어",
    css: (s) => `contrast(${1 + 0.24 * s}) saturate(${1 + 0.28 * s}) brightness(${1 + 0.04 * s})`,
    overlay: "transparent"
  },
  toneTint: {
    label: "Season Tint · 시즌 틴트",
    css: (s) => `contrast(${1 + 0.06 * s}) saturate(${1 + 0.12 * s})`,
    overlayColorByPreset: true
  }
};

const state = {
  tone: "Cool",
  gender: "female",
  mbti: "INFP",
  guideCat: "outfit",
  template: "pantone",
  stamp: STAMP_OPTIONS[0].icon,
  font: "sans",
  customName: "",
  quoteIndex: 0,
  wheelPreset: "clearWinter",
  wheelShape: "circle",
  analysisFilter: "daylight",
  filterStrength: 70,
  faceZoom: 115,
  faceX: 0,
  faceY: 0,
  faceSrc: ""
};

const TONE_PALETTES = {
  Cool: {
    base: ["#D8E2F3", "#C7B8EA", "#F4D9E6"],
    bright: ["#B8E1FF", "#A9C1F7", "#F7C8E0"],
    deep: ["#8EA8D8", "#9B89C7", "#D9A7C7"]
  },
  Warm: {
    base: ["#F9DEC9", "#F4B998", "#E8C39E"],
    bright: ["#FFE29A", "#FFAE8F", "#F7C59F"],
    deep: ["#E09F7D", "#D98A6C", "#C9A27E"]
  },
  Natural: {
    base: ["#DCE5DC", "#E7DFD5", "#C9D6DF"],
    bright: ["#D4E6D2", "#F0E5D8", "#BFD7EA"],
    deep: ["#A8BFA8", "#C8B8A6", "#9DB4C0"]
  }
};

const STYLE_GUIDES = {
  Cool: {
    badge: "COOL TONE · 쿨톤",
    miniCardSummary: "Lavender Knit · Rose Berry Lip · Ash Brown",
    lookSample: {
      female: {
        outfit: {
          title: "Soft Lilac Knit + Pleated Skirt + Tote",
          desc: "Cool pastel knit paired with airy pleated skirt & bag.",
          top: "#C8AEE8",
          bottom: "#9BCBFF",
          accent: "#E68AA8"
        },
        makeup: {
          title: "Berry Rose Lip + Lavender Milk Blush",
          desc: "Glossy cool-rose lips with soft lavender-pink cheeks & lilac shimmer.",
          lip: "#D93B7A",
          blush: "#E58AB3",
          eye: "#B9A5DF"
        },
        hair: {
          title: "Ash Brown / Cool Milk-Tea Hair",
          desc: "Soft cool-toned brown with subtle ash shine to keep skin clear.",
          hairMain: "#6E6278",
          hairHi: "#A699BA",
          skin: "#FCE4EC"
        }
      },
      male: {
        outfit: {
          title: "Slate Blue Overshirt + Cool Grey Slacks",
          desc: "Clean cool-tone shirt & trousers with crisp white inner tee.",
          top: "#8EA8D8",
          bottom: "#475569",
          accent: "#CBD5E1"
        },
        makeup: {
          title: "Ash Brow Grooming + Sheer Rose Lip Balm",
          desc: "Neat ash-taupe brows, clean tone-up base & sheer berry lip balm.",
          lip: "#C95A7E",
          blush: "#DFA4BE",
          eye: "#7D7487"
        },
        hair: {
          title: "Ash Brown / Cool Charcoal Crop",
          desc: "Crisp textured hair in cool ash brown or charcoal for clean contrast.",
          hairMain: "#5E5568",
          hairHi: "#9489A3",
          skin: "#F4E8EE"
        }
      }
    },
    female: {
      outfit: {
        summary: "Icy pastels, lavender, cool rose, and crisp white brighten cool undertones effortlessly. · 아이시 파스텔, 라벤더, 쿨 로즈, 퓨어 화이트가 얼굴빛을 화사하게 밝혀줍니다.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Soft lavender knit, icy sky cardigan, or crisp white blouse · 연보라 니트, 아이시 블루 가디건, 퓨어 화이트 블라우스" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Cool charcoal slacks, light blue denim, or slate midi skirt · 쿨 차콜 슬랙스, 라이트 데님, 슬레이트 스커트" },
          { title: "Jewelry & Tip · 액세서리 & 팁", desc: "Silver hoops, pearl studs — pair pastels with clean silver or navy · 실버 후프, 진주 이어링 (실버·네이비 매치 추천)" }
        ]
      },
      makeup: {
        summary: "Rosy pink, mauve, plum berry, and cool shimmer highlight clear cool skin. · 로지 핑크, 모브, 플럼 베리, 쿨 펄 섀도우가 투명한 피부톤을 살려줍니다.",
        rows: [
          { title: "Lip Shades · 추천 립 컬러", desc: "Rosy pink tint, cool berry, fig mauve, or cherry plum gloss · 로지 핑크 틴트, 쿨 베리, 무화과 모브, 체리 플럼 글로스" },
          { title: "Blush & Cheek · 블러셔", desc: "Lavender pink, strawberry milk, or soft ballet rose blush · 라벤더 핑크, 딸기우유 블러셔, 발레 로즈 치크" },
          { title: "Eye & Base · 아이 & 베이스", desc: "Ash taupe, lilac shimmer, pink-ivory tone-up cushion · 애쉬 토프, 라일락 글리터, 핑크 아이보리 베이스" }
        ]
      },
      hair: {
        summary: "Ash brown, blue-black, and cool milk-tea shades remove yellow brassiness. · 애쉬 브라운, 블루 블랙, 쿨 밀크티 컬러가 노란기를 잡아주고 세련된 인상을 줍니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Ash brown, dark espresso, blue-black, or lavender ash · 애쉬 브라운, 다크 에스프레소, 블루블랙, 라벤더 애쉬" },
          { title: "Highlights & Tone · 하이라이트", desc: "Silver-beige balayage or subtle ash-grey face-framing strands · 실버 베이지 발레아쥬 또는 애쉬 그레이 포인트" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Use purple shampoo once a week to keep cool tones crisp · 주 1회 보색(퍼플) 샴푸로 붉은기·노란기를 잡아주세요" }
        ]
      }
    },
    male: {
      outfit: {
        summary: "Slate blue, cool grey, navy, and crisp white give a clean, modern look. · 슬레이트 블루, 쿨 그레이, 네이비, 화이트가 깔끔하고 세련된 무드를 줍니다.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Slate blue overshirt, cool grey crewneck, or navy windbreaker · 슬레이트 블루 셔츠, 쿨 그레이 니트, 네이비 점퍼" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Charcoal trousers, washed cool denim, or clean white sneakers · 차콜 슬랙스, 워시드 데님, 화이트 스니커즈" },
          { title: "Accessories & Tip · 액세서리 & 팁", desc: "Silver watch or minimal chain — avoid heavy orange/mustard · 실버 워치나 미니멀 체인 추천 (오렌지·머스타드 지양)" }
        ]
      },
      makeup: {
        summary: "Natural ash brows, subtle redness correction, and sheer berry lip balm keep skin fresh. · 자연스러운 애쉬 브로우 정돈과 붉은기 보정, 쿨 립밤으로 깔끔하게 연출해 보세요.",
        rows: [
          { title: "Lip & Skin · 립 & 피부 톤보정", desc: "Sheer cool-rose lip balm + light neutral/pink-beige tone-up · 은은한 쿨 로즈 립밤과 자연스러운 톤업 케어" },
          { title: "Brow & Eye · 눈썹 & 눈매", desc: "Soft ash-brown brow pencil or clear brow gel for neat framing · 애쉬 브라운 브로우 펜슬·젤로 깔끔한 눈썹 결 정리" },
          { title: "Grooming Tip · 그루밍 팁", desc: "Keep neckline and sideburns trimmed cleanly for sharp contrast · 구레나룻과 네크라인을 깔끔하게 정리하면 더 또렷해 보여요" }
        ]
      },
      hair: {
        summary: "Ash brown, charcoal black, and cool dark-brown tones add crisp structure. · 애쉬 브라운, 차콜 블랙, 쿨 다크 브라운이 깔끔하고 도시적인 인상을 줍니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Ash brown, cool dark brown, charcoal ash, or deep navy-black · 애쉬 브라운, 쿨 다크 브라운, 차콜 애쉬, 네이비 블랙" },
          { title: "Haircut & Texture · 헤어스타일", desc: "Textured crop, two-block, or clean side part with matte wax · 텍스처 크롭컷, 투블럭, 매트 왁스로 결을 살린 스타일" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Matte clay or light paste keeps volume natural without excess shine · 매트한 왁스로 유분기를 줄이면 차분하고 깔끔해 보여요" }
        ]
      }
    }
  },
  Warm: {
    badge: "WARM TONE · 웜톤",
    miniCardSummary: "Cream & Camel · Coral Peach Lip · Honey Brown",
    lookSample: {
      female: {
        outfit: {
          title: "Cream Knit + Camel Skirt + Tote",
          desc: "Warm ivory & camel layers with peachy coral accents.",
          top: "#F7B38F",
          bottom: "#C89566",
          accent: "#DDA82A"
        },
        makeup: {
          title: "Peach Coral Lip + Apricot Cheek",
          desc: "Warm coral-apricot lips with sunny peach blush & champagne shimmer.",
          lip: "#E86A4A",
          blush: "#F28B6B",
          eye: "#D99B52"
        },
        hair: {
          title: "Honey Brown / Warm Caramel Hair",
          desc: "Warm golden-brown & caramel tones that bring out healthy glow.",
          hairMain: "#7A4B2A",
          hairHi: "#C2864B",
          skin: "#FDE8D7"
        }
      },
      male: {
        outfit: {
          title: "Camel Jacket + Olive or Beige Pants",
          desc: "Warm earth-toned layers with golden-brown accents.",
          top: "#C89566",
          bottom: "#6F8A45",
          accent: "#DDA82A"
        },
        makeup: {
          title: "Warm Brown Brow + Peach-Beige Lip Balm",
          desc: "Warm brown brows, healthy warm-beige skin tone & sheer coral lip balm.",
          lip: "#D66B4E",
          blush: "#E89272",
          eye: "#9E6B43"
        },
        hair: {
          title: "Honey / Warm Chocolate Texture",
          desc: "Soft warm brown or caramel-tinted hair for a friendly, lively vibe.",
          hairMain: "#6E4424",
          hairHi: "#B57942",
          skin: "#F7E5D4"
        }
      }
    },
    female: {
      outfit: {
        summary: "Cream, peach, apricot, camel, and olive bring warmth and healthy glow. · 크림, 피치, 살구, 카멜, 올리브 컬러가 따뜻하고 생기 있는 분위기를 만들어줍니다.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Warm ivory knit, peach-apricot shirt, or camel trench coat · 웜 아이보리 니트, 피치 셔츠, 카멜 트렌치코트" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Warm beige trousers, brown suede skirt, or ecru wide pants · 웜 베이지 팬츠, 브라운 스커트, 에크루 와이드 팬츠" },
          { title: "Jewelry & Tip · 액세서리 & 팁", desc: "Gold hoops, warm amber accents — swap stark white for cream · 골드 주얼리, 앰버 포인트 (퓨어 화이트 대신 크림 추천)" }
        ]
      },
      makeup: {
        summary: "Peach coral, apricot, terracotta, and warm gold shimmer enhance golden skin. · 피치 코랄, 살구, 테라코타, 골드 펄 섀도우가 건강한 생기를 더해줍니다.",
        rows: [
          { title: "Lip Shades · 추천 립 컬러", desc: "Apricot coral, warm rosewood, brick chili, or honey peach gloss · 살구 코랄, 웜 로즈우드, 브릭 칠리, 허니 피치 글로스" },
          { title: "Blush & Cheek · 블러셔", desc: "Warm apricot, tangerine milk, or baked ginger blush · 웜 애프리콧, 탠저린 밀크, 진저 베이지 블러셔" },
          { title: "Eye & Base · 아이 & 베이스", desc: "Warm latte brown, champagne gold glitter, ivory-beige base · 웜 라떼 브라운, 샴페인 골드 펄, 아이보리 베이지 베이스" }
        ]
      },
      hair: {
        summary: "Honey brown, warm caramel, chocolate mocha, and copper add radiant softness. · 허니 브라운, 웜 카라멜, 초코 모카 컬러가 부드럽고 화사한 인상을 완성합니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Honey brown, warm chocolate, caramel beige, or maple brown · 허니 브라운, 웜 초콜릿, 카라멜 베이지, 메이플 브라운" },
          { title: "Highlights & Tone · 하이라이트", desc: "Golden honey balayage or warm cinnamon-brown layers · 골든 허니 발레아쥬 또는 시나몬 브라운 레이어드" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Nourishing hair oil adds glossy warmth to brown & caramel tones · 헤어 오일로 윤기를 더하면 웜 브라운 컬러가 더욱 고급스러워져요" }
        ]
      }
    },
    male: {
      outfit: {
        summary: "Camel, olive, warm beige, and espresso brown create an approachable, stylish look. · 카멜, 올리브, 웜 베이지, 에스프레소 브라운이 따뜻하고 매력적인 무드를 줍니다.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Camel cardigan, olive overshirt, or warm beige jacket · 카멜 가디건, 올리브 셔츠, 웜 베이지 아우터" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Chino beige pants, brown loafers, or cream tees · 치노 베이지 팬츠, 브라운 로퍼, 크림 티셔츠" },
          { title: "Accessories & Tip · 액세서리 & 팁", desc: "Gold or brown-leather watch strap — avoid icy neon tones · 골드·브라운 가죽 액세서리 추천 (아이시·네온 컬러 지양)" }
        ]
      },
      makeup: {
        summary: "Warm brown brows and sheer coral-peach lip balm give a healthy, natural look. · 웜 브라운 브로우와 피치 코랄 립밤으로 자연스럽고 생기 있는 인상을 만들어 보세요.",
        rows: [
          { title: "Lip & Skin · 립 & 피부 톤보정", desc: "Sheer coral/apricot lip balm + warm ivory-beige skin prep · 살구·코랄 립밤과 자연스러운 웜 베이지 피부 정돈" },
          { title: "Brow & Eye · 눈썹 & 눈매", desc: "Warm medium-brown brow tint or pencil matching hair tone · 헤어 톤과 맞춘 웜 브라운 브로우 연출" },
          { title: "Grooming Tip · 그루밍 팁", desc: "Keep skin hydrated with a lightweight lotion so warm tones glow · 보습을 챙기면 웜톤 특유의 건강한 윤기가 살아납니다" }
        ]
      },
      hair: {
        summary: "Warm brown, honey brown, and chocolate tones suit warm skin naturally. · 웜 브라운, 허니 브라운, 초코 브라운이 피부톤과 부드럽게 어우러집니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Honey brown, warm chocolate, chestnut brown, or cinnamon · 허니 브라운, 웜 초콜릿, 밤색, 시나몬 브라운" },
          { title: "Haircut & Texture · 헤어스타일", desc: "Soft comma hair, textured perm, or natural side part · 소프트 쉼표머리, 텍스처 펌, 자연스러운 가르마 스타일" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Soft curl cream keeps warm waves bouncy and natural · 컬 크림을 살짝 바르면 웜톤 특유의 부드러운 결이 살아나요" }
        ]
      }
    }
  },
  Natural: {
    badge: "NATURAL TONE · 뉴트럴톤",
    miniCardSummary: "Sage & Oatmeal · MLBB Rose Lip · Soft Choco",
    lookSample: {
      female: {
        outfit: {
          title: "Oatmeal Cardigan + Sage Skirt + Tote",
          desc: "Balanced muted sage, oatmeal, and dusty rose for everyday ease.",
          top: "#A3B899",
          bottom: "#DECBB2",
          accent: "#D9A4AE"
        },
        makeup: {
          title: "MLBB Dusty Rose Lip + Nude Mauve Cheek",
          desc: "Soft rose-beige lips with muted mauve blush & cocoa-rose eyes.",
          lip: "#C47886",
          blush: "#D994A2",
          eye: "#A9898E"
        },
        hair: {
          title: "Soft Cocoa / Neutral Milk-Tea Hair",
          desc: "Balanced cocoa-beige hair that blends naturally with any outfit.",
          hairMain: "#5C473E",
          hairHi: "#967C70",
          skin: "#F7E4D9"
        }
      },
      male: {
        outfit: {
          title: "Oatmeal Knit + Sage/Taupe Pants",
          desc: "Balanced muted earth & neutral tones for effortless daily style.",
          top: "#DECBB2",
          bottom: "#7D855A",
          accent: "#8A736D"
        },
        makeup: {
          title: "Cocoa Brow + MLBB Rose-Beige Lip Balm",
          desc: "Balanced cocoa brows & soft MLBB rose-beige lip hydration.",
          lip: "#BA7380",
          blush: "#D497A2",
          eye: "#8A736D"
        },
        hair: {
          title: "Soft Cocoa / Neutral Chestnut Hair",
          desc: "Balanced cocoa-chestnut shade that fits casual and smart looks alike.",
          hairMain: "#5E483E",
          hairHi: "#8F7764",
          skin: "#F5E3D7"
        }
      }
    },
    female: {
      outfit: {
        summary: "Muted sage, oatmeal, dusty mauve, and soft denim fit neutral skin harmoniously. · 세이지, 오트밀, 더스티 모브, 소프트 데님 등 균형 잡힌 뮤트 컬러가 자연스럽게 어우러집니다.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Oatmeal cardigan, dusty rose tee, or sage linen shirt · 오트밀 가디건, 더스티 로즈 티셔츠, 세이지 셔츠" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Soft grey slacks, medium wash denim, or stone pleats · 소프트 그레이 팬츠, 미디엄 데님, 스톤 플리츠 스커트" },
          { title: "Jewelry & Tip · 액세서리 & 팁", desc: "Mixed gold & silver layered chains — keep saturation soft · 골드·실버 믹스 레이어드 (채도를 살짝 낮춘 룩 추천)" }
        ]
      },
      makeup: {
        summary: "MLBB rose, soft beige-pink, and neutral cocoa create effortless everyday balance. · MLBB 로즈, 소프트 베이지 핑크, 뉴트럴 코코아 컬러가 자연스러운 무드를 살려줍니다.",
        rows: [
          { title: "Lip Shades · 추천 립 컬러", desc: "MLBB dried rose, neutral fig, soft coral-pink, or rosy beige · MLBB 말린장미, 뉴트럴 무화과, 소프트 코랄핑크" },
          { title: "Blush & Cheek · 블러셔", desc: "Nude rose, muted peach-pink, or soft cashmere mauve · 누드 로즈, 뮤트 피치핑크, 캐시미어 모브 치크" },
          { title: "Eye & Base · 아이 & 베이스", desc: "Neutral cocoa, rose-gold shimmer, natural neutral-ivory base · 뉴트럴 코코아, 로즈골드 펄, 내추럴 아이보리 베이스" }
        ]
      },
      hair: {
        summary: "Natural dark brown, cocoa beige, and soft olive-ash flatter neutral undertones. · 내추럴 다크 브라운, 코코아 베이지, 소프트 올리브 애쉬가 자연스럽게 어울립니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Natural cocoa brown, soft chestnut, or neutral milk-tea brown · 내추럴 코코아 브라운, 소프트 밤색, 뉴트럴 밀크티" },
          { title: "Highlights & Tone · 하이라이트", desc: "Subtle beige-brown lowlights for effortless dimension · 은은한 베이지 브라운 로우라이트로 자연스러운 입체감 연출" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Natural glossy waves or sleek straight styles both suit your balance · 자연스러운 웨이브와 깔끔한 스트레이트 모두 조화롭게 어울려요" }
        ]
      }
    },
    male: {
      outfit: {
        summary: "Oatmeal, sage, taupe, and medium denim keep outfits relaxed and versatile. · 오트밀, 세이지, 타우페, 미디엄 데님으로 부담 없이 깔끔한 데일리 룩을 완성하세요.",
        rows: [
          { title: "Tops & Layers · 상의/아우터", desc: "Oatmeal knit, sage overshirt, or soft grey sweatshirt · 오트밀 니트, 세이지 셔츠, 소프트 그레이 맨투맨" },
          { title: "Bottoms & Shoes · 하의/슈즈", desc: "Medium denim, stone chinos, or taupe-grey sneakers · 미디엄 데님, 스톤 치노 팬츠, 타우페·그레이 스니커즈" },
          { title: "Accessories & Tip · 액세서리 & 팁", desc: "Minimal silver or brushed steel accessories — avoid neon extremes · 미니멀 실버·스틸 액세서리 추천 (원색·형광 지양)" }
        ]
      },
      makeup: {
        summary: "Neutral cocoa brows and soft MLBB lip balm keep grooming effortless and natural. · 뉴트럴 코코아 브로우와 말린장미 립밤으로 자연스럽고 단정한 인상을 유지하세요.",
        rows: [
          { title: "Lip & Skin · 립 & 피부 톤보정", desc: "Soft MLBB rose-beige lip balm + natural neutral-ivory care · 소프트 로즈베이지 립밤과 내추럴 톤 케어" },
          { title: "Brow & Eye · 눈썹 & 눈매", desc: "Neutral cocoa brow pencil following natural brow growth · 자연스러운 눈썹 결을 살린 뉴트럴 코코아 브로우" },
          { title: "Grooming Tip · 그루밍 팁", desc: "Daily sunscreen keeps tone even without white cast · 백탁 없는 선크림으로 피부톤을 균일하게 지켜주세요" }
        ]
      },
      hair: {
        summary: "Soft cocoa, chestnut, and neutral milk-tea brown suit everyday styles easily. · 소프트 코코아, 밤색, 뉴트럴 밀크티 브라운이 어떤 스타일에도 자연스럽습니다.",
        rows: [
          { title: "Best Dye Shades · 추천 염색 컬러", desc: "Soft cocoa brown, neutral chestnut, beige brown, or soft espresso · 소프트 코코아, 뉴트럴 밤색, 베이지 브라운, 소프트 에스프레소" },
          { title: "Haircut & Texture · 헤어스타일", desc: "Natural shadow perm, neat crop, or soft layered cut · 내추럴 섀도우 펌, 깔끔한 크롭컷, 소프트 레이어드" },
          { title: "Hair Care Tip · 헤어 팁", desc: "Light styling balm gives soft movement without stiffness · 가벼운 스타일링 밤으로 뻣뻣하지 않게 결을 잡아주세요" }
        ]
      }
    }
  }
};

const MAKEUP_SHADE_PLATES = {
  Cool: [
    { name: "Rose Lip", hex: "#E26D8F" },
    { name: "Berry Tint", hex: "#C82D6B" },
    { name: "Fig Mauve", hex: "#A85D78" },
    { name: "Plum Gloss", hex: "#7E2B63" },
    { name: "Cherry Red", hex: "#C91E48" },
    { name: "Lavender Blush", hex: "#DFB8E8" },
    { name: "Strawberry Milk", hex: "#F7B5C8" },
    { name: "Ballet Pink", hex: "#F39EC1" },
    { name: "Lilac Shimmer", hex: "#C2A8E8" },
    { name: "Ash Taupe Eye", hex: "#8B7E8E" }
  ],
  Warm: [
    { name: "Peach Coral Lip", hex: "#F27D5C" },
    { name: "Apricot Tint", hex: "#F59A6C" },
    { name: "Warm Rosewood", hex: "#C46256" },
    { name: "Brick Chili", hex: "#B5392A" },
    { name: "Honey Peach", hex: "#F7B283" },
    { name: "Apricot Blush", hex: "#F7A67E" },
    { name: "Tangerine Milk", hex: "#FFA86B" },
    { name: "Ginger Cheek", hex: "#DF8A63" },
    { name: "Champagne Gold", hex: "#E8C374" },
    { name: "Latte Brown Eye", hex: "#9E6B43" }
  ],
  Natural: [
    { name: "MLBB Rose Lip", hex: "#C97B88" },
    { name: "Neutral Fig", hex: "#9E5A68" },
    { name: "Rosy Beige", hex: "#D69593" },
    { name: "Soft Coral Pink", hex: "#E38B8E" },
    { name: "Muted Berry", hex: "#A64B68" },
    { name: "Nude Rose Blush", hex: "#E5B4BC" },
    { name: "Cashmere Mauve", hex: "#BD93A4" },
    { name: "Soft Peach Cheek", hex: "#F0BEB0" },
    { name: "Rose Gold Eye", hex: "#C9968E" },
    { name: "Cocoa Taupe Eye", hex: "#8A736D" }
  ]
};

const HAIR_SHADE_PLATES = {
  Cool: [
    { name: "Ash Brown", hex: "#6F6478" },
    { name: "Cool Milk Tea", hex: "#9C8CA8" },
    { name: "Lavender Ash", hex: "#8B79A8" },
    { name: "Blue Black", hex: "#1B2236" },
    { name: "Dark Espresso", hex: "#3A2F38" },
    { name: "Silver Beige", hex: "#B8B2C4" },
    { name: "Rose Ash", hex: "#9E788E" },
    { name: "Ash Grey", hex: "#7E8494" }
  ],
  Warm: [
    { name: "Honey Brown", hex: "#8C5828" },
    { name: "Warm Caramel", hex: "#B57638" },
    { name: "Chocolate Mocha", hex: "#593622" },
    { name: "Maple Brown", hex: "#9E4F28" },
    { name: "Caramel Beige", hex: "#C28E56" },
    { name: "Golden Honey", hex: "#C99238" },
    { name: "Cinnamon Brown", hex: "#85482B" },
    { name: "Warm Chestnut", hex: "#6B3E26" }
  ],
  Natural: [
    { name: "Soft Cocoa", hex: "#5E483E" },
    { name: "Neutral Milk Tea", hex: "#9A8273" },
    { name: "Chestnut Brown", hex: "#6E4F3E" },
    { name: "Olive Ash", hex: "#6A735E" },
    { name: "Beige Brown", hex: "#8F7764" },
    { name: "Soft Espresso", hex: "#3D312C" },
    { name: "Muted Auburn", hex: "#7A4C43" },
    { name: "Dusty Mocha", hex: "#735F5C" }
  ]
};

const UNDERTONE_COLOR_PLATES = {
  Cool: {
    best: [
      { name: "Rose", hex: "#E68AA8" },
      { name: "Lavender", hex: "#C8AEE8" },
      { name: "Sky Blue", hex: "#9BCBFF" },
      { name: "Navy", hex: "#1F2E5C" },
      { name: "Mint", hex: "#9BE3CE" },
      { name: "Berry Pink", hex: "#D93B7A" },
      { name: "Royal Blue", hex: "#2352C4" },
      { name: "Plum", hex: "#7B2D6E" },
      { name: "Grey", hex: "#9CA3AF" },
      { name: "Pure White", hex: "#F9FAFB" }
    ],
    wear: [
      { name: "Fuchsia", hex: "#E0218A" },
      { name: "Cobalt Blue", hex: "#1E4FD6" },
      { name: "Emerald", hex: "#0C8A5C" },
      { name: "Purple", hex: "#6D35B8" },
      { name: "Soft Pink", hex: "#F7BBD0" }
    ],
    avoid: [
      { name: "Mustard", hex: "#D8A628" },
      { name: "Orange", hex: "#F27922" },
      { name: "Warm Coral", hex: "#F07A5B" },
      { name: "Golden Yellow", hex: "#F2C938" },
      { name: "Warm Brown", hex: "#8B5A2B" }
    ]
  },
  Warm: {
    best: [
      { name: "Mustard", hex: "#DDA82A" },
      { name: "Terracotta", hex: "#C6643F" },
      { name: "Peach", hex: "#F7B38F" },
      { name: "Olive", hex: "#7A843B" },
      { name: "Camel", hex: "#C89566" },
      { name: "Coral", hex: "#F27C63" },
      { name: "Warm Red", hex: "#C83B2B" },
      { name: "Cream", hex: "#F5EAD4" },
      { name: "Teal", hex: "#1B7E82" },
      { name: "Chocolate", hex: "#5B3A29" }
    ],
    wear: [
      { name: "Rust", hex: "#B75325" },
      { name: "Golden", hex: "#D99F26" },
      { name: "Warm Green", hex: "#6F8A45" },
      { name: "Warm Coral", hex: "#EE7A5A" },
      { name: "Beige", hex: "#DEC7A4" }
    ],
    avoid: [
      { name: "Ice Blue", hex: "#C4DDF2" },
      { name: "Cool Blue", hex: "#6C9BD2" },
      { name: "Silver", hex: "#C5CBD3" },
      { name: "Lavender", hex: "#CBB8E6" },
      { name: "Cool Pink", hex: "#F4B6D2" }
    ]
  },
  Natural: {
    best: [
      { name: "Sage", hex: "#A3B899" },
      { name: "Dusty Pink", hex: "#D9A4AE" },
      { name: "Teal", hex: "#357F82" },
      { name: "Navy", hex: "#28385E" },
      { name: "Beige", hex: "#DECBB2" },
      { name: "Blush", hex: "#EBBDC2" },
      { name: "Soft Blue", hex: "#7EA1C4" },
      { name: "Olive", hex: "#7D855A" },
      { name: "Lavender", hex: "#BFB1D6" },
      { name: "Soft Grey", hex: "#A6A9B0" }
    ],
    wear: [
      { name: "Sea Green", hex: "#6FA89A" },
      { name: "Mauve", hex: "#B38A9B" },
      { name: "Dusty Blue", hex: "#7D9AB5" },
      { name: "Taupe", hex: "#A8988E" },
      { name: "Soft Peach", hex: "#F2C6AE" }
    ],
    avoid: [
      { name: "Neon Yellow", hex: "#F4FF2B" },
      { name: "Bright Orange", hex: "#FF6B00" },
      { name: "Electric Blue", hex: "#0057FF" },
      { name: "Hot Pink", hex: "#FF1E8E" },
      { name: "Pure Black", hex: "#111111" }
    ]
  }
};

const SEASON_FULL_PALETTES = {
  Winter: {
    desc: "High contrast, crisp, dramatic & cool shades · 선명하고 대비감 있는 쿨톤",
    colors: [
      { name: "Icy Blue", hex: "#C6E2F5" },
      { name: "Stark White", hex: "#FFFFFF" },
      { name: "Pure Black", hex: "#0F1012" },
      { name: "Emerald Green", hex: "#0A8F5A" },
      { name: "True Red", hex: "#D61F26" },
      { name: "Magenta", hex: "#C81D8C" },
      { name: "Cobalt Blue", hex: "#1D4ED8" },
      { name: "Slate Gray", hex: "#64748B" },
      { name: "Amethyst", hex: "#8B5CF6" },
      { name: "Fuchsia", hex: "#E11D84" },
      { name: "Pine Green", hex: "#115E49" },
      { name: "Onyx", hex: "#1E1F24" },
      { name: "Plum", hex: "#6B2158" },
      { name: "Periwinkle", hex: "#8FA8EA" },
      { name: "Jet Black", hex: "#141416" }
    ]
  },
  Spring: {
    desc: "Light, bright, clear & warm shades · 맑고 생기 있는 웜톤",
    colors: [
      { name: "Coral", hex: "#F47E66" },
      { name: "Peach", hex: "#F9B493" },
      { name: "Clear Yellow", hex: "#F7D94C" },
      { name: "Teal", hex: "#148F8D" },
      { name: "Seafoam Green", hex: "#9ED9C7" },
      { name: "Salmon", hex: "#F5937F" },
      { name: "Camel", hex: "#C9986B" },
      { name: "Aqua", hex: "#5BC8D6" },
      { name: "Grass Green", hex: "#5BAE4C" },
      { name: "Clear Navy", hex: "#1E3A63" },
      { name: "Warm Beige", hex: "#E6D5B8" },
      { name: "Buttercream", hex: "#F7EAC8" },
      { name: "Rose Pink", hex: "#F2A1B3" },
      { name: "Apricot", hex: "#F6AC7B" },
      { name: "Chocolate Brown", hex: "#5E3A24" }
    ]
  },
  Summer: {
    desc: "Muted, soft, powdery & cool shades · 부드럽고 은은한 쿨/뉴트럴톤",
    colors: [
      { name: "Dusty Rose", hex: "#C98D96" },
      { name: "Powder Blue", hex: "#A8C6E8" },
      { name: "Mint Green", hex: "#A8DEC9" },
      { name: "Light Gray", hex: "#D1D5DB" },
      { name: "Sage Green", hex: "#9EB39C" },
      { name: "Periwinkle", hex: "#99A9DF" },
      { name: "Lavender", hex: "#C8B3E6" },
      { name: "Soft Navy", hex: "#2D3B5E" },
      { name: "Mauve", hex: "#B88EA1" },
      { name: "Steel Blue", hex: "#6F8BA4" },
      { name: "Oatmeal", hex: "#E4D9CB" },
      { name: "Dusty Purple", hex: "#9882A8" },
      { name: "Slate", hex: "#6E7F91" },
      { name: "Ash", hex: "#B8BDC4" },
      { name: "Deep Indigo", hex: "#2F3A68" }
    ]
  },
  Autumn: {
    desc: "Rich, deep, warm & earthy shades · 깊고 따뜻한 어스/가을톤",
    colors: [
      { name: "Terracotta", hex: "#C2613A" },
      { name: "Mustard Yellow", hex: "#D9A426" },
      { name: "Olive Green", hex: "#6B7432" },
      { name: "Rust", hex: "#A94A22" },
      { name: "Burnt Orange", hex: "#C95A22" },
      { name: "Forest Green", hex: "#235333" },
      { name: "Deep Teal", hex: "#0F5E63" },
      { name: "Golden Brown", hex: "#9B6A33" },
      { name: "Copper", hex: "#B86A3B" },
      { name: "Cream", hex: "#F2E6CE" },
      { name: "Camel", hex: "#C4915C" },
      { name: "Chocolate", hex: "#4E2E1D" },
      { name: "Brick Red", hex: "#9C3424" },
      { name: "Tan", hex: "#C9A173" },
      { name: "Seal Brown", hex: "#594335" }
    ]
  }
};

const MBTI_VIBE_TAGS = {
  INFP: "Dreamy Romantic · 몽환 로맨틱",
  ENFP: "Playful Boho · 발랄 보헤미안",
  INFJ: "Quiet Minimalist · 차분 미니멀",
  ENFJ: "Warm Polished · 따뜻 단정",
  INTP: "Effortless Casual · 무심 캐주얼",
  ENTP: "Creative Twist · 위트 포인트",
  INTJ: "Sleek Structured · 세련 모던",
  ENTJ: "Bold Chic · 당당 시크",
  ISFP: "Soft Aesthetic · 감성 에스테틱",
  ESFP: "Vibrant Trendy · 화사 트렌디",
  ISTP: "Clean Utility · 깔끔 유틸리티",
  ESTP: "Sporty Sharp · 스포티 샤프",
  ISFJ: "Cozy Classic · 포근 클래식",
  ESFJ: "Sweet Lovely · 러블리 프레시",
  ISTJ: "Timeless Tailored · 클래식 테일러드",
  ESTJ: "Crisp Smart · 선명 스마트"
};

const MBTI_DATA = {
  INFP: {
    title: "Dreamy Soul Muse · 몽환적인 감성 뮤즈",
    variant: "base",
    quotes: [
      "Softness is a quiet kind of strength. · 부드러움은 조용하지만 강한 힘이다.",
      "Stay true to the colors inside your heart. · 마음속 고유의 색을 잃지 마세요.",
      "Daydreams are where soft magic begins. · 몽상은 여린 마법이 시작되는 곳이에요.",
      "Your gentle soul makes the world feel warmer. · 당신의 다정한 마음이 세상을 더 따뜻하게 만들어요."
    ]
  },
  ENFP: {
    title: "Sparkling Mood Maker · 반짝이는 무드 메이커",
    variant: "bright",
    quotes: [
      "Your energy turns ordinary days into art. · 당신의 에너지는 평범한 날을 예술로 만듭니다.",
      "Bloom brightly in your own hue. · 나만의 색으로 환하게 피어나세요.",
      "Sparkle first, overthink never. · 먼저 반짝이고, 고민은 나중에 하세요.",
      "Every new idea is a tiny firework of joy. · 새로운 아이디어마다 작은 설렘의 불꽃이 피어나요."
    ]
  },
  INFJ: {
    title: "Serene Aura Visionary · 고요한 통찰의 오라",
    variant: "deep",
    quotes: [
      "Calm waters reflect the clearest sky. · 고요한 물결이 가장 맑은 하늘을 비춥니다.",
      "Depth makes every color unforgettable. · 깊이가 더해질수록 색은 잊히지 않습니다.",
      "Protect your peace like a rare jewel. · 나만의 평온함을 소중한 보석처럼 지켜요.",
      "Stillness speaks louder than noise. · 고요함은 소음보다 더 깊은 울림을 줍니다."
    ]
  },
  ENFJ: {
    title: "Radiant Harmony Guide · 따뜻한 조화의 리더",
    variant: "bright",
    quotes: [
      "Warmth shared is warmth multiplied. · 나눌수록 더 따뜻해지는 빛을 가졌어요.",
      "Lead with grace and genuine light. · 진심 어린 빛으로 주변을 밝히세요.",
      "You make people feel seen just by being there. · 함께 있는 것만으로도 주변을 안심시키는 사람이에요.",
      "Kindness is your signature glow. · 다정함이 당신만의 시그니처 빛입니다."
    ]
  },
  INTP: {
    title: "Minimalist Concept Thinker · 미니멀 콘셉트 사색가",
    variant: "base",
    quotes: [
      "Simplicity is the purest form of clarity. · 단순함은 가장 순수한 명료함입니다.",
      "Curiosity paints beyond the frame. · 호기심은 프레임 너머를 그립니다.",
      "Quiet minds catch the sharpest details. · 조용한 시선이 가장 섬세한 디테일을 포착해요.",
      "A fresh angle changes the whole view. · 시선을 살짝만 바꿔도 풍경이 달라집니다."
    ]
  },
  ENTP: {
    title: "Playful Prism Creator · 위트 있는 프리즘 크리에이터",
    variant: "bright",
    quotes: [
      "Break the pattern, invent a new shade. · 틀을 깨고 새로운 색조를 만들어 보세요.",
      "Ideas shine brightest when dared. · 도전할 때 아이디어는 가장 빛납니다.",
      "Playful twists keep life interesting. · 기분 좋은 반전이 일상을 더 매력적으로 만들어요.",
      "Wit is your favorite accessory. · 센스와 위트는 당신의 가장 빛나는 스타일이에요."
    ]
  },
  INTJ: {
    title: "Structured Velvet Architect · 정제된 벨벳 아키텍트",
    variant: "deep",
    quotes: [
      "Precision turns vision into reality. · 정교함이 비전을 현실로 만듭니다.",
      "Quiet focus creates timeless elegance. · 조용한 집중이 변치 않는 우아함을 만듭니다.",
      "High standards never go out of style. · 분명한 기준과 품격은 언제나 세련됩니다.",
      "Build your own world, one intentional step at a time. · 한 걸음씩 계획대로 나만의 세계를 완성해 가요."
    ]
  },
  ENTJ: {
    title: "Bold Signature Icon · 대담한 시그니처 아이콘",
    variant: "deep",
    quotes: [
      "Own the room with effortless confidence. · 자연스러운 자신감으로 공간을 채우세요.",
      "Every bold step defines your signature. · 대담한 한 걸음이 당신의 시그니처가 됩니다.",
      "Grace under pressure is pure power. · 흔들리지 않는 태도가 진짜 힘입니다.",
      "Aim high and wear your ambition well. · 높이 바라보고 나만의 당당함을 멋지게 입어요."
    ]
  },
  ISFP: {
    title: "Poetic Pastel Aesthetic · 서정적인 파스텔 아티스트",
    variant: "base",
    quotes: [
      "Beauty lives in quiet, unhurried moments. · 아름다움은 서두르지 않는 순간에 머뭅니다.",
      "Feel the mood, wear your true tone. · 순간의 무드를 느끼며 나다운 톤을 입으세요.",
      "Soft light and sweet melodies heal the day. · 은은한 빛과 좋아하는 노래가 하루를 채워줍니다.",
      "Your aesthetic is a gentle love letter to today. · 당신의 감성은 오늘을 향한 다정한 편지 같아요."
    ]
  },
  ESFP: {
    title: "Vibrant Spotlight Star · 생동감 넘치는 스포트라이트",
    variant: "bright",
    quotes: [
      "Celebrate the glow of right now. · 지금 이 순간의 반짝임을 즐기세요.",
      "Joy is your most magnetic shade. · 즐거움은 당신을 가장 빛나게 하는 색입니다.",
      "Main-character energy looks good on you. · 오늘의 주인공 무드가 참 잘 어울려요.",
      "Laugh often and shine without apology. · 환하게 웃으며 망설임 없이 빛나세요."
    ]
  },
  ISTP: {
    title: "Effortless Cool Chic · 무심한 듯 세련된 시크",
    variant: "deep",
    quotes: [
      "Less noise, more authentic style. · 덜어낼수록 진짜 스타일이 드러납니다.",
      "Cool composure fits every season. · 차분한 여유는 어떤 계절에도 어울립니다.",
      "Effortless wins every single time. · 힘 빼고 담백할 때 가장 멋스러워요.",
      "Calm focus is your coolest superpower. · 흔들림 없는 집중력이 가장 멋진 무기입니다."
    ]
  },
  ESTP: {
    title: "Dynamic Pulse Runner · 역동적인 펄스 러너",
    variant: "bright",
    quotes: [
      "Move fast, shine sharp, live vivid. · 선명하고 생동감 있게 나아가세요.",
      "Confidence is the best filter. · 자신감이야말로 최고의 필터입니다.",
      "Chasing thrills makes every moment pop. · 설레는 순간을 향해 거침없이 달려가요.",
      "Bold energy turns heads naturally. · 생기 넘치는 에너지가 시선을 자연스럽게 이끌어요."
    ]
  },
  ISFJ: {
    title: "Gentle Cashmere Comfort · 포근한 캐시미어 무드",
    variant: "base",
    quotes: [
      "Kindness leaves a lasting soft glow. · 다정함은 오래 남는 은은한 온기입니다.",
      "Steady grace brings peace everywhere. · 한결같은 온화함이 평온을 만듭니다.",
      "Cozy comforts are worth savoring slowly. · 포근한 휴식과 온기를 천천히 음미해 보세요.",
      "Soft care is a quiet gift to everyone around you. · 세심한 배려는 주변에 건네는 따뜻한 선물이에요."
    ]
  },
  ESFJ: {
    title: "Sunny Social Blossom · 화사한 블라썸 무드",
    variant: "bright",
    quotes: [
      "Sweet harmony makes every moment bloom. · 기분 좋은 조화가 매 순간을 피어나게 합니다.",
      "Your smile sets the brightest palette. · 당신의 미소가 가장 화사한 팔레트입니다.",
      "Warm greetings turn strangers into friends. · 밝은 인사와 온기가 좋은 인연을 불러옵니다.",
      "Sweetness and sunshine follow you everywhere. · 사랑스러운 밝음이 가는 곳마다 피어나요."
    ]
  },
  ISTJ: {
    title: "Classic Linen Essential · 클래식 리넨 에센셜",
    variant: "deep",
    quotes: [
      "Timeless balance never goes out of style. · 변치 않는 균형은 언제나 세련됩니다.",
      "Trust in clarity, poise, and substance. · 단단한 내면과 명료함을 믿으세요.",
      "Consistency is the quiet mark of reliability. · 꾸준함은 가장 믿음직한 아름다움입니다.",
      "Clean lines and calm habits never fail. · 단정한 습관과 깔끔한 결이 늘 든든해요."
    ]
  },
  ESTJ: {
    title: "Crisp Editorial Director · 선명한 에디토리얼 디렉터",
    variant: "deep",
    quotes: [
      "Clear standards create iconic results. · 분명한 기준이 완성도 높은 결과를 만듭니다.",
      "Stand tall in your sharpest tone. · 가장 선명한 톤으로 당당하게 빛나세요.",
      "Decisive action turns plans into polish. · 단단한 실행력이 계획을 완성도로 이끌어요.",
      "Sharp focus sets the standard for the room. · 또렷한 집중력이 분위기의 기준을 만듭니다."
    ]
  }
};

let activeFullSeason = "Winter";

const mbtiGrid = document.getElementById("mbtiGrid");
const stampRow = document.getElementById("stampRow");
const customNameInput = document.getElementById("customNameInput");
const changeQuoteBtn = document.getElementById("changeQuoteBtn");
const quoteControlText = document.getElementById("quoteControlText");
const swatchCopyRow = document.getElementById("swatchCopyRow");
const downloadBtn = document.getElementById("downloadBtn");
const downloadWheelBtn = document.getElementById("downloadWheelBtn");
const wheelExportBox = document.getElementById("wheelExportBox");
const aestheticCard = document.getElementById("aestheticCard");

const drapingPresetRow = document.getElementById("drapingPresetRow");
const wheelSeasonTag = document.getElementById("wheelSeasonTag");
const wheelRing = document.getElementById("wheelRing");
const colorWheelFrame = document.getElementById("colorWheelFrame");
const activeWheelCaption = document.getElementById("activeWheelCaption");
const drapingFaceImg = document.getElementById("drapingFaceImg");
const faceFilterOverlay = document.getElementById("faceFilterOverlay");
const facePlaceholder = document.getElementById("facePlaceholder");
const wheelMiniSwatches = document.getElementById("wheelMiniSwatches");
const filterBadgeText = document.getElementById("filterBadgeText");

function initDrapingPresets() {
  if (!drapingPresetRow) return;
  drapingPresetRow.innerHTML = "";
  Object.entries(WHEEL_PRESETS).forEach(([key, preset]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-chip" + (key === state.wheelPreset ? " active" : "");
    btn.dataset.preset = key;
    btn.textContent = preset.label.split(" · ")[0];
    drapingPresetRow.appendChild(btn);
  });
}

function buildMultiSliceGradient(colors) {
  const expanded = [];
  for (let i = 0; i < 24; i++) {
    expanded.push(colors[i % colors.length]);
  }
  const step = 360 / expanded.length;
  const stops = expanded.map((c, idx) => {
    const start = (idx * step).toFixed(2);
    const end = ((idx + 1) * step).toFixed(2);
    return `${c} ${start}deg ${end}deg`;
  });
  return `conic-gradient(from -90deg, ${stops.join(", ")})`;
}

function applyColorAnalysisFilter(preset) {
  const filterDef = COLOR_ANALYSIS_FILTERS[state.analysisFilter] || COLOR_ANALYSIS_FILTERS.daylight;
  const strength = state.filterStrength / 100;

  if (filterBadgeText) filterBadgeText.textContent = filterDef.label;
  const strengthValEl = document.getElementById("filterStrengthVal");
  if (strengthValEl) strengthValEl.textContent = `${state.filterStrength}%`;

  if (drapingFaceImg) {
    drapingFaceImg.style.filter = filterDef.css(strength);
  }

  if (!faceFilterOverlay) return;

  if (filterDef.overlayColorByPreset) {
    const baseHex = (preset && preset.colors && preset.colors[2]) || "#FF85AD";
    const r = parseInt(baseHex.slice(1, 3), 16) || 255;
    const g = parseInt(baseHex.slice(3, 5), 16) || 133;
    const b = parseInt(baseHex.slice(5, 7), 16) || 173;
    faceFilterOverlay.style.background = `rgba(${r}, ${g}, ${b}, ${(0.22 * strength).toFixed(2)})`;
  } else if (typeof filterDef.overlay === "function") {
    faceFilterOverlay.style.background = filterDef.overlay(strength);
  } else {
    faceFilterOverlay.style.background = filterDef.overlay || "transparent";
  }
}

function renderColorWheel() {
  const preset = WHEEL_PRESETS[state.wheelPreset] || WHEEL_PRESETS.clearWinter;
  const cols = preset.colors;

  if (wheelSeasonTag) wheelSeasonTag.textContent = preset.label.split(" · ")[0];
  if (wheelRing) wheelRing.style.backgroundImage = buildMultiSliceGradient(cols);
  if (activeWheelCaption) activeWheelCaption.textContent = preset.label;
  if (colorWheelFrame) colorWheelFrame.classList.toggle("shape-oval", state.wheelShape === "oval");

  if (drapingFaceImg) {
    drapingFaceImg.style.transform = `translate(${state.faceX}%, ${state.faceY}%) scale(${state.faceZoom / 100})`;
  }

  const zoomVal = document.getElementById("faceZoomVal");
  const xVal = document.getElementById("faceXVal");
  const yVal = document.getElementById("faceYVal");
  if (zoomVal) zoomVal.textContent = `${state.faceZoom}%`;
  if (xVal) xVal.textContent = `${state.faceX}%`;
  if (yVal) yVal.textContent = `${state.faceY}%`;

  applyColorAnalysisFilter(preset);

  if (state.faceSrc && drapingFaceImg) {
    drapingFaceImg.src = state.faceSrc;
    drapingFaceImg.style.display = "block";
    if (facePlaceholder) facePlaceholder.style.display = "none";
  }

  if (wheelMiniSwatches) {
    wheelMiniSwatches.innerHTML = "";
    cols.forEach((hex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "mini-dot-btn";
      dot.style.backgroundColor = hex;
      dot.title = hex;
      dot.addEventListener("click", () => copyHexValue(hex));
      wheelMiniSwatches.appendChild(dot);
    });
  }
}

const filterChipRow = document.getElementById("filterChipRow");
if (filterChipRow) {
  filterChipRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    state.analysisFilter = btn.dataset.filter;
    filterChipRow.querySelectorAll(".filter-chip").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderColorWheel();
  });
}

const filterStrengthRange = document.getElementById("filterStrengthRange");
if (filterStrengthRange) {
  filterStrengthRange.addEventListener("input", (e) => {
    state.filterStrength = Number(e.target.value);
    renderColorWheel();
  });
}

if (drapingPresetRow) {
  drapingPresetRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-chip");
    if (!btn) return;
    state.wheelPreset = btn.dataset.preset;
    drapingPresetRow.querySelectorAll(".preset-chip").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderColorWheel();
    showToast(WHEEL_PRESETS[state.wheelPreset].label);
  });
}

const wheelShapeToggle = document.getElementById("wheelShapeToggle");
if (wheelShapeToggle) {
  wheelShapeToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".opt-pill");
    if (!btn) return;
    state.wheelShape = btn.dataset.shape;
    wheelShapeToggle.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderColorWheel();
  });
}

const drapingUpload = document.getElementById("drapingUpload");
if (drapingUpload) {
  drapingUpload.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      state.faceSrc = ev.target.result;
      renderColorWheel();
    };
    reader.readAsDataURL(file);
  });
}

const drapingSyncBtn = document.getElementById("drapingSyncBtn");
if (drapingSyncBtn) {
  drapingSyncBtn.addEventListener("click", () => {
    const step1Img = document.getElementById("uploadedImage");
    if (step1Img && step1Img.src) {
      state.faceSrc = step1Img.src;
      renderColorWheel();
      showToast("Photo synced from Step 1!");
    } else {
      showToast("Upload a photo first · 먼저 사진을 올려주세요.");
    }
  });
}

const faceZoomRange = document.getElementById("faceZoomRange");
const faceXRange = document.getElementById("faceXRange");
const faceYRange = document.getElementById("faceYRange");

if (faceZoomRange) {
  faceZoomRange.addEventListener("input", (e) => {
    state.faceZoom = Number(e.target.value);
    renderColorWheel();
  });
}
if (faceXRange) {
  faceXRange.addEventListener("input", (e) => {
    state.faceX = Number(e.target.value);
    renderColorWheel();
  });
}
if (faceYRange) {
  faceYRange.addEventListener("input", (e) => {
    state.faceY = Number(e.target.value);
    renderColorWheel();
  });
}

if (downloadWheelBtn && wheelExportBox) {
  downloadWheelBtn.addEventListener("click", async () => {
    if (typeof html2canvas !== "function") {
      showToast("PNG exporter unavailable");
      return;
    }
    showToast("Saving Wheel PNG... · 휠 이미지 저장 중...");
    try {
      const canvas = await html2canvas(wheelExportBox, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff"
      });
      const link = document.createElement("a");
      link.download = `HueSoul_Wheel_${state.wheelPreset}_${state.analysisFilter}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Saved Wheel PNG! · 컬러 휠이 저장되었습니다!");
    } catch (err) {
      showToast("Wheel download failed · 다시 시도해 주세요.");
    }
  });
}

function initStampButtons() {
  if (!stampRow) return;
  stampRow.innerHTML = "";
  STAMP_OPTIONS.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stamp-btn" + (item.icon === state.stamp ? " active" : "");
    btn.dataset.stamp = item.icon;
    btn.innerHTML = `<span class="stamp-icon">${item.icon}</span><span class="stamp-label">${item.label}</span>`;
    stampRow.appendChild(btn);
  });
  const cardStamp = document.getElementById("cardStamp");
  if (cardStamp) cardStamp.textContent = state.stamp;
}

function initMBTIButtons() {
  if (!mbtiGrid) return;
  mbtiGrid.innerHTML = "";
  Object.keys(MBTI_DATA).forEach((type) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mbti-btn" + (type === state.mbti ? " active" : "");
    btn.dataset.mbti = type;
    btn.textContent = type;
    mbtiGrid.appendChild(btn);
  });
}

if (mbtiGrid) {
  mbtiGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".mbti-btn");
    if (!btn) return;
    state.mbti = btn.dataset.mbti;
    state.quoteIndex = 0;
    mbtiGrid.querySelectorAll(".mbti-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mbti === state.mbti);
    });
    renderAll();
  });
}

const genderToggle = document.getElementById("genderToggle");
if (genderToggle) {
  genderToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".gender-btn");
    if (!btn) return;
    state.gender = btn.dataset.gender;
    genderToggle.querySelectorAll(".gender-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderStyleGuide();
  });
}

const toneModeTabs = document.getElementById("toneModeTabs");
if (toneModeTabs) {
  toneModeTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-tab");
    if (!btn) return;
    const mode = btn.dataset.mode;
    toneModeTabs.querySelectorAll(".pill-tab").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    document.querySelectorAll(".mode-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `mode-${mode}`);
    });
    if (mode !== "ai") stopWebcam();
  });
}

const guideCategoryTabs = document.getElementById("guideCategoryTabs");
if (guideCategoryTabs) {
  guideCategoryTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-tab");
    if (!btn) return;
    state.guideCat = btn.dataset.cat;
    guideCategoryTabs.querySelectorAll(".pill-tab").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderStyleGuide();
  });
}

const seasonFullTabsEl = document.getElementById("seasonFullTabs");
if (seasonFullTabsEl) {
  seasonFullTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-tab");
    if (!btn) return;
    activeFullSeason = btn.dataset.season;
    seasonFullTabsEl.querySelectorAll(".pill-tab").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderSeasonFullPalette();
  });
}

function setTone(newTone, sourceLabel = "") {
  const lower = String(newTone).toLowerCase();
  const normalized = lower.includes("cool")
    ? "Cool"
    : lower.includes("warm")
    ? "Warm"
    : "Natural";

  if (state.tone === normalized && !sourceLabel) return;
  state.tone = normalized;
  document.querySelectorAll("#tonePillGroup .tone-chip").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.setTone === normalized);
  });

  if (sourceLabel) {
    showToast(`${sourceLabel}: ${normalized} Tone 적용됨`);
  }
  renderAll();
}

const tonePillGroup = document.getElementById("tonePillGroup");
if (tonePillGroup) {
  tonePillGroup.addEventListener("click", (e) => {
    const pill = e.target.closest(".tone-chip");
    if (!pill) return;
    setTone(pill.dataset.setTone);
  });
}

const quizAnswers = {};
const modeQuizEl = document.getElementById("mode-quiz");
if (modeQuizEl) {
  modeQuizEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".quiz-opts button");
    if (!btn) return;
    const group = btn.closest(".quiz-opts");
    const qId = group.dataset.q;
    group.querySelectorAll("button").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    quizAnswers[qId] = btn.dataset.tone;
  });
}

const calcQuizBtn = document.getElementById("calcQuizBtn");
if (calcQuizBtn) {
  calcQuizBtn.addEventListener("click", () => {
    const values = Object.values(quizAnswers);
    if (values.length < 4) {
      showToast("4개 문항을 모두 선택해 주세요! · Please answer all 4 questions.");
      return;
    }
    const counts = { Cool: 0, Warm: 0, Natural: 0 };
    values.forEach((v) => {
      counts[v] = (counts[v] || 0) + 1;
    });
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    setTone(best, "Quiz Result");
  });
}

const veinCardsBox = document.getElementById("veinCardsBox");
if (veinCardsBox) {
  veinCardsBox.addEventListener("click", (e) => {
    const card = e.target.closest(".vein-item");
    if (!card) return;
    veinCardsBox.querySelectorAll(".vein-item").forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");
    setTone(card.dataset.tone, "Vein Check");
  });
}

async function loadTMModel() {
  if (tmModel) return tmModel;
  if (typeof tmImage === "undefined" || !tmImage || typeof tmImage.load !== "function") {
    throw new Error("Teachable Machine library not loaded");
  }
  if (modelLoadPromise) return modelLoadPromise;

  const statusEl = document.getElementById("aiStatus");
  if (statusEl) statusEl.textContent = "Loading AI Model... · 모델 불러오는 중...";

  modelLoadPromise = tmImage
    .load(MODEL_URL + "model.json", MODEL_URL + "metadata.json")
    .then((loaded) => {
      tmModel = loaded;
      if (statusEl) statusEl.textContent = "Model Ready · 분석 완료";
      return loaded;
    })
    .catch((err) => {
      modelLoadPromise = null;
      throw err;
    });

  return modelLoadPromise;
}

function renderPredictions(predictions) {
  const barsContainer = document.getElementById("predictionBars");
  if (!barsContainer || !Array.isArray(predictions) || predictions.length === 0) return;

  barsContainer.innerHTML = "";
  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);

  sorted.forEach((p) => {
    const pct = Math.round(p.probability * 100);
    const row = document.createElement("div");
    row.className = "pred-row";
    row.innerHTML = `
      <span>${p.className}</span>
      <div class="pred-track"><div class="pred-fill" style="width:${pct}%"></div></div>
      <strong>${pct}%</strong>
    `;
    barsContainer.appendChild(row);
  });

  if (sorted[0]) {
    setTone(sorted[0].className);
    const statusEl = document.getElementById("aiStatus");
    if (statusEl) {
      statusEl.textContent = `AI Result: ${sorted[0].className} (${Math.round(sorted[0].probability * 100)}%)`;
    }
  }
}

const imageUpload = document.getElementById("imageUpload");
if (imageUpload) {
  imageUpload.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopWebcam();

    const imgEl = document.getElementById("uploadedImage");
    const mediaBox = document.getElementById("mediaBox");
    const statusEl = document.getElementById("aiStatus");
    if (mediaBox) mediaBox.style.display = "flex";
    if (!imgEl) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      imgEl.onload = async () => {
        if (isPredicting) return;
        isPredicting = true;
        try {
          const model = await loadTMModel();
          const preds = await model.predict(imgEl);
          renderPredictions(preds);
        } catch (err) {
          if (statusEl) {
            statusEl.textContent = "AI Error · 모델 로드 실패 (Quiz/Vein 모드를 이용해 보세요)";
          }
        } finally {
          isPredicting = false;
        }
      };

      imgEl.src = ev.target.result;
      imgEl.style.display = "block";

      if (!state.faceSrc) {
        state.faceSrc = ev.target.result;
        renderColorWheel();
      }
    };
    reader.readAsDataURL(file);
  });
}

const webcamBtn = document.getElementById("webcamBtn");
if (webcamBtn) {
  webcamBtn.addEventListener("click", async () => {
    const statusEl = document.getElementById("aiStatus");
    if (webcamStream) {
      stopWebcam();
      if (statusEl) statusEl.textContent = "Webcam Stopped · 웹캠 꺼짐";
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (statusEl) {
        statusEl.textContent = "Use localhost or HTTPS for Webcam · 웹캠은 localhost 또는 https 에서 작동합니다.";
      }
      return;
    }

    try {
      if (statusEl) statusEl.textContent = "Requesting camera... · 카메라 권한 요청 중...";
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 224, height: 224 },
        audio: false
      });

      webcamStream = stream;
      const uploadedImg = document.getElementById("uploadedImage");
      const mediaBox = document.getElementById("mediaBox");
      if (uploadedImg) uploadedImg.style.display = "none";
      if (mediaBox) mediaBox.style.display = "flex";

      const container = document.getElementById("webcamContainer");
      if (!container) return;
      container.innerHTML = "";

      const video = document.createElement("video");
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;
      container.appendChild(video);
      webcamVideo = video;

      webcamBtn.textContent = "Stop Webcam · 웹캠 끄기";

      let modelLoaded = false;
      try {
        await loadTMModel();
        modelLoaded = true;
      } catch (e) {
        modelLoaded = false;
      }

      if (statusEl) {
        statusEl.textContent = modelLoaded
          ? "Live Webcam Active · 웹캠 분석 중"
          : "Live Webcam On (AI model offline) · 웹캠 켜짐";
      }

      const captureCanvas = document.createElement("canvas");
      captureCanvas.width = 160;
      captureCanvas.height = 160;
      const ctx = captureCanvas.getContext("2d");

      function scheduleNextFrame() {
        if (!webcamStream || !webcamVideo) return;
        webcamTimerId = setTimeout(async () => {
          if (!webcamStream || !webcamVideo) return;
          if (!isPredicting && webcamVideo.readyState >= 2 && modelLoaded && tmModel && ctx) {
            isPredicting = true;
            try {
              ctx.save();
              ctx.translate(captureCanvas.width, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(webcamVideo, 0, 0, captureCanvas.width, captureCanvas.height);
              ctx.restore();
              const preds = await tmModel.predict(captureCanvas);
              renderPredictions(preds);
            } catch (err) {
              // Ignore single-frame prediction error so UI stays responsive
            } finally {
              isPredicting = false;
            }
          }
          scheduleNextFrame();
        }, 350);
      }

      scheduleNextFrame();
    } catch (err) {
      const isFileProtocol = window.location.protocol === "file:";
      if (statusEl) {
        statusEl.textContent = isFileProtocol
          ? "Blocked on file:// · Live Server (http://localhost) 로 열어주세요."
          : "Camera permission denied · 브라우저 카메라 권한을 허용해 주세요.";
      }
    }
  });
}

function stopWebcam() {
  if (webcamTimerId) {
    clearTimeout(webcamTimerId);
    webcamTimerId = null;
  }
  isPredicting = false;
  if (webcamStream) {
    webcamStream.getTracks().forEach((track) => track.stop());
    webcamStream = null;
  }
  webcamVideo = null;
  const container = document.getElementById("webcamContainer");
  if (container) container.innerHTML = "";
  if (webcamBtn) webcamBtn.textContent = "Webcam · 웹캠 켜기";
}

function updateCardClasses() {
  if (!aestheticCard) return;
  aestheticCard.className = `mood-card tpl-${state.template} font-${state.font}`;
}

const themeGrid = document.getElementById("themeGrid");
if (themeGrid) {
  themeGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".opt-pill");
    if (!btn) return;
    state.template = btn.dataset.tpl;
    themeGrid.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    updateCardClasses();
  });
}

if (stampRow) {
  stampRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".stamp-btn");
    if (!btn) return;
    state.stamp = btn.dataset.stamp;
    stampRow.querySelectorAll(".stamp-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.stamp === state.stamp);
    });
    const cardStamp = document.getElementById("cardStamp");
    if (cardStamp) cardStamp.textContent = state.stamp;
  });
}

const fontRow = document.getElementById("fontRow");
if (fontRow) {
  fontRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".opt-pill");
    if (!btn) return;
    state.font = btn.dataset.font;
    fontRow.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    updateCardClasses();
  });
}

if (customNameInput) {
  customNameInput.addEventListener("input", (e) => {
    state.customName = e.target.value.trim();
    renderAll();
  });
}

if (changeQuoteBtn) {
  changeQuoteBtn.addEventListener("click", () => {
    const list = MBTI_DATA[state.mbti].quotes;
    state.quoteIndex = (state.quoteIndex + 1) % list.length;
    renderAll();
  });
}

if (downloadBtn && aestheticCard) {
  downloadBtn.addEventListener("click", async () => {
    if (typeof html2canvas !== "function") {
      showToast("PNG exporter unavailable");
      return;
    }
    showToast("Generating PNG... · 이미지 생성 중...");
    try {
      const canvas = await html2canvas(aestheticCard, { scale: 2, useCORS: true });
      const link = document.createElement("a");
      link.download = `HueSoul_${state.tone}_${state.mbti}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Saved PNG! · 카드가 저장되었습니다!");
    } catch (err) {
      showToast("Download failed · 다시 시도해 주세요.");
    }
  });
}

function copyHexValue(hex, label = "") {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(hex).catch(() => {});
  }
  showToast(label ? `Copied ${label} (${hex})` : `Copied ${hex}`);
}

function renderAll() {
  const heroMoodText = document.getElementById("heroMoodText");
  if (heroMoodText) heroMoodText.textContent = `${state.tone} Tone × ${state.mbti}`;
  renderCard();
  renderStyleGuide();
}

function renderCard() {
  const mbtiInfo = MBTI_DATA[state.mbti];
  const toneGuide = STYLE_GUIDES[state.tone];
  const colors = TONE_PALETTES[state.tone][mbtiInfo.variant];
  const currentQuote = mbtiInfo.quotes[state.quoteIndex];

  const pb1 = document.getElementById("pb1");
  const pb2 = document.getElementById("pb2");
  const pb3 = document.getElementById("pb3");
  if (pb1) pb1.style.background = colors[0];
  if (pb2) pb2.style.background = colors[1];
  if (pb3) pb3.style.background = colors[2];

  const orb1 = document.getElementById("orb1");
  const orb2 = document.getElementById("orb2");
  const orb3 = document.getElementById("orb3");
  if (orb1) orb1.style.background = colors[0];
  if (orb2) orb2.style.background = colors[1];
  if (orb3) orb3.style.background = colors[2];

  const cardToneBadge = document.getElementById("cardToneBadge");
  const cardMbtiBadge = document.getElementById("cardMbtiBadge");
  const cardUserName = document.getElementById("cardUserName");
  const cardPersonaTitle = document.getElementById("cardPersonaTitle");
  const cardQuote = document.getElementById("cardQuote");
  const cardStyleSummary = document.getElementById("cardStyleSummary");
  const cardHexStrip = document.getElementById("cardHexStrip");

  if (cardToneBadge) cardToneBadge.textContent = `${state.tone.toUpperCase()} TONE`;
  if (cardMbtiBadge) cardMbtiBadge.textContent = state.mbti;
  if (cardUserName) cardUserName.textContent = state.customName || "Your Soul Hue";
  if (cardPersonaTitle) cardPersonaTitle.textContent = mbtiInfo.title;
  if (cardQuote) cardQuote.textContent = `"${currentQuote}"`;
  if (cardStyleSummary) cardStyleSummary.textContent = toneGuide.miniCardSummary;
  if (cardHexStrip) cardHexStrip.textContent = colors.join(" · ");
  if (quoteControlText) quoteControlText.textContent = currentQuote;

  if (swatchCopyRow) {
    swatchCopyRow.innerHTML = "";
    colors.forEach((hex) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "swatch-chip";
      chip.innerHTML = `<span class="swatch-color" style="background:${hex}"></span><span>${hex}</span>`;
      chip.addEventListener("click", () => copyHexValue(hex));
      swatchCopyRow.appendChild(chip);
    });
  }
}

function renderSampleLookCard(toneData, cat, gender) {
  const box = document.getElementById("sampleLookCard");
  if (!box) return;
  const genderSampleSet = toneData.lookSample[gender] || toneData.lookSample.female;
  const sample = genderSampleSet[cat];

  if (cat === "outfit") {
    const bottomArtwork =
      gender === "male"
        ? `<path d="M58 92 L100 92 L105 144 L82 144 L79 110 L76 144 L53 144 Z" fill="${sample.bottom}" fill-opacity="0.72" stroke="#352C35" stroke-width="1.7" stroke-linejoin="round"/>
           <line x1="79" y1="92" x2="79" y2="110" stroke="#352C35" stroke-width="1.3"/>`
        : `<path d="M60 92 L98 92 L116 138 Q79 144 42 138 Z" fill="${sample.bottom}" fill-opacity="0.72" stroke="#352C35" stroke-width="1.7" stroke-linejoin="round"/>
           <path d="M68 94 L62 138 M79 94 L79 140 M90 94 L96 138" stroke="#352C35" stroke-width="1.1" opacity="0.45"/>`;

    box.innerHTML = `
      <div class="sample-art-frame">
        <svg viewBox="0 0 158 158" xmlns="http://www.w3.org/2000/svg">
          <rect width="158" height="158" fill="#FFFFFF"/>
          <path d="M66 26 Q79 12 92 26" fill="none" stroke="#4A3F4A" stroke-width="1.7" stroke-linecap="round"/>
          <circle cx="79" cy="26" r="2.5" fill="none" stroke="#4A3F4A" stroke-width="1.5"/>
          <path d="M46 42 L65 34 Q79 43 93 34 L112 42 L126 70 L107 78 L99 58 L99 93 L59 93 L59 58 L51 78 L32 70 Z" fill="${sample.top}" fill-opacity="0.68" stroke="#352C35" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M65 34 L79 47 L93 34" fill="none" stroke="#352C35" stroke-width="1.4" stroke-linejoin="round"/>
          ${bottomArtwork}
          <rect x="112" y="106" width="28" height="26" rx="6" fill="${sample.accent}" fill-opacity="0.75" stroke="#352C35" stroke-width="1.6"/>
          <path d="M118 106 Q126 92 134 106" fill="none" stroke="#352C35" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="sample-look-info">
        <h4>${sample.title}</h4>
        <p>${sample.desc}</p>
        <div class="sample-color-pills">
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.top}','Top')"><span class="sample-pill-dot" style="background:${sample.top}"></span>${sample.top}</button>
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.bottom}','Bottom')"><span class="sample-pill-dot" style="background:${sample.bottom}"></span>${sample.bottom}</button>
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.accent}','Bag')"><span class="sample-pill-dot" style="background:${sample.accent}"></span>${sample.accent}</button>
        </div>
      </div>
    `;
  } else if (cat === "makeup") {
    box.innerHTML = `
      <div class="sample-art-frame">
        <svg viewBox="0 0 158 158" xmlns="http://www.w3.org/2000/svg">
          <rect width="158" height="158" fill="#FFFFFF"/>
          <!-- Lip tube icon (left) -->
          <rect x="30" y="96" width="24" height="36" rx="4" fill="#F3F4F6" stroke="#352C35" stroke-width="1.7"/>
          <line x1="30" y1="112" x2="54" y2="112" stroke="#352C35" stroke-width="1.4"/>
          <rect x="35" y="76" width="14" height="20" rx="2" fill="#E5E7EB" stroke="#352C35" stroke-width="1.6"/>
          <path d="M36 76 L36 52 Q42 42 49 48 L49 76 Z" fill="${sample.lip}" stroke="#352C35" stroke-width="1.6" stroke-linejoin="round"/>
          <!-- Blush compact icon (right) -->
          <ellipse cx="104" cy="96" rx="26" ry="22" fill="#FFF8F9" stroke="#352C35" stroke-width="1.7"/>
          <ellipse cx="104" cy="96" rx="18" ry="14" fill="${sample.blush}" fill-opacity="0.82" stroke="#352C35" stroke-width="1.4"/>
          <path d="M84 118 L124 118 Q120 128 104 128 Q88 128 84 118 Z" fill="#F3F4F6" stroke="#352C35" stroke-width="1.6"/>
          <!-- Eye shimmer swatch & sparkle -->
          <circle cx="72" cy="44" r="10" fill="${sample.eye}" fill-opacity="0.85" stroke="#352C35" stroke-width="1.5"/>
          <path d="M126 42 L129 49 L136 52 L129 55 L126 62 L123 55 L116 52 L123 49 Z" fill="${sample.blush}" stroke="#352C35" stroke-width="1.2" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="sample-look-info">
        <h4>${sample.title}</h4>
        <p>${sample.desc}</p>
        <div class="sample-color-pills">
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.lip}','Lip')"><span class="sample-pill-dot" style="background:${sample.lip}"></span>Lip ${sample.lip}</button>
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.blush}','Cheek')"><span class="sample-pill-dot" style="background:${sample.blush}"></span>Cheek ${sample.blush}</button>
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.eye}','Eye')"><span class="sample-pill-dot" style="background:${sample.eye}"></span>Eye ${sample.eye}</button>
        </div>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div class="sample-art-frame">
        <svg viewBox="0 0 158 158" xmlns="http://www.w3.org/2000/svg">
          <rect width="158" height="158" fill="#FFFFFF"/>
          <!-- Hair ribbon / bow icon (top-left) -->
          <path d="M44 52 L24 38 L28 66 Z" fill="${sample.hairHi}" fill-opacity="0.82" stroke="#352C35" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M56 52 L76 38 L72 66 Z" fill="${sample.hairHi}" fill-opacity="0.82" stroke="#352C35" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="50" cy="52" r="7" fill="${sample.hairMain}" stroke="#352C35" stroke-width="1.6"/>
          <!-- Hairbrush / paddle icon (center-right) -->
          <rect x="86" y="34" width="44" height="54" rx="16" fill="${sample.hairMain}" fill-opacity="0.78" stroke="#352C35" stroke-width="1.7"/>
          <rect x="92" y="40" width="32" height="42" rx="11" fill="#FFFDFC" stroke="#352C35" stroke-width="1.3"/>
          <circle cx="101" cy="50" r="2.2" fill="#352C35"/>
          <circle cx="115" cy="50" r="2.2" fill="#352C35"/>
          <circle cx="101" cy="61" r="2.2" fill="#352C35"/>
          <circle cx="115" cy="61" r="2.2" fill="#352C35"/>
          <circle cx="108" cy="72" r="2.2" fill="#352C35"/>
          <rect x="102" y="88" width="12" height="44" rx="6" fill="${sample.hairMain}" fill-opacity="0.85" stroke="#352C35" stroke-width="1.7"/>
          <!-- Color droplet & shine star -->
          <path d="M44 86 C44 86, 32 104, 32 113 A12 12 0 0 0 56 113 C56 104, 44 86, 44 86 Z" fill="${sample.hairHi}" fill-opacity="0.85" stroke="#352C35" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M74 114 L76.5 120 L83 122.5 L76.5 125 L74 131.5 L71.5 125 L65 122.5 L71.5 120 Z" fill="${sample.hairHi}" stroke="#352C35" stroke-width="1.2" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="sample-look-info">
        <h4>${sample.title}</h4>
        <p>${sample.desc}</p>
        <div class="sample-color-pills">
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.hairMain}','Hair Base')"><span class="sample-pill-dot" style="background:${sample.hairMain}"></span>Hair ${sample.hairMain}</button>
          <button type="button" class="sample-pill-badge" onclick="copyHexValue('${sample.hairHi}','Highlight')"><span class="sample-pill-dot" style="background:${sample.hairHi}"></span>Tone ${sample.hairHi}</button>
        </div>
      </div>
    `;
  }
}

function renderColorDotCards(containerEl, list) {
  if (!containerEl) return;
  containerEl.innerHTML = "";
  list.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-dot-card";
    btn.innerHTML = `
      <span class="color-dot-circle" style="background:${c.hex}"></span>
      <span class="color-dot-name">${c.name}</span>
      <span class="color-dot-hex">${c.hex}</span>
    `;
    btn.addEventListener("click", () => copyHexValue(c.hex, c.name));
    containerEl.appendChild(btn);
  });
}

function renderSeasonFullPalette() {
  const data = SEASON_FULL_PALETTES[activeFullSeason];
  if (!data) return;
  const descEl = document.getElementById("seasonFullDesc");
  const gridEl = document.getElementById("seasonFullGrid");
  if (descEl) descEl.textContent = data.desc;
  renderColorDotCards(gridEl, data.colors);
}

function renderStyleGuide() {
  const toneData = STYLE_GUIDES[state.tone];
  const genderPack = toneData[state.gender] || toneData.female;
  const catData = genderPack[state.guideCat];
  const vibe = MBTI_VIBE_TAGS[state.mbti] || "";

  const guideToneBadge = document.getElementById("guideToneBadge");
  const guideMbtiBadge = document.getElementById("guideMbtiBadge");
  const guideSummaryText = document.getElementById("guideSummaryText");

  if (guideToneBadge) guideToneBadge.textContent = toneData.badge;
  if (guideMbtiBadge) guideMbtiBadge.textContent = `${state.mbti} · ${vibe}`;
  if (guideSummaryText) guideSummaryText.textContent = catData.summary;

  renderSampleLookCard(toneData, state.guideCat, state.gender);

  const tints = ["tint-yellow", "tint-lavender", "tint-pink"];
  const rowsContainer = document.getElementById("guideListRows");
  if (rowsContainer) {
    rowsContainer.innerHTML = "";
    catData.rows.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = `routine-row ${tints[idx % tints.length]}`;
      row.innerHTML = `
        <span class="routine-num">${idx + 1}</span>
        <div class="routine-content">
          <strong>${item.title}</strong>
          <p>${item.desc}</p>
        </div>
        <span class="routine-check">OK</span>
      `;
      rowsContainer.appendChild(row);
    });
  }

  const makeupBlock = document.getElementById("makeupSwatchesBlock");
  const hairBlock = document.getElementById("hairSwatchesBlock");
  if (makeupBlock && hairBlock) {
    makeupBlock.style.display = state.guideCat === "makeup" || state.guideCat === "outfit" ? "block" : "none";
    hairBlock.style.display = state.guideCat === "hair" || state.guideCat === "outfit" ? "block" : "none";
  }
  renderColorDotCards(
    document.getElementById("makeupColorGrid"),
    MAKEUP_SHADE_PLATES[state.tone] || MAKEUP_SHADE_PLATES.Cool
  );
  renderColorDotCards(
    document.getElementById("hairColorGrid"),
    HAIR_SHADE_PLATES[state.tone] || HAIR_SHADE_PLATES.Cool
  );

  const plate = UNDERTONE_COLOR_PLATES[state.tone] || UNDERTONE_COLOR_PLATES.Cool;
  renderColorDotCards(document.getElementById("guideBestColors"), plate.best);
  renderColorDotCards(document.getElementById("guideWearColors"), plate.wear);
  renderColorDotCards(document.getElementById("guideAvoidColors"), plate.avoid);

  renderSeasonFullPalette();
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

const cardDateEl = document.getElementById("cardDate");
if (cardDateEl) cardDateEl.textContent = new Date().toISOString().slice(0, 10);

initStampButtons();
initMBTIButtons();
initDrapingPresets();
renderColorWheel();
renderAll();
