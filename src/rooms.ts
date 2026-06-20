import { Router } from "express";

const router = Router();

// ─── Types ────────────────────────────────────────────────────────────────────

interface Player {
  id: string;
  name: string;
  avatar: string;
  score: number;
  isHost: boolean;
  hasAnswered: boolean;
  hasVoted: boolean;
  answer: string | null;
  voteCount: number;
  isImpostor: boolean;
  votedFor: string | null;
}

type Phase = "lobby" | "answering" | "reveal" | "voting" | "results" | "ended";

interface Room {
  code: string;
  hostId: string;
  phase: Phase;
  round: number;
  maxRounds: number;
  players: Map<string, Player>;
  impostorId: string | null;
  category: string | null;
  currentNormalQuestion: string | null;
  currentImpostorQuestion: string | null;
  impostorCaughtLastRound: boolean | null;
  impostorIdLastRound: string | null;
  mostVotedPlayerId: string | null;
  answerDeadline: number | null;
  usedQuestions: Map<string, number[]>;
  createdAt: number;
}

interface QuestionPair {
  normalQuestion: string;
  impostorQuestion: string;
}

interface Deck {
  id: string;
  name: string;
  emoji: string;
  questions: QuestionPair[];
}

// ─── Question Decks ───────────────────────────────────────────────────────────

