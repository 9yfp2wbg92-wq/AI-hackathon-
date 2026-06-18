export const welcomeQuestions = [
  {
    id: 'name',
    type: 'text',
    question: '如何称呼您 / 你们',
    placeholder: '请输入您的姓名或团队名',
  },
  {
    id: 'origin',
    type: 'text',
    question: '您从哪里来',
    placeholder: '例如：江南、长沙、远方…',
  },
  {
    id: 'visitStatus',
    type: 'choice',
    question: '您与故宫，是初见还是重逢',
    options: ['初次到访', '旧地重游'],
  },
  {
    id: 'visitIntent',
    type: 'choice',
    question: '这次前来，最想赴哪一种心意',
    options: ['看宫阙风华', '寻旧事文脉', '陪亲友同游', '圆一个念想'],
  },
  {
    id: 'expectation',
    type: 'choice',
    question: '此刻最想遇见故宫的哪一面',
    options: ['红墙与黄瓦', '殿宇与飞檐', '文物与旧事', '宫苑风物与四时光影'],
  },
]

export const welcomeCeremonySteps = [
  '正在开启宫门……',
  '正在通报来客……',
  '正在准备接驾……',
]
