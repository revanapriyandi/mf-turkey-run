// Keyboard and mouse. Jump is an edge plus a hold, so a tap hops and a hold clears the oven.

import { VIEW } from './config.js';

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyZ']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const SPRINT = new Set(['ShiftLeft', 'ShiftRight']);

export function createInput(canvas) {
  const keys = new Set();
  const frame = reset();
  let pointerJump = false;
  let pointerDown = false;

  function reset() {
    return {
      jumpEdge: false,
      jumpRelease: false,
      jumpHeld: false,
      downHeld: false,
      downEdge: false,
      sprintHeld: false,
      confirmEdge: false,
      pauseEdge: false,
      restartEdge: false,
      muteEdge: false,
      click: null,
    };
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function onKey(event, down) {
    if (event.repeat) return;
    keys[down ? 'add' : 'delete'](event.code);
    if (JUMP.has(event.code)) {
      if (down) frame.jumpEdge = true;
      else frame.jumpRelease = true;
      if (event.code === 'Space' && down) frame.confirmEdge = true;
    } else if (DOWN.has(event.code) && down) frame.downEdge = true;
    else if (event.code === 'Enter' && down) frame.confirmEdge = true;
    else if ((event.code === 'Escape' || event.code === 'KeyP') && down) frame.pauseEdge = true;
    else if (event.code === 'KeyR' && down) frame.restartEdge = true;
    else if (event.code === 'KeyM' && down) frame.muteEdge = true;
    if (JUMP.has(event.code) || DOWN.has(event.code) || SPRINT.has(event.code) || event.code === 'Space') {
      event.preventDefault();
    }
  }

  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));

  canvas.addEventListener('pointerdown', (event) => {
    const at = point(event);
    frame.click = at;
    if (event.button === 2 || at.y > VIEW.height * 0.72) {
      pointerDown = true;
      frame.downEdge = true;
    } else {
      pointerJump = true;
      frame.jumpEdge = true;
      frame.confirmEdge = true;
    }
    event.preventDefault();
  });
  window.addEventListener('pointerup', (event) => {
    if (event.button === 2) pointerDown = false;
    if (pointerJump) {
      pointerJump = false;
      frame.jumpRelease = true;
    }
    if (event.button === 0 && pointerDown) pointerDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('blur', () => {
    keys.clear();
    pointerJump = false;
    pointerDown = false;
  });

  return {
    take() {
      const jumpHeld = pointerJump || [...JUMP].some((code) => keys.has(code));
      const downHeld = pointerDown || [...DOWN].some((code) => keys.has(code));
      const sprintHeld = [...SPRINT].some((code) => keys.has(code));
      const out = {
        jumpEdge: frame.jumpEdge,
        jumpRelease: frame.jumpRelease,
        jumpHeld,
        downHeld,
        downEdge: frame.downEdge,
        sprintHeld,
        confirmEdge: frame.confirmEdge,
        pauseEdge: frame.pauseEdge,
        restartEdge: frame.restartEdge,
        muteEdge: frame.muteEdge,
        click: frame.click,
      };
      frame.jumpEdge = false;
      frame.jumpRelease = false;
      frame.downEdge = false;
      frame.confirmEdge = false;
      frame.pauseEdge = false;
      frame.restartEdge = false;
      frame.muteEdge = false;
      frame.click = null;
      return out;
    },
  };
}

export function hitButton(box, point) {
  if (!point) return false;
  return point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
}