const DECKS: Deck[] = [
  {
    id: "spicy",
    name: "Spicy",
    emoji: "🌶️",
    questions: [
      { normalQuestion: "Person here you'd kiss?", impostorQuestion: "Person here you'd fight?" },
      { normalQuestion: "Your body count?", impostorQuestion: "Your roster count?" },
      { normalQuestion: "Biggest red flag you ignored?", impostorQuestion: "Biggest green flag you ignored?" },
      { normalQuestion: "Person here most likely to ghost?", impostorQuestion: "Person here most likely to get ghosted?" },
      { normalQuestion: "Most toxic thing an ex did?", impostorQuestion: "Most toxic thing you did to an ex?" },
      { normalQuestion: "Person here you trust most?", impostorQuestion: "Person here you'd never trust?" },
      { normalQuestion: "Most embarrassing drunk text sent?", impostorQuestion: "Most embarrassing sober text sent?" },
      { normalQuestion: "Person here who'd cheat in a relationship?", impostorQuestion: "Person here who'd stay in a bad one?" },
      { normalQuestion: "Your worst date ever?", impostorQuestion: "Your most awkward situationship?" },
      { normalQuestion: "Sneakiest thing you did for a crush?", impostorQuestion: "Sneakiest thing a crush did to you?" },
      { normalQuestion: "Person here who'd get famous on OnlyFans?", impostorQuestion: "Person here who'd subscribe to OnlyFans?" },
      { normalQuestion: "Your most toxic trait in relationships?", impostorQuestion: "Trait that keeps you single?" },
      { normalQuestion: "Person here you'd take to Vegas?", impostorQuestion: "Person here who'd get banned from Vegas?" },
      { normalQuestion: "Thing you'd lie about on a first date?", impostorQuestion: "Thing you'd overshare on a first date?" },
      { normalQuestion: "Person here most likely to get married first?", impostorQuestion: "Person here most likely to get divorced first?" },
      { normalQuestion: "Most embarrassing thing you've done for a crush?", impostorQuestion: "Most embarrassing thing a crush did to you?" },
      { normalQuestion: "Person here you'd call at 3am?", impostorQuestion: "Person here who'd never pick up at 3am?" },
      { normalQuestion: "Most chaotic thing you've done for attention?", impostorQuestion: "Most unhinged thing you've ignored for attention?" },
      { normalQuestion: "Hottest thing about yourself?", impostorQuestion: "Most delusional thing about yourself?" },
      { normalQuestion: "Your worst toxic relationship confession?", impostorQuestion: "Your best toxic relationship excuse?" },
    ],
  },
  {
    id: "pop-culture",
    name: "Pop Culture",
    emoji: "🎬",
    questions: [
      { normalQuestion: "Celebrity you'd let plan your birthday?", impostorQuestion: "Celebrity you'd let plan your funeral?" },
      { normalQuestion: "Fictional character you'd date IRL?", impostorQuestion: "Fictional character you'd be best friends with?" },
      { normalQuestion: "Show you watched every episode twice?", impostorQuestion: "Show you pretend you've finished?" },
      { normalQuestion: "Best villain who kinda had a point?", impostorQuestion: "Best hero who was kinda problematic?" },
      { normalQuestion: "Celeb you'd let give you life advice?", impostorQuestion: "Celeb whose DMs you'd slide into?" },
      { normalQuestion: "Show that ended too soon?", impostorQuestion: "Show that ran way too long?" },
      { normalQuestion: "Hottest fictional character ever?", impostorQuestion: "Most unexpectedly attractive animated character?" },
      { normalQuestion: "Saddest movie moment ever?", impostorQuestion: "Dumbest movie twist ever?" },
      { normalQuestion: "Most iconic chaotic character?", impostorQuestion: "Most iconic unhinged character?" },
      { normalQuestion: "Best villain origin story?", impostorQuestion: "Worst villain redemption arc?" },
      { normalQuestion: "Celebrity you'd survive a zombie apocalypse with?", impostorQuestion: "Celebrity who'd get you killed in apocalypse?" },
      { normalQuestion: "Best character to be stuck in a lift with?", impostorQuestion: "Worst character to be stuck in a lift with?" },
      { normalQuestion: "Most overrated movie of the decade?", impostorQuestion: "Most underrated movie nobody saw?" },
      { normalQuestion: "Best movie to watch on a date?", impostorQuestion: "Worst movie to watch on a date?" },
      { normalQuestion: "Show you abandoned mid-season?", impostorQuestion: "Show you finished despite hating it?" },
      { normalQuestion: "Most iconic fictional couple?", impostorQuestion: "Most toxic fictional couple?" },
      { normalQuestion: "Sequel that ruined everything?", impostorQuestion: "Sequel that was better than the original?" },
      { normalQuestion: "Celebrity you'd let roast you?", impostorQuestion: "Celebrity you'd definitely roast back?" },
      { normalQuestion: "Celebrity beef you secretly enjoyed?", impostorQuestion: "Celebrity beef that went too far?" },
      { normalQuestion: "Character you could have fixed?", impostorQuestion: "Character who absolutely deserved everything?" },
    ],
  },
  {
    id: "music-vibes",
    name: "Music Vibes",
    emoji: "🎵",
    questions: [
      { normalQuestion: "Artist you listen to but won't admit?", impostorQuestion: "Artist you pretend to like?" },
      { normalQuestion: "Best song for a villain arc?", impostorQuestion: "Best song for a glow-up montage?" },
      { normalQuestion: "Best breakup song of all time?", impostorQuestion: "Best 'moving on' song of all time?" },
      { normalQuestion: "Song that lives rent-free in your head?", impostorQuestion: "Song you hate but know every word to?" },
      { normalQuestion: "Artist you'd let serenade you?", impostorQuestion: "Artist you'd pay to stop performing?" },
      { normalQuestion: "Best drunk karaoke song?", impostorQuestion: "Best shower crying song?" },
      { normalQuestion: "Most embarrassing song on your playlist?", impostorQuestion: "Song you'd delete from history?" },
      { normalQuestion: "Best song to start a house party?", impostorQuestion: "Best song to end a night out?" },
      { normalQuestion: "Song that defined your whole era?", impostorQuestion: "Song you cringe at for loving?" },
      { normalQuestion: "Artist everyone loves but you don't get?", impostorQuestion: "Genre everyone hates but you love?" },
      { normalQuestion: "Best revenge song ever?", impostorQuestion: "Best 'I'm over it' song ever?" },
      { normalQuestion: "Song you'd have played at your wedding?", impostorQuestion: "Song you'd have played at your ex's wedding?" },
      { normalQuestion: "Artist you'd pay to see live right now?", impostorQuestion: "Artist whose concert you'd secretly skip?" },
      { normalQuestion: "Best album to drive to at night?", impostorQuestion: "Best album to cry in the shower to?" },
      { normalQuestion: "Song that makes you feel unstoppable?", impostorQuestion: "Song that wrecks your emotions every time?" },
      { normalQuestion: "Artist you'd bring back from retirement?", impostorQuestion: "Artist who should have retired already?" },
      { normalQuestion: "Best song to blast when you're angry?", impostorQuestion: "Song you play when you've completely given up?" },
      { normalQuestion: "Guilty pleasure genre you never admit to?", impostorQuestion: "Genre you publicly like but privately hate?" },
      { normalQuestion: "Decade with the best music?", impostorQuestion: "Decade with the worst music video fashion?" },
      { normalQuestion: "Best concert experience you've had?", impostorQuestion: "Worst concert experience you've had?" },
    ],
  },
  {
    id: "food-drinks",
    name: "Food & Drinks",
    emoji: "🍕",
    questions: [
      { normalQuestion: "Food you'd eat forever if calories didn't count?", impostorQuestion: "Food you'd ban from existence?" },
      { normalQuestion: "Best drunk food at 2am?", impostorQuestion: "Best sober food at 3am?" },
      { normalQuestion: "Weirdest combo you secretly love?", impostorQuestion: "Weirdest combo everyone loves but you don't?" },
      { normalQuestion: "Food you lie about liking?", impostorQuestion: "Food people judge you for eating?" },
      { normalQuestion: "Most overpriced thing you keep buying?", impostorQuestion: "Cheapest thing you love most?" },
      { normalQuestion: "Best thing to order on a first date?", impostorQuestion: "Worst thing to order on a first date?" },
      { normalQuestion: "Childhood food you still secretly love?", impostorQuestion: "Food you loved as a kid that hits wrong now?" },
      { normalQuestion: "Drink that hits different at midnight?", impostorQuestion: "Drink you'd never touch again?" },
      { normalQuestion: "Most iconic fast food order?", impostorQuestion: "Most embarrassing fast food order?" },
      { normalQuestion: "Food that instantly improves your mood?", impostorQuestion: "Food that always disappoints you?" },
      { normalQuestion: "Best food to eat after a breakup?", impostorQuestion: "Best food to celebrate with?" },
      { normalQuestion: "Food everyone acts healthier about than they are?", impostorQuestion: "Food that sounds healthy but isn't?" },
      { normalQuestion: "Meal you'd request for your last day alive?", impostorQuestion: "Meal you'd sentence an enemy to for a week?" },
      { normalQuestion: "Food trend you actually loved?", impostorQuestion: "Food trend you faked loving?" },
      { normalQuestion: "Food you'd eat every day if you had to?", impostorQuestion: "Food you couldn't survive a week of?" },
      { normalQuestion: "Restaurant you keep going back to?", impostorQuestion: "Restaurant everyone loves that you avoid?" },
      { normalQuestion: "Snack you hide from your friends?", impostorQuestion: "Snack you'd steal from anyone without guilt?" },
      { normalQuestion: "Best hangover cure?", impostorQuestion: "Worst drunk food decision you've made?" },
      { normalQuestion: "Food you hate but eat to seem sophisticated?", impostorQuestion: "Food that's embarrassingly basic that you love?" },
      { normalQuestion: "Best thing to eat when celebrating?", impostorQuestion: "Best thing to eat when spiraling?" },
    ],
  },
  {
    id: "hot-takes",
    name: "Hot Takes",
    emoji: "🔥",
    questions: [
      { normalQuestion: "Most toxic thing considered completely normal?", impostorQuestion: "Most normal thing labeled as toxic?" },
      { normalQuestion: "Biggest lie adults told you growing up?", impostorQuestion: "Most useless life lesson you were taught?" },
      { normalQuestion: "Most useless flex people do?", impostorQuestion: "Most impressive thing people ignore?" },
      { normalQuestion: "Most annoying couple behavior?", impostorQuestion: "Most annoying single-person behavior?" },
      { normalQuestion: "Relationship type that never works out?", impostorQuestion: "Relationship myth everyone still believes?" },
      { normalQuestion: "Most overrated life milestone?", impostorQuestion: "Most underrated life milestone?" },
      { normalQuestion: "Dumbest thing people fight about online?", impostorQuestion: "Weirdest hill people die on online?" },
      { normalQuestion: "Worst advice about love?", impostorQuestion: "Worst advice about money?" },
      { normalQuestion: "Most overrated success symbol?", impostorQuestion: "Most underrated sign of actually doing well?" },
      { normalQuestion: "Trait everyone wants but nobody admits?", impostorQuestion: "Trait everyone has but nobody admits?" },
      { normalQuestion: "Most overrated part of adulthood?", impostorQuestion: "Most underrated part of being young?" },
      { normalQuestion: "Dumbest social rule everyone still follows?", impostorQuestion: "Weirdest tradition nobody questions?" },
      { normalQuestion: "Most overrated person everyone admires?", impostorQuestion: "Most underrated person nobody respects enough?" },
      { normalQuestion: "Dumbest thing people spend money on?", impostorQuestion: "Best thing people are too stingy to spend on?" },
      { normalQuestion: "Most exhausting type of person at parties?", impostorQuestion: "Most underrated type of party person?" },
      { normalQuestion: "App that made society worse?", impostorQuestion: "App that secretly improved your life?" },
      { normalQuestion: "Most toxic trait people romanticize?", impostorQuestion: "Most underrated green flag people ignore?" },
      { normalQuestion: "Worst way to end a relationship?", impostorQuestion: "Most acceptable bad way to end a relationship?" },
      { normalQuestion: "Most overrated decade to have grown up in?", impostorQuestion: "Best era you wish you'd been alive in?" },
      { normalQuestion: "Life stage that's actually the worst?", impostorQuestion: "Life stage everyone dreads that's secretly great?" },
    ],
  },
  {
    id: "gaming-internet",
    name: "Gaming & Internet",
    emoji: "🎮",
    questions: [
      { normalQuestion: "Game that destroyed a friendship?", impostorQuestion: "Game that created a friendship?" },
      { normalQuestion: "Most toxic player type in multiplayer?", impostorQuestion: "Most annoying teammate personality?" },
      { normalQuestion: "App you check first thing after waking up?", impostorQuestion: "App you check last thing before sleeping?" },
      { normalQuestion: "Most embarrassing internet phase you had?", impostorQuestion: "Most iconic internet era you lived through?" },
      { normalQuestion: "Game you pretend to be good at?", impostorQuestion: "Game you're surprisingly good at?" },
      { normalQuestion: "Weirdest internet rabbit hole you fell into?", impostorQuestion: "Strangest YouTube channel you binged?" },
      { normalQuestion: "Best game to play when sad?", impostorQuestion: "Best game to play when furious?" },
      { normalQuestion: "Most cringe influencer behavior?", impostorQuestion: "Most annoying content creator type?" },
      { normalQuestion: "Game you'd delete from existence?", impostorQuestion: "Game you'd play for the rest of your life?" },
      { normalQuestion: "Best meme era of the internet?", impostorQuestion: "Worst era of social media?" },
      { normalQuestion: "Most addictive mechanic in any game?", impostorQuestion: "Most frustrating mechanic in any game?" },
      { normalQuestion: "Worst gaming rage moment you had?", impostorQuestion: "Most satisfying gaming moment ever?" },
      { normalQuestion: "Streamer or influencer you actually respect?", impostorQuestion: "Streamer or influencer you can't stand?" },
      { normalQuestion: "Most addictive mobile game you've played?", impostorQuestion: "Most pointless mobile game you wasted time on?" },
      { normalQuestion: "Best thing the internet invented?", impostorQuestion: "Worst thing the internet normalized?" },
      { normalQuestion: "Worst fandom to be part of?", impostorQuestion: "Most unhinged fandom you've witnessed?" },
      { normalQuestion: "Game that taught you life lessons?", impostorQuestion: "Game that made you worse as a person?" },
      { normalQuestion: "Most satisfying type of content to watch?", impostorQuestion: "Most toxic type of content you still watch?" },
      { normalQuestion: "Platform you'd delete if you could?", impostorQuestion: "Platform nobody uses that deserves a comeback?" },
      { normalQuestion: "Most cringe gaming moment in internet history?", impostorQuestion: "Most iconic internet moment that aged terribly?" },
    ],
  },
  {
    id: "travel-vibes",
    name: "Travel & Vibes",
    emoji: "🌴",
    questions: [
      { normalQuestion: "City you'd move to on impulse?", impostorQuestion: "City you'd never live in no matter what?" },
      { normalQuestion: "Best place for a messy group trip?", impostorQuestion: "Worst place to take your parents?" },
      { normalQuestion: "Country with the most attractive people?", impostorQuestion: "Country with the worst tourists?" },
      { normalQuestion: "Destination you'd go to alone?", impostorQuestion: "Destination you'd only go with people?" },
      { normalQuestion: "Best city for a crazy night out?", impostorQuestion: "Best city for a lazy do-nothing weekend?" },
      { normalQuestion: "Most overrated travel destination?", impostorQuestion: "Most overhyped travel experience?" },
      { normalQuestion: "Person in this room worst to travel with?", impostorQuestion: "Person in this room best to travel with?" },
      { normalQuestion: "Best place to get over a heartbreak?", impostorQuestion: "Best place to fall in love?" },
      { normalQuestion: "Funniest travel disaster you had?", impostorQuestion: "Worst travel horror story?" },
      { normalQuestion: "Best vibes country in the world?", impostorQuestion: "Most underrated country nobody visits?" },
      { normalQuestion: "Dream trip you'd take tomorrow if free?", impostorQuestion: "Trip everyone does that you'd skip?" },
      { normalQuestion: "Most spontaneous trip you've taken?", impostorQuestion: "Trip you planned forever but never took?" },
      { normalQuestion: "Best country for the food alone?", impostorQuestion: "Country with the most deceptive food photos?" },
      { normalQuestion: "Trip that changed who you are?", impostorQuestion: "Trip you thought would change you but didn't?" },
      { normalQuestion: "Most chaotic city you've been to?", impostorQuestion: "Most surprisingly boring city you visited?" },
      { normalQuestion: "Best travel buddy personality type?", impostorQuestion: "Worst travel buddy behavior you've experienced?" },
      { normalQuestion: "Country you'd move to right now if you could?", impostorQuestion: "Country you'd visit once and never return to?" },
      { normalQuestion: "Most overrated tourist trap you fell for?", impostorQuestion: "Hidden gem nobody believes is worth visiting?" },
      { normalQuestion: "Best travel memory you have?", impostorQuestion: "Trip you wish you could forget?" },
      { normalQuestion: "Best way to travel — solo or group?", impostorQuestion: "Worst person to road trip with type?" },
    ],
  },
];

