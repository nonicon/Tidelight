// The inventory strip: the objects Mara carries, drawn as icons along the
// bottom of the screen. Click an object to pick it up in her hand, then click
// a hotspot to use it there; click it again to put it away.

import { INVENTORY, PALETTE } from './config.js';
import { drawItemIcon, roundRect } from './art.js';
import { ITEMS } from './world.js';

export class Inventory {
  constructor() {
    this.items = [];
    this.selected = null;
  }

  has(itemId) {
    return this.items.includes(itemId);
  }

  add(itemId) {
    if (!this.has(itemId)) this.items.push(itemId);
  }

  remove(itemId) {
    this.items = this.items.filter((id) => id !== itemId);
    if (this.selected === itemId) this.selected = null;
  }

  select(itemId) {
    this.selected = this.selected === itemId ? null : itemId;
  }

  clearSelection() {
    this.selected = null;
  }

  /** The slot rectangle for the item at this index, or null. */
  slotRect(index) {
    if (index < 0 || index >= INVENTORY.slots) return null;
    return {
      x: INVENTORY.x + index * (INVENTORY.slot + INVENTORY.gap),
      y: INVENTORY.y,
      w: INVENTORY.slot,
      h: INVENTORY.slot,
    };
  }

  /** Which inventory slot, if any, contains the point (x, y). */
  slotAt(x, y) {
    for (let index = 0; index < this.items.length; index += 1) {
      const rect = this.slotRect(index);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        return index;
      }
    }
    return -1;
  }

  /** Draw the strip: empty slots, item icons, and the selected item's name. */
  draw(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,14,28,0.72)';
    roundRect(ctx, 8, INVENTORY.y - 14, 560, INVENTORY.slot + 28, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.uiMuted;
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('SATCHEL', INVENTORY.x, INVENTORY.y - 2);
    for (let index = 0; index < INVENTORY.slots; index += 1) {
      const rect = this.slotRect(index);
      ctx.fillStyle = 'rgba(244,234,210,0.10)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(244,234,210,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const itemId = this.items[index];
      if (itemId !== undefined) {
        drawItemIcon(ctx, itemId, rect.x, rect.y, rect.w);
        if (this.selected === itemId) {
          ctx.strokeStyle = PALETTE.uiEdge;
          ctx.lineWidth = 3;
          roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 10);
          ctx.stroke();
          ctx.fillStyle = PALETTE.uiText;
          ctx.font = '600 13px Georgia, serif';
          ctx.fillText(ITEMS[itemId].name, rect.x, rect.y + rect.h + 18);
        }
      }
    }
    ctx.restore();
  }
}
