/* eslint-disable @typescript-eslint/no-unused-expressions */
import "mocha";
import { expect } from "chai";
import i18next from "i18next";
import type { APRenderRep, AreaButtonBar } from "@abstractplay/renderer/build/schemas/schema";
import { addResource } from "../../src";
import { GnosticaGame } from "../../src/games/gnostica";
import { minorCards } from "../../src/common/tarot";

const minor = (uid: string) => minorCards.find(c => c.uid === uid)!;

describe("Gnostica: bidding variant, stage 1 (opening bid)", () => {
    it("starts in the bidding phase only when the variant is selected", () => {
        const withBidding = new GnosticaGame(3, ["bidding"]);
        expect(withBidding.phase).eq("bidding");
        const without = new GnosticaGame(3);
        expect(without.phase).eq("main");
    });

    it("every other move head is illegal while a bid is in progress", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        expect(() => g.move("place k1 U")).to.throw();
        expect(() => g.move("discard")).to.throw();
    });

    it("prompts for a bid, then for pool cards, then for a first placement", () => {
        addResource("en");
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["5C", "KS", "AC", "2C", "3C", "4C"];
        g.hands[1] = ["5R", "QS", "AR", "2R", "3R", "4R"];
        const prompt = (key: string): string => i18next.t(`apgames:validation.gnostica.INITIAL_INSTRUCTIONS_${key}`);
        expect(g.validateMove("").message).eq(prompt("BID"));
        g.move("bid 1");
        g.move("bid 1"); // a tie, so both bid again
        expect(g.validateMove("").message).eq(prompt("BID"));
        g.move("bid 1");
        g.move("bid 1");
        expect(g.phase).eq("redraw");
        expect(g.validateMove("").message).eq(prompt("REDRAW"));
        g.move(`redraw ${g.biddingPool!.slice(0, 2).join(" ")}`);
        g.move(`redraw ${g.biddingPool!.join(" ")}`);
        expect(g.validateMove("").message).eq(prompt("PLACE"));
    });

    it("rejects a bad bid position (zero, out of range, non-numeric)", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        expect(() => g.move("bid 0")).to.throw();
        expect(() => g.move(`bid ${g.hands[0].length + 1}`)).to.throw();
        expect(() => g.move("bid x")).to.throw();
    });

    it("a unique winner resolves the round immediately and transitions to redraw", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"]; // King of Swords first
        g.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"]; // Queen of Swords first
        g.move("bid 1"); // player 1 bids the King
        expect(g.phase).eq("bidding"); // still waiting on player 2
        g.move("bid 1"); // player 2 bids the Queen
        expect(g.phase).eq("redraw");
        expect(g.turnOrder[0]).eq(1); // King beats Queen
        expect(g.biddingPool!).to.have.members(["KS", "QS"]);
        expect(g.hands[0]).to.not.include("KS"); // spent
        expect(g.hands[1]).to.not.include("QS");
    });

    it("Ace is the lowest minor rank, King the highest", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["AS", "2C", "3C", "4C", "5C", "6C"]; // Ace of Swords
        g.hands[1] = ["2S", "2R", "3R", "4R", "5R", "6R"]; // 2 of Swords
        g.move("bid 1");
        g.move("bid 1");
        expect(g.turnOrder[0]).eq(2); // 2 beats Ace
    });

    it("any major arcana bid beats every minor arcana bid, regardless of the major's own number", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["00", "AC", "2C", "3C", "4C", "5C"]; // The Fool - lowest-numbered major
        g.hands[1] = ["KS", "AR", "2R", "3R", "4R", "5R"]; // King of Swords - highest minor
        g.move("bid 1");
        g.move("bid 1");
        expect(g.turnOrder[0]).eq(1); // Fool still beats King
    });

    it("among multiple major-arcana bids, the highest-numbered major wins", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        g.hands[0] = ["05", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["15", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["KS", "AD", "2D", "3D", "4D", "5D"]; // minor - shouldn't matter
        g.move("bid 1");
        g.move("bid 1");
        g.move("bid 1");
        expect(g.turnOrder[0]).eq(2); // The Devil (15) beats The Hierophant (5) and any minor
    });

    it("a tie forces every player (not just the tied ones) to bid again, accumulating both rounds into the pool", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["KR", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["2D", "AD", "3D", "4D", "5D", "6D"]; // not tied, but must still re-bid
        g.move("bid 1"); // P1 bids King of Swords
        g.move("bid 1"); // P2 bids King of Rods - ties P1
        g.move("bid 1"); // P3 bids 2 of Discs
        // Round 1 ties between P1/P2 (both Kings) - resets everyone, round 2 begins.
        expect(g.phase).eq("bidding");
        expect(g.currplayer).eq(1);
        expect(g.bidPositions).to.deep.equal([null, null, null]);
        expect(g.biddingPool!).to.have.members(["KS", "KR", "2D"]);

        g.move("bid 1"); // P1 bids Ace of Cups
        g.move("bid 1"); // P2 bids Ace of Rods
        g.move("bid 1"); // P3 bids Ace of Discs - now everyone tied on Ace!
        expect(g.phase).eq("bidding");
        expect(g.biddingPool!.length).eq(6);

        g.move("bid 1"); // P1: 2C
        g.move("bid 1"); // P2: 2R
        g.move("bid 1"); // P3: 3D
        expect(g.phase).eq("redraw"); // no more ties possible - 2 vs 2 vs 3
        expect(g.turnOrder[0]).eq(3);
        expect(g.biddingPool!.length).eq(9);
    });

    // #68: the rules text assumes "repeated until one player wins the bid"
    // always eventually converges, and doesn't cover the case where hands
    // run dry first. The engine's resolution: nobody has managed to
    // outbid anybody, so the game simply ends with no winner at all -
    // gameover with an empty winner array, exactly like any other
    // win/loss condition (see checkEOG()'s own docs) - rather than
    // falling back to some arbitrary deterministic turn order and letting
    // play continue as if a real winner had been chosen.
    it("exhaustion: an unresolvable tie ends the game with no winner, rather than picking one arbitrarily", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        // Single-card hands that immediately tie and can't be re-bid.
        g.hands[0] = ["KS"];
        g.hands[1] = ["KR"];
        g.move("bid 1");
        g.move("bid 1");
        expect(g.phase).eq("bidding"); // never reaches redraw - there's no winner to hand off to
        expect(g.gameover).eq(true);
        expect(g.winner).to.deep.equal([]);
        expect(g.hands[0]).to.be.empty;
        expect(g.hands[1]).to.be.empty;
        expect(g.biddingPool!).to.have.members(["KS", "KR"]);
        expect(g.results.some(r => r.type === "eog")).eq(true);
        const winnersResult = g.results.find(r => r.type === "winners") as { type: "winners"; players: number[] } | undefined;
        expect(winnersResult?.players).to.deep.equal([]);
    });

    it("exhaustion fires exactly when hands would run out, even after several genuinely tied rounds - never attempts a round with empty hands", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        // Two rounds of ties, back to back, using up both players' entire
        // (2-card) hands - the fallback must not fire early (round 1 still
        // has cards left to re-bid with) but must fire the instant round 2
        // empties both hands, rather than letting the loop try for a
        // round 3 that could never produce a legal bid.
        g.hands[0] = ["KS", "AC"];
        g.hands[1] = ["KR", "AR"];
        g.move("bid 1"); // P1: King of Swords
        g.move("bid 1"); // P2: King of Rods - ties
        expect(g.phase).eq("bidding"); // round 1 tie, hands still have 1 card each - re-bid, not exhaustion
        expect(g.biddingPool!.length).eq(2);
        expect(g.hands[0].length).eq(1);
        expect(g.hands[1].length).eq(1);
        expect(g.gameover).eq(false);

        g.move("bid 1"); // P1: Ace of Cups
        g.move("bid 1"); // P2: Ace of Rods - ties again, and now both hands are empty
        expect(g.gameover).eq(true); // exhaustion fired on round 2, not a stalled round 3
        expect(g.winner).to.deep.equal([]);
        expect(g.hands[0]).to.be.empty;
        expect(g.hands[1]).to.be.empty;
        expect(g.biddingPool!).to.have.members(["KS", "KR", "AC", "AR"]);
    });

    it("exhaustion: still ends the game with no winner even when only a subset of players are tied", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        // P2 and P3 tie both rounds (Kings, then Queens); P1 bids the
        // lowest possible card (an Ace) both times so they never
        // accidentally win outright, but per the rules still has to
        // keep re-bidding every round right alongside them.
        g.hands[0] = ["AC", "AD"];
        g.hands[1] = ["KS", "QS"];
        g.hands[2] = ["KR", "QR"];
        g.move("bid 1"); // P1: Ace of Cups
        g.move("bid 1"); // P2: King of Swords
        g.move("bid 1"); // P3: King of Rods - P2/P3 tie
        expect(g.phase).eq("bidding"); // still one card left each - re-bid, not exhaustion yet
        g.move("bid 1"); // P1: Ace of Discs
        g.move("bid 1"); // P2: Queen of Swords
        g.move("bid 1"); // P3: Queen of Rods - P2/P3 tie again, hands now empty
        expect(g.gameover).eq(true);
        // Every player loses here, even P1 (who was never even part of
        // the tie) - a subset tying forever is just as unresolvable as
        // everyone tying, since the rules only ever break a tie by
        // finding a unique highest bidder among however many players are
        // still in it.
        expect(g.winner).to.deep.equal([]);
    });

    it("computes turnOrder as tournament rules require - the rank order of the last cards bid -", () => {
        const g = new GnosticaGame(4, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["2S", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["3S", "AD", "2D", "3D", "4D", "5D"];
        g.hands[3] = ["4S", "5S", "6S", "7S", "8S", "9S"];
        g.move("bid 1");
        g.move("bid 1");
        g.move("bid 1");
        g.move("bid 1");
        expect(g.turnOrder[0]).eq(1); // King is the highest bid
        // Rank order of what was actually bid (King > 4S > 3S > 2S), NOT
        // seating order from the winner (which would be [1,2,3,4]).
        expect(g.turnOrder).to.deep.equal([1, 4, 3, 2]);
        expect(g.currplayer).eq(2);
        expect(g.redrawPos).eq(0);
    });

    // Both the turn order and the redraw order are known the instant
    // bidding resolves (the redraw order is always turnOrder's own exact
    // reverse - see resolveBidRound), so both get reported
    // together in one chat line rather than split across bid-resolution
    // and redraw-completion.
    it("reports the finalized turn order and redraw order in the chat log once bidding resolves", () => {
        addResource("en");
        const g = new GnosticaGame(4, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["2S", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["3S", "AD", "2D", "3D", "4D", "5D"];
        g.hands[3] = ["4S", "5S", "6S", "7S", "8S", "9S"];
        g.move("bid 1");
        g.move("bid 1");
        g.move("bid 1");
        g.move("bid 1"); // the last bid resolves the round

        const players = ["Alice", "Bob", "Carol", "Dave"];
        const rows = g.chatLog(players);
        const line = rows[rows.length - 1].find(l => l.includes("Turn order"));
        expect(line).eq(i18next.t("apresults:gnostica.ANNOUNCE.default", {
            turnOrder: "Alice, Dave, Carol, Bob", // matches g.turnOrder = [1,4,3,2]
            redrawOrder: "Bob, Carol, Dave, Alice", // exact reverse
        }));
    });

    it("survives a real serialize/deserialize round-trip mid-bid (JSON turns unfilled array slots into null, not undefined)", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["2S", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["3S", "AD", "2D", "3D", "4D", "5D"];
        g.move("bid 1"); // only player 1 has bid so far
        const reloaded = new GnosticaGame(g.serialize());
        expect(reloaded.phase).eq("bidding");
        expect(reloaded.currplayer).eq(2);
        // The real bug this guards against: validateBid mistakenly seeing
        // player 2's still-open slot as "already bid" after a round-trip.
        expect(() => reloaded.move("bid 1")).to.not.throw();
        expect(reloaded.phase).eq("bidding"); // still waiting on player 3
        expect(() => reloaded.move("bid 1")).to.not.throw();
        expect(reloaded.phase).eq("redraw");
        expect(reloaded.turnOrder[0]).eq(1); // King beats both 2 and 3 of Swords
    });

    it("the non-bidding game is entirely unaffected: phase stays main, place is legal from turn one", () => {
        const g = new GnosticaGame(2);
        expect(g.phase).eq("main");
        expect(() => g.move("place l0 U")).to.not.throw();
    });
});

// Drives a fresh 3-player bidding game straight to "redraw": P1 bids the
// highest card (a King), P2 and P3 bid lower minors that don't tie it or
// each other, so the round resolves in one pass with P1 as winner and a
// 3-card pool (one per player).
const setupRedraw = (): GnosticaGame => {
    const g = new GnosticaGame(3, ["bidding"]);
    g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
    g.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"];
    g.hands[2] = ["PS", "AD", "2D", "3D", "4D", "5D"];
    g.move("bid 1");
    g.move("bid 1");
    g.move("bid 1");
    return g;
};

describe("Gnostica: bidding variant, stage 2 (redraw)", () => {
    it("enforces the exact draw count needed to reach 6", () => {
        const g = setupRedraw();
        expect(g.hands[g.currplayer - 1].length).eq(5); // needs exactly 1 back
        expect(() => g.move("redraw")).to.throw(); // too few (0)
        expect(() => g.move(`redraw ${g.biddingPool![0]} ${g.biddingPool![1]}`)).to.throw(); // too many (2)
    });

    it("rejects a uid that isn't in the bidding pool", () => {
        const g = setupRedraw();
        expect(() => g.move("redraw AC")).to.throw(); // AC is in a hand, not the pool
    });

    it("rejects naming the same uid twice in one redraw", () => {
        const g = setupRedraw();
        // Force the current redrawer to need 2 cards back, so a count of 2
        // naming the same uid twice exercises duplicate-detection
        // specifically, rather than just tripping the count check.
        g.hands[g.currplayer - 1] = g.hands[g.currplayer - 1].slice(0, 4);
        const uid = g.biddingPool![0];
        expect(g.validateMove(`redraw ${uid} ${uid}`).valid).to.be.false;
    });

    it("chatLog() names the drawn card, not a raw uid, when redrawing from the bidding pool", () => {
        addResource("en");
        const g = setupRedraw();
        const uid = g.biddingPool![0];
        g.move(`redraw ${uid}`);
        const log = g.chatLog(["Alice", "Bob", "Carol"]);
        const line = log[log.length - 1].find(l => l.includes("bidding pool"));
        expect(line).eq(i18next.t("apresults:gnostica.DECKDRAW.pool", { player: "Carol", what: `the ${minor(uid).name}` }));
    });

    it("shows the other players the card a redraw took from the public pool", () => {
        const g = setupRedraw();
        const redrawer = g.currplayer;
        const uid = g.biddingPool![0];
        g.move(`redraw ${uid}`);
        expect(g.drawn).to.deep.equal([uid]);
        const viewer = redrawer === 1 ? 2 : 1;
        const stack = g.state({ strip: true, player: viewer }).stack;
        const hand = stack[stack.length - 1].hands[redrawer - 1];
        expect(hand.filter(c => c !== "")).to.deep.equal([uid]);
        expect(hand).to.have.length(6);
    });

    it("walks the full redraw order and hands off to main phase with the bid winner as currplayer", () => {
        const g = setupRedraw();
        expect(g.currplayer).eq(3);
        const poolStart = [...g.biddingPool!];

        g.move(`redraw ${g.biddingPool![0]}`);
        expect(g.currplayer).eq(2);
        expect(g.phase).eq("redraw");

        g.move(`redraw ${g.biddingPool![0]}`);
        expect(g.currplayer).eq(1);
        expect(g.phase).eq("redraw");

        g.move(`redraw ${g.biddingPool![0]}`);
        expect(g.phase).eq("main");
        expect(g.currplayer).eq(1); // the bid winner
        expect(g.biddingPool).to.be.undefined; // spent - cleared once redraw concludes
        for (const h of g.hands) {
            expect(h.length).eq(6);
        }
        // Every card that went into the pool came back out into someone's hand.
        const allHandUids = g.hands.flat();
        for (const uid of poolStart) {
            expect(allHandUids).to.include(uid);
        }
    });

    it("normal play resumes immediately once redraw completes", () => {
        const g = setupRedraw();
        g.move(`redraw ${g.biddingPool![0]}`);
        g.move(`redraw ${g.biddingPool![0]}`);
        g.move(`redraw ${g.biddingPool![0]}`);
        expect(g.phase).eq("main");
        expect(() => g.move("place l0 U")).to.not.throw();
    });

    it("turn order actually follows the bid winner, not just the first move after redraw", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["10", "AR", "2R", "3R", "4R", "5R"]; // Wheel of Fortune - any major beats any minor
        g.hands[2] = ["QS", "AD", "2D", "3D", "4D", "5D"];
        g.move("bid 1"); // P1
        g.move("bid 1"); // P2 - major arcana, wins outright over P1/P3's minors
        g.move("bid 1"); // P3
        expect(g.turnOrder[0]).eq(2);
        // Tournament rules: turnOrder is the rank order of what was bid -
        // major (player 2) outranks every minor, then King (player 1)
        // outranks Queen (player 3) among the minors.
        expect(g.turnOrder).to.deep.equal([2, 1, 3]);
        expect(g.currplayer).eq(3); // redraw runs worst bidder first

        g.move(`redraw ${g.biddingPool![0]}`);
        g.move(`redraw ${g.biddingPool![0]}`);
        g.move(`redraw ${g.biddingPool![0]}`);
        expect(g.phase).eq("main");
        expect(g.currplayer).eq(2); // the actual bid winner starts, not player 1

        // Walk a full cycle of real turns to confirm rotation is genuinely
        // anchored to turnOrder (2 -> 1 -> 3 -> 2), not just the first
        // currplayer value after the handoff.
        g.move("place l1 U");
        expect(g.currplayer).eq(1);
        g.move("place m1 U");
        expect(g.currplayer).eq(3);
        g.move("place n1 U");
        expect(g.currplayer).eq(2);
    });

    it("2-player only: if the winner is player 2, no pass is ever needed - ordinary rotation from the last bidder already lands on the loser first", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["QS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["KS", "AR", "2R", "3R", "4R", "5R"]; // P2 wins with the King
        g.move("bid 1"); // P1 bids - nextPlayer() -> P2
        g.move("bid 1"); // P2 bids - round resolves; ordinary rotation (2 -> 1) lands on the loser
        expect(g.turnOrder[0]).eq(2);
        expect(g.phase).eq("redraw");
        expect(g.currplayer).eq(1); // the loser, reached via nextPlayer(), never a direct jump

        g.move(`redraw ${g.biddingPool![0]}`); // P1 (loser) redraws first
        expect(g.currplayer).eq(2);
        g.move(`redraw ${g.biddingPool![0]}`); // P2 (winner) redraws last - completes redraw
        expect(g.phase).eq("main");
        expect(g.currplayer).eq(2); // the actual bid winner starts
        expect(g.results.some(r => r.type === "pass")).to.be.false; // no pass anywhere in this sequence
        expect(g.hands[0].length).eq(6); // untouched - nothing to discard or draw at a full hand
    });

    it("lets players take back the cards they bid in the ko variant", () => {
        const g = new GnosticaGame(2, ["bidding", "ko"]);
        g.hands[0] = ["08", "KS", "AC", "2C", "3C", "4C"];
        g.hands[1] = ["04", "QS", "AR", "2R", "3R", "4R"];
        g.move("bid 1");
        g.move("bid 1");
        g.move("redraw 04");
        g.move("redraw 08"); // the only card left
        expect(g.phase).eq("main");
    });

    it("a typed 'pass' is never accepted in bidding or redraw", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        expect(() => g.move("pass", { trusted: false })).to.throw(); // bidding phase
        const g2 = new GnosticaGame(3, ["bidding"]);
        g2.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g2.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"];
        g2.hands[2] = ["PS", "AD", "2D", "3D", "4D", "5D"];
        g2.move("bid 1");
        g2.move("bid 1");
        g2.move("bid 1");
        expect(g2.phase).eq("redraw");
        expect(() => g2.move("pass", { trusted: false })).to.throw();
    });

    it("survives a real serialize/deserialize round-trip mid-redraw", () => {
        const g = setupRedraw();
        g.move(`redraw ${g.biddingPool![0]}`); // player 3's turn done
        const reloaded = new GnosticaGame(g.serialize());
        expect(reloaded.phase).eq("redraw");
        expect(reloaded.currplayer).eq(2);
        expect(() => reloaded.move(`redraw ${reloaded.biddingPool![0]}`)).to.not.throw();
        expect(() => reloaded.move(`redraw ${reloaded.biddingPool![0]}`)).to.not.throw();
        expect(reloaded.phase).eq("main");
        expect(reloaded.currplayer).eq(1);
    });
});