// ─── In-Memory Store ──────────────────────────────────────────────────────────

const rooms = new Map<string, Room>();

const ANSWER_TIME_MS = 60_000;

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

function serializeRoom(room: Room) {
  const players = Array.from(room.players.values()).map((p) => {
    const showAnswer =
      room.phase === "reveal" ||
      room.phase === "voting" ||
      room.phase === "results";
    const showImpostor =
      room.phase === "results" || room.phase === "ended";
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      isHost: p.isHost,
      hasAnswered: p.hasAnswered,
      hasVoted: p.hasVoted,
      answer: showAnswer ? p.answer : p.hasAnswered ? "✓" : null,
      voteCount: room.phase === "results" ? p.voteCount : 0,
      isImpostor: showImpostor ? p.isImpostor : false,
    };
  });

  return {
    code: room.code,
    phase: room.phase,
    round: room.round,
    maxRounds: room.maxRounds,
    players,
    category: room.category,
    impostorCaughtLastRound: room.impostorCaughtLastRound,
    impostorIdLastRound: room.impostorIdLastRound,
    mostVotedPlayerId: room.mostVotedPlayerId,
    answerDeadline: room.answerDeadline,
    normalQuestion:
      room.phase === "reveal" ||
      room.phase === "voting" ||
      room.phase === "results"
        ? room.currentNormalQuestion
        : null,
    impostorQuestion:
      room.phase === "results" ? room.currentImpostorQuestion : null,
  };
}

