// 一道题目（可以是单词，也可以是句子）

export type WordId = string;

export interface Word {
  id: WordId;

  // 显示给学生看的内容，比如 "sustainable development"
  text: string;

  // 朗读 / 听写用的音频地址（有就用，没有就忽略）
  audioUrl?: string;

  // 翻译 / 中文解释（有就展示，没有就空着）
  translation?: string;

  // 例句 / 备注（可选）
  note?: string;

  // 标签：比如 ["pte", "wfd"] / ["vocab"]
  tags?: string[];
}
