// The engine of Tidelight: game state, the walk-to-click loop, hotspot
// actions, inventory use, scene changes and the ending. It owns no pixels
// itself — painting lives in art.js, panels in ui.js, Mara in character.js.

import { ARRIVE_EPSILON, DIALOGUE, GROUND_TOP, INVENTORY, PALETTE, VIEW_HEIGHT, VIEW_WIDTH, WALK_SPEED } from './config.js';
import { drawItemIcon, drawSparkle, paintCliff, paintCottageInterior, paintLampRoom, roundRect } from './art.js';
import { drawMara } from './character.js';
import { Dialogue, ENDING_LINES, LETTER_LINES, NARRATOR, bramLines } from './dialogue.js';
import { Inventory } from './inventory.js';
import { HOTSPOTS, ITEMS, SCENE_ENTRANCES, USE_FAILURES, USE_RULES, WALK_BANDS } from './world.js';
import { drawCursor, drawCursorLabel, drawDialogueBar, drawEndingScreen, drawHintButton, drawTitleScreen, drawTopBar } from './ui.js';
import { insideRect } from './input.js';
import { isMuted, playClick, playCreak, playGull, playPaper, playPickup, playSuccess, setMuted, unlockAudio } from './audio.js';

const MUTE_BUTTON = { x: VIEW_WIDTH - 52, y: 8, w: 30, h: 28 };
const HINT_BUTTON = { x: VIEW_WIDTH - 120, y: VIEW_HEIGHT - 48, w: 104, h: 32 };

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = 'title';
    this.scene = 'cliff';
    this.time = 0;
    this.flags = this.freshFlags();
    this.inventory = new Inventory();
    this.dialogue = new Dialogue();
    this.mara = {
      x: SCENE_ENTRANCES.cliff.x,
      y: SCENE_ENTRANCES.cliff.y,
      targetX: SCENE_ENTRANCES.cliff.x,
      targetY: SCENE_ENTRANCES.cliff.y,
      walking: false,
      facing: 1,
      walkPhase: 0,
    };
    this.pendingAction = null;
    this.hover = null;
    this.mouse = { x: 0, y: 0 };
    this.clicks = 0;
    this.startTime = 0;
    this.endingPending = false;
    this.shotMode = false;
    this.gullTimer = 6;
  }

  freshFlags() {
    return {
      talkedBram: false,
      cottageUnlocked: false,
      keyTaken: false,
      letterTaken: false,
      letterRead: false,
      letterShown: false,
      stairKeyGiven: false,
      towerUnlocked: false,
      drawerOpen: false,
      oilTaken: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
    };
  }

  reset() {
    this.mode = 'title';
    this.scene = 'cliff';
    this.flags = this.freshFlags();
    this.inventory = new Inventory();
    this.dialogue = new Dialogue();
    this.mara.x = SCENE_ENTRANCES.cliff.x;
    this.mara.y = SCENE_ENTRANCES.cliff.y;
    this.mara.targetX = this.mara.x;
    this.mara.targetY = this.mara.y;
    this.mara.walking = false;
    this.pendingAction = null;
    this.hover = null;
    this.clicks = 0;
    this.startTime = this.time;
    this.endingPending = false;
  }

  start() {
    this.mode = 'play';
    this.startTime = this.time;
    unlockAudio();
    this.dialogue.sayOne(NARRATOR, 'The lamp is dark, the tide is turning, and the fleet is out there in the black. Bram is waiting by the path — I should talk to him.');
  }

  objective() {
    const f = this.flags;
    if (!f.talkedBram) return 'Talk to Bram, the old keeper.';
    if (!f.cottageUnlocked) return 'Find the cottage key and open the cottage door.';
    if (!f.oilTaken || !f.matchesTaken) return 'Search the cottage: oil for the lamp, matches for the flame.';
    if (!f.letterShown) return 'Show Bram the letter from the desk.';
    if (!f.towerUnlocked) return 'Unlock the tower stair with the stair key.';
    if (!f.lampLit) return 'Climb to the lamp room and relight the great lamp.';
    return 'The light is home.';
  }

  hint() {
    const f = this.flags;
    if (!f.talkedBram) return 'Bram is waiting on the path. He knows this lighthouse better than anyone.';
    if (!f.cottageUnlocked) return 'Mother hid the cottage key close to the door. Something on the ground looks lifted.';
    if (!f.oilTaken || !f.matchesTaken) return 'The oil can stands by the stove. The matches sleep in the drawer chest.';
    if (!f.letterShown) return 'The letter on the desk was meant for you. Bram should see it.';
    if (!f.towerUnlocked) return 'The stair key Bram gave you fits the iron-bound tower door.';
    if (!f.lampLit) return 'The lamp drinks oil first, then a flame. In that order.';
    return 'The light is home. Enjoy the view.';
  }

  // -- hotspots -------------------------------------------------------------

  isHotspotGone(hotspot) {
    if (hotspot.id === 'letter' && this.flags.letterTaken) return true;
    if (hotspot.id === 'oilcan' && this.flags.oilTaken) return true;
    return false;
  }

  hotspotAt(x, y) {
    for (const hotspot of HOTSPOTS) {
      if (hotspot.scene !== this.scene) continue;
      if (this.isHotspotGone(hotspot)) continue;
      if (insideRect(x, y, hotspot)) return hotspot;
    }
    return null;
  }

  // -- movement --------------------------------------------------------------

  walkTo(x, y, pendingAction) {
    const band = WALK_BANDS[this.scene];
    const clampedY = Math.min(band.bottom, Math.max(band.top, y));
    this.mara.targetX = Math.min(VIEW_WIDTH - 30, Math.max(30, x));
    this.mara.targetY = clampedY;
    this.mara.walking = true;
    this.pendingAction = pendingAction || null;
  }

  update(dt) {
    this.time += dt;
    this.gullTimer -= dt;
    if (this.gullTimer <= 0) {
      this.gullTimer = 9 + Math.random() * 8;
      if (this.scene === 'cliff' && this.mode === 'play') playGull();
    }
    if (!this.mara.walking) return;
    const dx = this.mara.targetX - this.mara.x;
    const dy = this.mara.targetY - this.mara.y;
    const distance = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (distance <= Math.max(step, ARRIVE_EPSILON)) {
      this.mara.x = this.mara.targetX;
      this.mara.y = this.mara.targetY;
      this.mara.walking = false;
      const action = this.pendingAction;
      this.pendingAction = null;
      if (action !== null) this.runPendingAction(action);
      return;
    }
    this.mara.x += (dx / distance) * step;
    this.mara.y += (dy / distance) * step;
    this.mara.facing = dx >= 0 ? 1 : -1;
    this.mara.walkPhase += dt * 9;
  }

  runPendingAction(action) {
    if (action.type === 'hotspot') this.runHotspotAction(action.hotspot);
    else if (action.type === 'use') this.useItemOn(action.hotspot, action.item);
  }

  // -- actions ---------------------------------------------------------------

  changeScene(scene) {
    this.scene = scene;
    const entrance = SCENE_ENTRANCES[scene];
    this.mara.x = entrance.x;
    this.mara.y = entrance.y;
    this.mara.targetX = entrance.x;
    this.mara.targetY = entrance.y;
    this.mara.walking = false;
    this.pendingAction = null;
    this.hover = null;
  }

  runHotspotAction(hotspot) {
    const f = this.flags;
    playClick();
    switch (hotspot.action) {
      case 'talkBram': {
        this.dialogue.say(bramLines(f));
        f.talkedBram = true;
        break;
      }
      case 'takeKey': {
        if (f.keyTaken) {
          this.dialogue.sayOne(NARRATOR, 'The mat lies flat now. The key is in my satchel.');
        } else {
          f.keyTaken = true;
          this.inventory.add('key');
          playPickup();
          this.dialogue.sayOne(NARRATOR, 'Under the mat — the little brass key, right where Mother always hid it.');
        }
        break;
      }
      case 'openCottageDoor': {
        if (f.cottageUnlocked) {
          playCreak();
          this.changeScene('cottage');
        } else if (!f.talkedBram) {
          this.dialogue.sayOne(NARRATOR, 'Locked. Bram will know where Mother kept the key — I should ask him.');
        } else {
          this.dialogue.sayOne(NARRATOR, 'Locked. Mother hid the key somewhere close to this door. Bram said so.');
        }
        break;
      }
      case 'openLighthouseDoor': {
        if (f.towerUnlocked) {
          playCreak();
          this.changeScene('lamp');
        } else {
          this.dialogue.sayOne(NARRATOR, 'Locked fast. The stair key hangs with Bram, and he will not part with it lightly.');
        }
        break;
      }
      case 'takeLetter': {
        f.letterTaken = true;
        f.letterRead = true;
        this.inventory.add('letter');
        playPaper();
        this.dialogue.say(LETTER_LINES);
        break;
      }
      case 'openDrawer': {
        if (!f.drawerOpen) {
          f.drawerOpen = true;
          f.matchesTaken = true;
          this.inventory.add('matches');
          playCreak();
          this.dialogue.sayOne(NARRATOR, 'Matches, kept dry in waxed paper. Mother thought of everything, even in a letter.');
        } else {
          this.dialogue.sayOne(NARRATOR, 'The drawer is open. Nothing left inside but dust and a pressed flower.');
        }
        break;
      }
      case 'takeOil': {
        f.oilTaken = true;
        this.inventory.add('oilcan');
        playPickup();
        this.dialogue.sayOne(NARRATOR, 'The oil can is heavy. Half full — enough for one long night of light.');
        break;
      }
      case 'exitCottage': {
        playCreak();
        this.changeScene('cliff');
        break;
      }
      case 'inspectLamp': {
        if (f.lampLit) {
          this.dialogue.sayOne(NARRATOR, 'The great lamp burns gold and steady. The whole point can see it now.');
        } else if (f.lampOiled) {
          this.dialogue.sayOne(NARRATOR, 'The wick is soaked and ready. It only wants a flame now.');
        } else {
          this.dialogue.sayOne(NARRATOR, 'The great lamp is cold and dark. It needs oil first — then a flame.');
        }
        break;
      }
      case 'goDownStairs': {
        this.changeScene('cliff');
        break;
      }
      default: {
        this.dialogue.sayOne(NARRATOR, hotspot.look);
        break;
      }
    }
  }

  useItemOn(hotspot, itemId) {
    const f = this.flags;
    // Special cases the rules table cannot express.
    if (hotspot.id === 'lamp' && itemId === 'matches' && !f.lampOiled) {
      this.dialogue.sayOne(NARRATOR, USE_FAILURES.matchesLampDry);
      return;
    }
    if (hotspot.id === 'lamp' && itemId === 'oilcan' && f.lampOiled) {
      this.dialogue.sayOne(NARRATOR, USE_FAILURES.alreadyOiled);
      return;
    }
    const rule = USE_RULES.find((candidate) => candidate.item === itemId && candidate.hotspot === hotspot.id);
    if (rule === undefined) {
      this.dialogue.sayOne(NARRATOR, hotspot.id === 'lamp' || hotspot.id === 'bram' ? USE_FAILURES.wrongItem : USE_FAILURES.wrongPlace);
      return;
    }
    if (rule.needs !== null && !f[rule.needs]) {
      this.dialogue.sayOne(NARRATOR, USE_FAILURES.matchesLampDry);
      return;
    }
    playClick();
    this.dialogue.sayOne(NARRATOR, rule.success);
    switch (rule.effect) {
      case 'unlockCottage':
        f.cottageUnlocked = true;
        playCreak();
        break;
      case 'giveLetter':
        f.letterShown = true;
        f.stairKeyGiven = true;
        this.inventory.add('stairkey');
        playPickup();
        break;
      case 'unlockTower':
        f.towerUnlocked = true;
        playCreak();
        break;
      case 'oilLamp':
        f.lampOiled = true;
        this.inventory.remove('oilcan');
        break;
      case 'lightLamp': {
        f.lampLit = true;
        playSuccess();
        this.dialogue.say(ENDING_LINES);
        this.endingPending = true;
        break;
      }
      default:
        break;
    }
    this.inventory.clearSelection();
  }

  // -- input -----------------------------------------------------------------

  onHover(x, y) {
    this.mouse = { x, y };
    if (this.mode !== 'play') {
      this.hover = null;
      return;
    }
    if (this.dialogue.active) {
      this.hover = null;
      return;
    }
    this.hover = this.hotspotAt(x, y);
  }

  onClick(x, y) {
    this.clicks += 1;
    unlockAudio();
    if (insideRect(x, y, MUTE_BUTTON)) {
      setMuted(!isMuted());
      return;
    }
    if (this.mode === 'title') {
      this.start();
      return;
    }
    if (this.mode === 'ending') {
      this.reset();
      return;
    }
    if (this.dialogue.active) {
      this.advanceDialogue();
      return;
    }
    if (insideRect(x, y, HINT_BUTTON)) {
      this.dialogue.sayOne(NARRATOR, this.hint());
      return;
    }
    const slot = this.inventory.slotAt(x, y);
    if (slot >= 0) {
      const itemId = this.inventory.items[slot];
      this.inventory.select(itemId);
      playClick();
      return;
    }
    const hotspot = this.hotspotAt(x, y);
    if (hotspot !== null) {
      const selected = this.inventory.selected;
      if (selected !== null) {
        this.walkTo(hotspot.approach.x, hotspot.approach.y, { type: 'use', hotspot, item: selected });
      } else {
        this.walkTo(hotspot.approach.x, hotspot.approach.y, { type: 'hotspot', hotspot });
      }
      return;
    }
    // Empty ground: walk there.
    this.inventory.clearSelection();
    this.walkTo(x, y, null);
  }

  onAdvance() {
    if (this.mode === 'title') {
      this.start();
      return;
    }
    if (this.mode === 'ending') {
      this.reset();
      return;
    }
    if (this.dialogue.active) this.advanceDialogue();
  }

  advanceDialogue() {
    playClick();
    const stillOpen = this.dialogue.advance();
    if (!stillOpen && this.endingPending) {
      this.endingPending = false;
      this.mode = 'ending';
    }
  }

  onEscape() {
    if (this.dialogue.active) {
      this.dialogue.clear();
      if (this.endingPending) {
        this.endingPending = false;
        this.mode = 'ending';
      }
      return;
    }
    this.inventory.clearSelection();
  }

  onToggleMute() {
    setMuted(!isMuted());
  }

  onSelectSlot(index) {
    const itemId = this.inventory.items[index];
    if (itemId !== undefined) this.inventory.select(itemId);
  }

  // -- rendering ---------------------------------------------------------------

  render() {
    const ctx = this.ctx;
    const f = this.flags;
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (this.scene === 'cliff') paintCliff(ctx, this.time, f.lampLit);
    else if (this.scene === 'cottage') paintCottageInterior(ctx, this.time);
    else paintLampRoom(ctx, this.time, f.lampLit);
    if (this.scene === 'cliff') this.drawBram(ctx);
    // Sparkles mark the hotspots that can be used right now.
    if (this.mode === 'play' && !this.dialogue.active) {
      for (const hotspot of HOTSPOTS) {
        if (hotspot.scene !== this.scene || this.isHotspotGone(hotspot)) continue;
        drawSparkle(ctx, hotspot.x + hotspot.w / 2, hotspot.y + 6, this.time, 1);
      }
    }
    if (this.mode !== 'title') {
      drawMara(ctx, this.mara.x, this.mara.y, this.mara.facing, this.mara.walkPhase, this.mara.walking);
    }
    // Hover ring on the hotspot under the cursor.
    if (this.hover !== null && this.mode === 'play') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, this.hover.x - 4, this.hover.y - 4, this.hover.w + 8, this.hover.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
    drawTopBar(ctx, this.objective(), isMuted());
    this.inventory.draw(ctx);
    drawHintButton(ctx);
    drawDialogueBar(ctx, this.dialogue);
    if (this.hover !== null && this.mode === 'play' && !this.dialogue.active) {
      const selectedName = this.inventory.selected !== null ? ITEMS[this.inventory.selected].name : null;
      drawCursorLabel(ctx, this.mouse.x, this.mouse.y, this.hover.verb, this.hover.label, selectedName);
    }
    if (this.mode === 'title') drawTitleScreen(ctx, this.time);
    if (this.mode === 'ending') {
      const minutes = Math.max(1, Math.round((this.time - this.startTime) / 60));
      drawEndingScreen(ctx, { minutes, clicks: this.clicks });
    }
    if (this.mode === 'play' && !this.dialogue.active) {
      drawCursor(ctx, this.mouse.x, this.mouse.y);
    }
  }

  // Bram, the old keeper, waiting by the path with his walking stick.
  drawBram(ctx) {
    const x = 742;
    const y = 620;
    const sway = Math.sin(this.time * 0.8) * 1.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Walking stick.
    ctx.strokeStyle = '#4a3226';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(28, -96);
    ctx.stroke();
    // Long grey coat.
    ctx.fillStyle = '#5c5648';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-24, -56, -10, -74);
    ctx.lineTo(10, -74);
    ctx.quadraticCurveTo(24, -56, 20, 0);
    ctx.quadraticCurveTo(0, 7, -20, 0);
    ctx.closePath();
    ctx.fill();
    // Head, beard and cap.
    ctx.fillStyle = '#e8c9a0';
    ctx.beginPath();
    ctx.arc(0, -84, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9d4c9';
    ctx.beginPath();
    ctx.ellipse(2, -74, 9, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#3a3348';
    ctx.beginPath();
    ctx.arc(0, -92, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-11, -94, 22, 4);
    // One arm resting on the stick, swaying gently.
    ctx.strokeStyle = '#4e483c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, -62);
    ctx.quadraticCurveTo(20 + sway, -50, 25, -40);
    ctx.stroke();
    ctx.restore();
  }
}