function autoAdvanceIfExpired(room: Room) {
  if (
    room.phase === "answering" &&
    room.answerDeadline !== null &&
    Date.now() >= room.answerDeadline
  ) {
    for (const player of room.players.values()) {
      if (!player.hasAnswered) {
        player.answer = "…";
        player.hasAnswered = true;
      }
    }
    room.phase = "reveal";
    room.answerDeadline = null;
  }
}

// Cleanup stale rooms older than 3 hours
setInterval(
  () => {
    const cutoff = Date.now() - 3 * 60 * 60 * 1000;
    for (const [code, room] of rooms.entries()) {
      if (room.createdAt < cutoff) rooms.delete(code);
    }
  },
  30 * 60 * 1000,
);

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /rooms — create room
router.post("/rooms", (req, res) => {
  const { hostName, hostAvatar } = req.body as {
    hostName: string;
    hostAvatar?: string;
  };
  if (!hostName?.trim())
    return res.status(400).json({ error: "hostName is required" });

  let code = generateCode();
  while (rooms.has(code)) code = generateCode();

  const playerId = generateId();
  const player: Player = {
    id: playerId,
    name: hostName.trim(),
    avatar: hostAvatar?.trim() || "🎭",
    score: 0,
    isHost: true,
    hasAnswered: false,
    hasVoted: false,
    answer: null,
    voteCount: 0,
    isImpostor: false,
    votedFor: null,
  };

  const room: Room = {
    code,
    hostId: playerId,
    phase: "lobby",
    round: 0,
    maxRounds: 0,
    players: new Map([[playerId, player]]),
    impostorId: null,
    category: null,
    currentNormalQuestion: null,
    currentImpostorQuestion: null,
    impostorCaughtLastRound: null,
    impostorIdLastRound: null,
    mostVotedPlayerId: null,
    answerDeadline: null,
    usedQuestions: new Map(),
    createdAt: Date.now(),
  };

  rooms.set(code, room);
  return res.status(201).json({ playerId, roomCode: code, isHost: true });
});

