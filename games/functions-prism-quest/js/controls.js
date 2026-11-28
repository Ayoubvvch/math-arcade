/**
 * Prism Quest — 100% Controller (PS5 DualSense / Xbox / Generic) + Keyboard + Touch Input Manager
 */

(function() {
  window.PrismInput = {
    keys: {},
    touch: { left: false, right: false, jump: false },
    gamepadSlot: -1,
    gamepadConnected: false,
    prevButtons: {},
    inputLockUntil: 0,
    lastNavDir: null,
    nextNavRepeatAt: 0,
    startFocusIdx: 0,
    pauseFocusIdx: 0,
    gateFocusIdx: 0,
    victoryFocusIdx: 0
  };

  window.lockPrismInput = function(ms = 200) {
    window.PrismInput.inputLockUntil = performance.now() + ms;
  };

  function applyFocus(selector, key) {
    const items = Array.from(document.querySelectorAll(selector));
    if (!items.length) return;
    window.PrismInput[key] = ((window.PrismInput[key] % items.length) + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle('gp-focused', i === window.PrismInput[key]));
    items[window.PrismInput[key]]?.scrollIntoView({ block: 'nearest' });
  }

  window.applyStartFocus = () => applyFocus('#startModal .world-card, #startModal .start-footer-actions .arcade-btn', 'startFocusIdx');
  window.applyPauseFocus = () => applyFocus('.pause-item', 'pauseFocusIdx');
  window.applyGateFocus = () => applyFocus('.gate-opt-btn', 'gateFocusIdx');
  window.applyVictoryFocus = () => applyFocus('.victoria-item', 'victoryFocusIdx');

  function findPad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (window.PrismInput.gamepadSlot >= 0) {
      const p = pads[window.PrismInput.gamepadSlot];
      if (p && p.connected) return p;
    }
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        window.PrismInput.gamepadSlot = i;
        return pads[i];
      }
    }
    window.PrismInput.gamepadSlot = -1;
    return null;
  }

  function updatePadUI(gp) {
    const pill = document.getElementById('gpStatusPill');
    const lbl = document.getElementById('gpStatusLabel');
    if (!pill || !lbl) return;
    if (gp) {
      if (!window.PrismInput.gamepadConnected) {
        window.PrismInput.gamepadConnected = true;
        pill.classList.remove('disconnected');
        const id = String(gp.id || '').toLowerCase();
        lbl.textContent = (id.includes('dualsense') || id.includes('054c') || id.includes('dualshock') || id.includes('playstation'))
          ? 'PS5 متصل'
          : 'يد التحكم متصلة';
      }
    } else if (window.PrismInput.gamepadConnected) {
      window.PrismInput.gamepadConnected = false;
      pill.classList.add('disconnected');
      lbl.textContent = 'كيبورد';
    }
  }

  window.triggerPrismHaptic = async function(duration = 60, weak = 0.35, strong = 0.5) {
    const gp = findPad();
    if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
      try {
        await gp.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0, duration, weakMagnitude: weak, strongMagnitude: strong
        });
      } catch (e) {}
    }
  };

  function adjustSlider(elId, delta) {
    const slider = document.getElementById(elId);
    if (!slider) return false;
    const min = parseInt(slider.min, 10) || 0;
    const max = parseInt(slider.max, 10) || 5;
    const cur = parseInt(slider.value, 10) || 0;
    const next = Math.max(min, Math.min(max, cur + delta));
    if (next !== cur) {
      slider.value = String(next);
      slider.dispatchEvent(new Event('input'));
      window.PrismAudio?.play('uiTick');
    }
    return true;
  }

  window.initPrismControls = function(getApp) {
    window.addEventListener('keydown', (e) => {
      const app = getApp();
      if (!app) return;
      const isRepeat = !!window.PrismInput.keys[e.code];
      window.PrismInput.keys[e.code] = true;

      if (performance.now() < window.PrismInput.inputLockUntil) return;

      if (e.code === 'KeyM' && !isRepeat) {
        document.getElementById('btnToggleAudio')?.click();
        return;
      }

      if (app.mode === 'start') {
        const items = Array.from(document.querySelectorAll('#startModal .world-card, #startModal .start-footer-actions .arcade-btn'));
        if (e.code === 'ArrowLeft' || e.code === 'ArrowDown' || e.code === 'KeyA' || e.code === 'KeyS') {
          e.preventDefault();
          window.PrismInput.startFocusIdx += (e.code === 'ArrowDown' || e.code === 'KeyS') ? 2 : 1;
          window.applyStartFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'KeyD' || e.code === 'KeyW') {
          e.preventDefault();
          window.PrismInput.startFocusIdx -= (e.code === 'ArrowUp' || e.code === 'KeyW') ? 2 : 1;
          window.applyStartFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          items[window.PrismInput.startFocusIdx]?.click();
        } else if (e.code === 'KeyH') {
          e.preventDefault();
          window.openPrismNotebook();
        }
        return;
      }

      if (app.mode === 'pause') {
        const items = Array.from(document.querySelectorAll('.pause-item'));
        if ((e.code === 'Escape' || e.code === 'KeyP') && !isRepeat) {
          e.preventDefault();
          window.resumePrismPause();
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          window.PrismInput.pauseFocusIdx--;
          window.applyPauseFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          window.PrismInput.pauseFocusIdx++;
          window.applyPauseFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          items[window.PrismInput.pauseFocusIdx]?.click();
        }
        return;
      }

      if (app.mode === 'notebook') {
        if (e.code === 'Escape' || e.code === 'KeyH') {
          e.preventDefault();
          window.closePrismNotebook();
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          if (app.activeNotebookTab === 'lab_exam') adjustSlider('nbLabSlider', -1);
          else window.cyclePrismNotebookTab(1);
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          if (app.activeNotebookTab === 'lab_exam') adjustSlider('nbLabSlider', 1);
          else window.cyclePrismNotebookTab(-1);
        } else if (e.code === 'BracketLeft') {
          e.preventDefault();
          window.cyclePrismNotebookTab(-1);
        } else if (e.code === 'BracketRight') {
          e.preventDefault();
          window.cyclePrismNotebookTab(1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          document.getElementById('notebookContent')?.scrollBy({ top: 90, behavior: 'smooth' });
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          document.getElementById('notebookContent')?.scrollBy({ top: -90, behavior: 'smooth' });
        }
        return;
      }

      if (app.mode === 'gate') {
        if (e.code === 'Digit1') { e.preventDefault(); window.submitPrismGateAnswer(0); }
        else if (e.code === 'Digit2') { e.preventDefault(); window.submitPrismGateAnswer(1); }
        else if (e.code === 'Digit3') { e.preventDefault(); window.submitPrismGateAnswer(2); }
        else if (e.code === 'Digit4') { e.preventDefault(); window.submitPrismGateAnswer(3); }
        else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          window.PrismInput.gateFocusIdx++;
          window.applyGateFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          window.PrismInput.gateFocusIdx--;
          window.applyGateFocus();
          window.PrismAudio?.play('uiTick');
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          window.submitPrismGateAnswer(window.PrismInput.gateFocusIdx);
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          adjustSlider('gateSlider', -1);
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          adjustSlider('gateSlider', 1);
        } else if (e.code === 'KeyH') {
          e.preventDefault();
          window.togglePrismGateHint();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          window.skipPrismGate();
        }
        return;
      }

      if (app.mode === 'victory') {
        const items = Array.from(document.querySelectorAll('.victoria-item'));
        if (e.code === 'ArrowLeft' || e.code === 'ArrowDown') {
          e.preventDefault(); window.PrismInput.victoryFocusIdx++; window.applyVictoryFocus(); window.PrismAudio?.play('uiTick');
        } else if (e.code === 'ArrowRight' || e.code === 'ArrowUp') {
          e.preventDefault(); window.PrismInput.victoryFocusIdx--; window.applyVictoryFocus(); window.PrismAudio?.play('uiTick');
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault(); items[window.PrismInput.victoryFocusIdx]?.click();
        }
        return;
      }

      // Play mode shortcuts
      if (app.mode === 'play') {
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
        if ((e.code === 'Escape' || e.code === 'KeyP') && !isRepeat) {
          e.preventDefault();
          window.openPrismPause();
        } else if (e.code === 'KeyH' && !isRepeat) {
          e.preventDefault();
          window.openPrismNotebook();
        } else if (e.code === 'KeyR' && !isRepeat) {
          e.preventDefault();
          window.quickRestartPrismLevel();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      window.PrismInput.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      window.PrismInput.keys = {};
      window.PrismInput.touch = { left: false, right: false, jump: false };
    });

    const bindHold = (elId, key) => {
      const el = document.getElementById(elId);
      if (!el) return;
      const on = (e) => {
        e.preventDefault();
        window.PrismAudio?.init?.();
        window.PrismInput.touch[key] = true;
        el.classList.add('active');
      };
      const off = (e) => {
        if (e) e.preventDefault();
        window.PrismInput.touch[key] = false;
        el.classList.remove('active');
      };
      el.addEventListener('pointerdown', on);
      el.addEventListener('pointerup', off);
      el.addEventListener('pointercancel', off);
      el.addEventListener('lostpointercapture', off);
    };

    bindHold('btnTouchLeft', 'left');
    bindHold('btnTouchRight', 'right');
    bindHold('btnTouchJump', 'jump');

    document.getElementById('btnTouchRestart')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.PrismAudio?.init?.();
      window.quickRestartPrismLevel();
    });
  };

  function readPadDir(gp, now, locked) {
    if (locked) return null;
    const lx = Math.abs(gp.axes[0] || 0) > 0.25 ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1] || 0) > 0.25 ? gp.axes[1] : 0;
    const btn = i => !!(gp.buttons[i] && gp.buttons[i].pressed);

    let hatUp = false, hatDown = false, hatLeft = false, hatRight = false;
    if (gp.axes && gp.axes.length > 9 && gp.axes[9] !== undefined) {
      const h = gp.axes[9];
      if (h >= -1.05 && h <= 1.05) {
        hatUp = h < -0.60 || h > 0.85;
        hatRight = h > -0.82 && h < -0.04;
        hatDown = h > -0.25 && h < 0.55;
        hatLeft = h > 0.30;
      }
    }

    let dir = null;
    if (btn(12) || hatUp || ly < -0.55) dir = 'up';
    else if (btn(13) || hatDown || ly > 0.55) dir = 'down';
    else if (btn(14) || hatLeft || lx < -0.55) dir = 'left';
    else if (btn(15) || hatRight || lx > 0.55) dir = 'right';

    if (!dir) {
      window.PrismInput.lastNavDir = null;
      window.PrismInput.nextNavRepeatAt = 0;
      return null;
    }
    if (dir !== window.PrismInput.lastNavDir) {
      window.PrismInput.lastNavDir = dir;
      window.PrismInput.nextNavRepeatAt = now + 240;
      return dir;
    }
    if (now >= window.PrismInput.nextNavRepeatAt) {
      window.PrismInput.nextNavRepeatAt = now + 130;
      return dir;
    }
    return null;
  }

  window.pollPrismInputs = function(app) {
    const gp = findPad();
    updatePadUI(gp);

    const k = window.PrismInput.keys;
    const t = window.PrismInput.touch;
    let moveX = 0;
    if (k.ArrowLeft || k.KeyA || t.left) moveX -= 1;
    if (k.ArrowRight || k.KeyD || t.right) moveX += 1;
    let jump = !!(k.Space || k.ArrowUp || k.KeyW || t.jump);

    if (!gp) return { moveX: Math.max(-1, Math.min(1, moveX)), jump };

    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    let hatUp = false, hatLeft = false, hatRight = false;
    if (gp.axes && gp.axes.length > 9 && gp.axes[9] !== undefined) {
      const h = gp.axes[9];
      if (h >= -1.05 && h <= 1.05) {
        hatUp = h < -0.60 || h > 0.85;
        hatRight = h > -0.82 && h < -0.04;
        hatLeft = h > 0.30;
      }
    }

    const now = performance.now();
    const locked = now < window.PrismInput.inputLockUntil;
    const prev = window.PrismInput.prevButtons;

    const cur = {
      cross: b(0),
      circle: b(1),
      square: b(2),
      triangle: b(3),
      l1: b(4),
      r1: b(5),
      select: b(8),
      start: b(9)
    };
    const jp = name => !locked && cur[name] && !prev[name];

    if (jp('select')) {
      document.getElementById('btnToggleAudio')?.click();
      window.triggerPrismHaptic(30, 0.2, 0.2);
    }

    // Play Mode
    if (app.mode === 'play') {
      const lx = gp.axes[0] || 0;
      if (b(14) || hatLeft || lx < -0.22) moveX = Math.min(moveX, lx < -0.22 ? lx : -1);
      if (b(15) || hatRight || lx > 0.22) moveX = Math.max(moveX, lx > 0.22 ? lx : 1);
      if (cur.cross || b(12) || hatUp) jump = true;

      if (jp('start')) {
        window.PrismAudio?.init?.();
        window.openPrismPause();
        window.triggerPrismHaptic(40, 0.25, 0.3);
      } else if (jp('triangle')) {
        window.PrismAudio?.init?.();
        window.openPrismNotebook();
        window.triggerPrismHaptic(35, 0.2, 0.25);
      } else if (jp('square')) {
        window.quickRestartPrismLevel();
      } else if (jp('circle')) {
        window.showCurrentObjectiveToast();
      } else if (jp('l1')) {
        window.switchPrismLevelDelta(-1);
      } else if (jp('r1')) {
        window.switchPrismLevelDelta(1);
      }
    } else {
      const dir = readPadDir(gp, now, locked);

      if (app.mode === 'start') {
        const items = Array.from(document.querySelectorAll('#startModal .world-card, #startModal .start-footer-actions .arcade-btn'));
        if (dir === 'left' || dir === 'down') {
          window.PrismInput.startFocusIdx += (dir === 'down') ? 2 : 1;
          window.applyStartFocus();
          window.PrismAudio?.play('uiTick');
        } else if (dir === 'right' || dir === 'up') {
          window.PrismInput.startFocusIdx -= (dir === 'up') ? 2 : 1;
          window.applyStartFocus();
          window.PrismAudio?.play('uiTick');
        }
        if (jp('l1')) window.selectPrismLevelOffset(-1);
        if (jp('r1')) window.selectPrismLevelOffset(1);
        if (jp('cross')) {
          window.PrismAudio?.init?.();
          items[window.PrismInput.startFocusIdx]?.click();
        } else if (jp('triangle')) {
          window.openPrismNotebook();
        } else if (jp('circle')) {
          document.getElementById('btnToggleModeStart')?.click();
        }
      } else if (app.mode === 'pause') {
        const items = Array.from(document.querySelectorAll('.pause-item'));
        if (dir === 'up') { window.PrismInput.pauseFocusIdx--; window.applyPauseFocus(); window.PrismAudio?.play('uiTick'); }
        if (dir === 'down') { window.PrismInput.pauseFocusIdx++; window.applyPauseFocus(); window.PrismAudio?.play('uiTick'); }
        if (jp('cross')) items[window.PrismInput.pauseFocusIdx]?.click();
        if (jp('circle') || jp('start')) window.resumePrismPause();
      } else if (app.mode === 'notebook') {
        if (dir === 'up') document.getElementById('notebookContent')?.scrollBy({ top: -90, behavior: 'smooth' });
        if (dir === 'down') document.getElementById('notebookContent')?.scrollBy({ top: 90, behavior: 'smooth' });
        if ((gp.axes[3] || 0) > 0.35) document.getElementById('notebookContent')?.scrollBy({ top: 18 });
        if ((gp.axes[3] || 0) < -0.35) document.getElementById('notebookContent')?.scrollBy({ top: -18 });
        if (jp('l1')) window.cyclePrismNotebookTab(-1);
        if (jp('r1')) window.cyclePrismNotebookTab(1);
        if (dir === 'left') {
          if (app.activeNotebookTab === 'lab_exam') adjustSlider('nbLabSlider', -1);
          else window.cyclePrismNotebookTab(1);
        }
        if (dir === 'right') {
          if (app.activeNotebookTab === 'lab_exam') adjustSlider('nbLabSlider', 1);
          else window.cyclePrismNotebookTab(-1);
        }
        if (app.activeNotebookTab === 'lab_exam' && jp('square')) window.cyclePrismLabMode?.();
        if (jp('circle') || jp('triangle') || jp('start')) window.closePrismNotebook();
      } else if (app.mode === 'gate') {
        if (dir === 'left') adjustSlider('gateSlider', -1);
        if (dir === 'right') adjustSlider('gateSlider', 1);
        if (dir === 'down') { window.PrismInput.gateFocusIdx++; window.applyGateFocus(); window.PrismAudio?.play('uiTick'); }
        if (dir === 'up') { window.PrismInput.gateFocusIdx--; window.applyGateFocus(); window.PrismAudio?.play('uiTick'); }
        if (jp('cross')) window.submitPrismGateAnswer(0);
        if (jp('circle')) window.submitPrismGateAnswer(1);
        if (jp('square')) window.submitPrismGateAnswer(2);
        if (jp('triangle')) window.submitPrismGateAnswer(3);
        if (jp('r1')) window.togglePrismGateHint();
        if (jp('start')) window.skipPrismGate();
      } else if (app.mode === 'victory') {
        const items = Array.from(document.querySelectorAll('.victoria-item'));
        if (dir === 'left' || dir === 'down') { window.PrismInput.victoryFocusIdx++; window.applyVictoryFocus(); }
        if (dir === 'right' || dir === 'up') { window.PrismInput.victoryFocusIdx--; window.applyVictoryFocus(); }
        if (jp('cross')) items[window.PrismInput.victoryFocusIdx]?.click();
      }
    }

    window.PrismInput.prevButtons = cur;
    return { moveX: Math.max(-1, Math.min(1, moveX)), jump };
  };
})();
