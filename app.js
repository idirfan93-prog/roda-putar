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

document.addEventListener('alpine:init', () => {
  Alpine.store('kp', {
    activeTab: 'wheel',
    isLoading: true,
    isSyncing: false,
    isSpinning: false,
    isGeneratingTeams: false,

    allStudents: [],
    classes: [],
    selectedClasses: [],
    hiddenIds: [],
    spinDuration: 6,
    winnerStudent: null,

    teamCount: 4,
    teams: [],

    isAdminOpen: false,
    isAdminLoading: false,
    adminToken: '',
    pinInput: '',
    newPinInput: '',
    adminStudents: [],

    toastMessage: '',
    toastType: 'success',
    toastTimer: null,

    get filteredStudents() {
      if (this.selectedClasses.length === 0) {
        return this.allStudents;
      }
      return this.allStudents.filter((s) => this.selectedClasses.includes(s.kelas));
    },

    get wheelPool() {
      const hiddenSet = new Set(this.hiddenIds);
      return this.filteredStudents.filter((s) => !hiddenSet.has(s.id));
    },

    get adminActiveCount() {
      return this.adminStudents.filter((s) => s.status === 'Aktif' && s.nama.trim() !== '').length;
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
      if (this.isSpinning) return;
      this.activeTab = tab;
    },

    isClassSelected(cls) {
      return this.selectedClasses.includes(cls);
    },

    selectAllClasses() {
      if (this.isSpinning) return;
      this.selectedClasses = [];
      this.teams = [];
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    toggleClass(cls) {
      if (this.isSpinning) return;
      const idx = this.selectedClasses.indexOf(cls);
      if (idx === -1) {
        this.selectedClasses.push(cls);
      } else {
        this.selectedClasses.splice(idx, 1);
      }
      this.teams = [];
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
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
      const maxTeams = Math.max(2, Math.min(15, this.filteredStudents.length || 15));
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
      const maxTeams = Math.max(2, Math.min(15, this.filteredStudents.length));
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
      if (this.filteredStudents.length < 2) {
        this.showToast('Minimal dibutuhkan 2 siswa untuk membuat tim.', 'error');
        return;
      }

      this.normalizeTeamCount();
      this.isGeneratingTeams = true;
      try {
        const json = await this.postApi({
          action: 'generateTeams',
          selectedClasses: this.selectedClasses,
          teamCount: this.teamCount
        });

        if (json && json.success && json.data) {
          this.teams = json.data.teams || [];
          this.showToast('Kelompok seimbang berhasil disusun!', 'success');
        } else {
          this.showToast((json && json.message) || 'Gagal membagi tim.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal terhubung ke server pembagi tim.', 'error');
      } finally {
        this.isGeneratingTeams = false;
      }
    },

    closeWinnerModal(hideStudent) {
      if (hideStudent && this.winnerStudent) {
        if (!this.hiddenIds.includes(this.winnerStudent.id)) {
          this.hiddenIds.push(this.winnerStudent.id);
        }
      }
      this.winnerStudent = null;
      window.dispatchEvent(new CustomEvent('kp:redraw-wheel'));
    },

    async openAdminModal() {
      this.isAdminOpen = true;
      if (this.adminToken) {
        await this.loadAdminStudents();
      }
    },

    closeAdminModal() {
      this.isAdminOpen = false;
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
        const json = await this.postApi({
          action: 'getAdminStudents',
          token: this.adminToken
        });
        if (json && json.success && json.data) {
          this.adminStudents = json.data.students || [];
        } else {
          this.adminToken = '';
          this.showToast((json && json.message) || 'Sesi berakhir.', 'error');
        }
      } catch (err) {
        this.showToast(err.message || 'Gagal memuat daftar siswa admin.', 'error');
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
      const defaultClass = this.classes[0] || '5';
      this.adminStudents.unshift({
        id: 'SIS-' + uniqueSuffix,
        nama: '',
        kelas: defaultClass,
        gender: 'L',
        kategori: 'Reguler',
        status: 'Aktif'
      });
    },

    removeAdminStudentRow(idx) {
      this.adminStudents.splice(idx, 1);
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
        this.showToast('Gagal menyimpan perubahan ke Google Sheets.', 'error');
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
    }
  });

  Alpine.data('kelasPutarApp', () => ({
    currentAngle: 0,
    animFrameId: null,

    initApp() {
      const store = Alpine.store('kp');
      const hasLocal = store.hydrateFromLocalCache();

      this.$nextTick(() => {
        this.drawWheel();
      });

      window.addEventListener('kp:redraw-wheel', () => {
        this.$nextTick(() => this.drawWheel());
      });

      store.syncPublicData(!hasLocal);
    },

    drawWheel() {
      const canvas = document.getElementById('wheelCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const pool = Alpine.store('kp').wheelPool;
      const size = canvas.width;
      const center = size / 2;
      const radius = center - 8;

      ctx.clearRect(0, 0, size, size);

      if (pool.length === 0) {
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.font = '700 22px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Semua siswa sudah terpilih!', center, center - 60);
        return;
      }

      const sliceAngle = (Math.PI * 2) / pool.length;
      const fontSize = pool.length > 40 ? 12 : pool.length > 24 ? 14 : pool.length > 12 ? 17 : 20;

      for (let i = 0; i < pool.length; i++) {
        const start = this.currentAngle + i * sliceAngle;
        const end = start + sliceAngle;
        const bgColor = WHEEL_PALETTE[i % WHEEL_PALETTE.length];

        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = bgColor;
        ctx.fill();

        ctx.lineWidth = pool.length > 35 ? 1.5 : 2.5;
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

        const label = pool[i].nama.length > 18 ? pool[i].nama.slice(0, 17) + '…' : pool[i].nama;
        ctx.fillText(label, radius - 18, 0);
        ctx.restore();
      }
    },

    spinWheel() {
      const store = Alpine.store('kp');
      const pool = store.wheelPool;
      if (store.isSpinning || pool.length === 0) return;

      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }

      store.isSpinning = true;
      store.winnerStudent = null;

      const durationSec = Math.max(2, Math.min(120, Number(store.spinDuration) || 6));
      const durationMs = durationSec * 1000;
      const extraSpins = Math.max(5, Math.round(durationSec * 1.4));
      const randomOffset = Math.random() * Math.PI * 2;
      const startAngle = this.currentAngle;
      const targetAngle = startAngle + extraSpins * Math.PI * 2 + randomOffset;
      const startTime = performance.now();

      const animate = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 2.2);

        this.currentAngle = startAngle + (targetAngle - startAngle) * eased;
        this.drawWheel();

        if (progress < 1) {
          this.animFrameId = requestAnimationFrame(animate);
        } else {
          this.animFrameId = null;
          this.currentAngle = this.currentAngle % (Math.PI * 2);
          store.isSpinning = false;
          this.resolveWinner(pool);
        }
      };

      this.animFrameId = requestAnimationFrame(animate);
    },

    resolveWinner(pool) {
      const pointerAngle = (Math.PI * 3) / 2;
      const normalized = ((pointerAngle - this.currentAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const sliceAngle = (Math.PI * 2) / pool.length;
      const winnerIdx = Math.floor(normalized / sliceAngle) % pool.length;
      Alpine.store('kp').winnerStudent = pool[winnerIdx];
    },

    hideWinnerFromWheel() {
      Alpine.store('kp').closeWinnerModal(true);
    },

    resetWheelPool() {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }
      Alpine.store('kp').isSpinning = false;
      Alpine.store('kp').hiddenIds = [];
      this.drawWheel();
    }
  }));
});