// GET /rooms/:code — get room state
router.get("/rooms/:code", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  autoAdvanceIfExpired(room);
  return res.json(serializeRoom(room));
});

// POST /rooms/:code/join — join a room
router.post("/rooms/:code/join", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  if (room.phase !== "lobby")
    return res.status(400).json({ error: "Game already in progress" });

  const { playerName, avatar } = req.body as {
    playerName: string;
    avatar?: string;
  };
  if (!playerName?.trim())
    return res.status(400).json({ error: "playerName is required" });

  const nameTaken = Array.from(room.players.values()).some(
    (p) => p.name.toLowerCase() === playerName.trim().toLowerCase(),
  );
  if (nameTaken)
    return res
      .status(400)
      .json({ error: "Name already taken in this room" });

  const playerId = generateId();
  room.players.set(playerId, {
    id: playerId,
    name: playerName.trim(),
    avatar: avatar?.trim() || "🎭",
    score: 0,
    isHost: false,
    hasAnswered: false,
    hasVoted: false,
    answer: null,
    voteCount: 0,
    isImpostor: false,
    votedFor: null,
  });

  return res.json({ playerId, roomCode: room.code, isHost: false });
});

// POST /rooms/:code/start — start round (host only)
router.post("/rooms/:code/start", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });

  const { playerId, deckId, maxRounds, customNormal, customImpostor } =
    req.body as {
      playerId: string;
      deckId?: string;
      maxRounds?: number;
      customNormal?: string;
      customImpostor?: string;
    };

  if (room.hostId !== playerId)
    return res.status(403).json({ error: "Only the host can start the game" });
  if (room.players.size < 2)
    return res.status(400).json({ error: "Need at least 2 players" });

  if (room.round === 0 && typeof maxRounds === "number" && maxRounds > 0) {
    room.maxRounds = maxRounds;
  }

  if (customNormal?.trim() && customImpostor?.trim()) {
    room.currentNormalQuestion = customNormal.trim();
    room.currentImpostorQuestion = customImpostor.trim();
    room.category = "✍️ Custom";
  } else {
    const deck =
      (deckId ? DECKS.find((d) => d.id === deckId) : null) ??
      DECKS[Math.floor(Math.random() * DECKS.length)];

    const used = room.usedQuestions.get(deck.id) ?? [];
    const available = deck.questions
      .map((_, i) => i)
      .filter((i) => !used.includes(i));
    const pool = available.length > 0 ? available : deck.questions.map((_, i) => i);
    if (available.length === 0) room.usedQuestions.set(deck.id, []);

    const qIdx = pool[Math.floor(Math.random() * pool.length)];
    room.usedQuestions.set(deck.id, [
      ...(room.usedQuestions.get(deck.id) ?? []),
      qIdx,
    ]);

    room.category = `${deck.emoji} ${deck.name}`;
    room.currentNormalQuestion = deck.questions[qIdx].normalQuestion;
    room.currentImpostorQuestion = deck.questions[qIdx].impostorQuestion;
  }

  // Pick impostor
  const playerIds = Array.from(room.players.keys());
  const nonHostIds = playerIds.filter((id) => id !== room.hostId);
  const pool = nonHostIds.length > 0 ? nonHostIds : playerIds;
  const impostorId = pool[Math.floor(Math.random() * pool.length)];

  room.impostorId = impostorId;
  room.phase = "answering";
  room.round += 1;
  room.answerDeadline = Date.now() + ANSWER_TIME_MS;
  room.impostorCaughtLastRound = null;
  room.impostorIdLastRound = null;
  room.mostVotedPlayerId = null;

  for (const player of room.players.values()) {
    player.hasAnswered = false;
    player.hasVoted = false;
    player.answer = null;
    player.voteCount = 0;
    player.votedFor = null;
    player.isImpostor = player.id === impostorId;
  }

  return res.json(serializeRoom(room));
});

