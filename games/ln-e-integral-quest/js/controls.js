/**
 * Console-Grade Input Manager v2.0
 * Keyboard + Touch Controls + PlayStation DualSense / Xbox Controller
 * Full focus navigation across Start, Lesson, Gate, Notebook, Pause, and Victory modals.
 */

window.QuestInput = {
  keys: {},
  touch: { left: false, right: false, up: false, down: false, jump: false, dash: false },
  prevJumpPressed: false,
  prevDashPressed: false,

  gamepadSlot: -1,
  gamepadConnected: false,
  prevButtons: {},
  inputLockUntil: 0,
  lastNavDir: null,
  nextNavRepeatAt: 0,

  pauseFocusIdx: 0,
  victoryFocusIdx: 0,
  gateFocusIdx: 0
};

window.lockQuestInput = function(ms = 200) {
  window.QuestInput.inputLockUntil = performance.now() + ms;
};

function applyMenuFocus(selector, key) {
  const items = Array.from(document.querySelectorAll(selector)).filter(el => !el.disabled && !el.closest('.hidden'));
  if (!items.length) return items;
  const len = items.length;
  window.QuestInput[key] = ((window.QuestInput[key] % len) + len) % len;
  items.forEach((el, idx) => el.classList.toggle('gp-focused', idx === window.QuestInput[key]));
  items[window.QuestInput[key]]?.scrollIntoView({ block: 'nearest' });
  return items;
}

window.applyPauseFocus = () => applyMenuFocus('.pause-item', 'pauseFocusIdx');
window.applyVictoryFocus = () => applyMenuFocus('.victory-item', 'victoryFocusIdx');
window.applyGateFocus = () => applyMenuFocus('.gate-opt-btn', 'gateFocusIdx');

function findPad() {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  if (window.QuestInput.gamepadSlot >= 0) {
    const p = pads[window.QuestInput.gamepadSlot];
    if (p && p.connected) return p;
  }
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) {
      window.QuestInput.gamepadSlot = i;
      return pads[i];
    }
  }
  window.QuestInput.gamepadSlot = -1;
  return null;
}

function updatePadUI(gp) {
  const pill = document.getElementById('gpStatusPill');
  const lbl = document.getElementById('gpStatusLabel');
  if (!pill || !lbl) return;
  if (gp) {
    if (!window.QuestInput.gamepadConnected) {
      window.QuestInput.gamepadConnected = true;
      pill.classList.remove('disconnected');
      const id = String(gp.id || '').toLowerCase();
      lbl.textContent = (id.includes('dualsense') || id.includes('054c') || id.includes('dualshock') || id.includes('playstation'))
        ? 'PS5 متصل'
        : 'يد التحكم متصلة';
    }
  } else if (window.QuestInput.gamepadConnected) {
    window.QuestInput.gamepadConnected = false;
    pill.classList.add('disconnected');
    lbl.textContent = 'كيبورد';
  }
}

window.triggerQuestHaptic = async function(duration = 60, weak = 0.35, strong = 0.5) {
  const gp = findPad();
  if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
    try {
      await gp.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0, duration, weakMagnitude: weak, strongMagnitude: strong
      });
    } catch (e) {}
  }
};

function hasActiveGateSlider() {
  const row = document.getElementById('gateSliderRow');
  return row && !row.classList.contains('hidden');
}

function adjustSlider(rowId, sliderId, delta) {
  const row = document.getElementById(rowId);
  const slider = document.getElementById(sliderId);
  if (!row || row.classList.contains('hidden') || !slider) return false;
  const min = parseInt(slider.min, 10) || 1;
  const max = parseInt(slider.max, 10) || 12;
  const cur = parseInt(slider.value, 10) || min;
  const next = Math.max(min, Math.min(max, cur + delta));
  if (next !== cur) {
    slider.value = String(next);
    slider.dispatchEvent(new Event('input'));
    window.QuestAudio?.playUiTick?.();
  }
  return true;
}

