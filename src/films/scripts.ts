// Scene coordinates are shared with the routes. Empty lines leave room for the action.
type Film = {
  title: string
  mood: number
  secondsPerUnit: number
  intro: string
  lines: [start: number, text: string][]
  ending: string
}

export const films: Film[] = [
  {
    title: 'Night Shift',
    mood: 1,
    secondsPerUnit: 13,
    intro: 'I grew up talking to my dad’s boots.',
    lines: [
      [0, 'Dad came off shift at dawn and left his wet boots by the door.'],
      [0.68, 'Before school, while he slept, I tucked a folded paper boat inside.'],
      [1.29, '“We got a fish. Named him Dad so one of you is home.”'],
      [1.79, '“I drew him inside. Orange crayon, one crooked fin.”'],
      [2.37, '“Cocoon on the stair rail. I drew a circle round it. Don’t sweep.”'],
      [2.86, ''],
      [3.03, '“Still shut. I check before school. You check when you get in.”'],
      [3.58, '“It opened today. Silver wings by the blossoms. I drew those too.”'],
      [4.04, 'Every morning his boots came back empty. He never mentioned a boat.'],
      [4.45, 'I figured he shook them out without looking. That winter, I stopped folding.'],
      [4.87, ''],
      [5, 'Years later, after his last shift, I helped clear his locker.'],
      [5.4, 'He eased the door open.'],
      [5.76, ''],
    ],
    ending: 'First, my crooked-fin fish. Then every boat I ever left him.\nNumbered, in pencil, on the bottom.',
  },
  {
    title: 'The Duet',
    mood: 0,
    secondsPerUnit: 11.5,
    intro: 'Someone across the courtyard was getting my song wrong too.',
    lines: [
      [0, 'Bar fourteen. Every evening, the same leap to high E falls apart.'],
      [0.63, 'I practise by the open window, metronome ticking against the drizzle.'],
      [1.38, 'Then a piano across the courtyard plays bar fourteen back. Wrong.'],
      [1.86, 'I rush the jump. They wait so long I think they’ve gone.'],
      [2.31, 'I fold “Try 68” into a paper boat and push it across.'],
      [2.83, 'Next night a boat drifts back. “Too fast. Wait one breath.”'],
      [3.3, 'I stop the metronome and take that extra breath. My fingers finally land.'],
      [3.77, 'By Thursday we trade bar fourteen through the rain. Same pause, same leap.'],
      [4.19, 'Friday, I play the whole phrase clean. Nobody answers.'],
      [4.6, ''],
      [4.88, 'Then they answer note for note. A boat follows. “There it is.”'],
      [5.32, ''],
      [5.47, 'At Saturday’s lesson, the piano behind the door pauses. Our breath before high E.'],
    ],
    ending: 'Then the door opens. She’s eighty-one.\nSame book, same page, marked with my paper boat.',
  },
  {
    title: 'Moving Day',
    mood: 2,
    secondsPerUnit: 12.5,
    intro: 'Someone new was crying by the stairs, right where I used to.',
    lines: [
      [0, 'Eleven boxes. Eighteen years. Tape sounds louder in an empty room.'],
      [0.59, 'My old bear rides in the kitchen box, red scarf tucked tight.'],
      [1.1, 'Down on the wet step, a small bear sits alone, blue scarf soaking.'],
      [1.51, ''],
      [1.64, 'The new kid’s crying in the doorway. Neither of them will go in.'],
      [2.07, 'My first night here, I cried on that same wet step.'],
      [2.52, 'Someone left a brown paper boat beside me. No note. Nobody around.'],
      [3.12, 'I pull packing paper from my kitchen box and tear a square.'],
      [3.69, 'Fold, fold, crease it with a thumbnail. My hands still remember.'],
      [4.21, 'I set it beside the blue scarf and walk away. You don’t watch.'],
      [4.64, ''],
      [4.76, 'By the time I carry the last box out, the step is empty.'],
      [5.13, 'My boat’s on the water. Someone’s unfolded it and tried again.'],
      [5.53, 'Behind it, a lopsided little twin made from fresh packing paper.'],
      [5.91, ''],
    ],
    ending: 'I never found out who left mine.\nNow neither will they.',
  },
]

export function lineAt(film: Film, position: number) {
  if (position >= 5.96) return film.lines.length
  const next = film.lines.findIndex(([start]) => position < start)
  return (next < 0 ? film.lines.length : next) - 1
}

export function readingStops(film: Film) {
  return film.lines.flatMap(([start, text], i) => {
    const next = film.lines[i + 1]?.[0] ?? 6
    return text ? [start + (next - start) * 0.65] : []
  })
}
