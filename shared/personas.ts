export const elves = [
  {
    id: 'pip',
    name: 'Pip',
    title: 'The practical elf',
    question: 'Will they actually use it?',
  },
  {
    id: 'noelle',
    name: 'Noelle',
    title: 'The sentimental elf',
    question: 'Will it mean something to them?',
  },
  {
    id: 'jinx',
    name: 'Jinx',
    title: 'The chaotic elf',
    question: 'Will they see it coming?',
  },
] as const

export type ElfId = (typeof elves)[number]['id']