// GET /rooms/:code/question — get player's secret question
router.get("/rooms/:code/question", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });

  const { playerId } = req.query as { playerId: string };
  const player = room.players.get(playerId);
  if (!player) return res.status(404).json({ error: "Player not found" });

  if (room.phase !== "answering" || !room.currentNormalQuestion)
    return res.status(400).json({ error: "Game not in answering phase" });

  const isImpostor = player.id === room.impostorId;
  return res.json({
    question: isImpostor
      ? room.currentImpostorQuestion
      : room.currentNormalQuestion,
    isImpostor,
  });
});

// POST /rooms/:code/answer — submit answer
router.post("/rooms/:code/answer", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  if (room.phase !== "answering")
    return res.status(400).json({ error: "Not in answering phase" });

  const { playerId, answer } = req.body as {
    playerId: string;
    answer: string;
  };
  const player = room.players.get(playerId);
  if (!player) return res.status(400).json({ error: "Player not found" });
  if (!answer?.trim())
    return res.status(400).json({ error: "Answer is required" });

  player.answer = answer.trim();
  player.hasAnswered = true;

  return res.json(serializeRoom(room));
});

// POST /rooms/:code/reveal — move to reveal phase (host only)
router.post("/rooms/:code/reveal", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { playerId } = req.body as { playerId: string };
  if (room.hostId !== playerId)
    return res.status(403).json({ error: "Only the host can reveal answers" });
  room.phase = "reveal";
  return res.json(serializeRoom(room));
});