window.initQuestControls = function(getGame) {
  window.addEventListener('keydown', (e) => {
    const g = getGame();
    if (!g) return;
    const isRepeat = !!window.QuestInput.keys[e.code];
    window.QuestInput.keys[e.code] = true;

    if (performance.now() < window.QuestInput.inputLockUntil) return;

    if (e.code === 'KeyM' && !isRepeat) {
      document.getElementById('btnToggleAudio')?.click();
      return;
    }
    if (e.code === 'KeyB' && !isRepeat) {
      document.getElementById('btnToggleMusic')?.click();
      return;
    }

    if (g.mode === 'start') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        const next = g.selectedWorldId % 2 === 1 ? g.selectedWorldId + 1 : g.selectedWorldId;
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        const next = g.selectedWorldId % 2 === 0 ? g.selectedWorldId - 1 : g.selectedWorldId;
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        const next = Math.min(4, g.selectedWorldId + 2);
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        const next = Math.max(1, g.selectedWorldId - 2);
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        window.startWorldFromModal(g.selectedWorldId);
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        window.openNotebookModal();
      }
      return;
    }

    if (g.mode === 'lesson') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        window.closeLessonModal();
      }
      return;
    }

    if (g.mode === 'gate') {
      if (e.code === 'Digit1') { e.preventDefault(); window.submitGateAnswer(0); }
      else if (e.code === 'Digit2') { e.preventDefault(); window.submitGateAnswer(1); }
      else if (e.code === 'Digit3') { e.preventDefault(); window.submitGateAnswer(2); }
      else if (e.code === 'Digit4') { e.preventDefault(); window.submitGateAnswer(3); }
      else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (hasActiveGateSlider()) adjustSlider('gateSliderRow', 'gateSlider', -1);
        else { window.QuestInput.gateFocusIdx++; window.applyGateFocus(); window.QuestAudio?.playUiTick?.(); }
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (hasActiveGateSlider()) adjustSlider('gateSliderRow', 'gateSlider', 1);
        else { window.QuestInput.gateFocusIdx--; window.applyGateFocus(); window.QuestAudio?.playUiTick?.(); }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        window.QuestInput.gateFocusIdx += 2;
        window.applyGateFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        window.QuestInput.gateFocusIdx -= 2;
        window.applyGateFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        const items = window.applyGateFocus();
        items[window.QuestInput.gateFocusIdx]?.click();
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        window.toggleGateHint();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        window.closeGateModal();
      }
      return;
    }

    if (g.mode === 'notebook') {
      if (e.code === 'Escape' || e.code === 'KeyH') {
        e.preventDefault();
        window.closeNotebookModal();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        window.cycleNotebookTab?.(1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        window.cycleNotebookTab?.(-1);
      } else if (e.code === 'BracketLeft') {
        adjustSlider('labSliderRow', 'labSlider', -1);
      } else if (e.code === 'BracketRight') {
        adjustSlider('labSliderRow', 'labSlider', 1);
      }
      return;
    }

    if (g.mode === 'pause') {
      const items = window.applyPauseFocus();
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        window.resumeFromPause();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        window.QuestInput.pauseFocusIdx--;
        window.applyPauseFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        window.QuestInput.pauseFocusIdx++;
        window.applyPauseFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        items[window.QuestInput.pauseFocusIdx]?.click();
      }
      return;
    }

    if (g.mode === 'victory') {
      const items = window.applyVictoryFocus();
      if (e.code === 'ArrowLeft' || e.code === 'ArrowDown') {
        e.preventDefault();
        window.QuestInput.victoryFocusIdx++;
        window.applyVictoryFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowUp') {
        e.preventDefault();
        window.QuestInput.victoryFocusIdx--;
        window.applyVictoryFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        items[window.QuestInput.victoryFocusIdx]?.click();
      }
      return;
    }

    // Play Mode single-press triggers
    if (g.mode === 'play') {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if ((e.code === 'Escape' || e.code === 'KeyP') && !isRepeat) {
        e.preventDefault();
        window.openPauseModal();
      } else if (e.code === 'KeyE' && !isRepeat) {
        e.preventDefault();
        window.triggerHeroInteract();
      } else if (e.code === 'KeyH' && !isRepeat) {
        e.preventDefault();
        window.openNotebookModal();
      } else if (e.code === 'KeyR' && !isRepeat) {
        e.preventDefault();
        window.startWorldFromModal(g.world.id, true);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    window.QuestInput.keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    window.QuestInput.keys = {};
    window.QuestInput.touch = { left: false, right: false, up: false, down: false, jump: false, dash: false };
  });

  const bindHold = (elId, key) => {
    const el = document.getElementById(elId);
    if (!el) return;
    const on = (e) => {
      e.preventDefault();
      window.QuestAudio?.init?.();
      window.QuestInput.touch[key] = true;
      el.classList.add('active');
    };
    const off = (e) => {
      if (e) e.preventDefault();
      window.QuestInput.touch[key] = false;
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  };

  bindHold('btnTouchLeft', 'left');
  bindHold('btnTouchRight', 'right');
  bindHold('btnTouchUp', 'up');
  bindHold('btnTouchDown', 'down');
  bindHold('btnTouchJump', 'jump');
  bindHold('btnTouchDash', 'dash');

  const interactBtn = document.getElementById('btnTouchInteract');
  if (interactBtn) {
    interactBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.QuestAudio?.init?.();
      window.triggerHeroInteract();
    });
  }
};

