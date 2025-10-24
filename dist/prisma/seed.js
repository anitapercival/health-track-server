"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const dataDir = path_1.default.join(__dirname, "seedData");
        const clinicians = JSON.parse(fs_1.default.readFileSync(path_1.default.join(dataDir, "clinicians.json"), "utf-8"));
        const patients = JSON.parse(fs_1.default.readFileSync(path_1.default.join(dataDir, "patients.json"), "utf-8"));
        const appointments = JSON.parse(fs_1.default.readFileSync(path_1.default.join(dataDir, "appointments.json"), "utf-8"));
        const adminTasks = JSON.parse(fs_1.default.readFileSync(path_1.default.join(dataDir, "admin_tasks.json"), "utf-8"));
        // Insert Clinicians
        for (const c of clinicians) {
            yield prisma.clinician.create({
                data: {
                    name: c.name,
                    role: c.role,
                    sessionsPerWeek: c.sessions_per_week,
                    isActive: c.is_active,
                },
            });
        }
        // Insert Patients
        for (const p of patients) {
            yield prisma.patient.create({
                data: {
                    name: p.name,
                    nhsNumber: p.nhs_number,
                    ageBand: p.age_band,
                    gender: p.gender,
                    deprivationIndex: p.deprivation_index,
                },
            });
        }
        // Insert Appointments
        for (const a of appointments) {
            // Convert appointment_date + appointment_time to a Date object
            const appointmentDateTime = new Date(`${a.appointment_date}T${a.appointment_time}:00Z`);
            yield prisma.appointment.create({
                data: {
                    patientId: a.patient_id,
                    clinicianId: a.clinician_id,
                    appointmentDate: appointmentDateTime,
                    appointmentTime: a.appointment_time,
                    durationMinutes: a.duration_minutes,
                    type: a.type,
                    status: a.status,
                },
            });
        }
        // Insert Admin Tasks
        for (const t of adminTasks) {
            yield prisma.adminTask.create({
                data: {
                    clinicianId: t.clinician_id,
                    type: t.type,
                    status: t.status,
                    createdAt: new Date(t.created_at),
                    completedAt: t.completed_at ? new Date(t.completed_at) : null,
                },
            });
        }
        console.log("Database seeded successfully!");
    });
}
main()
    .catch((e) => console.error(e))
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
