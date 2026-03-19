/**
 * POPGUM BOARDING HOUSE SYSTEM
 * Data Store — localStorage-based persistence
 * data.js
 */

const DB = {
    // ---------- Keys ----------
    KEYS: {
        STUDENTS: 'pbhs_students',
        APPLICATIONS: 'pbhs_applications',
        ROOMS: 'pbhs_rooms',
        HOUSE_INFO: 'pbhs_house_info',
        CURRENT_STUDENT: 'pbhs_current_student',
        ADMIN_LOGGED_IN: 'pbhs_admin_logged_in'
    },

    // ---------- Helpers ----------
    get(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || null;
        } catch { return null; }
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    // ---------- Students ----------
    getStudents() { return this.get(this.KEYS.STUDENTS) || []; },

    saveStudents(list) { this.set(this.KEYS.STUDENTS, list); },

    getStudentByEmail(email) {
        return this.getStudents().find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
    },

    getStudentById(id) {
        return this.getStudents().find(s => s.id === id) || null;
    },

    addStudent(student) {
        const list = this.getStudents();
        student.id = 'STU-' + Date.now();
        student.createdAt = new Date().toISOString();
        list.push(student);
        this.saveStudents(list);
        return student;
    },

    // ---------- Applications ----------
    getApplications() { return this.get(this.KEYS.APPLICATIONS) || []; },

    saveApplications(list) { this.set(this.KEYS.APPLICATIONS, list); },

    getApplicationByStudentId(studentId) {
        return this.getApplications().find(a => a.studentId === studentId) || null;
    },

    addApplication(app) {
        const list = this.getApplications();
        app.id = 'APP-' + Date.now();
        app.submittedAt = new Date().toISOString();
        app.status = 'pending'; // pending | under_review | approved | rejected
        app.adminNote = '';
        list.push(app);
        this.saveApplications(list);
        return app;
    },

    updateApplication(id, updates) {
        const list = this.getApplications();
        const idx = list.findIndex(a => a.id === id);
        if (idx !== -1) {
            list[idx] = {...list[idx], ...updates, updatedAt: new Date().toISOString() };
            this.saveApplications(list);
            return list[idx];
        }
        return null;
    },

    // ---------- Rooms ----------
    getRooms() { return this.get(this.KEYS.ROOMS) || []; },

    saveRooms(list) { this.set(this.KEYS.ROOMS, list); },

    addRoom(room) {
        const list = this.getRooms();
        room.id = 'ROOM-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        room.occupied = 0; // how many beds assigned
        room.assignedStudents = [];
        list.push(room);
        this.saveRooms(list);
        return room;
    },

    updateRoom(id, updates) {
        const list = this.getRooms();
        const idx = list.findIndex(r => r.id === id);
        if (idx !== -1) {
            list[idx] = {...list[idx], ...updates };
            this.saveRooms(list);
            return list[idx];
        }
        return null;
    },

    deleteRoom(id) {
        const list = this.getRooms().filter(r => r.id !== id);
        this.saveRooms(list);
    },

    /**
     * Find an available room for a given gender
     * Returns the first room with available beds
     */
    findAvailableRoom(gender) {
        const g = gender.toLowerCase(); // 'male' or 'female'
        const rooms = this.getRooms();
        return rooms.find(r =>
            r.gender.toLowerCase() === g &&
            r.occupied < r.capacity
        ) || null;
    },

    assignRoomToStudent(appId, studentId, gender) {
        const room = this.findAvailableRoom(gender);
        if (!room) return null;
        const updatedRoom = this.updateRoom(room.id, {
            occupied: room.occupied + 1,
            assignedStudents: [...room.assignedStudents, studentId]
        });
        this.updateApplication(appId, { assignedRoomId: room.id, assignedRoomName: room.name });
        return updatedRoom;
    },

    // ---------- House Info ----------
    getHouseInfo() {
        return this.get(this.KEYS.HOUSE_INFO) || {
            name: 'Popgum Boarding House',
            address: '45 Heritage Street, Suburb, City, 0001',
            phone: '+27 12 345 6789',
            email: 'info@popgumboarding.co.za',
            whatsapp: '+27 81 234 5678',
            description: 'A safe, affordable and comfortable student accommodation close to major institutions. We provide a secure, friendly environment for both male and female students.',
            mapLink: '#',
            facebook: '#',
            instagram: '#'
        };
    },

    saveHouseInfo(info) { this.set(this.KEYS.HOUSE_INFO, info); },

    // ---------- Session ----------
    getCurrentStudent() { return this.get(this.KEYS.CURRENT_STUDENT); },

    setCurrentStudent(student) { this.set(this.KEYS.CURRENT_STUDENT, student); },

    logoutStudent() { localStorage.removeItem(this.KEYS.CURRENT_STUDENT); },

    isAdminLoggedIn() { return this.get(this.KEYS.ADMIN_LOGGED_IN) === true; },

    setAdminLoggedIn(val) { this.set(this.KEYS.ADMIN_LOGGED_IN, val); },

    logoutAdmin() { localStorage.removeItem(this.KEYS.ADMIN_LOGGED_IN); }
};

// ---- Seed default rooms if none exist ----
(function seedDefaultData() {
    const rooms = DB.getRooms();
    if (rooms.length === 0) {
        const defaults = [
            { name: 'B-101', gender: 'male', capacity: 2, floor: '1st Floor', description: 'Double room with shared bathroom' },
            { name: 'B-102', gender: 'male', capacity: 2, floor: '1st Floor', description: 'Double room with shared bathroom' },
            { name: 'B-103', gender: 'male', capacity: 4, floor: '1st Floor', description: 'Quad room with shared bathroom' },
            { name: 'B-104', gender: 'male', capacity: 3, floor: '2nd Floor', description: 'Triple room with shared bathroom' },
            { name: 'G-201', gender: 'female', capacity: 2, floor: '2nd Floor', description: 'Double room, en-suite' },
            { name: 'G-202', gender: 'female', capacity: 2, floor: '2nd Floor', description: 'Double room, en-suite' },
            { name: 'G-203', gender: 'female', capacity: 4, floor: '3rd Floor', description: 'Quad room with shared bathroom' },
            { name: 'G-204', gender: 'female', capacity: 3, floor: '3rd Floor', description: 'Triple room with shared bathroom' },
        ];
        defaults.forEach(r => DB.addRoom(r));
    }
})();