function readNavDir(gp, now, locked) {
  if (locked) return null;
  const lx = gp.axes[0] || 0;
  const ly = gp.axes[1] || 0;
  const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
  let dir = null;

  if (b(12) || ly < -0.55) dir = 'up';
  else if (b(13) || ly > 0.55) dir = 'down';
  else if (b(14) || lx < -0.55) dir = 'left';
  else if (b(15) || lx > 0.55) dir = 'right';

  if (!dir) {
    window.QuestInput.lastNavDir = null;
    window.QuestInput.nextNavRepeatAt = 0;
    return null;
  }
  if (dir !== window.QuestInput.lastNavDir) {
    window.QuestInput.lastNavDir = dir;
    window.QuestInput.nextNavRepeatAt = now + 240;
    return dir;
  }
  if (now >= window.QuestInput.nextNavRepeatAt) {
    window.QuestInput.nextNavRepeatAt = now + 130;
    return dir;
  }
  return null;
}

window.pollQuestInputs = function(g) {
  const gp = findPad();
  updatePadUI(gp);

  const k = window.QuestInput.keys;
  const t = window.QuestInput.touch;

  let moveX = 0;
  let moveY = 0;
  if (k.ArrowLeft || k.KeyA || t.left) moveX -= 1;
  if (k.ArrowRight || k.KeyD || t.right) moveX += 1;
  if (k.ArrowUp || k.KeyW || t.up) moveY -= 1;
  if (k.ArrowDown || k.KeyS || t.down) moveY += 1;

  let jumpHeld = !!(k.Space || k.KeyW || k.ArrowUp || t.jump);
  let dashHeld = !!(k.ShiftLeft || k.ShiftRight || k.KeyC || t.dash);
  let sprintHeld = !!(k.ShiftLeft || k.ShiftRight);

  const now = performance.now();
  const locked = now < window.QuestInput.inputLockUntil;

  if (gp) {
    const lx = Math.abs(gp.axes[0] || 0) > 0.2 ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1] || 0) > 0.2 ? gp.axes[1] : 0;
    const btnDown = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.55));
    const edge = (i) => {
      const cur = btnDown(i);
      const prev = !!window.QuestInput.prevButtons[i];
      window.QuestInput.prevButtons[i] = cur;
      return !locked && cur && !prev;
    };

    const eCross = edge(0);
    const eCircle = edge(1);
    const eSquare = edge(2);
    const eTri = edge(3);
    const eL1 = edge(4);
    const eR1 = edge(5);
    const eSelect = edge(8);
    const eOptions = edge(9);
    const navDir = readNavDir(gp, now, locked);

    if (eSelect) {
      document.getElementById('btnToggleAudio')?.click();
    }

    if (Math.abs(lx) > 0.2) moveX = lx;
    else {
      if (btnDown(14)) moveX = -1;
      if (btnDown(15)) moveX = 1;
    }

    if (Math.abs(ly) > 0.2) moveY = ly;
    else {
      if (btnDown(12)) moveY = -1;
      if (btnDown(13)) moveY = 1;
    }

    if (btnDown(0)) jumpHeld = true;
    if (btnDown(1) || btnDown(6) || btnDown(7)) {
      dashHeld = true;
      sprintHeld = true;
    }

    if (g.mode === 'start') {
      if (navDir === 'left') {
        const next = g.selectedWorldId % 2 === 1 ? g.selectedWorldId + 1 : g.selectedWorldId;
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (navDir === 'right') {
        const next = g.selectedWorldId % 2 === 0 ? g.selectedWorldId - 1 : g.selectedWorldId;
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (navDir === 'down') {
        const next = Math.min(4, g.selectedWorldId + 2);
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (navDir === 'up') {
        const next = Math.max(1, g.selectedWorldId - 2);
        if (!window.isWorldUnlocked || window.isWorldUnlocked(next)) window.selectStartWorld(next);
      } else if (eCross) window.startWorldFromModal(g.selectedWorldId);
      else if (eTri) window.openNotebookModal();
    } else if (g.mode === 'lesson') {
      if (eCross || eCircle) window.closeLessonModal();
    } else if (g.mode === 'gate') {
      if (eCross) window.submitGateAnswer(0);
      else if (eCircle) window.submitGateAnswer(1);
      else if (eSquare) window.submitGateAnswer(2);
      else if (eTri) window.submitGateAnswer(3);
      else if (eR1) window.toggleGateHint();
      else if (navDir === 'left') adjustSlider('gateSliderRow', 'gateSlider', -1);
      else if (navDir === 'right') adjustSlider('gateSliderRow', 'gateSlider', 1);
      else if (eOptions) window.closeGateModal();
    } else if (g.mode === 'notebook') {
      if (eCircle || eTri || eOptions) window.closeNotebookModal();
      else if (eL1 || navDir === 'right') window.cycleNotebookTab?.(-1);
      else if (eR1 || navDir === 'left') window.cycleNotebookTab?.(1);
      else if (navDir === 'down') {
        document.getElementById('notebookContent')?.scrollBy({ top: 110, behavior: 'smooth' });
      } else if (navDir === 'up') {
        document.getElementById('notebookContent')?.scrollBy({ top: -110, behavior: 'smooth' });
      }
    } else if (g.mode === 'pause') {
      const items = window.applyPauseFocus();
      if (eCircle || eOptions) window.resumeFromPause();
      else if (navDir === 'up') {
        window.QuestInput.pauseFocusIdx--;
        window.applyPauseFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (navDir === 'down') {
        window.QuestInput.pauseFocusIdx++;
        window.applyPauseFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (eCross) {
        items[window.QuestInput.pauseFocusIdx]?.click();
      }
    } else if (g.mode === 'victory') {
      const items = window.applyVictoryFocus();
      if (navDir === 'left' || navDir === 'down') {
        window.QuestInput.victoryFocusIdx++;
        window.applyVictoryFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (navDir === 'right' || navDir === 'up') {
        window.QuestInput.victoryFocusIdx--;
        window.applyVictoryFocus();
        window.QuestAudio?.playUiTick?.();
      } else if (eCross) {
        items[window.QuestInput.victoryFocusIdx]?.click();
      } else if (eCircle) {
        document.querySelector('#victoryModal a')?.click();
      }
    } else if (g.mode === 'play') {
      if (eSquare) window.triggerHeroInteract();
      if (eTri) window.openNotebookModal();
      if (eOptions) window.openPauseModal();
    }
  }

  const jumpJustPressed = !locked && jumpHeld && !window.QuestInput.prevJumpPressed;
  window.QuestInput.prevJumpPressed = jumpHeld;

  const dashJustPressed = !locked && dashHeld && !window.QuestInput.prevDashPressed;
  window.QuestInput.prevDashPressed = dashHeld;

  return {
    moveX: Math.max(-1, Math.min(1, moveX)),
    moveY: Math.max(-1, Math.min(1, moveY)),
    jumpHeld,
    jumpJustPressed,
    dashJustPressed,
    sprintHeld
  };
};
