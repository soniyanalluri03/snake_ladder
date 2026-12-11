import { useState } from 'react'
import Button from '../../../components/common/Button'
import Dice from '../components/Dice'
import GameBoard from '../components/GameBoard'
import {
  calculateNewPosition,
  checkSnakeOrLadder,
} from '../utils/gameLogic'
import {
  snakeAnimationPaths,
  ladderAnimationPaths,
} from '../utils/boardConfig'

interface Player {
  id: number
  name: string
  position: number
  color: string
}

const playerColors = [
  '#f97316',
  '#2563eb',
  '#16a34a',
  '#9333ea',
  '#db2777',
]

const playerNames = [
  'Player 1',
  'Player 2',
  'Player 3',
  'Player 4',
  'Player 5',
]

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

function HomePage() {
  const [names, setNames] = useState<string[]>([...playerNames])
  const [playerCount, setPlayerCount] = useState<number>(2)
  const [players, setPlayers] = useState<Player[]>([])
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0)
  const [diceValue, setDiceValue] = useState<number>(1)
  const [isRolling, setIsRolling] = useState<boolean>(false)
  const [winner, setWinner] = useState<Player | null>(null)
  const [gameStarted, setGameStarted] = useState<boolean>(false)

  // Identifies the player currently animating on a snake or ladder.
  const [snakeAnimatingPlayerId, setSnakeAnimatingPlayerId] =
    useState<number | null>(null)

  const startGame = () => {
    const newPlayers = Array.from({ length: playerCount }, (_, index) => ({
      id: index + 1,
      name: names[index].trim() || playerNames[index],
      position: 0,
      color: playerColors[index],
    }))

    setPlayers(newPlayers)
    setActivePlayerIndex(0)
    setDiceValue(1)
    setWinner(null)
    setSnakeAnimatingPlayerId(null)
    setGameStarted(true)
  }

  const handleDiceRoll = async (value: number) => {
    if (isRolling || winner) return

    const currentPlayer = players[activePlayerIndex]

    if (!currentPlayer) return

    setIsRolling(true)
    setDiceValue(value)

    // Calculate the square reached after rolling the dice.
    const landingPosition = calculateNewPosition(
      currentPlayer.position,
      value,
    )

// Move the player one square at a time without smooth animation.
setSnakeAnimatingPlayerId(null)

for (
  let step = currentPlayer.position + 1;
  step <= landingPosition;
  step++
) {
  setPlayers((currentPlayers) =>
    currentPlayers.map((player) =>
      player.id === currentPlayer.id
        ? { ...player, position: step }
        : player,
    ),
  )

  await wait(400)
}

    // Brief pause before checking the board effect.
    await wait(300)

    const finalPosition = checkSnakeOrLadder(landingPosition)

    if (finalPosition !== landingPosition) {
      // Find the animation path for either a snake or a ladder.
      const animationPath =
        snakeAnimationPaths[landingPosition] ??
        ladderAnimationPaths[landingPosition]

      if (animationPath) {
        setSnakeAnimatingPlayerId(currentPlayer.id)

        // Move the player through each intermediate position.
      for (const position of animationPath) {
  setPlayers((currentPlayers) =>
    currentPlayers.map((player) =>
      player.id === currentPlayer.id
        ? { ...player, position }
        : player,
    ),
  )

  // Wait for the token to complete this movement.
  await wait(420)
}

        // Ensure the player reaches the exact destination.
        const lastPathPosition = animationPath[animationPath.length - 1]

        if (lastPathPosition !== finalPosition) {
          setPlayers((currentPlayers) =>
            currentPlayers.map((player) =>
              player.id === currentPlayer.id
                ? { ...player, position: finalPosition }
                : player,
            ),
          )
        }

        // Allow the final transition to finish.
        await wait(400)
        setSnakeAnimatingPlayerId(null)
      } else {
        // Fallback for a snake or ladder without a custom path.
        setPlayers((currentPlayers) =>
          currentPlayers.map((player) =>
            player.id === currentPlayer.id
              ? { ...player, position: finalPosition }
              : player,
          ),
        )
      }
    }

    // Check whether the player has won.
    if (finalPosition === 100) {
      setWinner({
        ...currentPlayer,
        position: 100,
      })

      setIsRolling(false)
      return
    }

    // Switch to the next player after movement is complete.
    setActivePlayerIndex(
      (currentIndex) => (currentIndex + 1) % players.length,
    )

    setIsRolling(false)
  }

  const restartGame = () => {
    if (isRolling) return

    setGameStarted(false)
    setPlayers([])
    setWinner(null)
    setDiceValue(1)
    setActivePlayerIndex(0)
    setSnakeAnimatingPlayerId(null)
  }

  // Player selection screen.
  if (!gameStarted) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 text-white sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#064e3b_0%,transparent_50%),radial-gradient(ellipse_at_bottom_right,#7c2d12_0%,transparent_45%)] opacity-60" />
        <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/90 shadow-2xl md:grid-cols-2">
          <section className="relative flex flex-col justify-center overflow-hidden border-b border-white/10 bg-emerald-950/40 p-6 sm:p-10 md:border-b-0 md:border-r">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500 text-2xl shadow-lg">🎲</span>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">Classic board games</span>
            </div>
            <h1 className="text-4xl font-black leading-none tracking-tight sm:text-6xl">Snake <span className="text-orange-400">&amp;</span><br/><span className="text-emerald-300">Ladders</span></h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">Roll the dice, climb the ladders and dodge the snakes. Race your friends to square 100!</p>
            <svg role="img" aria-label="Illustration of a green snake, golden ladder and dice" viewBox="0 0 420 260" className="mx-auto mt-5 w-full max-w-sm drop-shadow-2xl">
              <defs>
                <linearGradient id="snakePaint" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bef264"/><stop offset="1" stopColor="#059669"/></linearGradient>
                <linearGradient id="ladderPaint" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fde68a"/><stop offset="1" stopColor="#f97316"/></linearGradient>
              </defs>
              <circle cx="210" cy="132" r="110" fill="#10b981" opacity=".08"/>
              <circle cx="210" cy="132" r="98" fill="none" stroke="#34d399" strokeDasharray="3 9" opacity=".35"/>
              <g transform="translate(245 25) rotate(22 45 100)">
                {/* Six visible ladder steps */}
                {[30, 65, 100, 135, 170, 195].map((y) => (
                  <line key={y} x1="15" y1={y} x2="75" y2={y}
                    stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
                ))}
                {/* Ladder side rails */}
                <line x1="15" y1="10" x2="15" y2="205"
                  stroke="#FDE68A" strokeWidth="12" strokeLinecap="round" />
                <line x1="75" y1="10" x2="75" y2="205"
                  stroke="#FB923C" strokeWidth="12" strokeLinecap="round" />
              </g>
              <path d="M68 225 C10 188 145 191 143 150 S43 123 68 83 S180 40 201 83" fill="none" stroke="#022c22" strokeWidth="35" strokeLinecap="round"/>
              <path d="M68 225 C10 188 145 191 143 150 S43 123 68 83 S180 40 201 83" fill="none" stroke="url(#snakePaint)" strokeWidth="27" strokeLinecap="round"/>
              <path d="M68 225 C10 188 145 191 143 150 S43 123 68 83 S180 40 201 83" fill="none" stroke="#d9f99d" strokeWidth="5" strokeDasharray="2 15" strokeLinecap="round" opacity=".65"/>
              <ellipse cx="205" cy="85" rx="28" ry="21" fill="#84cc16" transform="rotate(25 205 85)"/>
              <circle cx="210" cy="77" r="5" fill="#fff"/><circle cx="212" cy="77" r="2.5" fill="#052e16"/>
              <path d="M228 96l15 9 8 -2m-8 2 3 7" stroke="#fb7185" strokeWidth="3" fill="none" strokeLinecap="round"/>
              <g transform="translate(162 160) rotate(-15 35 35)"><rect width="70" height="70" rx="15" fill="#cbd5e1" y="6"/><rect width="70" height="70" rx="15" fill="#fff7ed"/>{[[18,18],[52,18],[35,35],[18,52],[52,52]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#ea580c"/>)}</g>
            </svg>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-emerald-200"><span className="rounded-full border border-emerald-400/20 px-3 py-2">2–5 Players</span><span className="rounded-full border border-emerald-400/20 px-3 py-2">100 Squares</span><span className="rounded-full border border-emerald-400/20 px-3 py-2">Local multiplayer</span></div>
          </section>
          <section className="p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">Game setup</p>
            <h2 className="mt-2 text-3xl font-bold">Ready to play?</h2>
            <p className="mt-2 text-sm text-slate-400">Choose your players and enter their names.</p>
            <div className="mt-7">
              <label className="mb-3 block text-sm font-semibold text-slate-300">Number of players</label>
              <div className="grid grid-cols-4 gap-2">
                {[2,3,4,5].map(count => <button key={count} type="button" aria-pressed={playerCount === count} onClick={() => setPlayerCount(count)} className={`rounded-xl border py-3 text-center transition hover:-translate-y-0.5 ${playerCount === count ? 'border-orange-400 bg-orange-500/15 text-orange-300' : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-orange-400'}`}><span className="block text-lg font-black">{count}</span><span className="text-[10px]">Players</span></button>)}
              </div>
            </div>
            <div className="mt-6 space-y-2">
              {playerColors.slice(0, playerCount).map((color,index) => <div key={index} className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800/60 p-2.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{backgroundColor:color}}><svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0116 0v2z"/></svg></span>
                <div className="min-w-0 flex-1"><label htmlFor={`player-${index}`} className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Player {index+1}</label><input id={`player-${index}`} value={names[index]} maxLength={24} placeholder={playerNames[index]} onChange={e=>setNames(previous=>previous.map((name,i)=>i===index?e.target.value:name))} className="w-full bg-transparent text-sm font-semibold text-white outline-none placeholder:text-slate-500 focus:ring-1 focus:ring-orange-400 rounded"/></div>
                <span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:color}}/>
              </div>)}
            </div>
            <button type="button" onClick={startGame} className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 px-5 py-4 font-black text-slate-950 shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:brightness-110">Start Game <span aria-hidden="true">▶</span></button>
            <p className="mt-4 text-center text-xs text-slate-500">First to square 100 wins!</p>
          </section>
        </div>
      </main>
    )
  }

  const activePlayer = players[activePlayerIndex]

  return (
    <main className="h-screen overflow-hidden bg-slate-950 p-3">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3">
        {/* Top bar */}
        <header className="flex shrink-0 items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-orange-500 sm:text-3xl">
            <span aria-hidden="true">🎲</span> Snake &amp; Ladders
          </h1>

          <div className="flex items-center gap-3">
            {!winner && activePlayer && (
              <p className="text-sm font-bold text-white sm:text-base">
                {activePlayer.name}'s Turn
              </p>
            )}

            <Button
              variant="outline"
              onClick={restartGame}
              disabled={isRolling}
            >
              Restart
            </Button>
          </div>
        </header>

        {/* Player status */}
        <div className="flex shrink-0 flex-wrap justify-center gap-2">
          {players.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                activePlayerIndex === index && !winner
                  ? 'border-orange-500 bg-orange-500/15'
                  : 'border-slate-700 bg-slate-900'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: player.color }}
              />

              <div>
                <p className="text-xs font-bold text-white">
                  {player.name}
                </p>
                <p className="text-xs text-slate-400">
                  Square {player.position}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Board and dice */}
        <section className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5 lg:gap-8">
          {/* Game board */}
          <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
            <div className="w-[min(78vw,620px)] sm:w-[min(62vh,620px)]">
              <GameBoard
                players={players}
                snakeAnimatingPlayerId={snakeAnimatingPlayerId}
              />
            </div>
          </div>

          {/* Dice panel */}
          <aside className="flex shrink-0 flex-col items-center justify-center gap-3 sm:w-32 lg:w-40">
            {winner ? (
              <div className="text-center">
                <h2 className="text-lg font-bold text-green-400">
                  🏆 {winner.name} Wins!
                </h2>

                <p className="mt-2 text-sm text-slate-300">
                  Congratulations! You reached square 100.
                </p>
              </div>
            ) : (
              <>
                <Dice
                  title="Your Dice"
                  diceValue={diceValue}
                  onRoll={handleDiceRoll}
                  disabled={isRolling}
                />

                {isRolling && (
                  <p className="animate-pulse text-center text-xs font-semibold text-orange-400">
                    {activePlayer?.name} is moving...
                  </p>
                )}
              </>
            )}
          </aside>
        </section>
      </div>
    </main>
  )
}

export default HomePage