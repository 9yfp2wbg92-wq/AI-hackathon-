export const TITLE_PATTERNS = [
  '为{name}题{scene}{season}行',
  '{name}初谒{scene}记',
  '题{name}过{scene}',
  '与{name}同游{scene}有题',
  '{weather}{timePeriod}逢{name}于{scene}',
  '{name}{scene}雅游记',
  '记{name}今日{scene}之行',
  '{scene}为{name}作',
  '{season}{scene}题{name}',
  '陪{name}行过{scene}',
  '{name}来游{scene}记',
  '题{name}{scene}见闻',
  '{timePeriod}与{name}过{scene}',
  '为{teamName}题{scene}雅集',
  '{scene}{season}赠{name}',
  '紫禁城遇{name}有作',
  '{name}今日入宫即事',
  '过{scene}赠{name}',
  '{weather}日{scene}喜逢{name}',
  '宫墙饮马录·{name}',
  '{name}{season}入{scene}',
  '丹墀喜逢{name}记',
  '{scene}口占赠{name}',
  '{name}入宫偶题',
  '题赠{name}{scene}游',
  '{timePeriod}{scene}遇{name}',
  '与{name}同题{scene}',
  '{name}过{scene}即事',
  '{season}日{scene}赠{name}',
  '记{weather}逢{name}于{scene}',
]

export function fillTitlePattern(pattern, params) {
  return pattern
    .replaceAll('{name}', params.name || '来客')
    .replaceAll('{teamName}', params.teamName || params.name || '来客')
    .replaceAll('{scene}', params.scene)
    .replaceAll('{season}', params.season)
    .replaceAll('{weather}', params.weather)
    .replaceAll('{timePeriod}', params.timePeriod)
}

export function buildTitleCandidates(params, count = 8) {
  const pool = [...TITLE_PATTERNS].sort(() => Math.random() - 0.5)
  return pool.slice(0, count).map((pattern) => fillTitlePattern(pattern, params))
}
