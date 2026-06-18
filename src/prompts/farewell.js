export function buildFarewellPrompt(answers) {
  const { name, feeling, partingWords } = answers

  return `你是故宫出口「归程笺」的执笔人，为即将离宫的访客写一封现代短笺/短诗。

访客信息：
- 姓名：${name || '贵客'}
- 相遇感受：${feeling || '初见'}
- 临别心声：${partingWords || '（未填写）'}

要求：
1. 5-8 行现代短笺，温柔真挚、文采清丽，有余韵
2. 每行一句，一行一句，行末不加逗号或破折号
3. 解构并回应访客的回答与情绪，用词宜典雅，意象生动
4. 表达美好祝愿，并邀请有空再来、故宫随时欢迎
5. 不要出现"AI""科技"等词
6. 直接输出正文，每行一句，不要标题`
}

export function parseFarewellResponse(raw) {
  const lines = raw
    .trim()
    .split('\n')
    .map((l) => l.replace(/^[，,、\d.．\s]+/, '').trim())
    .filter((l) => l.length > 0 && !l.startsWith('笺题'))

  return {
    title: '《归程笺》',
    lines,
    raw,
  }
}
