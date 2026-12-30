import { IAPGameState, IClickResult, IIndividualState, IRenderOpts, IScores, IValidationResult, type ChatLogEntry, type ChatLogLine, type StructuredRenderLabel } from "./_base.js";
import { GameBaseSequenced } from "./_turn-sequenced.js";
import type { IGamePly } from "./_turn-model.js";
import { APGamesInformation } from "../schemas/gameinfo.js";
import { APRenderRep, AreaButtonBar, AreaKey, AreaPieces, ButtonBarButton, Glyph, MarkerGlyph, MarkerOutline, PiecesAreaLabeledPiece } from "@abstractplay/renderer/build/schemas/schema";
import type { ColourResolvable, Colourfuncs } from "@abstractplay/renderer/build/schemas/schema";
import { APMoveResult } from "../schemas/moveresults.js";
import { Direction, DirectionCardinal, replacer, reviver, shuffle, UserFacingError } from "../common/index.js";
import { UnboundedSquareBoard } from "../common/unbounded-square-board.js";
import { Deck, Card, TarotCard, extendedCards as allCards, extraCourtRanks, ranks, suits } from "../common/tarot/index.js";
import { GnosticaBoard } from "./gnostica/board.js";
import { CellContents, ICellContents, cardPointValue, UNREVEALED_CARD, UNREVEALED_UID } from "./gnostica/cell.js";
import { Piece, Pips, Orientation, cardinalOrientations } from "./gnostica/piece.js";
import { MAJOR_ARCANA, MajorArcanaDef, POWERS, PowerOpts, PowerStep, SPECIAL_POWER_NAMES, SpecialPower, SuitPrimitive } from "./gnostica/majorArcana.js";
import { generateRandomMove } from "./gnostica/randomMove.js";
import i18next from "i18next";

export const gameApgamesEn = {
    validation: {
        ALREADY_ANNOUNCED: "You cannot declare your final round during another player's final round.",
        ALREADY_MAX_SIZE: "The target is already size 3 and cannot grow any larger.",
        ALREADY_ON_BOARD: "You cannot make an initial placement because you already have pieces on the board.",
        AMBIGUOUS_PIECE_REF: "More than one piece fit the move string provided.  Please be more specific.",
        BAD_BID_POSITION: "Your bid should be a number from 1 to {{max}}, representing the position of a card in your hand.",
        BAD_DAMAGE: "A minion of size {{size}} cannot deal {{pips}} damage.",
        BAD_DISTANCE: "Distance {{dist}} is too far for a minion of size {{size}}.",
        BAD_DRAW_COUNT: "You cannot draw {{requested}} cards.  Choose a number from 0 to {{max}}.",
        BAD_GROWTH_VALUE: "A territory cannot grow from value {{current}} to value {{newValue}}.",
        BAD_ORIENTATION: "The orientation of a piece was malformed.",
        BAD_SHRINK_VALUE: "A minion of size {{pips}} cannot shrink a territory from value {{current}} to value {{newValue}}.",
        CANT_END_IN_VOID: "The Hermit (VIIII) cannot move a piece to the void.",
        CANT_PUSH_ONTO_SELF: "The move didn't move the territory anywhere.",
        CARD_NOT_ON_BOARD: "That card is not currently on the board.",
        CARD_UID_REQUIRED: "No card was provided when creating a new territory.",
        CELL_FULL: "There are already 3 or more pieces in the destination cell.",
        CELL_HAS_ENEMY: "This move is not permitted when there are enemies in the territory.",
        CHOOSE_ACTION: "Click a button to choose your action.",
        CLICK_BUTTON: "Choose one of the buttons.",
        CLICK_CELL: "Click a cell on the board.",
        CLICK_DISCARDS: "Click cards in the discard pile.",
        CLICK_FACING: "Click the piece's cell to face it up, or a cell next to it to face that way.",
        CLICK_HAND: "Click a card in your hand.",
        CLICK_HAND_OR_DESTROY: "Click a card in your hand, or click Destroy Territory if available.",
        CLICK_HAND_OR_DRAW: "Click a card in your hand, or click Draw a card.",
        DESTINATION_HAS_ENEMY: "This move is not permitted when there are enemies in the target wasteland.",
        DESTROYED_NEEDS_NO_CARD: "No replacement card is needed when destroying a territory.",
        DISCARD_AND_DRAW: "Click hand cards to discard, if any, then choose how many to draw.",
        DRAW_PILE_EMPTY: "There are no cards to draw.",
        HERMIT_NEEDS_EMPTY: "The Hermit (VIIII) cannot move a piece to an occupied card.",
        HIEROPHANT_MUST_TARGET_ENEMY: "The Hierophant (V) must target an enemy piece.",
        HIEROPHANT_SKIPPED_NO_TARGET: "There is no enemy piece for {{card}} to replace, so that part of its power will be skipped when you submit.",
        INITIAL_INSTRUCTIONS_BID: "Click a card in your hand to bid.",
        INITIAL_INSTRUCTIONS_REDRAW: "Click cards in the bidding pool to refill your hand to six cards.",
        INITIAL_INSTRUCTIONS_PLACE: "Place one 1-pip pyramid onto the board on any unoccupied territory or wasteland space.",
        INVALID_MOVE: "The move was malformed. {{reason}}",
        KO: "In the ko variant, you may not repeat the game state from the end of your previous turn.",
        LABEL_BIDDING_POOL: "Bidding pool",
        LABEL_DECK: "Cards in deck",
        LABEL_DISCARDS: "Discard pile",
        LABEL_HAND: "{{player}}'s hand",
        LABEL_HAND_DECLARER: "{{player}}'s hand (declarer)",
        LABEL_WARNING: "This is a declaration round!",
        MAGICIAN_NEEDS_AS: "The Magician (I) must choose its suit using the \"as\" keyword.",
        MAY_CONTINUE: "Looks like a valid move. You may submit now, or keep going.",
        MAY_ORIENT: "Looks like a valid move. You may also click the piece's cell, or a cell next to it, to change the way it faces, or click Skip Reorient if it's offered.",
        LOST_IN_VOID: "If you submit now, the piece in the void will be destroyed.",
        REST_SKIPPED: "If you submit now, the rest of the card's power will be skipped.",
        NO_VICTIM_THERE: "There is no such enemy piece in that cell.",
        PAIRED_STEP_REQUIRED: "This move is only legal as the first half of the card's shortcut - add the card's second step, acting on the same piece.",
        SAME_TARGET_REQUIRED: "The card's shortcut only works if its second step acts on the same piece the first step just produced.",
        SKIP_NOT_ALLOWED: "This card's first power can't be skipped.",
        MOON_MUST_RESTORE_CAPACITY: "The Moon (XVIII) moved a piece into an already-full territory, so its attack must destroy a piece there to bring it back within the 3-piece limit.",
        MUST_BE_SPOT_CARD: "A newly created territory must be a spot card (ranks A through 10).",
        MUST_PLACE_FIRST: "You have no pieces on the board, so you are required to use your entire turn to place one 1-pip pyramid onto the board.",
        MUST_TARGET_ENEMY: "You must select an enemy in the target territory in order to create another enemy there.",
        MUST_TARGET_FACING: "You must target the cell which your minion is pointing at.",
        MUST_TARGET_SELF: "An upright minion must target its own cell.",
        NOTHING_TO_ATTACK: "There is no territory there to attack.",
        NOTHING_TO_GROW: "There is no territory there to grow.",
        NOT_AN_ELIGIBLE_MINION: "The selected minion is not eligible to act.",
        NOT_A_WASTELAND: "You may ony create territory in a wasteland space.",
        NOT_IN_HAND: "That card is not in your hand.",
        NOT_YOUR_MINION: "The selected piece is not yours.",
        NO_CARD_THERE: "There is no territory there to activate.",
        NO_MINIONS_THERE: "You must have a minion in the territory in order to use it.",
        NO_POWER_STEPS_HERE: "The move is incomplete.",
        NO_SUCH_MAJOR_ON_BOARD: "That major arcana card is not currently on the board.",
        NO_SUCH_TILE: "That card is not on the board.",
        NO_TERRITORY_THAT_WAY: "There is no territory there to move.",
        NOTHING_TO_DECLINE: "There's nothing to decline right now.",
        ORIENT_NO_OP: "The piece is already facing in that direction.  Please choose a different direction or a different action.",
        PLACE_OCCUPIED: "Initial placements must be on an unoccupied territory or wasteland space.",
        PLACE_VOID: "You may not make an initial placement in the void.",
        PUSH_NEEDS_WASTELAND: "You may only push a territory into a wasteland space, not another occupied space or the void.",
        REDRAW_COUNT_MISMATCH: "You must draw exactly {{needed}} card(s) from the bidding pool, not {{requested}}.",
        REDRAW_UID_NOT_IN_POOL: "That card is not available to draw from the bidding pool.",
        REPLACEMENT_CARD_REQUIRED: "You must provide the replacement territory from your hand.",
        ROD_NEEDS_FACING: "You may not take a Rods action with an upright minion.",
        STASH_EMPTY: "Player {{playerNum}} has no pieces of size {{size}} left in their stash, so you cannot perform this action.",
        SUBMIT_TO_CONTINUE: "Submit, and your turn will continue.",
        TARGET_IS_VOID: "You may not create a piece in the void.",
        TOO_FEW_PIPS: "Your minion does not have enough pips to attack this enemy.",
        TOO_FEW_PIPS_TERRITORY: "Your minion does not have enough pips to attack this territory.",
        TOO_MANY_TO_DRAW: "You may not draw more than {{maxDraw}} cards.",
        TRADEHANDS_MUST_TARGET_ENEMY: "You must target an enemy piece in order to trade hands.",
        TRADEHANDS_SKIPPED_NO_TARGET: "There is no one for {{card}} to trade hands with, so that part of its power will be skipped when you submit.",
        UNKNOWN_CARD: "The requested territory was not found.",
        WORLD_SELF_REFERENCE: "You cannot use World (XXI) on World itself.  Please choose a different major arcana card.",
        WRONG_PHASE: "\"{{move}}\" is not a legal move right now.",
    },
    variants: {
        "#target": {
            description: "The default target score is 9 points worth of territory.",
            name: "9 points",
        },
        "target-8": {
            description: "A target of 8 points worth of territory, for a shorter game.",
            name: "8 points",
        },
        "target-10": {
            description: "A target of 10 points worth of territory, for a longer game.",
            name: "10 points",
        },
        bidding: {
            description: "The start player is determined by a blind bidding process involving hand cards.",
            name: "Opening bidding",
        },
        "#courts": {
            name: "Standard court cards",
        },
        "courts-1": {
            description: "Each suit gains one extra court card (Z), in order to alter the balance of the deck.",
            name: "One extra court card",
        },
        "courts-2": {
            description: "Each suit gains two extra court cards (Y and Z), in order to alter the balance of the deck.",
            name: "Two extra court cards",
        },
        "courts-3": {
            description: "Each suit gains three extra court cards (X–Z), in order to alter the balance of the deck.",
            name: "Three extra court cards",
        },
        "courts-4": {
            description: "Each suit gains four extra court cards (W–Z), in order to alter the balance of the deck.",
            name: "Four extra court cards",
        },
        "courts-5": {
            description: "Each suit gains five extra court cards (V–Z), in order to alter the balance of the deck.",
            name: "Five extra court cards",
        },
        "courts-6": {
            description: "Each suit gains six extra court cards (U–Z), in order to alter the balance of the deck.",
            name: "Six extra court cards",
        },
        ko: {
            description: "Add a ko rule: you may not repeat the game state (the board, pieces, discard pile, draw pile, and the contents of your hand) from the end of your previous turn.",
            name: "Ko",
        },
        "no-majors": {
            description: "No major arcana appear in the random starting layout, making for a longer and less swingy game.",
            name: "No major arcana",
        },
    },
    buttons: {
        attack_for: "Attack for {{n}}",
        attack_theirs: "Attack {{player}}'s",
        attack_own: "Attack own",
        attack_territory: "Attack Territory",
        choose_minion: "Choose Minion",
        create_enemy: "Create Enemy",
        create_enemy_theirs: "Create Enemy {{player}}'s",
        create_minion: "Create Minion",
        create_territory: "Create Territory",
        decline_named: "Decline {{card}}",
        declare: "(Declare)",
        destroy_territory: "Destroy Territory",
        discard: "Discard/Draw",
        discard_card: "Discard/Draw ({{card}})",
        draw_card: "Draw a card",
        draw_n: "Draw {{n}}",
        grow_theirs: "Grow {{player}}'s",
        grow_own: "Grow own",
        grow_territory: "Grow Territory",
        move_own: "Move own",
        orient: "Orient",
        orient_theirs: "Orient {{player}}'s",
        orient_own: "Orient own",
        pips: "{{size}}-pip",
        place: "Place",
        play: "Play Card",
        play_card: "Play Card ({{card}})",
        play_named: "Play Card {{card}}",
        push_theirs: "Push {{player}}'s",
        push_own: "Push own",
        push_territory: "Push Territory",
        replace_theirs: "Replace {{player}}'s",
        skip_power: "Skip Power",
        skip_reorient: "Skip Reorient",
        special_power: "Special Power",
        suit_cups: "Cups",
        suit_discs: "Discs",
        suit_rods: "Rods",
        suit_swords: "Swords",
        teleport_theirs: "Teleport {{player}}'s",
        teleport_own: "Teleport own",
        teleport_territory: "Teleport Territory",
        trade_theirs: "Trade with {{player}}'s",
        undeclare: "(Undeclare)",
        undo: "Undo",
        use: "Use Territory",
        use_card: "Use Territory ({{card}})",
    },
    displays: {
        "#icons": {
            description: "Draw cards with the traditional Gnostica power icons.",
            name: "Show icons",
        },
        "circles": {
            description: "Draw cards with the traditional Gnostica power icons in circles.",
            name: "Show icons in circles",
        },
        "letters": {
            description: "Replace all card icons with letters.",
            name: "Use letters",
        },
        "card-names": {
            description: "Show (abbreviated) names of major arcana cards in your hand.",
            name: "Name major arcana in hand",
        },
        "larger-cards": {
            description: "On the board, display card icons larger when unoccupied.",
            name: "Magnify cards",
        },
        "power-names": {
            description: "Display the name of each card power beside its icon in the active card's key.",
            name: "Name active powers",
        },
    },
};
export const gameApresultsEn = {
    ANNOUNCE: {
        decline: "{{player}} declined {{card}}'s power.",
        declore: "{{player}} ended their declared last turn with a score of {{count}}.",
        default: "Bidding is resolved. Turn order for the rest of the game will be {{turnOrder}}. Cards will be drawn from the bidding pool in the order {{redrawOrder}}.",
    },
    CONVERT: {
        hierophant: "{{player}} converted {{target}}'s piece to their own at {{where}}.",
        piece: "{{player}} grew {{target}}'s piece to {{into}} at {{where}}.",
        piece_own: "{{player}} grew their piece to {{into}} at {{where}}.",
        piece_shrink: "{{player}} shrank {{target}}'s piece to {{into}} at {{where}}.",
        piece_shrink_own: "{{player}} shrank their own piece to {{into}} at {{where}}.",
        tile: "{{player}} grew the territory at {{where}} from {{what}} into {{into}}.",
        tile_shrink: "{{player}} shrank the territory at {{where}} from {{what}} into {{into}}.",
    },
    DECKDRAW: {
        deck: "{{player}} drew {{count}} card(s) from the deck.",
        discard: "{{player}} drew {{count}} card(s) from the discard pile.",
        fool: "{{player}} drew {{what}}.",
        fool_fail: "{{player}} was unable to draw a card for The Fool (0).",
        hand: "{{player}} played {{what}}.",
        pool: "{{player}} drew card(s) {{what}} from the bidding pool.",
    },
    DECLARE: {
        default: "{{player}} declared their last turn with a score of {{count}}.",
    },
    DESTROY: {
        piece: "{{player}} destroyed {{target}}'s {{what}}-pip piece.",
        piece_own: "{{player}} destroyed their own {{what}}-pip piece.",
        tile: "{{player}} destroyed {{what}} at {{where}}.",
    },
    MOVE: {
        hermit_piece: "{{player}} teleported {{target}}'s {{what}}-pip piece from {{from}} to {{to}}.",
        hermit_piece_own: "{{player}} teleported their {{what}}-pip piece from {{from}} to {{to}}.",
        hermit_tile: "{{player}} teleported the territory at {{from}} to {{to}}.",
        rod_piece_own: "{{player}} moved their own {{what}}-pip piece from {{from}} to {{to}}.",
        rod_push: "{{player}} pushed {{target}}'s {{what}}-pip piece from {{from}} to {{to}}.",
        rod_push_own: "{{player}} pushed their own {{what}}-pip piece from {{from}} to {{to}}.",
        rod_tile: "{{player}} pushed the territory at {{from}} to {{to}}.",
        rod_void: "{{player}} pushed {{target}}'s {{what}}-pip piece from {{from}} into the void.",
        rod_void_own: "{{player}} pushed their own {{what}}-pip piece from {{from}} into the void.",
        rod_void_self: "{{player}} moved their own {{what}}-pip piece from {{from}} into the void.",
    },
    ORIENT: {
        default: "{{player}} oriented {{target}}'s {{what}}-pip piece at {{where}} {{facing}}-ward.",
        default_own: "{{player}} oriented a {{what}}-pip minion at {{where}} {{facing}}-ward.",
    },
    PLACE: {
        discard: "{{player}} discarded {{what}}.",
        enemy: "{{player}} added a new piece of {{target}}'s to {{where}}.",
        initial: "{{player}} placed their first piece at {{where}}.",
        own: "{{player}} added one of their pieces to {{where}}.",
        territory: "{{player}} placed a new territory, {{what}}, at {{where}}.",
    },
    SELECT: {
        default: "{{player}} selected a bid card.",
    },
    SWAP: {
        default: "{{player}} traded hands with {{target}}.",
    },
    USE: {
        default: "{{player}} used {{what}}.",
        world: "{{player}} borrowed the power of {{what}}.",
    },
};

export type playerid = 1|2|3|4|5|6;

type Stash = [number, number, number];

interface ILegendObj {
    [key: string]: Glyph|[Glyph, ...Glyph[]];
}

interface PowerFailure {
    key: string;
    params?: Record<string, unknown>;
}

const cardByUid = (uid: string): TarotCard => allCards().find(c => c.uid === uid)!;

// Takes the card out of the pile, which must hold it: a card named twice has already left by the second time.
const removeCard = (pile: string[], uid: string): void => {
    const at = pile.indexOf(uid);
    if (at < 0) {
        throw new Error(`The card ${uid} is not where it was expected to be`);
    }
    pile.splice(at, 1);
};

// Rods - Move

// Discs - Grow

// How many cards a Judgement draw may take in all: one per pip of the acting minion, as far as the hand has room.
const judgementDrawRoom = (minionSize: number, handSize: number): number => Math.min(minionSize, Math.max(0, 6 - handSize));

// ---- Power step grammar: suit/mode constants and IStep-based mode inference (never legality) ----

// The four minor-arcana suits.
type MinorSuitUid = "C" | "R" | "D" | "S";
// Rods/Discs/Swords' own step target, and Hermit's fly mode (same shape, different power).
type TargetMode = "piece" | "tile";
type CupsMode = "own" | "enemy" | "new";
type MinorMode = CupsMode | TargetMode;

// The four minor-arcana suits.
const ALL_SUITS: { uid: MinorSuitUid; label: string }[] = [
    { uid: "C", label: "apgames:buttons.gnostica.suit_cups" },
    { uid: "R", label: "apgames:buttons.gnostica.suit_rods" },
    { uid: "D", label: "apgames:buttons.gnostica.suit_discs" },
    { uid: "S", label: "apgames:buttons.gnostica.suit_swords" },
];

// What a target button does to a piece, with its label for the player's own piece and for another player's.
type TargetVerb = "orient" | "trade" | "replace" | "createEnemy" | "push" | "move" | "grow" | "attack" | "teleport";
const TARGET_LABELS: Record<TargetVerb, { own?: string; other?: string }> = {
    orient: { own: "apgames:buttons.gnostica.orient_own", other: "apgames:buttons.gnostica.orient_theirs" },
    trade: { other: "apgames:buttons.gnostica.trade_theirs" },
    replace: { other: "apgames:buttons.gnostica.replace_theirs" },
    createEnemy: { other: "apgames:buttons.gnostica.create_enemy_theirs" },
    push: { own: "apgames:buttons.gnostica.push_own", other: "apgames:buttons.gnostica.push_theirs" },
    move: { own: "apgames:buttons.gnostica.move_own" },
    grow: { own: "apgames:buttons.gnostica.grow_own", other: "apgames:buttons.gnostica.grow_theirs" },
    attack: { own: "apgames:buttons.gnostica.attack_own", other: "apgames:buttons.gnostica.attack_theirs" },
    teleport: { own: "apgames:buttons.gnostica.teleport_own", other: "apgames:buttons.gnostica.teleport_theirs" },
};

// The verb each suit spells its step with.
const SUIT_VERBS: Record<MinorSuitUid, string> = { C: "create", R: "move", D: "grow", S: "shrink" };

// The verb each of these special powers' step is spelled with; a step with any other action is not this power's step, however its fields happen to line up.
const SPECIAL_STEP_ACTIONS: Partial<Record<SpecialPower, string>> = {
    orientMinion: "orient",
    orientAny: "orient",
    hierophantReplace: "replace",
    hermitTeleport: "fly",
    tradeHands: "trade",
    judgementDraw: "draw",
};
// ---- end of the power helpers ----

// card.suit.uid is typed as plain `string` by tarot, but is always one of the 4 minor suits.
const suitUidOf = (card: TarotCard): MinorSuitUid => card.suit.uid as MinorSuitUid;

const MUTED_FILL: Colourfuncs = { func: "flatten", fg: "_context_strokes", bg: "_context_background", opacity: 0.15 };
// The greyed button: a mid grey in the dark theme, lightened to about #ccc in the light theme.
const GREYED_BUTTON_FILL: Colourfuncs = {
    func: "flatten",
    fg: { func: "flatten", fg: "_context_strokes", bg: "_context_fill", opacity: 0.71 },
    bg: "_context_background",
    opacity: 0.2,
};

// Major arcana chaining uses frames: the board before each step of a move of 2+ steps, as in Frogger and Rincala.  Discards are abbreviated.
export type FrameState = {
    board: UnboundedSquareBoard<CellContents>;
    discardSummary: DiscardSummary;
};

// One button-bar choice, before its value gets a `<prefix>_` prepended.
interface ChoiceOption {
    value: string;
    label?: string | StructuredRenderLabel;
    glyph?: string; // A legend key; the render adds the entry for a piece's or a suit's.
    glyphPosition?: "prefix" | "suffix"; // Defaults to suffix.
    disabled?: boolean; // Crossed out, and inert when clicked.
}

// A minion's board location; `piece` carries owner/size/orientation for a newMinion predicted by validate* before the board is actually mutated.
export interface IPieceRef {
    cell: string;
    piece: Piece;
}

const xy = (cell: string): [number, number] => GnosticaBoard.algebraic2coords(cell);

// A legal move still waiting on its next input; validateMove words it from the step's own choices.
const AWAITING_INPUT: IValidationResult = { valid: true, complete: -1, message: "" };

// What a single suit-power step did, for chaining later steps of the same major-arcana activation (which of the acting player's own pieces moved).
export interface IStepOutcome {
    newMinion?: IPieceRef;
    // The EXISTING pool entry (matched by cell and piece) newMinion supersedes - unset only when nothing existing became invalid (Cups' "create").
    replacesMinion?: IPieceRef;
    // Hand off to a DIFFERENT card's power array (World's target, or Fool's flip).
    pushPower?: { cardUid: string; minions: IPieceRef[] };
    // Must pause here regardless of further supplied step segments - the outcome is hidden (Fool's flip) or a later sibling step needs it (High Priestess).
    forcePause?: boolean;
    // This step's tokens still carry a trailing "?" (Cups "own" creation's mandatory facing) - read by validatePowerSteps as complete:0.
    softComplete?: boolean;
    // Rods "piece" mode's own landing cell, regardless of the moved piece's owner (newMinion is only set for the acting player's own) - Moon's own capacity-restoration check reads this.
    movedToCell?: string;
    // Swords "piece" mode's own cell, set only when the target was fully destroyed (not just shrunk in place) - Moon's own capacity-restoration check reads this too.
    destroyedAtCell?: string;
    // A one-step shortcut (Strength's +2 grow, Sun's royalty create, Death's both-swords shrink) already did the card's whole job, so its remaining steps are spent.
    consumesRest?: boolean;
    // Swords: the pips actually removed - applyPowerStep compares it with the minion's size to decide consumesRest, so applying never needs the minion.
    shrunkBy?: number;
    // The piece a grow/create/move produced, for the not-tracked (an enemy's) cases newMinion leaves out - a two-step shortcut's second step must act on it.
    producedPiece?: IPieceRef;
}

// The non-mutating validator's verdict on one step: a failure, or a pass where `complete: false` marks a still-building step, not a finished one.
// What a passing step actually did comes from applying it (see IStepOutcome), never from the validator.
// A step's legality: what's wrong with it, or how far it got.
type StepValidation =
    | PowerFailure
    // `mayAddMore`: a Judgement draw that could still take this many more discards, so the move can be submitted as it is but isn't finished.
    | { complete?: false; mayAddMore?: number };

// resolvePieceRef's result: "ok" (exactly one), "not_found" (zero matches, which includes text that isn't a piece reference), or "ambiguous" (2+, narrowable by more fields).
type PieceRefResolution =
    | { kind: "ok"; ref: IPieceRef }
    | { kind: "not_found" }
    | { kind: "ambiguous" };

export interface IParsedMove {
    announceLast: boolean;
    asUid?: string;  //for World
    asSuit?: string; //for Magician
    error?: string;
    head: string | undefined;  //Head may be absent.
    steps: IStep[];
    valid: boolean;
    viaUid?: string; //for Fool and High Priestess
}

export interface IStep {
    action: string;
    amount?: number;
    atCell?: string;
    card?: string; 
    cardList?: string[]; 
    complete?: number;
    direction?: string;
    drawn?: boolean;
    mode?: MinorMode;   //Includes Hermit's targetModes
    targetPiece?: string;
    targetCell?: string;
    withPiece?: string;
}

// The engine-side view of an in-progress "use"/"play" click sequence, reconstructed fresh from the move string every call, never persisted.
interface IPendingStep {
    // The move this step was found in; a click rebuilds it with the step changed.
    move: IParsedMove;
    // The card whose steps this pending step belongs to - the root card until a push happens (World's target, Fool's reveal); named on the button bar.
    activeCardUid: string;
    // This step's suit - the card's own for a minor, or the mapped primitive's for a major (create→C/move→R/grow→D/attack→S); unset for a `special` step.
    suitUid?: MinorSuitUid;
    // Set instead of suitUid for a major card's `special` power.
    special?: SpecialPower;
    // The acting player's eligible pieces plus any newMinion chained in from earlier complete steps of the same activation.
    minions: IPieceRef[];
    // Resolved from this step's typed minionRef, or minions[0] as a preview default; minionAmbiguous gates whether that default is trustworthy.
    minion: IPieceRef;
    minionAmbiguous: boolean;
    minionCandidates: IPieceRef[];
    // Earlier complete power-step segments of the same activation, as typed IStep objects; always [] for a minor card.
    priorSteps: IStep[];
    // computeShortcutOpts's result for the CURRENT step - lets unavailableModes's button pre-filter account for a same-target-shortcut/Moon card.
    opts: PowerOpts;
    // The one piece this step may act on, when the step before it was only legal as the first half of a shortcut.
    mustTarget?: IPieceRef;
    // The current step's own content as typed so far, already resolved into an IStep - completeness gates and click handlers read it directly.
    istep: IStep;
    // Set on the move's last step when it is complete: it stays the pending step for what a click can still add to it.
    finished?: boolean;
    // The step waiting behind a finished one whose piece can still be turned: board clicks turn the piece until the buttons go on.
    next?: IPendingStep;
    // The game as it stands after every completed step above was applied to a clone of the committed state; refs, candidates and lookups for this step resolve against its board.
    game: GnosticaGame;
}

// What applying a card's powers left for move() to continue: nothing, the Fool used, a High Priestess round, or Justice's trade.
type PowerOutcome = "done" | "fool" | "hp" | "trade";

type IHiddenEffect = (
    | { type: "territory"; cell: string }
    | { type: "draw"; count: number }
    // Justice or the Hanged Man: the acting player swaps hands with the owner of this piece.
    | { type: "trade"; target: IPieceRef }
) & {
    // Set by the chain walker: the effect's results belong in the submission's per-step _group entries.
    grouped?: boolean;
};

// What the click UI needs to know about an in-progress (partial) move, computed once inside move(..., {partial: true}) from the pre-move state.
interface IPreview {
    head: string | undefined;
    // The button bar.
    bar: ButtonBarButton[];
    // Pieces to ring on the board: the ones a click can pick, or the ones the step has picked.
    rings: Map<string, "minion" | "target">;
    // The cells ("x,y") where a board click would act.
    pickCells: string[];
    // The step the move is at, if it is playing a card.
    pending: IPendingStep | undefined;
    // The card whose powers the key shows.
    keyCard: string | undefined;
    // The hand cards to mark: the card bid, or the ones a redraw has picked from the pool.
    pickedCards: string[];
}

// A lossless-for-display abbreviation of a raw uid list - individual major uids, plus per-suit/per-(spot|royal) minor COUNTs (minors aren't shown individually).
interface DiscardSummary {
    majorUids: string[];
    counts: Map<string, number>;
}

// How far a card has got through its powers, and the minions that may act for it.
interface IPowerProgress {
    cardUid: string;
    nextStepIndex: number;
    minions: IPieceRef[];
}

// A step the validation walk reached, for the click code: the card and power, its minions, what was typed for it, and the game as it stood before it.
interface IWalkPoint {
    cardUid: string;
    def: MajorArcanaDef;
    step: PowerStep;
    stepIndex: number;
    minions: IPieceRef[];
    istep: IStep | undefined;
    priorSteps: IStep[];
    game: GnosticaGame;
    softComplete?: boolean;
    mustTarget?: IPieceRef;
}

// What a pending step offers next: its choice buttons, and the move each button, board cell or hand card makes ("_btn_<value>", "cell:<cell>", "card:<uid>").
interface IStepChoices {
    buttons: ButtonBarButton[];
    moves: Map<string, string | IClickResult>;
    // The message key for what the step is waiting on, if anything.
    prompt?: string;
    // The Hermit's destination can be any cell at all.
    anyCell?: (cell: string) => string | IClickResult | undefined;
    // The one facing cell in `moves` that wouldn't turn the piece, where turning it is the whole step: still refused with a reason, but not highlighted.
    noTurn?: string;
}

// Where validatePowerSteps stopped (the step still to be built), and the last step the move completed.
interface IWalkRecord {
    stop?: IWalkPoint;
    held?: IWalkPoint;
}

// What a use, play or resume move is playing (see resolvePowerPlay).
interface IPowerPlay {
    head: "use" | "play";
    // The card whose powers are walked: the head's card, or the card a Fool/High Priestess resume is waiting on.
    headArg: string;
    // Unknown only for a resume that names a card the deck doesn't have; every other kind has been checked by now.
    card: Card | undefined;
    // A persisted obligation being resumed, rather than a fresh use or play.
    resume: boolean;
    // Every piece that may act.
    eligible: IPieceRef[];
    // The typed power segments, with a High Priestess resume's own content folded back in.
    steps: IStep[];
    asUid?: string;
    asSuit?: MinorSuitUid;
    // Where a walk of this play starts: the card being played.
    entry: IPowerProgress;
    // For a resume, the obligations still owed beneath the card being played; undefined for a fresh use or play.
    owed?: string[];
}

// A card in another player's hand, and whose hand it is in.
interface ITradedCard {
    uid: string;
    holder: playerid;
}

interface IMoveState extends IIndividualState {
    currplayer: playerid;
    board: UnboundedSquareBoard<CellContents>;
    // Card uids per player, index 0 = player 1.
    hands: string[][];
    // Number of hand cards drawn on the player's last turn.
    cardsDrawn: number[];
    discardPile: string[];
    stashes: Map<playerid, Stash>;
    eliminated: playerid[];
    lastTurner: playerid | undefined;
    lastmove?: string;
    // Present only for a move that chained 2+ major-arcana steps - optional so stack entries predating this feature still deserialize fine.
    frames?: FrameState[];
    // Which card(s) still owe a follow-up move() submission on the same seat before the turn can advance (Fool's two flips, High Priestess's second round).
    continued?: string[];
    // The "bidding" variant's opening procedure - every other variant stays in "main" for its whole lifetime, so the fields below are untouched outside it.
    phase: "bidding" | "redraw" | "main";
    // Per-player 1-based bid position in their own hand, or null if not yet bid (null not undefined, since JSON round-tripping turns undefined into null).
    bidPositions?: (number | null)[];
    // Every card revealed by a bid across every round played - the shared pool players draw back up to 6 from during "redraw"; the winner (turnOrder[0]) derives from this.
    biddingPool?: string[];
    // Hand cards every player has seen, because they came from a public pile (the bidding pool or the discards); only they stay face-up in other players' views of a hand.
    drawn: string[];
    // For each player, the cards they gave away in a hand trade that are still in another player's hand.
    traded: ITradedCard[][];
    // "Tournament rules": in the "bidding" variant, play order is the rank order of the cards everyone bid (majors always outrank minors); seating order until the bids resolve, and always empty otherwise.
    turnOrder: playerid[];
}

export interface IGnosticaState extends IAPGameState {
    winner: playerid[];
    stack: Array<IMoveState>;
}

export class GnosticaGame extends GameBaseSequenced {
    public static readonly gameinfo: APGamesInformation = {
        name: "Gnostica",
        uid: "gnostica",
        playercounts: [2, 3, 4, 5, 6],
        version: "20260813",
        dateAdded: "2026-08-13",
        description: "An abstract territorial war game on a changing board of Tarot cards.  Players use Looney pyramid minions to create, grow, move, and destroy other minions and territories.",
        notes: "For reference, the minor arcana powers are:\n**Cups (C)**: create / **Discs (D)**: grow / **Rods**: move / **Swords**: shrink\nThe major arcana powers are:\n* 00 **The Fool (0)** Draw a card and use it.  Repeat.\n * 01 **The Magician (I)** Use as a cup, rod, disc, or sword.\n * 02 **The High Priestess (II)** Discard and draw.  Repeat.\n * 03 **The Empress (III)** Orient one of your pieces.  Then use as a cup. *May ignore the 3-piece limit.*\n * 04 **The Emperor (IIII)** Orient one of your pieces.  Then use as a rod, *May ignore the 3-piece limit.*\n * 05 **The Hierophant (V)** Replace an enemy piece with an identical one of your own. Then orient it.\n * 06 **The Lovers (VI)** Use as a rod.  Then use as a cup.\n * 07 **The Chariot (VII)** Use as a rod.  Repeat.  May pass through fully occupied territories.*\n * 08 **Strength (VIII)** Use as a disc.  Repeat.  *May shortcut a card or pip size.*\n * 09 **The Hermit (VIIII)** Teleport any piece anywhere on the board, or move a non-enemy territory to any wasteland space.\n * 10 **Wheel of Fortune (X)** Use as a cup.  *The new territory card may be drawn from the deck.*\n * 11 **Justice (XI)** Trade hands with a targeted opponent.  Then use as a sword.\n * 12 **The Hanged Man (XII)** Use as a rod.  Then trade hands with a targeted opponent.\n * 13 **Death (XIII)** Use as a sword.  Repeat.  *May shortcut a card or pip size.*\n * 14 **Temperance (XIIII)** Use as a cup.  Repeat.\n * 15 **The Devil (XV)** Orient any piece.  Repeat.  Repeat.\n * 16 **The Tower (XVI)** Orient one of your pieces.  Then use as a sword.  *The new territory card may be selected from the discards.*\n * 17 **The Star (XVII)** Orient one of your pieces.  Then use as a disc. *The new territory card may be selected from the discards.*\n * 18 **The Moon (XVIII)** Use as a rod.  Then use as a sword.  *May ignore the 3-piece limit for the rod if the sword restores it.*\n * 19 **The Sun (XVIIII)** Use as a cup.  THen use as a disc.  *May shortcut a card or pip size.*\n * 20 **Judgement (XX)** Select 1--3 cards from the discard pile, according to your minion's pip count, still respecting the hand limit.\n * 21 **The World (XXI)** Use as any major arcana territory on the board.\n\nAs in other Decktet games at Abstract Play, the deck is displayed at the bottom of the board and includes both cards in the deck and unknown cards in other players' hands.  When using certain major arcana cards, players may need to submit in the middle of their turn and continue the turn immediately afterwards.  These split turns will appear separately in the move log.  It is permitted (though not advisable) to pass your turn voluntarily using the in-game pass button; such passes appear as \"discard draw 0\" in the log.  To simplify the UI and avoid accidental passes, you are not allowed to play or use a card without using any of its powers, even though this is legal under the rules of Gnostica.  The only exception is for a card that you draw and play using The Fool, in which case you will be offered the choice to \"Decline\" the card.\n\nThe no-major-arcana variant was proposed by Russ, to make for a more epic, civilization-style game.\nThe bidding option uses tournament rules because they make more sense in this context.  If a tie remains after bidding, the tied players keep their existing player order rather than being (re-)randomized.\n\nThe coordinate system is adapted from the coder's coordinate system for Hive, a game on an unbounded (but still reasonably sized) hex board.  The y axis is labeled with Cartesian coordinates (positive and negative integers).  The x axis is labeled with letters in alphabetical order, with the origin at (m, 0).  If motion on the x-axis exceeds the confines of the alphabet in either direction, the letters are prefixed with another letter (z is followed by aa, ab, ac, etc., and a is preceded by zz, zy, zx, etc.).  The game is not expected to reach a width that requires more double coordinates, but for the record, az is followed by ba, za is preceded by yz, and so forth.  The board cannot reach a size that would result in ambiguity.",
        urls: ["https://www.looneylabs.com/games/gnostica"],
        bggid: "9629",
        people: [
            { type: "designer", name: "John Cooper" },
            { type: "designer", name: "Kory Heath" },
            { type: "designer", name: "Kristin Matherly" },
            { type: "designer", name: "Jacob Davenport" },
            {
                type: "coder",
                name: "mcd",
                urls: ["https://mcdemarco.net/games/"],
                apid: "4bd8317d-fb04-435f-89e0-2557c3f2e66c",
            },

        ],
        variants: [
            { uid: "target-8", group: "target" },
            { uid: "#target" },
            { uid: "target-10", group: "target" },
            { uid: "bidding" },
            { uid: "ko" },
            { uid: "#courts" },
            { uid: "courts-1", group: "courts" },
            { uid: "courts-2", group: "courts" },
            { uid: "courts-3", group: "courts" },
            { uid: "courts-4", group: "courts" },
            { uid: "courts-5", group: "courts" },
            { uid: "courts-6", group: "courts" },
            {
                uid: "no-majors",
                fans: true,
                people: [
                    {
                        type: "designer",
                        name: "Russ Williams",
                        urls: ["https://boardgamegeek.com/boardgamedesigner/43454/russ-williams"],
                        apid: "4223967c-d922-47c6-8f57-69b6025f5a9b",
                    },
                ],
            }
        ],
        categories: ["goal>score>eog", "mechanic>area", "mechanic>capture", "mechanic>hand", "mechanic>hidden", "mechanic>random>play", "mechanic>place", "board>dynamic", "components>cards-tarot", "components>pyramids", "other>2+players"],
        flags: ["experimental", "no-moves", "custom-randomization", "no-explore", "player-stashes", "scores"],
        displays: [
            { uid: "larger-cards" },
            { uid: "#icons", group: "icons" },
            { uid: "circles", group: "icons" },
            { uid: "letters", group: "icons" },
            { uid: "power-names" },
            { uid: "card-names" }
        ],
    };

    public numplayers!: number;
    public currplayer!: playerid;
    public board!: GnosticaBoard;
    public hands: string[][] = [];
    public cardsDrawn: number[] = [];
    public drawPile: string[] = [];
    public discardPile: string[] = [];
    public stashes!: Map<playerid, Stash>;
    public eliminated: playerid[] = [];
    public lastTurner: playerid | undefined;
    public gameover = false;
    public winner: playerid[] = [];
    public variants: string[] = [];
    public stack!: Array<IMoveState>;
    public results: Array<APMoveResult> = [];
    // Populated only for a move chaining 2+ major-arcana steps; left populated even after a partial() call returns, letting the acting player page through their in-progress chain.
    public frames: FrameState[] = [];
    // Which continuing card(s) still owe a follow-up move() submission - only Fool's two flips/High Priestess's second round root an obligation; each entry "<cardUid>.<step>", outermost-first.
    public continued: string[] = [];
    // The "bidding" variant's own state.
    public phase!: "bidding" | "redraw" | "main";
    public bidPositions: (number | null)[] | undefined;
    public biddingPool: string[] | undefined;
    public drawn: string[] = [];
    public traded: ITradedCard[][] = [];
    public turnOrder!: playerid[];

    // How many players have already redrawn - reads the last REAL commit's hands (this.stack's top), immune to a live preview's own in-progress mutation.
    public get redrawPos(): number {
        return this.stack[this.stack.length - 1].hands.filter(h => h.length === 6).length;
    }

    // Transient click-UI hints, not part of persisted game state; set by move(..., {partial: true}) and cleared by a committed move.
    private preview: IPreview | undefined;
    // Hidden or random effects (deck draws) recorded while a move is applied; only move() performs them, once the move is committed.
    private hidden: IHiddenEffect[] = [];
    private buffers: Direction[] = [];
    private discarded: string[] = [];

    constructor(state: number | IGnosticaState | string, variants?: string[]) {
        super();
        if (typeof state === "number") {
            this.numplayers = state;
            if (variants !== undefined) {
                this.variants = [...variants];
            }

            const deck = new Deck(this.deckCards()).shuffle();
            const hands: string[][] = [];
            for (let p = 0; p < this.numplayers; p++) {
                hands.push(deck.draw(6).map(c => c.uid));
            }

            // Built directly, not via createTerritory() (which requires the target to already classify as a wasteland - not true for an empty board).
            const board = new GnosticaBoard();
            // The draw pile isn't stored: load() rebuilds it from the cards nobody can see.
            const boardCards = this.variants.includes("no-majors")
                // Pulls 9 non-major cards out.
                ? deck.cards.filter(c => !c.major).slice(0, 9)
                : deck.draw(9);
            
            for (let x = -1; x <= 1; x++) {
                for (let y = -1; y <= 1; y++) {
                    board.store.set(x, y, new CellContents(boardCards.pop()));
                }
            }

            const stashes = new Map<playerid, Stash>();
            for (let p = 1; p <= this.numplayers; p++) {
                stashes.set(p as playerid, [5, 5, 5]);
            }

            // Player 1 is the starting player by default; the "bidding" variant runs bid-and-redraw first and only sets currplayer once that resolves.
            const fresh: IMoveState = {
                _version: GnosticaGame.gameinfo.version,
                _results: [],
                _timestamp: new Date(),
                currplayer: 1,
                board: board.store,
                hands,
                // Do not display the initial hand as a draw.
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                cardsDrawn: hands.map(h => 0),
                discardPile: [],
                stashes,
                eliminated: [],
                lastTurner: undefined,
                phase: this.variants.includes("bidding") ? "bidding" : "main",
                bidPositions: this.variants.includes("bidding") ? new Array(this.numplayers).fill(null) as (number | null)[] : undefined,
                biddingPool: this.variants.includes("bidding") ? [] : undefined,
                drawn: [],
                traded: Array.from({ length: this.numplayers }, () => []),
                turnOrder: this.variants.includes("bidding") ? [...Array(this.numplayers)].map((_, i) => (i + 1) as playerid) : [],
                buffer: undefined
            };
            this.stack = [fresh];
        } else {
            if (typeof state === "string") {
                state = JSON.parse(state, reviver) as IGnosticaState;
            }
            if (state.game !== GnosticaGame.gameinfo.uid) {
                throw new Error(`The Gnostica engine cannot process a game of '${state.game}'.`);
            }
            this.numplayers = state.numplayers;
            this.variants = state.variants;
            this.gameover = state.gameover;
            this.winner = [...state.winner];
            this.stack = [...state.stack];
            // Two-step rehydration: JSON.parse+reviver only restores the outer wrapper; every CellContents still needs its own deserialize() pass.
            this.stack.forEach(s => {
                s.board = GnosticaBoard.rehydrate(s.board as unknown as UnboundedSquareBoard<ICellContents>);
                s.frames?.forEach(f => {
                    f.board = GnosticaBoard.rehydrate(f.board as unknown as UnboundedSquareBoard<ICellContents>);
                });
            });
        }
        this.load();
    }

    public load(idx = -1): GnosticaGame {
        if (idx < 0) {
            idx += this.stack.length;
        }
        if (idx < 0 || idx >= this.stack.length) {
            throw new Error("Could not load the requested state from the stack.");
        }
        const state = this.stack[idx];
        this.results = [...state._results];
        this.currplayer = state.currplayer;
        // Wrap + deep-clone so mutating `this.board` during play never touches the snapshot stored in the stack.
        this.board = new GnosticaBoard(state.board).clone();
        this.hands = state.hands.map(h => [...h]);
        this.cardsDrawn = [...state.cardsDrawn];
        this.discardPile = [...state.discardPile];
        this.stashes = new Map([...state.stashes.entries()].map(([k, v]) => [k, [...v] as Stash]));
        this.eliminated = [...state.eliminated];
        this.lastTurner = state.lastTurner;
        this.lastmove = state.lastmove;
        this.phase = state.phase;
        this.bidPositions = state.bidPositions !== undefined ? [...state.bidPositions] : undefined;
        this.biddingPool = state.biddingPool !== undefined ? [...state.biddingPool] : undefined;
        this.drawn = [...state.drawn];
        this.traded = state.traded.map(cards => [...cards]);
        this.turnOrder = [...state.turnOrder];
        this.frames = state.frames ? [...state.frames] : [];
        this.continued = state.continued ? [...state.continued] : [];
        // Like the other Decktet games, the deck is reset every time you load: whatever isn't on the board, in a hand, discarded or in the pool, shuffled.
        this.drawPile = shuffle(this.unseenCardUids()) as string[];
        return this;
    }

    protected moveState(): IMoveState {
        return {
            _version: GnosticaGame.gameinfo.version,
            _results: [...this.results],
            _timestamp: new Date(),
            currplayer: this.currplayer,
            board: this.board.clone().store,
            hands: this.hands.map(h => [...h]),
            cardsDrawn: [...this.cardsDrawn],
            discardPile: [...this.discardPile],
            stashes: new Map([...this.stashes.entries()].map(([k, v]) => [k, [...v] as Stash])),
            eliminated: [...this.eliminated],
            lastTurner: this.lastTurner,
            lastmove: this.lastmove,
            phase: this.phase,
            bidPositions: this.bidPositions !== undefined ? [...this.bidPositions] : undefined,
            biddingPool: this.biddingPool !== undefined ? [...this.biddingPool] : undefined,
            drawn: [...this.drawn],
            traded: this.traded.map(cards => [...cards]),
            turnOrder: [...this.turnOrder],
            frames: this.frames.length > 0 ? [...this.frames] : [],
            continued: this.continued.length > 0 ? [...this.continued] : undefined,
        };
    }

    public state(opts?: {strip?: boolean, player?: number}): IGnosticaState {
        const state: IGnosticaState = {
            game: GnosticaGame.gameinfo.uid,
            numplayers: this.numplayers,
            variants: this.variants,
            gameover: this.gameover,
            winner: [...this.winner],
            stack: [...this.stack],
        };
        if (opts !== undefined && opts.strip) {
            state.stack = state.stack.map(mstate => {
                const entry = {...mstate, hands: mstate.hands.map(h => [...h]), traded: mstate.traded.map((cards, i) => i + 1 === opts.player ? [...cards] : [])};
                for (let p = 1; p <= this.numplayers; p++) {
                    if (p === opts.player) { continue; }
                    entry.hands[p - 1] = entry.hands[p - 1].map(uid => entry.drawn.includes(uid) || entry.traded.flat().some(card => card.uid === uid) ? uid : UNREVEALED_UID);
                }
                return entry;
            });
        }
        return state;
    }

    // Ko makes a move that is otherwise ready one that can't be submitted; it never touches a move still being built.
    public validateMove(m: string): IValidationResult {
        const result = this.validateRules(m);
        if (result.valid && (result.complete ?? -1) >= 0 && this.phase === "main" && this.variants.includes("ko") && this.endsInKo(m)) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.KO") };
        }
        return result;
    }

    // What ko compares: the board, the player's own hand and the discards whatever their order, and how many cards are left to draw.
    // The hand is there for trades, which change nothing else.
    private koState(state: IMoveState, player: number): string {
        const cells = [...new GnosticaBoard(state.board).entries()];
        const held = cells.filter(([, , t]) => t.cardUid !== undefined).length + state.hands.flat().length + state.discardPile.length + (state.biddingPool ?? []).length;
        return JSON.stringify([
            cells.map(([x, y, t]) => `${x},${y}:${t.cardUid ?? ""}:${t.pieces.map(p => p.id()).sort().join(",")}`).sort(),
            [...state.hands[player - 1]].sort(),
            [...state.discardPile].sort(),
            this.deckCards().length - held,
        ]);
    }

    // Whether the move ends the player's turn with the game as their previous turn left it.
    private endsInKo(m: string): boolean {
        // Back past this turn's own earlier moves, then past the other players' turns, to the end of the player's previous turn.
        let i = this.stack.length - 1;
        while (i >= 1 && this.plyActor(i) === this.currplayer) {
            i--;
        }
        while (i >= 1 && this.plyActor(i) !== this.currplayer) {
            i--;
        }
        // A territory drawn from the deck isn't known until the move is made, so it can't be held to ko.
        if (i < 1 || this.parseMove(m).steps.some(step => step.drawn === true)) {
            return false;
        }
        const after = this.scratchClone();
        after.move(m, { trusted: true });
        return after.continued.length === 0
            && this.koState(after.stack[after.stack.length - 1], this.currplayer) === this.koState(this.stack[i], this.currplayer);
    }

    private validateRules(m: string): IValidationResult {
        const result: IValidationResult = {valid: false, message: i18next.t("apgames:validation._general.DEFAULT_HANDLER")};

        if (this.gameover) {
            if (m.length === 0) {
                result.message = "";
            } else {
                result.message = i18next.t("apgames:MOVES_GAMEOVER");
            }
            return result;
        }

        // Computed once and reused below rather than called twice - board presence can't change between the two reads within a single call.
        const hasPieces = this.hasPiecesOnBoard(this.currplayer);

        if (m.length === 0) {
            result.valid = true;
            result.complete = -1;
            if (this.phase === "bidding") {
                result.message = i18next.t("apgames:validation.gnostica.INITIAL_INSTRUCTIONS_BID");
                return result;
            }
            if (this.phase === "redraw") {
                result.message = i18next.t("apgames:validation.gnostica.INITIAL_INSTRUCTIONS_REDRAW");
                return result;
            }
            // The real client calls validateMove("") right after every commit to populate the status line; "click a button" fits every state but a fresh placement.
            result.message = i18next.t(
                this.getContinuedUid() === "02"
                    ? "apgames:validation.gnostica.DISCARD_AND_DRAW"
                    : this.continued.length === 0 && !hasPieces
                        ? "apgames:validation.gnostica.INITIAL_INSTRUCTIONS_PLACE"
                        : "apgames:validation.gnostica.CHOOSE_ACTION");
            return result;
        }

        const parsed = this.parseMove(m);

        if (parsed.head === undefined) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.CHOOSE_ACTION") };
        }
        // An unrecognized head or broken step grammar - the click UI never produces either, so this is a hand-edit or broken client, not each head's own validate* job.
        if (!parsed.valid) {
            return  { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", { reason: parsed.error ? parsed.error : "" }) };
        }

        const head = parsed.head;

        // A genuine cross-turn pause means EVERY legal move right now has to be resuming it - route on that runtime fact, not the verb the move string spells.
        if (this.continued.length > 0) {
            const activeUid = this.getContinuedUid();
            if (this.resumeAnchor(parsed) !== activeUid)
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", {reason: "WRONG_VIA_CARD"}) };
            const allowed = activeUid === "02" ? ["discard"] : activeUid === "11" ? [this.justiceHead(), "decline"] : ["decline", "play"];
            if (! allowed.includes(parsed.head!))
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", {reason: "WRONG_CONTINUED_ACTION"}) };
            // Cannot announce when a different player has announced.  Has nothing to do your own declaration, continued or not.
            if (parsed.announceLast && (this.lastTurner !== undefined))
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.ALREADY_ANNOUNCED") };
            return this.wordAwaitingInput(parsed, this.validateResumePendingPower(parsed));
        } else if (head === "decline") {
            // "decline" can only appear when continued is populated.
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.NOTHING_TO_DECLINE") };
        }

        // Mirrors move()'s own bid/redraw/phase gates - see their docs.
        if (head === "bid" || head === "redraw") {
            if (head === "bid" && this.phase !== "bidding") {
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.WRONG_PHASE", { move: head }) };
            }
            if (head === "redraw" && this.phase !== "redraw") {
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.WRONG_PHASE", { move: head }) };
            }
            if (parsed.steps.length > 1 || parsed.announceLast) {
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.NO_POWER_STEPS_HERE", { move: head }) };
            }
            if (head === "bid")
                return this.validateBid(parsed);
            else
                return this.validateRedraw(parsed);
        } else if (this.phase !== "main") {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.WRONG_PHASE", { move: head }) };
        }
        
        if (head !== "place" && !hasPieces) {
            //The Fool suicide corner case can be escaped by declining, above.
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.MUST_PLACE_FIRST") };
        }
        if (head === "place" && hasPieces) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.ALREADY_ON_BOARD") };
        }
        // Concurrent lastTurners aren't allowed, so no need to check *who* it is. 
        if (parsed.announceLast && this.lastTurner !== undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.ALREADY_ANNOUNCED") };
        }
        // An action chosen with nothing yet clicked for it is a legal start, and says what to click next.
        if (["place", "use", "play", "orient"].includes(head) && parsed.viaUid === undefined && parsed.asUid === undefined && parsed.steps.every(step => GnosticaGame.isBareStep(step))) {
            return { valid: true, complete: -1, message: i18next.t(this.actionChoices(parsed).prompt!) };
        }
        switch (head) {
            case "place": return this.validatePlace(parsed);
            case "orient": return this.validateOrient(parsed);
            case "discard": return this.validateDiscard(parsed.steps[0]);
            case "use": return this.wordAwaitingInput(parsed, this.validateActivate(parsed));
            default: return this.wordAwaitingInput(parsed, this.validatePlay(parsed));
        }
    }
    
    // The message for a move still waiting on input is whatever its step's choices are waiting on.
    private wordAwaitingInput(parsed: IParsedMove, result: IValidationResult): IValidationResult {
        if (result !== AWAITING_INPUT) {
            return result;
        }
        const pending = this.parsePendingStep(parsed);
        return { ...result, message: i18next.t(pending?.game.stepChoices(pending).prompt ?? "apgames:validation.gnostica.CLICK_BUTTON") };
    }

    // Move parsing: "/"-delimited segments (action, then 0+ power steps); parseMove/pickleMove below are the grammar's single structural parser/serializer pair.
    public move(m: string, {trusted = false, partial = false, emulation = false} = {}): GnosticaGame {
        if (this.gameover) {
            throw new UserFacingError("MOVES_GAMEOVER", i18next.t("apgames:MOVES_GAMEOVER"));
        }

        m = m.trim();

        if (! trusted) {
            const result = this.validateMove(m);
            if (! result.valid) {
                throw new UserFacingError("VALIDATION_GENERAL", result.message);
            }
            if (! partial && ( result.complete === undefined || result.complete < 0) ) {
                throw new UserFacingError("VALIDATION_GENERAL", result.message)
            }
        }

        this.results = [];
        this.hidden = [];
        this.frames = [];
        this.cardsDrawn[this.currplayer - 1] = 0;
        // A "last" already staged on an earlier sub-move of this same still-open turn rides at the front of this.continued.
        const hadDeclareMarker = this.continued.length > 0 && this.continued[0] === "last";
        let newLast = hadDeclareMarker ? this.currplayer : this.lastTurner;
        // The card a use, play or resume applies, the steps typed for it, and how it was reached (for Justice's token), with what applying it did, from which
        // the tokens in this.continued are settled once past the partial boundary below.
        let powerCard: string | undefined;
        let powerSteps: IStep[] = [];
        let powerAsUid: string | undefined;
        let powerHow = "";
        let outcome: PowerOutcome | undefined;
        let announceLast = false;

        this.buffers = [];
        this.discarded = [];
        
        // Parses and executes `m` against `this` - the one place move grammar is interpreted (validateMove mirrors this exact structure, read-only).
        const parsed = this.parseMove(m);
        const head = parsed.head;
        const preview = partial ? this.buildPreview(parsed) : undefined;
        const building = preview?.pending?.finished === true ? preview.pending.next : preview?.pending;
        this.addDistanceBuffer(building);
        this.addPendingFacingBuffer(parsed, building);

        // A "discard" resume is a High Priestess round (not a card); a "play" resume names the revealed card as its front token, else the "via" root.
        const resume = this.continued.length > 0;
        if (resume || head === "use" || head === "play") {
            powerCard = resume ? (head === "discard" ? parsed.viaUid : parsed.steps[0]?.card ?? parsed.viaUid) : parsed.steps[0]?.card;
            // High Priestess resumes with its own content right after "discard", not a "/"-segment - resumeSteps folds it back.
            powerSteps = resume ? this.resumeSteps(parsed) : parsed.steps.slice(1);
            powerAsUid = parsed.asUid;
            // A resumed Justice keeps the verb its first turn used, which decides who may attack; every other resume is a play. Through the World it is "21" too.
            const verb = resume ? (powerCard === "11" && head === "use" ? "use" : "play") : head;
            powerHow = `${verb}${parsed.asUid !== undefined && powerCard === "21" ? "21" : ""}`;
        }
        // A genuine cross-turn pause means every legal move right now has to be resuming it; legality of any kind is validateMove's job alone now.
        if (resume) {
            outcome = this.resumePowers(powerCard!, powerSteps, powerAsUid, partial);
        } else if (head === "bid") {

        // The "bidding" variant's own opening procedure - no power steps, no "last" announcement, own bespoke currplayer advancement.
            this.cmdBid(parsed.steps[0], partial);

        } else if (head === "redraw") {
            this.cmdRedraw(parsed.steps[0], partial);
        } else {
            switch (head) {
                case "place":
                    // There's no piece to put down until both its cell and its facing are given.
                    if (parsed.steps[0]?.targetCell !== undefined && parsed.steps[0].direction !== undefined) {
                        this.cmdPlace(parsed.steps[0]);
                    }
                    break;
                case "orient":
                    this.cmdOrient(parsed.steps[0]);
                    break;
                case "discard":
                    this.cmdDiscard(parsed.steps[0]);
                    break;
                // A bare "use" or "play" has nothing to play yet.
                case "use":
                    if (powerCard !== undefined) {
                        this.results.push({ type: "use", what: powerCard });
                        outcome = this.applyPowers(powerCard, powerSteps, powerAsUid, partial);
                    }
                    break;
                case "play":
                    if (powerCard !== undefined) {
                        this.discardPlayedCard(powerCard);
                        this.results.push({ type: "deckDraw", what: powerCard, from: "hand" });
                        outcome = this.applyPowers(powerCard, powerSteps, powerAsUid, partial);
                    }
                    break;
                // "decline" with nothing pending, or any other head with no business here, falls through with no case - a caller bug, not this dispatch's job.
            }
        }

        // A "last" may be declared on any sub-move of a still-open chain, not just the first - validateMove's own ALREADY_ANNOUNCED guards (both the
        // fresh-dispatch and continued-branch copies) are the only gate; bid/redraw/pass reject announceLast outright before ever reaching here.
        announceLast = parsed.announceLast;
        // A transient, unpersisted UI hint (not this.lastmove) answering "is there an in-progress preview right now" - cleared the moment a turn commits.
        this.preview = preview;
        if (preview !== undefined) {
            preview.rings = this.previewRings(parsed, building);
        }

        if (partial) {
            // A previewed move must not reveal the deck, so each territory it would draw a card for is shown face-down.
            for (const effect of this.hidden) {
                if (effect.type === "territory") {
                    this.board.createTerritory(effect.cell, UNREVEALED_CARD);
                } else if (effect.type === "trade") {
                    // The player sees their old cards in the other hand, and none of the ones they get.
                    const owner = effect.target.piece.owner;
                    const mine = this.hands[this.currplayer - 1];
                    this.hands[this.currplayer - 1] = this.hands[owner - 1].map(() => UNREVEALED_UID);
                    this.hands[owner - 1] = mine;
                }
            }
            return this;
        }
        this.resolveHiddenEffects();
        // undefined means no power ran.
        const owed = powerCard !== undefined && outcome !== undefined ? this.continueTurn(powerCard, powerSteps, powerAsUid, powerHow, outcome) : undefined;
        if (announceLast) {
            newLast = this.currplayer;
            this.results.push({ type: "declare", count: this.getPlayerScore(this.currplayer) });
        }
        if (emulation) {
            return this;
        }

        // "?" marks a "place"-only click-preview facing as still merely prepopulated, dropped the instant a turn is actually committed.
        this.lastmove = m.replace(/\?/g, "");
        if (owed !== undefined) {
            this.continued = owed;
        }
        if (head === "bid" || head === "redraw") {
            //Need to rewrite these to remove this exception.
        } else if (this.continued.length > 0) {
            // Same seat still owes a follow-up submission - stay put; checkEOG() doesn't need to run either, since nothing it reads could have changed.
            // A "last" declared on this or an earlier sub-move is stored at the front of this.continued rather than in lastTurner itself.
            if (newLast === this.currplayer && this.lastTurner !== this.currplayer && this.continued[0] !== "last") {
                this.continued = ["last", ...this.continued];
            }
        } else {
            // Only on a real end-of-turn do we check the last turn announcement - this is also the ONE place a pending declare ever gets promoted into
            // lastTurner, at the same spot (and no sooner) a single-call declare-and-close always has been.
            if (this.lastTurner === this.currplayer) {
                this.results.push({ type: "announce", payload: ["declore", this.getPlayerScore(this.currplayer)] });
                const targetScore = (this.variants.includes("target-8") ? 8 : (this.variants.includes("target-10") ? 10 : 9));
                if (this.scoreFor(this.currplayer) >= targetScore) {
                    this.gameover = true;
                    this.winner = [this.currplayer];
                } else {
                    this.eliminatePlayer(this.currplayer);
                    newLast = undefined;
                }
            }

            this.lastTurner = newLast;
            this.nextPlayer();
            this.checkEOG();
        }
        this.forgetSpentCards();
        this.saveState();
        return this;
    }

    // Takes the cards that have left their hand off the records of which hand cards have been seen.
    private forgetSpentCards(): void {
        this.drawn = this.drawn.filter(uid => this.hands.some(hand => hand.includes(uid)));
        this.traded = this.traded.map(cards => cards.filter(({ uid, holder }) => this.hands[holder - 1].includes(uid)));
    }

    // Performs what move() recorded but a preview must not: every deck draw, in the order the steps recorded them, logging each into the step's own result group.
    private resolveHiddenEffects(): void {
        for (const effect of this.hidden) {
            let result: APMoveResult;
            switch (effect.type) {
                case "territory": {
                    // Wheel of Fortune's drawn territory: the deck's top card, which nobody may see before the move is committed.
                    this.reshuffle();
                    const card = cardByUid(this.drawPile.shift() as string);
                    this.board.createTerritory(effect.cell, card);
                    result = { type: "place", where: effect.cell, how: "territory", what: card.uid };
                    break;
                }
                case "trade": {
                    const owner = effect.target.piece.owner;
                    this.tradeHands(effect.target, this.hands[owner - 1]);
                    result = { type: "swap", where: effect.target.cell, who: owner };
                    break;
                }
                case "draw": {
                    // A card this move discarded may be drawn straight back from a reshuffled deck, unseen.
                    this.forgetSpentCards();
                    const drawn = this.drawCards(effect.count);
                    this.cardsDrawn[this.currplayer - 1] = drawn;
                    result = { type: "deckDraw", count: drawn, from: "deck" };
                    break;
                }
            }
            if (effect.grouped !== true) {
                this.results.push(result);
            } else {
                this.results.push({ type: "_group", who: this.currplayer, results: [result] });
            }
        }
    }

    // English ordinal suffix (1st, 2nd, 3rd, ..., 11th-13th stay "th") - used only for the turn-order legend; plain TS formatting, not an i18next key.
    private static ordinal(n: number): string {
        //Here n is a number between 1 and 6.
        if (n === 1) return `${n}st`;
        if (n === 2) return `${n}nd`;
        if (n === 3) return `${n}rd`;
        return `${n}th`;
    }

    public parseMove(m: string): IParsedMove {
        const HEADWORDS = ["place", "orient", "discard", "use", "play", "decline", "bid", "redraw"];
        const STEPWORDS = ["discard", "draw", "orient", "skip", "with"];
        const OTHERWORDS = ["as", "at", "create", "draw", "fly", "grow", "last", "move", "orient", "replace", "shrink", "to", "trade", "via"];

        const CARD_UID_RE = /^((a|10|[2-9]|p|n|q|k|[u-z])[crds]|\d{2})$/i;
        const CELL_RE = /^[a-z]{1,2}(0|-?[1-9]\d*)$/;
        const DIRECTION_RE = /^[NESWU]\??$/i;
        const PIECE_REF_RE = /^[a-z]{1,2}(0|-?[1-9]\d*)(\.[1-3](\.[NESWU])?(\.[1-6])?)?$/;
        const MAJOR_ARCANA_RE = /^[0-1][0-9]|20|21$/i;
        const NUMBER_RE = /^[0-6]$/i; //Used for player Ids, card counts, bids, etc.
        const SUIT_RE = /^[CDRS]$/;
        
        let trimmed = m.trim();
        const pm: IParsedMove = {
            announceLast: false,
            head: undefined,
            valid: true,
            steps: [],
        };

        if ( trimmed.endsWith("last") ) {
            pm.announceLast = true;
            trimmed = trimmed.substring(0, trimmed.length - 4).trim();
        }

        if (trimmed.length === 0) {
            //Not sure we want this case to be valid
            return pm;
        }

        //was trimmed.split(/\s*[\n/]\s*/);
        const segments = trimmed.split("/").map(part => part.trim());

        if (segments.length === 0) {
            pm.valid = true;
            return pm;
        }

        //Here we step through ALL segments.

        for (let s=0; s < segments.length; s++) {
            let segment = segments[s].split(/\s+/);
            const lastStep = (s === segments.length - 1); //Used for testing incomplete moves.

            if (s === 0) {
                //The head segment is treated somewhat differently.
                const rawHead = segment[0];
                let headTokens = segment.slice(1);
                pm.head = rawHead.toLowerCase();
                
                if (! HEADWORDS.includes(pm.head)) {
                    pm.error = "BAD_HEADWORD";
                }
        
                if (headTokens.length === 0 && ! lastStep) {
                    //All head tokens must have contents.
                    pm.error = "HEAD_STEP_NEEDS_CONTENT";
                    break;
                }
                
                //Via and as are peculiar to the first step and need separate treatment.
                
                if (headTokens.indexOf("via") > -1) {
                    const viaIdx = headTokens.indexOf("via");
                    if (pm.head !== "play" && pm.head !== "decline" && pm.head !== "discard") {
                        //Fool may only play/decline, and High Priestess may only discard.
                        pm.error = "BAD_VIA_HEADWORD";
                        break;
                    }
                    if (headTokens.length > viaIdx + 1) {
                        pm.viaUid = headTokens[viaIdx + 1];
                        //Test viaUid.
                        if (pm.viaUid !== "00" && pm.viaUid !== "02") {
                            pm.error = "BAD_VIA_CARD";
                            break;
                        }
                    } else {
                        //If there are other segments after a partial via, we fail this one.
                        if (!lastStep) {
                            pm.error = "VIA_INCOMPLETE";
                            break;
                        }
                    }
                    //Remove consumed segments.
                    headTokens =  [...headTokens.slice(0, viaIdx), ...headTokens.slice(viaIdx + 2)];
                }
                if (headTokens.indexOf("as") > -1) {
                    //A loop of at most two.  Structural conditions will fail any more as-es.
                    
                    //Only The Magician and The World (or both) may have as.
                    if (pm.head !== "play" && pm.head !== "use") {
                        //They must be played or used.
                        pm.error = "BAD_AS_HEADWORD";
                        break;
                    }
                    if (headTokens[0] !== "01" && headTokens[0] !== "11" && headTokens[0] !== "21") {
                        pm.error = "AS_NEEDS_MAGICIAN_JUSTICE_OR_WORLD";
                        break;
                    }
                    while (headTokens.indexOf("as") > -1) {
                        const asIdx = headTokens.indexOf("as");
     
                        if (headTokens.length > asIdx + 1) {
                            const tempAs = headTokens[asIdx + 1];
                            if (tempAs.length === 1 && pm.asSuit === undefined)
                                pm.asSuit = tempAs;
                            else if (tempAs.length === 2 && pm.asUid === undefined)
                                pm.asUid = tempAs;
                            else {
                                pm.error = "AS_NOT_SUIT_OR_CARD";
                                break;
                            }
                        } else {
                            //If there are other segments after a partial as, we fail this one.
                            if (! lastStep) {
                                pm.error = "BAD_AS_CONTENT";
                                break;
                            }
                        }
                        //We splice off this as to get the next one.
                        headTokens = [...headTokens.slice(0, asIdx), ...headTokens.slice(asIdx + 2)];
                    }
                    //Further testing of the values we got for as.
                    if ( pm.asUid !== undefined && ( (! MAJOR_ARCANA_RE.test(pm.asUid)) || pm.asUid === "21" ) ) {
                        //Bad card for the World.
                        pm.error = pm.asUid === "21" ? "WORLD_NOT_SELF" : "WORLD_NEEDS_MAJOR_ARCANA";
                        break;
                    }
                    if ( pm.asSuit !== undefined && (! SUIT_RE.test(pm.asSuit)) ) {
                        //Bad suit for the Magician.
                        pm.error = "MAGICIAN_OR_JUSTICE_BAD_SUIT";
                        break;
                    }
                    if ( pm.asSuit !== undefined &&  headTokens[0] === "11" && pm.asSuit !== "S" ) {
                        //Bad suit for the Magician.
                        pm.error = "JUSTICE_WRONG_SUIT";
                        break;
                    }
                }
                
                segment = headTokens.slice();

                // Reject if an inappropriate head has further steps (not use or play).
                if ( pm.head !== "use" && pm.head !== "play" && segments.length > 1 ) {
                    pm.error = "TOO_MANY_STEPS_FOR_HEADWORD";
                    break;
                }
                //End of special head treatment.
                
            } else {//s > 0
                //Need to validate the step headword.
                if (! STEPWORDS.includes(segment[0]) ) {
                    pm.error = "BAD_STEPWORD";
                    break;
                }
            }
            
            //In all cases, construct the step.
            const step:IStep = {
                action: (s === 0 ? pm.head! : segment.shift()!)
            }

            //Special case for skip.
            if (step.action === "skip") {
                if (segment.length > 0) {
                    pm.error = "STEP_TOO_LONG";
                    break;
                } else if (s !== 1) {
                    pm.error = "BAD_SKIP_TIMING";
                    break;
                } else if (lastStep) {
                    //Partial move.
                    step.complete = -1;
                    pm.steps.push(step);
                    break;
                } else {
                    pm.steps.push(step);
                    continue;
                }
            }
            
            //Non-skip steps require more content (except "pass" which was handled already)
            //so if there is no more it's either a partial move or invalid.  
            if (segment.length === 0) {
                if (lastStep) {
                    //Partial move.
                    step.complete = -1;
                    pm.steps.push(step);
                    break;
                } else {
                    pm.error = "STEP_TOO_SHORT";
                    break;
                }
            }

            if (step.action === "with") {
                //Parse minion.
                step.withPiece = segment.shift()!;
                if (! PIECE_REF_RE.test(step.withPiece) ) {
                    pm.error = "WITH_BAD_PIECE_REF";
                    break;
                }

                if (segment.length === 0) {
                    if (lastStep) {
                        //Partial move.
                        step.complete = -1;
                        pm.steps.push(step);
                     } else {
                        pm.error = "STEP_TOO_SHORT";
                     }
                    break;
                } else {
                    //"with" is not really the step action, so move on.
                    step.action = segment.shift()!;
                    //We're past the step headword, but maybe not at the real action, so test.
                    if (! OTHERWORDS.includes(step.action) ) {
                        pm.error = "BAD_OTHERWORD";
                        break;
                    }
                    if (segment.length === 0) {
                        if (lastStep) {
                            //Partial move.
                            step.complete = -1;
                            pm.steps.push(step);
                        } else {
                            pm.error = "MISSING_STEP_CONTENTS";
                        }
                        break;
                    }
                    //Otherwise, we pass the new action to the next check.
                }
            }
            if (step.action === "at") {
                //Parse cell
                step.atCell = segment.shift()!;
                if (! CELL_RE.test(step.atCell) ) {
                    pm.error = "BAD_AT_CELL";
                    break;
                }
                step.atCell = step.atCell.toLowerCase();

                if (segment.length === 0) {
                    if (lastStep) {
                        //Partial move.
                        step.complete = -1;
                        pm.steps.push(step);
                    } else {
                        pm.error = "STEP_TOO_SHORT";
                    }
                    break;
                } else {
                    //This one should be the real action.
                    step.action = segment.shift()!;
                    if (! OTHERWORDS.includes(step.action) ) {
                        pm.error = "BAD_OTHERWORD";
                        break;
                    }
                    if (segment.length === 0) {
                        if (lastStep) {
                            //Partial move.  
                            if (step.action === "create") {
                                //In the UI stopping at create is waiting on a card choice.
                                step.mode = "new";
                            }
                            step.complete = -1;
                            pm.steps.push(step);
                        } else {
                            pm.error = "MISSING_STEP_CONTENTS";
                        }            
                        break;
                    }
                }
            }
            
            //We have our real step.action now, plus at least one segment to pop.

            //Start with the multi-argument cases.
            if ( step.action === "draw" || step.action === "redraw" ) {
                //If draw comes before discard, it's a special Judgement draw of explicit cards.
                step.cardList = segment.slice()!;
                
                //There are limits on how many cards can be drawn with Judgement.
                if (segment.length > 6 || (step.action === "draw" && segment.length > 3) ) {
                    pm.error = "TOO_MANY_CARDS_DRAWN";
                    break;
                }             
                const allAreCards = segment.reduce((acc, curr) => acc && CARD_UID_RE.test(curr), true);
                if (!allAreCards) {
                    pm.error = "BAD_CARD_IDS";
                    break;
                } else {
                    step.complete = 0;
                    pm.steps.push(step);
                    continue;
                }
            }
            
            if ( step.action === "discard" ) {
                const drawIdx = segment.indexOf("draw");
                if ( drawIdx < 0 ) {
                    if (! lastStep) {
                        //Discard requires draw or it's incomplete.
                        pm.error = "DISCARD_NEEDS_DRAW";
                        break;
                    } else {
                        //Else partial move.
                        step.complete = -1;
                    }
                } else if ( segment.length > drawIdx + 1 ) { 
                    const tempamount = segment[drawIdx + 1];
                    if (! NUMBER_RE.test(tempamount) ) {
                        pm.error = "BAD_DRAW_COUNT";
                        break;
                    }
                    step.amount = parseInt(tempamount, 10);
                    //The segment cannot go on after this.
                    if (segment.length > drawIdx + 2) {
                        pm.error = "SURPLUS_STEP_CONTENT";
                        break;
                    } else
                        step.complete = 1;
                }
                
                if (drawIdx > -1) {
                    //Trim the segment.
                    segment.length = drawIdx;
                }

                step.cardList = segment.slice();
                
                //There are limits on how many cards can be discarded.
                if (step.cardList.length > 6) {
                    pm.error = "TOO_MANY_DISCARDS";
                    break;
                }
                const allAreCards = step.cardList.reduce((acc, curr) => acc && CARD_UID_RE.test(curr), true);
                if (!allAreCards) {
                    pm.error = "BAD_DISCARD_IDS";
                    break;
                } else {
                    pm.steps.push(step);
                    continue;
                }
            }

            //Now that we know it's not a whole list of cards, we can pop the segment.
            const tempwhat = segment.shift()!;

            //Start with some low-hanging fruit.
            if (step.action === "bid") {
                if (! NUMBER_RE.test(tempwhat) ) {
                    pm.error = "BAD_BID";
                    break;
                }
                step.amount = parseInt(tempwhat, 10);

                //Bid is terminal to the move.
                if (segment.length > 0) {
                    pm.error = "SURPLUS_STEP_CONTENT";
                    break;
                }
                step.complete = 1;
                pm.steps.push(step);
                break;
            }

            //Create was mostly handled in our pre-processing.
            if ( step.action === "create" ) {

                //With and at are required.
                if (step.withPiece === undefined || step.atCell === undefined) {
                    pm.error = "MISSING_CREATE_CONTENT";
                    break;
                }

                if ( CARD_UID_RE.test(tempwhat) ) {
                    step.card = tempwhat;
                    step.mode = "new";
                } else if ( DIRECTION_RE.test(tempwhat) ) {
                    step.direction = tempwhat.toUpperCase();
                    step.mode = "own";
                } else if ( PIECE_REF_RE.test(tempwhat) ) {
                    step.targetPiece = tempwhat;
                    step.mode = "enemy";
                } else if ( tempwhat === "drawn" ) {
                    step.drawn = true;
                    step.mode = "new";
                } else {
                    pm.error = "BAD_CREATE_CONTENT";
                    break;
                }
                
                //Create is terminal to the step.
                if (segment.length > 0) {
                    pm.error = "SURPLUS_STEP_CONTENT";
                    break;
                } else if (!lastStep && step.direction !== undefined && step.direction.length > 1) {
                    pm.error = "AMBIGUOUS_DIRECTION";
                    break;
                } else {
                    step.complete = 1;
                    pm.steps.push(step);
                    continue;
                }
            }

            //Note that terminal orients don't become step actions, so this must be a full orient.
            if ( step.action === "place" || step.action === "orient" ) {
                if ( step.action === "place" ) {
                    if (! CELL_RE.test(tempwhat) ) {
                        pm.error = "BAD_PLACEMENT_CELL";
                        break;
                    }
                    step.targetCell = tempwhat.toLowerCase();
                } else { //step.action === "orient"
                    if (! PIECE_REF_RE.test(tempwhat) ) {
                        pm.error = "BAD_PIECE_REF_FOR_ORIENT";
                        break;
                    }
                    step.targetPiece = tempwhat;
                    //The rules are not explicit about orient needing/being a minion,
                    //but for code consistency purposes we also populate the minion field.
                    if (step.withPiece === undefined)
                        step.withPiece = step.targetPiece;
                }

                if ( segment.length > 0 ) {
                    const tempdirection = segment.shift()!;
                    if (! DIRECTION_RE.test(tempdirection) ) {
                        pm.error = "BAD_DIRECTION";
                        break;
                    } else if ( step.action === "orient" && tempdirection.length > 1 ) {
                        //This is not a place where the ? is allowed.
                        pm.error = "AMBIGUOUS_DIRECTION";
                        break;
                    } else
                        step.direction = tempdirection.toUpperCase();
                } else {
                    // Sans direction it's a partial move.
                    if (!lastStep) {
                        pm.error = "STEP_NEEDS_CONTENT";
                        break;
                    }
                    step.complete = -1;
                    pm.steps.push(step);
                    break;
                }
                //Neither can go on after popping the direction.
                if ( segment.length > 0 ) {
                    pm.error = "SURPLUS_STEP_CONTENT";
                    break;
                }

                if ( step.action === "place" && step.direction.length > 1 ) 
                    step.complete = 0;
                else
                    step.complete = 1;

                pm.steps.push(step);

                if ( step.action === "place" ) {
                    //Place is terminal to the move.
                    break;
                } else {
                    continue;
                }
            }
            
            if ( step.action === "play" || step.action === "use" || step.action === "decline" ) {
                step.card = tempwhat;
                //Validate the card UID.
                if (! CARD_UID_RE.test(step.card) ) {
                    pm.error = "BAD_CARD_ID";
                    break;
                }
                //We've already handled vias and as-es, so more segments in this step is a failure.
                if (segment.length > 0) {
                    pm.error = "SURPLUS_STEP_CONTENT";
                    break;
                } else {
                    step.complete = 1;
                    pm.steps.push(step);
                    continue;
                }
            }
            
            if ( step.action === "trade" || step.action === "replace" ) {
                step.targetPiece = tempwhat;
                if (! PIECE_REF_RE.test(step.targetPiece) ) {
                    pm.error = "BAD_PIECE_REF";
                    break;
                }

                if (segment.length > 0) {
                    const tempdirection = segment.shift()!;
                    if (! DIRECTION_RE.test(tempdirection) ) {
                        pm.error = "BAD_DIRECTION";
                        break;
                    } else if ( step.action === "trade" ) {
                        pm.error = "SURPLUS_STEP_CONTENT";
                        break;
                    } else
                        step.direction = tempdirection.toUpperCase();

                    //Must be at the end of the step now.
                    if (segment.length > 0) {
                        pm.error = "SURPLUS_STEP_CONTENT";
                        break;
                    } else {
                        step.complete = 1;
                        pm.steps.push(step);
                        continue;
                    }
                } else if ( step.action === "trade" ) {
                    step.complete = 1;
                    pm.steps.push(step);
                    continue;
                } else if ( lastStep ) {
                    // Replace still needs its facing.
                    step.complete = -1;
                    pm.steps.push(step);
                    break;
                } else {
                    pm.error = "MISSING_STEP_CONTENT";
                    break;
                }
            }

            if ( step.action === "grow" || step.action === "move" || step.action === "shrink" || step.action === "fly" ) {
                //Test tempwhat.
                if ( CELL_RE.test(tempwhat) ) {
                    step.targetCell = tempwhat.toLowerCase();
                    step.mode = "tile";
                } else if ( CARD_UID_RE.test(tempwhat) && step.action === "fly" ) {
                    step.card = tempwhat;
                    step.mode = "tile";
                } else if ( PIECE_REF_RE.test(tempwhat) ) {
                    step.targetPiece = tempwhat;
                    step.mode = "piece";
                } else {
                    pm.error = "BAD_STEP_CONTENT";
                    break;
                }

                if (step.action === "fly" && step.targetCell !== undefined) {
                    pm.error = "CANT_FLY_A_CELL";
                    break;
                }

                if (segment.length === 0) {
                    //More is needed for these actions, except grow *can* end with a piece.
                    if ( step.action === "grow" && step.targetPiece !== undefined ) {
                        step.complete = 1;
                        pm.steps.push(step);
                        continue;
                    } else if (lastStep) {
                        //Partial move.
                        step.complete = -1;
                        pm.steps.push(step);
                        break;
                    } else  {
                        pm.error = "MISSING_STEP_CONTENT";
                        break;
                    }
                }
                
                //We have three choices for the next segment: "to", "orient", or an amount.
                let nextseg = segment.shift()!;

                if ( NUMBER_RE.test(nextseg) ) {
                    if (step.action === "fly") {
                        pm.error = "CANT_FLY_A_DISTANCE";
                        break;
                    } else
                        step.amount = parseInt(nextseg, 10);
                    
                    if (segment.length > 0)
                        nextseg = segment.shift()!;
                    else {
                        //Can end with a number.
                        step.complete = 0;
                        pm.steps.push(step);
                        continue;
                    }
                } else if (step.action === "shrink" || step.action === "move") {
                    //No number but a number was needed for shrinks or moves.
                    if (segment.length === 0 && lastStep) {
                        //Partial move.
                        step.complete = -1;
                        pm.steps.push(step);
                        break;
                    } else {
                        pm.error = "MISSING_STEP_CONTENT";
                        break;
                    }
                }
                
                if (nextseg === "to") {
                    if (segment.length === 0) {
                        if (lastStep) {
                            step.complete = -1;
                            pm.valid = true;
                        } else {
                            pm.error = "MISSING_STEP_CONTENT";
                        }
                        pm.steps.push(step);
                        break;
                    } else {
                        const tempdest = segment.shift()!;
                        if ( CARD_UID_RE.test(tempdest) && step.action !== "fly") {
                            step.card = tempdest;
                        } else if ( CELL_RE.test(tempdest) ) {
                            step.targetCell = tempdest.toLowerCase();
                        } else {
                            pm.error = "BAD_TO_DESTINATION";
                            break;
                        }
                    }

                    if (segment.length > 0)
                        nextseg = segment.shift()!;
                    else {
                        //Can end with the replacement card.
                        step.complete = 0;
                        pm.steps.push(step);
                        continue;
                    }
                } else if ( step.action === "fly" ) {
                    //Fly requires the nextseg be "to".
                    pm.error = "BAD_STEP_CONTENT";
                    break;
                }

                if (nextseg === "orient") {
                    if (segment.length === 0) {
                        if ( lastStep ) {
                            step.complete = -1;
                            pm.valid = true;
                        } else {
                            pm.error = "MISSING_STEP_CONTENT";
                        }
                        pm.steps.push(step);
                        break;
                    } else {
                        const tempdirection = segment.shift()!;
                        if (! DIRECTION_RE.test(tempdirection) ) {
                            pm.error = "BAD_DIRECTION";
                            break;
                        } else if ( tempdirection.length > 1 ) {
                            //This is not a place where the ? is allowed.
                            pm.error = "AMBIGUOUS_DIRECTION";
                            break;
                        } else
                            step.direction = tempdirection.toUpperCase();
                    }

                    //Orient is our last otherword.
                    if (segment.length > 0) {
                        pm.error = "SURPLUS_STEP_CONTENT";
                        break;
                    }
                } else {
                    //Bad nextseg.
                    pm.error = "BAD_STEP_CONTENT";
                    break;
                }
                
                //Check for nonsense at the end.
                if (segment.length > 0) {
                    pm.error = "SURPLUS_STEP_CONTENT";
                    break;
                }

                //I think we can assume completeness here.
                step.complete = 1;
            }

            pm.steps.push(step);  
        }

        if (pm.error !== undefined)
            pm.valid = false;

        return pm;
    }

    public pickleMove(p: IParsedMove): string {
        if (p.head === undefined) {
            return p.announceLast ? "last" : "";
        }
        if (p.steps === undefined || p.steps.length === 0) {
            return p.head + ( p.announceLast ? " last" : "");
        }
        
        const pparts: string[] = [];
        for (let s = 0; s < p.steps.length; s++) {
            const ppart: string[] = [];
            const step = p.steps[s];
            if (step.withPiece !== undefined && (step.action !== "orient" || step.withPiece !== step.targetPiece) ) {
                ppart.push("with");
                ppart.push(step.withPiece);
            }
            if (step.atCell !== undefined) {
                ppart.push("at");
                ppart.push(step.atCell);
            }
            
            // "with" is parseMove's placeholder action for a segment that so far only names its minion ref - the "with <ref>" prefix above already spells it.
            if (step.action !== "with") {
                ppart.push(step.action);
            }

            if (step.action !== "skip") {
            
                if ( step.action === "draw" || step.action === "redraw" || step.action === "discard" ) {
                    if (step.cardList !== undefined)
                        ppart.push(...step.cardList);
                    
                    if ( step.action === "discard" && step.amount !== undefined ) {
                        ppart.push("draw");
                        ppart.push(step.amount.toString());
                    }
                }
                if ( step.action === "bid" && step.amount !== undefined ) {
                    ppart.push(step.amount.toString());
                }

                if ( step.action === "create" ) {
                    if ( step.card !== undefined || step.direction !== undefined || step.targetPiece !== undefined)
                        ppart.push(((step.card ?? step.direction) ?? step.targetPiece) as string);
                    else if ( step.drawn === true )
                        ppart.push("drawn");
                }
                
                if ( step.action === "place" || step.action === "orient" || step.action === "replace" ) {

                    if ( step.action === "place" && step.targetCell !== undefined ) {
                        ppart.push(step.targetCell);
                    } else if ( (step.action === "orient" || step.action === "replace") && step.targetPiece !== undefined ) {
                        ppart.push(step.targetPiece);
                    }

                    if ( step.direction !== undefined ) {
                        ppart.push(step.direction);
                    }
                }

                if ( step.action === "play" || step.action === "use" || step.action === "decline" ) {
                    if ( step.card !== undefined ) {
                        ppart.push(step.card);
                    }
                }

                if ( step.action === "trade" ) {
                    if ( step.targetPiece !== undefined ) {
                        ppart.push(step.targetPiece);
                    }
                }
                
                if ( step.action === "grow" || step.action === "shrink" || step.action === "move" ) {
                    if ( step.targetCell !== undefined || step.targetPiece !== undefined ) {
                        ppart.push((step.targetCell ?? step.targetPiece)!);
                    }
                    if ( step.amount !== undefined ) {
                        ppart.push(step.amount.toString());
                    }
                    if ( step.card !== undefined ) {
                        ppart.push("to")
                        ppart.push(step.card);
                    }

                }

                if ( step.action === "fly" ) {
                    if ( step.card !== undefined || step.targetPiece !== undefined ) {
                        ppart.push((step.card ?? step.targetPiece)!);
                    }
                    if ( step.targetCell !== undefined ) {
                        ppart.push("to")
                        ppart.push(step.targetCell);
                    }
                }

                if ( step.action === "grow" || step.action === "move" || step.action === "shrink" || step.action === "fly" ) {
                    if ( step.direction !== undefined ) {
                        ppart.push("orient")
                        ppart.push(step.direction as string);
                    }
                }
            }// Returned from the skip exclusion.  The next two cases shouldn't apply to a skip.

            //First round.
            if (s === 0) {
                if (p.asUid !== undefined) {
                    ppart.push("as");
                    ppart.push(p.asUid);
                }
                if (p.asSuit !== undefined) {
                    ppart.push("as");
                    ppart.push(p.asSuit);
                }
                if (p.viaUid !== undefined) {
                    ppart.push("via");
                    ppart.push(p.viaUid);
                }
            }
            
            //Last round.
            if (s ===  p.steps.length -1 && p.announceLast === true)
                ppart.push("last");

            pparts.push(ppart.join(" "));
        }

        return pparts.join("/");
    }

    // Takes back the field a click supplied last, working only on the move's own text (not on what the game would have filled in): the reverse of pickleMove's order.
    private static retractStep(step: IStep): boolean {
        const clear = (...keys: (keyof IStep)[]): boolean => {
            const set = keys.filter(k => step[k] !== undefined);
            for (const k of set) {
                delete step[k];
            }
            return set.length > 0;
        };
        const dropLastCard = (): boolean => {
            if (step.cardList === undefined || step.cardList.length === 0) {
                return false;
            }
            step.cardList = step.cardList.slice(0, -1);
            return true;
        };
        switch (step.action) {
            case "grow": case "shrink": case "move":
                // A replaced territory is picked with its card, which sets the amount too.
                return clear("direction") || (step.card !== undefined && step.amount !== undefined ? clear("card", "amount") : clear("card") || clear("amount")) || clear("targetCell", "targetPiece");
            case "fly":
                return clear("direction") || clear("targetCell") || clear("card", "targetPiece");
            case "create":
                // Choosing the "own" option seeds the new piece's facing ("U?"), and a chosen facing goes back to that seed; the seed goes with the whole option.
                if (step.direction !== undefined && !step.direction.endsWith("?") && step.atCell !== undefined) {
                    step.direction = "U?";
                    return true;
                }
                if (step.direction?.endsWith("?")) {
                    step.action = "with";
                    delete step.atCell;
                    delete step.direction;
                    return true;
                }
                return clear("card", "direction", "targetPiece", "amount");
            case "place":
                // A cell click seeds its facing ("U?"), so a chosen facing goes back to the seed, and the seed goes with the cell.
                if (step.targetCell !== undefined && step.direction !== undefined && !step.direction.endsWith("?")) {
                    step.direction = "U?";
                    return true;
                }
                return clear("direction", "targetCell");
            case "orient": case "replace": {
                const target = step.targetPiece;
                if (clear("direction")) {
                    return true;
                }
                // An orient of the minion itself spells its ref once, so the minion goes with its target.
                if (step.withPiece === target) {
                    clear("withPiece");
                }
                return clear("targetPiece");
            }
            case "trade":
                return clear("targetPiece");
            case "draw": case "redraw":
                return dropLastCard();
            case "discard":
                return clear("amount") || dropLastCard();
            case "bid":
                return clear("amount");
            case "play": case "use": case "decline":
                return clear("card");
        }
        return false;
    }

    private static isBareStep(step: IStep): boolean {
        return Object.entries(step).every(([k, v]) => k === "action" || k === "complete" || v === undefined);
    }

    // The move with its latest decision taken back; an empty move has nothing left to take back.
    private retractedMove(parsed: IParsedMove): IParsedMove {
        if (parsed.head === undefined) {
            return { ...parsed, announceLast: false };
        }
        const steps: IStep[] = parsed.steps.map(step => ({ ...step, cardList: step.cardList?.slice() }));
        const emptied: IParsedMove = { ...parsed, head: undefined, steps: [], asUid: undefined, asSuit: undefined, viaUid: undefined };
        if (steps.length <= 1) {
            if (parsed.asSuit !== undefined) {
                return { ...parsed, steps, asSuit: undefined };
            }
            if (parsed.asUid !== undefined) {
                return { ...parsed, steps, asUid: undefined };
            }
            // A resume's own first step is what choosing Play or Decline supplied, so it goes back to the pair as a whole.
            if (steps.length === 0 || (parsed.viaUid !== undefined && parsed.head !== "discard") || !GnosticaGame.retractStep(steps[0])) {
                return emptied;
            }
            return parsed.viaUid !== undefined && GnosticaGame.isBareStep(steps[0]) ? emptied : { ...parsed, steps };
        }
        const step = steps[steps.length - 1];
        if (step.action === "skip" || !GnosticaGame.retractStep(step)) {
            if (step.action === "skip" || step.action === "with" || step.withPiece === undefined) {
                steps.pop();
            } else {
                // Back to naming only the minion; the cell it was to act at goes with the action.
                steps[steps.length - 1] = { action: "with", withPiece: step.withPiece };
            }
        } else if (step.withPiece === undefined) {
            steps.pop();
        }
        return { ...parsed, steps };
    }

    // What a resume submission names to say which obligation it answers: "via <uid>" for the Fool and High Priestess, the card itself for Justice.
    private resumeAnchor(parsed: IParsedMove): string | undefined {
        return parsed.viaUid ?? (this.getContinuedUid() === "11" ? parsed.steps[0]?.card : undefined);
    }

    // The verb a Justice resume has to start with: whichever the first turn used.
    private justiceHead(): "use" | "play" {
        return this.continued.some(t => t.startsWith("11.use")) ? "use" : "play";
    }

    // The innermost continued obligation's own uid ("00", "02" or "11") - the one a resume submission addresses and demotes into "via <uid>".
    // Ignores a leading "last" (a declare staged mid-chain) rather than relying on it always sitting exactly at the front.
    public getContinuedUid(): string | undefined {
        const real = this.continued.filter(t => t !== "last");
        return real[real.length - 1]?.split(".")[0];
    }

    // The card a continuation is waiting on: the obligation's own card, or for the Fool what its last flip revealed, as the last committed move logged it. undefined when nothing is pending.
    public activeCardUid(): string | undefined {
        const active = this.getContinuedUid();
        if (active !== "00") {
            return active;
        }
        const results = this.stack[this.stack.length - 1]._results.flatMap(r => r.type === "_group" ? r.results : [r]);
        return results.reverse().find((r): r is Extract<APMoveResult, { type: "deckDraw" }> => r.type === "deckDraw" && r.from === "fool")?.what;
    }

    // Whether a move headed `head` is a power in progress: a use or play, or anything while a resume is owed.
    private inPowerPlay(head: string | undefined): boolean {
        return head === "use" || head === "play" || this.continued.length > 0;
    }

    // The move as the resume machinery reads it: as typed once it names the obligation owed, otherwise the bare seed (an empty or stale move). undefined when nothing is owed.
    private resumeMove(parsed?: IParsedMove): IParsedMove | undefined {
        if (this.continued.length === 0) {
            return undefined;
        }
        return parsed !== undefined && this.resumeAnchor(parsed) === this.getContinuedUid() ? parsed : this.freshResumeMove(false, parsed?.announceLast ?? false);
    }

    // The two trivial resume-seed shapes gnostica.ts itself ever needs: nothing typed yet, or a bare decline. Only randomMove.ts's own bot-move construction
    // (arbitrary raw-token chains, built with no move string to parse one from) needs the general buildViaMove found there.
    private freshResumeMove(decline = false, announceLast = false): IParsedMove {
        const activeUid = this.getContinuedUid()!;
        if (activeUid === "02") {
            // High Priestess can never decline (High Priestess's step only accepts "discard"; no Decline button is ever offered for it).
            return { announceLast, valid: true, head: "discard", viaUid: activeUid, steps: [{ action: "discard", complete: -1 }] };
        }
        if (activeUid === "11") {
            const head = decline ? "decline" : this.justiceHead();
            return { announceLast, valid: true, head, asSuit: decline ? undefined : "S", steps: [{ action: head, card: "11" }] };
        }
        // "via 00" only ever names the Fool itself, so a Fool decline still has to name the REVEALED card separately ("decline AC via 00") - parseMove requires it to validate as complete.
        return {
            announceLast, valid: true,
            head: decline ? "decline" : "play",
            viaUid: activeUid,
            steps: [{ action: decline ? "decline" : "play", card: this.activeCardUid() }],
        };
    }

    private buildPreview(parsed: IParsedMove): IPreview {
        const seed = this.resumeMove(parsed) ?? parsed;
        const pending = this.parsePendingStep(seed);
        const actions = this.actionChoices(parsed);
        const step = parsed.steps[0];
        return {
            keyCard: this.keyCard(seed),
            pickedCards: parsed.head === "bid" ? [this.hands[this.currplayer - 1][step.amount! - 1]] : parsed.head === "redraw" ? step.cardList ?? [] : [],
            head: parsed.head,
            bar: this.barChoices(parsed, pending, actions).buttons,
            rings: new Map(),
            pickCells: pending !== undefined
                ? GnosticaGame.choiceCells(pending.game.stepChoices(pending), this.moveString(seed))
                : GnosticaGame.choiceCells(actions, this.moveString(parsed)),
            pending,
        };
    }

    // Maps a failed resolvePieceRef() result to its validation message; `notFoundKey` lets a minion-selector report NOT_AN_ELIGIBLE_MINION instead of NO_SUCH_PIECE.
    private invalidPieceRef(kind: "not_found" | "ambiguous", ref: string | undefined, notFoundKey?: string): PowerFailure {
        switch (kind) {
            case "not_found": return notFoundKey === undefined ? { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "NO_SUCH_PIECE" } } : { key: notFoundKey, params: { ref } };
            case "ambiguous": return { key: "apgames:validation.gnostica.AMBIGUOUS_PIECE_REF", params: { ref } };
        }
    }

    // "<cell>.<pips>[.<orientation>][.<player>]"; resolved against `pool` (minion-selector) if given, else every piece at the cell (a target, any owner).
    private resolvePieceRef(ref: string | undefined, pool?: IPieceRef[]): PieceRefResolution {
        if (ref === undefined) {
            return { kind: "not_found" };
        }
        const [cell, pipsStr, ...rest] = ref.toLowerCase().split(".");
        // A bare cell names no piece.
        if (pipsStr === undefined) {
            return { kind: "not_found" };
        }
        // parseMove guarantees the shape: a size, then an optional facing, then an optional owner.
        const orientation = rest.find(tok => /[neswu]/.test(tok))?.toUpperCase();
        const player = rest.find(tok => /\d/.test(tok));
        const candidateRefs = pool !== undefined
            ? pool.filter(p => p.cell === cell)
            : (this.board.get(cell)?.pieces ?? []).map((piece): IPieceRef => ({ cell, piece }));
        const matches = candidateRefs.filter(({ piece }) => piece.size === Number(pipsStr)
            && (orientation === undefined || piece.orientation === orientation)
            && (player === undefined || piece.owner === Number(player)));
        if (matches.length === 0) {
            return { kind: "not_found" };
        }
        if (matches.some(({ piece }) => piece.id() !== matches[0].piece.id())) {
            return { kind: "ambiguous" };
        }
        // A pool entry can be stale (an earlier step moved or changed that piece), so the piece must still stand in the cell; hand back a copy of it.
        if (this.pieceIndex(matches[0]) === -1) {
            return { kind: "not_found" };
        }
        return { kind: "ok", ref: { cell, piece: matches[0].piece.clone() } };
    }

    // For the mutating apply* side, where the matching validate* has already confirmed `ref` resolves - trusts that, rather than re-deciding what to do on failure.
    private resolvePieceRefTrusted(ref: string | undefined, pool?: IPieceRef[]): IPieceRef {
        return (this.resolvePieceRef(ref, pool) as { kind: "ok"; ref: IPieceRef }).ref;
    }

    // Resolves a territory's own card uid to its current cell - Hermit's "tile" mode names it this way; a card is unique, so no "ambiguous" outcome to report.
    private resolveTileCard(cardUid: string | undefined): string | undefined {
        if (cardUid === undefined) {
            return undefined;
        }
        for (const [x, y, t] of this.board.entries()) {
            if (t.cardUid === cardUid) {
                return GnosticaBoard.coords2algebraic(x, y);
            }
        }
        return undefined;
    }

    // A bare cell token (no ".") - a "click the cell your minion is on" click landed here; only meaningful when 2+ of `pool`'s minions actually sit there, but stays defensive.
    // Unlike a parsed step's own targetCell/targetPiece, `tok` isn't guaranteed cell-shaped at all here (e.g. orientMinion's own literal "orient" subhead reaches this same slot), so this still needs a real try/catch.
    private isMinionCellStillNarrowing(tok: string, pool: IPieceRef[], suitUid?: MinorSuitUid): boolean {
        if (tok.includes(".")) {
            return false;
        }
        return this.actingCandidates(pool.filter(m => m.cell === tok), suitUid).length > 1;
    }

    // A Rod can't act while upright, so while choosing, only a facing minion is a candidate - unless none is, when the error should still show.
    private actingCandidates(candidates: IPieceRef[], suitUid: MinorSuitUid | undefined): IPieceRef[] {
        const facing = suitUid === "R" ? candidates.filter(m => !this.rodNeedsFacing("R", m.piece)) : candidates;
        return facing.length > 0 ? facing : candidates;
    }

    // True when every candidate is the SAME cell AND the same owner/size/facing (Piece.id()) - picking any one has the exact same effect.
    private allIndistinguishable(candidates: IPieceRef[]): boolean {
        if (candidates.length <= 1) {
            return true;
        }
        if (candidates.some(m => m.cell !== candidates[0].cell)) {
            return false;
        }
        return candidates.every(m => m.piece.id() === candidates[0].piece.id());
    }

    // Resolves a step's typed minionRef against `pool`: a full ref resolves definitively, a bare cell token narrows `candidates` and sets ambiguous.
    private resolveStepMinion(
        ref: string | undefined, pool: IPieceRef[], suitUid?: MinorSuitUid,
    ): { minion: IPieceRef; ambiguous: boolean; candidates: IPieceRef[] } {
        if (ref === undefined) {
            pool = this.actingCandidates(pool, suitUid);
        }
        if (pool.length <= 1) {
            return { minion: pool[0], ambiguous: false, candidates: pool };
        }
        const tok = ref?.toLowerCase();
        if (tok !== undefined) {
            const resolved = this.resolvePieceRef(tok, pool);
            if (resolved.kind === "ok") {
                return { minion: resolved.ref, ambiguous: false, candidates: pool };
            }
            if (this.isMinionCellStillNarrowing(tok, pool, suitUid)) {
                const narrowed = this.actingCandidates(pool.filter(m => m.cell === tok), suitUid);
                // A cell with 2+ eligible minions that all happen to be identical isn't really ambiguous - pick one at random, as if there'd only been one.
                if (this.allIndistinguishable(narrowed)) {
                    return { minion: narrowed[Math.floor(Math.random() * narrowed.length)], ambiguous: false, candidates: narrowed };
                }
                return { minion: narrowed[0], ambiguous: true, candidates: narrowed };
            }
        }
        // Same tolerance as the narrowed branch above, for a pool that's already single-cell by construction (e.g. "use") without a narrowing click.
        if (this.allIndistinguishable(pool)) {
            return { minion: pool[Math.floor(Math.random() * pool.length)], ambiguous: false, candidates: pool };
        }
        return { minion: pool[0], ambiguous: true, candidates: pool };
    }

    // How a move the walk accepts stands after its last step: a High Priestess draw count still owed, a facing still open, more discards still possible,
    // or ready, with the turn continuing past a pause.
    private static readyResult(last: { soft: boolean; moreDiscards: number; drawOwed: boolean }, paused: boolean): IValidationResult {
        if (last.drawOwed) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.DISCARD_AND_DRAW") };
        }
        const ready = i18next.t(paused ? "apgames:validation.gnostica.SUBMIT_TO_CONTINUE" : "apgames:validation._general.VALID_MOVE");
        if (last.soft) {
            const mayOrient = i18next.t("apgames:validation.gnostica.MAY_ORIENT");
            return { valid: true, complete: 0, message: paused ? `${mayOrient} ${ready}` : mayOrient };
        }
        if (last.moreDiscards > 0 && !paused) {
            return { valid: true, complete: 0, message: i18next.t("apgames:validation.gnostica.MAY_CONTINUE") };
        }
        return { valid: true, complete: 1, message: ready };
    }

    // Which top-level button(s) the partial move (or an owed resume) already reflects; "Declare" is a modifier so it is reported alongside whatever the base action is, not instead of it.
    private highlightedButtonValues(parsed: IParsedMove): Set<string> {
        const found = new Set<string>();
        if (parsed.announceLast) {
            found.add("declare");
        }
        const head = parsed.head;
        const step0 = parsed.steps[0];
        if (this.continued.length > 0) {
            // The top-level button matches the resume: "Discard/Draw" for High Priestess, "Play Card" for Fool.
            found.add(this.getContinuedUid() === "02" ? "discard" : this.getContinuedUid() === "11" ? this.justiceHead() : "play");
        } else if (head !== undefined && ["place", "use", "play", "orient", "discard"].includes(head)) {
            found.add(head);
            // Discarding nothing and drawing nothing is also a Pass.
            if (head === "discard" && (step0?.cardList ?? []).length === 0 && step0?.amount === 0) {
                found.add("pass");
            }
        }
        return found;
    }

    // A major card's first power, untouched, with a different second power to skip to.
    private skipPowerOffered(pending: IPendingStep | undefined): boolean {
        // A Justice resumed for its attack has already taken its first power; otherwise the first power of a major card has to be pending, whether the card was used, played, borrowed by the World or revealed by the Fool.
        const resumedJustice = pending?.activeCardUid === "11" && this.getContinuedUid() === "11";
        return pending !== undefined && !resumedJustice && pending.priorSteps.length === 0 && GnosticaGame.isBareStep(pending.istep)
            && MAJOR_ARCANA[pending.activeCardUid] !== undefined && GnosticaGame.canSkipFirstPower(MAJOR_ARCANA[pending.activeCardUid]);
    }

    // The move as it stands: pickleMove leaves out the bare "with" that begins a step with nothing chosen for it.
    private moveString(parsed: IParsedMove): string {
        const lastStep = parsed.steps[parsed.steps.length - 1];
        if (parsed.steps.length < 2 || lastStep.action !== "with" || !GnosticaGame.isBareStep(lastStep)) {
            return this.pickleMove(parsed);
        }
        return `${this.pickleMove({ ...parsed, announceLast: false })}with${parsed.announceLast ? " last" : ""}`;
    }

    // Keeps the finished power's facing as it stands and begins the next step with a bare "with", nothing chosen for it: a seeded facing loses its "?", being chosen now.
    private settleFacing(parsed: IParsedMove): string {
        const steps = parsed.steps.map(step => ({ ...step }));
        const finished = steps[steps.length - 1];
        finished.direction = finished.direction?.replace("?", "");
        return this.moveString({ ...parsed, steps: [...steps, { action: "with" }] });
    }

    // Pick one value from a small labeled set: available is plain, unavailable is crossed out.
    private buildChoiceButtons(prefix: string, options: ChoiceOption[]): ButtonBarButton[] {
        return options.map(({ value, label, glyph, glyphPosition, disabled }) => {
            const button: ButtonBarButton = { value: `${prefix}_${value}` };
            if (label !== undefined) {
                button.label = label;
            }
            if (glyph !== undefined) {
                button.glyph = glyph;
                button.glyphPosition = glyphPosition ?? "suffix";
            }
            if (disabled) {
                button.attributes = [{ name: "text-decoration", value: "line-through" }];
            }
            return button;
        });
    }

    // Rod can never act while upright, so doom an upright candidate.
    private rodNeedsFacing(suitUid: MinorSuitUid | undefined, piece: Piece): boolean {
        return suitUid === "R" && piece.orientation === "U";
    }

    // Shared by all end-of-turn discard/draw count-pickers. 
    private drawCountOptions(maxDraw: number): ChoiceOption[] {
        const options: ChoiceOption[] = [];
        for (let n = maxDraw; n >= 0; n--) {
            options.push({ value: String(n), label: this.neutralAreaLabel("apgames:buttons.gnostica.draw_n", { n }) });
        }
        return options;
    }

    // The whole button bar for a move, with the move each live button makes; `pending` and `actions` are the step and the top-level choices the move is at.
    private barChoices(parsed: IParsedMove, pending: IPendingStep | undefined, actions: IStepChoices): IStepChoices {
        const bar: IStepChoices = { buttons: [], moves: new Map() };
        // The "bidding" variant's opening procedure has no buttons: every click is on a hand card or a pool card.
        if (this.gameover || this.phase !== "main") {
            return bar;
        }
        const { head } = parsed;
        const last = parsed.announceLast ? " last" : "";
        const highlighted = this.highlightedButtonValues(parsed);
        // An owed card's steps are added to the move that plays it, even before Play is clicked.
        const seed = head === undefined ? this.resumeMove(parsed) ?? parsed : parsed;
        // How far an owed resume has got: not begun, Play clicked or a step typed, or Decline clicked.
        const phase = this.continued.length === 0 ? "none" : head === undefined ? "owed" : head === "decline" ? "declined" : "playing";
        // What each button would make of the move; only the buttons that end up on the bar, live, keep theirs.
        const made = new Map<string, string | IClickResult>();
        const divider = (key: string, glyph?: string): ButtonBarButton =>
            ({ label: this.neutralAreaLabel(key), value: "_spacer", attributes: [{ name: "font-style", value: "italic" }], ...(glyph === undefined ? {} : { glyph }) });

        // Before a player has any piece, placing one is the only action; a button the move already reflects is greyed.
        const placeOnly = highlighted.has("place") || (!this.inPowerPlay(head) && !this.hasPiecesOnBoard(this.currplayer));
        // Use needs a territory with one of the player's minions on it, and Play a card in hand.
        const unusable = (value: string): boolean => value === "play" ? this.hands[this.currplayer - 1].length === 0
            : value === "use" && ![...this.board.entries()].some(([, , t]) => t.card !== undefined && t.pieces.some(p => p.owner === this.currplayer));
        const topLevel = (placeOnly
            ? [["apgames:buttons.gnostica.place", "place"]]
            : [["apgames:buttons.gnostica.use", "use"], ["apgames:buttons.gnostica.play", "play"], ["apgames:buttons.gnostica.orient", "orient"], ["apgames:buttons.gnostica.discard", "discard"], ["apgames:buttons.pass", "pass"]]
        ).map(([key, value]): ButtonBarButton => ({ label: this.neutralAreaLabel(key), value, ...(highlighted.has(value) ? { fill: GREYED_BUTTON_FILL }
            : unusable(value) ? { attributes: [{ name: "text-decoration", value: "line-through" }] } : {}) }));
        // The actions are only a choice before the move has one; discarding nothing and drawing nothing is a pass.
        if (head === undefined && this.continued.length === 0) {
            topLevel.forEach(b => made.set(b.value!, b.value === "pass" ? `discard draw 0${last}` : `${b.value}${last}`));
        }
        // Declare is offered until someone has declared (committed, or staged in an open turn), and is a toggle, so once on it offers to undo itself rather than sit greyed.
        const declare: ButtonBarButton[] = !placeOnly && this.lastTurner === undefined && !this.continued.includes("last")
            ? [{ label: this.neutralAreaLabel(highlighted.has("declare") ? "apgames:buttons.gnostica.undeclare" : "apgames:buttons.gnostica.declare"), value: "declare" }]
            : [];
        // The Play/Decline pair of an owed card with no buttons of its own.
        const paused = (): ButtonBarButton[] => {
            const uid = this.resumeEntry()!.entry.cardUid;
            return [
                { label: this.neutralAreaLabel("apgames:buttons.gnostica.play_named", { card: uid }), value: "resume_power" },
                { label: this.neutralAreaLabel("apgames:buttons.gnostica.decline_named", { card: uid }), value: "decline_power" },
            ];
        };
        if (phase !== "none") {
            made.set("resume_power", this.pickleMove(this.freshResumeMove(false, parsed.announceLast)));
            made.set("decline_power", this.pickleMove(this.freshResumeMove(true, parsed.announceLast)));
        }

        // A finished step has nothing left for the bar, unless its facing is still open.
        const step = pending?.finished === true && pending.next === undefined ? undefined : pending;
        const chosen = topLevel.filter(b => highlighted.has(b.value!));
        let buttons: ButtonBarButton[];
        if (actions.buttons.length > 0) {
            // Discard's count, and which of several pieces on one cell to orient, are the action's own buttons.
            buttons = [...topLevel.filter(b => b.value === head), ...(head === "orient" ? [divider("apgames:buttons.gnostica.choose_minion")] : []), ...actions.buttons, ...declare];
        } else if (step === undefined) {
            // An owed card not yet begun is the Play/Decline pair; once declined, only Declare is left. Otherwise a chosen action stays alone with Declare.
            buttons = phase === "owed" || (phase === "declined" && declare.length === 0) ? paused()
                : phase === "declined" ? declare
                : [...(chosen.length === 0 ? topLevel : chosen), ...declare];
        } else {
            const choices = step.game.stepChoices(step);
            choices.moves.forEach((move, key) => key.startsWith("_btn_") && made.set(key.slice("_btn_".length), move));
            // Once a power step is on offer, only the action that got here stays, naming its card; Declare stays available.
            const withCard: Record<string, string> = { use: "apgames:buttons.gnostica.use_card", play: "apgames:buttons.gnostica.play_card", discard: "apgames:buttons.gnostica.discard_card" };
            const selected = chosen.slice(0, 1).map(b => ({ ...b, label: this.neutralAreaLabel(withCard[b.value!], { card: step.activeCardUid }) }));
            const around = (spacer: ButtonBarButton): ButtonBarButton[] => [...selected, spacer, ...choices.buttons, ...declare];
            if (step.next !== undefined) {
                // The finished step's piece can still be turned by board clicks; Skip Reorient settles its facing and goes on to the next power.
                buttons = [...selected, { label: this.neutralAreaLabel("apgames:buttons.gnostica.skip_reorient"), value: "skip_reorient" }, ...declare];
                made.set("skip_reorient", this.settleFacing(seed));
            } else if (step.minionAmbiguous) {
                // Which minion acts: a button per piece when they share a cell, otherwise the board click that picks the cell.
                buttons = choices.buttons.length === 0 && phase === "owed" ? paused() : around(divider("apgames:buttons.gnostica.choose_minion"));
            } else if (step.special === "highPriestess" && step.istep.amount === undefined) {
                buttons = [...choices.buttons];
            } else if (step.special !== undefined && choices.buttons.length === 0) {
                // A special power with nothing to choose by button is played by board and hand clicks alone.
                buttons = phase === "owed" ? paused() : [...selected, ...declare];
            } else {
                const suit = ALL_SUITS.find(s => s.uid === step.suitUid);
                buttons = around(divider(suit?.label ?? "apgames:buttons.gnostica.special_power", suit !== undefined ? GnosticaGame.suitButtonGlyph(suit.uid) : `buttonpower_${step.special}`));
            }
        }
        actions.moves.forEach((move, key) => key.startsWith("_btn_") && made.set(key.slice("_btn_".length), move));

        // Skip Power goes just before Declare; a bar without Declare (the bare Play/Decline pair) has none.
        const at = buttons.findIndex(b => b.value === "declare");
        if (at >= 0 && this.skipPowerOffered(step)) {
            buttons.splice(at, 0, { label: this.neutralAreaLabel("apgames:buttons.gnostica.skip_power"), value: "skip" });
            made.set("skip", this.pickleMove({ ...seed, steps: [seed.steps[0], { action: "skip", complete: -1 }] }));
        }
        // An owed card can be declined until Play is clicked or a step of it typed; the High Priestess's second round never can.
        if ((phase === "owed" || phase === "declined") && !buttons.some(b => b.value === "decline_power") && this.getContinuedUid() !== "02") {
            const activeUid = step?.activeCardUid ?? this.activeCardUid();
            // A declined Fool flip names the card it revealed.
            const declinedUid = phase === "declined" && activeUid === "00" ? this.discardPile[this.discardPile.length - 1] ?? activeUid : activeUid;
            // Greyed once clicked: the move already says it.
            buttons.push({ label: this.neutralAreaLabel("apgames:buttons.gnostica.decline_named", { card: declinedUid }), value: "decline_power", ...(phase === "declined" ? { fill: GREYED_BUTTON_FILL } : {}) });
        }
        // Undo ends every bar; crossed out, like any unavailable action, when the move has no action or declaration to take back.
        buttons.push({ label: this.neutralAreaLabel("apgames:buttons.gnostica.undo"), value: "undo", ...(head === undefined && !parsed.announceLast ? { attributes: [{ name: "text-decoration", value: "line-through" }] } : {}) });

        // A greyed or crossed-out button must not act when clicked, so it gets a value no click matches.
        for (const b of buttons) {
            const dead = b.fill === GREYED_BUTTON_FILL || b.attributes?.some(a => a.name === "text-decoration" && a.value === "line-through") === true;
            if (dead && b.value !== undefined && !b.value.startsWith("_")) {
                bar.buttons.push({ ...b, value: `_disabled_${b.value}` });
                continue;
            }
            bar.buttons.push(b);
            const move = b.value === undefined ? undefined : made.get(b.value);
            if (move !== undefined) {
                bar.moves.set(`_btn_${b.value}`, move);
            }
        }
        return bar;
    }

    // The card the move uses or plays (for a resume, the one it plays), or the card the World borrows.
    private keyCard(parsed: IParsedMove | undefined): string | undefined {
        const play = parsed === undefined ? undefined : this.resolvePowerPlay(parsed);
        return play?.asUid ?? play?.headArg;
    }

    // Self (unless excluded), plus every distinguishable piece at the facing cell (deduplicated by pieceRefStr) - shared by every target-candidate button list.
    // `ownLast` moves the acting player's own pieces after everyone else's (Swords: destroying your own minion is the least likely pick).
    private pieceCandidateOptions(
        pending: IPendingStep, verb: TargetVerb,
        opts: { disabled?: (ref: string, piece: Piece) => boolean; includeSelf?: boolean; filter?: (piece: Piece) => boolean; ownLast?: boolean; selfVerb?: TargetVerb } = {},
    ): ChoiceOption[] {
        const { disabled, includeSelf = true, filter, ownLast = false, selfVerb = verb } = opts;
        const faceCell = this.minorTargetCell(pending.minion);
        const cellPieces = this.board.get(faceCell)?.pieces ?? [];
        const options: ChoiceOption[] = [];
        const own: ChoiceOption[] = [];
        const seen = new Set<string>();
        const pushPieceCandidate = (candidate: IPieceRef, selfAction = false): void => {
            const ref = this.pieceRefStr(candidate);
            if (seen.has(ref)) {
                return;
            }
            seen.add(ref);
            const piece = this.getPiece(candidate);
            const option = { value: ref, label: this.ownerButtonLabel(selfAction ? selfVerb : verb, piece.owner), glyph: GnosticaGame.pieceButtonGlyph(piece), disabled: disabled?.(ref, piece) };
            (ownLast && piece.owner === this.currplayer ? own : options).push(option);
        };
        // Self is always a candidate unless explicitly excluded (tradeHands/hierophantReplace, which require an enemy) - uniquified against the facing cell's own pieces below.
        if (includeSelf) {
            pushPieceCandidate(pending.minion, true);
        }
        cellPieces.forEach(p => {
            if (filter === undefined || filter(p)) {
                pushPieceCandidate({ cell: faceCell, piece: p });
            }
        });
        return [...options, ...own];
    }

    // The legend key for a suit's icon shown on a button; the render adds its entry.
    private static suitButtonGlyph(suitUid: MinorSuitUid): string {
        return `buttonsuit_${suitUid}`;
    }

    // The legend key for a piece shown on a button; the render adds its entry.
    private static pieceButtonGlyph(piece: Piece): string {
        return `buttonpiece_${piece.id()}`;
    }

    // Every target-piece button names whose piece it is, since size/facing alone can match across different opponents; another player's is named by seat, for the front end to fill in.
    private ownerButtonLabel(verb: TargetVerb, owner: number): StructuredRenderLabel {
        return owner === this.currplayer ? this.neutralAreaLabel(TARGET_LABELS[verb].own!) : this.seatAreaLabel(owner, TARGET_LABELS[verb].other!);
    }

    // The target buttons for whichever power the pending step is: Hermit's teleport, one of the three special target powers, or a suit power.
    private targetCandidates(pending: IPendingStep): ChoiceOption[] {
        if (pending.special === "hermitTeleport") {
            return this.hermitTargetCandidates(pending);
        }
        return pending.suitUid === undefined ? this.specialTargetCandidates(pending) : this.suitTargetCandidates(pending, pending.suitUid);
    }

    // One candidate per real target for orientAny/tradeHands/hierophantReplace - tradeHands/hierophantReplace exclude self and require an enemy.
    private specialTargetCandidates(pending: IPendingStep): ChoiceOption[] {
        if (pending.special === "orientAny") {
            return this.pieceCandidateOptions(pending, "orient");
        }
        const enemies = { includeSelf: false, filter: (p: Piece) => p.owner !== this.currplayer };
        return pending.special === "tradeHands"
            ? this.pieceCandidateOptions(pending, "trade", enemies)
            : this.pieceCandidateOptions(pending, "replace", { ...enemies, disabled: (_, p) => !this.hasStashAvailable(this.currplayer, p.size) });
    }

    // One candidate per real target for a fresh suit-power step - the tile at minorTargetCell plus every piece there, or Cups' "own"/every enemy piece/"new"; one click supplies mode + target.
    private suitTargetCandidates(pending: IPendingStep, suitUid: MinorSuitUid): ChoiceOption[] {
        const unavailable = this.unavailableModes(pending);
        const faceCell = this.minorTargetCell(pending.minion);
        if (suitUid === "C") {
            const cellPieces = this.board.get(faceCell)?.pieces ?? [];
            const options: ChoiceOption[] = [{ value: "own", label: this.neutralAreaLabel("apgames:buttons.gnostica.create_minion"), disabled: unavailable.has("own") }];
            // The new piece is a gift added to the referenced enemy's own side, not a capture of anything - see applyCups' "enemy" case.
            const enemyEntries: ChoiceOption[] = [];
            cellPieces.forEach(p => {
                if (p.owner !== this.currplayer) {
                    const ref = this.pieceRefStr({ cell: faceCell, piece: p });
                    enemyEntries.push({ value: ref, label: this.ownerButtonLabel("createEnemy", p.owner), glyph: GnosticaGame.pieceButtonGlyph(p), disabled: !this.canTargetPiece(pending, suitUid, ref) });
                }
            });
            if (enemyEntries.length > 0) {
                options.push(...enemyEntries);
            } else {
                // No enemy piece to reference right now - still show the option, struck through, matching "own"/"new"'s own always-present buttons.
                options.push({ value: "enemy", label: this.neutralAreaLabel("apgames:buttons.gnostica.create_enemy"), disabled: true });
            }
            options.push({ value: "new", label: this.neutralAreaLabel("apgames:buttons.gnostica.create_territory"), disabled: unavailable.has("new") });
            return options;
        }
        // The verb prefixes each piece candidate. A Rod moves its own minion but pushes any other piece or territory, so only Rods have a separate selfVerb.
        const verb: TargetVerb = suitUid === "R" ? "push" : suitUid === "D" ? "grow" : "attack";
        const selfVerb: TargetVerb | undefined = suitUid === "R" ? "move" : undefined;
        const tile = suitUid === "R" ? "apgames:buttons.gnostica.push_territory" : suitUid === "D" ? "apgames:buttons.gnostica.grow_territory" : "apgames:buttons.gnostica.attack_territory";
        return [
            { value: faceCell, label: this.neutralAreaLabel(tile), disabled: pending.mustTarget !== undefined || unavailable.has("tile") },
            ...this.pieceCandidateOptions(pending, verb, { disabled: ref => !this.canTargetPiece(pending, suitUid, ref), ownLast: suitUid === "S", selfVerb }),
        ];
    }

    // Whether a suit power could do anything legal to the named piece.
    private canTargetPiece(pending: IPendingStep, suitUid: MinorSuitUid, ref: string): boolean {
        const { minion, opts, istep, mustTarget } = pending;
        if (mustTarget !== undefined) {
            const target = this.resolvePieceRef(ref);
            if (target.kind !== "ok" || !GnosticaGame.samePiece(target.ref, mustTarget)) {
                return false;
            }
        }
        switch (suitUid) {
            case "C":
                return !("key" in this.validateCups(minion, "enemy", { action: "create", atCell: this.minorTargetCell(minion), targetPiece: ref }, opts));
            case "R":
                return this.rodPieceDistances(pending, ref).length > 0;
            case "D":
                return !("key" in this.validateDiscs(minion, "piece", { action: "grow", targetPiece: ref }, opts));
            case "S":
                return this.swordsPipsOptions({ ...pending, istep: { ...istep, targetPiece: ref } }).some(option => option.disabled !== true);
        }
    }

    // Hermit's own twin of suitTargetCandidates - same tile-plus-self-plus-every-co-located-piece enumeration.
    private hermitTargetCandidates(pending: IPendingStep): ChoiceOption[] {
        const faceCell = this.minorTargetCell(pending.minion);
        return [
            { value: faceCell, label: this.neutralAreaLabel("apgames:buttons.gnostica.teleport_territory"), disabled: this.board.classify(faceCell) !== "territory" || this.hasEnemyPieces(faceCell, this.currplayer) },
            ...this.pieceCandidateOptions(pending, "teleport"),
        ];
    }

    // The attack amounts a Swords piece step offers, each crossed out when the victim's owner couldn't take the shrunken piece back from their stash.
    private swordsPipsOptions(pending: IPendingStep): ChoiceOption[] {
        const minionPiece = pending.minion.piece;
        // Anything past the victim's own pips is the same wipeout (or, with one sword, rejected), so it isn't offered.
        const target = pending.game.resolvePieceRef(pending.istep.targetPiece);
        const victim = target.kind === "ok" ? target.ref.piece : undefined;
        const maxPips = Math.min(minionPiece.size * (pending.opts.bothSwords === true ? 2 : 1), victim?.size ?? Infinity);
        const options: ChoiceOption[] = [];
        for (let n = maxPips; n >= 1; n--) {
            const left = victim === undefined ? 0 : victim.size - n;
            const stashEmpty = victim !== undefined && left > 0 && !pending.game.hasStashAvailable(victim.owner, left as Pips);
            options.push({ value: String(n), label: this.neutralAreaLabel("apgames:buttons.gnostica.attack_for", { n }), disabled: stashEmpty });
        }
        return options;
    }

    public primitiveToSuit(primitive: SuitPrimitive): MinorSuitUid {
        return primitive === "create" ? "C" : primitive === "move" ? "R" : primitive === "grow" ? "D" : "S";
    }

    // The current step's minor-arcana mode (own/enemy/new/piece/tile) - undefined for a plain special step (no suitUid), or one not yet spelling its suit's verb.
    private pendingMode(pending: IPendingStep): MinorMode | undefined {
        return pending.suitUid !== undefined && pending.istep.action === SUIT_VERBS[pending.suitUid] ? pending.istep.mode : undefined;
    }

    // What a use, play or resume is playing, resolved once from the move and the game state (a resume reads as a play of the card it waits on); undefined when there is nothing to play.
    private resolvePowerPlay(parsed: IParsedMove): IPowerPlay | undefined {
        // A "via <uid>" marker dispatches from the Fool/HP anchor for a genuine resume; otherwise the front card token. "as <x>" never moves the head arg.
        let headArg = parsed.viaUid ?? parsed.steps[0]?.card;
        if (headArg === undefined) {
            return undefined;
        }
        // A genuine resume is detected from the "via <root>" anchor matching this.continued; for button-building it always plays the active card, so `head` is "play".
        const resume = this.continued.length > 0 && this.resumeAnchor(parsed) === this.getContinuedUid();
        // High Priestess resumes with its own content right after "discard", not a "/"-segment - resumeSteps folds it back so the walk sees it.
        const steps = resume ? this.resumeSteps(parsed) : parsed.steps.slice(1);
        if (resume) {
            // A "discard" resume is a High Priestess round (not a card); a "play" resume names the revealed card as its front token.
            headArg = parsed.head === "discard" ? parsed.viaUid! : (parsed.steps[0]?.card ?? parsed.viaUid!);
        }
        if (!resume && parsed.head !== "use" && parsed.head !== "play") {
            return undefined;
        }
        // A resumed Justice keeps the verb its first turn used, which decides who may act; every other resume is a play.
        const head: "use" | "play" = resume ? (headArg === "11" && parsed.head === "use" ? "use" : "play") : parsed.head as "use" | "play";
        const resumed = resume ? this.resumeEntry()! : undefined;
        let card: Card | undefined;
        let eligible: IPieceRef[];
        // A card revealed by Fool (headArg names it directly for a resume) is always play-pool eligible regardless.
        if (resume) {
            card = allCards().find(c => c.uid === headArg);
            eligible = this.eligibleMinionsForOwed(this.continued.filter(t => t !== "last").pop()!);
        } else if (head === "use") {
            const loc = this.findCardCell(headArg);
            if (loc === undefined) {
                return undefined;
            }
            card = this.board.get(loc)?.card;
            eligible = this.eligibleMinionsForActivate(loc);
        } else {
            card = allCards().find(c => c.uid === headArg);
            eligible = this.eligibleMinionsForPlay();
        }
        // asUid (World's borrow) and asSuit (Magician's suit) are separate fields throughout; a World-pushed Magician can have both set at once.
        return {
            head, headArg, card, resume, eligible, steps, asUid: parsed.asUid, asSuit: parsed.asSuit as MinorSuitUid | undefined,
            entry: resumed?.entry ?? { cardUid: headArg, nextStepIndex: 0, minions: [...eligible] },
            owed: resumed?.owed,
        };
    }

    // The step a use, play or resume is at, read from the move string: the one the validation walk stopped at, or the move's last step while a click can still add to it.
    private parsePendingStep(parsed: IParsedMove): IPendingStep | undefined {
        // "decline" is already a complete choice, with no step to build.
        if (parsed.head === "decline") {
            return undefined;
        }
        const play = this.resolvePowerPlay(parsed);
        if (play === undefined || play.card === undefined || play.eligible.length === 0) {
            return undefined;
        }
        const record: IWalkRecord = {};
        // Everything the walk reads about the hand and discards is from a copy that has already played the card.
        this.scratchForPlay(play).validatePowerSteps(play.entry, play.steps, play.owed, play.asUid, play.asSuit, record);
        const pendingAt = (p: IWalkPoint | undefined): IPendingStep | undefined => {
            // Every step but the High Priestess's and the World's needs a minion still on the board.
            if (p === undefined || (p.minions.length === 0 && !("special" in p.step && (p.step.special === "highPriestess" || p.step.special === "worldUseAny")))) {
                return undefined;
            }
            const opts = "primitive" in p.step ? this.computeShortcutOpts(p.def, p.step.primitive, p.stepIndex, p.def.powers.length, p.step.opts) : {};
            return { ...p.game.buildPending({ move: parsed, activeCardUid: p.cardUid, minions: p.minions, priorSteps: p.priorSteps, opts, istep: p.istep ?? { action: "with" } }, p.step), game: p.game, mustTarget: p.mustTarget };
        };
        const held = pendingAt(record.held);
        const stop = pendingAt(record.stop);
        // The last step stays pending when nothing follows it, or while its piece can still be turned.
        if (held !== undefined && (stop === undefined || (record.held!.softComplete === true && this.pendingMode(held) !== undefined))) {
            return { ...held, finished: true, next: stop };
        }
        return stop;
    }

    // A primitive's suit, or the Magician's chosen one, makes a suit step; anything else is a special step.
    private buildPending(
        base: Omit<IPendingStep, "game" | "suitUid" | "special" | "minion" | "minionAmbiguous" | "minionCandidates">, power: PowerStep,
    ): Omit<IPendingStep, "game"> {
        const suitUid = "primitive" in power ? this.primitiveToSuit(power.primitive)
            : power.special === "magicianChoice" ? base.move.asSuit as MinorSuitUid | undefined
            : undefined;
        const special = suitUid === undefined && "special" in power ? power.special : undefined;
        // High Priestess/worldUseAny have no minionRef; an unchosen magicianChoice defers its minion until its suit buttons have shown (see the "2+ minions... suit buttons first" test).
        const { minion, ambiguous, candidates } = special === "highPriestess" || special === "worldUseAny" || special === "magicianChoice"
            ? { minion: base.minions[0], ambiguous: false, candidates: base.minions }
            : this.resolveStepMinion(base.istep.withPiece, base.minions, suitUid);
        return { ...base, suitUid, special, minion, minionAmbiguous: ambiguous, minionCandidates: candidates };
    }

    // The single valid cell a minor suit-power step may affect: the minion's own cell if facing "U", otherwise the one cell it's pointing at.
    public minorTargetCell(minion: IPieceRef): string {
        // `minion.piece`, when set, is a snapshot from a clone that already replayed an earlier step - preferred over a fresh board read (pre-mutation until commit).
        const piece = minion.piece;
        if (piece.orientation === "U") {
            return minion.cell;
        }
        const [dx, dy] = this.board.delta(piece.orientation as Exclude<Orientation, "U">);
        const [x, y] = xy(minion.cell);
        return GnosticaBoard.coords2algebraic(x + dx, y + dy);
    }

    // Whether `step` is a piece-target special (tradeHands/hierophantReplace, the only two requiring an ENEMY on the self-or-facing cell) with NO legal candidate right now.
    private specialStepHasNoLegalTarget(ctx: GnosticaGame, step: PowerStep, minions: readonly IPieceRef[]): boolean {
        if (!("special" in step) || (step.special !== "tradeHands" && step.special !== "hierophantReplace")) {
            return false;
        }
        // Checked against EVERY minion in `minions` (chainMinion may leave 2+ live candidates); `ctx` matters because validatePowerSteps applies to a CLONE, not `this`.
        return minions.every(m => {
            const faceCell = ctx.minorTargetCell(m);
            const t = ctx.board.get(faceCell);
            return t === undefined || !t.pieces.some(p => p.owner !== ctx.currplayer);
        });
    }

    // One ring beyond the CARD-bearing cells' bounding box (not this.board's raw bounds, which also include pushed/teleported-onto wasteland cells).
    public renderWindow(board: GnosticaBoard = this.board): { minX: number; maxX: number; minY: number; maxY: number } {
        const cards = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
        // A cell with pieces but no card lies beyond the cards' margin only as a Chariot's waypoint in the void, which the window reaches exactly.
        const pieces = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
        for (const [x, y, t] of board.entries()) {
            const bounds = t.card !== undefined ? cards : t.pieces.length > 0 ? pieces : undefined;
            if (bounds !== undefined) {
                bounds.minX = Math.min(bounds.minX, x);
                bounds.maxX = Math.max(bounds.maxX, x);
                bounds.minY = Math.min(bounds.minY, y);
                bounds.maxY = Math.max(bounds.maxY, y);
            }
        }
        if (!Number.isFinite(cards.minX)) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }
        return {
            minX: Math.min(cards.minX - 1, pieces.minX), maxX: Math.max(cards.maxX + 1, pieces.maxX),
            minY: Math.min(cards.minY - 1, pieces.minY), maxY: Math.max(cards.maxY + 1, pieces.maxY),
        };
    }

    // Inverse of resolvePieceRef: the shortest ref that resolves back to this exact piece in the pool. Tries pips, then pips+orientation, then pips+player, then all three.
    // With a pool, the owner's other pieces in the cell count too: a later step may resolve the ref against all of the owner's pieces, not only the pool.
    public pieceRefStr(minion: IPieceRef, pool?: IPieceRef[]): string {
        const { cell } = minion;
        const piece = minion.piece;
        let candidateRefs: IPieceRef[];
        if (pool === undefined) {
            candidateRefs = (this.board.get(cell)?.pieces ?? []).map((piece): IPieceRef => ({ cell, piece }));
        } else {
            candidateRefs = pool.filter(p => p.cell === cell);
            (this.board.get(cell)?.pieces ?? []).forEach(p => {
                if (p.owner === piece.owner && !candidateRefs.some(r => GnosticaGame.samePiece(r, { cell, piece: p }))) {
                    candidateRefs.push({ cell, piece: p });
                }
            });
        }
        const byPips = candidateRefs
            .map(r => r.piece)
            .filter(p => p.size === piece.size);
        if (byPips.length <= 1) {
            return `${cell}.${piece.size}`;
        }
        if (byPips.filter(p => p.orientation === piece.orientation).length <= 1) {
            return `${cell}.${piece.size}.${piece.orientation}`;
        }
        if (byPips.filter(p => p.owner === piece.owner).length <= 1) {
            return `${cell}.${piece.size}.${piece.owner}`;
        }
        return `${cell}.${piece.size}.${piece.orientation}.${piece.owner}`;
    }

    private getPipsFromRef(ref: string): string {
        const idx = ref.indexOf(".");
        return idx === -1 ? ref : ref.split(".")[1];
    }

    // The one place an "orient" result is built - "orient", orientMinion, and orientAny all funnel through here. Call after the facing is set.
    private pushOrientResult(piece: IPieceRef, pieceRef: string, facing: Orientation): void {
        this.results.push({
            type: "orient",
            where: piece.cell,
            what: this.getPipsFromRef(pieceRef),
            facing,
            who: piece.piece.owner,
        });
    }

    // The distances a Rod's minion may push the named piece, up to its size.
    private rodPieceDistances(pending: IPendingStep, targetRef: string): number[] {
        const target = this.resolvePieceRef(targetRef);
        if (target.kind !== "ok") {
            return [];
        }
        const piece = pending.minion.piece;
        const legal: number[] = [];
        for (let dist = 1; dist <= piece.size; dist++) {
            if (this.checkMovePiece(pending.minion, target.ref, dist, pending.opts) === undefined) {
                legal.push(dist);
            }
        }
        return legal;
    }

    // The legal distances for a Rod's territory push.
    private rodPushDistances(minion: IPieceRef): number[] {
        const faceCell = this.minorTargetCell(minion);
        const legal: number[] = [];
        for (let dist = 1; dist <= minion.piece.size; dist++) {
            if (this.checkMoveTerritory(minion, faceCell, dist) === undefined) {
                legal.push(dist);
            }
        }
        return legal;
    }

    // Best-effort feasibility check for which modes are worth offering as buttons - not a full legality check; an unusable mode's button is crossed out and inert.
    public unavailableModes(pending: { suitUid?: MinorSuitUid; minion: IPieceRef; opts: PowerOpts }): Set<MinorMode> {
        // Only ever called for a suit-shaped pending - suitUid is guaranteed set here.
        const suitUid = pending.suitUid!;
        const minion = pending.minion.piece;
        const faceCell = this.minorTargetCell(pending.minion);
        const targetT = this.board.get(faceCell);
        // No power touches a territory, or founds one, where an enemy stands.
        const contested = this.hasEnemyPieces(faceCell, this.currplayer);
        const hand = this.hands[this.currplayer - 1];
        const pile = pending.opts.replacementSource === "discard" ? [...hand, ...this.discardPile] : hand;
        const current = targetT?.pointValue() ?? 0;
        const handHasCardOfValue = (cards: string[], value: number): boolean => cards.some(uid => {
            const c = allCards().find(cc => cc.uid === uid);
            return c !== undefined && cardPointValue(c) === value;
        });
        const isUnavailable = (mode: MinorMode): boolean => {
            switch (`${suitUid}.${mode}`) {
                case "C.own":
                    return "key" in this.validateCups(pending.minion, "own", { action: "create", atCell: faceCell }, pending.opts);
                case "C.enemy":
                    return !contested;
                case "C.new":
                    return contested || this.board.classify(faceCell) !== "wasteland"
                        || !(pending.opts.allowRandomDraw === true || handHasCardOfValue(hand, 1) || (pending.opts.allowRoyalty === true && handHasCardOfValue(hand, 2)));
                case "R.piece":
                    return this.rodNeedsFacing("R", minion);
                case "R.tile":
                    return this.rodNeedsFacing("R", minion) || this.rodPushDistances(pending.minion).length === 0;
                case "D.tile": {
                    const maxDelta = pending.opts.skipLadder === true ? 2 : 1;
                    return contested || current === 0 || ![...Array(maxDelta)].some((_, i) => handHasCardOfValue(pile, current + i + 1));
                }
                case "S.tile": {
                    const maxPips = minion.size * (pending.opts.bothSwords === true ? 2 : 1);
                    return contested || current === 0 || ![...Array(maxPips)].some((_, i) => current - (i + 1) >= 0 && (current - (i + 1) === 0 || handHasCardOfValue(pile, current - (i + 1))));
                }
                default:
                    return false;
            }
        };
        const modes: MinorMode[] = suitUid === "C" ? ["own", "enemy", "new"] : ["piece", "tile"];
        return new Set(modes.filter(isUnavailable));
    }


    // The move the pending step came from, with its power steps replaced by `steps`; a High Priestess resume carries its round as the head itself.
    private describePendingMove(pending: IPendingStep, steps: IStep[]): string {
        const { move } = pending;
        if (move.head === "discard") {
            return this.pickleMove({ ...move, steps: [{ ...(steps[steps.length - 1] ?? { action: "discard" }), action: "discard" }] });
        }
        return this.pickleMove({ ...move, steps: [move.steps[0], ...steps] });
    }

    // Assembles a full move string from a pending step's own already-typed prior power-step IStep's plus the current one
    private assembleStepMove(pending: IPendingStep, currentStep: IStep): string {
        return this.describePendingMove(pending, [...pending.priorSteps, currentStep]);
    }

    // The verb a pending step is spelled with.
    private stepAction(pending: IPendingStep): string {
        if (pending.special !== undefined) {
            return pending.special === "magicianChoice" ? "create" : SPECIAL_STEP_ACTIONS[pending.special] ?? pending.special;
        }
        return SUIT_VERBS[pending.suitUid!];
    }

    // The pending step's own move string with `fields` added: its verb and its acting minion come from the pending step.
    private stepMove(pending: IPendingStep, fields: Partial<IStep>): string {
        return this.assembleStepMove(pending, { action: this.stepAction(pending), withPiece: this.pieceRefStr(pending.minion, pending.minions), ...fields });
    }

    // The minion is chosen but nothing else about this step is yet - every IStep needs SOME action, so this seeds just a bare "with <ref>" anchor, mirroring parseMove's own tolerance.
    private buildAnchorMove(pending: IPendingStep, ref: string): string {
        if (pending.special === undefined) {
            return this.assembleStepMove(pending, { action: "with", withPiece: ref });
        }
        return this.assembleStepMove(pending, {
            action: this.stepAction(pending),
            withPiece: ref,
            // orientMinion's acting minion is also its target, so pickle omits the "with" prefix (the bare "orient <ref>" grammar).
            ...(pending.special === "orientMinion" ? { targetPiece: ref } : {}),
            ...(pending.special === "judgementDraw" ? { cardList: [] } : {}),
        });
    }

    // Builds the move string for a step whose target was just picked from the unified candidate list; which suit-mode this becomes is inferred entirely from `targetRef`'s shape.
    private buildTargetedStepMove(pending: IPendingStep, targetRef: string): string {
        // Only ever called for a suit-shaped pending - suitUid is guaranteed set in every case.
        const suitUid = pending.suitUid!;
        const targetCell = this.minorTargetCell(pending.minion);
        if (suitUid === "C") {
            let step: Partial<IStep>;
            if (targetRef === "own") {
                // Trailing "?" - the new piece's default facing isn't yet a deliberate choice (mirrors "place"'s identical convention for the first piece).
                step = { atCell: targetCell, direction: "U?" };
            } else if (targetRef === "new") {
                step = { atCell: targetCell };
            } else {
                step = { atCell: targetCell, targetPiece: targetRef };
            }
            return this.stepMove(pending, step);
        }
        const minionPiece = pending.minion.piece;
        // A size-1 minion has only one legal dist/pips value, supplied here; a size>1 minion is left unset so the step reads as still-incomplete, not a guessed default.
        const isPieceTarget = targetRef.includes(".");
        let onlyCount = minionPiece.size === 1 ? 1 : undefined;
        // A Rod has only one distance when the others would be illegal.
        if (onlyCount === undefined && suitUid === "R") {
            const legal = isPieceTarget ? this.rodPieceDistances(pending, targetRef) : this.rodPushDistances(pending.minion);
            onlyCount = legal.length === 1 ? legal[0] : undefined;
        }
        let step: Partial<IStep>;
        if (suitUid === "D") {
            step = isPieceTarget ? { targetPiece: targetRef } : { targetCell };
        } else if (isPieceTarget || suitUid === "R") {
            step = isPieceTarget ? { targetPiece: targetRef } : { targetCell };
            if (onlyCount !== undefined) {
                step.amount = onlyCount;
            }
        } else {
            // A territory's shrink is set by the replacement card (or the Destroy button), not chosen up front.
            step = { targetCell };
        }
        return this.stepMove(pending, step);
    }

    // Hermit's version of buildTargetedStepMove.
    private buildTargetedHermitMove(pending: IPendingStep, targetRef: string): string {
        if (targetRef.includes(".")) {
            return this.stepMove(pending, { targetPiece: targetRef });
        }
        const cardUid = this.board.get(this.minorTargetCell(pending.minion))?.cardUid;
        return this.stepMove(pending, cardUid === undefined ? {} : { card: cardUid });
    }

    // Everything a pending step can take next: its minion while that is still undecided, then the step's own arguments.
    private addChoiceButtons(choices: IStepChoices, prefix: string, options: ChoiceOption[], moveFor: (value: string) => string | undefined): void {
        choices.buttons.push(...this.buildChoiceButtons(prefix, options));
        for (const option of options) {
            const move = option.disabled ? undefined : moveFor(option.value);
            if (move !== undefined) {
                choices.moves.set(`_btn_${prefix}_${option.value}`, move);
            }
        }
    }

    // A click on the cell itself faces the piece up; a click on a neighbour faces it that way.
    // `mustTurn` is the piece, where keeping its facing isn't a legal choice.
    private addFacingMoves(choices: IStepChoices, center: string, moveFor: (dir: Orientation) => string | IClickResult, mustTurn?: Piece): void {
        for (const dir of ["U", ...cardinalOrientations] as Orientation[]) {
            const key = `cell:${dir === "U" ? center : this.cellBeyond(center, dir, 1)}`;
            choices.moves.set(key, moveFor(dir));
            if (dir === mustTurn?.orientation) {
                choices.noTurn = key;
            }
        }
    }

    private addHandCardMoves(choices: IStepChoices, moveFor: (uid: string) => string | IClickResult | undefined): void {
        for (const uid of this.hands[this.currplayer - 1] ?? []) {
            const move = moveFor(uid);
            if (move !== undefined) {
                choices.moves.set(`card:${uid}`, move);
            }
        }
    }

    // What a top-level action takes next, before any power step: the buttons it offers, and what each click makes of the move.
    private actionChoices(parsed: IParsedMove): IStepChoices {
        const choices: IStepChoices = { buttons: [], moves: new Map() };
        const last = parsed.announceLast ? " last" : "";
        const step0 = parsed.steps[0];
        const cells = [...this.board.entries()].map(([x, y]) => GnosticaBoard.coords2algebraic(x, y));
        switch (parsed.head) {
            case undefined:
                choices.prompt = "apgames:validation.gnostica.CHOOSE_ACTION";
                // Before a player has any piece, placing one is the only start, so it needs no button.
                if (!this.hasPiecesOnBoard(this.currplayer)) {
                    choices.anyCell = cell => `place ${cell} U?${last}`;
                }
                break;
            case "place": {
                choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                const prev = step0?.targetCell;
                if (prev === undefined) {
                    choices.anyCell = cell => `place ${cell} U?${last}`;
                } else if (step0?.direction?.endsWith("?") !== false) {
                    this.addFacingMoves(choices, prev, dir => `place ${prev} ${dir}${last}`);
                }
                break;
            }
            case "orient": {
                const prevRef = step0?.targetPiece;
                for (const cell of prevRef === undefined ? cells : []) {
                    const pool = this.piecesOwnedAt(cell);
                    if (pool.length > 0) {
                        const { minion, ambiguous } = this.resolveStepMinion(undefined, pool);
                        choices.moves.set(`cell:${cell}`, `orient ${ambiguous ? cell : this.pieceRefStr(minion)}${last}`);
                    }
                }
                // Once a piece is picked, what's left is its facing; once that's chosen, nothing is.
                choices.prompt = !prevRef?.includes(".") ? "apgames:validation.gnostica.CLICK_CELL" : step0?.direction === undefined ? "apgames:validation.gnostica.CLICK_FACING" : undefined;
                if (prevRef?.includes(".") && step0?.direction === undefined) {
                    const picked = this.resolvePieceRef(prevRef);
                    this.addFacingMoves(choices, prevRef.split(".")[0], dir => `orient ${prevRef} ${dir}${last}`, picked.kind === "ok" ? picked.ref.piece : undefined);
                } else if (prevRef !== undefined && step0?.direction === undefined) {
                    // A bare cell holds several of the player's pieces, one still to be picked; two identical pieces share a ref, so get one button.
                    const { ambiguous, candidates } = this.resolveStepMinion(undefined, this.piecesOwnedAt(prevRef));
                    if (ambiguous) {
                        // The ref has to tell the piece from every other in the cell, an enemy's included.
                        const options = [...new Map(candidates.map(m => [this.pieceRefStr(m), m])).entries()].map(([ref, m]) => {
                            const piece = this.getPiece(m);
                            return { value: ref, label: this.neutralAreaLabel("apgames:buttons.gnostica.pips", { size: piece.size }), glyph: GnosticaGame.pieceButtonGlyph(piece) };
                        });
                        this.addChoiceButtons(choices, "orientpick", options, ref => `orient ${ref}${last}`);
                    }
                }
                break;
            }
            case "discard": {
                const cardList = step0?.cardList ?? [];
                // The count is optional, but still asked for until chosen; until then, hand cards join the discards.
                if (step0?.amount === undefined) {
                    this.addHandCardMoves(choices, uid => cardList.includes(uid) ? undefined : ["discard", ...cardList, uid].join(" ") + last);
                    const maxDraw = Math.max(0, 6 - ((this.hands[this.currplayer - 1] ?? []).length - cardList.length));
                    this.addChoiceButtons(choices, "drawcount", this.drawCountOptions(maxDraw),
                        n => ["discard", ...cardList, "draw", n].join(" ") + (parsed.viaUid !== undefined ? ` via ${parsed.viaUid}` : "") + last);
                }
                break;
            }
            case "use":
                if (step0?.card === undefined) {
                    choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                }
                if (step0?.card === undefined && this.continued.length === 0) {
                    for (const cell of cells) {
                        const card = this.board.get(cell)?.card;
                        if (card !== undefined) {
                            choices.moves.set(`cell:${cell}`, this.eligibleMinionsForActivate(cell).length > 0 ? `use ${card.uid}${last}`
                                : { move: this.pickleMove(parsed), valid: false, message: i18next.t("apgames:validation.gnostica.NO_MINIONS_THERE", { cell }) });
                        }
                    }
                }
                break;
            case "play":
                if (step0?.card === undefined) {
                    choices.prompt = "apgames:validation.gnostica.CLICK_HAND";
                    this.addHandCardMoves(choices, uid => `play ${uid}${last}`);
                }
                break;
        }
        return choices;
    }

    private stepChoices(pending: IPendingStep): IStepChoices {
        const choices: IStepChoices = { buttons: [], moves: new Map() };
        const { istep } = pending;
        if (pending.minionAmbiguous) {
            // A click on a cell picks the minion there, or narrows the choice to that cell's pieces.
            for (const cell of istep.withPiece === undefined ? new Set(pending.minions.map(m => m.cell)) : []) {
                const atCell = this.actingCandidates(pending.minions.filter(m => m.cell === cell), pending.suitUid);
                choices.moves.set(`cell:${cell}`, this.buildAnchorMove(pending, atCell.length === 1 ? this.pieceRefStr(atCell[0], pending.minions) : cell));
            }
            choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
            if (new Set(pending.minionCandidates.map(m => m.cell)).size === 1) {
                choices.prompt = "apgames:validation.gnostica.CLICK_BUTTON";
                // Two genuinely identical pieces share the same shortest ref, so a second button would only repeat the first.
                const options = [...new Map(pending.minionCandidates.map(m => [this.pieceRefStr(m, pending.minions), m])).entries()].map(([ref, m]) => {
                    const piece = this.getPiece(m);
                    return { value: ref, label: this.neutralAreaLabel("apgames:buttons.gnostica.pips", { size: piece.size }), glyph: GnosticaGame.pieceButtonGlyph(piece), disabled: this.rodNeedsFacing(pending.suitUid, piece) };
                });
                this.addChoiceButtons(choices, "minion", options, ref => this.buildAnchorMove(pending, ref));
            }
            return choices;
        }
        const minionPiece = pending.minion.piece;
        const faceCell = this.minorTargetCell(pending.minion);
        if (pending.suitUid === undefined) {
            switch (pending.special) {
                case "orientMinion":
                    choices.prompt = "apgames:validation.gnostica.CLICK_FACING";
                    if (istep.direction !== undefined) {
                        break;
                    }
                    this.addFacingMoves(choices, pending.minion.cell, dir => this.stepMove(pending, { targetPiece: this.pieceRefStr(pending.minion, pending.minions), direction: dir }), minionPiece);
                    break;
                case "tradeHands":
                case "orientAny":
                case "hierophantReplace":
                    if (istep.targetPiece === undefined) {
                        const candidates = this.specialTargetCandidates(pending);
                        this.addChoiceButtons(choices, "target", candidates, ref => this.buildSpecialTargetMove(pending, ref));
                        // A trade or a replacement with no enemy in reach has nothing to offer, and says why.
                        if (candidates.length === 0) {
                            choices.prompt = pending.special === "tradeHands" ? "apgames:validation.gnostica.TRADEHANDS_MUST_TARGET_ENEMY" : "apgames:validation.gnostica.HIEROPHANT_MUST_TARGET_ENEMY";
                        }
                    } else if (pending.special !== "tradeHands" && istep.direction?.endsWith("?") !== false) {
                        // The clicked facing is final, so Hierophant's seeded one is dropped.
                        const target = this.resolvePieceRef(istep.targetPiece);
                        choices.prompt = "apgames:validation.gnostica.CLICK_FACING";
                        if (target.kind === "ok") {
                            this.addFacingMoves(choices, target.ref.cell, dir => this.stepMove(pending, { targetPiece: istep.targetPiece!, direction: dir }), pending.special === "orientAny" ? target.ref.piece : undefined);
                        }
                    }
                    break;
                case "hermitTeleport": {
                    const mode = istep.mode;
                    if (mode === undefined) {
                        this.addChoiceButtons(choices, "target", this.hermitTargetCandidates(pending), ref => this.buildTargetedHermitMove(pending, ref));
                    } else if (mode === "tile") {
                        choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                        const cardUid = this.board.get(faceCell)?.cardUid;
                        if (cardUid !== undefined && istep.targetCell === undefined) {
                            choices.anyCell = cell => this.stepMove(pending, { card: cardUid, targetCell: cell });
                        }
                    } else {
                        // Once the piece is chosen, any cell is its destination.
                        choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                        if (istep.targetCell === undefined) {
                            choices.anyCell = cell => this.stepMove(pending, { targetPiece: istep.targetPiece!, targetCell: cell });
                        }
                    }
                    break;
                }
                case "worldUseAny":
                    choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                    for (const [x, y, t] of this.board.entries()) {
                        if (t.card !== undefined) {
                            const refused = (key: string): IClickResult => ({ move: this.moveString(pending.move), valid: false, message: i18next.t(key) });
                            choices.moves.set(`cell:${GnosticaBoard.coords2algebraic(x, y)}`, t.card.uid === "21" ? refused("apgames:validation.gnostica.WORLD_SELF_REFERENCE")
                                : !t.card.major ? refused("apgames:validation.gnostica.CLICK_CELL")
                                    : this.describePendingMove({ ...pending, move: { ...pending.move, asUid: t.card.uid } }, pending.priorSteps));
                        }
                    }
                    break;
                case "highPriestess": {
                    // Hand cards join the round's discards until the draw count, the player's own choice, is chosen.
                    const cardList = istep.cardList ?? [];
                    choices.prompt = "apgames:validation.gnostica.DISCARD_AND_DRAW";
                    if (istep.amount === undefined) {
                        this.addHandCardMoves(choices, uid => cardList.includes(uid) ? undefined : this.assembleStepMove(pending, { action: "discard", cardList: [...cardList, uid] }));
                        const maxDraw = Math.max(0, 6 - ((this.hands[this.currplayer - 1] ?? []).length - cardList.length));
                        this.addChoiceButtons(choices, "hpdraw", this.drawCountOptions(maxDraw), n => this.assembleStepMove(pending, { action: "discard", cardList, amount: parseInt(n, 10) }));
                    }
                    break;
                }
                case "magicianChoice":
                    // The suit lands in the head as "as <suit>"; every click after that uses the suit's own choices.
                    this.addChoiceButtons(choices, "magician", ALL_SUITS.map(suit => ({ value: suit.uid, label: this.neutralAreaLabel(suit.label), glyph: GnosticaGame.suitButtonGlyph(suit.uid) })),
                        suit => this.pickleMove({ ...pending.move, asSuit: suit }));
                    break;
                case "judgementDraw":
                    choices.prompt = "apgames:validation.gnostica.CLICK_DISCARDS";
                    break;
            }
            return choices;
        }
        const suitUid = pending.suitUid;
        const mode = this.pendingMode(pending);
        if (mode === undefined) {
            this.addChoiceButtons(choices, "target", this.targetCandidates(pending), value => this.buildTargetedStepMove(pending, value));
            return choices;
        }
        if (mode !== "piece") {
            if (suitUid === "C" && mode === "own") {
                // The new piece's facing is an optional correction to the seeded one.
                choices.prompt = "apgames:validation.gnostica.CLICK_FACING";
                if (istep.direction?.endsWith("?") !== false) {
                    this.addFacingMoves(choices, faceCell, dir => this.stepMove(pending, { atCell: faceCell, direction: dir }));
                }
            } else if (suitUid === "R") {
                // Rods' "tile" mode: the cell is fixed, and a click along the minion's facing sets the distance.
                choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
                for (let n = 1; n <= (istep.amount === undefined ? minionPiece.size : 0); n++) {
                    choices.moves.set(`cell:${this.cellBeyond(faceCell, minionPiece.orientation, n)}`, this.stepMove(pending, { targetCell: istep.targetCell!, amount: n }));
                }
            } else if (mode !== "enemy") {
                // Cups "new" and the Discs and Swords tiles wait on a card; the territory itself is already chosen.
                choices.prompt = suitUid === "S" ? "apgames:validation.gnostica.CLICK_HAND_OR_DESTROY" : "apgames:validation.gnostica.CLICK_HAND";
                const drawn = istep.drawn === true;
                const destroyed = suitUid === "S" && istep.card === undefined && istep.amount !== undefined;
                if (istep.card !== undefined || drawn || destroyed) {
                    // The card is chosen (drawn, or Destroy instead): only that choice is left to show.
                    if (drawn || destroyed) {
                        choices.buttons.push({ label: this.neutralAreaLabel(drawn ? "apgames:buttons.gnostica.draw_card" : "apgames:buttons.gnostica.destroy_territory"), value: drawn ? "drawn" : "destroy", fill: GREYED_BUTTON_FILL });
                    }
                    return choices;
                }
                choices.moves.set(`cell:${faceCell}`, suitUid === "C" ? this.stepMove(pending, { atCell: istep.atCell! }) : this.stepMove(pending, { targetCell: istep.targetCell! }));
                this.addHandCardMoves(choices, uid => this.supplyStepCardUid(pending, uid));
                // Wheel of Fortune's new territory can come from the deck.
                if (suitUid === "C" && pending.opts.allowRandomDraw === true) {
                    choices.prompt = "apgames:validation.gnostica.CLICK_HAND_OR_DRAW";
                    choices.buttons.push({ label: this.neutralAreaLabel("apgames:buttons.gnostica.draw_card"), value: "drawn" });
                    choices.moves.set("_btn_drawn", this.assembleStepMove(pending, { ...istep, withPiece: this.pieceRefStr(pending.minion, pending.minions), drawn: true }));
                }
                const current = this.board.get(faceCell)?.pointValue() ?? 0;
                if (suitUid === "S" && current > 0 && current <= minionPiece.size * (pending.opts.bothSwords === true ? 2 : 1)) {
                    choices.buttons.push({ label: this.neutralAreaLabel("apgames:buttons.gnostica.destroy_territory"), value: "destroy" });
                    const minionRef = this.pieceRefStr(pending.minion, pending.minions);
                    choices.moves.set("_btn_destroy", this.assembleStepMove(pending, { ...istep, withPiece: minionRef, amount: this.board.get(istep.targetCell!)?.pointValue() ?? 0 }));
                }
            }
            return choices;
        }
        // Swords' attack is pure damage, with no destination cell to click, so its amount is a button.
        if (suitUid === "S" && istep.amount === undefined) {
            this.addChoiceButtons(choices, "pips", this.swordsPipsOptions(pending), value => this.stepMove(pending, { targetPiece: istep.targetPiece!, amount: parseInt(value, 10) }));
        }
        const targetResolution = this.resolvePieceRef(istep.targetPiece);
        if (targetResolution.kind !== "ok") {
            return choices;
        }
        const target = targetResolution.ref;
        // A Rod's distance is a real destination cell along the acting minion's facing; once chosen, Undo is how to change it.
        if (suitUid === "R" && istep.amount === undefined) {
            choices.prompt = "apgames:validation.gnostica.CLICK_CELL";
            for (let n = 1; n <= minionPiece.size; n++) {
                choices.moves.set(`cell:${this.cellBeyond(target.cell, minionPiece.orientation, n)}`, this.stepMove(pending, { targetPiece: istep.targetPiece!, amount: n }));
            }
        }
        // Once the action is otherwise complete, the player's own target may also be turned, from its position after the action.
        const targetPiece = this.getPiece(target);
        if ((istep.complete ?? -1) >= 0 && targetPiece.owner === this.currplayer && istep.direction === undefined) {
            const effCell = suitUid === "R" ? this.cellBeyond(target.cell, minionPiece.orientation, istep.amount!) : target.cell;
            // Every argument but the trailing facing, which is only ever an optional addition.
            const core: Partial<IStep> = suitUid === "D" ? { targetPiece: istep.targetPiece } : { targetPiece: istep.targetPiece, amount: istep.amount! };
            // A click on the facing it already has completes the step, rather than being a no-op.
            this.addFacingMoves(choices, effCell, dir => dir === targetPiece.orientation
                ? { move: this.stepMove(pending, core), valid: true, complete: 1, message: i18next.t("apgames:validation._general.VALID_MOVE") }
                : this.stepMove(pending, { ...core, direction: dir }));
        }
        return choices;
    }

    // Supplies a hand-card uid for whichever minor-arcana mode is waiting on one without pre-validating point value.
    private supplyStepCardUid(pending: IPendingStep, uid: string): string | IClickResult | undefined {
        const mode = this.pendingMode(pending);
        if (mode === undefined) {
            return undefined;
        }
        const key = `${pending.suitUid}.${mode}`;
        const minionRef = this.pieceRefStr(pending.minion, pending.minions);
        const { istep } = pending;
        const waitingForCard = istep.card === undefined && istep.drawn !== true && (key !== "S.tile" || istep.amount === undefined) && (
            (key === "C.new" && istep.atCell !== undefined)
            || (key === "D.tile" && istep.targetCell !== undefined)
            || (key === "S.tile" && istep.targetCell !== undefined)
        );
        if (!waitingForCard) {
            return undefined;
        }
        if (key === "S.tile") {
            const faceCell = istep.targetCell!;
            const current = this.board.get(faceCell)?.pointValue() ?? 0;
            const newValue = this.cardValueByUid(uid);
            const amount = current - newValue;
            // A negative amount can't be written in a move.
            if (amount < 0) {
                return { move: this.moveString(pending.move), valid: false, message: i18next.t("apgames:validation.gnostica.BAD_SHRINK_VALUE", { current, newValue, pips: pending.minion.piece.size }) };
            }
            return this.assembleStepMove(pending, { ...istep, withPiece: minionRef, card: uid, amount });
        }
        // Everything typed so far stays; the uid is the only thing this click adds.
        return this.assembleStepMove(pending, { ...istep, withPiece: minionRef, card: uid });
    }

    // The step's move once its target button is clicked.
    private buildSpecialTargetMove(pending: IPendingStep, targetRef: string): string | undefined {
        if (pending.special === "hierophantReplace") {
            const targetResolution = this.resolvePieceRef(targetRef);
            if (targetResolution.kind !== "ok") {
                return undefined;
            }
            const capturedFacing = targetResolution.ref.piece.orientation;
            // Trailing "?" - seeded from the captured piece's own prior facing, not yet a deliberate choice (mirrors Cups "own"'s identical convention).
            return this.stepMove(pending, { targetPiece: targetRef, direction: `${capturedFacing}?` });
        }
        // tradeHands and orientAny: the target is chosen; orientAny's new facing is a separate decision only the player's own click may make - never auto-assigned.
        return this.stepMove(pending, { targetPiece: targetRef });
    }

    // The board as the client currently shows it: the move applied on a scratch clone whenever it's valid, finished or not, otherwise this.board unchanged.
    private previewBoard(parsed: IParsedMove): GnosticaBoard {
        const move = this.moveString(parsed);
        if (!this.validateMove(move).valid) {
            return this.board;
        }
        const scratch = this.scratchClone();
        scratch.move(move, { partial: true });
        return scratch.board;
    }

    // Click support for the top-level turn choice.  "Declare" is handled up front.
    public handleClick(move: string, row: number, col: number, piece?: string): IClickResult {
        const parsed = this.parseMove(move);
        let outcome = piece === "_btn_declare"
            ? this.moveString({ ...parsed, announceLast: !parsed.announceLast })
            : this.routeClick(parsed, row, col, piece);
        if (typeof outcome === "string") {
            const built = this.validateMove(outcome);
            // The front end only re-renders a partial move when `canrender` or `complete >= 0` is set, so every valid result sets it.
            if (built.valid || this.phase !== "main") {
                return { ...built, move: outcome, ...(built.valid ? { canrender: true } : {}) };
            }
            // A click that would make the move illegal is refused, with the reason.
            outcome = { move, valid: false, message: built.message };
        }
        // A refused click leaves the move as it was, still previewable, and says why, then what the move is waiting on.
        if (!outcome.valid && this.phase === "main") {
            const current = this.validateMove(outcome.move);
            const next = current.valid && current.message !== outcome.message ? ` ${current.message}` : "";
            outcome = { ...outcome, valid: true, complete: current.valid ? current.complete : -1, message: `${outcome.message}${next}` };
        }
        return outcome.valid ? { ...outcome, canrender: true } : outcome;
    }

    // Routes a click on the move so far (as parsed) to the handler for what was clicked.
    private routeClick(parsed: IParsedMove, row: number, col: number, piece?: string): string | IClickResult {
        // The "bidding" variant's opening procedure is structurally unlike every other click, so it's handled entirely by its own function.
        if (this.phase !== "main") {
            return this.handleBiddingClick(parsed, piece);
        }
        // A pending obligation's own real click targets show up directly, so the move may still be leftover from before it existed - seed it uniformly here.
        const typed = parsed;
        if (parsed.head === undefined) {
            parsed = this.resumeMove(parsed) ?? parsed;
        }
        // A click outside the board grid (both coordinates negative) names what was clicked in `piece`; a buffer segment only has one coordinate out of range, and goes to clickBoard.
        if (row < 0 && col < 0 && piece !== undefined) {
            // Undo works on any move, valid or not, so it isn't looked up on the bar: it takes back the latest decision, and as many more as it takes to leave a legal move.
            if (piece === "_btn_undo") {
                let back = this.retractedMove(parsed);
                while ((back.head !== undefined || back.announceLast) && !this.validateMove(this.pickleMove(back)).valid) {
                    back = this.retractedMove(back);
                }
                return this.pickleMove(back);
            }
            if (piece.startsWith("_btn_")) {
                const bar = this.barChoices(typed, this.parsePendingStep(this.resumeMove(typed) ?? typed), this.actionChoices(typed));
                return bar.moves.get(piece) ?? this.noop(parsed);
            }
            // Discard-pile clicks drive judgementDraw only; a minor-arcana bucket has no individual identity, so clicking one draws a uniformly-random not-yet-selected uid from it.
            if (/^[A-Z]_(spot|royal)_/.test(piece)) {
                return this.clickDiscardPile(parsed, piece);
            }
            if (piece.startsWith("deck_")) {
                return this.noop(parsed);
            }
            // The discard pile names only its majors one by one, so any other card key is a hand card; board cards are never clicked through the legend.
            const cardUid = GnosticaGame.cardKeyUid(piece);
            if (cardUid !== undefined) {
                return /^\d{2}$/.test(cardUid) && this.discardPile.includes(cardUid) ? this.clickDiscardPile(parsed, cardUid) : this.clickHandCard(parsed, cardUid);
            }
        }
        return this.clickBoard(parsed, row, col, piece);
    }

    private clickHandCard(parsed: IParsedMove, uid: string): string | IClickResult {
        const { head } = parsed;
        // A card already being played isn't in the hand it would replace from.
        const pendingForCard = this.parsePendingStep(parsed);
        // Judgement takes only discards, and the ones already taken show in the hand.
        if (pendingForCard?.special === "judgementDraw") {
            return this.noop(parsed);
        }
        const hand = (pendingForCard?.game ?? this).hands[this.currplayer - 1] ?? [];
        if (!hand.includes(uid)) {
            return this.ignoredClick(parsed, i18next.t("apgames:validation.gnostica.NOT_IN_HAND", { uid }));
        }
        const result = pendingForCard?.game.stepChoices(pendingForCard).moves.get(`card:${uid}`);
        if (result !== undefined) {
            return result;
        }
        const chosen = this.actionChoices(parsed).moves.get(`card:${uid}`);
        if (chosen !== undefined) {
            return chosen;
        }
        // No action selected yet - require a button click first rather than guessing what the player meant; once one is, a hand card means nothing and the move's own prompt stands.
        return this.ignoredClick(parsed, head === undefined ? i18next.t("apgames:validation.gnostica.CHOOSE_ACTION") : undefined);
    }

    // The "this click means nothing right now" result: the current move's own status, unchanged, so the player sees no new message or move.
    private noop(parsed: IParsedMove): IClickResult {
        const move = this.moveString(parsed);
        return { ...this.validateMove(move), move };
    }

    // A click that means nothing right now: the move stays as it was, and stays previewable even where the move so far isn't valid on its own (a bare "orient").
    private ignoredClick(parsed: IParsedMove, message?: string): IClickResult {
        const result = { ...this.noop(parsed) };
        if (!result.valid) {
            result.valid = true;
            result.complete = -1;
        }
        if (message !== undefined) {
            result.message = message;
        }
        return result;
    }

    private clickDiscardPile(parsed: IParsedMove, key: string): string | IClickResult {
        const pendingForDiscard = this.parsePendingStep(parsed);
        if (pendingForDiscard?.special !== "judgementDraw") {
            // Tower/Star: a discard may be the replacement card, in place of one from the hand.
            if (pendingForDiscard?.opts.replacementSource !== "discard") {
                return this.noop(parsed);
            }
            const uid = /^\d{2}$/.test(key) ? this.discardPile.find(u => u === key) : this.pickFromDiscardBucket(key, []);
            return uid === undefined ? this.noop(parsed) : pendingForDiscard.game.supplyStepCardUid(pendingForDiscard, uid) ?? this.noop(parsed);
        }
        const game = pendingForDiscard.game;
        // Leading "draw" may or may not be there yet depending on whether this is the first click - stripped before working the list, reattached when rebuilding.
        const selected = pendingForDiscard.istep.cardList ?? [];
        const minionPiece = game.getPiece(pendingForDiscard.minion);
        const maxDraw = judgementDrawRoom(minionPiece.size, game.hands[this.currplayer - 1]?.length ?? 0);
        const rebuildDiscard = (updated: string[]): string =>
            game.stepMove(pendingForDiscard, { cardList: updated });

        if (/^\d{2}$/.test(key)) {
            // Unambiguous major-arcana uid.
            if (selected.includes(key)) {
                return this.noop(parsed);
            }
            if (selected.length >= maxDraw || !this.discardPile.includes(key)) {
                return { move: this.pickleMove(parsed), valid: false, message: i18next.t("apgames:validation.gnostica.TOO_MANY_TO_DRAW", { maxDraw, requested: selected.length + 1 }) };
            }
            return rebuildDiscard([...selected, key]);
        }

        if (selected.length >= maxDraw) {
            return { move: this.pickleMove(parsed), valid: false, message: i18next.t("apgames:validation.gnostica.TOO_MANY_TO_DRAW", { maxDraw, requested: selected.length + 1 }) };
        }
        const picked = this.pickFromDiscardBucket(key, selected);
        if (picked === undefined) {
            return { move: this.pickleMove(parsed), valid: false, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", { reason: "NOT_IN_DISCARD" }) };
        }
        return rebuildDiscard([...selected, picked]);
    }

    // A minor card's identity is hidden in the discard pile's display, shown by "<suit>_<spot|royal>" bucket.
    private inDiscardBucket(uid: string, key: string): boolean {
        const [bucketSuit, bucketCategory] = key.split("_");
        const card = allCards().find(c => c.uid === uid);
        if (card === undefined || card.major) {
            return false;
        }
        return card.suit.uid === bucketSuit && (card.court ? "royal" : "spot") === bucketCategory;
    }

    // A uniformly random discard from the clicked bucket that isn't already taken.
    private pickFromDiscardBucket(key: string, taken: string[]): string | undefined {
        const candidates = this.discardPile.filter(uid => this.inDiscardBucket(uid, key) && !taken.includes(uid));
        return candidates.length === 0 ? undefined : candidates[Math.floor(Math.random() * candidates.length)];
    }

    private clickBoard(parsed: IParsedMove, row: number, col: number, piece?: string): string | IClickResult {
        const move = this.moveString(parsed);
        const { head } = parsed;
        // The client displays the board with the current move already applied, so row/col are relative to THAT window - an earlier step's new territory can widen it.
        const { minX, minY } = this.renderWindow(this.previewBoard(parsed));
        // A click on a rendered buffer segment (same contract as pacru.ts/azacru.ts): out-of-window row/col, coords via `piece` as "col,row", still WINDOW-RELATIVE.
        let x: number;
        let y: number;
        if ((row < 0 || col < 0) && piece !== undefined && /^-?\d+,-?\d+$/.test(piece)) {
            const [relCol, relRow] = piece.split(",").map(s => parseInt(s, 10));
            x = relCol + minX;
            y = relRow + minY;
        } else {
            x = col + minX;
            y = row + minY;
        }
        const cell = GnosticaBoard.coords2algebraic(x, y);

        if (!this.inPowerPlay(head)) {
            const choices = this.actionChoices(parsed);
            return choices.moves.get(`cell:${cell}`) ?? choices.anyCell?.(cell)
                ?? this.ignoredClick(parsed, choices.prompt === undefined ? undefined : i18next.t(choices.prompt));
        }
        const pending = this.parsePendingStep(parsed);
        const choices = pending?.game.stepChoices(pending);
        const result = choices?.moves.get(`cell:${cell}`) ?? choices?.anyCell?.(cell);
        if (result !== undefined) {
            // A click on the facing the finished power's piece already has keeps it, and goes on.
            return pending!.next !== undefined && (typeof result === "string" ? result : result.move) === move ? this.settleFacing(parsed) : result;
        }
        // While the finished power's piece can still be turned, the board turns it, and the buttons go on to the next power.
        if (pending?.next !== undefined) {
            return this.noop(parsed);
        }
        // A click that picks no minion says what picks one.
        if (pending?.minionAmbiguous === true) {
            return this.ignoredClick(parsed, i18next.t(choices!.prompt!));
        }
        if (head === "play" || this.continued.length > 0) {
            // "play" has no cell of its own to re-pick the way "use" does - a board click here only ever means pending-step cycling (handled above), so the move's own prompt stands.
            return this.ignoredClick(parsed);
        }
        // A use still choosing its territory picks it here.
        if (parsed.steps[0]?.card !== undefined) {
            return this.ignoredClick(parsed);
        }
        return this.actionChoices(parsed).moves.get(`cell:${cell}`) ?? this.ignoredClick(parsed, i18next.t("apgames:validation.gnostica.NO_CARD_THERE", { cell }));
    }

    // Click support for the "bidding" variant's opening procedure. Row/col are never used - both phases are driven entirely by clicking cards in an AreaPieces.
    private handleBiddingClick(parsed: IParsedMove, piece?: string): string | IClickResult {
        const move = this.moveString(parsed);
        // A bid is always exactly one card - unlike discard's toggle-list, each click REPLACES any earlier pick rather than accumulating.
        const cardUid = piece === undefined ? undefined : GnosticaGame.cardKeyUid(piece);
        if (this.phase === "bidding" && cardUid !== undefined) {
            const hand = this.hands[this.currplayer - 1] ?? [];
            const idx = hand.indexOf(cardUid);
            if (idx === -1) {
                return { move, valid: false, message: i18next.t("apgames:validation.gnostica.NOT_IN_HAND", { uid: cardUid }) };
            }
            return `bid ${idx + 1}`;
        }
        // Redraw can need several cards, so pool clicks toggle a uid list exactly like discard's own hand-card toggle.
        if (this.phase === "redraw" && cardUid !== undefined) {
            if (!this.biddingPool!.includes(cardUid)) {
                return { move, valid: false, message: i18next.t("apgames:validation.gnostica.REDRAW_UID_NOT_IN_POOL", { uid: cardUid }) };
            }
            const { head, steps } = parsed;
            let picks = head?.toLowerCase() === "redraw" ? [...(steps[0]?.cardList ?? [])] : [];
            if (picks.includes(cardUid)) {
                picks = picks.filter(u => u !== cardUid);
            } else if (this.hands[this.currplayer - 1].length + picks.length >= 6) {
                return this.noop(parsed);
            } else {
                picks.push(cardUid);
            }
            return ["redraw", ...picks].join(" ");
        }
        return { ...this.validateMove(move), move };
    }


    // A check used for requiring "place", either initially or after a wipeout.
    public hasPiecesOnBoard(player: playerid): boolean {
        for (const [, , t] of this.board.entries()) {
            if (t.pieces.some(p => p.owner === player)) {
                return true;
            }
        }
        return false;
    }

    // ============================================================
    // The "bidding" variant's opening procedure
    // ============================================================

    // "bid <n>" - n is the 1-based position of a card in the current player's actual hand (not the sorted rendering).
    private cmdBid(step: IStep, partial = false): void {
        if (partial) {
            return;
        }
        const n = step.amount!;
        this.bidPositions![this.currplayer - 1] = n;
        this.results.push({ type: "select", who: this.currplayer, what: "bid" });
        if (this.bidPositions!.every(p => p !== null)) {
            this.resolveBidRound();
        } else {
            this.nextPlayer();
        }
    }

    private validateBid(parsed: IParsedMove): IValidationResult {
        const n = parsed.steps[0]?.amount;
        if (n === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_HAND") };
        }
        const hand = this.hands[this.currplayer - 1];
        if (n < 1 || n > hand.length) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.BAD_BID_POSITION", { position: n, max: hand.length }) };
        }
        return { valid: true, complete: 1, message: i18next.t("apgames:validation._general.VALID_MOVE") };
    }

    // When every bidPositions slot is filled, reveal them and move them into the shared biddingPool.
    private resolveBidRound(): void {
        const revealed: { player: playerid; card: TarotCard }[] = [];
        for (let p = 1; p <= this.numplayers; p++) {
            const idx = this.bidPositions![p - 1]! - 1;
            const hand = this.hands[p - 1];
            const uid = hand[idx];
            hand.splice(idx, 1);
            this.biddingPool!.push(uid);
            revealed.push({ player: p as playerid, card: allCards().find(c => c.uid === uid)! });
        }
        this.bidPositions = new Array(this.numplayers).fill(null) as (number | null)[];

        // Highest major wins; if nobody bid a major, highest minor wins - every card's own rank.seq is exactly this comparison key already.
        const majors = revealed.filter(r => r.card.major);
        const pool = majors.length > 0 ? majors : revealed;
        const rank = (r: { card: TarotCard }): number => r.card.rank.seq;
        const maxRank = Math.max(...pool.map(rank));
        const winners = pool.filter(r => rank(r) === maxRank).map(r => r.player);

        // "Tournament rules": turn order is exactly the rank order everyone bid; ties (only among minors of different suits) break toward the lower player number.
        const setTurnOrder = (): void => {
            this.turnOrder = [...revealed]
                .sort((a, b) => {
                    const aTier = a.card.major ? 1 : 0;
                    const bTier = b.card.major ? 1 : 0;
                    if (aTier !== bTier) return bTier - aTier;
                    if (rank(a) !== rank(b)) return rank(b) - rank(a);
                    return a.player - b.player;
                })
                .map(r => r.player);
        };

        if (winners.length === 1) {
            setTurnOrder(); // turnOrder[0] === winners[0] by construction
            // Announce the now-finalized order once. Under "tournament rules" there's no physical seating, so "clockwise" is reinterpreted as turnOrder itself,
            // "counterclockwise" as its exact reverse; the worst bidder (last in turnOrder) redraws first, so jump there directly instead of routing through nextPlayer().
            this.results.push({ type: "announce", payload: [...this.turnOrder] });
            this.phase = "redraw";
            this.currplayer = this.turnOrder[this.numplayers - 1];
            return;
        }

        // Tied - every player re-bids until one wins. If someone's hand is now empty (nothing left to bid, #68), nobody wins - checkEOG() called directly since "bid" skips move()'s own tail.
        if (this.hands.some(h => h.length === 0)) {
            this.gameover = true;
            this.winner = [];
            this.checkEOG();
            return;
        }
        this.currplayer = 1;
    }

    // "redraw <uid...>" - free choice from the shared, fully public biddingPool, drawing back up to 6. `partial` mirrors cmdDiscard's split; legality is validateRedraw's job.
    private cmdRedraw(step: IStep, partial = false): void {
        const args = step.cardList ?? [];
        const hand = this.hands[this.currplayer - 1];
        for (const uid of args) {
            removeCard(this.biddingPool!, uid);
            hand.push(uid);
            this.drawn.push(uid);
        }
        if (partial) {
            return;
        }
        this.cardsDrawn[this.currplayer - 1] = args.length;
        this.results.push({ type: "deckDraw", what: args.join(","), from: "pool" });

        // redrawPos's own getter reads the last REAL commit (this.stack's top), which doesn't include this move yet - this player's just-applied redraw needs +1 here.
        const donePos = this.redrawPos + 1;
        if (donePos < this.numplayers) {
            if (this.numplayers === 2) {
                // Ordinary rotation, not a direct jump - with exactly two players "whoever's next" is unconditionally "the other one."
                this.nextPlayer();
            } else {
                this.currplayer = this.turnOrder[this.numplayers - 1 - donePos];
            }
        } else {
            // Everyone has redrawn - redraw order (turnOrder reversed) always ends with the bid winner, so whoever just submitted this final redraw already IS the winner.
            this.phase = "main";
            // Nothing left to hide or replay once "bidding" is over for good - clear both so they stop appearing in every subsequent turn's state.
            this.bidPositions = undefined;
            this.biddingPool = undefined;
            if (this.numplayers !== 2) {
                this.currplayer = this.turnOrder[0];
            }
        }
    }

    private validateRedraw(parsed: IParsedMove): IValidationResult {
        const uids = parsed.steps[0]?.cardList ?? [];
        const hand = this.hands[this.currplayer - 1];
        const needed = 6 - hand.length;
        if (uids.length > needed) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.REDRAW_COUNT_MISMATCH", { requested: uids.length, needed }) };
        }
        const missing = uids.find((u, i) => !this.biddingPool!.includes(u) || uids.indexOf(u) !== i);
        if (missing !== undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.REDRAW_UID_NOT_IN_POOL", { uid: missing }) };
        }
        if (uids.length < needed) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.INITIAL_INSTRUCTIONS_REDRAW") };
        }
        return { valid: true, complete: 1, message: i18next.t("apgames:validation._general.VALID_MOVE") };
    }

    // "place <cell> <orientation>" - only legal with zero pieces on board; a real facing is always required, same mandatory-facing shape Cups "own" uses.
    private cmdPlace(step: IStep): void {
        const targetCell = step.targetCell!;
        const orientationToken = step.direction!;
        // A trailing "?" (still-prepopulated, not yet deliberate) makes no difference to the actual piece created; strip it the same way here.
        const orientationStr = orientationToken.endsWith("?") ? orientationToken.slice(0, -1) : orientationToken;
        const orientation = orientationStr as Orientation;
        this.createOwn(targetCell, orientation);
        this.addBufferIfWasteland(targetCell);
        this.results.push({ type: "place", where: targetCell, how: "initial" });
    }

    private validatePlace(parsed: IParsedMove): IValidationResult {
        const step = parsed.steps[0];
        const targetCell = step?.targetCell;
        const orientationToken = step?.direction;
        if (targetCell === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_CELL") };
        }
        if (this.board.classify(targetCell) === "void") {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.PLACE_VOID", { cell: targetCell }) };
        }
        const contents = this.board.get(targetCell);
        if (contents !== undefined && contents.pieces.length > 0) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.PLACE_OCCUPIED", { cell: targetCell }) };
        }
        // A default orientation is provided in the click flow, but may be missing from a hand-typed move.
        if (orientationToken === undefined) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_FACING") };
        }
        // A trailing "?" marks the click flow's own seeded default as not yet deliberate - complete:0; a hand-typed "place l0 U" is complete:1.
        // parseMove already guarantees a valid N/E/S/W/U (with or without "?"), so there's nothing left to validate here.
        const prepopulated = orientationToken.endsWith("?");
        return { valid: true, complete: prepopulated ? 0 : 1, message: i18next.t(prepopulated ? "apgames:validation.gnostica.MAY_ORIENT" : "apgames:validation._general.VALID_MOVE") };
    }

    // "orient <pieceRef> <facing>" - only your own piece; legality is validateOrient's own job.
    private cmdOrient(step: IStep): void {
        const ref = step.targetPiece;
        const orientationStr = step.direction;
        // Still building - a bare cell or a missing orientation isn't resolvable yet; a trusted partial preview can legitimately be here mid-build, so just no-op.
        if (ref === undefined || !ref.includes(".") || orientationStr === undefined) {
            return;
        }
        const piece = this.resolvePieceRefTrusted(ref);
        this.addBufferIfWasteland(piece.cell);
        const orientation = orientationStr as Orientation;
        // Reorienting one of your own minions, with no adjacency restriction, is exactly what orientMinion already is - reuse it rather than mutating .orientation inline.
        this.getPiece(piece).orientation = orientation;
        this.pushOrientResult(piece, ref, orientation);
    }

    // Any board cell whose facing might get set/adjusted by a click needs a buffer on a side only if that side's void cell is ALSO outside the rendered window.
    private addBufferIfWasteland(cell: string): void {
        if (this.board.classify(cell) !== "wasteland") {
            return;
        }
        const win = this.renderWindow();
        const [x, y] = xy(cell);
        if (x === this.board.minX && x - 1 < win.minX) {
            this.buffers.push("W");
        }
        if (x === this.board.maxX && x + 1 > win.maxX) {
            this.buffers.push("E");
        }
        if (y === this.board.minY && y - 1 < win.minY) {
            this.buffers.push("N");
        }
        if (y === this.board.maxY && y + 1 > win.maxY) {
            this.buffers.push("S");
        }
    }

    // A piece picked to be turned but not yet turned: nothing sets its buffer until the facing is in, yet the facing click may be past the window.
    private addPendingFacingBuffer(parsed: IParsedMove, pending: IPendingStep | undefined): void {
        const turning = parsed.head === "orient" ? parsed.steps[0] : pending?.special === "orientAny" ? pending.istep : undefined;
        const ref = turning?.targetPiece;
        if (ref === undefined || turning?.direction !== undefined || !ref.includes(".")) {
            return;
        }
        this.addBufferIfWasteland(ref.split(".")[0]);
    }

    // A Rods piece step still waiting for its distance: a landing cell can lie past the window, so a buffer on that side gives it something to click.
    private addDistanceBuffer(pending: IPendingStep | undefined): void {
        if (pending?.suitUid !== "R" || pending.istep.amount !== undefined || this.pendingMode(pending) !== "piece") {
            return;
        }
        const target = pending.game.resolvePieceRef(pending.istep.targetPiece);
        const minionPiece = pending.minion.piece;
        if (target.kind !== "ok" || minionPiece === undefined || minionPiece.orientation === "U") {
            return;
        }
        const [dx, dy] = this.board.delta(minionPiece.orientation);
        const win = this.renderWindow();
        const [targetX, targetY] = xy(target.ref.cell);
        for (let n = 1; n <= minionPiece.size; n++) {
            const x = targetX + dx * n;
            const y = targetY + dy * n;
            const side = x < win.minX ? "W" : x > win.maxX ? "E" : y < win.minY ? "N" : y > win.maxY ? "S" : undefined;
            if (side !== undefined) {
                if (!this.buffers.includes(side)) {
                    this.buffers.push(side);
                }
                return;
            }
        }
    }

    private validateOrient(parsed: IParsedMove): IValidationResult {
        const step = parsed.steps[0];
        const ref = step.targetPiece;
        const orientationStr = step.direction;
        if (ref === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_FACING") };
        }
        // A bare cell with 2+ of the player's own pieces means the acting minion hasn't been picked yet - still building, not a hard error, same tolerance every minion-selection context gets.
        if (!ref.includes(".")) {
            if (this.resolveStepMinion(undefined, this.piecesOwnedAt(ref)).ambiguous) {
                return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_BUTTON") };
            }
        }
        const result = this.resolvePieceRef(ref);
        if (result.kind !== "ok") {
            const failure = this.invalidPieceRef(result.kind, ref);
            return { valid: false, complete: -1, message: i18next.t(failure.key, failure.params) };
        }
        const piece = this.getPiece(result.ref);
        if (piece.owner !== this.currplayer) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.NOT_YOUR_MINION") };
        }
        // The minion itself is chosen but not the orientation.
        if (orientationStr === undefined) {
            return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_FACING") };
        }
        //The parser already checked the orientation string so just cast it.
        const orientation = orientationStr as Orientation;
        
        // "orient" IS the whole action, so a no-op is rejected.
        if (piece.orientation === orientation) {
            return { valid: false, complete: -1, message: i18next.t(`apgames:validation.gnostica.ORIENT_NO_OP`) };
        }
        // One real direction click is the whole action - done.
        return { valid: true, complete: 1, message: i18next.t("apgames:validation._general.VALID_MOVE") };
    }

    // "discard [uid...] [draw <n>]" - discard the named hand cards, then draw back.
    private cmdDiscard(step: IStep): void {
        const discardUids = step.cardList ?? [];
        for (const uid of discardUids) {
            removeCard(this.hands[this.currplayer - 1], uid);
            this.discardPile.push(uid);
        }
        if (discardUids.length > 0) {
            this.discarded.push(...discardUids);
            this.results.push({ type: "place", how: "discard", what: discardUids.join(",") });
        }
        this.hidden.push({ type: "draw", count: step.amount ?? 0 });
    }

    // Shared by the top-level discard and High Priestess's rounds: "discard [uid...] draw <n>", where the count is the player's explicit choice.
    private validateDiscard(step: IStep | undefined): IValidationResult {
        const failure = this.discardFailure(step);
        if (failure !== undefined) {
            return { valid: false, complete: -1, message: i18next.t(failure.key, failure.params) };
        }
        return step?.amount === undefined
            ? { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.DISCARD_AND_DRAW") }
            : { valid: true, complete: 1, message: i18next.t("apgames:validation._general.VALID_MOVE") };
    }

    // Shared by the ordinary discard and the High Priestess's.
    private discardFailure(step: IStep | undefined): PowerFailure | undefined {
        const discardUids = step?.cardList ?? [];
        const uid = discardUids.find((u, i) => !this.hands[this.currplayer - 1].includes(u) || discardUids.indexOf(u) !== i);
        if (uid !== undefined) {
            return { key: "apgames:validation.gnostica.NOT_IN_HAND", params: { uid } };
        }
        const maxDraw = Math.max(0, 6 - (this.hands[this.currplayer - 1].length - discardUids.length));
        if (step?.amount !== undefined && step.amount > maxDraw) {
            return { key: "apgames:validation.gnostica.BAD_DRAW_COUNT", params: { requested: step.amount, max: maxDraw } };
        }
        return undefined;
    }

    // ---- The power rules: each checkX returns undefined if the action is legal, or a failure; the rest carry the action out ----

    // Reshuffles discard into draw whenever draw is empty, in place (mirrors cmdDraw).
    private reshuffle(): void {
        if (this.drawPile.length > 0 || this.discardPile.length === 0) {
            return;
        }
        this.drawPile.push(...(shuffle(this.discardPile) as string[]));
        this.discardPile.length = 0;
    }

    private stashOf(player: number): Stash {
        return this.stashes.get(player as playerid)!;
    }

    private takeFromStash(player: number, size: Pips): void {
        this.stashOf(player)[size - 1] -= 1;
    }

    private returnToStash(ref: IPieceRef): void {
        this.board.get(ref.cell)!.removeAt(this.pieceIndex(ref));
        this.stashOf(ref.piece.owner)[ref.piece.size - 1] += 1;
    }

    // Non-mutating check used by checkX functions and validatePlace; the mutators just do the arithmetic.
    private hasStashAvailable(player: number, size: Pips): boolean {
        return this.stashOf(player)[size - 1] > 0;
    }

    // Where a ref's piece stands in its cell: the first piece that looks the same, since pieces that look the same are interchangeable.
    private pieceIndex(ref: IPieceRef): number {
        return (this.board.get(ref.cell)?.pieces ?? []).findIndex(p => p.id() === ref.piece.id());
    }

    // The piece on this board that a ref names; undefined if it is no longer there.
    private findPiece(ref: IPieceRef): Piece | undefined {
        return this.board.get(ref.cell)?.pieces[this.pieceIndex(ref)];
    }

    private getPiece(ref: IPieceRef): Piece {
        return this.findPiece(ref)!;
    }

    // A cell "has an enemy" if any piece there belongs to someone other than `player`.
    private hasEnemyPieces(cell: string, player: number): boolean {
        const t = this.board.get(cell);
        if (t === undefined) {
            return false;
        }
        return t.pieces.some(p => p.owner !== player);
    }

    // Pieces stranded in the void by destroyTerritory/pushTerritory return to their owner's stash; shared by Rods' push and Swords' attack-territory.
    private returnEvictedPieces(voidCells: string[]): void {
        for (const cell of voidCells) {
            for (const piece of [...this.board.get(cell)!.pieces]) {
                this.returnToStash({ cell, piece });
            }
            this.board.pruneIfEmpty(cell);
        }
    }

    // The cell `dist` spaces from `cell` in the direction a piece faces.
    private cellBeyond(cell: string, facing: Orientation, dist: number): string {
        const [dx, dy] = this.board.delta(facing as DirectionCardinal);
        const [x, y] = xy(cell);
        return GnosticaBoard.coords2algebraic(x + dx * dist, y + dy * dist);
    }

    // A minion reaches its own cell when upright, otherwise the one cell it faces.
    private checkReach(minion: IPieceRef, targetCell: string): PowerFailure | undefined {
        if (targetCell === this.minorTargetCell(minion)) {
            return undefined;
        }
        const facing = minion.piece.orientation;
        return facing === "U" ? { key: "apgames:validation.gnostica.MUST_TARGET_SELF" } : { key: "apgames:validation.gnostica.MUST_TARGET_FACING", params: { facing } };
    }

    // A piece is in reach in a cell the minion reaches; the minion itself always is.
    private checkReachPiece(minion: IPieceRef, target: IPieceRef): PowerFailure | undefined {
        return GnosticaGame.samePiece(target, minion) ? undefined : this.checkReach(minion, target.cell);
    }

    // The cell's contents, begun if nothing is there yet.
    private cellAt(cell: string): CellContents {
        let t = this.board.get(cell);
        if (t === undefined) {
            t = new CellContents(undefined);
            this.board.set(cell, t);
        }
        return t;
    }

    // Moves a piece to another cell, turning it if it is the player's own.
    private relocate(ref: IPieceRef, dest: string, facing: Orientation | undefined): Piece {
        const moved = this.board.get(ref.cell)!.removeAt(this.pieceIndex(ref));
        // The source never gets a piece back, so an emptied wasteland must not linger in the board's stored map.
        this.board.pruneIfEmpty(ref.cell);
        if (moved.owner === this.currplayer && facing !== undefined) {
            moved.orientation = facing;
        }
        this.cellAt(dest).add(moved);
        return moved;
    }

    // Swaps a piece for one from a stash, in the same cell.
    private replacePiece(ref: IPieceRef, owner: number, size: Pips, facing: Orientation): Piece {
        const cell = this.board.get(ref.cell)!;
        this.takeFromStash(owner, size);
        this.returnToStash(ref);
        const piece = new Piece(owner, size, facing);
        cell.add(piece);
        return piece;
    }

    // Cups - Create

    private createOwn(targetCell: string, orientation: Orientation): void {
        this.takeFromStash(this.currplayer, 1);
        this.cellAt(targetCell).add(new Piece(this.currplayer, 1, orientation));
    }

    // Move the minion itself, or push a targeted piece, `dist` spaces in the minion's own direction.
    private checkMovePiece(
    minionRef: IPieceRef,
        targetRef: IPieceRef, dist: number,
        opts: PowerOpts = {},
    ): PowerFailure | undefined {
        const minionErr = this.checkReachPiece(minionRef, targetRef);
        if (minionErr) return minionErr;
        const minion = minionRef.piece;
        if (minion.orientation === "U") {
            return { key: "apgames:validation.gnostica.ROD_NEEDS_FACING" };
        }
        if (dist < 1 || dist > minion.size) {
            return { key: "apgames:validation.gnostica.BAD_DISTANCE", params: { size: minion.size, dist } };
        }
        if (!opts.skipLandingCheck) {
            // Landing in the void is legal here (unlike Hermit's teleport,
            // which forbids it) - it just destroys the piece, same as any
            // other piece that ends up in the void (see returnEvictedPieces).
            const destT = this.board.get(this.cellBeyond(targetRef.cell, minion.orientation, dist));
            if (destT !== undefined && !destT.canAdd(opts.ignoreCapacity)) {
                return { key: "apgames:validation.gnostica.CELL_FULL" };
            }
        }
        return undefined;
    }

    // Push the territory at the minion-facing (srcX, srcY) `dist` spaces further, same direction; srcX/srcY are caller-supplied so the move string names it.
    private checkMoveTerritory(
    minionRef: IPieceRef,
        srcCell: string, dist: number,
    ): PowerFailure | undefined {
        const minionErr = this.checkReach(minionRef, srcCell);
        if (minionErr) return minionErr;
        const minion = minionRef.piece;
        if (minion.orientation === "U") {
            return { key: "apgames:validation.gnostica.ROD_NEEDS_FACING" };
        }
        if (this.board.classify(srcCell) !== "territory") {
            return { key: "apgames:validation.gnostica.NO_TERRITORY_THAT_WAY" };
        }
        if (this.hasEnemyPieces(srcCell, this.currplayer)) {
            return { key: "apgames:validation.gnostica.CELL_HAS_ENEMY" };
        }
        if (dist < 1 || dist > minion.size) {
            return { key: "apgames:validation.gnostica.BAD_DISTANCE", params: { size: minion.size, dist } };
        }
        const destCell = this.cellBeyond(srcCell, minion.orientation, dist);
        if (destCell === minionRef.cell) {
            return { key: "apgames:validation.gnostica.CANT_PUSH_ONTO_SELF" };
        }
        if (this.board.classify(destCell) !== "wasteland") {
            return { key: "apgames:validation.gnostica.PUSH_NEEDS_WASTELAND" };
        }
        if (this.hasEnemyPieces(destCell, this.currplayer)) {
            return { key: "apgames:validation.gnostica.DESTINATION_HAS_ENEMY" };
        }
        return undefined;
    }

    // Removes the card from the pile it comes out of and returns it: `pile` if given, else a replacement card from the player's hand if it is there, otherwise from the discards.
    private takeFromPile(uid: string, pile?: string[]): TarotCard {
        const hand = this.hands[this.currplayer - 1];
        const from = pile ?? (hand.includes(uid) ? hand : this.discardPile);
        removeCard(from, uid);
        return cardByUid(uid);
    }

    // Tower/Star may take the replacement from the discards as well as the hand; every other card, from the hand alone.
    private replacementCards(opts: { replacementSource?: "hand" | "discard" }): string[] {
        return opts.replacementSource === "discard" ? [...this.hands[this.currplayer - 1], ...this.discardPile] : this.hands[this.currplayer - 1];
    }

    // Returns the target's owner so the caller can double-check it passed the right array.
    private tradeHands(targetRef: IPieceRef, otherHand: string[],): number {
        const target = this.getPiece(targetRef);
        const mine = [...this.hands[this.currplayer - 1]];
        // Cards given away in earlier trades are followed to their new hand, and each side remembers the cards it hands over now.
        const me = this.currplayer;
        const them = target.owner as playerid;
        this.traded = this.traded.map((cards, i) => cards
            .map(({ uid, holder }) => ({ uid, holder: holder === me ? them : holder === them ? me : holder }))
            .filter(({ holder }) => holder !== i + 1));
        this.traded[me - 1].push(...mine.map(uid => ({ uid, holder: them })));
        this.traded[them - 1].push(...otherHand.map(uid => ({ uid, holder: me })));
        this.hands[this.currplayer - 1].length = 0;
        this.hands[this.currplayer - 1].push(...otherHand);
        otherHand.length = 0;
        otherHand.push(...mine);
        return target.owner;
    }

    // Genuinely random, so only ever run once a move is committed; returns the actual count drawn.
    private drawCards(count: number): number {
        let drawn = 0;
        while (drawn < count) {
            this.reshuffle();
            if (this.drawPile.length === 0) {
                break; // nothing left anywhere
            }
            this.hands[this.currplayer - 1].push(this.drawPile.shift() as string);
            drawn++;
        }
        return drawn;
    }

    // The Fool reshuffles the discards into an empty deck, so it can flip as long as either pile holds a card.
    private foolCanFlip(): boolean {
        return this.drawPile.length > 0 || this.discardPile.length > 0;
    }

    // Fool: flip the top draw-pile card straight to discard; dispatching its power is the caller's job (the engine's full per-card dispatcher).
    private fool(): TarotCard {
        this.reshuffle();
        const uid = this.drawPile.shift()!;
        const flipped = cardByUid(uid);
        this.discardPile.push(uid);
        return flipped;
    }

    // "use <cardUid>" targets a card by its own identity, not a cell.  Cards are unique, so we can derive the cell.
    private findCardCell(uid: string): string | undefined {
        for (const [x, y, t] of this.board.entries()) {
            if (t.card?.uid === uid) {
                return GnosticaBoard.coords2algebraic(x, y);
            }
        }
        return undefined;
    }

    // Returns every piece the acting player owns on the activated cell, for the minion pool.
    private piecesOwnedAt(cell: string): IPieceRef[] {
        const t = this.board.get(cell);
        if (t === undefined) {
            return [];
        }
        return t.pieces
            .map(p => ({ cell, piece: p.clone() }))
            .filter(ref => ref.piece.owner === this.currplayer);
    }

    public eligibleMinionsForActivate(cell: string): IPieceRef[] {
        const t = this.board.get(cell);
        if (t === undefined || t.card === undefined) {
            return [];
        }
        return this.piecesOwnedAt(cell);
    }

    // Every piece the acting player owns anywhere on the board - the pool "play" draws minions from.
    public eligibleMinionsForPlay(): IPieceRef[] {
        const eligible: IPieceRef[] = [];
        for (const [x, y, t] of this.board.entries()) {
            t.pieces.forEach(p => {
                if (p.owner === this.currplayer) {
                    eligible.push({ cell: GnosticaBoard.coords2algebraic(x, y), piece: p.clone() });
                }
            });
        }
        return eligible;
    }

    // Who may act on a resumed obligation: for a Justice reached by a use, the minions in the territory it was used from (the World's, if it borrowed Justice); otherwise any of the player's.
    private eligibleMinionsForOwed(token: string): IPieceRef[] {
        const [uid, how] = token.split(".");
        if (uid !== "11" || how === "play" || how === "play21") {
            return this.eligibleMinionsForPlay();
        }
        const loc = this.findCardCell(how === "use21" ? "21" : "11");
        return loc === undefined ? [] : this.eligibleMinionsForActivate(loc);
    }

    // Applies a submission's power segments card by card (the head card, a World's borrowed card) straight off the string. `uid` undefined means the revealed card was declined.
    // What it leaves for move() to continue - the Fool used, a High Priestess round, Justice's trade - comes back as the outcome.
    private applyPowers(uid: string | undefined, allSteps: IStep[], asUid: string | undefined, partial: boolean): PowerOutcome {
        // A skip only names the power left unused; the step that follows it says everything that happens.
        const steps = allSteps.filter(step => step.action !== "skip");
        const chained = steps.length + (asUid !== undefined ? 1 : 0) > 1;
        let counted = 0;
        let at = 0;
        // Where the World's "use" result sits: it changes nothing on the board, so it has no frame and joins the next step's group.
        let worldResult: number | undefined;
        // One step: a snapshot of the board before it, and its results grouped when the submission is chained; a preview's unfinished last step adds neither.
        const count = (apply: () => boolean): void => {
            this.frames.push({ board: this.board.clone().store, discardSummary: this.summarizeDiscardPile(this.discardPile) });
            const resultsBefore = worldResult ?? this.results.length;
            worldResult = undefined;
            const hiddenBefore = this.hidden.length;
            if (!apply()) {
                this.frames.pop();
                return;
            }
            counted++;
            for (const effect of this.hidden.slice(hiddenBefore)) {
                effect.grouped = chained;
            }
            if (chained) {
                const stepResults = this.results.splice(resultsBefore) as APMoveResult[];
                if (stepResults.length > 0) {
                    this.results.push({ type: "_group", who: this.currplayer, results: stepResults as [APMoveResult, ...APMoveResult[]] });
                }
            }
        };
        const run = (card: string): PowerOutcome => {
            if (card === "21") {
                // The World's own step takes no segment: the borrowed card is named in the head.
                if (asUid === undefined) {
                    return "done";
                }
                this.results.push({ type: "use", what: asUid, count: 21 });
                worldResult = this.results.length - 1;
                return run(asUid);
            }
            if (card === "00") {
                return "fool";
            }
            if (card === "02") {
                // No segment: the round is skipped.
                if (at >= steps.length) {
                    return "done";
                }
                const step = steps[at++];
                count(() => {
                    this.cmdDiscard(step);
                    return true;
                });
                return "hp";
            }
            const sameTarget = MAJOR_ARCANA[card]?.sameTargetShortcut === true;
            for (let idx = 0; at < steps.length; idx++) {
                const step = steps[at++];
                const next = steps[at];
                count(() => this.applyPlainStep(step, next, partial && sameTarget && idx === 0));
                // Justice's trade happens on commit, so its attack waits for the next submission.
                if (card === "11" && step.action === "trade") {
                    return "trade";
                }
            }
            return "done";
        };
        const outcome = uid === undefined ? "done" : run(uid);
        // Frames only matter to a move of 2+ steps; one step's frame is just the current state.
        if (counted < 2) {
            this.frames = [];
        }
        return outcome;
    }

    // Once a committed submission's powers are applied, settles what the turn still owes (Fool flips, a High Priestess round, Justice's attack) from the tokens in this.continued
    // and returns the tokens it leaves. A flip is made here, after the card's own effects, and joins the last result group when the submission was a chain.
    private continueTurn(card: string, allSteps: IStep[], asUid: string | undefined, how: string, outcome: PowerOutcome): string[] {
        const owed = this.continued.filter(t => t !== "last");
        const top = (): string | undefined => owed[owed.length - 1];
        const steps = allSteps[0]?.action === "decline" ? [] : allSteps.filter(step => step.action !== "skip");
        const chained = steps.length + (asUid !== undefined ? 1 : 0) > 1;
        // A flip, or (with nothing to flip) the report that none could be made; either joins the last result group of a chain.
        const flip = (canFlip: boolean): void => {
            const result: APMoveResult = canFlip ? { type: "deckDraw", what: this.fool().uid, from: "fool" } : { type: "deckDraw", from: "fool" };
            const last = this.results[this.results.length - 1];
            if (!chained) {
                this.results.push(result);
            } else if (last?.type === "_group") {
                last.results.push(result);
            } else {
                this.results.push({ type: "_group", who: this.currplayer, results: [result] });
            }
        };
        if (outcome === "fool") {
            const canFlip = this.foolCanFlip();
            flip(canFlip);
            if (canFlip) {
                owed.push("00.1");
                return owed;
            }
        }
        if (outcome === "trade") {
            // How the play was reached decides who may attack: used or played, through the World or not.
            owed.push(`11.${how}`);
            return owed;
        }
        if (outcome === "hp") {
            if (top() !== "02") {
                owed.push("02");
                return owed;
            }
            owed.pop();
        } else if ((card === "02" || card === "11") && top()?.split(".")[0] === card) {
            // A skipped second round, a made Justice attack, or a declined Justice attack.
            owed.pop();
        }
        // A Fool exposed once its revealed card is used or declined flips again by itself; a High Priestess round needs its own submission.
        for (let token = top(); token?.startsWith("00."); token = top()) {
            const flips = Number(token.split(".")[1]);
            if (flips < 2) {
                const canFlip = this.foolCanFlip();
                flip(canFlip);
                if (canFlip) {
                    owed[owed.length - 1] = `00.${flips + 1}`;
                    return owed;
                }
            }
            owed.pop();
        }
        return owed;
    }

    // One ordinary power segment: false while a preview's step is still unfinished (its arguments, or the minion it needs, aren't chosen yet).
    // The `with` minion is only looked up for Rods and orient, the verbs that read it. `waypoint`: a Rods move into the void that a following move continues from (Chariot)
    // leaves the piece standing; `previewWaypoint` is the same for a preview whose following move isn't built yet.
    private applyPlainStep(step: IStep, next: IStep | undefined, previewWaypoint: boolean): boolean {
        if ((step.complete ?? -1) < 0) {
            return false;
        }
        const pool = this.eligibleMinionsForPlay();
        const minionRef = step.withPiece!;
        if ((step.action === "move" || step.action === "orient") && this.isMinionCellStillNarrowing(minionRef, pool, step.action === "move" ? "R" : undefined)) {
            return false;
        }
        this.applyVerb(() => this.resolvePieceRefTrusted(minionRef, pool), step, step.action === "move" && (previewWaypoint || next?.action === "move"));
        return true;
    }

    // What resumes a persisted Fool or High Priestess obligation: the revealed card used or declined, or the second round.
    private resumePowers(card: string, steps: IStep[], asUid: string | undefined, partial: boolean): PowerOutcome | undefined {
        // A bare resume seed, nothing typed yet, has nothing to apply - except a revealed Fool's flip or a known World borrow, which resolve on their own.
        if (steps.length === 0 && card !== "00" && !(asUid !== undefined && card === "21")) {
            return undefined;
        }
        if (steps[0]?.action === "decline") {
            this.results.push({ type: "announce", payload: ["decline", card] });
            return this.applyPowers(undefined, [], asUid, partial);
        }
        return this.applyPowers(card, steps, asUid, partial);
    }

    private validateActivate(parsed: IParsedMove): IValidationResult {
        const cardUid = parsed.steps[0]?.card;
        if (cardUid === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_CELL") };
        }
        if (allCards().find(c => c.uid === cardUid) === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.UNKNOWN_CARD", { uid: cardUid }) };
        }
        const loc = this.findCardCell(cardUid);
        if (loc === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CARD_NOT_ON_BOARD", { uid: cardUid }) };
        }
        if (this.eligibleMinionsForActivate(loc).length === 0) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.NO_MINIONS_THERE", { uid: cardUid }) };
        }
        return this.validatePlayedPower(this.resolvePowerPlay(parsed)!);
    }

    // The card leaves the hand for the discards before its power runs, so the power sees a hand without it.
    private discardPlayedCard(uid: string): void {
        removeCard(this.hands[this.currplayer - 1], uid);
        this.discardPile.push(uid);
        this.discarded.push(uid);
    }

    // A scratch copy as the play's power will see it: for a card played from the hand, one that has already played it.
    private scratchForPlay(play: IPowerPlay): GnosticaGame {
        const copy = this.scratchClone();
        if (play.head === "play" && !play.resume) {
            copy.discardPlayedCard(play.headArg);
        }
        return copy;
    }


    private validatePlay(parsed: IParsedMove): IValidationResult {
        const uid = parsed.steps[0]?.card;
        if (uid === undefined) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.CLICK_HAND") };
        }
        if (!this.hands[this.currplayer - 1].includes(uid)) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.NOT_IN_HAND", { uid }) };
        }
        // Playing the Fool discards its own card FIRST, which would otherwise let its first flip trivially "succeed" by revealing only itself - checked here, on the REAL pre-play state.
        if (uid === "00" && this.drawPile.length === 0 && this.discardPile.length === 0) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.DRAW_PILE_EMPTY") };
        }
        const play = this.resolvePowerPlay(parsed)!;
        // Validated on a copy that has already played the card, as move() will leave it.
        return this.scratchForPlay(play).validatePlayedPower(play);
    }

    // Validates what a use, play or resume goes on to do with its card, the same for all three: a walk of its powers.
    private validatePlayedPower(play: IPowerPlay): IValidationResult {
        return this.validatePowerStack(play.entry, play.steps, play.owed, play.asUid, play.asSuit);
    }

    // Whether `cardUid` names a real major arcana card or a minor Fool flipped - either way, returns something shaped like a MajorArcanaDef so downstream code needs no second path.
    private static readonly SUIT_TO_PRIMITIVE: Record<MinorSuitUid, SuitPrimitive> = { C: "create", R: "move", D: "grow", S: "attack" };

    private resolveCardDef(cardUid: string): MajorArcanaDef {
        const existing = MAJOR_ARCANA[cardUid];
        if (existing !== undefined) {
            return existing;
        }
        const card = cardByUid(cardUid);
        return { uid: cardUid, name: card.name, seq: -1, powers: [POWERS[GnosticaGame.SUIT_TO_PRIMITIVE[suitUidOf(card)]]] };
    }

    // Whether two refs name the same piece: pieces that look the same in the same cell are interchangeable.
    private static samePiece(a: IPieceRef, b: IPieceRef): boolean {
        return a.cell === b.cell && a.piece.id() === b.piece.id();
    }

    // Applies a step's own outcome.newMinion chaining to `minions`: appends it, first removing the one existing entry it supersedes.
    private static chainMinion(minions: IPieceRef[], outcome: IStepOutcome): IPieceRef[] {
        const stale = outcome.replacesMinion;
        const gone = stale === undefined ? -1 : minions.findIndex(m => GnosticaGame.samePiece(m, stale));
        const base = gone === -1 ? minions : minions.filter((_, i) => i !== gone);
        return outcome.newMinion === undefined ? base : [...base, outcome.newMinion];
    }

    // The action a plain power's step is spelled with (create/move/grow, an attack is "shrink", or a special's own verb); undefined for Fool/World/High Priestess/Magician.
    private static powerAction(power: PowerStep): string | undefined {
        if ("primitive" in power) {
            return power.primitive === "attack" ? "shrink" : power.primitive;
        }
        return SPECIAL_STEP_ACTIONS[power.special];
    }

    // Whether a card's first power can be given up for its second, a different one (the move's "skip" segment); same-kind cards gain nothing, since using the second alone is using the first.
    private static canSkipFirstPower(cardDef: MajorArcanaDef): boolean {
        const first = GnosticaGame.powerAction(cardDef.powers[0]);
        const second = cardDef.powers[1] === undefined ? undefined : GnosticaGame.powerAction(cardDef.powers[1]);
        return first !== undefined && second !== undefined && first !== second;
    }

    // What a resumed turn plays, rebuilt from the persisted this.continued tokens: the card the Fool revealed, or the owed card's own remaining power,
    // and the obligations beneath it.
    private resumeEntry(): { entry: IPowerProgress; owed: string[] } | undefined {
        const owed = this.continued.filter(t => t !== "last");
        const token = owed[owed.length - 1];
        if (token === undefined) {
            return undefined;
        }
        const [uid, detail] = token.split(".");
        const revealed = uid === "00" ? this.discardPile[this.discardPile.length - 1] : undefined;
        if (revealed !== undefined) {
            return { entry: { cardUid: revealed, nextStepIndex: 0, minions: this.eligibleMinionsForPlay() }, owed };
        }
        // The Fool's token counts its flips done, which is the power the walk resumes at; the others have one power left.
        return { entry: { cardUid: uid, nextStepIndex: uid === "00" ? Number(detail) : 1, minions: this.eligibleMinionsForOwed(token) }, owed: owed.slice(0, -1) };
    }

    // Whether the entry's next step is a Fool's flip, which a bare seed walks straight into.
    private nextStepIsFool(entry: IPowerProgress): boolean {
        const step = this.resolveCardDef(entry.cardUid).powers[entry.nextStepIndex];
        return step !== undefined && "special" in step && step.special === "fool";
    }

    // The steps a genuine resume submission carries; the "discard" resume is already a real, fully-parsed IStep at parsed.steps[0] - no synthetic reconstruction needed.
    private resumeSteps(parsed: IParsedMove): IStep[] {
        if (parsed.head === "decline") {
            return [{ action: "decline" }];
        }
        if (parsed.head === "discard" && parsed.viaUid !== undefined) {
            const step = parsed.steps[0];
            return step?.cardList !== undefined || step?.amount !== undefined ? [step] : [];
        }
        return parsed.steps.slice(1);
    }

    // Validation walks a card's powers where applyPowers walks the string, so the two must agree by hand; Fool's step is checked regardless of the segment cursor `i`, and validation always stops right at a forced-pause step, exactly once.
    private validatePowerSteps(entry: IPowerProgress, steps: IStep[], owed: string[] | undefined, asUid?: string, asSuit?: string, record: IWalkRecord = {}): IValidationResult {
        // The card being walked, until it is spent or declined; the World hands over to the card it borrows.
        let walking: IPowerProgress | undefined = { ...entry };
        let borrowed = false;
        let clone: GnosticaGame | undefined;
        let i = 0;
        // What the last step taken left open: its facing, more Judgement discards, a High Priestess draw count, or a Chariot's piece waiting in the void.
        let last = { soft: false, moreDiscards: 0, drawOwed: false, inVoid: false };
        // Set once Moon's own move step genuinely needed its capacity exemption (destination was already at 3); cleared once the attack step destroys a piece there, restoring it.
        let moonRestoreCell: string | undefined;
        // Set when the last step was only legal thanks to a two-step shortcut's waiver, which its (missing) paired second step would have earned.
        let awaitingPair = false;
        // Where the previous step of a same-target-shortcut card left the piece it acted on; the next step must act on that same piece.
        let sameTargetWanted: IPieceRef | undefined;
        for (;;) {
            const top: IPowerProgress | undefined = walking;
            if (top === undefined) {
                if (i < steps.length) {
                    return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", { reason: "TOO_MANY_POWER_STEPS" }) };
                }
                if (awaitingPair) {
                    return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.PAIRED_STEP_REQUIRED") };
                }
                return GnosticaGame.readyResult(last, owed !== undefined && (clone ?? this).foolFlipFollows(owed));
            }
            const cardDef = this.resolveCardDef(top.cardUid);
            const stepIndex = top.nextStepIndex;
            const step = cardDef.powers[stepIndex];
            const kind = steps[i]?.action === "decline" ? "decline"
                : "special" in step && step.special === "worldUseAny" ? "world"
                : "special" in step && step.special === "fool" ? "fool"
                : "step";
            // The ROOT's own untouched first flip is the one case that stays a hard rejection.
            const isFreshRootFool = kind === "fool" && owed === undefined && !borrowed && top.nextStepIndex === 0;
            if (kind === "decline") {
                i++;
                walking = undefined;
                continue;
            }
            // Only a plain step reads the segment: a World's own entry consumes none, so its borrowed card's first power is what a leading skip means.
            if (kind === "step" && steps[i]?.action === "skip") {
                if (top.nextStepIndex !== 0 || !GnosticaGame.canSkipFirstPower(cardDef)) {
                    return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.SKIP_NOT_ALLOWED") };
                }
                i++;
                top.nextStepIndex++;
                // A skip is only ever legal with the power it skips to following it.
                if (i >= steps.length) {
                    record.stop = { cardUid: top.cardUid, def: cardDef, step: cardDef.powers[top.nextStepIndex], stepIndex: top.nextStepIndex, minions: top.minions, istep: undefined, priorSteps: steps.slice(0, i), game: clone ?? this };
                    return AWAITING_INPUT;
                }
                continue;
            }
            let istep: IStep | undefined;
            let borrowedForStep: string | undefined;
            if (kind === "world") {
                borrowedForStep = asUid; // the borrowed card is named "as <uid>" in the head
            } else if (kind === "fool") {
                // the flip consumes no segment
            } else {
                if (i >= steps.length) {
                    record.stop = { cardUid: top.cardUid, def: cardDef, step, stepIndex, minions: top.minions, istep: undefined, priorSteps: steps.slice(0, i), game: clone ?? this, mustTarget: sameTargetWanted };
                    // Nothing more given - a step past the card's own first stays optional, UNLESS provably impossible (no legal target at all), which an open facing could still change.
                    if (!last.soft && this.specialStepHasNoLegalTarget(clone ?? this, step, top.minions)) {
                        const cardName = cardByUid(top.cardUid).name;
                        const key = (step as { special: SpecialPower }).special === "tradeHands"
                            ? "apgames:validation.gnostica.TRADEHANDS_SKIPPED_NO_TARGET"
                            : "apgames:validation.gnostica.HIEROPHANT_SKIPPED_NO_TARGET";
                        return { valid: true, complete: 1, message: i18next.t(key, { card: cardName }) };
                    }
                    // An entry's OWN first step (nextStepIndex 0) arriving with nothing supplied is reachable ONLY via World's push (Fool's own push always forcePauses) - #49 forbids a no-op completion here.
                    if (borrowed && top.nextStepIndex === 0) {
                        return AWAITING_INPUT;
                    }
                    // Moon's own move step genuinely pushed a territory over capacity - its own attack step is no longer optional, since skipping it would leave that territory illegally over-full.
                    if (moonRestoreCell !== undefined) {
                        return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.MOON_MUST_RESTORE_CAPACITY") };
                    }
                    // The last step was only legal thanks to a two-step shortcut's waiver, so its paired second step is no longer optional.
                    if (awaitingPair) {
                        return { valid: true, complete: -1, message: i18next.t("apgames:validation.gnostica.PAIRED_STEP_REQUIRED") };
                    }
                    // Entry not exhausted: a further step is still optional, so complete:0, though an open facing comes first.
                    const message = i18next.t(last.soft ? "apgames:validation.gnostica.MAY_ORIENT" : "apgames:validation.gnostica.MAY_CONTINUE");
                    const warning = last.inVoid ? "apgames:validation.gnostica.LOST_IN_VOID" : last.soft ? "apgames:validation.gnostica.REST_SKIPPED" : undefined;
                    return { valid: true, complete: 0, message: warning === undefined ? message : `${message} ${i18next.t(warning)}` };
                }
                if ("special" in step && step.special === "magicianChoice") {
                    borrowedForStep = asSuit;
                    if (borrowedForStep === undefined) {
                        record.stop = { cardUid: top.cardUid, def: cardDef, step, stepIndex, minions: top.minions, istep: steps[i], priorSteps: steps.slice(0, i), game: clone ?? this };
                        return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.MAGICIAN_NEEDS_AS") };
                    }
                }
                istep = steps[i];
                i++;
            }
            const here: IWalkPoint = { cardUid: top.cardUid, def: cardDef, step, stepIndex, minions: top.minions, istep, priorSteps: steps.slice(0, istep === undefined ? i : i - 1), game: clone ?? this, mustTarget: sameTargetWanted };
            if (sameTargetWanted !== undefined && "primitive" in step && istep !== undefined && (istep.complete ?? -1) >= 0) {
                const target = istep.targetPiece === undefined ? undefined : (clone ?? this).resolvePieceRef(istep.targetPiece);
                if (target?.kind !== "ok" || !GnosticaGame.samePiece(target.ref, sameTargetWanted)) {
                    return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.SAME_TARGET_REQUIRED") };
                }
            }
            sameTargetWanted = undefined;
            // Strict rules first: a two-step shortcut's waiver only applies when the card's next step was actually supplied.
            const followed = i < steps.length;
            // The shortcut is only for when both actions HAPPEN to hit the same target: the step is held to the same target only if it was legal solely thanks to its waiver.
            const waiverNeeded = !(followed && "primitive" in step)
                || "key" in (clone ?? this).validatePowerStep(step, top.minions, istep, cardDef, stepIndex, cardDef.powers.length, isFreshRootFool, borrowedForStep, false);
            let stepResult = (clone ?? this).validatePowerStep(step, top.minions, istep, cardDef, stepIndex, cardDef.powers.length, isFreshRootFool, borrowedForStep, followed);
            if ("key" in stepResult && !followed && stepIndex < cardDef.powers.length - 1) {
                // Legal only WITH the waiver: fine as far as it goes, but the move can't be submitted until the paired second step is added.
                const optimistic = (clone ?? this).validatePowerStep(step, top.minions, istep, cardDef, stepIndex, cardDef.powers.length, isFreshRootFool, borrowedForStep, true);
                if (!("key" in optimistic)) {
                    awaitingPair = true;
                    stepResult = optimistic;
                }
            }
            if ("key" in stepResult || stepResult.complete === false) {
                record.stop = here;
            }
            if ("key" in stepResult) {
                return { valid: false, complete: -1, message: i18next.t(stepResult.key, stepResult.params) };
            }
            if (stepResult.complete === false) {
                if (i >= steps.length) {
                    return AWAITING_INPUT;
                }
                // An earlier segment being incomplete means a later one couldn't legitimately exist - defensive, shouldn't fire.
                return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", { reason: "BAD_STEP" }) };
            }
            // The click code builds on the move's last step as it stood before it took effect; a High Priestess round stays open until it is submitted.
            if ("special" in step && step.special === "highPriestess") {
                record.stop = { ...here, game: here.game.scratchClone() };
            } else if (istep !== undefined && i === steps.length) {
                record.held = { ...here, game: here.game.scratchClone() };
            }
            // The step's real effect, applied to a throwaway copy that later steps then validate against.
            clone ??= this.scratchClone();
            const outcome: IStepOutcome = clone.applyPowerStep(step, top.minions, istep, cardDef, stepIndex, cardDef.powers.length, true, borrowedForStep) ?? {};
            const held = record.held;
            if (held !== undefined && held.istep === istep) {
                held.softComplete = outcome.softComplete === true;
            }
            if (outcome.forcePause === true) {
                // A forced-pause step can never legally be followed by more segments - the player couldn't have known what to put there (Fool's flip is hidden).
                if (i < steps.length) {
                    return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", { reason: "STEPS_AFTER_FORCED_PAUSE" }) };
                }
                // The move is already complete, but submitting will also trigger this step's own hidden continuation; an earlier step's open facing still counts.
                return GnosticaGame.readyResult({ ...last, drawOwed: "special" in step && step.special === "highPriestess" && istep?.amount === undefined }, true);
            }
            // Moon: the move step is only exempt from the capacity cap if it actually needed to be (destination now holds 4); the attack step then must destroy a piece at that SAME cell to restore it.
            if (cardDef.moonCapacityExemption && "primitive" in step) {
                if (step.primitive === "move" && outcome.movedToCell !== undefined) {
                    const cell = outcome.movedToCell;
                    if ((clone.board.get(cell)?.pieces.length ?? 0) >= 4) {
                        moonRestoreCell = cell;
                    }
                } else if (step.primitive === "attack" && moonRestoreCell !== undefined) {
                    const destroyed = outcome.destroyedAtCell;
                    if (destroyed !== undefined && destroyed === moonRestoreCell) {
                        moonRestoreCell = undefined;
                    } else {
                        return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.MOON_MUST_RESTORE_CAPACITY") };
                    }
                }
            }
            if (cardDef.sameTargetShortcut && (followed ? waiverNeeded : awaitingPair) && "primitive" in step) {
                const produced = outcome.producedPiece ?? outcome.newMinion;
                sameTargetWanted = produced;
            }
            // A minion the step destroyed can't act in the next one.
            top.minions = GnosticaGame.chainMinion(top.minions, outcome).filter(m => clone!.findPiece(m) !== undefined);
            top.nextStepIndex = outcome.consumesRest ? cardDef.powers.length : top.nextStepIndex + 1;
            last = {
                soft: outcome.softComplete === true,
                moreDiscards: stepResult.mayAddMore ?? 0,
                drawOwed: "special" in step && step.special === "highPriestess" && istep?.amount === undefined,
                inVoid: outcome.movedToCell !== undefined && clone.board.classify(outcome.movedToCell) === "void",
            };
            if (outcome.pushPower !== undefined) {
                walking = { cardUid: outcome.pushPower.cardUid, nextStepIndex: 0, minions: outcome.pushPower.minions };
                borrowed = true;
            } else if (top.nextStepIndex >= cardDef.powers.length) {
                walking = undefined;
            }
        }
    }

    // The shared start of validating a walk of a card's powers, fresh or resumed (#49: every entry owes one meaningful step; see validatePowerSteps).
    public validatePowerStack(entry: IPowerProgress, steps: IStep[], owed: string[] | undefined, asUid?: string, asSuit?: string): IValidationResult {
        // A World borrow with nothing else typed still has a real step to choose (falls through to the walk); a Magician borrow pushes no entry, so it wants the same fresh-step wording.
        const worldBorrow = asUid !== undefined;
        if (steps.length === 0 && !this.nextStepIsFool(entry) && !worldBorrow) {
            return AWAITING_INPUT;
        }
        return this.validatePowerSteps(entry, steps, owed, asUid, asSuit);
    }

    // Whether the turn goes on to a Fool's flip once the card being played is done, as continueTurn decides from the same tokens.
    private foolFlipFollows(owed: string[]): boolean {
        for (let k = owed.length - 1; k >= 0 && owed[k].startsWith("00."); k--) {
            if (Number(owed[k].split(".")[1]) < 2) {
                return this.foolCanFlip();
            }
        }
        return false;
    }

    // Read-only check of a resume; checks the card a "play" resume names (must be what the last flip left on top of discard), then walks the segments for legality.
    private validateResumePendingPower(parsed: IParsedMove): IValidationResult {
        const play = this.resolvePowerPlay(parsed)!;
        // The card named must be the one the last flip left on top - a decline names it too, since the announcement and the log read it from here.
        if ((parsed.head === "play" || parsed.head === "use" || parsed.head === "decline") && parsed.steps[0]?.card !== undefined && parsed.steps[0].card !== play.entry.cardUid) {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", {reason: "BAD_CARD"}) };
        }
        // Justice's remaining power is its attack, which is Swords.
        if (this.getContinuedUid() === "11" && parsed.head !== "decline" && parsed.asSuit !== "S") {
            return { valid: false, complete: -1, message: i18next.t("apgames:validation.gnostica.INVALID_MOVE", {reason: "WRONG_AS_SUIT"}) };
        }
        return this.validatePlayedPower(play);
    }

    // "primitive" steps expect <minionRef> <mode> <args...> (same grammar as minor arcana); "special" steps have their own bespoke shapes. High Priestess alone has no minion reference at all.
    public applyPowerStep(
        step: PowerStep, minions: IPieceRef[], istep: IStep | undefined, def: MajorArcanaDef, stepIndex: number, totalSteps: number, partial: boolean,
        borrowedPower?: string,
    ): IStepOutcome | undefined {
        if ("special" in step && step.special === "worldUseAny") {
            // The borrowed card is named "as <uid>" in the head, never a step segment - this step takes no minion of its own and just hands off to that card's entry.
            if (borrowedPower === undefined) {
                return undefined;
            }
            const borrowedDef = MAJOR_ARCANA[borrowedPower];
            this.results.push({ type: "use", what: borrowedPower, count: 21 });
            return { pushPower: { cardUid: borrowedDef.uid, minions } };
        }
        if ("special" in step && step.special === "highPriestess") {
            // Pause only if a LATER sibling step of THIS SAME card depends on this one's outcome.
            return { forcePause: stepIndex + 1 < totalSteps };
        }
        if ("special" in step && step.special === "fool") {
            if (!this.foolCanFlip()) {
                // Nothing to flip: complete.  Validation already rejected the root Fool's own untouched first flip.
                return {};
            }
            // The flip itself happens once the move is committed; unlike High Priestess, EVERY flip forces a pause, regardless of whether Fool has another one left.
            return { forcePause: true };
        }
        const minionRef = istep!.withPiece!;
        if (this.isMinionCellStillNarrowing(minionRef, minions, "primitive" in step ? this.primitiveToSuit(step.primitive) : undefined)) {
            return undefined; // cell chosen, which minion there is still undecided - still skipped
        }
        const minion = this.resolvePieceRefTrusted(minionRef, minions);
        if ((istep!.complete ?? -1) < 0) {
            return undefined; // still skipped so far
        }
        // The only card-derived fact apply still needs: Chariot's relaxed mid-chain landing.
        const waypoint = "primitive" in step && this.computeShortcutOpts(def, step.primitive, stepIndex, totalSteps, step.opts).skipLandingCheck === true;
        const outcome = this.applyVerb(() => minion, istep!, waypoint);
        // The trade happens on commit, so a power that follows it can't be checked until then.
        if ("special" in step && step.special === "tradeHands" && stepIndex + 1 < totalSteps) {
            outcome.forcePause = true;
        }
        // Death's one shrink for both swords: more pips than the minion has means the card's other power is spent too.
        if (outcome.shrunkBy !== undefined && outcome.shrunkBy > minion.piece.size) {
            outcome.consumesRest = true;
        }
        return outcome;
    }

    // One verb's effect, read off the step itself; shared by every caller that applies a step. `waypoint`: a Rods landing in the void is left standing for the next step.
    private applyVerb(minion: () => IPieceRef, istep: IStep, waypoint = false): IStepOutcome {
        switch (istep.action) {
            case "create":
            case "move":
            case "grow":
            case "shrink":
                return this.applySuitPrimitive(minion, istep, waypoint);
            case "orient":
                return this.applyOrient(minion, istep);
            case "replace":
                return this.applyHierophantReplace(istep);
            case "fly":
                return this.applyHermitStep(istep);
            case "trade": // Justice / Hanged Man: swaps hands, but only once the move is committed: the other player's hand is hidden from a preview.
                this.hidden.push({ type: "trade", target: this.resolvePieceRefTrusted(istep.targetPiece!) });
                return {};
            default: { // draw (Judgement): <minionRef> draw <discardUid...>
                const uids = istep.cardList ?? [];
                for (const uid of uids) {
                    removeCard(this.discardPile, uid);
                    this.hands[this.currplayer - 1].push(uid);
                    this.drawn.push(uid);
                }
                this.results.push({ type: "deckDraw", count: uids.length, from: "discard" });
                // A real (if empty) outcome, is not marked undefined.
                return {};
            }
        }
    }

    // Mirrors applyPowerStep's own "incomplete step, still skipped" tolerance.
    public validatePowerStep(
        step: PowerStep, minions: IPieceRef[], istep: IStep | undefined, def: MajorArcanaDef, stepIndex: number, totalSteps: number,
        isFreshRootFool = false, borrowedPower?: string, paired = true,
    ): StepValidation {
        if ("special" in step && step.special === "worldUseAny") {
            if (borrowedPower === undefined) {
                return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "WORLD_BORROW_REQUIRED" } };
            }
            return this.validateWorldChoosePower(borrowedPower) ?? {};
        }
        if ("special" in step && step.special === "highPriestess") {
            if (istep !== undefined && istep.action !== "discard") {
                return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "BAD_STEP" } };
            }
            return this.discardFailure(istep) ?? {};
        }
        if ("special" in step && step.special === "fool") {
            // The ROOT Fool card's own untouched first flip with nothing to flip stays a hard rejection; anywhere else it completes gracefully, as there is nothing left to reveal.
            if (!this.foolCanFlip() && isFreshRootFool) {
                return { key: "apgames:validation.gnostica.DRAW_PILE_EMPTY" };
            }
            return {};
        }
        const minionRef = istep!.withPiece;
        if (minionRef === undefined) {
            // A bare "/": the step is begun with nothing chosen for it, which leaves the move as complete as it was.
            if (istep!.action === "with") {
                return { complete: false };
            }
            return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "POWER_STEP_ARGS_REQUIRED" } };
        }
        if (this.isMinionCellStillNarrowing(minionRef, minions, "primitive" in step ? this.primitiveToSuit(step.primitive) : undefined)) {
            return { complete: false }; // cell chosen, which minion there is still undecided - still skipped
        }
        const result = this.resolvePieceRef(minionRef, minions);
        if (result.kind !== "ok") {
            return this.invalidPieceRef(result.kind, minionRef, "apgames:validation.gnostica.NOT_AN_ELIGIBLE_MINION");
        }
        const minion = result.ref;
        if ("primitive" in step || step.special === "magicianChoice") {
            // The Magician's suit is always `borrowedPower` now - see applyPowerStep's matching cast for why it's still plain `string` here.
            const suitUid = "primitive" in step ? this.primitiveToSuit(step.primitive) : borrowedPower! as MinorSuitUid;
            if ((istep!.complete ?? -1) < 0) {
                // A Rods target still waits on its distance, which an upright minion has no direction for.
                return istep!.mode !== undefined && this.rodNeedsFacing(suitUid, minion.piece) ? { key: "apgames:validation.gnostica.ROD_NEEDS_FACING" } : { complete: false };
            }
            const opts = "primitive" in step ? this.computeShortcutOpts(def, step.primitive, stepIndex, totalSteps, step.opts, paired) : {};
            return this.validateSuitPrimitive(suitUid, minion, istep!, opts);
        }
        if ((istep!.complete ?? -1) < 0) {
            return { complete: false };
        }
        const expectedAction = SPECIAL_STEP_ACTIONS[step.special];
        if (expectedAction !== undefined && istep!.action !== expectedAction) {
            // The fields line up with this power's shape, but the step is spelled as some other action (a "shrink" read as a "trade", a "create" read as an "orient").
            return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "WRONG_STEP_ACTION" } };
        }
        // Every validate* method below can now assume complete, well-formed input - the completeness check above already ruled out anything else.
        switch (step.special) {
            case "orientMinion":
                return this.validateOrientMinion(minion, istep!);
            case "orientAny":
                return this.validateOrientAny(minion, istep!);
            case "hierophantReplace":
                return this.validateHierophantReplace(minion, istep!);
            case "hermitTeleport":
                return this.validateHermitStep(minion, istep!);
            case "tradeHands":
                return this.validateTradeHands(minion, istep!);
            default: { // judgementDraw
                const failure = this.validateJudgementDraw(minion, istep!);
                if (failure !== undefined) {
                    return failure;
                }
                const taken = istep!.cardList ?? [];
                const room = judgementDrawRoom(minion.piece.size, this.hands[this.currplayer - 1].length) - taken.length;
                return { mayAddMore: room > 0 && this.discardPile.some(uid => !taken.includes(uid)) ? room : undefined };
            }
        }
    }

    // Derives the runtime relaxation opts a same-target-shortcut/Moon card's step needs, WITHOUT verifying the two steps share a target - deliberately simplified since it only ever widens legality.
    public computeShortcutOpts(
        def: MajorArcanaDef, primitive: SuitPrimitive,
        stepIndex: number, totalSteps: number, staticOpts: PowerOpts | undefined,
        // False when this step is being validated/applied with no second step actually supplied - a two-step shortcut's waiver then doesn't apply.
        paired = true,
    ): PowerOpts {
        const opts: PowerOpts = { ...staticOpts };
        const waiverApplies = paired && stepIndex < totalSteps - 1;
        if (def.sameTargetShortcut) {
            if (primitive === "grow") {
                // Strength's first grow may jump two values at once (one step for both grows); the Sun's single grow is still one value at a time.
                if (stepIndex === 0 && def.powers.every(pw => "primitive" in pw && pw.primitive === "grow")) {
                    opts.skipLadder = true;
                }
                // Strength's own shortcut: a non-final grow step's resulting size is only transient, restored to its final size by the step after.
                if (waiverApplies) {
                    opts.skipStashCheck = true;
                }
            } else if (primitive === "attack") {
                // Death's own shortcut: one shrink standing for both swords, so the first step may be worth up to twice the minion's pips.
                if (stepIndex === 0) {
                    opts.bothSwords = true;
                }
            } else if (primitive === "move" && waiverApplies) {
                opts.skipLandingCheck = true;
            } else if (primitive === "create") {
                // Sun's own shortcut: the created piece's initial size-1 form is only transient, grown to its final size by the step after.
                if (waiverApplies) {
                    opts.skipStashCheck = true;
                }
                // A created territory may go straight to royalty instead of a spot card grown by the step after - one step doing both jobs, so no second step is needed.
                if (stepIndex === 0) {
                    opts.allowRoyalty = true;
                }
            }
        }
        if (def.moonCapacityExemption && primitive === "move" && stepIndex === 0 && totalSteps >= 2 && paired) {
            opts.ignoreCapacity = true;
        }
        return opts;
    }

    private applySuitPrimitive(minion: () => IPieceRef, step: IStep, waypoint = false): IStepOutcome {
        const suitUid = ({ create: "C", move: "R", grow: "D", shrink: "S" } as Record<string, MinorSuitUid>)[step.action];
        const mode = step.mode!;
        switch (suitUid) {
            case "C":
                // The switch on the suit guarantees each cast to that suit's own subset of modes, which TS can't correlate on its own.
                return this.applyCups(mode as CupsMode, step);
            case "R": {
                const outcome = this.applyRods(minion, mode as TargetMode, step, waypoint);
                if (!waypoint) {
                    // A Chariot's second move may leave the piece its first one put in the void still there.
                    this.returnEvictedPieces([...this.board.entries()].map(([x, y]) => GnosticaBoard.coords2algebraic(x, y)).filter(cell => this.board.classify(cell) === "void"));
                }
                return outcome;
            }
            case "D":
                return this.applyDiscs(mode as TargetMode, step);
            case "S":
                return this.applySwords(mode as TargetMode, step);
        }
    }

    public validateSuitPrimitive(suitUid: MinorSuitUid, minion: IPieceRef, step: IStep, opts: PowerOpts): StepValidation {
        const mode = step.action === SUIT_VERBS[suitUid] ? step.mode : undefined;
        if (mode === undefined) {
            // The step's action doesn't spell this suit's verb (or names no target) - not something a well-formed move for this power can contain.
            return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "WRONG_STEP_ACTION" } };
        }
        switch (suitUid) {
            case "C":
                return this.validateCups(minion, mode as CupsMode, step, opts);
            case "R":
                return this.validateRods(minion, mode as TargetMode, step, opts);
            case "D":
                return this.validateDiscs(minion, mode as TargetMode, step, opts);
            case "S":
                return this.validateSwords(minion, mode as TargetMode, step, opts);
        }
    }

    // Cups - own <cell> <orientation> | enemy <cell> <victimRef> | new <cell> (<uid>|random)
    private applyCups(mode: CupsMode, step: IStep): IStepOutcome {
        switch (mode) {
            case "own": {
                // The creation's mandatory initial facing, possibly still carrying a trailing "?" - makes no difference to the piece created, so it's stripped the same way cmdPlace strips its own.
                const targetCell = step.atCell!;
                const orientationToken = step.direction!;
                const orientationStr = orientationToken.endsWith("?") ? orientationToken.slice(0, -1) : orientationToken;
                const orientation = orientationStr as Orientation;
                this.createOwn(targetCell, orientation);
                this.addBufferIfWasteland(targetCell);
                this.results.push({ type: "place", where: targetCell, how: "cups-own" });
                const created = this.board.get(targetCell)!.pieces;
                return { newMinion: { cell: targetCell, piece: created[created.length - 1].clone() }, softComplete: orientationToken.endsWith("?") };
            }
            case "enemy": {
                const targetCell = step.atCell!;
                const victimRef = step.targetPiece!;
                // victimRef is a full piece ref (#106) - validateCups already confirmed it names a piece at this cell, so it is trusted directly.
                const victim = this.resolvePieceRefTrusted(victimRef);
                const victimOwner = victim.piece.owner;
                this.takeFromStash(victimOwner, 1);
                this.board.get(victim.cell)!.add(new Piece(victimOwner, 1, this.getPiece(victim).orientation));
                this.results.push({ type: "place", where: targetCell, how: "cups-enemy", who: victimOwner });
                return {}; // the new piece belongs to the targeted enemy, not the acting player
            }
            case "new": {
                const targetCell = step.atCell!;
                const cardArg = step.card;
                if (step.drawn === true) {
                    this.hidden.push({ type: "territory", cell: targetCell });
                    return {};
                }
                this.board.createTerritory(targetCell, this.takeFromPile(cardArg!, this.hands[this.currplayer - 1]));
                this.results.push({ type: "place", where: targetCell, how: "territory", what: cardArg! });
                return this.cardValueByUid(cardArg!) === 2 ? { consumesRest: true } : {};
            }
        }
    }

    private validateCups(minion: IPieceRef, mode: CupsMode, step: IStep, opts: PowerOpts = {}): StepValidation {
        switch (mode) {
            case "own": {
                // A brand-new minion can't reasonably go unoriented - "U" is a real, always-legal choice, never auto-assigned but always REQUIRED as an explicit fact of creation.
                const targetCell = step.atCell!;
                // parseMove already guarantees a valid N/E/S/W/U (with or without the "?" marking a seeded default), so there's nothing left to validate about the facing.
                const minionErr = this.checkReach(minion, targetCell);
                if (minionErr) return minionErr;
                // A minion sitting on an isolated wasteland (not itself a territory)
                // can face a cell that's genuinely void - unlike movePiece, which
                // destroys a piece that lands in the void as a natural consequence of
                // relocating an EXISTING piece, there's no equivalent cleanup for a
                // brand-new piece, so it would otherwise just sit there forever,
                // invisible to every void-eviction path. Reject outright instead,
                // same as the territory case's own wasteland-only restriction.
                if (this.board.classify(targetCell) === "void") {
                    return { key: "apgames:validation.gnostica.TARGET_IS_VOID" };
                }
                // The target cell may be a genuinely untouched wasteland (no stored
                // CellContents object at all, since one is only ever created for a cell
                // that already has a card or a piece) - that's zero pieces there, not
                // an error. movePiece/hermitMovePiece already handle an
                // absent destination the same way; this mirrors them.
                const t = this.board.get(targetCell);
                const pieceCount = t?.pieces.length ?? 0;
                if (!opts.ignoreCapacity && pieceCount >= 3) {
                    return { key: "apgames:validation.gnostica.CELL_FULL" };
                }
                if (!opts.skipStashCheck && !this.hasStashAvailable(this.currplayer, 1)) {
                    return { key: "apgames:validation.gnostica.STASH_EMPTY", params: { playerNum: this.currplayer, size: 1 } };
                }
                return {};
            }
            case "enemy": {
                const targetCell = step.atCell!;
                const victimRef = step.targetPiece!;
                // victimRef is a full piece ref (#106), resolved board-wide, but Cups can only act on the SAME cell "at <cell>" already named - a ref elsewhere is rejected as "no victim there".
                const victimResult = this.resolvePieceRef(victimRef);
                if (victimResult.kind !== "ok") {
                    return this.invalidPieceRef(victimResult.kind, victimRef);
                }
                if (victimResult.ref.cell !== targetCell) {
                    return { key: "apgames:validation.gnostica.NO_VICTIM_THERE" };
                }
                const minionErr = this.checkReach(minion, victimResult.ref.cell);
                if (minionErr) return minionErr;
                const t = this.board.get(victimResult.ref.cell);
                const victim = victimResult.ref.piece;
                if (victim.owner === this.currplayer) {
                    return { key: "apgames:validation.gnostica.MUST_TARGET_ENEMY" };
                }
                if (!opts.ignoreCapacity && (t?.pieces.length ?? 0) >= 3) {
                    return { key: "apgames:validation.gnostica.CELL_FULL" };
                }
                if (!this.hasStashAvailable(victim.owner, 1)) {
                    return { key: "apgames:validation.gnostica.STASH_EMPTY", params: { playerNum: victim.owner, size: 1 } };
                }
                return {}; // the new piece belongs to the targeted enemy, not the acting player
            }
            case "new": {
                const targetCell = step.atCell!;
                const cardArg = step.card;
                // "drawn" is only honored when this card's step allows a random draw.
                const cardUid = step.drawn === true && opts.allowRandomDraw ? undefined : cardArg;
                const minionErr = this.checkReach(minion, targetCell);
                if (minionErr) return minionErr;
                if (this.board.classify(targetCell) !== "wasteland") {
                    return { key: "apgames:validation.gnostica.NOT_A_WASTELAND" };
                }
                if (this.hasEnemyPieces(targetCell, this.currplayer)) {
                    return { key: "apgames:validation.gnostica.CELL_HAS_ENEMY" };
                }
                if (opts.allowRandomDraw && cardUid === undefined) {
                    if (this.drawPile.length === 0 && this.discardPile.length === 0) {
                        return { key: "apgames:validation.gnostica.DRAW_PILE_EMPTY" };
                    }
                    return {};
                }
                if (cardUid === undefined) {
                    return { key: "apgames:validation.gnostica.CARD_UID_REQUIRED" };
                }
                if (!this.hands[this.currplayer - 1].includes(cardUid)) {
                    return { key: "apgames:validation.gnostica.NOT_IN_HAND", params: { uid: cardUid } };
                }
                const card = cardByUid(cardUid);
                // opts.allowRoyalty (the Sun's shortcut): a royalty card may stand in for creating a spot card and then growing it.
                if (cardPointValue(card) !== 1 && !(opts.allowRoyalty && cardPointValue(card) === 2)) {
                    return { key: "apgames:validation.gnostica.MUST_BE_SPOT_CARD" };
                }
                return {};
            }
        }
    }

    // Rods - piece <targetRef> <dist> [orientation] | tile <dist>
    private applyRods(minion: () => IPieceRef, mode: TargetMode, step: IStep, waypoint: boolean): IStepOutcome {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const dist = step.amount!;
                const orientationStr = step.direction;
                const target = this.resolvePieceRefTrusted(targetRef);
                const newOrientation = orientationStr as Orientation | undefined;
                const movedOwner = target.piece.owner;
                const actor = minion();
                // Named only when it stays put, so the render can ring it; a minion that moves itself is the moved piece.
                const by = GnosticaGame.samePiece(actor, target) ? undefined : `${actor.cell}.${actor.piece.id()}`;
                const destCell = this.cellBeyond(target.cell, actor.piece.orientation, dist);
                const what = this.getPipsFromRef(targetRef);
                // A final landing in the void destroys the piece; a Chariot's waypoint there leaves it standing for the next step.
                if (!waypoint && this.board.classify(destCell) === "void") {
                    this.returnToStash(target);
                    this.board.pruneIfEmpty(target.cell);
                    this.results.push({ type: "move", by, from: target.cell, to: destCell, what, how: "rod-void", who: movedOwner });
                    return { replacesMinion: target };
                }
                const moved = this.relocate(target, destCell, newOrientation);
                this.results.push({ type: "move", by, from: target.cell, to: destCell, what, how: "rod-piece", who: movedOwner });
                const landed = { cell: destCell, piece: moved.clone() };
                return movedOwner === this.currplayer
                    ? { newMinion: landed, replacesMinion: target, softComplete: orientationStr === undefined, movedToCell: destCell }
                    : { replacesMinion: target, movedToCell: destCell, producedPiece: landed };
            }
            case "tile": {
                const srcCell = step.targetCell!;
                const actor = minion();
                const to = this.cellBeyond(srcCell, actor.piece.orientation, step.amount!);
                // Pushing the card out can strand pieces left at the departure cell.
                this.returnEvictedPieces(this.board.pushTerritory(srcCell, to));
                this.results.push({ type: "move", by: `${actor.cell}.${actor.piece.id()}`, from: srcCell, to, how: "rod-tile" });
                return {};
            }
        }
    }

    private validateRods(minion: IPieceRef, mode: TargetMode, step: IStep, opts: PowerOpts = {}): StepValidation {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const dist = step.amount!;
                const targetResult = this.resolvePieceRef(targetRef);
                if (targetResult.kind !== "ok") {
                    return this.invalidPieceRef(targetResult.kind, targetRef);
                }
                return this.checkMovePiece(minion, targetResult.ref, dist, opts) ?? {};
            }
            case "tile":
                return this.checkMoveTerritory(minion, step.targetCell!, step.amount!) ?? {};
        }
    }

    // Discs - piece <targetRef> [orientation] | tile <cell> <newCardUid>
    private applyDiscs(mode: TargetMode, step: IStep): IStepOutcome {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const orientationStr = step.direction;
                const target = this.resolvePieceRefTrusted(targetRef);
                const newOrientation = orientationStr as Orientation | undefined;
                const { owner, size, orientation } = target.piece;
                const own = owner === this.currplayer;
                const grown = this.replacePiece(target, owner, (size + 1) as Pips, own && newOrientation !== undefined ? newOrientation : orientation);
                this.results.push({ type: "convert", what: `size ${size}`, into: `size ${size + 1}`, where: target.cell, who: owner });
                const produced = { cell: target.cell, piece: grown.clone() };
                // An enemy's grown piece isn't a minion, but a shortcut's second step must still act on it.
                return own ? { newMinion: produced, replacesMinion: target, softComplete: orientationStr === undefined } : { replacesMinion: target, producedPiece: produced };
            }
            case "tile": {
                const targetCell = step.targetCell!;
                const newCardUid = step.card!;
                const beforeUid = this.board.get(targetCell)!.card!.uid;
                const jumpsTwo = this.cardValueByUid(newCardUid) - this.board.get(targetCell)!.pointValue() === 2;
                const newCard = this.takeFromPile(newCardUid);
                this.discardPile.push(beforeUid);
                this.board.updateTerritory(targetCell, newCard);
                this.results.push({ type: "convert", what: beforeUid, into: newCardUid, where: targetCell });
                return jumpsTwo ? { consumesRest: true } : {};
            }
        }
    }

    private validateDiscs(minion: IPieceRef, mode: TargetMode, step: IStep, opts: PowerOpts = {}): StepValidation {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const targetResult = this.resolvePieceRef(targetRef);
                if (targetResult.kind !== "ok") {
                    return this.invalidPieceRef(targetResult.kind, targetRef);
                }
                const target = targetResult.ref;
                const minionErr = this.checkReachPiece(minion, target);
                if (minionErr) return minionErr;
                const targetPiece = target.piece;
                if (targetPiece.size >= 3) {
                    return { key: "apgames:validation.gnostica.ALREADY_MAX_SIZE" };
                }
                const grownSize = (targetPiece.size + 1) as Pips;
                if (!opts.skipStashCheck && !this.hasStashAvailable(targetPiece.owner, grownSize)) {
                    return { key: "apgames:validation.gnostica.STASH_EMPTY", params: { playerNum: targetPiece.owner, size: grownSize } };
                }
                return {};
            }
            case "tile": {
                const targetCell = step.targetCell!;
                const newCardUid = step.card!;
                const minionErr = this.checkReach(minion, targetCell);
                if (minionErr) return minionErr;
                if (this.hasEnemyPieces(targetCell, this.currplayer)) {
                    return { key: "apgames:validation.gnostica.CELL_HAS_ENEMY" };
                }
                const t = this.board.get(targetCell);
                const current = t?.pointValue() ?? 0;
                if (current === 0) {
                    return { key: "apgames:validation.gnostica.NOTHING_TO_GROW" };
                }
                if (!this.replacementCards(opts).includes(newCardUid)) {
                    return opts.replacementSource === "discard"
                        ? { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "NOT_IN_HAND_OR_DISCARD", uid: newCardUid } }
                        : { key: "apgames:validation.gnostica.NOT_IN_HAND", params: { uid: newCardUid } };
                }
                const newValue = this.cardValueByUid(newCardUid);
                const maxDelta = opts.skipLadder ? 2 : 1;
                if (newValue <= current || newValue > current + maxDelta) {
                    return { key: "apgames:validation.gnostica.BAD_GROWTH_VALUE", params: { current, newValue } };
                }
                return {};
            }
        }
    }

    // The value of a card by uid, for recognizing when a one-step shortcut was used.
    private cardValueByUid(uid: string): number {
        return cardPointValue(allCards().find(c => c.uid === uid)!);
    }

    // Death's shortcut lets one shrink stand for both of its swords, so a total larger than what's there is just a wipeout (a 4 acts as a 3).
    private effectiveShrink(amount: number, available: number, opts: PowerOpts): number {
        return opts.bothSwords === true && available > 0 ? Math.min(amount, available) : amount;
    }

    // Swords - piece <targetRef> <pips> [orientation] | tile <cell> <pips> [newCardUid]
    private applySwords(mode: TargetMode, step: IStep): IStepOutcome {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const orientationStr = step.direction;
                const target = this.resolvePieceRefTrusted(targetRef);
                const newOrientation = orientationStr as Orientation | undefined;
                const { owner, size, orientation } = target.piece;
                // Death's one shrink for both swords may exceed what the victim has: the excess is wasted.
                const pips = Math.min(step.amount!, size);
                if (pips === size) {
                    this.returnToStash(target);
                    this.board.pruneIfEmpty(target.cell);
                    this.results.push({ type: "destroy", where: target.cell, what: this.getPipsFromRef(targetRef), who: owner });
                    // Only a destroy frees a slot in the cell, which is what the Moon's capacity rule needs.
                    return { replacesMinion: target, destroyedAtCell: target.cell, shrunkBy: pips };
                }
                const own = owner === this.currplayer;
                const shrunk = this.replacePiece(target, owner, (size - pips) as Pips, own && newOrientation !== undefined ? newOrientation : orientation);
                this.results.push({ type: "convert", what: `size ${size}`, into: `size ${size - pips}`, where: target.cell, who: owner });
                return own
                    ? { newMinion: { cell: target.cell, piece: shrunk.clone() }, replacesMinion: target, softComplete: orientationStr === undefined, shrunkBy: pips }
                    : { replacesMinion: target, shrunkBy: pips };
            }
            case "tile": {
                const targetCell = step.targetCell!;
                const newCardUid = step.card;
                const t = this.board.get(targetCell)!;
                const beforeUid = t.card!.uid;
                const pips = Math.min(step.amount!, t.pointValue());
                // A replacement card means the territory survived, shrunk; with none it is destroyed.
                if (newCardUid === undefined) {
                    const evictions = this.board.destroyTerritory(targetCell);
                    this.discardPile.push(beforeUid);
                    this.returnEvictedPieces(evictions);
                    this.results.push({ type: "destroy", where: targetCell, what: beforeUid });
                } else {
                    const newCard = this.takeFromPile(newCardUid);
                    this.discardPile.push(beforeUid);
                    this.board.updateTerritory(targetCell, newCard);
                    this.results.push({ type: "convert", what: beforeUid, into: newCardUid, where: targetCell });
                }
                return { shrunkBy: pips };
            }
        }
    }

    private validateSwords(minion: IPieceRef, mode: TargetMode, step: IStep, opts: PowerOpts = {}): StepValidation {
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const targetResult = this.resolvePieceRef(targetRef);
                if (targetResult.kind !== "ok") {
                    return this.invalidPieceRef(targetResult.kind, targetRef);
                }
                const target = targetResult.ref;
                const targetPiece = target.piece;
                const pips = this.effectiveShrink(step.amount!, targetPiece.size, opts);
                const minionErr = this.checkReachPiece(minion, target);
                if (minionErr) return minionErr;
                const minionPiece = this.getPiece(minion);
                if (pips < 1 || pips > (opts.bothSwords ? minionPiece.size * 2 : minionPiece.size)) {
                    return { key: "apgames:validation.gnostica.BAD_DAMAGE", params: { size: minionPiece.size, pips } };
                }
                const resultSize = targetPiece.size - pips;
                if (resultSize < 0) {
                    return { key: "apgames:validation.gnostica.TOO_FEW_PIPS", params: { size: targetPiece.size, pips } };
                }
                if (resultSize > 0 && !this.hasStashAvailable(targetPiece.owner, resultSize as Pips)) {
                    return { key: "apgames:validation.gnostica.STASH_EMPTY", params: { playerNum: targetPiece.owner, size: resultSize } };
                }
                return {};
            }
            case "tile": {
                const targetCell = step.targetCell!;
                const newCardUid = step.card;
                const pips = this.effectiveShrink(step.amount!, this.board.get(targetCell)?.pointValue() ?? 0, opts);
                const minionErr = this.checkReach(minion, targetCell);
                if (minionErr) return minionErr;
                const minionPiece = this.getPiece(minion);
                if (this.hasEnemyPieces(targetCell, this.currplayer)) {
                    return { key: "apgames:validation.gnostica.CELL_HAS_ENEMY" };
                }
                if (pips < 1 || pips > (opts.bothSwords ? minionPiece.size * 2 : minionPiece.size)) {
                    return { key: "apgames:validation.gnostica.BAD_DAMAGE", params: { size: minionPiece.size, pips } };
                }
                const t = this.board.get(targetCell);
                const current = t?.pointValue() ?? 0;
                if (current === 0) {
                    return { key: "apgames:validation.gnostica.NOTHING_TO_ATTACK" };
                }
                const resultValue = current - pips;
                if (resultValue < 0) {
                    return { key: "apgames:validation.gnostica.TOO_FEW_PIPS_TERRITORY", params: { current, pips } };
                }
                if (resultValue === 0) {
                    if (newCardUid !== undefined) {
                        return { key: "apgames:validation.gnostica.DESTROYED_NEEDS_NO_CARD" };
                    }
                    return {};
                }
                if (newCardUid === undefined) {
                    return { key: "apgames:validation.gnostica.REPLACEMENT_CARD_REQUIRED" };
                }
                if (!this.replacementCards(opts).includes(newCardUid)) {
                    return opts.replacementSource === "discard"
                        ? { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "NOT_IN_HAND_OR_DISCARD", uid: newCardUid } }
                        : { key: "apgames:validation.gnostica.NOT_IN_HAND", params: { uid: newCardUid } };
                }
                const newValue = this.cardValueByUid(newCardUid);
                if (newValue !== resultValue) {
                    return { key: "apgames:validation.gnostica.BAD_SHRINK_VALUE", params: { current, newValue, pips } };
                }
                return {};
            }
        }
    }

    // orientMinion ("orient <ref> <facing>") turns the minion itself; orientAny (Devil, "with <ref> orient <target> <facing>") turns any piece. Same write either way.
    private applyOrient(minion: () => IPieceRef, step: IStep): IStepOutcome {
        const orientation = step.direction! as Orientation;
        const own = step.targetPiece === undefined || step.targetPiece.toLowerCase() === step.withPiece?.toLowerCase();
        const target = own ? minion() : this.resolvePieceRefTrusted(step.targetPiece!);
        const owner = this.getPiece(target).owner;
        this.getPiece(target).orientation = orientation;
        this.addBufferIfWasteland(target.cell);
        this.pushOrientResult(target, own ? this.pieceRefStr(target) : step.targetPiece!, orientation);
        const turned = target.piece.clone();
        turned.orientation = orientation;
        return own || owner === this.currplayer ? { newMinion: { cell: target.cell, piece: turned }, replacesMinion: target } : {};
    }

    public validateOrientMinion(minion: IPieceRef, step: IStep): StepValidation {
        // parseMove already rejects a non-single-letter direction for the standalone "orient" action (AMBIGUOUS_DIRECTION), so this is always a real N/E/S/W/U by now.
        const orientation = step.direction! as Orientation;
        // Same hard rejection as the standalone "orient" command's own ORIENT_NO_OP - reorienting IS the whole action here too, so a no-op achieves nothing.
        const currentPiece = minion.piece;
        
        if (currentPiece.orientation === orientation) {
            return { key: "apgames:validation.gnostica.ORIENT_NO_OP" };
        }
        return {};
    }

    public validateOrientAny(minion: IPieceRef, step: IStep): StepValidation {
        const targetRef = step.targetPiece!;
        const orientationStr = step.direction!;
        const targetResult = this.resolvePieceRef(targetRef);
        if (targetResult.kind !== "ok") {
            return this.invalidPieceRef(targetResult.kind, targetRef);
        }
        const target = targetResult.ref;
        // parseMove already rejects a non-single-letter direction for the standalone "orient" action (AMBIGUOUS_DIRECTION), so this is always a real N/E/S/W/U by now.
        const orientation = orientationStr as Orientation;
        const minionErr = this.checkReachPiece(minion, target);
        if (minionErr) return minionErr;
        // reorienting the target IS the whole action here too, so a no-op is hard-rejected.
        const currentPiece = target.piece;

        if (currentPiece.orientation === orientation) {
            return { key: "apgames:validation.gnostica.ORIENT_NO_OP" };
        }
        return {};
    }

    // Hierophant: <minionRef> <targetPieceRef> <seededFacing>["?"] [<reorientation>]
    private applyHierophantReplace(step: IStep): IStepOutcome {
        const targetRef = step.targetPiece!;
        const orientationToken = step.direction!;
        const target = this.resolvePieceRefTrusted(targetRef);
        const orientation = (orientationToken.endsWith("?") ? orientationToken.slice(0, -1) : orientationToken) as Orientation;
        const replaced = this.replacePiece(target, this.currplayer, target.piece.size, orientation);
        this.addBufferIfWasteland(target.cell);
        this.results.push({ type: "convert", what: this.getPipsFromRef(targetRef), into: `owner-${this.currplayer}`, where: target.cell, who: target.piece.owner });
        return { newMinion: { cell: target.cell, piece: replaced.clone() }, replacesMinion: target, softComplete: orientationToken.endsWith("?") };
    }

    // Orientation is mandatory but without a no-op check. The default is the captured piece's prior orientation.
    public validateHierophantReplace(minion: IPieceRef, step: IStep): StepValidation {
        const targetRef = step.targetPiece!;
        const orientationToken = step.direction;
        const targetResult = this.resolvePieceRef(targetRef);
        if (targetResult.kind !== "ok") {
            return this.invalidPieceRef(targetResult.kind, targetRef);
        }
        const target = targetResult.ref;
        if (orientationToken === undefined) {
            return { key: "apgames:validation.gnostica.BAD_ORIENTATION", params: { orientation: orientationToken } };
        }
        // parseMove already guarantees a valid N/E/S/W/U (with or without a "?" marking the click handler's seeded default), so there's nothing left to validate about the facing.
        const minionErr = this.checkReachPiece(minion, target);
        if (minionErr) return minionErr;
        const targetPiece = target.piece;
        // Replacing your own piece with another of your own is a no-op forbidden by the "meaningful step" rule (#49); skipping the step stays legal.
        if (targetPiece.owner === this.currplayer) {
            return { key: "apgames:validation.gnostica.HIEROPHANT_MUST_TARGET_ENEMY" };
        }
        if (!this.hasStashAvailable(this.currplayer, targetPiece.size)) {
            return { key: "apgames:validation.gnostica.STASH_EMPTY", params: { playerNum: this.currplayer, size: targetPiece.size } };
        }
        return {};
    }

    // Hermit - <minionRef> fly <targetPieceRef> to <destCell> [orient <direction>] | <minionRef> fly <cardUid> to <destCell>
    private applyHermitStep(step: IStep): IStepOutcome {
        const mode = step.mode as TargetMode;
        const destCell = step.targetCell!;
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const target = this.resolvePieceRefTrusted(targetRef);
                const owner = target.piece.owner;
                const moved = this.relocate(target, destCell, step.direction as Orientation | undefined);
                this.results.push({ type: "move", from: target.cell, to: destCell, what: this.getPipsFromRef(targetRef), how: "hermit-piece", who: owner });
                return owner === this.currplayer ? { newMinion: { cell: destCell, piece: moved.clone() }, replacesMinion: target } : { replacesMinion: target };
            }
            case "tile": {
                const targetCell = this.resolveTileCard(step.card)!;
                this.returnEvictedPieces(this.board.pushTerritory(targetCell, destCell));
                this.results.push({ type: "move", from: targetCell, to: destCell, how: "hermit-tile" });
                return {};
            }
        }
    }

    public validateHermitStep(minion: IPieceRef, step: IStep): StepValidation {
        const mode = step.mode as TargetMode;
        const destCell = step.targetCell!;
        switch (mode) {
            case "piece": {
                const targetRef = step.targetPiece!;
                const targetResult = this.resolvePieceRef(targetRef);
                if (targetResult.kind !== "ok") {
                    return this.invalidPieceRef(targetResult.kind, targetRef);
                }
                const target = targetResult.ref;
                // parseMove now rejects a non-single-letter direction here too (AMBIGUOUS_DIRECTION), so step.direction is always a real N/E/S/W/U (or absent) by now.
                const minionErr = this.checkReachPiece(minion, target);
                if (minionErr) return minionErr;
                if (this.board.classify(destCell) === "void") {
                    return { key: "apgames:validation.gnostica.CANT_END_IN_VOID" };
                }
                const destT = this.board.get(destCell);
                if (destT !== undefined && destT.pieces.length > 0) {
                    return { key: "apgames:validation.gnostica.HERMIT_NEEDS_EMPTY" };
                }
                return {};
            }
            case "tile": {
                const targetCell = this.resolveTileCard(step.card);
                if (targetCell === undefined) {
                    return { key: "apgames:validation.gnostica.NO_SUCH_TILE", params: { card: step.card } };
                }
                const minionErr = this.checkReach(minion, targetCell);
                if (minionErr) return minionErr;
                if (this.hasEnemyPieces(targetCell, this.currplayer)) {
                    return { key: "apgames:validation.gnostica.CELL_HAS_ENEMY" };
                }
                if (this.board.classify(destCell) !== "wasteland") {
                    return { key: "apgames:validation.gnostica.PUSH_NEEDS_WASTELAND" };
                }
                if (this.hasEnemyPieces(destCell, this.currplayer)) {
                    return { key: "apgames:validation.gnostica.DESTINATION_HAS_ENEMY" };
                }
                return {};
            }
        }
    }

    public validateTradeHands(minion: IPieceRef, step: IStep): StepValidation {
        const targetRef = step.targetPiece!;
        const targetResult = this.resolvePieceRef(targetRef);
        if (targetResult.kind !== "ok") {
            return this.invalidPieceRef(targetResult.kind, targetRef);
        }
        const target = targetResult.ref;
        const minionErr = this.checkReachPiece(minion, target);
        if (minionErr) return minionErr;
        const targetPiece = target.piece;
        // Swapping hands with yourself is a no-op forbidden by the "meaningful step" rule (#49); skipping the step stays legal.
        if (targetPiece.owner === this.currplayer) {
            return { key: "apgames:validation.gnostica.TRADEHANDS_MUST_TARGET_ENEMY" };
        }
        return {};
    }

    public validateJudgementDraw(minion: IPieceRef, step: IStep): PowerFailure | undefined {
        const uids = step.cardList ?? [];
        const maxDraw = judgementDrawRoom(minion.piece.size, this.hands[this.currplayer - 1].length);
        if (uids.length > maxDraw) {
            return { key: "apgames:validation.gnostica.TOO_MANY_TO_DRAW", params: { maxDraw, requested: uids.length } };
        }
        const uid = uids.find((u, i) => !this.discardPile.includes(u) || uids.indexOf(u) !== i);
        if (uid !== undefined) {
            return { key: "apgames:validation.gnostica.INVALID_MOVE", params: { reason: "NOT_IN_DISCARD", uid } };
        }
        return undefined;
    }

    // World: <chosenUid> - the minionRef itself is already stripped/resolved by applyPowerStep's own pre-switch logic, same as every other special.
    private validateWorldChoosePower(chosenUid: string): PowerFailure | undefined {
        const present = [...this.board.entries()].some(([, , t]) =>
            t.card !== undefined && t.card.major && t.card.uid === chosenUid);
        if (!present) {
            return { key: "apgames:validation.gnostica.NO_SUCH_MAJOR_ON_BOARD", params: { uid: chosenUid } };
        }
        return undefined;
    }

    // Turn order / scoring / win-elimination.  Player always rotates, even on the move that just ended the game.
    private nextPlayer(): void {
        const order = this.variants.includes("bidding")
            ? this.turnOrder
            : [...Array(this.numplayers)].map((_, i) => (i + 1) as playerid);
        const pos = order.indexOf(this.currplayer);
        let next = pos;
        do {
            next = (next + 1) % order.length;
        } while (this.eliminated.includes(order[next]) && order[next] !== this.currplayer);
        this.currplayer = order[next];
    }

    // Stay open while a continuation is still owed, even if currplayer has cycled back to the round opener - otherwise the inherited close check would false-positive-close it early.
    protected shouldCloseRound(roundPlies: IGamePly[], stackIndex: number): boolean {
        if ((this.stack[stackIndex].continued ?? []).length > 0) {
            return false;
        }
        return super.shouldCloseRound(roundPlies, stackIndex);
    }

    // A card is unique, so its legend key needs no location; every hidden card shares the one face-down key.
    // A major arcana card's name as a caption, which the renderer holds to 8 characters.
    private static cardCaption(card: TarotCard): string {
        const short: Record<string, string> = { "02": "H.Priest", "05": "Hieroph.", "10": "Wheel", "12": "Hanged", "14": "Temper.", "20": "Judgment" };
        return short[card.uid] ?? card.name.replace(/^The /, "");
    }

    private static cardKey(uid: string): string {
        return uid === UNREVEALED_UID ? "cUNKNOWN" : `c${uid}`;
    }

    private static cardKeyUid(piece: string): string | undefined {
        return /^c[^_]+$/.test(piece) ? piece.slice(1) : undefined;
    }

    // Sort cards by their index in allCards.
    private static handSortKey(uid: string): number {
        const card = allCards().find(c => c.uid === uid);
        return card === undefined ? 100 : allCards().indexOf(card);
    }

    // Cards for render() to highlight in the CURRENT player's hand: the ones drawn at the end of their last turn, until they start building THIS turn's move, then any that move picks.
    private highlightedHandUids(player: playerid): string[] {
        const drawn = this.cardsDrawn[player - 1] || 0;
        if (player !== this.currplayer) {
            return [];
        }
        if (this.preview?.head !== undefined || drawn === 0) {
            return this.preview?.pickedCards ?? [];
        }
        return this.hands[player - 1].slice(-drawn);
    }

    public scoreFor(player: playerid): number {
        let total = 0;
        for (const [, , t] of this.board.entries()) {
            if (t.isUncontestedBy(player)) {
                total += t.pointValue();
            }
        }
        return total;
    }

    public getPlayerScore(player: number): number {
        return this.scoreFor(player as playerid);
    }

    public sidebarScores(): IScores[] {
        const scores: number[] = [];
        for (let p = 1; p <= this.numplayers; p++) {
            scores.push(this.scoreFor(p as playerid));
        }
        return [
            { name: i18next.t("apgames:status.SCORES"), scores },
        ];
    }

    // The rule is that an eliminated player discards their hand.  A decision: Pieces are returned to stash.
    private eliminatePlayer(player: playerid): void {
        for (const [x, y, t] of this.board.entries()) {
            const cell = GnosticaBoard.coords2algebraic(x, y);
            for (const piece of t.pieces.filter(p => p.owner === player)) {
                this.returnToStash({ cell, piece });
            }
            this.board.pruneIfEmpty(cell);
        }
        this.discardPile.push(...this.hands[player - 1]);
        this.discarded.push(...this.hands[player - 1]);
        this.hands[player - 1] = [];
        this.eliminated.push(player);
        this.results.push({ type: "eliminated", who: player.toString() });
    }

    protected checkEOG(): GnosticaGame {
        // Not explicit in the rules text, but if elimination ever leaves only one player standing, he wins.
        if (this.eliminated.length === this.numplayers - 1) {
            this.gameover = true;
            const playarray = [...Array(this.numplayers)].map((_, index) => index + 1) as playerid[];
            this.winner = playarray.filter(item => ! this.eliminated.includes(item));
        }
        // Destroying the last territory leaves nothing to play on, whatever pieces are stranded in the wasteland.
        if (![...this.board.entries()].some(([, , t]) => t.card !== undefined)) {
            this.gameover = true;
            this.winner = [];
        }
        //Otherwise, gameover is set with a winner outside of checkEOG.
        
        if (this.gameover) {
            this.results.push({ type: "eog" });
            this.results.push({ type: "winners", players: [...this.winner] });
        }
        return this;
    }

    // randomMove() and its supporting builders now live in gnostica/randomMove.ts (#84) - this is just a thin stub calling generateRandomMove().
    public randomMove(): string {
        return generateRandomMove(this);
    }

    // A disposable copy for applying steps onto, without the full-history serialization clone() pays - nothing here reads earlier stack entries.
    private scratchClone(): GnosticaGame {
        const raw = this.state();
        raw.stack = [this.moveState()];
        return new GnosticaGame(JSON.stringify(raw, replacer));
    }

    // Each frame of a 2+-step chain holds the board before a step and shows the results of the step that led to it; the live state comes last and alone carries the hands, pools and buttons.
    public render(opts?: IRenderOpts): APRenderRep[] {
        const displays = this.resolveActiveDisplays(opts);

        // A chain wraps each step's results into a _group entry; whatever else the move did (a "use", a declaration) goes with the last rep.
        const groups = this.results.filter((r): r is Extract<APMoveResult, { type: "_group" }> => r.type === "_group");
        const ungrouped = this.results.filter(r => r.type !== "_group");

        const discardLabel = this.neutralAreaLabel("apgames:validation.gnostica.LABEL_DISCARDS");
        const strokeColour = {
            func: "flatten" as const,
            fg: "_context_strokes",
            bg: "_context_board",
            opacity: 0,
        };

        // Built once and edited per frame: a card's face depends on where it is in the frame, so every frame assigns the cards it shows afresh.
        const legend: ILegendObj = { ["cUNKNOWN"]: GnosticaGame.markerStack([{
            name: "piece-square-borderless",
            colour: {
                func: "flatten",
                fg: "_context_fill",
                bg: "_context_background",
                opacity: 0.5,
            },
        }])};
                                   
        const faces = new Map<string, string>();

        const renders: APRenderRep[] = [];
        // We need to look at each frame, and then finally the live state.
        for (let i = 0; i <= this.frames.length; i++) {
            const last = i === this.frames.length;
            const board = last ? this.board : new GnosticaBoard(this.frames[i].board);
            const results: APMoveResult[] = i > 0 && groups[i - 1] !== undefined ? [...groups[i - 1].results] : [];
            if (last) {
                results.push(...ungrouped);
            }

            const { minX, maxX, minY, maxY } = this.renderWindow(board);
            const width = maxX - minX + 1;
            const height = maxY - minY + 1;

            // Every void cell is the bare "-" with no legend entry or clickable region - a wasteland piece facing into one gets a `buffer` area instead, not a click target baked into the grid.
            const rings = this.ringsFromResults(results, board);
            const pieceRows = this.buildPieceRows(board, { minX, maxX, minY, maxY }, legend, last ? new Map([...rings, ...(this.preview?.rings ?? [])]) : rings, this.destroyedCells(results));
            const markers = this.buildTerritoryMarkers(board, { minX, minY }, displays, legend, faces);

            const columnLabels: string[] = [];
            for (let x = minX; x <= maxX; x++) {
                // coords2algebraic(x, 0) always ends in the literal digit "0" - strip it to get just this column's letter(s).
                columnLabels.push(GnosticaBoard.coords2algebraic(x, 0).slice(0, -1));
            }
            // The renderer pairs rowLabels[i] with pieceRows[N-1-i] (mirrored), so rowLabels is built bottom-first for the label to land on the right row. Matches Knight Line's own .reverse().
            const rowLabels: string[] = [];
            for (let y = maxY; y >= minY; y--) {
                rowLabels.push((y === 0 ? 0 : -y).toString());
            }

            const areas: (AreaPieces | AreaButtonBar | AreaKey)[] = [];
            if (!last) {
                // The discard pile is always face-up/public - the one non-board area worth reconstructing for an earlier frame; no "just discarded" tinting since that's a live-only concept.
                const discardArea = this.buildAreaFromSummary(
                    displays,
                    this.frames[i].discardSummary, legend, faces, discardLabel
                );
                if (discardArea !== undefined) {
                    areas.push(discardArea);
                }
            } else {
                // One area per player's hand, full-size (non-spaced) card faces.
                for (let p = 1; p <= this.numplayers; p++) {
                    const hand = this.hands[p - 1].slice() ?? [];
                    if (hand.length === 0) {
                        continue;
                    }
                    //Hand sorting is now done in the render only.
                    hand.sort((a, b) => GnosticaGame.handSortKey(a) - GnosticaGame.handSortKey(b));
                    const highlighted = this.highlightedHandUids(p as playerid);
                    const handKeys: (string | PiecesAreaLabeledPiece)[] = [];
                    for (const uid of hand) {
                        const card = allCards().find(c => c.uid === uid);
                        if (card === undefined) {
                            handKeys.push(GnosticaGame.cardKey(UNREVEALED_UID));
                            continue;
                        }
                        // A card just added to hand, or picked from it to bid, gets its face tinted so it's easy to spot regardless of sort order.
                        const isNew = highlighted.includes(uid);
                        const key = GnosticaGame.cardKey(uid);
                        GnosticaGame.setCardFace(legend, faces, key, `full|${isNew}`, () => this.buildCardFace(displays, card, false, 0, isNew ? { background: MUTED_FILL } : {}));
                        handKeys.push(card.major && displays.includes("card-names") ? { piece: key, text: GnosticaGame.cardCaption(card) } : key);
                    }
                    areas.push({
                        type: "pieces",
                        pieces: handKeys as [string | PiecesAreaLabeledPiece, ...(string | PiecesAreaLabeledPiece)[]],
                        label: this.seatAreaLabel(p, this.lastTurner === p ? "apgames:validation.gnostica.LABEL_HAND_DECLARER" : "apgames:validation.gnostica.LABEL_HAND"),
                        // Names are wider than the cards, so the cards stand further apart to fit them.
                        spacing: displays.includes("card-names") ? 0.75 : 0.25,
                        width: 6,
                        ownerMark: p,
                    });
                }

                // The "bidding" variant's shared pool - every card revealed by the opening bid procedure, available for anyone to redraw; fully public, no redaction needed.
                if (this.biddingPool !== undefined && this.biddingPool.length > 0) {
                    const poolKeys: string[] = [];
                    for (const uid of this.biddingPool) {
                        const card = allCards().find(c => c.uid === uid)!;
                        const key = GnosticaGame.cardKey(uid);
                        GnosticaGame.setCardFace(legend, faces, key, "full|false", () => this.buildCardFace(displays, card, false));
                        poolKeys.push(key);
                    }
                    areas.push({
                        type: "pieces",
                        pieces: poolKeys as [string, ...string[]],
                        label: this.neutralAreaLabel("apgames:validation.gnostica.LABEL_BIDDING_POOL"),
                        spacing: 0.25,
                        width: 6,
                    });
                }

                // The declaration round banner: once a declaration is committed, but not in the turn it is made (when it is still staged in `continued`).
                if (this.lastTurner !== undefined) {
                    legend.Warning = [
                        { name: "piece-borderless", colour: "_context_background" },
                        { text: "\u{26A0}", colour: "#f00", orientation: "vertical" },
                    ];
                    areas.push({
                        type: "pieces",
                        pieces: ["Warning"],
                        label: this.neutralAreaLabel("apgames:validation.gnostica.LABEL_WARNING"),
                        spacing: 0.25,
                        width: 1,
                    });
                }

                // The literal drawPile array isn't used for the draw-pile summary - "what's left to draw" is computed by elimination: every card in the full deck not visible somewhere else.
                const drawArea = this.buildAreaFromSummary(
                    displays,
                    this.summarizeDiscardPile(this.unseenCardUids()), legend, faces, this.neutralAreaLabel("apgames:validation.gnostica.LABEL_DECK"), [], "deck_"
                );
                if (drawArea !== undefined) {
                    areas.push(drawArea);
                }
                // The discard pile is always face-up/public, unlike hands or the draw pile, so its contents are read directly.
                const discardArea = this.buildAreaFromSummary(
                    displays,
                    this.summarizeDiscardPile(this.discardPile), legend, faces, discardLabel, this.discarded
                );
                if (discardArea !== undefined) {
                    areas.push(discardArea);
                }

                // Shown whenever it has real content: a bidding game always has turn order to show (any player count - even at 2 players,
                // "you, then them" is still worth confirming once icon rows can share the same key), and any game can have icon rows once a
                // card is actively mid-build this turn, bidding or not.
                const list: AreaKey["list"] = [];
                if (this.variants.includes("bidding")) {
                    this.turnOrder.forEach((p, place) => {
                        const key = `turnorder_p${p}`;
                        if (!(key in legend)) {
                            legend[key] = { name: "pyramid-up-small", colour: p };
                        }
                        list.push({ piece: key, name: GnosticaGame.ordinal(place + 1) });
                    });
                }
                const keyCard = this.preview !== undefined ? this.preview.keyCard : this.keyCard(this.resumeMove());
                const activeCard = allCards().find(c => c.uid === keyCard);
                if (activeCard !== undefined) {
                    const names = this.resolveCardDef(activeCard.uid).powers.map(power =>
                        "primitive" in power ? power.primitive[0].toUpperCase() + power.primitive.slice(1) : SPECIAL_POWER_NAMES[power.special]);
                    for (const [i, mark] of this.cardMarks(displays, activeCard).entries()) {
                        // Keys end up as literal DOM ids, so a uid's "+" or "?" can't appear in one.
                        const key = `activecard_${[...mark].map(c => c.charCodeAt(0).toString(16)).join("_")}`;
                        if (!(key in legend)) {
                            // Circle-backed, matching every other place these icons appear (buildCardFace's own pushCircle) - a bare
                            // icon glyph alone reads too thin/low-contrast next to the turn-order rows' own solid pyramids.
                            legend[key] = displays.includes("letters")
                                ? [this.markText(mark, 0.6)]
                                : displays.includes("circles")
                                    ? [{ name: "piece", colour: "_context_board" }, { name: mark, scale: 0.5 }]
                                    : [{ name: mark, scale: 0.8 }];
                        }
                        list.push({ piece: key, name: displays.includes("power-names") ? names[i] : "" });
                    }
                }
                if (list.length > 0) {
                    // "left", not "right" - the action button bar already owns the right side, and the two don't stack cleanly on the same side.
                    areas.push({ type: "key", list, position: "left", height: 0.4, clickable: false });
                }

                // The top-level turn choice as buttons rather than inferring intent from board clicks alone.
                // A greyed or crossed-out button must not act when clicked, so it gets a value no handler recognizes.
                const actionButtons = (this.preview ?? this.buildPreview(this.parseMove(""))).bar;
                for (const button of actionButtons) {
                    if (button.glyph?.startsWith("buttonpiece_") && !(button.glyph in legend)) {
                        legend[button.glyph] = this.pyramidGlyph(Piece.deserialize(button.glyph.slice("buttonpiece_".length)));
                    } else if (button.glyph?.startsWith("buttonsuit_") && !(button.glyph in legend)) {
                        legend[button.glyph] = { name: suits.find(suit => suit.uid === button.glyph!.slice("buttonsuit_".length))!.glyph! };
                    } else if (button.glyph?.startsWith("buttonpower_") && !(button.glyph in legend)) {
                        legend[button.glyph] = { name: POWERS[button.glyph.slice("buttonpower_".length) as SpecialPower].icon };
                    }
                }
                if (actionButtons.length > 0) {
                    areas.push({ type: "buttonBar", position: "right", buttons: actionButtons as [ButtonBarButton, ...ButtonBarButton[]] });
                }
            }

            const rep: APRenderRep = {
                renderer: "stacking-offset",
                // A click on a pyramid reports its stack index, which handleClick would take for a legend piece; cells are what we want clicked.
                options: ["no-piece-click"],
                board: {
                    style: "squares",
                    stackOffset: 0,
                    width,
                    height,
                    columnLabels,
                    rowLabels,
                    strokeColour,
                    buffer: !last || this.buffers.length === 0 ? undefined : {
                        separated: true,
                        width: 0.2,
                        pattern: "dots",
                        show: [...this.buffers] as ("N" | "E" | "S" | "W")[],
                    },
                    markers,
                },
                legend: { ...legend },
                pieces: pieceRows as [string[][], ...string[][][]],
                areas: areas.length > 0 ? areas : undefined,
            };

            const annotations: NonNullable<APRenderRep["annotations"]> = [];
            for (const r of results) {
                // A created piece is ringed instead; only a created territory outlines its cell.
                if (r.type === "place" && r.where !== undefined && r.how === "territory") {
                    const [x, y] = GnosticaBoard.algebraic2coords(r.where);
                    annotations.push({ type: "enter", targets: [{ row: y - minY, col: x - minX }] });
                } else if (r.type === "move" && r.from !== undefined && r.to !== undefined) {
                    // A push into the void ends outside the window, and a Chariot's return from it starts there, so the arrow is cut off at the edge.
                    const [from, to] = [r.from, r.to].map(cell => {
                        const [x, y] = GnosticaBoard.algebraic2coords(cell);
                        return { row: Math.min(Math.max(y - minY, 0), height - 1), col: Math.min(Math.max(x - minX, 0), width - 1) };
                    });
                    annotations.push({ type: "move", targets: [from, to] });
                }
            }
            if (last) {
                for (const cell of this.preview?.pickCells ?? []) {
                    const [x, y] = cell.split(",").map(Number);
                    // A click may reach into the void past the drawn window, where there is no cell to mark.
                    if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
                        annotations.push({ type: "enter", targets: [{ row: y - minY, col: x - minX }] });
                    }
                }
            }
            if (annotations.length > 0) {
                rep.annotations = annotations;
            }

            renders.push(rep);
        }
        return renders;
    }

    // The cards nobody can see, which is to say the draw pile.
    private unseenCardUids(): string[] {
        // Every card whose identity is definitively known to the viewer: the board, discards, the bidding pool, and known hands.
        const visible = [
            ...[...this.board.entries()].flatMap(([, , t]) => t.card === undefined ? [] : [t.card.uid]),
            ...this.discardPile,
            ...(this.biddingPool ?? []),
            ...this.hands.flat().filter(uid => uid !== ""),
        ];
        return this.deckCards().filter(c => !visible.includes(c.uid)).map(c => c.uid);
    }

    // The deck this game is played with: the standard one, plus as many extra court ranks as the variant adds, from Z back toward U.
    private deckCards(): TarotCard[] {
        const added = Number(this.variants.find(v => v.startsWith("courts-"))?.slice("courts-".length) ?? 0);
        const leftOut = extraCourtRanks.slice(added).map(rank => rank.uid);
        return allCards().filter(c => c.major || !leftOut.includes(c.rank.uid));
    }

    // The abbreviation FrameState.discardSummary itself stores: majors by uid, minors by suit and spot/royal count.
    private summarizeDiscardPile(uids: string[]): DiscardSummary {
        const majorUids: string[] = [];
        const counts = new Map<string, number>();
        for (const uid of uids) {
            const card = allCards().find(c => c.uid === uid);
            if (card === undefined) {
                continue;
            }
            if (card.major) {
                majorUids.push(uid);
            } else {
                const bucket = `${card.suit.uid}_${card.court ? "royal" : "spot"}`;
                counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
            }
        }
        return { majorUids, counts };
    }

    // Summary code because draw/discard piles can be large. Minors summarize as one token per (suit, spot-or-royalty) bucket with a count; majors are shown individually. `newUids` are shaded as just added.
    // `prefix` keeps the deck's buckets from being clicked as the discard pile's.
    private buildAreaFromSummary(
        displays: string[], summary: DiscardSummary, legend: { [k: string]: Glyph | [Glyph, ...Glyph[]] }, faces: Map<string, string>, label: StructuredRenderLabel,
        newUids: string[] = [], prefix = "",
    ): AreaPieces | undefined {
        const newBuckets = new Set<string>();
        for (const uid of newUids) {
            const card = allCards().find(c => c.uid === uid);
            if (card !== undefined && !card.major) {
                newBuckets.add(`${card.suit.uid}_${card.court ? "royal" : "spot"}`);
            }
        }
        const pieces: string[] = [];
        for (const suit of suits) {
            for (const category of ["spot", "royal"] as const) {
                const bucket = `${suit.uid}_${category}`;
                const count = summary.counts.get(bucket);
                if (count === undefined) {
                    continue;
                }
                // A representative rank uses the usual card layout; only the background and the rank-corner text (a count, not a real rank) are overridden.
                const representativeRank = ranks.find(r => r.court === (category === "royal"))!;
                const representative = new Card({ name: `${representativeRank.name} of ${suit.name}`, rank: representativeRank, suit, major: false });
                const key = `${prefix}${bucket}_${count}${newBuckets.has(bucket) ? "_shaded" : ""}`;
                if (!(key in legend)) {
                    legend[key] = this.buildCardFace(displays, representative, false, 0, {
                        borderless: true,
                        rankText: `${count}x`,
                        ...(newBuckets.has(bucket) ? { background: MUTED_FILL } : {}),
                    }) as [Glyph, ...Glyph[]];
                }
                pieces.push(key);
            }
        }
        for (const uid of summary.majorUids.sort()) {
            const isNew = newUids.includes(uid);
            const key = GnosticaGame.cardKey(uid);
            GnosticaGame.setCardFace(legend, faces, key, `full|${isNew}`, () => this.buildCardFace(displays, allCards().find(c => c.uid === uid)!, false, 0, isNew ? { background: MUTED_FILL } : {}));
            pieces.push(key);
        }
        if (pieces.length === 0) {
            return undefined;
        }
        // Tighter and wider than the default auto-wrap; there's no more than ~30 distinct tokens (8 buckets + 22 majors) to display.
        return { type: "pieces", pieces: pieces as [string, ...string[]], label, spacing: 0.25, width: 10 };
    }

    // The pieces a move's results name, ringed like the live preview does: each target solid, and a Rods move's own minion dashed.
    private ringsFromResults(results: APMoveResult[], board: GnosticaBoard): Map<string, "minion" | "target"> {
        const rings = new Map<string, "minion" | "target">();
        // The last match, since a piece that moved or changed hands is added to the end of its cell.
        const ring = (cell: string, kind: "minion" | "target", match: (p: Piece) => boolean) => {
            const i = (board.get(cell)?.pieces ?? []).map(match).lastIndexOf(true);
            const key = `${cell},${i}`;
            if (i >= 0 && (kind === "target" || !rings.has(key))) {
                rings.set(key, kind);
            }
        };
        for (const r of results) {
            switch (r.type) {
                case "move": {
                    if (r.by !== undefined) {
                        const [cell, id] = r.by.split(".");
                        ring(cell, "minion", p => p.id() === id);
                    }
                    if (r.how === "rod-piece" || r.how === "hermit-piece") {
                        ring(r.to!, "target", p => p.owner === r.who && p.size === Number(r.what));
                    }
                    break;
                }
                case "convert":
                    if (r.into!.startsWith("size ")) {
                        ring(r.where!, "target", p => p.owner === r.who && p.size === Number(r.into!.slice(5)));
                    } else if (r.into!.startsWith("owner-")) {
                        ring(r.where!, "target", p => p.owner === Number(r.into!.slice(6)) && p.size === Number(r.what));
                    }
                    break;
                case "orient":
                    ring(r.where!, "target", p => p.owner === r.who && p.size === Number(r.what) && p.orientation === r.facing);
                    break;
                case "place":
                    // A new piece joins the end of its cell.
                    if (r.where !== undefined && r.how !== "territory") {
                        ring(r.where, "target", () => true);
                    }
                    break;
            }
        }
        return rings;
    }

    // The cells a move destroyed a piece in: a Swords destroy names the cell, and a Rods push into the void the cell the piece left.
    private destroyedCells(results: APMoveResult[]): string[] {
        const cells: string[] = [];
        for (const r of results) {
            const cell = r.type === "destroy" && r.who !== undefined ? r.where : r.type === "move" && r.how === "rod-void" ? r.from : undefined;
            if (cell !== undefined) {
                const [x, y] = GnosticaBoard.algebraic2coords(cell);
                cells.push(`${x},${y}`);
            }
        }
        return cells;
    }

    // The cells ("x,y") where a click changes the move.
    private static choiceCells(choices: IStepChoices, current: string): string[] {
        return [...choices.moves]
            .filter(([key, move]) => key.startsWith("cell:") && key !== choices.noTurn && (typeof move === "string" ? move !== current : move.valid))
            .map(([key]) => xy(key.slice("cell:".length)).join(","));
    }

    // The pieces to ring in a live preview: the step's minion (or every candidate while it's still ambiguous which one is meant), and the target piece once picked, which wins on a self-target.
    private previewRings(parsed: IParsedMove, pending: IPendingStep | undefined): Map<string, "minion" | "target"> {
        const rings = new Map<string, "minion" | "target">();
        const ringIfThere = (m: IPieceRef, kind: "minion" | "target") => {
            const at = this.pieceIndex(m);
            if (at >= 0) {
                rings.set(`${m.cell},${at}`, kind);
            }
        };
        if (parsed.head?.toLowerCase() === "orient") {
            const chosen = parsed.steps[0]?.targetPiece;
            if (chosen === undefined) {
                // Orient can turn any of the player's pieces, wherever they stand.
                for (const [x, y] of this.board.entries()) {
                    this.piecesOwnedAt(GnosticaBoard.coords2algebraic(x, y)).forEach(m => ringIfThere(m, "minion"));
                }
            } else if (parsed.steps[0].direction === undefined) {
                // A bare cell holding several of the player's pieces hasn't picked one yet.
                const resolved = this.resolvePieceRef(chosen);
                if (resolved.kind === "ok" && (chosen.includes(".") || !this.resolveStepMinion(undefined, this.piecesOwnedAt(chosen)).ambiguous)) {
                    ringIfThere(resolved.ref, "target");
                }
            }
            return rings;
        }
        // A step that destroyed the last minion leaves nothing to ring.
        if (pending === undefined || pending.minions.length === 0) {
            return rings;
        }
        for (const m of pending.minionAmbiguous ? pending.minionCandidates : [pending.minion]) {
            ringIfThere(m, "minion");
        }
        const target = pending.istep.targetPiece === undefined ? undefined : pending.game.resolvePieceRef(pending.istep.targetPiece);
        if (target?.kind === "ok") {
            ringIfThere(target.ref, "target");
        }
        return rings;
    }

    // The board grid as two layers: a glyph marker for each card (and each wasteland), and in the pieces layer one legend entry per distinct set of pieces in a cell.
    // Cards are unique, so each card's legend entry is built for its one cell. Every other cell is the bare "-".
    private buildTerritoryMarkers(
        board: GnosticaBoard, win: { minX: number; minY: number }, displays: string[],
        legend: { [k: string]: Glyph | [Glyph, ...Glyph[]] }, faces: Map<string, string>,
    ): (MarkerOutline | MarkerGlyph)[] {
        const pointAt = (x: number, y: number) => ({ row: y - win.minY, col: x - win.minX });
        const markers: (MarkerOutline | MarkerGlyph)[] = [];
        const wastelands = new Map<string, { row: number; col: number }>();
        for (const [x, y, t] of board.entries()) {
            if (t.card === undefined) {
                continue;
            }
            const key = GnosticaGame.cardKey(t.cardUid!);
            const players = t.playersPresent();
            const owner = players.size === 1 ? [...players][0] : 0;
            const dontSpace = displays.includes("larger-cards") && players.size === 0;
            if (t.cardUid !== UNREVEALED_UID) {
                GnosticaGame.setCardFace(legend, faces, key, `board|${!dontSpace}|${owner}`, () => GnosticaGame.markerStack(this.buildCardFace(displays, t.card!, !dontSpace, owner)));
            }
            markers.push({ type: "glyph", glyph: key, points: [pointAt(x, y)] });
            // A wasteland is any card-free cell beside a card.
            for (const [nx, ny] of board.neighbors(x, y)) {
                if (board.get(GnosticaBoard.coords2algebraic(nx, ny))?.card === undefined) {
                    wastelands.set(`${nx},${ny}`, pointAt(nx, ny));
                }
            }
        }
        if (wastelands.size > 0) {
            // Same transparent-by-default convention as buildCardFace's own backdrop, so the theme's board colour shows through here too.
            legend.waste = GnosticaGame.markerStack([{ name: "piece-square-dashed", scale: 1, opacity: 0 }]);
            markers.push({ type: "glyph", glyph: "waste", points: [...wastelands.values()] as [{ row: number; col: number }, ...{ row: number; col: number }[]] });
        }
        return markers;
    }

    private buildPieceRows(
        board: GnosticaBoard, win: { minX: number; maxX: number; minY: number; maxY: number },
        legend: { [k: string]: Glyph | [Glyph, ...Glyph[]] },
        rings?: Map<string, "minion" | "target">,
        destroyed: string[] = [],
    ): string[][][] {
        const pieceRows: string[][][] = Array.from({ length: win.maxY - win.minY + 1 }, () => Array.from({ length: win.maxX - win.minX + 1 }, () => []));
        // Only cells that hold pieces matter here, and all of those are stored.
        for (const [x, y, t] of board.entries()) {
            const slots = this.pieceGridSlots(t.pieces);
            const cell = GnosticaBoard.coords2algebraic(x, y);
            const keys = pieceRows[y - win.minY][x - win.minX];
            t.pieces.forEach((piece, i) => {
                // Keys end up as literal DOM ids in the renderer, so no "." (a rounded slot can't carry one).
                const slot = slots[i];
                const key = `p_${piece.id()}_${Math.round(slot.dx)}_${Math.round(slot.dy)}_${Math.round(slot.scale * 100)}`;
                const g = this.pyramidGlyph(piece);
                g.scale = slot.scale;
                g.nudge = { dx: slot.dx, dy: slot.dy };
                if (!(key in legend)) {
                    // Slots lie out to the edges of the cell, so the symbol has to be cell-sized (backdrop scale 1) or the outer pyramids are cropped.
                    legend[key] = GnosticaGame.withBackdrop([g], 1);
                }
                const ring = rings?.get(`${cell},${i}`);
                if (ring !== undefined) {
                    const ringKey = `ring_${ring}_${key}`;
                    if (!(ringKey in legend)) {
                        // A target is a red dashed ring and a minion a black one; a flat pyramid's centroid lies `drop` below its glyph's centre, so the ring takes the pyramid's rotation to share that nudge.
                        const drop = piece.orientation === "U" ? 0 : [46.3, 63.7, 81][piece.size - 1];
                        legend[ringKey] = GnosticaGame.withBackdrop([{
                            name: "piece-dashed", rotate: g.rotate, scale: slot.scale,
                            paint: ring === "target" ? { fill: { opacity: 0 }, border: "#d00" } : { fill: { opacity: 0 } },
                            nudge: { dx: slot.dx, dy: slot.dy + drop },
                        }], 1);
                    }
                    keys.push(ringKey);
                }
                keys.push(key);
            });
        }
        for (const cell of destroyed) {
            const [x, y] = cell.split(",").map(Number);
            if (x < win.minX || x > win.maxX || y < win.minY || y > win.maxY) {
                continue;
            }
            // The mark takes the slot an upright piece would get, so it sits at the centre of an empty cell and in a free slot otherwise.
            const mark = this.pieceGridSlots([...(board.get(GnosticaBoard.coords2algebraic(x, y))?.pieces ?? []), new Piece(0, 1, "U")]).at(-1)!;
            const markKey = `destroyed_${Math.round(mark.dx)}_${Math.round(mark.dy)}_${Math.round(mark.scale * 100)}`;
            legend[markKey] ??= GnosticaGame.withBackdrop([{ text: "\u2718", scale: mark.scale, colour: "#d00", orientation: "vertical", nudge: { dx: mark.dx, dy: mark.dy } }], 1);
            pieceRows[y - win.minY][x - win.minX].push(markKey);
        }
        return pieceRows;
    }

    // Puts a card's face in the legend unless its key already holds this variant of it: a card's face depends on where it is, so a later frame rebuilds only the cards that moved or changed.
    private static setCardFace(legend: { [k: string]: Glyph | [Glyph, ...Glyph[]] }, faces: Map<string, string>, key: string, variant: string, face: () => Glyph[]): void {
        if (faces.get(key) !== variant) {
            legend[key] = face() as [Glyph, ...Glyph[]];
            faces.set(key, variant);
        }
    }

    // A marker is drawn at the full size of its cell, but the pieces layer is scaled down. Scaling only `scale` (a nudge is applied inside the scale transform, so it shrinks with it) keeps the card the size it was when it lived in the pieces layer.
    private static markerStack(stack: Glyph[]): [Glyph, ...Glyph[]] {
        return GnosticaGame.withBackdrop(stack.map(g => ({ ...g, scale: (g.scale ?? 1) * 0.85 })), 1);
    }

    // The renderer sizes a legend symbol to its largest glyph, so an invisible glyph of a given scale fixes how big the rest of the stack is drawn inside it.
    private static withBackdrop(stack: Glyph[], scale: number): [Glyph, ...Glyph[]] {
        return [{ name: "piece-square-borderless", scale, opacity: 0 }, ...stack];
    }

    // Gnostica's own card face, rebuilt.  Also handles summary tokens.
    // What a card prints for its powers, in slot order: icon names, or uids in the "letters" display. A minor's one power is its suit's.
    private cardMarks(displays: string[], card: TarotCard): string[] {
        if (card.major) {
            return MAJOR_ARCANA[card.uid].powers.map(power => displays.includes("letters") ? power.uid : power.icon);
        }
        const mark = displays.includes("letters") ? card.suit.uid : card.suit.glyph;
        return mark === undefined ? [] : [mark];
    }

    // A power's uid as a glyph, upright and in the numerals' typeface.
    private markText(text: string, scale: number, nudge?: { dx: number; dy: number }): Glyph {
        return {
            text, scale, colour: "_context_strokes", fontFamily: "Georgia,serif", orientation: "vertical",
            ...(nudge === undefined ? {} : { nudge: { ...nudge, relativeTo: "glyph" as const } }),
        };
    }

    private buildCardFace(displays: string[], card: TarotCard, spaced: boolean, owner: number = 0, opts: { borderless?: boolean; rankText?: string; background?: ColourResolvable } = {}): Glyph[] {
        // `borderless` drops the card-square background for summary tokens.
        const BOARD_TILE_GRID_CORNER = 650;
        // Opacity 0 by default.
        const backdrop: Glyph = { name: opts.borderless ? "piece-square-borderless" : "piece-square", scale: 1, opacity: 0 };
        if (opts.background !== undefined) {
            backdrop.colour = opts.background;
            backdrop.opacity = 1;
        }
        if (owner > 0) {
            backdrop.colour = owner;
            backdrop.opacity = 0.12;
        }
        const stack: Glyph[] = [backdrop];

        //The `spaced` version for board tiles (to leave room for pyramids) shrinks all the card contents.
        let rankText = opts.rankText;
        if (rankText === undefined) {
            rankText = card.major ? card.romanNumeral : card.rank.uid;
            if (!card.major && card.rank.uid !== "10") {
                rankText += "\u00A0";
            }
        }
        const rankScale = spaced ? (card.major ? 0.3 : 0.25): 0.45;
        const corner = spaced ? BOARD_TILE_GRID_CORNER : 250;
        let rankShiftX = spaced ? -675 : -corner;
        let rankShiftY = rankShiftX;
        if (card.major) {
            rankShiftX += spaced ? 675 : 250;
            rankShiftY += spaced ? -50 : -175;
        }

        // top-left: the rank (minors) or major arcana numeral, plain text.
        const majorRotation = card.major ? -45 : 0;
        stack.push({
            text: rankText,
            scale: rankScale,
            colour: "_context_strokes",
            nudge: { dx: rankShiftX, dy: rankShiftY },
            rotate: majorRotation,
            fontFamily: "Georgia,serif",
            orientation: "vertical",
        });

        const marks = this.cardMarks(displays, card);
        const circleScale = spaced ? 0.25 : 0.45;
        const iconScale = spaced ? 0.15 : 0.30;
        // `iconShift` compensates for nudging issues, so an
        // icon still lands centred on its larger coin.
        const iconShift = spaced ? 1075 : 375;
        const pushCircle = (xdir: number, ydir: number, mark?: string) => {
            // Without circles an empty slot needs its own mark, and a glyph-relative nudge is scaled with the glyph, so the shift that centres one where the circle would be depends on its size.
            if (!displays.includes("circles")) {
                // A bare icon, with no circle around it, is drawn larger than one inside a circle; an empty slot is a ring, a little larger in proportion on a board card.
                const markScale = mark === undefined ? (spaced ? 0.65 : 0.5) * iconScale : displays.includes("letters") ? rankScale : 1.25 * iconScale;
                const shift = corner * circleScale / markScale;
                const nudge = { dx: xdir * shift, dy: ydir * shift };
                if (mark === undefined) {
                    stack.push({ name: "circle", colour: "_context_strokes", scale: markScale, nudge, orientation: "vertical" });
                } else if (displays.includes("letters")) {
                    // Uids are drawn at the ranks' size; a one-character uid gets a leading space, like a one-character rank's trailing one.
                    stack.push(this.markText(mark.length === 1 ? `\u00A0${mark}` : mark, markScale, nudge));
                } else {
                    stack.push({ name: mark, scale: markScale, nudge, orientation: "vertical" });
                }
                return;
            }
            const nudge = { dx: xdir * iconShift, dy: ydir * iconShift };
            stack.push({ name: "piece", scale: circleScale, colour: "_context_board", nudge: { dx: xdir * corner, dy: ydir * corner }, orientation: "vertical" });
            if (mark !== undefined) {
                stack.push({ name: mark, scale: iconScale, nudge, orientation: "vertical" });
            }
        };

        // Top-right: always populated with a "piece" circle holding the suit icon (minors) or the major's first power icon.
        pushCircle(1, -1, marks[0]);

        //Bottom-left: nothing at all for minors; for majors, an empty circle except filled for the Devil.
        //Bottom-right: nothing for pip minors (A-10); an empty circle for court minors (P/N/Q/K); for majors, populated with the 2nd power icon (or empty).
        if (card.major) {
            pushCircle(-1, 1, marks[2]);
            pushCircle(1, 1, marks[1]);
        } else if (card.court) {            
            pushCircle(1, 1, undefined);
        }

        return stack;
    }

    // Up to 5 pieces: each piece's orientation names its preferred cell in the 3x3 grid; a taken preferred cell bumps the piece into whatever's still free.
    private pieceGridSlots(pieces: Piece[]): { dx: number; dy: number; scale: number }[] {
        const PIECE_GRID_RADIUS = 380;
        const PIECE_GRID_SLOTS: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0], [0, 0]]; // N, S, E, W, U
        const PIECE_GRID_PREFERRED_INDEX: Record<Orientation, number> = { N: 0, S: 1, E: 2, W: 3, U: 4 };
        const CARDINAL_COS_SIN: Record<Exclude<Orientation, "U">, [number, number]> = {
    N: [1, 0], E: [0, 1], S: [-1, 0], W: [0, -1],
};
        // a bumped piece tries the two perpendicular sides first, then the center, and only falls back to the remaining position as a last resort.
        const FALLBACK_ORDER: Record<Orientation, number[]> = {
            N: [2, 3, 4, 1], // E, W, U, S
            S: [2, 3, 4, 0], // E, W, U, N
            E: [0, 1, 4, 3], // N, S, U, W
            W: [0, 1, 4, 2], // N, S, U, E
            U: [0, 1, 2, 3], // no preference
        };

        const n = pieces.length;
        if (n === 0) {
            return [];
        }
        const raw: { dx: number; dy: number; scale: number }[] = (() => {
            if (n > PIECE_GRID_SLOTS.length) {
                return this.densePieceGrid(n);
            }
            const claimed = new Set<number>();
            const chosenIdx: number[] = new Array(n);
            pieces.forEach((p, i) => {
                const idx = PIECE_GRID_PREFERRED_INDEX[p.orientation];
                if (!claimed.has(idx)) {
                    claimed.add(idx);
                    chosenIdx[i] = idx;
                }
            });
            for (let i = 0; i < n; i++) {
                if (chosenIdx[i] === undefined) {
                    const fallback = FALLBACK_ORDER[pieces[i].orientation].find(idx => !claimed.has(idx))!;
                    claimed.add(fallback);
                    chosenIdx[i] = fallback;
                }
            }
            return chosenIdx.map(idx => {
                const [dirX, dirY] = PIECE_GRID_SLOTS[idx];
                return { dx: dirX * PIECE_GRID_RADIUS, dy: dirY * PIECE_GRID_RADIUS, scale: 0.48 };
            });
        })();
        // The renderer applies nudge pre-rotation, so every non-U piece's raw offset must be counter-rotated by its own facing here, whichever branch produced it.
        return raw.map((slot, i) => {
            const orientation = pieces[i].orientation;
            if (orientation === "U") {
                return slot;
            }
            const [cos, sin] = CARDINAL_COS_SIN[orientation];
            return {
                dx: slot.dx * cos + slot.dy * sin,
                dy: -slot.dx * sin + slot.dy * cos,
                scale: slot.scale,
            };
        });
    }

    // Overflow fallback for more pieces than the 3x3 grid has spare cells for (5) - a dense shrink-to-fit grid, unrelated to where the card face's corners land.
    private densePieceGrid(n: number): { dx: number; dy: number; scale: number }[] {
        const cols = Math.ceil(Math.sqrt(n));
        const rows = Math.ceil(n / cols);
        const span = 800;
        const cellW = span / cols;
        const cellH = span / rows;
        const scale = Math.min(0.48, (0.9 * Math.min(cellW, cellH)) / 500);
        const slots: { dx: number; dy: number; scale: number }[] = [];
        for (let i = 0; i < n; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            slots.push({
                dx: -span / 2 + cellW * (col + 0.5),
                dy: -span / 2 + cellH * (row + 0.5),
                scale,
            });
        }
        return slots;
    }

    // "U" pyramids stand upright, no rotation; N/E/S/W pyramids are the same "flat/pointing" glyph rotated - the exact pattern btt.ts uses for its own Icehouse pieces.
    private pyramidGlyph(piece: Piece): Glyph {
        const sizeNames = ["small", "medium", "large"];
        const sizeName = sizeNames[piece.size - 1];
        if (piece.orientation === "U") {
            return { name: `pyramid-up-${sizeName}`, colour: piece.owner };
        }
        const rotations: Record<Exclude<Orientation, "U">, number> = { N: 0, E: 90, S: 180, W: -90 };
        return { name: `pyramid-flat-${sizeName}`, colour: piece.owner, rotate: rotations[piece.orientation] };
    }

    // Each player's remaining reserve, by size - see the `player-stashes` flag.
    public getPlayerStash(player: number): { count: number; glyph: Glyph; movePart: string }[] | undefined {
        const stash = this.stashes.get(player as playerid);
        if (stash === undefined) {
            return undefined;
        }
        const sizeNames = ["small", "medium", "large"];
        // A previewed first step of Strength or the Sun can dip an empty size below zero until the second step returns it.
        return stash.map((count, i) => ({
            count: Math.max(0, count),
            glyph: { name: `pyramid-flat-${sizeNames[i]}`, colour: player },
            movePart: (i + 1).toString(),
        }));
    }

    // A card's display name for chat/status text, with its major arcana numeral appended (e.g. "The World (XXI)"); falls back to the bare uid if not found.
    private cardDisplayName(uid: string | undefined): string {
        const card = allCards().find(c => c.uid === uid);
        if (card === undefined) {
            return uid ?? "";
        }
        if (!card.major) {
            return "the " + card.name;
        }
        return `${card.name} (${card.romanNumeral})`;
    }

    // #47: resolves a player number to their real display name, or undefined if `who` is the acting player themselves.
    private otherPlayerName(who: number | undefined, player: string, players: string[]): string | undefined {
        if (who === undefined) {
            return undefined;
        }
        const name = who <= players.length ? players[who - 1] : `Player ${who}`;
        return name === player ? undefined : name;
    }

    // Overrides chatLogEntries (what the front end calls), not just chatLog, so the actor comes from plyActor() and the other players' names are filled in here.
    public chatLogEntries(players: string[] = []): ChatLogEntry[] {
        const result: ChatLogEntry[] = [];
        // Index 0 has no associated ply, so it's skipped.
        for (let i = 1; i < this.stack.length; i++) {
            const state = this.stack[i];
            if (state._results !== undefined && state._results.length > 0) {
                const lines: ChatLogLine[] = [];
                // Resolved via plyActor(), not `state.currplayer - 1`, to fix skip-turn (elimination) and sequenced (bidding reorder, High Priestess) cases.
                let otherPlayer = this.plyActor(i);
                if (otherPlayer < 1) {
                    otherPlayer = this.numplayers;
                }
                let name = `Player ${otherPlayer}`;
                if (otherPlayer <= players.length) {
                    name = players[otherPlayer - 1];
                }
                const say = (key: string, params?: Record<string, string | number | undefined>): void => this.pushSeatChatLine(lines, otherPlayer, key, params);
                const sayNeutral = (key: string, params?: Record<string, string | number | undefined>): void => this.pushNeutralChatLine(lines, key, params);
                // A result about a piece names whose it was, with the key's "_own" form when it was the player's own.
                const sayWhose = (key: string, who: number | undefined, params: Record<string, string | number | undefined>): void => {
                    const target = this.otherPlayerName(who, name, players);
                    say(target === undefined ? `${key}_own` : key, { ...params, target });
                };
                // Frames for multi-step major arcana moves have _group entries - flatten here so this loop logs one line per step instead of skipping the whole group.
                const flatResults = state._results.flatMap(r => r.type === "_group" ? r.results : [r]);
                for (const r of flatResults) {
                    switch (r.type) {
                        case "announce": {
                            // Reused for two unrelated one-off announcements (bidding's turn-order reveal, and a declined revealed card) - tagged by payload[0] since "announce" carries no type.
                            if (r.payload[0] === "decline") {
                                say("apresults:gnostica.ANNOUNCE.decline", { card: this.cardDisplayName(r.payload[1] as string) });
                                break;
                            }
                            if (r.payload[0] === "declore") {
                                say("apresults:gnostica.ANNOUNCE.declore", { count: r.payload[1] as number });
                                break;
                            }
                            const nameFor = (p: number): string => p <= players.length ? players[p - 1] : `Player ${p}`;
                            const turnOrderNames = (r.payload as number[]).map(nameFor).join(", ");
                            const redrawOrderNames = [...r.payload as number[]].reverse().map(nameFor).join(", ");
                            sayNeutral("apresults:gnostica.ANNOUNCE.default", { turnOrder: turnOrderNames, redrawOrder: redrawOrderNames });
                            break;
                        }
                        case "swap": {
                            const target = this.otherPlayerName(r.who as number, name, players) ?? `Player ${r.who}`;
                            say("apresults:gnostica.SWAP.default", { target });
                            break;
                        }
                        case "select":
                            say("apresults:gnostica.SELECT.default");
                            break;
                        case "deckDraw":
                            switch (r.from) {
                                case "pool":
                                    say("apresults:gnostica.DECKDRAW.pool", { what: r.what!.split(",").filter(uid => uid.length > 0).map(uid => this.cardDisplayName(uid)).join(", ") });
                                    break;
                                case "discard":
                                    say("apresults:gnostica.DECKDRAW.discard", { count: r.count });
                                    break;
                                case "deck":
                                    say("apresults:gnostica.DECKDRAW.deck", { count: r.count });
                                    break;
                                case "hand":
                                    say("apresults:gnostica.DECKDRAW.hand", { what: this.cardDisplayName(r.what) });
                                    break;
                                case "fool": {
                                    if (r.what === undefined) {
                                        say("apresults:gnostica.DECKDRAW.fool_fail");
                                    } else {
                                        say("apresults:gnostica.DECKDRAW.fool", { what: this.cardDisplayName(r.what) });
                                    }
                                    break;
                                }
                            }
                            break;
                        case "declare":
                            say("apresults:gnostica.DECLARE.default", { count: r.count });
                            break;
                        case "orient":
                            // The Devil's orientAny can reorient any player's piece; every other orient path only ever turns the acting player's own.
                            sayWhose("apresults:gnostica.ORIENT.default", r.who, { where: r.where, what: r.what, facing: r.facing });
                            break;
                        case "use":
                            say(r.count === 21 ? "apresults:gnostica.USE.world" : "apresults:gnostica.USE.default", { what: this.cardDisplayName(r.what) });
                            break;
                        case "destroy":
                            if (r.who !== undefined) {
                                sayWhose("apresults:gnostica.DESTROY.piece", r.who, { what: r.what });
                            } else {
                                //A territory.
                                say("apresults:gnostica.DESTROY.tile", { where: r.where, what: this.cardDisplayName(r.what) });
                            }
                            break;
                        case "move":
                            // Rods/Hermit "piece" mode can move any piece, not just the acting player's own, so name whose it was.
                            switch (r.how) {
                                case "rod-piece":
                                    // `by` is only named when another minion did the pushing.
                                    if (r.by === undefined) {
                                        say("apresults:gnostica.MOVE.rod_piece_own", { what: r.what, from: r.from, to: r.to });
                                    } else {
                                        sayWhose("apresults:gnostica.MOVE.rod_push", r.who, { what: r.what, from: r.from, to: r.to });
                                    }
                                    break;
                                case "rod-void":
                                    if (r.by === undefined) {
                                        say("apresults:gnostica.MOVE.rod_void_self", { what: r.what, from: r.from });
                                    } else {
                                        sayWhose("apresults:gnostica.MOVE.rod_void", r.who, { what: r.what, from: r.from });
                                    }
                                    break;
                                case "rod-tile":
                                    say("apresults:gnostica.MOVE.rod_tile", { from: r.from, to: r.to });
                                    break;
                                case "hermit-piece":
                                    sayWhose("apresults:gnostica.MOVE.hermit_piece", r.who, { what: r.what, from: r.from, to: r.to });
                                    break;
                                case "hermit-tile":
                                    say("apresults:gnostica.MOVE.hermit_tile", { from: r.from, to: r.to });
                                    break;
                            }
                            break;
                        case "place":
                            switch (r.how) {
                                case "cups-own":
                                    say("apresults:gnostica.PLACE.own", { where: r.where });
                                    break;
                                case "cups-enemy": {
                                    // "enemy" mode requires a real enemy target (self-targeting is rejected outright), so `who` always names someone else.
                                    const target = this.otherPlayerName(r.who, name, players) ?? `Player ${r.who}`;
                                    say("apresults:gnostica.PLACE.enemy", { where: r.where, target });
                                    break;
                                }
                                case "territory":
                                    say("apresults:gnostica.PLACE.territory", { where: r.where, what: this.cardDisplayName(r.what) });
                                    break;
                                case "initial":
                                    say("apresults:gnostica.PLACE.initial", { where: r.where });
                                    break;
                                case "discard":
                                    say("apresults:gnostica.PLACE.discard", { what: r.what });
                                    break;
                            }
                            break;
                        case "convert":
                            if (r.into.startsWith("size ")) {
                                // Discs' growth and Swords' attack shrink both land here (same "size N" shape) - the numbers say which direction actually happened.
                                const grew = parseInt(r.into.slice(5), 10) > parseInt(r.what.slice(5), 10);
                                // Both can target an enemy's piece, not just the acting player's own.
                                sayWhose(grew ? "apresults:gnostica.CONVERT.piece" : "apresults:gnostica.CONVERT.piece_shrink", r.who, { into: r.into, where: r.where });
                            } else if (r.into.startsWith("owner-")) {
                                // The Hierophant can only take an enemy's piece, so `who` always names someone else.
                                say("apresults:gnostica.CONVERT.hierophant", { where: r.where, target: this.otherPlayerName(r.who, name, players) ?? `Player ${r.who}` });
                            } else {
                                // Discs' grow-replace and Swords' attack-and-replace both land here - point value is the only thing distinguishing which direction happened.
                                const before = allCards().find(c => c.uid === r.what);
                                const after = allCards().find(c => c.uid === r.into);
                                const grew = before !== undefined && after !== undefined && cardPointValue(after) > cardPointValue(before);
                                const key = grew ? "apresults:gnostica.CONVERT.tile" : "apresults:gnostica.CONVERT.tile_shrink";
                                say(key, { what: this.cardDisplayName(r.what), into: this.cardDisplayName(r.into), where: r.where });
                            }
                            break;
                        case "eliminated": {
                            const who = parseInt(r.who, 10);
                            const ename = who <= players.length ? players[who - 1] : `Player ${who}`;
                            sayNeutral("apresults:_general.ELIMINATED.default", { player: ename });
                            break;
                        }
                        // The results every game shares (end of game, resignation, timeout, winners and the like) are worded by the base class.
                        default:
                            this.collectChatLogLine(lines, r, { results: state._results, currplayer: state.currplayer, defaultSeat: otherPlayer, players });
                    }
                }
                result.push({ timestamp: (state._timestamp && new Date(state._timestamp).toISOString()) || "unknown", lines });
            }
        }
        return result;
    }

    public clone(): GnosticaGame {
        return new GnosticaGame(this.serialize());
    }
}