// POST /rooms/:code/start-voting — move reveal → voting (host only)
router.post("/rooms/:code/start-voting", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { playerId } = req.body as { playerId: string };
  if (room.hostId !== playerId)
    return res
      .status(403)
      .json({ error: "Only the host can start voting" });
  room.phase = "voting";
  return res.json(serializeRoom(room));
});

// POST /rooms/:code/vote — submit vote
router.post("/rooms/:code/vote", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  if (room.phase !== "voting")
    return res.status(400).json({ error: "Not in voting phase" });

  const { playerId, targetPlayerId } = req.body as {
    playerId: string;
    targetPlayerId: string;
  };

  const voter = room.players.get(playerId);
  if (!voter) return res.status(400).json({ error: "Player not found" });
  if (voter.hasVoted)
    return res.status(400).json({ error: "Already voted" });
  if (playerId === targetPlayerId)
    return res.status(400).json({ error: "Cannot vote for yourself" });

  const target = room.players.get(targetPlayerId);
  if (!target)
    return res.status(400).json({ error: "Target player not found" });

  voter.hasVoted = true;
  voter.votedFor = targetPlayerId;
  target.voteCount += 1;

  const allVoted = Array.from(room.players.values()).every((p) => p.hasVoted);
  if (allVoted) {
    let maxVotes = 0;
    let mostVotedId = "";
    for (const p of room.players.values()) {
      if (p.voteCount > maxVotes) {
        maxVotes = p.voteCount;
        mostVotedId = p.id;
      }
    }
    room.mostVotedPlayerId = mostVotedId;
    room.impostorCaughtLastRound = mostVotedId === room.impostorId;
    room.impostorIdLastRound = room.impostorId;

    if (!room.impostorCaughtLastRound && room.impostorId) {
      const impostor = room.players.get(room.impostorId);
      if (impostor) impostor.score += 1;
    }
    room.phase = "results";
  }

  return res.json(serializeRoom(room));
});

// POST /rooms/:code/next — back to lobby
router.post("/rooms/:code/next", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { playerId } = req.body as { playerId: string };
  if (room.hostId !== playerId)
    return res
      .status(403)
      .json({ error: "Only the host can start next round" });
  room.phase = "lobby";
  return res.json(serializeRoom(room));
});

// POST /rooms/:code/end — end the game (host only)
router.post("/rooms/:code/end", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { playerId } = req.body as { playerId: string };
  if (room.hostId !== playerId)
    return res.status(403).json({ error: "Only the host can end the game" });
  room.phase = "ended";
  return res.json(serializeRoom(room));
});

// POST /rooms/:code/kick — kick a player (host only)
router.post("/rooms/:code/kick", (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { playerId, targetPlayerId } = req.body as {
    playerId: string;
    targetPlayerId: string;
  };
  if (room.hostId !== playerId)
    return res
      .status(403)
      .json({ error: "Only the host can kick players" });
  room.players.delete(targetPlayerId);
  return res.json(serializeRoom(room));
});

export { router as roomsRouter };
