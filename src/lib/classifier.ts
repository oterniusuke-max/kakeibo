import type { CategoryId, ExpenseItem } from '../types'

interface ClassificationRule {
  categoryId: CategoryId
  storeKeywords: string[]
  itemKeywords: string[]
}

const RULES: ClassificationRule[] = [
  {
    categoryId: 'food',
    storeKeywords: [
      'スーパー', 'マルエツ', 'イオン', 'イトーヨーカドー', 'ライフ',
      'サミット', 'オーケー', '西友', 'コープ', '生協',
      'セブン', 'ファミリーマート', 'ローソン', 'ミニストップ',
      'デイリーヤマザキ', 'コンビニ', 'まいばすけっと', 'マックスバリュ',
      'ドンキ', 'ドン・キホーテ', '業務スーパー', '肉のハナマサ',
      'マクドナルド', 'すき家', '吉野家', '松屋',
      'ガスト', 'サイゼリヤ', '王将', 'レストラン', '食堂',
      '居酒屋', '寿司', 'ラーメン', 'カフェ', 'スタバ',
      'ドトール', 'タリーズ', 'ベーカリー', 'パン屋',
    ],
    itemKeywords: [
      '弁当', '惣菜', '野菜', '肉', '魚', '牛乳', 'パン',
      '米', '卵', '豆腐', '飲料', 'ジュース', 'ビール', '酒',
      'お茶', 'コーヒー', 'おにぎり', 'サンドイッチ', 'ヨーグルト',
      '果物', 'フルーツ', 'お菓子', 'チョコ', 'アイス',
    ],
  },
  {
    categoryId: 'daily',
    storeKeywords: [
      'ドラッグ', '薬局', 'マツキヨ', 'マツモトキヨシ', 'ウエルシア',
      'ツルハ', 'サンドラッグ', 'ココカラ', 'スギ薬局', 'ダイソー',
      'セリア', 'キャンドゥ', '百均', 'ニトリ',
      'カインズ', 'コーナン', 'ホームセンター',
    ],
    itemKeywords: [
      'シャンプー', '洗剤', 'ティッシュ', 'トイレットペーパー',
      '歯磨き', '石鹸', 'ボディソープ', 'ラップ', 'ゴミ袋',
      '電池', '掃除', 'スポンジ', 'ハンドソープ',
    ],
  },
  {
    categoryId: 'transport',
    storeKeywords: [
      'JR', '鉄道', 'メトロ', '地下鉄', 'バス', 'タクシー',
      '駐車場', 'ガソリン', 'エネオス', '出光', 'コスモ', 'ENEOS',
    ],
    itemKeywords: [
      '切符', '定期', 'チャージ', 'Suica', 'PASMO',
      'ガソリン', '軽油', '駐車', '高速', 'ETC',
    ],
  },
  {
    categoryId: 'utilities',
    storeKeywords: [
      '電力', '東京電力', '関西電力', 'ガス', '東京ガス',
      '水道', '通信', 'NTT', 'ドコモ', 'ソフトバンク',
    ],
    itemKeywords: [
      '電気', 'ガス代', '水道代', '通信費', 'インターネット', '携帯',
    ],
  },
  {
    categoryId: 'medical',
    storeKeywords: [
      '病院', '医院', 'クリニック', '歯科', '調剤',
      '整骨院', '眼科', '皮膚科', '内科',
    ],
    itemKeywords: ['処方', '薬', '診察', '治療', '検査'],
  },
  {
    categoryId: 'entertainment',
    storeKeywords: [
      '映画', 'シネマ', 'カラオケ', 'ゲーム', 'ボウリング',
      'アミューズメント', 'レジャー', '遊園地', '動物園',
      '水族館', '美術館', '博物館', 'スポーツ', 'ジム',
      'フィットネス', '本屋', '書店', 'TSUTAYA',
    ],
    itemKeywords: [
      'チケット', '入場', '入館', '映画', '本', '雑誌', 'マンガ', 'ゲーム',
    ],
  },
  {
    categoryId: 'clothing',
    storeKeywords: [
      'ユニクロ', 'GU', 'しまむら', 'ZARA', '無印',
      '良品', 'アパレル', 'ファッション', '靴',
    ],
    itemKeywords: [
      'シャツ', 'パンツ', 'スカート', '靴下', '下着',
      'コート', 'ジャケット', 'ワンピース', '靴',
    ],
  },
  {
    categoryId: 'education',
    storeKeywords: ['塾', '教室', 'スクール', '大学', '学校', '文房具'],
    itemKeywords: ['教材', 'テキスト', 'ノート', 'ペン', '参考書', '問題集', '学費'],
  },
]

export function classifyExpense(
  storeName: string | null,
  items: ExpenseItem[],
  rawText: string,
): CategoryId {
  const scores: Record<string, number> = {}
  for (const rule of RULES) {
    scores[rule.categoryId] = 0
  }

  const storeStr = (storeName ?? '').toLowerCase()
  const itemStr = items.map((i) => i.name).join(' ').toLowerCase()
  const fullText = rawText.toLowerCase()

  for (const rule of RULES) {
    for (const kw of rule.storeKeywords) {
      const kwLower = kw.toLowerCase()
      if (storeStr.includes(kwLower)) scores[rule.categoryId] += 3
      else if (fullText.includes(kwLower)) scores[rule.categoryId] += 1
    }
    for (const kw of rule.itemKeywords) {
      const kwLower = kw.toLowerCase()
      if (itemStr.includes(kwLower)) scores[rule.categoryId] += 2
      else if (fullText.includes(kwLower)) scores[rule.categoryId] += 1
    }
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
  return best[1] > 0 ? (best[0] as CategoryId) : 'other'
}
