const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbxAEnoA_GwQUtcsuGcvaBFWS_yB6Mp61HITKQgLN7RpmtjnFiNfExYJQk7hEYq75lUt/exec';
const LOCAL_CACHE_KEY = 'KELASPUTAR_PUBLIC_CACHE_V1';
const WHEEL_PALETTE = [
  '#ef4444',
  '#facc15',
  '#10b981',
  '#3b82f6',
  '#f97316',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4'
];

const TEAM_THEMES = {
  planet: [
    'Merkurius', 'Venus', 'Bumi', 'Mars', 'Jupiter',
    'Saturnus', 'Uranus', 'Neptunus', 'Andromeda', 'Orion',
    'Sirius', 'Vega', 'Altair', 'Polaris', 'Komet'
  ],
  animal: [
    'Komodo', 'Cenderawasih', 'Elang Jawa', 'Harimau', 'Orangutan',
    'Anoa', 'Maleo', 'Jalak Bali', 'Badak', 'Penyu',
    'Kancil', 'Bekantan', 'Merak', 'Rusa', 'Lumba-lumba'
  ],
  color: [
    'Merah', 'Hijau', 'Kuning', 'Ungu', 'Biru',
    'Merah Muda', 'Jingga', 'Toska', 'Emas', 'Perak',
    'Nila', 'Koral', 'Zamrud', 'Safir', 'Rubi'
  ]
};

const MULTI_PRESETS = {
  upacara: [
    'Pemimpin Upacara',
    'Pengibar Bendera 1',
    'Pengibar Bendera 2',
    'Pengibar Bendera 3',
    'Pembaca UUD 1945',
    'Pembaca Doa',
    'Dirigen Lagu'
  ],
  piket: [
    'Piket 1',
    'Piket 2',
    'Piket 3',
    'Piket 4',
    'Piket 5'
  ]
};

const SoundFX = {
  ctx: null,

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  playTick(enabled) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  },

  playLand(enabled) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  },

  playFanfare(enabled) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  },

  playBell(enabled) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const chimes = [880, 659.25, 880];
    const now = ctx.currentTime;

    chimes.forEach((freq, idx) => {
      const start = now + idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }
};

function animateSwapChips(memberA, memberB, durationMs = 480) {
  return new Promise((resolve) => {
    const layer = document.getElementById('flyingCardLayer');
    const elA = document.getElementById('member-item-' + memberA.id);
    const elB = document.getElementById('member-item-' + memberB.id);

    if (!layer || !elA || !elB || typeof HTMLElement.prototype.animate !== 'function') {
      resolve();
      return;
    }

    const rectA = elA.getBoundingClientRect();
    const rectB = elB.getBoundingClientRect();
    const ax = rectA.left + rectA.width / 2;
    const ay = rectA.top + rectA.height / 2;
    const bx = rectB.left + rectB.width / 2;
    const by = rectB.top + rectB.height / 2;

    const createFlight = (label, fromX, fromY, toX, toY, arcOffsetY) => {
      const chip = document.createElement('div');
      chip.className = 'flying-student-chip';
      chip.textContent = '🔄 ' + label;
      layer.appendChild(chip);

      const midX = (fromX + toX) / 2;
      const midY = (fromY + toY) / 2 + arcOffsetY;

      const anim = chip.animate([
        {
          transform: `translate(${fromX}px, ${fromY}px) translate(-50%, -50%) scale(0.95)`,
          opacity: 0.95
        },
        {
          transform: `translate(${midX}px, ${midY}px) translate(-50%, -50%) scale(1.12)`,
          opacity: 1,
          offset: 0.5
        },
        {
          transform: `translate(${toX}px, ${toY}px) translate(-50%, -50%) scale(0.95)`,
          opacity: 0.35
        }
      ], {
        duration: durationMs,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards'
      });

      return new Promise((done) => {
        anim.onfinish = () => {
          chip.remove();
          done();
        };
      });
    };

    Promise.all([
      createFlight(memberA.nama, ax, ay, bx, by, -44),
      createFlight(memberB.nama, bx, by, ax, ay, 44)
    ]).then(() => resolve());
  });
}

