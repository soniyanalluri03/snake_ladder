
export const snakes: Record<number, number> = {
  97: 56,
  92: 55,
  70: 31,
  57: 19,
  37: 5,
  33: 10,
}

export const ladders: Record<number, number> = {
  62: 81,
  40: 77,
  74: 96,
  48: 91,
  34: 66,
  7: 45,
}

// Snake animation paths: head to tail.
export const snakeAnimationPaths: Record<number, number[]> = {
  97: [84.9, 76.5, 64.2,56.5, 56],
  92: [88.2, 73, 73.5, 67, 55],
  70: [51.5, 49.9, 50, 31.5, 31],
  57: [57.5, 42.5, 38.3, 22.5, 19],
  37: [24.5, 16.5, 16.3, 4.5, 5],
  33: [28.5, 12.5, 12, 9.8, 10],
}

// Ladder animation paths: bottom to top.
export const ladderAnimationPaths: Record<number, number[]> = {
  62: [ 81],
  40: [ 77],
  74: [ 96],
  48: [ 91],
  34: [ 66],
  7: [ 45],
}
