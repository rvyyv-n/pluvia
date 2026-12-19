// Cue positions stay in sync with the camera during reverse travel.
const cues = [0.78, 1.53, 2.07, 2.64, 3.19, 3.75, 4.32, 4.88, 5.43]
export function lineAt(position: number) {
  const next = cues.findIndex(start => position < start)
  return next === -1 ? cues.length : next
}

export const films = [
  {
    title: 'Night Shift',
    mood: 1,
    intro: 'I grew up talking to my dad’s boots.',
    lines: [
      'Dad left for work as I got home. He got home after I fell asleep.',
      'So I folded each day into a boat and left it in his boot.',
      '“We got a fish. I named him Dad so one of you is home.”',
      '“He eats right off my finger now. I’ll show you on Sunday.”',
      '“There’s a cocoon on the stairs. Don’t let anyone sweep it up.”',
      '“Still hasn’t opened. I check before school. You check when you get in.”',
      '“It opened today. I saved you a picture.”',
      '“I’m too old for boats now. This is the last one.”',
      'Years later, on his last shift, I went to help carry his things.',
      'He opened his locker slowly, like something might spill out.',
    ],
    ending: 'It did. Every boat I ever made.\nNumbered, in pencil, on the bottom.',
  },
  {
    title: 'The Duet',
    mood: 0,
    intro: 'Someone across the courtyard was getting my song wrong too.',
    lines: [
      'Bar fourteen. Every night, the same three notes fall apart.',
      'I practise with the window open. Mum says the rain helps. It doesn’t.',
      'Then someone across the courtyard plays bar fourteen back. Wrong.',
      'Not my wrong, though. A whole different wrong.',
      'I play it again, slower, to show them how it goes.',
      'They get closer. I hate that they might get it first.',
      'By Thursday we’re taking turns. Me, them, me, them.',
      'Friday, I play it clean. The whole thing. Nobody answers.',
      'Then they play it perfectly. A hand waves from the window.',
      'I wave back with both hands. I can’t see who it is.',
    ],
    ending: 'At Saturday’s lesson she was just leaving.\nEighty-one. Same book, same page.',
  },
  {
    title: 'Moving Day',
    mood: 2,
    intro: 'The new kid was crying on the stairs, exactly where I used to.',
    lines: [
      'Eleven boxes. Eighteen years. Tape sounds louder in an empty room.',
      'Downstairs a kid is holding a bear just like mine. Neither of them will go in.',
      'I know that step. I sat on it my whole first night here.',
      'Someone left me a boat folded from brown packing paper.',
      'No note. Nobody around. It was just there when I looked up.',
      'I peel the paper off box eleven. KITCHEN, in Mum’s handwriting.',
      'Fold, fold, crease it with a thumbnail. My hands still remember.',
      'I leave it on the step and go back up. You don’t watch. That’s the rule.',
      'One last look from the window. Small hands, my boat, the flooded courtyard.',
      'A second boat goes in after it. Smaller. Lopsided. Theirs.',
    ],
    ending: 'I never found out who left mine.\nNow neither will they.',
  },
]