describe("Gnostica: bidding variant, stage 3 (click support)", () => {
    it("clicking a hand card during bidding builds bid <n> from its 1-based hand position", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["AC", "2C", "KS", "3C", "4C", "5C"];
        const result = g.handleClick("", -1, -1, `cKS`);
        expect(result.move).eq("bid 3");
        expect(result.valid).to.be.true;
        // A bid is a single, one-shot choice - nothing more to refine once
        // legal, so genuinely complete:1 (not the provisional-downgrade 0
        // every open-ended click-built move gets).
        expect(result.complete).eq(1);
    });

    it("clicking a different hand card replaces the earlier pick rather than accumulating", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["AC", "2C", "3C", "4C", "5C", "6C"];
        const first = g.handleClick("", -1, -1, "cAC");
        expect(first.move).eq("bid 1");
        const second = g.handleClick(first.move, -1, -1, "c6C");
        expect(second.move).eq("bid 6"); // replaced, not "bid 1 6"
    });

    it("clicking a card not in your hand during bidding is rejected", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["AC", "2C", "3C", "4C", "5C", "6C"];
        const result = g.handleClick("", -1, -1, "cKS");
        expect(result.valid).to.be.false;
    });

    it("clicking pool cards during redraw toggles a uid list, building redraw <uid...>", () => {
        const g = setupRedraw();
        const [uidA, uidB] = g.biddingPool!;
        const click1 = g.handleClick("", -1, -1, `c${uidA}`);
        expect(click1.move).eq(`redraw ${uidA}`);
        // setupRedraw's own currplayer needs exactly 1 back - one pick
        // already reaches it, and there's no further refinement possible
        // once the exact count is hit, so genuinely complete:1.
        expect(click1.complete).eq(1);
        const click2 = g.handleClick(click1.move, -1, -1, `c${uidA}`); // toggle back off
        expect(click2.move).eq("redraw");
        expect(click2.complete).eq(-1); // back to 0 picks, still short of the needed 1
        const click3 = g.handleClick("", -1, -1, `c${uidB}`);
        expect(click3.move).eq(`redraw ${uidB}`);
        expect(click3.complete).eq(1);
    });

    // A tied first round, so everyone owes two cards; player 2 lost the second round and redraws first.
    const setupDoubleRedraw = (): GnosticaGame => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["5C", "KS", "AC", "2C", "3C", "4C"];
        g.hands[1] = ["5R", "QS", "AR", "2R", "3R", "4R"];
        for (let i = 0; i < 4; i++) {
            g.move("bid 1");
        }
        return g;
    };

    it("a redraw owing two cards keeps prompting after the first, and ignores a third", () => {
        addResource("en");
        const g = setupDoubleRedraw();
        const first = g.handleClick("", -1, -1, "c5C");
        expect(first).to.deep.include({ move: "redraw 5C", valid: true, complete: -1, canrender: true });
        expect(first.message).eq(i18next.t("apgames:validation.gnostica.INITIAL_INSTRUCTIONS_REDRAW"));
        expect(() => g.clone().move(first.move)).to.throw(); // not yet submittable
        const second = g.handleClick(first.move, -1, -1, "cKS");
        expect(second).to.deep.include({ move: "redraw 5C KS", valid: true, complete: 1 });
        const third = g.handleClick(second.move, -1, -1, "c5R");
        expect(third).to.deep.include({ move: "redraw 5C KS", valid: true, complete: 1 });
        expect(g.handleClick(third.move, -1, -1, "c5C").move).eq("redraw KS"); // a picked card can still be put back
    });

    it("marks the card bid and the cards picked in a redraw, and no others", () => {
        const faces = (g: GnosticaGame, move?: string): Record<string, string> => {
            const shown = new GnosticaGame(g.serialize());
            if (move !== undefined) {
                shown.move(move, { partial: true });
            }
            const legend = (shown.render().at(-1) as APRenderRep).legend!;
            return Object.fromEntries(Object.entries(legend).map(([key, glyph]) => [key, JSON.stringify(glyph)]));
        };
        const changed = (g: GnosticaGame, move: string): string[] => {
            const before = faces(g);
            return Object.entries(faces(g, move)).filter(([key, face]) => /^c/.test(key) && before[key] !== face).map(([key]) => key).sort();
        };
        const bidding = new GnosticaGame(2, ["bidding"]);
        bidding.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        bidding.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"];
        bidding.move("bid 1");
        expect(changed(bidding, "bid 2")).to.deep.equal(["cAR"]);
        const redraw = setupDoubleRedraw();
        expect(changed(redraw, "redraw 5C")).to.deep.equal(["c5C"]);
        expect(changed(redraw, "redraw 5C KS")).to.deep.equal(["c5C", "cKS"]);
    });

    it("clicking a uid not currently in the pool during redraw is rejected", () => {
        const g = setupRedraw();
        const result = g.handleClick("", -1, -1, "cAC"); // AC is in a hand, not the pool
        expect(result.valid).to.be.false;
    });

    it("a full click-driven walk from bid through redraw to a real first move", () => {
        const g = new GnosticaGame(3, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"];
        g.hands[2] = ["PS", "AD", "2D", "3D", "4D", "5D"];

        // Bidding: each player clicks their own high card in turn.
        const bid1 = g.handleClick("", -1, -1, `cKS`);
        g.move(bid1.move);
        const bid2 = g.handleClick("", -1, -1, `cQS`);
        g.move(bid2.move);
        const bid3 = g.handleClick("", -1, -1, `cPS`);
        g.move(bid3.move);
        expect(g.phase).eq("redraw");
        expect(g.turnOrder[0]).eq(1);

        // Redraw: each player in reverse turnOrder clicks their one needed pool card.
        for (let i = 0; i < 3; i++) {
            const click = g.handleClick("", -1, -1, `c${g.biddingPool![0]}`);
            g.move(click.move);
        }
        expect(g.phase).eq("main");
        expect(g.currplayer).eq(1);

        // Normal play resumes, driven by an ordinary click just like any
        // other game - proves the whole variant hands off cleanly.
        expect(() => g.move("place l0 U")).to.not.throw();
    });

    it("render() has no button bar in the bidding or redraw phase, and the pool area only appears once populated", () => {
        addResource("en");
        const bidding = new GnosticaGame(2, ["bidding"]);
        const biddingRep = bidding.render().at(-1) as APRenderRep;
        const biddingBar = biddingRep.areas?.find((a): a is AreaButtonBar => a.type === "buttonBar");
        expect(biddingBar).to.be.undefined;
        const isPool = (a: { label?: unknown }) => typeof a.label === "object" && (a.label as { textKey?: string }).textKey === "apgames:validation.gnostica.LABEL_BIDDING_POOL";
        expect(biddingRep.areas?.some(a => a.type === "pieces" && isPool(a))).to.be.false;

        const redraw = setupRedraw();
        const redrawRep = redraw.render().at(-1) as APRenderRep;
        const redrawBar = redrawRep.areas?.find((a): a is AreaButtonBar => a.type === "buttonBar");
        expect(redrawBar).to.be.undefined;
        const poolArea = redrawRep.areas?.find(a => a.type === "pieces" && isPool(a));
        expect(poolArea).to.not.be.undefined;
    });

    // A live-preview call (move(m, {partial: true}), exactly what the
    // playground/front end uses to render a hover/click preview on a
    // disposable reconstructed instance - see move()'s own docs on
    // `partial`) must never actually commit the bid/redraw for real.
    it("a bid preview (partial: true) must not resolve the round for real", () => {
        const g = new GnosticaGame(2, ["bidding"]);
        g.hands[0] = ["KS", "AC", "2C", "3C", "4C", "5C"];
        g.hands[1] = ["QS", "AR", "2R", "3R", "4R", "5R"];
        g.move("bid 1"); // player 1's real bid
        g.move("bid 1", { partial: true }); // player 2's own preview click
        expect(g.phase).eq("bidding"); // must NOT have jumped to "redraw"
        expect(g.currplayer).eq(2); // must NOT have advanced
        expect(g.bidPositions).to.deep.equal([1, null]); // player 2's slot must still be open
        expect(g.biddingPool!).to.be.empty;
        expect(g.hands[1]).to.deep.equal(["QS", "AR", "2R", "3R", "4R", "5R"]); // untouched
    });

    it("a redraw preview (partial: true) may show the pending pick, but must not advance redrawPos/currplayer/phase", () => {
        const g = setupRedraw();
        const uid = g.biddingPool![0];
        const handBefore = [...g.hands[g.currplayer - 1]];
        g.move(`redraw ${uid}`, { partial: true });
        expect(g.phase).eq("redraw"); // must NOT have advanced to "main"
        expect(g.currplayer).eq(3); // must NOT have moved to the next redrawer
        expect(g.redrawPos).eq(0);
        // The visible pool->hand mutation IS allowed during partial
        // (mirrors cmdDiscard's own precedent), unlike bid's own
        // "nothing to safely preview" case.
        expect(g.hands[2]).to.deep.equal([...handBefore, uid]);
        expect(g.biddingPool!).to.not.include(uid);

        // Confirm the REAL (non-partial) submit, from a fresh instance
        // built off the true persisted state, is unaffected by the
        // preview and works correctly.
        const fresh = new GnosticaGame(g.serialize());
        expect(fresh.phase).eq("redraw");
        expect(fresh.currplayer).eq(3);
        expect(fresh.biddingPool!).to.include(uid); // the preview never actually persisted
    });
});
