import type { Question } from './types'

/** Small in-memory ring buffer that avoids recent repeats. */
export class QuestionQueue {
  private pool: Question[]
  private recent: string[] = []
  private readonly bufferSize: number

  constructor(questions: Question[], bufferSize = 8) {
    this.pool = [...questions]
    this.bufferSize = Math.min(bufferSize, Math.max(1, questions.length - 1))
    this.shuffle()
  }

  private shuffle() {
    for (let i = this.pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.pool[i], this.pool[j]] = [this.pool[j], this.pool[i]]
    }
  }

  next(): Question {
    const available = this.pool.filter((q) => !this.recent.includes(q.id))
    const pickFrom = available.length > 0 ? available : this.pool
    const question = pickFrom[Math.floor(Math.random() * pickFrom.length)]

    this.recent.push(question.id)
    if (this.recent.length > this.bufferSize) {
      this.recent.shift()
    }

    return question
  }

  peekRecent(): string[] {
    return [...this.recent]
  }
}
