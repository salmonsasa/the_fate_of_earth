export type SdgCode = 'SDG7' | 'SDG13' | 'SDG14' | 'SDG15';

export interface SdgMeta {
  code: SdgCode;
  number: number;
  titleZh: string;
  titleEn: string;
  element: string;
  accentHex: string;
  surfaceHex: string;
  dilemma: string;
}

export interface TarotCard {
  id: string;
  arcanaNumber: string;
  nameZh: string;
  nameEn: string;
  sdg: SdgCode;
  imagePath?: string;
  svgMotif: 'sun' | 'balance' | 'star' | 'empress' | 'fool';
  keywords: string[];
  uprightMeaning: string;
  sdgOracle: string;
  realWorldFact: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SteleQuestion {
  id: string;
  steleTitle: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ProphecyModule {
  sdg: SdgCode;
  demonKingName: string;
  demonKingTitle: string;
  demonKingTaunt: string;
  articleTitle: string;
  articleSubtitle: string;
  articleSections: {
    heading: string;
    body: string;
  }[];
  steles: [SteleQuestion, SteleQuestion, SteleQuestion, SteleQuestion, SteleQuestion];
  isAiProphecy?: boolean;
  sourceNewsUrl?: string;
  sourceNewsTitle?: string;
  retrievedChunksCount?: number;
}

export interface AchievementDef {
  id: string;
  titleZh: string;
  description: string;
  badgeCode: string;
}

export interface GuardianTitle {
  id: string;
  sdg?: SdgCode;
  titleZh: string;
  titleEn: string;
  summary: string;
  blessing: string;
}

export interface WeeklyNewsItem {
  id: string;
  sdg: SdgCode;
  headline: string;
  source: string;
  dateLabel: string;
  summary: string;
  weeklyAction: string;
  pushBody: string;
  url: string;
  ragScore?: number;
}

export const TABLE_BACKDROP_IMAGE = '/src/assets/images/tarot_table_backdrop_1796019301252.jpg';
export const CARD_BACK_IMAGE = '/src/assets/images/card_back_sacred_1796019300974.jpg';
export const PROPHECY_CONCEPT_IMAGE = '/assets/aistudio/____________6893485b.jpeg';

export const SDG_METADATA: Record<SdgCode, SdgMeta> = {
  SDG7: {
    code: 'SDG7',
    number: 7,
    titleZh: '可負擔的潔淨能源',
    titleEn: 'Affordable and Clean Energy',
    element: '光輝與風動',
    accentHex: '#E5A33E',
    surfaceHex: '#2B2214',
    dilemma:
      '全球仍有數億人面臨能源貧窮，而傳統燃煤與化石燃料發電卻持續推升碳排放與空氣污染。如何在供電穩定、電價可負擔與再生能源轉型之間取得平衡，是當代迫切的課題。',
  },
  SDG13: {
    code: 'SDG13',
    number: 13,
    titleZh: '氣候行動',
    titleEn: 'Climate Action',
    element: '大氣與平衡',
    accentHex: '#46A38E',
    surfaceHex: '#132824',
    dilemma:
      '極端熱浪、乾旱與強降雨日趨頻繁，地球暖化正逼近 1.5°C 臨界防線，而承擔最少排放責任的脆弱社區卻承受最嚴重的氣候衝擊。',
  },
  SDG14: {
    code: 'SDG14',
    number: 14,
    titleZh: '保育海洋生態',
    titleEn: 'Life Below Water',
    element: '深海與潮汐',
    accentHex: '#4A96C4',
    surfaceHex: '#12222E',
    dilemma:
      '海洋吸收了過半溫室熱量卻飽受海水酸化、珊瑚白化、過度捕撈與塑膠微粒入侵之苦，海底食物網與沿海居民生計雙雙拉響警報。',
  },
  SDG15: {
    code: 'SDG15',
    number: 15,
    titleZh: '保育陸域生態',
    titleEn: 'Life on Land',
    element: '大地與森木',
    accentHex: '#6CA664',
    surfaceHex: '#172819',
    dilemma:
      '毀林開墾、道路切割棲地與外來種入侵正加速陸域生物多樣性流失，破壞了森林固碳能力與野生動物賴以為生的自然廊道。',
  },
};

export const TAROT_DECK: TarotCard[] = [
  {
    id: 'the-sun-sdg7',
    arcanaNumber: 'XIX',
    nameZh: '太陽',
    nameEn: 'The Sun',
    sdg: 'SDG7',
    imagePath: '/src/assets/images/card_sdg7_sun_1796019301607.jpg',
    svgMotif: 'sun',
    keywords: ['光明啟迪', '再生動能', '普及共享'],
    uprightMeaning:
      '「太陽」代表純淨能量綻放、清晰真相與希望新生。抽到此牌意味著你正站在能源轉型的朝陽之下，唯有透過智慧調度與資源共享，光熱才能平等照亮每個家戶。',
    sdgOracle:
      '對應 SDG 7「可負擔的潔淨能源」：陽光與風勢是大自然無條件賜予的禮物。推動太陽能、風力發電、節能效率與社區微電網，才能終結污染與能源貧窮。',
    realWorldFact:
      '太陽能與陸上風電的發電成本在過去十年大幅下降，已成為全球多數地區最經濟的新增電力來源。',
  },
  {
    id: 'planetary-balance-sdg13',
    arcanaNumber: 'XI',
    nameZh: '平衡與正義',
    nameEn: 'Planetary Balance',
    sdg: 'SDG13',
    imagePath: '/src/assets/images/card_sdg13_climate_1796019302107.jpg',
    svgMotif: 'balance',
    keywords: ['因果權衡', '氣候公義', '減緩調適'],
    uprightMeaning:
      '牌面描繪冰川與橡樹在天平兩端尋求平衡，象徵人類的每一次碳排與減碳抉擇，都在氣候系統中留下真實重量。正義要求我們以行動修復失衡的大地。',
    sdgOracle:
      '對應 SDG 13「氣候行動」：唯有同時推進「減緩排放（淨零碳排）」與「韌性調適（海綿城市、熱浪防護）」，才能守住地球的宜居邊界。',
    realWorldFact:
      '都市建築與交通占全球碳排放超過半數，大眾運輸與都市綠廊可大幅降低熱島效應與能耗。',
  },
  {
    id: 'the-star-sdg14',
    arcanaNumber: 'XVII',
    nameZh: '星星',
    nameEn: 'The Star',
    sdg: 'SDG14',
    imagePath: '/src/assets/images/card_sdg14_ocean_1796019302378.jpg',
    svgMotif: 'star',
    keywords: ['希望療癒', '清澈湧泉', '深海庇護'],
    uprightMeaning:
      '「星星」象徵希望與修復的泉源，守護者將星光淨水傾注回大海。抽到此牌代表歷經耗竭後的海洋療癒契機已至，謙卑傾聽潮汐，生命將再次蔚藍繁盛。',
    sdgOracle:
      '對應 SDG 14「保育海洋生態」：從拒絕一次性塑膠、選擇永續海鮮，到保護珊瑚礁與藍碳紅樹林，每一個陸地上的克制都在拯救深海生命。',
    realWorldFact:
      '珊瑚礁僅占海底面積不到 1%，卻孕育了全球超過四分之一的海洋物種。',
  },
  {
    id: 'the-empress-sdg15',
    arcanaNumber: 'III',
    nameZh: '女皇',
    nameEn: 'The Empress',
    sdg: 'SDG15',
    imagePath: '/src/assets/images/card_sdg15_land_1796019303114.jpg',
    svgMotif: 'empress',
    keywords: ['豐饒孕育', '菌根共生', '野性生機'],
    uprightMeaning:
      '「女皇」是大地母親與萬物共榮的象徵，樹冠庇護飛鳥與鹿群，地下菌根串聯起森林生命網。真正的繁榮並非掠奪，而是讓不同物種皆有安身之所。',
    sdgOracle:
      '對應 SDG 15「保育陸域生態」：守護原生複層林、搭建野生動物生態廊道與杜絕毀林產品，是守住地球生物多樣性的根本之道。',
    realWorldFact:
      '全球超過 80% 的陸域物種棲息在森林中，自然複層林的生態韌性遠高於單一樹種人工林。',
  },
];

export const FOOL_CARD: TarotCard = {
  id: 'the-fool-hint',
  arcanaNumber: '0',
  nameZh: '愚者',
  nameEn: 'The Fool',
  sdg: 'SDG7',
  svgMotif: 'fool',
  keywords: ['未知旅途', '純真試煉', '迷霧考驗'],
  uprightMeaning:
    '「愚者」象徵一切旅程的起點與未知的迷霧。在三牌提示占卜中抽到此牌，意味著神諭暫時緘默。',
  sdgOracle: '提示占卜中的干擾牌，選中愚者牌將無法獲得本題的刪去選項機會。',
  realWorldFact: '',
};

export const QUIZ_QUESTIONS: Record<SdgCode, QuizQuestion[]> = {
  SDG7: [
    {
      id: 'q7-1',
      question: 'SDG 7「可負擔的潔淨能源」的核心目標不包含下列哪一項？',
      options: [
        '確保所有人都能獲得現代化且價格合理的能源服務',
        '大幅提升全球再生能源在總能源結構中的佔比',
        '擴大補貼高污染燃煤電廠以維持無限量供電',
        '將全球能源效率的改善速率提高一倍',
      ],
      correctIndex: 2,
      explanation: 'SDG 7 強調普及、潔淨與提升能源效率，並鼓勵逐步淘汰低效化石燃料補貼。',
    },
    {
      id: 'q7-2',
      question: '什麼是社區推動的「公民電廠」最核心的永續價值？',
      options: [
        '讓居民共同出資參與屋頂光電並共享綠電收益與電網韌性',
        '強迫每戶必須改用柴油發電機作為備援',
        '將社區所有綠地鋪滿水泥蓋大型變電所',
        '只賣電給高耗能重工業而不回饋社區',
      ],
      correctIndex: 0,
      explanation: '公民電廠讓民眾成為能源轉型參與者，分散式電源也提高了社區防災電力韌性。',
    },
    {
      id: 'q7-3',
      question: '面對太陽能與風力發電具有「間歇性」（受日照與風況影響）的挑戰，最關鍵的配套技術是？',
      options: [
        '禁止在陰天或夜間使用任何家電',
        '搭配電池儲能系統與智慧電網調度（削峰填谷）',
        '把多餘電力直接排入大氣中消散',
        '全面關閉醫院與交通號誌電力',
      ],
      correctIndex: 1,
      explanation: '儲能設備與智慧電網能在綠電充沛時蓄電、尖峰或夜晚時釋放，穩定電力系統。',
    },
    {
      id: 'q7-4',
      question: '購買冷氣與冰箱等家電時，挑選下列哪一種標章最符合 SDG 7 節能原則？',
      options: [
        '能源效率第 1 級與節能標章的變頻機種',
        '能源效率第 5 級但外殼顏色鮮豔的機種',
        '完全沒有任何能耗測試標示的拼裝電器',
        '功率越大越好、無溫控功能的機種',
      ],
      correctIndex: 0,
      explanation: '能源效率分級中數字越小越省電，第 1 級變頻家電可節省超過三成長期電費。',
    },
    {
      id: 'q7-5',
      question: '下列哪一項屬於「能源貧窮（Energy Poverty）」的具體現象？',
      options: [
        '家庭電費支出佔所得過高，導致無力負擔足夠暖氣、冷氣或照明',
        '家中擁有太多太陽能行動電源',
        '辦公室忘記隨手關燈',
        '電動車充電站排隊十分鐘',
      ],
      correctIndex: 0,
      explanation: '能源貧窮指低收入家戶難以負擔安全清潔的用電與炊事能源，是 SDG 7 極欲消弭的困境。',
    },
    {
      id: 'q7-6',
      question: '關於「地熱發電」與「生質沼氣發電」，下列敘述何者正確？',
      options: [
        '兩者皆屬可提供 24 小時穩定基載電力的再生能源潛力來源',
        '兩者都只能在月球上運作',
        '沼氣發電必須燃燒大量原生煤炭才能啟動',
        '地熱發電比燃煤產生更多懸浮微粒',
      ],
      correctIndex: 0,
      explanation: '地熱與畜牧沼氣不像太陽能受限於晝夜，能提供穩定的再生基載電力。',
    },
    {
      id: 'q7-7',
      question: '建築物設計中，哪種做法最能從源頭減少空調用電？',
      options: [
        '強化外遮陽、通風採光設計與屋頂隔熱降溫',
        '四面全採用無隔熱單層玻璃且不裝窗簾',
        '把冷氣設定在 16°C 並全天開啟門窗',
        '將建築外牆全部塗成吸熱深黑色',
      ],
      correctIndex: 0,
      explanation: '被動式建築隔熱與遮陽能減少熱能進入室內，是最經濟的建築節能手段。',
    },
    {
      id: 'q7-8',
      question: '為減少隱形的「待機電力（吸血鬼電力）」浪費，哪個日常習慣最有效？',
      options: [
        '使用附獨立開關的延長線，長時間不用電視、電腦或充電器時切斷電源',
        '讓所有充電器插在插座上 24 小時保持微溫',
        '每天更換新的延長線',
        '把冰箱門微開以節省壓縮機啟動電流',
      ],
      correctIndex: 0,
      explanation: '待機電力約占家庭總用電 5% 至 10%，切斷獨立開關能輕鬆省電減碳。',
    },
    {
      id: 'q7-9',
      question: '為什麼偏遠地區推動「潔淨炊事爐具」對 SDG 7 很重要？',
      options: [
        '可取代室內燃燒木柴與煤塊，大幅降低婦幼吸入有毒濃煙的健康風險與砍伐壓力',
        '因為新爐具可以當作裝飾品拍照',
        '為了讓偏鄉多購買進口液化塑膠',
        '因為木柴燒起來沒有熱量',
      ],
      correctIndex: 0,
      explanation: '全球仍有數十億人依賴傳統生質燃料生火煮飯，潔淨炊事能挽救無數呼吸道健康。',
    },
    {
      id: 'q7-10',
      question: '在電網尖峰時段（例如傍晚 17:00–21:00）實施「需量反應 / 時間電價」的主要目的是？',
      options: [
        '引導用戶將洗衣、充電等高耗電行為移至離峰或綠電充沛時段，減少啟動高碳排備用電廠',
        '強迫所有人晚上提早睡覺',
        '讓電表轉速變快以增加電廠利潤',
        '鼓勵大家在尖峰時段同時開啟電暖器與冷氣',
      ],
      correctIndex: 0,
      explanation: '智慧移轉用電時間能有效降低尖峰負載，提高再生能源消納比例。',
    },
  ],
  SDG13: [
    {
      id: 'q13-1',
      question: '《巴黎協定》致力將全球平均氣溫升幅控制在工業化前水準以上幾度之內？',
      options: [
        '遠低於 2°C，並努力限制在 1.5°C 以內',
        '控制在 5°C 以內即可',
        '目標讓氣溫下降 10°C',
        '沒有設定任何溫度目標',
      ],
      correctIndex: 0,
      explanation: '科學界指出 1.5°C 與 2°C 之間存在珊瑚滅絕、極端熱浪與海平面上升的巨大風險差異。',
    },
    {
      id: 'q13-2',
      question: '下列哪一項屬於氣候行動中的「調適（Adaptation）」措施？',
      options: [
        '興建滯洪池、都市海綿綠廊與熱浪預警系統以降低極端天氣傷害',
        '全面淘汰燃煤改用太陽能發電',
        '把工廠遷往無人島繼續排碳',
        '停止發布任何氣象預報',
      ],
      correctIndex: 0,
      explanation: '「減緩（Mitigation）」是減少溫室氣體，「調適（Adaptation）」則是強化面對氣候衝擊的韌性。',
    },
    {
      id: 'q13-3',
      question: '為什麼「食物浪費」被視為嚴重的氣候問題？',
      options: [
        '廢棄食物在掩埋場腐敗會產生比二氧化碳暖化潛勢高數十倍的甲烷，且白費生產端碳排',
        '因為食物放在冰箱裡會讓冷氣停止運作',
        '只有進口海鮮才會產生碳足跡',
        '食物垃圾會立刻變成石油',
      ],
      correctIndex: 0,
      explanation: '全球約 8% 至 10% 的溫室氣體與食物損失及浪費有關，珍惜食物是最親民的氣候行動。',
    },
    {
      id: 'q13-4',
      question: '什麼是企業宣稱「碳中和」時最容易落入的「漂綠（Greenwashing）」陷阱？',
      options: [
        '自身不減碳，僅購買廉價或缺乏驗證的碳權並誇大環保形象',
        '公開完整的範疇一至三碳盤查數據並制定減量路徑',
        '將工廠屋頂全數改裝太陽光電',
        '導入循環包裝與低碳物流',
      ],
      correctIndex: 0,
      explanation: '真正的淨零路徑應遵循「先自身大幅減排，最後才抵換極難消除的殘餘排放」。',
    },
    {
      id: 'q13-5',
      question: '下列哪種都市地面設計最能緩解「都市熱島效應」並防範短時強降雨積水？',
      options: [
        '透水鋪面搭配多層次原生喬木綠帶與公園滯洪空間',
        '將所有公園改建為黑色柏油大型平面停車場',
        '把都市所有河川加蓋為地下箱涵',
        '只架設大量戶外噴霧電風扇而不種樹',
      ],
      correctIndex: 0,
      explanation: '透水鋪面與樹蔭蒸散作用能有效降溫並吸納暴雨逕流，打造韌性海綿城市。',
    },
    {
      id: 'q13-6',
      question: '個人日常飲食調整中，哪一項最有助於降低農業碳排放？',
      options: [
        '適度增加在地當季植物性飲食（蔬果、豆類），減少高碳排紅肉與空運食材消耗',
        '每餐只吃空運進口的精加工牛肉料理',
        '購買過度塑膠盒包裝的生鮮品',
        '把吃剩的飯菜直接丟進一般垃圾桶',
      ],
      correctIndex: 0,
      explanation: '反芻動物養殖產生大量甲烷且佔用土地，提升蔬食與在地飲食比例減碳效益顯著。',
    },
    {
      id: 'q13-7',
      question: '何謂「氣候正義（Climate Justice）」的核心精神？',
      options: [
        '氣候變遷的責任與衝擊並不對等，應優先保護受衝擊最深卻排碳最少的脆弱社群與世代',
        '只讓高所得國家享有防洪建設',
        '取消對發展中國家的綠能技術合作',
        '認為極端氣候與人類活動完全無關',
      ],
      correctIndex: 0,
      explanation: '海島國家、農漁民與低收入長者往往最脆弱，公正轉型確保沒有人被遺落。',
    },
    {
      id: 'q13-8',
      question: '比較通勤方式的每人每公里碳排放量，由低到高通常為何？',
      options: [
        '步行 / 單車 < 捷運與公車 < 共乘汽車 < 單人駕駛燃油汽車',
        '單人駕駛休旅車 < 捷運 < 單車',
        '國內短程飛機 < 步行 < 公車',
        '所有交通工具碳排完全相同',
      ],
      correctIndex: 0,
      explanation: '綠色運輸結合公共運輸能以最小能源消耗承載最多旅運需求。',
    },
    {
      id: 'q13-9',
      question: '「冰川融化」為什麼會形成地球暖化的「正回饋惡性循環」？',
      options: [
        '白色冰雪能反射大量陽光，融化後露出深色海水與陸地會吸收更多熱能，加速升溫',
        '冰川融化會讓太陽亮度降低一半',
        '融化的淡水會直接凍住赤道海域',
        '冰川底下藏有大量冷氣機',
      ],
      correctIndex: 0,
      explanation: '這就是反照率（Albedo）回饋效應，也是極區升溫速度比全球平均快上數倍的原因。',
    },
    {
      id: 'q13-10',
      question: '若想參與 SDG 13，青年與公民除了生活減碳外還能採取哪項具系統影響力的行動？',
      options: [
        '監督政府淨零政策、支持永續金融與環境教育，並在學校或職場推動減碳制度',
        '只在社群媒體轉發恐慌謠言而不查證',
        '拒絕對任何氣候議題投票或表達意見',
        '將舊衣服全部燒毀處理',
      ],
      correctIndex: 0,
      explanation: '個人生活改變結合公民倡議與制度參與，能放大集體氣候行動的槓桿效應。',
    },
  ],
  SDG14: [
    {
      id: 'q14-1',
      question: '為什麼科學家常說「海洋是地球抵抗暖化的最大緩衝器」？',
      options: [
        '海洋吸收了全球超過 90% 的過剩熱量與約四分之一的二氧化碳排放',
        '因為海水永遠不會蒸發或升溫',
        '因為魚類會把二氧化碳變成塑膠',
        '因為海底充滿人造冷卻管線',
      ],
      correctIndex: 0,
      explanation: '海洋吸收巨大熱能與碳排減緩了陸地升溫，但也因此付出海水升溫與酸化的代價。',
    },
    {
      id: 'q14-2',
      question: '「海洋酸化（Ocean Acidification）」主要對哪類海洋生物造成毀滅性衝擊？',
      options: [
        '珊瑚、貝類與浮游有孔蟲等需要碳酸鈣建構骨骼和外殼的生物',
        '只在陸地沙漠生活的蜥蜴',
        '塑膠漁網與保麗龍浮具',
        '深海海底熱泉的玄武岩',
      ],
      correctIndex: 0,
      explanation: '海水吸收過多二氧化碳形成碳酸，降低 pH 值並減少碳酸根離子，使貝類與珊瑚難以造殼。',
    },
    {
      id: 'q14-3',
      question: '在海鮮消費中，參考《永續海鮮指南》時哪項原則最正確？',
      options: [
        '選擇族群健康、低食物鏈層級、採用友善漁法（非底拖網）的在地當季海鮮',
        '專挑體型巨大、成長極慢的頂級野生掠食魚類與幼魚',
        '只要價格便宜就無視是否來自非法捕撈',
        '大量食用珊瑚礁觀賞魚種',
      ],
      correctIndex: 0,
      explanation: '優先選擇食物鏈底層與永續認證漁獲，可避免混獲與海洋食物網崩潰。',
    },
    {
      id: 'q14-4',
      question: '被稱為「幽靈漁具（Ghost Gear）」的海洋殺手是指什麼？',
      options: [
        '遺失或棄置在海中的漁網與陷阱，會持續纏繞窒息海龜、鯨豚與魚群長達數十年',
        '古代沉船上的木頭船槳',
        '潛水員用來拍照的水下相機',
        '海面上自然產生的泡沫',
      ],
      correctIndex: 0,
      explanation: '推動漁具實名制、可分解網具與海底覆網清除，是守護海洋生命的重要行動。',
    },
    {
      id: 'q14-5',
      question: '什麼是「藍碳（Blue Carbon）」生態系？',
      options: [
        '紅樹林、海草床與鹽沼等沿海植物生態系，具備極高的固碳與護岸能力',
        '把藍色染料倒入大海中',
        '海底石油鑽井平台',
        '人工填海造陸的水泥消波塊',
      ],
      correctIndex: 0,
      explanation: '海草床與紅樹林能將碳長久封存在濕地底泥中，固碳效率遠高於許多陸地森林。',
    },
    {
      id: 'q14-6',
      question: '前往珊瑚礁海域戲水或浮潛時，為什麼要選擇「海洋友善防曬乳」或穿長袖水母衣？',
      options: [
        '傳統防曬乳常見的 Oxybenzone 等化學成分會毒害珊瑚幼蟲並加劇珊瑚白化',
        '因為海洋友善防曬乳會發光吸引鯊魚',
        '為了讓海水變成乳白色',
        '水母衣可以幫助遊客踩踏珊瑚不痛',
      ],
      correctIndex: 0,
      explanation: '物理遮蔽（防曬衣帽）搭配無毒成分防曬乳，能大幅減少化學物質對礁區生態的傷害。',
    },
    {
      id: 'q14-7',
      question: '全球海洋永續聯盟推動的「30x30 目標」指的是什麼？',
      options: [
        '於 2030 年前將全球至少 30% 的海洋與陸域納入有效保護區範圍',
        '規定漁船每天只能出港 30 分鐘',
        '到 2030 年全面停止所有海上貨運',
        '將海水鹽度提高 30%',
      ],
      correctIndex: 0,
      explanation: '建立連通的海洋保護區（MPA）能形成種源外溢效應，讓周邊漁業資源一起恢復。',
    },
    {
      id: 'q14-8',
      question: '為什麼河川與陸地上的微塑膠最終多半會進入海洋？',
      options: [
        '雨水沖刷、洗衣人造纖維排水與道路輪胎磨損微粒皆透過水系匯流入海並進入食物鏈',
        '因為魚類會主動爬上岸搬運塑膠',
        '塑膠只會在高空中蒸發消失',
        '海洋自己會生產合成塑膠',
      ],
      correctIndex: 0,
      explanation: '減用一次性塑膠、安裝洗衣機微纖維濾網與落實源頭減廢，才能截斷塑膠入海路徑。',
    },
    {
      id: 'q14-9',
      question: '「底拖網（Bottom Trawling）」漁法對海洋生態最大的爭議是什麼？',
      options: [
        '沉重網具沿海底拖行，如同推土機般刮除珊瑚與底棲棲地並造成極高比例混獲',
        '網眼太大導致完全捕不到任何魚',
        '只能捕捉漂浮在海面的垃圾',
        '僅限於夜間靜音操作而不會碰到海底',
      ],
      correctIndex: 0,
      explanation: '禁止敏感棲地底拖作業並轉型選擇性漁法，是復育底棲生態的關鍵。',
    },
    {
      id: 'q14-10',
      question: '河川中上游過度使用化學肥料，為什麼會導致河口與近海出現「海洋死亡區（Dead Zone）」？',
      options: [
        '過多氮磷營養鹽流向大海引發藻華優養化，藻類死後分解耗盡水中溶氧使魚蝦窒息',
        '肥料會讓海水結成冰塊',
        '肥料能讓珊瑚礁長得太快而擋住陽光',
        '魚類吃太多肥料後飛出水面',
      ],
      correctIndex: 0,
      explanation: '陸海相連，推動農業合理施肥與污水處理，正是拯救近海缺氧區的上游解方。',
    },
  ],
  SDG15: [
    {
      id: 'q15-1',
      question: '為什麼「單一樹種人工造林」在生態價值上無法完全取代「天然原生複層林」？',
      options: [
        '單一樹種缺乏樹冠層次與多樣食源，難以支撐豐富的昆蟲、鳥類與菌根生物多樣性',
        '因為單一樹種不會進行光合作用',
        '因為原生林的樹幹都是金屬做的',
        '人工林完全不能吸收任何水分',
      ],
      correctIndex: 0,
      explanation: '混合原生喬木、灌木與地被植物才能構築完整的森林生態系與抗災韌性。',
    },
    {
      id: 'q15-2',
      question: '道路建設切割野生動物棲地時，哪一種工程與生態設施最能減少「路殺（Roadkill）」？',
      options: [
        '建置植被綠化的高架生態廊道或地下動物通行涵洞，並搭配引導圍網與夜間減速',
        '沿整條公路設置高亮度探照燈24小時直射森林',
        '把路旁的森林全部砍光變成空地',
        '在路邊大量放置廚餘餵食野生動物',
      ],
      correctIndex: 0,
      explanation: '立體生態廊道能重新縫合破碎棲地，讓石虎、穿山甲等物種安全通行並維持基因交流。',
    },
    {
      id: 'q15-3',
      question: '採購木製品與紙製品時，認明哪個國際驗證標章有助於防止熱帶雨林非法砍伐？',
      options: [
        'FSC（森林管理委員會）永續林業驗證或高比例再生紙標章',
        '沒有任何來源標示的超低價散裝木炭',
        '標示來自原始保護區盜伐的珍稀木材',
        '一次性不可分解塑膠合成紙',
      ],
      correctIndex: 0,
      explanation: 'FSC 驗證確保林木採伐符合生態保護、原住民權益與永續輪伐標準。',
    },
    {
      id: 'q15-4',
      question: '在森林與植物根系下方默默運作的「菌根真菌網路（Mycorrhizal Network）」有什麼功用？',
      options: [
        '協助樹木吸收礦物質與水分，並在不同林木之間傳遞養分與病蟲害預警訊號',
        '專門毒死所有健康的成年大樹',
        '把土壤變成堅硬的花崗岩',
        '只存在於塑膠花盆裡',
      ],
      correctIndex: 0,
      explanation: '健康土壤中的菌根網路被譽為「森林的網際網路」，是陸域碳匯與林木共生的根基。',
    },
    {
      id: 'q15-5',
      question: '為什麼「外來入侵種（Invasive Species）」是全球生物多樣性流失的主要威脅之一？',
      options: [
        '缺乏天敵制衡下迅速搶佔資源與棲地，排擠甚至滅絕當地原生動植物',
        '因為外來種只會吃空氣維生',
        '外來種能自動改善所有生態系的平衡',
        '外來種只在冬季存活一天',
      ],
      correctIndex: 0,
      explanation: '不隨意棄養異域寵物、不亂放生並協助移除入侵植物，是守護原生生態的重要行動。',
    },
    {
      id: 'q15-6',
      question: '保護蜜蜂、蝴蝶與食蚜蠅等「授粉昆蟲」對人類糧食安全有何關鍵意義？',
      options: [
        '全球超過四分之三的糧食與蔬果作物依賴動物授粉，缺少授粉者將引發糧食危機',
        '昆蟲能直接把沙子變成稻米',
        '授粉昆蟲只影響觀賞用塑膠花',
        '所有農作物都只靠人類手工用毛筆授粉',
      ],
      correctIndex: 0,
      explanation: '減少劇毒農藥（如新菸鹼類）並保留農田邊緣野花綠帶，能拯救授粉者族群。',
    },
    {
      id: 'q15-7',
      question: '實踐「無痕山林（Leave No Trace）」健行原則時，下列哪個行為是正確的？',
      options: [
        '行走於既有步道不踩踏草坡，將所有垃圾、果皮與衛生紙全數帶下山',
        '把水果皮丟在草叢裡當作野生動物零食',
        '在千年神木樹皮上刻字留念',
        '為了拍照而將步道旁的稀有蘭花連根拔起帶回家',
      ],
      correctIndex: 0,
      explanation: '果皮在高海拔低溫分解慢且會改變動物覓食習性並引來路殺風險，自己帶來的物資應全數帶走。',
    },
    {
      id: 'q15-8',
      question: '保護森林中的「枯立木與倒木（Deadwood）」為什麼也是保育工作的一環？',
      options: [
        '枯木提供啄木鳥築巢、甲蟲幼蟲棲息及真菌分解養分回歸土壤的微棲地',
        '因為枯木看起來比較整齊對稱',
        '為了方便遊客隨時生火烤肉',
        '枯木可以阻擋所有雨水滲入地下',
      ],
      correctIndex: 0,
      explanation: '自然森林裡「死亡的木材」其實養活了高達三分之一以上的森林物種。',
    },
    {
      id: 'q15-9',
      question: '什麼是「里山倡議（Satoyama Initiative）」追求的理想地景模式？',
      options: [
        '透過友善農法與社區共管，達成人類農業生產與淺山野生動物和諧共生的複合生態系',
        '將所有農民遷離鄉村並用高牆封鎖整座山脈',
        '把整座淺山開發成超高密度工業科學園區',
        '只保留高海拔雪線以上區域，放棄平地與淺山生態',
      ],
      correctIndex: 0,
      explanation: '淺山丘陵是人類與野生動物交會最頻繁的地帶，友善耕作能創造雙贏的庇護棲地。',
    },
    {
      id: 'q15-10',
      question: '關於「土地劣化與沙漠化」的防治，下列哪項做法最符合 SDG 15 精神？',
      options: [
        '推動覆蓋作物、輪牧休耕與原生抗旱灌木固沙，恢復土壤有機質與保水力',
        '抽取超量深層地下水灌溉高耗水作物直到水井乾涸',
        '砍光剩餘防風林擴大裸露耕地面積',
        '用工業廢水直接澆灌農田',
      ],
      correctIndex: 0,
      explanation: '覆蓋植物與有機質能讓土壤像海綿般留住水分，是逆轉土地荒漠化的根本之道。',
    },
  ],
};

export const PROPHECY_MODULES: Record<SdgCode, ProphecyModule> = {
  SDG7: {
    sdg: 'SDG7',
    demonKingName: '過載與黑煙魔君',
    demonKingTitle: '化石燃煤與潔淨能源失衡的化身',
    demonKingTaunt: '「黑煙熔爐正全速運轉！在你們找到潔淨電網的解答前，先試著承受過載的轟鳴吧！」',
    articleTitle: '神諭典籍：陽光與風的平價電網革命（SDG 7）',
    articleSubtitle: '請細讀以下潔淨能源專論，五座命運立碑的答案皆隱藏於字裡行間。',
    articleSections: [
      {
        heading: '一、從集中燃煤走向分散式公民電廠',
        body: '傳統大型電廠依賴遠距輸電，不僅線路損耗高，一旦遭遇天災斷線便容易大面積停電。現代能源轉型透過「社區微電網」與「公民電廠」，讓家戶屋頂成為發電節點；根據國際再生能源署（IRENA）統計，太陽能光電的度電成本在十年間已大幅下降約 89%，成為史上最平價的新增電力來源。',
      },
      {
        heading: '二、儲能系統與虛擬電廠的調度智慧',
        body: '再生能源常面臨日落無光或無風時段的挑戰，解方在於「電化學儲能電池」與「虛擬電廠（VPP）」。虛擬電廠能將分散在城市各處的儲能櫃、電動車電池與智慧家電透過雲端聚合，在傍晚用電尖峰時釋放電能，實現「削峰填谷」並取代高污染的燃氣備載機組。',
      },
      {
        heading: '三、能源效率優先與消除能源貧窮',
        body: '「省下一度電，比多發一度電更乾淨。」建築外殼隔熱遮陽加上一級能效變頻設備，可減少超過 35% 建築能耗。同時，推動節能補助與潔淨炊事爐具，能協助低收入與偏鄉家庭脫離「能源貧窮」，確保每個人都能以合理價格享有安全電力。',
      },
    ],
    steles: [
      {
        id: 'stele-7-1',
        steleTitle: '第一座立碑 · 成本之銘',
        question: '文章中指出，太陽能光電的度電成本在過去十年間已大幅下降約多少比例？',
        options: ['約 15%', '約 45%', '約 89%', '完全沒有下降'],
        correctIndex: 2,
        hint: '提示：看第一段關於國際再生能源署（IRENA）的數據，接近九成的降幅。',
        explanation: '太陽能光電成本十年間下降約 89%，使其在多數地區比新建燃煤電廠更具價格競爭力。',
      },
      {
        id: 'stele-7-2',
        steleTitle: '第二座立碑 · 聚合之銘',
        question: '能將分散各地的儲能櫃、電動車與智慧家電聚合成統一調度電源的技術稱為什麼？',
        options: ['虛擬電廠（VPP）', '深層鑽井廠', '柴油併聯器', '人工造雨塔'],
        correctIndex: 0,
        hint: '提示：第二段提到三個英文縮寫為 VPP 的雲端聚合調度技術。',
        explanation: '虛擬電廠（VPP）能靈活聚合分散式電源與儲能，大幅強化電網韌性。',
      },
      {
        id: 'stele-7-3',
        steleTitle: '第三座立碑 · 韌性之銘',
        question: '相較於遠距輸電的傳統集中電廠，為什麼「社區微電網」較不易發生全區大停電？',
        options: [
          '因為微電網只在冬天發電',
          '因為在地屋頂發電與儲能可減少線路損耗並在斷網時獨立供電',
          '因為微電網完全不使用任何電線',
          '因為微電網限制居民每天只能用電一小時',
        ],
        correctIndex: 1,
        hint: '提示：第一段對比了集中輸電損耗與社區屋頂節點在天災時的優勢。',
        explanation: '分散式微電網縮短電力輸送距離並可在外部主電網故障時孤島運轉維持基本民生電力。',
      },
      {
        id: 'stele-7-4',
        steleTitle: '第四座立碑 · 節能之銘',
        question: '文章提到透過建築隔熱遮陽搭配一級能效變頻設備，最高可減少超過多少比例的建築能耗？',
        options: ['超過 5%', '超過 35%', '超過 99%', '無法減少能耗'],
        correctIndex: 1,
        hint: '提示：請回想第三段「省下一度電，比多發一度電更乾淨」後面的具體百分比。',
        explanation: '提升建築熱隔絕與設備能源效率可減輕超過 35% 負載，讓再生能源更快滿足需求。',
      },
      {
        id: 'stele-7-5',
        steleTitle: '第五座立碑 · 共融之銘',
        question: '推動節能補助與潔淨炊事爐具，最終希望能協助偏鄉與脆弱家戶脫離哪一種困境？',
        options: ['能源貧窮', '交通塞車', '數位遊戲沉迷', '高空缺氧'],
        correctIndex: 0,
        hint: '提示：第三段結尾提到的兩個字＋「貧窮」，也是 SDG 7「可負擔」的核心關懷。',
        explanation: '潔淨且平價的能源是健康與教育平權的基礎，終結能源貧窮才能真正落實永續。',
      },
    ],
  },
  SDG13: {
    sdg: 'SDG13',
    demonKingName: '極端天災魔君',
    demonKingTitle: '熔岩灼熱與冰封暴風的雙生元素魔王',
    demonKingTaunt: '「烈焰與極寒同時失控！若無法在天平傾斜前讀懂氣候典籍，誰也逃不過極端天災！」',
    articleTitle: '神諭典籍：守住 1.5°C 防線的雙軌氣候行動（SDG 13）',
    articleSubtitle: '請細讀以下氣候科學與調適專論，找出破解五座立碑的關鍵線索。',
    articleSections: [
      {
        heading: '一、迫在眉睫的 1.5°C 臨界點與反照率回饋',
        body: '《巴黎協定》致力將地球升溫限制在 1.5°C 以內，因為超過此門檻將觸發連鎖「臨界點」。例如極地海冰融化後，原本高反照率的白色冰面變成深色吸熱海水，形成越暖越融的「正回饋效應」，讓北極升溫速度達到全球平均的四倍以上。',
      },
      {
        heading: '二、減緩與調適並行的海綿降溫城市',
        body: '都市是氣候行動的核心戰場。除了全面轉向低碳運輸與建築淨零外，許多城市透過「自然為本解方（NbS）」打造海綿綠廊：以透水鋪面取代純柏油、串聯遮蔭喬木與滯洪公園，實測可讓街道地表溫度降低 3 至 5°C，並吸納暴雨避免淹水。',
      },
      {
        heading: '三、甲烷短期制動與餐桌減碳力量',
        body: '除了二氧化碳，甲烷在 20 年尺度內的暖化潛勢高達二氧化碳的 80 倍以上，主要來自化石燃料逸散、反芻畜牧與掩埋場廚餘。減少食物浪費並提升在地植物性飲食比例，加上優先「自身減碳、最後才進行高品質碳移除抵換」，才能避免漂綠陷阱。',
      },
    ],
    steles: [
      {
        id: 'stele-13-1',
        steleTitle: '第一座立碑 · 極區之銘',
        question: '根據文章說明，為什麼極地海冰融化會導致北極升溫速度達到全球平均的四倍以上？',
        options: [
          '白色冰面消失露出深色吸熱海水，產生反照率降低的正回饋效應',
          '海冰融化會吸引太陽靠近地球',
          '海底火山在融冰後全部噴發',
          '因為企鵝停止在冰上行走',
        ],
        correctIndex: 0,
        hint: '提示：第一段提到「反照率」與深色海水吸熱造成的連鎖機制。',
        explanation: '白色冰雪能反射太陽輻射，一旦融化露出的深色海水大量吸熱，便加速區域暖化。',
      },
      {
        id: 'stele-13-2',
        steleTitle: '第二座立碑 · 降溫之銘',
        question: '文章指出城市採用透水鋪面、遮蔭喬木與滯洪公園等「自然為本解方」，實測可讓街道地表溫度降低幾度？',
        options: ['0.1°C', '3 至 5°C', '25°C', '完全無法降溫'],
        correctIndex: 1,
        hint: '提示：回憶第二段介紹海綿綠廊時所提到的實測降溫區間。',
        explanation: '植物蒸散與樹蔭遮蔽能顯著消減柏油蓄熱，實測降溫達 3 至 5°C。',
      },
      {
        id: 'stele-13-3',
        steleTitle: '第三座立碑 · 氣體之銘',
        question: '甲烷在 20 年尺度內的暖化潛勢約為二氧化碳的幾倍以上，成為短期氣候剎車關鍵？',
        options: ['2 倍', '10 倍', '80 倍以上', '與二氧化碳完全相同'],
        correctIndex: 2,
        hint: '提示：第三段開頭提到的強烈短期溫室氣體倍數，是一個相當驚人的二位數。',
        explanation: '甲烷雖在大氣停留時間較短，但 20 年內增溫效應超過二氧化碳 80 倍，削減甲烷能迅速降溫。',
      },
      {
        id: 'stele-13-4',
        steleTitle: '第四座立碑 · 真實之銘',
        question: '為避免落入「漂綠（Greenwashing）」陷阱，文章建議的正確淨零優先順序為何？',
        options: [
          '不減排直接買最便宜的碳權',
          '優先自身大幅減碳，最後才以高品質碳移除抵換殘餘排放',
          '停止公開所有碳盤查數據',
          '把排碳工廠移往海外就算完成淨零',
        ],
        correctIndex: 1,
        hint: '提示：閱讀第三段最後一句關於「自身減碳」與「殘餘排放」的原則。',
        explanation: '減排永遠優先於抵換，唯有從能源、製程與消費切實減量才具備氣候實質貢獻。',
      },
      {
        id: 'stele-13-5',
        steleTitle: '第五座立碑 · 餐桌之銘',
        question: '下列哪一項日常行動同時能抑制甲烷產生並減少生產端碳排？',
        options: [
          '每天購買雙倍份量餐點吃不完就丟棄',
          '減少食物浪費並提高在地植物性飲食比例',
          '全部改用空運冷凍肉品',
          '將廚餘與塑膠一起掩埋',
        ],
        correctIndex: 1,
        hint: '提示：第三段點出掩埋場廚餘與反芻畜牧正是甲烷主要來源之一。',
        explanation: '惜食與多蔬食直接切斷食物浪費鏈與高排放畜牧需求，是人人可行的氣候行動。',
      },
    ],
  },
  SDG14: {
    sdg: 'SDG14',
    demonKingName: '潮汐與珊瑚女神',
    demonKingTitle: '深海珊瑚與水母潮汐的威嚴試煉者',
    demonKingTaunt: '「傾聽海潮的哀鳴與珊瑚的呼喚吧——唯有真正理解海洋的人，方能通過五座深藍立碑的考驗！」',
    articleTitle: '神諭典籍：30x30 蔚藍庇護與藍碳修復之路（SDG 14）',
    articleSubtitle: '請細讀以下海洋保育專論，破解大魔王設下的五道深海謎題。',
    articleSections: [
      {
        heading: '一、吸收九成熱量的深藍代價：酸化與白化',
        body: '海洋吸收了地球過剩熱量的 90% 以上，並吸納約四分之一人類排放的二氧化碳，卻也因此導致海水升溫與「海洋酸化」。當海水中碳酸鈣飽和度下降，珊瑚蟲與貝類便難以構築骨骼；此外，僅占海底面積不到 1% 的珊瑚礁卻支撐了全球 25% 的海洋生物棲息。',
      },
      {
        heading: '二、藍碳綠洲與 30x30 海洋保護區外溢效應',
        body: '沿海的紅樹林、海草床與鹽沼被稱為「藍碳生態系」，其單位面積的長效固碳能力可達熱帶雨林的 4 至 10 倍，且能吸收 70% 風暴巨浪能量。國際《全球公海條約》正推進於 2030 年前保護全球 30% 海域（30x30），保護區內的魚群繁殖後會「外溢」至周邊漁場，讓生態與漁業雙贏。',
      },
      {
        heading: '三、截斷幽靈漁具、化學防曬與上游氮磷污染',
        body: '海洋危機多半源自陸地與不當漁法：棄置的「幽靈漁具」持續纏繞海龜，刮除海床的底拖網摧毀海底森林；傳統防曬乳中的二苯甲酮（Oxybenzone）會毒害珊瑚幼蟲；河川帶來的過量農藥與化肥營養鹽則會在河口引發藻華耗氧，形成魚蝦窒息的「海洋死亡區」。',
      },
    ],
    steles: [
      {
        id: 'stele-14-1',
        steleTitle: '第一座立碑 · 珊瑚之銘',
        question: '珊瑚礁僅占全球海底面積不到 1%，卻支撐了大約多少比例的海洋生物棲息？',
        options: ['1%', '5%', '25%（約四分之一）', '99%'],
        correctIndex: 2,
        hint: '提示：第一段結尾指出珊瑚礁猶如海洋中的熱帶雨林，比例達四分之一。',
        explanation: '珊瑚礁維繫超過四分之一海洋物種的繁衍與覓食，一旦白化崩潰將衝擊整條海洋食物鏈。',
      },
      {
        id: 'stele-14-2',
        steleTitle: '第二座立碑 · 藍碳之銘',
        question: '紅樹林與海草床等「藍碳生態系」的單位面積長效固碳能力，可達熱帶雨林的幾倍？',
        options: ['0.1 倍', '4 至 10 倍', '與沙漠完全相同', '無法固碳'],
        correctIndex: 1,
        hint: '提示：第二段開頭提到藍碳與熱帶雨林的固碳能力倍數比較。',
        explanation: '海草床與紅樹林厭氧底泥能將碳封存數百年至數千年，是極為高效的海洋碳匯。',
      },
      {
        id: 'stele-14-3',
        steleTitle: '第三座立碑 · 庇護之銘',
        question: '為什麼劃設完全禁捕的「海洋保護區」反而能幫助周邊漁民增加漁獲？',
        options: [
          '因為保護區內的魚群休養生息繁衍後，會產生「外溢效應」游向周邊漁場',
          '因為魚群會變成兩棲類爬上陸地',
          '因為保護區會自動產生塑膠餌料',
          '因為漁民被允許在保護區內使用炸藥捕魚',
        ],
        correctIndex: 0,
        hint: '提示：第二段後半提到一個形容魚群往外擴散的關鍵詞：「OO效應」。',
        explanation: '保護區成為魚群育嬰室，成熟個體與魚卵外溢能永續補充周邊海域資源。',
      },
      {
        id: 'stele-14-4',
        steleTitle: '第四座立碑 · 防曬之銘',
        question: '文章點名哪一種常見於傳統防曬乳的化學成分，即使微量也會毒害珊瑚幼蟲與加劇白化？',
        options: ['純淨海鹽', '二苯甲酮（Oxybenzone）', '維生素 C', '天然海藻膠'],
        correctIndex: 1,
        hint: '提示：第三段括號中提到的化學成分名稱，英文開頭為 Oxybenzone。',
        explanation: '改用物理防曬水母衣或無害成分防曬品，是海邊戲水最直接的護海行動。',
      },
      {
        id: 'stele-14-5',
        steleTitle: '第五座立碑 · 河口之銘',
        question: '陸地農田過量氮磷肥料隨河川入海後，為什麼會形成「海洋死亡區」？',
        options: [
          '引發藻華優養化並在腐敗分解時耗盡水中溶氧，導致魚蝦窒息',
          '肥料把海水染色成不透明黑色',
          '肥料會立刻凍結成冰層',
          '肥料吸引外星飛船降落海中',
        ],
        correctIndex: 0,
        hint: '提示：第三段最後一句說明了營養鹽、藻華與水中「溶氧」的因果關係。',
        explanation: '從源頭減少化肥溢流與加強生活污水處理，能有效讓缺氧河口重現生機。',
      },
    ],
  },
  SDG15: {
    sdg: 'SDG15',
    demonKingName: '林野與大地女神',
    demonKingTitle: '古木藤蔓與晶體種子的森林試煉者',
    demonKingTaunt: '「森之脈絡仍在等待被縫合……躲在石碑後傾聽大地低語，證明你們守護生命的決心吧！」',
    articleTitle: '神諭典籍：縫合破碎棲地的生命網路（SDG 15）',
    articleSubtitle: '請細讀以下陸域生態專論，收集解答五座大地立碑的智慧。',
    articleSections: [
      {
        heading: '一、不只是樹木：地下菌根與枯木微棲地',
        body: '全球超過 80% 的陸域物種仰賴森林生存。真正的健康森林並非整齊劃一的單一人工經濟林（常因物種單調被稱為「綠色沙漠」），而是包含原生複層樹冠、枯立木微棲地與地下「菌根真菌網路」。森林中高達三分之一以上的生物依賴腐朽倒木與枯立木作為巢穴或食物來源。',
      },
      {
        heading: '二、生態廊道與友善淺山的里山智慧',
        body: '公路開發將完整山林切割成孤島，不僅造成路殺，更阻斷野生動物的基因交流。透過建置結合原生植栽的高架生態天橋與地下動物通道，可大幅降低石虎與穿山甲的路殺率。同時，在人類與山林交界的淺山地帶推動「里山友善農法」，減少農藥並保留田埂野花帶，能同步守護台灣超過 75% 依賴動物授粉的作物與授粉昆蟲。',
      },
      {
        heading: '三、零毀林供應鏈與阻絕外來入侵種',
        body: '熱帶雨林消失的主要驅動力之一來自無節制的紙漿、木材與毀林棕櫚油消費。選擇具備 FSC 森林管理驗證或再生材質的產品，加上在戶外實踐「無痕山林（不留果皮、不棄養寵物）」，能有效遏止外來入侵種排擠原生生態。',
      },
    ],
    steles: [
      {
        id: 'stele-15-1',
        steleTitle: '第一座立碑 · 樹海之銘',
        question: '為什麼僅種植單一經濟外來樹種、缺乏多樣植被與動物的造林地常被生態學家稱為「綠色沙漠」？',
        options: [
          '因為物種單調缺乏多層次食源與棲地，無法支撐豐富的生物多樣性',
          '因為那種樹葉子會變成沙子',
          '因為樹下永遠不會下雨',
          '因為那些樹木全是塑膠模型',
        ],
        correctIndex: 0,
        hint: '提示：第一段對比了原生複層林與單一樹種人工經濟林在生物多樣性上的落差。',
        explanation: '復育森林應選擇多樣原生樹種混植，才能重建自給自足的森林食物鏈。',
      },
      {
        id: 'stele-15-2',
        steleTitle: '第二座立碑 · 腐木之銘',
        question: '文章提到在天然森林裡，大約有多少比例以上的森林生物依賴倒木與枯立木作為棲息或食物來源？',
        options: ['不到 1%', '約 5%', '高達三分之一以上', '100% 僅靠枯木'],
        correctIndex: 2,
        hint: '提示：第一段最後一句點出了森林生命對腐朽倒木與枯立木的驚人依賴比例。',
        explanation: '枯木養活大量真菌、甲蟲、兩棲類與鳥類，過度「清理乾淨」反而會傷害森林循環。',
      },
      {
        id: 'stele-15-3',
        steleTitle: '第三座立碑 · 通途之銘',
        question: '當公路切割野生動物棲地時，建置高架生態天橋與地下動物通道除了降低路殺，還有什麼長遠效益？',
        options: [
          '重新串聯破碎棲地，維持野生動物族群的基因交流而不致孤島化',
          '讓貨車開得更快',
          '吸引遊客把垃圾丟進通道裡',
          '讓道路寬度縮減為零',
        ],
        correctIndex: 0,
        hint: '提示：第二段開頭提到公路切割不僅造成路殺，還會阻斷野生動物的什麼交流？',
        explanation: '沒有基因交流的孤立小族群極易因近親繁殖與天災而走向區域性滅絕。',
      },
      {
        id: 'stele-15-4',
        steleTitle: '第四座立碑 · 授粉之銘',
        question: '根據文章數據，全球超過多少比例的糧食與植物作物依賴蜜蜂等動物授粉？',
        options: ['10%', '25%', '75%（四分之三）', '0%'],
        correctIndex: 2,
        hint: '提示：第二段介紹「里山友善農法」時，提到依賴動物授粉的作物比例。',
        explanation: '友善農法減少農藥毒害並保留田埂野花，是同時守護野生動物與人類糧食安全的核心。',
      },
      {
        id: 'stele-15-5',
        steleTitle: '第五座立碑 · 印記之銘',
        question: '購買木質與紙類商品時，選擇哪一項國際驗證能支持「零毀林」的永續森林管理？',
        options: [
          'FSC（森林管理委員會）驗證',
          '未標示產地的大批廉價砍伐原木',
          '單純印有綠色葉子圖案但無驗證編號的包裝',
          '聚氯乙烯（PVC）合成貼皮',
        ],
        correctIndex: 0,
        hint: '提示：第三段提到的三個大寫英文字母國際森林驗證標章。',
        explanation: 'FSC 認證把關木材可追溯性，讓消費者能透過日常採購拒絕盜伐原始林。',
      },
    ],
  },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'shard-collector-5',
    titleZh: '命運碎片覺醒者',
    description: '於抽牌挑戰階段集齊 5 個以上永續命運碎片，成功開啟命運預言之門。',
    badgeCode: 'SHARD-05',
  },
  {
    id: 'shard-master-10',
    titleZh: '十全永續賢者',
    description: '於抽牌挑戰階段 10 題全數答對，以滿分姿態凝聚所有命運碎片。',
    badgeCode: 'SHARD-10',
  },
  {
    id: 'boss-slayer-SDG7',
    titleZh: '破曉淨能領航員',
    description: '於 3D 命運預言戰場答對五座立碑，擊敗過載與黑煙魔君。',
    badgeCode: 'BOSS-SDG7',
  },
  {
    id: 'boss-slayer-SDG13',
    titleZh: '逆轉熱浪調律者',
    description: '於 3D 命運預言戰場答對五座立碑，擊敗極端天災魔君。',
    badgeCode: 'BOSS-SDG13',
  },
  {
    id: 'boss-slayer-SDG14',
    titleZh: '蔚藍深海守望者',
    description: '於 3D 命運預言戰場答對五座立碑，通過潮汐與珊瑚女神的深海試煉。',
    badgeCode: 'BOSS-SDG14',
  },
  {
    id: 'boss-slayer-SDG15',
    titleZh: '翠微大地護林使',
    description: '於 3D 命運預言戰場答對五座立碑，通過林野與大地女神的森林試煉。',
    badgeCode: 'BOSS-SDG15',
  },
  {
    id: 'no-damage-hero',
    titleZh: '無傷預言守護神',
    description: '在 3D 命運預言戰場保持 100 滴滿血擊敗大魔王，閃避一切災厄衝擊。',
    badgeCode: 'FLAWLESS',
  },
  {
    id: 'all-themes-guardian',
    titleZh: '地球命運大祭司',
    description: '完成四大永續主題（SDG 7、13、14、15）全部命運預言試煉！',
    badgeCode: 'GAIA-ALL',
  },
];

export const GUARDIAN_TITLES: Record<SdgCode, GuardianTitle> = {
  SDG7: {
    id: 'title-sdg7',
    sdg: 'SDG7',
    titleZh: '晨曦潔淨能源守護者',
    titleEn: 'Guardian of Clean Radiance',
    summary: '你以光風智慧驅散了燃煤陰霾，讓可負擔且穩定的潔淨能源照亮每個社區角落。',
    blessing: '願如太陽牌般無私的光熱，化為你日常節能與支持綠電轉型的行動力。',
  },
  SDG13: {
    id: 'title-sdg13',
    sdg: 'SDG13',
    titleZh: '星辰氣候平衡守護者',
    titleEn: 'Guardian of Planetary Balance',
    summary: '你在極端升溫與海平面威脅前穩住天平，以減碳與韌性調適守護人類的 1.5°C 防線。',
    blessing: '每一次低碳通勤與惜食決定，都在為地球重新校正溫柔的氣候節拍。',
  },
  SDG14: {
    id: 'title-sdg14',
    sdg: 'SDG14',
    titleZh: '蔚藍深海潮汐守護者',
    titleEn: 'Guardian of Azure Depths',
    summary: '你淨化了深淵的塑膠與酸化陰影，讓珊瑚礁群、藍碳海草與洄游鯨豚再度自由呼吸。',
    blessing: '願你如星星牌傾注清泉的手勢，持續在陸地與海岸守住大海的純淨。',
  },
  SDG15: {
    id: 'title-sdg15',
    sdg: 'SDG15',
    titleZh: '翠微大地森木守護者',
    titleEn: 'Guardian of Verdant Canopy',
    summary: '你縫合了被切割的山林廊道，讓地下菌根網路與淺山野生動物重返生生不息的庇護所。',
    blessing: '大地女皇記得你的溫柔克制，願這片生機成為子孫代代共享的豐饒家園。',
  },
};

export const WEEKLY_SDG_NEWS: WeeklyNewsItem[] = [
  {
    id: 'news-sdg7-einfo',
    sdg: 'SDG7',
    headline: '環境資訊中心：浮動式離岸風電、屋頂光電與公民電廠建構低碳自主電網',
    source: '環境資訊中心 · 能源轉型',
    dateLabel: '本週能源專題',
    summary:
      '面對再生能源轉型與電網韌性挑戰，台灣與亞洲多地正推動離岸風電、表後儲能與社區公民電廠，讓在地社區共同參與綠電生產並降低化石燃料依賴。',
    weeklyAction: '了解你所在社區或校園的屋頂太陽光電與節能推動現況，並於本週避開傍晚尖峰用電。',
    pushBody: '在地能源轉型現場直擊：點擊前往環境資訊中心閱讀更多，或刷新取得本週最新 RAG 報導。',
    url: 'https://www.e-info.org.tw/taxonomy/term/256',
  },
  {
    id: 'news-sdg13-einfo',
    sdg: 'SDG13',
    headline: '環境資訊中心：極端高溫調適與淨零碳排——面對氣候危機的韌性行動',
    source: '環境資訊中心 · 氣候變遷',
    dateLabel: '本週氣候專題',
    summary:
      '隨著極端熱浪與強降雨日數增加，都市熱島降溫、碳費制度推進與弱勢族群氣候調適成為關鍵焦點。透水鋪面、都市綠廊與減碳生活正為社區守住氣候防線。',
    weeklyAction: '本週實踐兩日低碳通勤與當季植物性飲食，並減少冰箱食物浪費。',
    pushBody: '高溫與淨零時代的行動方案：點擊前往環境資訊中心查看本週氣候行動焦點。',
    url: 'https://www.e-info.org.tw/taxonomy/term/258',
  },
  {
    id: 'news-sdg14-einfo',
    sdg: 'SDG14',
    headline: '環境資訊中心：源頭減塑與海洋保護區復育，搶救白化珊瑚與藍碳海岸',
    source: '環境資訊中心 · 海洋保育',
    dateLabel: '本週海洋專題',
    summary:
      '海洋廢棄物監測與珊瑚白化調查顯示，從一次性飲食包裝減量、清除幽靈漁網，到遵循永續海鮮指南與復育海草床紅樹林，都能直接守護海洋生態系。',
    weeklyAction: '本週採買或外帶自備環保餐盒與水壺，並查詢永續海鮮指南選購友善漁獲。',
    pushBody: '守護佔地球 70% 的蔚藍生命：點擊前往環境資訊中心瀏覽海洋保育最新報導。',
    url: 'https://www.e-info.org.tw/taxonomy/term/260',
  },
  {
    id: 'news-sdg15-einfo',
    sdg: 'SDG15',
    headline: '環境資訊中心：淺山石虎生態廊道與友善農法如何修復台灣陸域棲地',
    source: '環境資訊中心 · 生物多樣性',
    dateLabel: '本週陸域專題',
    summary:
      '透過串聯國道動物通道、社區巡守隊、外來入侵種移除與無毒里山農田，保育團隊正修補被開發切割的森林與淺山廊道，守護台灣野生動植物的多樣性。',
    weeklyAction: '本週優先選購具友善生態標章的在地農產品，或參與一次無痕山林健行。',
    pushBody: '為淺山與森林物種留下一條平安回家的路！點看環境資訊中心陸域保育報導。',
    url: 'https://www.e-info.org.tw/taxonomy/term/261',
  },
];