document.addEventListener('alpine:init', () => {
  Alpine.store('kp', {
    activeTab: 'wheel',
    soundEnabled: true,
    isLoading: true,
    isSyncing: false,
    isSpinning: false,
    isMultiSpinning: false,
    abortMultiSpin: false,
    isGeneratingTeams: false,

    allStudents: [],
    classes: [],
    selectedClasses: [],
    absentIds: [],
    isAttendanceOpen: false,
    hiddenIds: [],

    wheelMode: 'single',
    questionMin: 1,
    questionMax: 20,
    usedQuestionNumbers: [],
    winnerQuestionNumber: null,

    multiPreset: 'upacara',
    multiPickCount: 7,
    multiPickResults: [],

    spinDuration: 6,
    winnerStudent: null,

    teamCount: 4,
    teamNameTheme: 'number',
    teams: [],
    teamSpinSeconds: 1.5,
    isRevealingTeams: false,
    teamWheelRemaining: [],
    lastRevealedPick: null,
    activeHighlightTeam: null,
    pendingRevealQueue: [],
    revealAbortFlag: false,
    swapSelection: null,
    isSwappingMembers: false,

    timerTotalSec: 0,
    timerRemainingSec: 0,
    isTimerRunning: false,
    timerIntervalId: null,

    isAdminOpen: false,
    isAdminLoading: false,
    adminToken: '',
    pinInput: '',
    newPinInput: '',
    adminSubTab: 'students',
    adminStudents: [],
    adminSearchQuery: '',
    adminClassFilter: '',
    showBulkPaste: false,
    bulkPasteText: '',
    pairRules: [],

    toastMessage: '',
    toastType: 'success',
    toastTimer: null,

    get filteredStudents() {
      if (this.selectedClasses.length === 0) {
        return this.allStudents;
      }
      return this.allStudents.filter((s) => this.selectedClasses.includes(s.kelas));
    },

    get presentStudents() {
      const absentSet = new Set(this.absentIds);
      return this.filteredStudents.filter((s) => !absentSet.has(s.id));
    },

    get wheelPool() {
      const hiddenSet = new Set(this.hiddenIds);
      return this.presentStudents.filter((s) => !hiddenSet.has(s.id));
    },

    get availableQuestionNumbers() {
      const min = Math.max(1, Math.min(200, parseInt(this.questionMin, 10) || 1));
      const max = Math.max(min, Math.min(200, parseInt(this.questionMax, 10) || min));
      const usedSet = new Set(this.usedQuestionNumbers);
      const list = [];
      for (let n = min; n <= max; n++) {
        if (!usedSet.has(n)) {
          list.push(n);
        }
      }
      return list;
    },

    get availableQuestionCount() {
      return this.availableQuestionNumbers.length;
    },

    get formattedTimer() {
      const sec = Math.max(0, this.timerRemainingSec);
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    },

    get timerProgressPct() {
      if (this.timerTotalSec <= 0) return 0;
      return Math.max(0, Math.min(100, Math.round((this.timerRemainingSec / this.timerTotalSec) * 100)));
    },

    get adminActiveCount() {
      return this.adminStudents.filter((s) => s.status === 'Aktif' && s.nama.trim() !== '').length;
    },

    get adminAvailableClasses() {
      const set = new Set();
      this.adminStudents.forEach((s) => {
        const k = String(s.kelas || '').trim();
        if (k) set.add(k);
      });
      return Array.from(set).sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
    },

    get filteredAdminStudents() {
      const q = this.adminSearchQuery.trim().toLowerCase();
      const cls = this.adminClassFilter;
      return this.adminStudents.filter((s) => {
        if (cls && String(s.kelas || '').trim() !== cls) return false;
        if (q && !String(s.nama || '').toLowerCase().includes(q)) return false;
        return true;
      });
    },

    toggleSound() {
      this.soundEnabled = !this.soundEnabled;
      if (this.soundEnabled) {
        SoundFX.playLand(true);
      }
    },

    showToast(message, type = 'success') {
      this.toastMessage = message;
      this.toastType = type;
      if (this.toastTimer) {
        clearTimeout(this.toastTimer);
      }
      this.toastTimer = setTimeout(() => {
        this.toastMessage = '';
      }, 3200);
    },

    switchTab(tab) {
      if (this.isSpinning || this.isMultiSpinning || this.isRevealingTeams) return;
      this.activeTab = tab;
      if (tab === 'wheel') {
        window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
      } else {
        window.dispatchEvent(new CustomEvent('kp:redraw-team-wheel'));
      }
    },

    isClassSelected(cls) {
      return this.selectedClasses.includes(cls);
    },

    selectAllClasses() {
      if (this.isSpinning || this.isMultiSpinning || this.isRevealingTeams) return;
      this.selectedClasses = [];
      this.teams = [];
      this.teamWheelRemaining = [];
      this.lastRevealedPick = null;
      this.swapSelection = null;
      this.normalizeTeamCount();
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    toggleClass(cls) {
      if (this.isSpinning || this.isMultiSpinning || this.isRevealingTeams) return;
      const idx = this.selectedClasses.indexOf(cls);
      if (idx === -1) {
        this.selectedClasses.push(cls);
      } else {
        this.selectedClasses.splice(idx, 1);
      }
      this.teams = [];
      this.teamWheelRemaining = [];
      this.lastRevealedPick = null;
      this.swapSelection = null;
      this.normalizeTeamCount();
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    isStudentAbsent(id) {
      return this.absentIds.includes(id);
    },

    toggleAbsentStudent(id) {
      const idx = this.absentIds.indexOf(id);
      if (idx === -1) {
        this.absentIds.push(id);
      } else {
        this.absentIds.splice(idx, 1);
      }
      this.normalizeTeamCount();
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    clearAbsentStudents() {
      this.absentIds = [];
      this.normalizeTeamCount();
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    syncQuestionPool() {
      const min = Math.max(1, Math.min(200, parseInt(this.questionMin, 10) || 1));
      const max = Math.max(min, Math.min(200, parseInt(this.questionMax, 10) || min));
      this.questionMin = min;
      this.questionMax = max;
      this.usedQuestionNumbers = this.usedQuestionNumbers.filter((n) => n >= min && n <= max);
    },

    pickRandomQuestionNumber() {
      this.syncQuestionPool();
      let pool = this.availableQuestionNumbers;
      if (pool.length === 0) {
        this.usedQuestionNumbers = [];
        pool = this.availableQuestionNumbers;
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      this.usedQuestionNumbers.push(chosen);
      return chosen;
    },

    resetUsedQuestions() {
      this.usedQuestionNumbers = [];
      this.showToast('Daftar nomor soal sudah di-reset.', 'success');
    },

    applyMultiPreset() {
      if (this.multiPreset === 'upacara') {
        this.multiPickCount = MULTI_PRESETS.upacara.length;
      } else if (this.multiPreset === 'piket') {
        this.multiPickCount = MULTI_PRESETS.piket.length;
      }
    },

    getMultiRoleLabels(count) {
      if (this.multiPreset === 'upacara') {
        return MULTI_PRESETS.upacara.slice();
      }
      if (this.multiPreset === 'piket') {
        return MULTI_PRESETS.piket.slice();
      }
      const safeCount = Math.max(2, Math.min(15, parseInt(count, 10) || 3));
      const roles = [];
      for (let i = 1; i <= safeCount; i++) {
        roles.push('Terpilih #' + i);
      }
      return roles;
    },

    async copyMultiPickResults() {
      if (this.multiPickResults.length === 0) return;
      const lines = this.multiPickResults.map((r, idx) => `${idx + 1}. ${r.role}: ${r.nama} (Kls ${r.kelas})`);
      const title = this.multiPreset === 'upacara' ? 'Daftar Petugas Upacara' : 'Daftar Siswa Terpilih';
      try {
        await navigator.clipboard.writeText(`📋 *${title}*\n\n${lines.join('\n')}`);
        this.showToast('Daftar terpilih berhasil disalin!', 'success');
      } catch (err) {
        this.showToast('Gagal menyalin teks.', 'error');
      }
    },

    setDiscussionTimer(minutes) {
      if (this.timerIntervalId) {
        clearInterval(this.timerIntervalId);
        this.timerIntervalId = null;
      }
      const secs = Math.max(10, Math.round(Number(minutes) * 60));
      this.timerTotalSec = secs;
      this.timerRemainingSec = secs;
      this.isTimerRunning = false;
    },

    toggleDiscussionTimer() {
      if (this.timerRemainingSec <= 0) return;
      if (this.isTimerRunning) {
        clearInterval(this.timerIntervalId);
        this.timerIntervalId = null;
        this.isTimerRunning = false;
        return;
      }

      SoundFX.ensureContext();
      this.isTimerRunning = true;
      this.timerIntervalId = setInterval(() => {
        if (this.timerRemainingSec > 1) {
          this.timerRemainingSec--;
        } else {
          this.timerRemainingSec = 0;
          clearInterval(this.timerIntervalId);
          this.timerIntervalId = null;
          this.isTimerRunning = false;
          SoundFX.playBell(this.soundEnabled);
          this.showToast('⏰ Waktu diskusi kelompok telah selesai!', 'success');
        }
      }, 1000);
    },

    resetDiscussionTimer() {
      if (this.timerIntervalId) {
        clearInterval(this.timerIntervalId);
        this.timerIntervalId = null;
      }
      this.isTimerRunning = false;
      this.timerRemainingSec = this.timerTotalSec;
    },

    getTeamDisplayName(teamNumber) {
      const idx = Math.max(0, Number(teamNumber) - 1);
      if (this.teamNameTheme === 'planet') {
        return 'Kelompok ' + (TEAM_THEMES.planet[idx] || teamNumber);
      }
      if (this.teamNameTheme === 'animal') {
        return 'Tim ' + (TEAM_THEMES.animal[idx] || teamNumber);
      }
      if (this.teamNameTheme === 'color') {
        return 'Tim ' + (TEAM_THEMES.color[idx] || teamNumber);
      }
      return 'Kelompok ' + teamNumber;
    },

    hydrateFromLocalCache() {
      try {
        const raw = localStorage.getItem(LOCAL_CACHE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students)) {
          this.allStudents = parsed.students;
          this.classes = Array.isArray(parsed.classes) ? parsed.classes : [];
          this.isLoading = false;
          return true;
        }
      } catch (err) {
        return false;
      }
      return false;
    },

    async syncPublicData(forceRefresh = false) {
      this.isSyncing = true;
      try {
        const url = `${GAS_API_URL}?action=getPublicData&refresh=${forceRefresh ? '1' : '0'}`;
        const res = await fetch(url, { method: 'GET' });
        const json = await res.json();

        if (json && json.success && json.data) {
          this.allStudents = Array.isArray(json.data.students) ? json.data.students : [];
          this.classes = Array.isArray(json.data.classes) ? json.data.classes : [];
          this.selectedClasses = this.selectedClasses.filter((c) => this.classes.includes(c));
          const activeIdSet = new Set(this.allStudents.map((s) => s.id));
          this.hiddenIds = this.hiddenIds.filter((id) => activeIdSet.has(id));
          this.absentIds = this.absentIds.filter((id) => activeIdSet.has(id));
          this.normalizeTeamCount();
          localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify({
            students: this.allStudents,
            classes: this.classes
          }));
          window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
          if (forceRefresh) {
            this.showToast(`Data tersinkron (${this.allStudents.length} siswa aktif).`, 'success');
          }
        } else if (forceRefresh || this.allStudents.length === 0) {
          this.showToast((json && json.message) || 'Gagal menyinkronkan data.', 'error');
        }
      } catch (err) {
        if (forceRefresh || this.allStudents.length === 0) {
          this.showToast('Koneksi ke Google Sheets gagal. Cek deployment GAS.', 'error');
        }
      } finally {
        this.isLoading = false;
        this.isSyncing = false;
      }
    },

    async postApi(payload) {
      const res = await fetch(GAS_API_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error('Respons GAS bukan JSON. Pastikan Deploy New Version & akses Anyone.');
      }
    },

    normalizeTeamCount() {
      const availableCount = this.presentStudents.length || 15;
      const maxTeams = Math.max(2, Math.min(15, availableCount));
      const parsed = parseInt(this.teamCount, 10);
      if (isNaN(parsed) || parsed < 2) {
        this.teamCount = 2;
      } else if (parsed > maxTeams) {
        this.teamCount = maxTeams;
      } else {
        this.teamCount = parsed;
      }
    },

    incrementTeams() {
      this.normalizeTeamCount();
      const maxTeams = Math.max(2, Math.min(15, this.presentStudents.length));
      if (this.teamCount < maxTeams) {
        this.teamCount++;
      }
    },

    decrementTeams() {
      this.normalizeTeamCount();
      if (this.teamCount > 2) {
        this.teamCount--;
      }
    },

    async generateTeams() {
      if (this.presentStudents.length < 2) {
        this.showToast('Minimal dibutuhkan 2 siswa hadir untuk membuat tim.', 'error');
        return;
      }

      this.normalizeTeamCount();
      this.swapSelection = null;
      this.isGeneratingTeams = true;
      try {
        const json = await this.postApi({
          action: 'generateTeams',
          selectedClasses: this.selectedClasses,
          excludedIds: this.absentIds,
          teamCount: this.teamCount
        });

        if (json && json.success && json.data) {
          const balancedTeams = json.data.teams || [];
          this.startAnimatedTeamReveal(balancedTeams);
        } else {
          this.showToast((json && json.message) || 'Gagal membagi tim.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal terhubung ke server pembagi tim.', 'error');
      } finally {
        this.isGeneratingTeams = false;
      }
    },

    startAnimatedTeamReveal(balancedTeams) {
      this.revealAbortFlag = false;
      this.isRevealingTeams = true;
      this.lastRevealedPick = null;
      this.activeHighlightTeam = null;

      this.teams = balancedTeams.map((t) => ({
        teamNumber: t.teamNumber,
        members: []
      }));

      const queue = [];
      const remaining = [];
      const maxLen = Math.max(...balancedTeams.map((t) => t.members.length));

      for (let round = 0; round < maxLen; round++) {
        for (let tIdx = 0; tIdx < balancedTeams.length; tIdx++) {
          const member = balancedTeams[tIdx].members[round];
          if (member) {
            queue.push({
              teamIndex: tIdx,
              teamNumber: balancedTeams[tIdx].teamNumber,
              member: member
            });
            remaining.push(member);
          }
        }
      }

      this.pendingRevealQueue = queue;
      this.teamWheelRemaining = remaining;

      window.dispatchEvent(new CustomEvent('kp:run-team-reveal'));
    },

    skipTeamReveal() {
      this.revealAbortFlag = true;
      while (this.pendingRevealQueue.length > 0) {
        const nextItem = this.pendingRevealQueue.shift();
        this.teams[nextItem.teamIndex].members.push(nextItem.member);
        this.lastRevealedPick = {
          nama: nextItem.member.nama,
          teamNumber: nextItem.teamNumber
        };
      }
      this.teamWheelRemaining = [];
      this.activeHighlightTeam = null;
      this.isRevealingTeams = false;
      SoundFX.playFanfare(this.soundEnabled);
      window.dispatchEvent(new CustomEvent('kp:redraw-team-wheel'));
      this.showToast('Semua anggota kelompok ditampilkan!', 'success');
    },

    isMemberSelectedForSwap(teamIdx, memberIdx) {
      if (!this.swapSelection) return false;
      return this.swapSelection.teamIdx === teamIdx && this.swapSelection.memberIdx === memberIdx;
    },

    async handleMemberClickForSwap(teamIdx, memberIdx) {
      if (this.isRevealingTeams || this.isSwappingMembers) return;
      const clickedMember = this.teams[teamIdx].members[memberIdx];
      if (!clickedMember) return;

      if (!this.swapSelection) {
        this.swapSelection = {
          teamIdx: teamIdx,
          memberIdx: memberIdx,
          nama: clickedMember.nama
        };
        SoundFX.playTick(this.soundEnabled);
        return;
      }

      if (this.swapSelection.teamIdx === teamIdx && this.swapSelection.memberIdx === memberIdx) {
        this.swapSelection = null;
        return;
      }

      if (this.swapSelection.teamIdx === teamIdx) {
        this.swapSelection = {
          teamIdx: teamIdx,
          memberIdx: memberIdx,
          nama: clickedMember.nama
        };
        return;
      }

      const firstTeamIdx = this.swapSelection.teamIdx;
      const firstMemberIdx = this.swapSelection.memberIdx;
      const firstTeam = this.teams[firstTeamIdx];
      const secondTeam = this.teams[teamIdx];
      const firstMember = firstTeam.members[firstMemberIdx];

      this.isSwappingMembers = true;
      this.swapSelection = null;
      SoundFX.playTick(this.soundEnabled);

      await animateSwapChips(firstMember, clickedMember, 480);

      firstTeam.members.splice(firstMemberIdx, 1, clickedMember);
      secondTeam.members.splice(memberIdx, 1, firstMember);

      this.activeHighlightTeam = secondTeam.teamNumber;
      setTimeout(() => {
        if (this.activeHighlightTeam === secondTeam.teamNumber) {
          this.activeHighlightTeam = null;
        }
      }, 320);

      this.isSwappingMembers = false;
      SoundFX.playLand(this.soundEnabled);
      this.showToast(`Berhasil menukar ${firstMember.nama} ↔ ${clickedMember.nama}`, 'success');
    },

    async copyTeamsToClipboard() {
      if (this.teams.length === 0) return;
      const lines = this.teams.map((t) => {
        const title = this.getTeamDisplayName(t.teamNumber);
        const members = t.members.map((m, i) => `${i + 1}. ${m.nama} (Kls ${m.kelas})`).join('\n');
        return `*${title}*\n${members}`;
      });
      const fullText = `📋 *Pembagian Kelompok KelasPutar*\n\n${lines.join('\n\n')}`;

      try {
        await navigator.clipboard.writeText(fullText);
        this.showToast('Susunan kelompok berhasil disalin!', 'success');
      } catch (err) {
        this.showToast('Gagal menyalin teks ke clipboard.', 'error');
      }
    },

    closeWinnerModal(hideStudent) {
      if (hideStudent && this.winnerStudent) {
        if (!this.hiddenIds.includes(this.winnerStudent.id)) {
          this.hiddenIds.push(this.winnerStudent.id);
        }
      }
      this.winnerStudent = null;
      this.winnerQuestionNumber = null;
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    async openAdminModal() {
      this.isAdminOpen = true;
      this.adminSubTab = 'students';
      if (this.adminToken) {
        await this.loadAdminStudents();
      }
    },

    closeAdminModal() {
      this.isAdminOpen = false;
      this.showBulkPaste = false;
    },

    async submitAdminPin() {
      if (!this.pinInput.trim()) {
        this.showToast('Masukkan PIN Admin terlebih dahulu.', 'error');
        return;
      }
      this.isAdminLoading = true;
      try {
        const json = await this.postApi({
          action: 'verifyPin',
          pin: this.pinInput.trim()
        });
        if (json && json.success && json.data && json.data.token) {
          this.adminToken = json.data.token;
          this.pinInput = '';
          await this.loadAdminStudents();
        } else {
          this.showToast((json && json.message) || 'PIN salah.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal memverifikasi PIN.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    },

    async loadAdminStudents() {
      this.isAdminLoading = true;
      try {
        const [resStudents, resRules] = await Promise.all([
          this.postApi({ action: 'getAdminStudents', token: this.adminToken }),
          this.postApi({ action: 'getPairRules', token: this.adminToken })
        ]);

        if (resStudents && resStudents.success && resStudents.data) {
          this.adminStudents = resStudents.data.students || [];
        } else {
          this.adminToken = '';
          this.showToast((resStudents && resStudents.message) || 'Sesi berakhir.', 'error');
          return;
        }

        if (resRules && resRules.success && resRules.data) {
          this.pairRules = resRules.data.rules || [];
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal memuat daftar siswa admin.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    },

    openAdminRulesTab() {
      this.adminSubTab = 'rules';
    },

    addPairRuleRow() {
      this.pairRules.push({
        idA: '',
        type: 'separate',
        idB: ''
      });
    },

    removePairRuleRow(idx) {
      this.pairRules.splice(idx, 1);
    },

    async savePairRules() {
      this.isAdminLoading = true;
      try {
        const json = await this.postApi({
          action: 'savePairRules',
          token: this.adminToken,
          rules: this.pairRules
        });
        if (json && json.success) {
          this.pairRules = (json.data && json.data.rules) ? json.data.rules : this.pairRules;
          this.showToast(json.message || 'Aturan pasangan tersimpan.', 'success');
        } else {
          this.showToast((json && json.message) || 'Gagal menyimpan aturan.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal menyimpan aturan pasangan.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    },

    addAdminStudentRow() {
      if (this.adminActiveCount >= 60) {
        this.showToast('Batas maksimal 60 siswa aktif sudah tercapai.', 'error');
        return;
      }
      const uniqueSuffix = Date.now().toString().slice(-4) + Math.floor(Math.random() * 90 + 10);
      const defaultClass = this.adminClassFilter || this.classes[0] || '5';
      this.adminStudents.unshift({
        id: 'SIS-' + uniqueSuffix,
        nama: '',
        kelas: defaultClass,
        gender: 'L',
        kategori: 'Reguler',
        status: 'Aktif'
      });
    },

    removeAdminStudentById(id) {
      const idx = this.adminStudents.findIndex((s) => s.id === id);
      if (idx !== -1) {
        this.adminStudents.splice(idx, 1);
      }
    },

    processBulkPaste() {
      const lines = this.bulkPasteText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) {
        this.showToast('Tempel daftar nama siswa terlebih dahulu.', 'error');
        return;
      }

      let added = 0;
      const fallbackClass = this.adminClassFilter || this.classes[0] || '5';

      for (let i = 0; i < lines.length; i++) {
        if (this.adminActiveCount + added >= 60) {
          break;
        }
        const parts = lines[i].split(/\t|,|;/).map((p) => p.trim());
        const nama = (parts[0] || '').slice(0, 40);
        if (!nama) continue;

        const kelas = (parts[1] || fallbackClass).slice(0, 12);
        const genderRaw = String(parts[2] || 'L').toUpperCase();
        const gender = genderRaw === 'P' ? 'P' : 'L';
        const suffix = (Date.now() + i).toString().slice(-4) + Math.floor(Math.random() * 90 + 10);

        this.adminStudents.push({
          id: 'SIS-' + suffix,
          nama: nama,
          kelas: kelas,
          gender: gender,
          kategori: 'Reguler',
          status: 'Aktif'
        });
        added++;
      }

      this.bulkPasteText = '';
      this.showBulkPaste = false;
      this.showToast(`${added} siswa berhasil ditambahkan. Klik Simpan ke Sheets.`, 'success');
    },

    async saveAdminStudents() {
      if (this.adminActiveCount > 60) {
        this.showToast('Maksimal hanya 60 siswa aktif.', 'error');
        return;
      }
      this.isAdminLoading = true;
      try {
        const json = await this.postApi({
          action: 'saveStudents',
          token: this.adminToken,
          students: this.adminStudents
        });
        if (json && json.success) {
          this.showToast(json.message || 'Data tersimpan!', 'success');
          await this.syncPublicData(true);
        } else {
          if (json && json.message && json.message.includes('Sesi')) {
            this.adminToken = '';
          }
          this.showToast((json && json.message) || 'Gagal menyimpan data.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal menyimpan perubahan ke Google Sheets.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    },

    async changeAdminPin() {
      const clean = this.newPinInput.trim();
      if (!/^\d{4,8}$/.test(clean)) {
        this.showToast('PIN baru harus 4–8 digit angka.', 'error');
        return;
      }
      this.isAdminLoading = true;
      try {
        const json = await this.postApi({
          action: 'updatePin',
          token: this.adminToken,
          newPin: clean
        });
        if (json && json.success) {
          this.newPinInput = '';
          this.showToast('PIN Admin berhasil diganti.', 'success');
        } else {
          this.showToast((json && json.message) || 'Gagal mengganti PIN.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal menghubungi server.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    },

    async resetSessionHistory() {
      this.isAdminLoading = true;
      try {
        const json = await this.postApi({
          action: 'resetHistory',
          token: this.adminToken
        });
        if (json && json.success) {
          this.showToast(json.message || 'Riwayat sesi dibersihkan.', 'success');
        } else {
          this.showToast((json && json.message) || 'Gagal menghapus riwayat.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal menghubungi server.', 'error');
      } finally {
        this.isAdminLoading = false;
      }
    }
  });

  Alpine.data('kelasPutarApp', () => ({
    currentAngle: 0,
    teamWheelAngle: 0,
    animFrameId: null,
    lastTickSliceIndex: -1,

    initApp() {
      const store = Alpine.store('kp');
      const hasLocal = store.hydrateFromLocalCache();

      this.$nextTick(() => {
        this.drawWheel();
        this.drawTeamMiniWheel();
      });

      window.addEventListener('kp:redraw-wheel', () => {
        this.$nextTick(() => this.drawWheel());
      });

      window.addEventListener('kp:redraw-team-wheel', () => {
        this.$nextTick(() => this.drawTeamMiniWheel());
      });

      window.addEventListener('kp:run-team-reveal', () => {
        this.$nextTick(() => this.animateTeamRevealSequence());
      });

      store.syncPublicData(!hasLocal);
    },

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    },

    printTeamsSheet() {
      window.print();
    },

    setupHiDpiCanvas(canvas, logicalSize) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetPx = logicalSize * dpr;
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    },

    drawWheelOnCanvas(canvasId, logicalSize, pool, angle, emptyLabel) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = this.setupHiDpiCanvas(canvas, logicalSize);
      const center = logicalSize / 2;
      const radius = center - 6;

      ctx.clearRect(0, 0, logicalSize, logicalSize);

      if (pool.length === 0) {
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.font = `700 ${logicalSize < 400 ? 15 : 22}px "Fredoka", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emptyLabel, center, center - (logicalSize < 400 ? 42 : 60));
        return;
      }

      const sliceAngle = (Math.PI * 2) / pool.length;
      const scale = logicalSize / 540;
      const baseFont = pool.length > 40 ? 12 : pool.length > 24 ? 14 : pool.length > 12 ? 17 : 20;
      const fontSize = Math.max(9, Math.round(baseFont * scale));

      for (let i = 0; i < pool.length; i++) {
        const start = angle + i * sliceAngle;
        const end = start + sliceAngle;
        const bgColor = WHEEL_PALETTE[i % WHEEL_PALETTE.length];

        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = bgColor;
        ctx.fill();

        ctx.lineWidth = pool.length > 35 ? 1.2 : 2;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(start + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;

        const isLightSlice = bgColor === '#facc15' || bgColor === '#06b6d4';
        ctx.fillStyle = isLightSlice ? '#0f172a' : '#ffffff';

        const maxChars = logicalSize < 400 ? 13 : 18;
        const label = pool[i].nama.length > maxChars
          ? pool[i].nama.slice(0, maxChars - 1) + '…'
          : pool[i].nama;
        ctx.fillText(label, radius - Math.round(16 * scale), 0);
        ctx.restore();
      }
    },

    drawWheel() {
      const pool = Alpine.store('kp').wheelPool;
      this.drawWheelOnCanvas('wheelCanvas', 540, pool, this.currentAngle, 'Semua siswa sudah terpilih!');
    },

    drawTeamMiniWheel() {
      const pool = Alpine.store('kp').teamWheelRemaining;
      this.drawWheelOnCanvas('teamMiniWheelCanvas', 320, pool, this.teamWheelAngle, 'Selesai diundi!');
    },

    getSliceIndexAtPointer(angle, count) {
      if (count <= 0) return -1;
      const pointerAngle = (Math.PI * 3) / 2;
      const normalized = ((pointerAngle - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const sliceAngle = (Math.PI * 2) / count;
      return Math.floor(normalized / sliceAngle) % count;
    },

    startWheelAction() {
      const store = Alpine.store('kp');
      if (store.wheelMode === 'multipick') {
        this.runMultiPickSequence();
      } else {
        this.spinWheel();
      }
    },

    spinSingleTurn(pool, durationSec) {
      return new Promise((resolve) => {
        const store = Alpine.store('kp');
        if (this.animFrameId) {
          cancelAnimationFrame(this.animFrameId);
          this.animFrameId = null;
        }

        store.isSpinning = true;
        this.lastTickSliceIndex = this.getSliceIndexAtPointer(this.currentAngle, pool.length);

        const durationMs = Math.max(1.5, Math.min(120, Number(durationSec) || 6)) * 1000;
        const extraSpins = Math.max(4, Math.round(durationSec * 1.4));
        const randomOffset = Math.random() * Math.PI * 2;
        const startAngle = this.currentAngle;
        const targetAngle = startAngle + extraSpins * Math.PI * 2 + randomOffset;
        const startTime = performance.now();

        const animate = (now) => {
          if (store.abortMultiSpin) {
            this.animFrameId = null;
            store.isSpinning = false;
            resolve(null);
            return;
          }

          const elapsed = now - startTime;
          const progress = Math.min(elapsed / durationMs, 1);
          const eased = 1 - Math.pow(1 - progress, 2.2);

          this.currentAngle = startAngle + (targetAngle - startAngle) * eased;
          this.drawWheel();

          const currentIdx = this.getSliceIndexAtPointer(this.currentAngle, pool.length);
          if (currentIdx !== this.lastTickSliceIndex) {
            this.lastTickSliceIndex = currentIdx;
            SoundFX.playTick(store.soundEnabled);
          }

          if (progress < 1) {
            this.animFrameId = requestAnimationFrame(animate);
          } else {
            this.animFrameId = null;
            this.currentAngle = this.currentAngle % (Math.PI * 2);
            store.isSpinning = false;
            const winnerIdx = this.getSliceIndexAtPointer(this.currentAngle, pool.length);
            resolve(pool[winnerIdx]);
          }
        };

        this.animFrameId = requestAnimationFrame(animate);
      });
    },

    async spinWheel() {
      const store = Alpine.store('kp');
      const pool = store.wheelPool;
      if (store.isSpinning || store.isMultiSpinning || pool.length === 0) return;

      SoundFX.ensureContext();
      store.abortMultiSpin = false;
      store.winnerStudent = null;
      store.winnerQuestionNumber = null;

      const winner = await this.spinSingleTurn(pool, store.spinDuration);
      if (!winner) return;

      if (store.wheelMode === 'question') {
        store.winnerQuestionNumber = store.pickRandomQuestionNumber();
      }

      SoundFX.playFanfare(store.soundEnabled);
      store.winnerStudent = winner;
    },

    async runMultiPickSequence() {
      const store = Alpine.store('kp');
      if (store.isSpinning || store.isMultiSpinning || store.wheelPool.length === 0) return;

      SoundFX.ensureContext();
      store.abortMultiSpin = false;
      store.isMultiSpinning = true;
      store.multiPickResults = [];
      store.winnerStudent = null;

      const roleLabels = store.getMultiRoleLabels(store.multiPickCount);

      for (let i = 0; i < roleLabels.length; i++) {
        if (store.abortMultiSpin) break;
        const currentPool = store.wheelPool;
        if (currentPool.length === 0) break;

        const chosen = await this.spinSingleTurn(currentPool, store.spinDuration);
        if (!chosen || store.abortMultiSpin) break;

        store.multiPickResults.push({
          id: chosen.id,
          nama: chosen.nama,
          kelas: chosen.kelas,
          role: roleLabels[i]
        });

        if (!store.hiddenIds.includes(chosen.id)) {
          store.hiddenIds.push(chosen.id);
        }
        this.drawWheel();
        SoundFX.playLand(store.soundEnabled);

        if (i < roleLabels.length - 1 && !store.abortMultiSpin) {
          await new Promise((r) => setTimeout(r, 650));
        }
      }

      store.isMultiSpinning = false;
      if (!store.abortMultiSpin && store.multiPickResults.length > 0) {
        SoundFX.playFanfare(store.soundEnabled);
        store.showToast(`${store.multiPickResults.length} petugas berhasil dipilih!`, 'success');
      }
    },

    hideWinnerFromWheel() {
      Alpine.store('kp').closeWinnerModal(true);
    },

    resetWheelPool() {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }
      const store = Alpine.store('kp');
      store.abortMultiSpin = true;
      store.isSpinning = false;
      store.isMultiSpinning = false;
      store.hiddenIds = [];
      this.drawWheel();
    },

    launchFlyingCard(studentName, teamNumber, flightMs) {
      return new Promise((resolve) => {
        const layer = document.getElementById('flyingCardLayer');
        const originEl = document.getElementById('miniWheelOrigin');
        const targetEl = document.getElementById('team-card-' + teamNumber);

        if (!layer || !originEl || !targetEl || typeof HTMLElement.prototype.animate !== 'function') {
          resolve();
          return;
        }

        const startRect = originEl.getBoundingClientRect();
        const endRect = targetEl.getBoundingClientRect();
        const startX = startRect.left + startRect.width / 2;
        const startY = startRect.top + startRect.height / 2;
        const endX = endRect.left + endRect.width / 2;
        const endY = endRect.top + Math.min(endRect.height / 2, 75);

        const chip = document.createElement('div');
        chip.className = 'flying-student-chip';
        chip.textContent = '✨ ' + studentName;
        layer.appendChild(chip);

        const anim = chip.animate([
          {
            transform: `translate(${startX}px, ${startY}px) translate(-50%, -50%) scale(0.75)`,
            opacity: 0.95
          },
          {
            transform: `translate(${(startX + endX) / 2}px, ${Math.min(startY, endY) - 45}px) translate(-50%, -50%) scale(1.12)`,
            opacity: 1,
            offset: 0.55
          },
          {
            transform: `translate(${endX}px, ${endY}px) translate(-50%, -50%) scale(0.88)`,
            opacity: 0.25
          }
        ], {
          duration: Math.max(240, flightMs),
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards'
        });

        anim.onfinish = () => {
          chip.remove();
          resolve();
        };
      });
    },

    spinTeamWheelStep(targetId, stepDurationMs) {
      return new Promise((resolve) => {
        const store = Alpine.store('kp');
        const pool = store.teamWheelRemaining;
        if (store.revealAbortFlag || pool.length === 0) {
          resolve();
          return;
        }

        const targetIdx = pool.findIndex((s) => s.id === targetId);
        const safeIdx = targetIdx === -1 ? 0 : targetIdx;
        const sliceAngle = (Math.PI * 2) / pool.length;
        const pointerAngle = (Math.PI * 3) / 2;
        const desiredFinal = pointerAngle - (safeIdx + 0.5) * sliceAngle;
        const currentNorm = ((this.teamWheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const desiredNorm = ((desiredFinal % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const delta = ((desiredNorm - currentNorm) + Math.PI * 2) % (Math.PI * 2);

        const startAngle = this.teamWheelAngle;
        const targetAngle = startAngle + Math.PI * 4 + delta;
        const startTime = performance.now();
        let lastMiniTick = this.getSliceIndexAtPointer(this.teamWheelAngle, pool.length);

        const stepFrame = (now) => {
          if (store.revealAbortFlag) {
            resolve();
            return;
          }
          const progress = Math.min((now - startTime) / stepDurationMs, 1);
          const eased = 1 - Math.pow(1 - progress, 2.3);
          this.teamWheelAngle = startAngle + (targetAngle - startAngle) * eased;
          this.drawTeamMiniWheel();

          const currMiniIdx = this.getSliceIndexAtPointer(this.teamWheelAngle, pool.length);
          if (currMiniIdx !== lastMiniTick) {
            lastMiniTick = currMiniIdx;
            SoundFX.playTick(store.soundEnabled);
          }

          if (progress < 1) {
            requestAnimationFrame(stepFrame);
          } else {
            this.teamWheelAngle = this.teamWheelAngle % (Math.PI * 2);
            resolve();
          }
        };

        requestAnimationFrame(stepFrame);
      });
    },

    async animateTeamRevealSequence() {
      const store = Alpine.store('kp');
      SoundFX.ensureContext();
      this.drawTeamMiniWheel();

      while (store.pendingRevealQueue.length > 0 && !store.revealAbortFlag) {
        const currentPick = store.pendingRevealQueue[0];
        const totalStepMs = Math.max(0.5, Math.min(5, Number(store.teamSpinSeconds) || 1.5)) * 1000;
        const spinMs = Math.round(totalStepMs * 0.58);
        const flightMs = Math.round(totalStepMs * 0.42);

        await this.spinTeamWheelStep(currentPick.member.id, spinMs);
        if (store.revealAbortFlag) break;

        store.lastRevealedPick = {
          nama: currentPick.member.nama,
          teamNumber: currentPick.teamNumber
        };

        await this.launchFlyingCard(currentPick.member.nama, currentPick.teamNumber, flightMs);
        if (store.revealAbortFlag) break;

        store.pendingRevealQueue.shift();
        store.teams[currentPick.teamIndex].members.push(currentPick.member);
        store.teamWheelRemaining = store.teamWheelRemaining.filter(
          (s) => s.id !== currentPick.member.id
        );
        store.activeHighlightTeam = currentPick.teamNumber;
        SoundFX.playLand(store.soundEnabled);
        this.drawTeamMiniWheel();
      }

      if (!store.revealAbortFlag) {
        store.activeHighlightTeam = null;
        store.isRevealingTeams = false;
        this.drawTeamMiniWheel();
        SoundFX.playFanfare(store.soundEnabled);
        store.showToast('Kelompok seimbang berhasil disusun!', 'success');
      }
    }
  }));
});