export const ORIGIN_POETIC_MAP = [
  {
    keywords: ['湖南', '长沙', '岳阳', '株洲', '湘潭', '衡阳'],
    labelCandidates: ['楚客', '湘客', '楚人'],
  },
  {
    keywords: ['湖北', '武汉', '襄阳', '宜昌', '荆州'],
    labelCandidates: ['楚客', '楚人', '荆楚来客'],
  },
  {
    keywords: ['江苏', '苏州', '南京', '无锡', '常州', '扬州', '镇江', '南通'],
    labelCandidates: ['吴客', '江南客', '江左来客'],
  },
  {
    keywords: ['浙江', '杭州', '绍兴', '宁波', '嘉兴', '湖州', '温州', '金华'],
    labelCandidates: ['越客', '江南客', '吴越来客'],
  },
  { keywords: ['上海'], labelCandidates: ['江海来客', '浦江来客'] },
  {
    keywords: ['安徽', '合肥', '黄山', '宣城', '安庆'],
    labelCandidates: ['江淮来客', '皖客'],
  },
  {
    keywords: ['江西', '南昌', '九江', '景德镇', '赣州'],
    labelCandidates: ['豫章客', '江右来客', '赣客'],
  },
  {
    keywords: ['福建', '福州', '厦门', '泉州', '漳州'],
    labelCandidates: ['闽客', '海隅来客'],
  },
  {
    keywords: ['广东', '广州', '深圳', '佛山', '东莞', '珠海', '中山'],
    labelCandidates: ['岭南客', '南粤来客'],
  },
  {
    keywords: ['广西', '南宁', '桂林', '柳州'],
    labelCandidates: ['桂客', '岭外来客'],
  },
  { keywords: ['海南', '海口', '三亚'], labelCandidates: ['琼客', '天涯来客'] },
  {
    keywords: ['四川', '成都', '绵阳', '乐山'],
    labelCandidates: ['蜀客', '巴蜀来客'],
  },
  { keywords: ['重庆'], labelCandidates: ['巴蜀来客', '山城来客'] },
  {
    keywords: ['云南', '昆明', '大理', '丽江'],
    labelCandidates: ['滇客', '云岭来客'],
  },
  { keywords: ['贵州', '贵阳', '遵义'], labelCandidates: ['黔客', '山中来客'] },
  {
    keywords: ['山东', '济南', '青岛', '曲阜', '烟台'],
    labelCandidates: ['齐鲁来客', '鲁客'],
  },
  {
    keywords: ['河南', '洛阳', '开封', '郑州'],
    labelCandidates: ['中州来客', '河洛来客'],
  },
  { keywords: ['山西', '太原', '平遥'], labelCandidates: ['三晋来客', '晋客'] },
  {
    keywords: ['陕西', '西安', '咸阳', '宝鸡'],
    labelCandidates: ['秦客', '关中来客'],
  },
  {
    keywords: ['河北', '石家庄', '保定', '邯郸'],
    labelCandidates: ['燕赵来客', '赵地来客'],
  },
  { keywords: ['北京'], labelCandidates: ['京华来客', '燕都来客'] },
  { keywords: ['天津'], labelCandidates: ['津门来客'] },
  {
    keywords: ['辽宁', '沈阳', '大连'],
    labelCandidates: ['关东来客', '辽海来客'],
  },
  { keywords: ['吉林', '长春'], labelCandidates: ['关东来客', '北地来客'] },
  { keywords: ['黑龙江', '哈尔滨'], labelCandidates: ['龙江来客', '北地来客'] },
  { keywords: ['内蒙古', '呼和浩特'], labelCandidates: ['塞上来客'] },
  {
    keywords: ['甘肃', '兰州', '敦煌'],
    labelCandidates: ['陇上来客', '河西来客'],
  },
  { keywords: ['青海', '西宁'], labelCandidates: ['西陲来客', '青海来客'] },
  { keywords: ['宁夏', '银川'], labelCandidates: ['塞北来客'] },
  {
    keywords: ['新疆', '乌鲁木齐', '喀什'],
    labelCandidates: ['西域来客', '天山来客'],
  },
  { keywords: ['西藏', '拉萨'], labelCandidates: ['雪域来客'] },
  {
    keywords: ['台湾', '台北', '台中', '高雄'],
    labelCandidates: ['海上来客', '台岛来客'],
  },
  { keywords: ['香港'], labelCandidates: ['香江来客'] },
  { keywords: ['澳门'], labelCandidates: ['濠江来客'] },
]

export function resolveOriginPoeticLabel(origin) {
  const text = (origin || '').trim()
  if (!text) return null

  for (const item of ORIGIN_POETIC_MAP) {
    if (item.keywords.some((keyword) => text.includes(keyword))) {
      return item.labelCandidates[
        Math.floor(Math.random() * item.labelCandidates.length)
      ]
    }
  }

  if (text.includes('江南')) return '江南来客'
  if (text.includes('塞北')) return '塞北来客'
  if (text.includes('岭南')) return '岭南来客'
  if (text.includes('远方')) return '远方来客'

  return null
}
