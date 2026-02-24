// Climbing Tracker App

class ClimbingTracker {
    constructor() {
        this.climbs = this.loadClimbs();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setTodayDate();
        this.updateStats();
        this.renderClimbs();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('climbForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addClimb();
        });

        // Climb type change
        document.getElementById('climbType').addEventListener('change', (e) => {
            this.toggleGradeInputs(e.target.value);
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }

    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    toggleGradeInputs(type) {
        const leadGroup = document.getElementById('leadGradeGroup');
        const boulderGroup = document.getElementById('boulderColorGroup');

        if (type === 'lead') {
            leadGroup.style.display = 'block';
            boulderGroup.style.display = 'none';
        } else if (type === 'boulder') {
            leadGroup.style.display = 'none';
            boulderGroup.style.display = 'block';
        } else {
            leadGroup.style.display = 'none';
            boulderGroup.style.display = 'none';
        }
    }

    addClimb() {
        const type = document.getElementById('climbType').value;
        const completed = document.getElementById('completed').checked;
        const attempts = parseInt(document.getElementById('attempts').value);
        const notes = document.getElementById('notes').value;
        const date = document.getElementById('date').value;

        let grade;
        if (type === 'lead') {
            grade = document.getElementById('leadGrade').value;
        } else if (type === 'boulder') {
            grade = document.getElementById('boulderColor').value;
        }

        const climb = {
            id: Date.now(),
            type,
            grade,
            completed,
            attempts,
            notes,
            date,
            timestamp: new Date().toISOString()
        };

        this.climbs.unshift(climb);
        this.saveClimbs();
        this.updateStats();
        this.renderClimbs();
        this.resetForm();
    }

    deleteClimb(id) {
        if (confirm('Sei sicuro di voler eliminare questa via?')) {
            this.climbs = this.climbs.filter(climb => climb.id !== id);
            this.saveClimbs();
            this.updateStats();
            this.renderClimbs();
        }
    }

    resetForm() {
        document.getElementById('climbForm').reset();
        this.setTodayDate();
        this.toggleGradeInputs('');
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        this.renderClimbs();
    }

    getFilteredClimbs() {
        if (this.currentFilter === 'all') {
            return this.climbs;
        } else if (this.currentFilter === 'completed') {
            return this.climbs.filter(climb => climb.completed);
        } else {
            return this.climbs.filter(climb => climb.type === this.currentFilter);
        }
    }

    renderClimbs() {
        const container = document.getElementById('climbsList');
        const filteredClimbs = this.getFilteredClimbs();

        if (filteredClimbs.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>Nessuna via trovata</p>
                    <p style="font-size: 0.9rem;">Aggiungi la tua prima via usando il form sopra!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredClimbs.map(climb => this.createClimbCard(climb)).join('');

        // Add delete event listeners
        container.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.deleteClimb(id);
            });
        });
    }

    createClimbCard(climb) {
        const formattedDate = new Date(climb.date).toLocaleDateString('it-IT', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        const typeLabel = climb.type === 'lead' ? 'Lead' : 'Boulder';
        const gradeClass = climb.type === 'boulder' ? `boulder ${climb.grade}` : 'lead';
        const completedClass = climb.completed ? 'completed' : '';
        const statusEmoji = climb.completed ? '✓' : '○';

        return `
            <div class="climb-card ${completedClass}">
                <div class="climb-header">
                    <span class="climb-type ${climb.type}">${typeLabel}</span>
                    <span class="climb-grade ${gradeClass}">${climb.grade.toUpperCase()}</span>
                </div>
                <div class="climb-info">
                    <span>${statusEmoji} ${climb.completed ? 'Completata' : 'Non completata'}</span>
                    <span>📅 ${formattedDate}</span>
                    <span>🔄 ${climb.attempts} ${climb.attempts === 1 ? 'tentativo' : 'tentativi'}</span>
                </div>
                ${climb.notes ? `<div class="climb-notes">${climb.notes}</div>` : ''}
                <div class="climb-actions">
                    <button class="btn-delete" data-id="${climb.id}">Elimina</button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const total = this.climbs.length;
        const lead = this.climbs.filter(c => c.type === 'lead').length;
        const boulder = this.climbs.filter(c => c.type === 'boulder').length;
        const completed = this.climbs.filter(c => c.completed).length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        document.getElementById('totalClimbs').textContent = total;
        document.getElementById('totalLead').textContent = lead;
        document.getElementById('totalBoulder').textContent = boulder;
        document.getElementById('completionRate').textContent = `${completionRate}%`;
    }

    saveClimbs() {
        localStorage.setItem('climbs', JSON.stringify(this.climbs));
    }

    loadClimbs() {
        const saved = localStorage.getItem('climbs');
        return saved ? JSON.parse(saved) : [];
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ClimbingTracker();
});
